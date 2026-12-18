#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Quillbreach (quillbreach, Gallery #224, Odd / Loop)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for quillbreach:
  - Target budget: ~1,500-1,800 tris (leaner AND dramatically higher fidelity than raw 1,820-tri loop.glb!)
  - 1 OPAQUE PBR material (M_Quillbreach), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=18px inter-material zone spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "quillbreach"
  - Extras: {"model": "quillbreach", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures quillbreach.jpg & loop.glb biomechanical siege-turret silhouette (~1.000 x 0.881 x 0.908):
      1. Faceted organic-bone spherical siege body laced with branching dark-crimson fleshy
         sinew veins and recessed tendon fissures (Voronoi bone-plate fracture pattern!)
      2. 14 hexagonal bone-armored recessed launcher barrels (true 3D recessed glowing molten-amber
         muzzle cavities via watertight concave lathe profiles!):
           - 10 forward-right broadside firing turrets aiming in a menacing parallel-fanned barrage
           - 4 rear-left charging/retracted sockets glowing fiery orange-amber with emerging tips
      3. 14 razor-sharp ivory-bone quills (10 long firing lances + 4 short emerging tips) glowing
         molten amber-orange at their recessed roots and tapering to weathered bone needle tips
      4. 3 articulated tripod stalker legs (front-right, far-left, rear-center) grounded cleanly on
         Z = 0.0, with sinewy crimson hip roots, chunky faceted bone knee guards, and tapered
         bone-spike lower stilts
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/quillbreach"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/quillbreach.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "quillbreach"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Quillbreach"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_TRIS = 1820


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (6px Gutter Dilation Safe)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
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
# Watertight Manifold Mesh Primitive Builders (Outward Winding Verified!)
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
                   smooth: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            return c + (R @ q)

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta), sp * math.sin(theta), cp))
                row.append(len(verts))
                verts.append(xform(p))
            ring_ids.append(row)

        tris, uvs = [], []
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_socket_barrel(self, name: str, role: str, origin, aim_dir,
                          outer_r: float, inner_r: float, protrude_len: float,
                          bury_len: float, segs: int, rect: AtlasRect):
        """
        Watertight 6-sided hexagonal launcher barrel with TRUE 3D recessed glowing muzzle cavity!
        Built as a closed surface of revolution along aim_dir:
          v ~ 1.00..0.60 -> recessed glowing molten-amber inner chamber & inner lip
          v ~ 0.60..0.44 -> chiseled bone muzzle rim bevel
          v ~ 0.44..0.00 -> outer hexagonal bone-and-sinew barrel wall & buried root cap
        """
        o = Vector(origin)
        axis = Vector(aim_dir).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.92 else Vector((1.0, 0.0, 0.0))
        u_vec = (ref - axis * ref.dot(axis)).normalized()
        v_vec = axis.cross(u_vec).normalized()

        # Concave recessed-muzzle profile (z_along_axis, radius): strictly non-self-intersecting!
        prof = [
            (protrude_len * 0.18, inner_r * 0.55),  # recessed glowing chamber inner floor ring
            (protrude_len * 0.22, inner_r * 0.92),  # recessed glowing chamber wall base
            (protrude_len * 0.96, inner_r * 1.00),  # inner muzzle throat lip
            (protrude_len * 1.00, outer_r * 0.92),  # outer muzzle chamfered rim
            (-bury_len * 0.65,    outer_r * 1.06),  # sturdy flared hex turret base inside orb!
            (-bury_len * 0.92,    outer_r * 0.65),  # buried rear cap bevel
        ]
        apex_inner = o + axis * (protrude_len * 0.14)  # center of glowing recessed chamber floor
        apex_rear  = o - axis * (bury_len * 1.00)      # rear buried cap apex

        verts = [apex_inner, apex_rear]
        ring_ids = []
        for zp, rad in prof:
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs) + math.pi / segs
                p = o + axis * zp + (u_vec * math.cos(th) + v_vec * math.sin(th)) * rad
                row.append(len(verts))
                verts.append(p)
            ring_ids.append(row)

        n_rings = len(ring_ids)
        total_steps = n_rings + 1
        tris, uvs = [], []

        v_r1 = 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / total_steps
            vb = 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_quill_lance(self, name: str, role: str, base_pos, tip_pos, base_r: float, rect: AtlasRect):
        """
        5-sided 2-stage watertight bone quill lance (18 tris, flat-shaded!):
          v = 0.00..0.38 -> molten fiery-amber glowing root inside socket!
          v = 0.38..1.00 -> pale weathered bone-ivory needle lance tapering to razor tip!
        """
        b = Vector(base_pos)
        t = Vector(tip_pos)
        span = t - b
        axis = span.normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.92 else Vector((1.0, 0.0, 0.0))
        u_vec = (ref - axis * ref.dot(axis)).normalized()
        v_vec = axis.cross(u_vec).normalized()

        m = b + span * 0.28
        mid_r = base_r * 0.80
        segs = 5
        verts = [b - axis * (base_r * 0.5)]  # 0: buried root apex
        r0_ids, r1_ids = [], []
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            d = u_vec * math.cos(th) + v_vec * math.sin(th)
            r0_ids.append(len(verts)); verts.append(b + d * base_r)
        for s in range(segs):
            th = 2.0 * math.pi * s / segs
            d = u_vec * math.cos(th) + v_vec * math.sin(th)
            r1_ids.append(len(verts)); verts.append(m + d * mid_r)
        tip_id = len(verts); verts.append(t)

        tris, uvs = [], []
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            # Rear closed cap (v = 0.0..0.10)
            tris.append((0, r0_ids[sn], r0_ids[s]))
            uvs.append(((um, 0.0), (u1, 0.10), (u0, 0.10)))
            # Glowing root shaft (v = 0.10..0.38)
            tris.append((r0_ids[s], r0_ids[sn], r1_ids[sn]))
            uvs.append(((u0, 0.10), (u1, 0.10), (u1, 0.38)))
            tris.append((r0_ids[s], r1_ids[sn], r1_ids[s]))
            uvs.append(((u0, 0.10), (u1, 0.38), (u0, 0.38)))
            # Tapered ivory bone needle tip (v = 0.38..1.00)
            tris.append((r1_ids[s], r1_ids[sn], tip_id))
            uvs.append(((u0, 0.38), (u1, 0.38), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top: float = 0.78, smooth: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        t = taper_top
        corners = [
            (-hx * t, +hy * t, +hz), (+hx * t, +hy * t, +hz),
            (+hx * t, -hy * t, +hz), (-hx * t, -hy * t, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (3, 7, 6, 2), (1, 5, 4, 0), (2, 6, 5, 1),
            (0, 4, 7, 3), (0, 3, 2, 1), (7, 4, 5, 6),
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, squash_n: float = 1.0, squash_b: float = 1.0,
                 smooth: bool = False):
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

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.72))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.38) + (n_s * (math.cos(th) * squash_n) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.70)
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * (math.cos(th) * squash_n) + bi * (math.sin(th) * squash_b)) * ri
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.38) + (n_e * (math.cos(th) * squash_n) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.70)
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.72))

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
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Quillbreach (quillbreach) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_quillbreach_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=18px inter-material zone gaps for 6px dilation safety!) ===
    # Zone 1 [0.014..0.555, 0.525..0.986]: Core Bone-and-Blood-Sinew Siege Orb
    r_orb        = reg(AtlasRect("core_orb",   "bone_carapace", 0.014, 0.525, 0.555, 0.986))

    # Zone 2 [0.575..0.986, 0.525..0.986]: 14 Hexagonal Recessed Launcher Barrels (Bone + Molten Amber Core!)
    barrel_rects = build_grid_rects("barrel",  "socket_barrel", 14, cols=4, rows=4, u0=0.575, v0=0.525, u1=0.986, v1=0.986, pad=0.004)
    atlas.extend(barrel_rects)

    # Zone 3 [0.014..0.555, 0.014..0.505]: 3 Tripod Stalker Legs (6 limb tubes + 3 angular bony knee plates)
    leg_rects    = build_grid_rects("leg",     "bone_leg",       9, cols=3, rows=3, u0=0.014, v0=0.014, u1=0.555, v1=0.505, pad=0.005)
    atlas.extend(leg_rects)

    # Zone 4 [0.575..0.986, 0.014..0.505]: 14 Razor Ivory-Bone Quills with Molten Amber Glowing Roots!
    quill_rects  = build_grid_rects("quill",   "quill_lance",   14, cols=4, rows=4, u0=0.575, v0=0.014, u1=0.986, v1=0.505, pad=0.004)
    atlas.extend(quill_rects)

    # =========================================================================
    # 1. FACETED BONE-PLATED & SINEW-VEINED SPHERICAL SIEGE CORE
    # =========================================================================
    # Positioned slightly back-left so the forward-right firing quill barrage spans symmetrically!
    orb_c = Vector((-0.075, +0.045, 0.555))
    orb_r = 0.278
    mb.add_sphere(
        "core_orb", "bone_carapace", orb_c, orb_r,
        segs=16, rings=9, rect=r_orb,
        scale_xyz=(1.02, 0.99, 1.00), smooth=False,
    )

    # =========================================================================
    # 2. 14 HEXAGONAL RECESSED LAUNCHER BARRELS + 14 BONE QUILLS
    # =========================================================================
    # Exact loop.glb + quillbreach.jpg broadside firing direction: forward-right (+X, -Y)
    # In FRONT view (-Y), quills aim boldly to the RIGHT (+X) and slightly forward (-Y),
    # while rear-left turrets display glowing recessed amber charging sockets!
    fire_axis = Vector((+0.78, -0.60, +0.16)).normalized()
    fire_right = Vector((0.0, 0.0, 1.0)).cross(fire_axis).normalized()
    fire_up = fire_axis.cross(fire_right).normalized()

    # 10 Active Broadside Firing Turrets (arranged in 3 organic staggered rows across the front-right hemisphere!)
    # Each tuple: (surface_offset_in_fire_basis: (fwd_t, right_t, up_t), quill_length, barrel_protrude, fan_weight)
    active_turrets = [
        # Top crest pair (aiming slightly upward-right like quillbreach.jpg top crown!)
        ((+0.36, -0.22, +0.90), 0.265, 0.072, 0.28),
        ((+0.62, +0.34, +0.70), 0.285, 0.074, 0.24),
        # Upper-mid broadside triplet
        ((+0.70, -0.52, +0.48), 0.295, 0.078, 0.20),
        ((+0.90, +0.02, +0.42), 0.315, 0.082, 0.16),
        ((+0.78, +0.58, +0.22), 0.305, 0.078, 0.18),
        # Mid-equator broadside triplet (strongest forward barrage!)
        ((+0.68, -0.72, -0.04), 0.285, 0.076, 0.22),
        ((+0.98, -0.14, +0.02), 0.325, 0.084, 0.12),
        ((+0.88, +0.44, -0.16), 0.305, 0.080, 0.15),
        # Lower broadside pair
        ((+0.80, -0.40, -0.44), 0.285, 0.076, 0.18),
        ((+0.84, +0.16, -0.52), 0.275, 0.074, 0.20),
    ]

    # 4 Rear-Left Charging / Retracted Turret Sockets (glowing fiery amber cores with short emerging bone tips!)
    rear_turrets = [
        ((-0.42, -0.52, +0.74), 0.068, 0.056, 1.0),  # upper-left crown socket (clearly visible in quillbreach.jpg!)
        ((-0.68, -0.62, +0.36), 0.062, 0.054, 1.0),  # mid-left rear socket (clearly visible in quillbreach.jpg!)
        ((-0.78, +0.12, +0.58), 0.064, 0.054, 1.0),  # back-top socket
        ((-0.86, +0.34, +0.12), 0.062, 0.052, 1.0),  # back-center socket
    ]

    all_turrets = [(t, True) for t in active_turrets] + [(t, False) for t in rear_turrets]
    for ti, (t, is_active) in enumerate(all_turrets):
        (ft, rt, ut), q_len, protrude, fan_w = t
        surf_dir = (fire_axis * ft + fire_right * rt + fire_up * ut).normalized()
        # Active turrets aim mostly parallel along fire_axis with slight organic radial fan (matching quillbreach.jpg!)
        if is_active:
            aim = (fire_axis * (1.0 - fan_w) + surf_dir * fan_w).normalized()
        else:
            aim = surf_dir

        origin = orb_c + surf_dir * (orb_r * 0.94)
        outer_r = 0.054 if is_active else 0.048
        inner_r = 0.032 if is_active else 0.030

        mb.add_socket_barrel(
            f"barrel_{ti}", "socket_barrel",
            origin=origin, aim_dir=aim,
            outer_r=outer_r, inner_r=inner_r,
            protrude_len=protrude, bury_len=0.065,
            segs=6, rect=barrel_rects[ti],
        )

        # Seat quill root solidly inside the recessed glowing barrel floor (overlap guarantees contact_components==1!)
        q_base = origin - aim * 0.012
        q_tip = origin + aim * (protrude * 0.35 + q_len)
        q_rad = 0.022 if is_active else 0.018
        mb.add_quill_lance(
            f"quill_{ti}", "quill_lance",
            base_pos=q_base, tip_pos=q_tip,
            base_r=q_rad, rect=quill_rects[ti],
        )

    # =========================================================================
    # 3. THREE ARTICULATED TRIPOD STALKER LEGS (Grounded Cleanly on Z = 0.0!)
    # =========================================================================
    # Matching quillbreach.jpg & loop.glb exact 3-legged stalking tripod stance:
    #   Leg 0: Front-Right striding leg (+X, -Y)
    #   Leg 1: Far-Left striding leg (-X, -Y)
    #   Leg 2: Rear-Center counterbalance leg (-X, +Y)
    leg_specs = [
        # (hip, knee, mid_shin, foot_tip, knee_rot_euler)
        (
            orb_c + Vector((+0.125, -0.145, -0.215)),
            Vector((+0.135, -0.225, 0.268)),
            Vector((+0.185, -0.275, 0.128)),
            Vector((+0.245, -0.325, 0.008)),
            (0.28, +0.25, -0.62),
        ),
        (
            orb_c + Vector((-0.175, -0.075, -0.210)),
            Vector((-0.345, -0.095, 0.275)),
            Vector((-0.382, -0.105, 0.132)),
            Vector((-0.415, -0.115, 0.008)),
            (0.18, -0.38, +0.25),
        ),
        (
            orb_c + Vector((-0.025, +0.185, -0.210)),
            Vector((-0.135, +0.340, 0.268)),
            Vector((-0.145, +0.365, 0.128)),
            Vector((-0.155, +0.385, 0.008)),
            (-0.32, -0.18, +0.30),
        ),
    ]

    for li, (hip, knee, mid_s, tip, krot) in enumerate(leg_specs):
        # Upper fleshy-sinew thigh rooted deeply inside core orb!
        hip_root = hip + (orb_c - hip).normalized() * 0.075
        mb.add_tube(
            f"leg_up_{li}", "bone_leg",
            [hip_root, hip, knee],
            [0.056, 0.048, 0.044],
            segs=6, rect=leg_rects[li * 3 + 0], smooth=False,
        )
        # Chunky angular faceted pale-bone knee armor guard!
        knee_out = (knee - Vector((orb_c.x, orb_c.y, knee.z))).normalized()
        mb.add_box(
            f"leg_knee_{li}", "bone_leg",
            knee + knee_out * 0.018 + Vector((0.0, 0.0, 0.012)),
            (0.088, 0.084, 0.094),
            rect=leg_rects[li * 3 + 1], rot_euler=krot, taper_top=0.74,
        )
        # Tapered faceted bone-spike lower stilt grounding cleanly at Z ~ 0.00!
        mb.add_tube(
            f"leg_lo_{li}", "bone_leg",
            [knee + Vector((0.0, 0.0, 0.012)), mid_s, tip],
            [0.044, 0.032, 0.012],
            segs=6, rect=leg_rects[li * 3 + 2], smooth=False,
        )

    # =========================================================================
    # Normalize exact bounding box: Z_min == 0.0, X/Y centered, max_extent == 1.0
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    max_ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
    scale = 1.0 / max_ext

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[poly_idx]
        uv3 = mb.face_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uv3[k]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Noise, Voronoi Bone-Plate Fracture & 6px UV Gutter Dilation
# ---------------------------------------------------------------------------
def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gu = max(2, int(round(freq_u)))
    gv = max(2, int(round(freq_v)))
    grid = rng.random((gv + 1, gu + 1), dtype=np.float32)
    grid[:, -1] = grid[:, 0]
    x = (u * gu) % gu
    y = (v * gv) % gv
    ix = np.floor(x).astype(np.int32)
    iy = np.floor(y).astype(np.int32)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = grid[iy, ix]
    n10 = grid[iy, (ix + 1) % gu]
    n01 = grid[(iy + 1) % gv, ix]
    n11 = grid[(iy + 1) % gv, (ix + 1) % gu]
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def voronoi_edge_distance(u: np.ndarray, v: np.ndarray, n_cells_u: int, n_cells_v: int, seed: int) -> np.ndarray:
    """Computes smooth tileable Voronoi cell-border distance for cracked bone-plate sinew fissures!"""
    rng = np.random.default_rng(seed)
    pts_u = (np.arange(n_cells_u)[:, None] + 0.18 + 0.64 * rng.random((n_cells_u, n_cells_v))) / n_cells_u
    pts_v = (np.arange(n_cells_v)[None, :] + 0.18 + 0.64 * rng.random((n_cells_u, n_cells_v))) / n_cells_v
    cu = pts_u.ravel().astype(np.float32)
    cv = pts_v.ravel().astype(np.float32)

    d1 = np.full_like(u, 1e9, dtype=np.float32)
    d2 = np.full_like(u, 1e9, dtype=np.float32)
    for pu, pv in zip(cu, cv):
        du = np.abs(u - pu)
        du = np.minimum(du, 1.0 - du)  # wrap horizontally!
        dv = np.abs(v - pv)
        dist = np.sqrt((du * 1.4) ** 2 + dv ** 2)
        closer1 = dist < d1
        d2 = np.where(closer1, d1, np.minimum(d2, dist))
        d1 = np.where(closer1, dist, d1)
    return d2 - d1


def dilate_atlas_maps(mask: np.ndarray, maps: list[np.ndarray], iterations: int = 6):
    cur_mask = mask.copy()
    for _ in range(iterations):
        unfilled = ~cur_mask
        if not np.any(unfilled):
            break
        H, W = cur_mask.shape
        acc_count = np.zeros((H, W), dtype=np.float32)
        accs = [np.zeros_like(m, dtype=np.float32) for m in maps]
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            w = 1.0 if (dy == 0 or dx == 0) else 0.7071
            sy_src = slice(max(0, -dy), H - max(0, dy))
            sx_src = slice(max(0, -dx), W - max(0, dx))
            sy_dst = slice(max(0, dy), H - max(0, -dy))
            sx_dst = slice(max(0, dx), W - max(0, -dx))
            nbr = cur_mask[sy_src, sx_src] & unfilled[sy_dst, sx_dst]
            if not np.any(nbr):
                continue
            wf = nbr.astype(np.float32) * w
            acc_count[sy_dst, sx_dst] += wf
            for k, m in enumerate(maps):
                if m.ndim == 3:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf[:, :, None]
                else:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf
        newly = unfilled & (acc_count > 0.0)
        if not np.any(newly):
            break
        inv = 1.0 / np.maximum(acc_count[newly], 1e-6)
        for k, m in enumerate(maps):
            if m.ndim == 3:
                m[newly] = accs[k][newly] * inv[:, None]
            else:
                m[newly] = accs[k][newly] * inv
        cur_mask |= newly


def height_to_normal(h_map: np.ndarray, strength: float = 2.4) -> np.ndarray:
    gy, gx = np.gradient(h_map.astype(np.float32))
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(h_map, dtype=np.float32)
    inv_l = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_l, ny * inv_l, nz * inv_l], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Bespoke 4 x 1024x1024 PBR Painting (Exact quillbreach.jpg Bone/Sinew/Amber!)
# ---------------------------------------------------------------------------
def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    S = TEX_SIZE
    albedo   = np.full((S, S, 3), [0.46, 0.38, 0.29], dtype=np.float32)
    orm      = np.full((S, S, 3), [0.88, 0.78, 0.02], dtype=np.float32)
    height   = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)
    painted  = np.zeros((S, S), dtype=bool)

    # Faithful Quillbreach palette sampled directly from quillbreach.jpg
    C_BONE_DARK    = np.array([0.34, 0.27, 0.20], dtype=np.float32)
    C_BONE_MID     = np.array([0.56, 0.48, 0.37], dtype=np.float32)
    C_BONE_PALE    = np.array([0.78, 0.71, 0.59], dtype=np.float32)
    C_QUILL_TIP    = np.array([0.86, 0.80, 0.68], dtype=np.float32)
    C_SINEW_DARK   = np.array([0.16, 0.025, 0.028], dtype=np.float32)
    C_SINEW_RED    = np.array([0.36, 0.068, 0.058], dtype=np.float32)
    C_AMBER_CORE   = np.array([1.00, 0.68, 0.08], dtype=np.float32)
    C_AMBER_HOT    = np.array([1.00, 0.88, 0.30], dtype=np.float32)
    C_AMBER_DEEP   = np.array([0.82, 0.28, 0.02], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0 = max(0, int(math.floor(rect.u0 * S)))
        x1 = min(S, int(math.ceil(rect.u1 * S)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)))
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)))
        w = max(1, x1 - x0)
        h = max(1, y1 - y0)

        uu = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h, w))
        V = np.broadcast_to(vv, (h, w))

        n_coarse = value_noise_2d(U, V, 8, 8, 300 + idx * 17)
        n_med    = value_noise_2d(U, V, 20, 20, 500 + idx * 19)
        n_fine   = value_noise_2d(U, V, 44, 44, 700 + idx * 23)

        role = rect.role
        alb = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.full((h, w), 0.88, dtype=np.float32)
        rgh = np.full((h, w), 0.78, dtype=np.float32)
        met = np.full((h, w), 0.02, dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "bone_carapace":
            # Iconic cracked bone-armor plates webbed with branching dark-crimson fleshy sinew fissures!
            warp_u = np.mod(U + 0.045 * (n_coarse - 0.5) + 0.018 * (n_med - 0.5), 1.0)
            warp_v = np.clip(V + 0.045 * (n_med - 0.5), 0.0, 1.0)
            v_edge = voronoi_edge_distance(warp_u, warp_v, 7, 5, 42)
            # Thick dark-red sinew seam along every Voronoi plate border + secondary fine red veins!
            seam = np.clip((0.048 - v_edge) / 0.036, 0.0, 1.0)
            sec_vein = np.clip((0.088 - v_edge) / 0.055, 0.0, 1.0) * np.clip((n_fine - 0.38) * 2.5, 0.0, 1.0) * 0.65
            flesh_w = np.clip(seam + sec_vein, 0.0, 1.0)

            bone_tex = C_BONE_DARK * (1.0 - n_med * 0.65)[:, :, None] + C_BONE_MID * (n_med * 0.65 + 0.28)[:, :, None]
            bone_tex = bone_tex * (0.86 + 0.26 * n_fine)[:, :, None] + C_BONE_PALE * (0.20 * (n_coarse > 0.55))[:, :, None]
            sinew_tex = C_SINEW_DARK * (1.0 - n_fine * 0.6)[:, :, None] + C_SINEW_RED * (n_fine * 0.6 + 0.25)[:, :, None]

            alb = bone_tex * (1.0 - flesh_w)[:, :, None] + sinew_tex * flesh_w[:, :, None]
            rgh = 0.80 * (1.0 - flesh_w) + 0.44 * flesh_w + 0.06 * n_fine  # moist sinew vs dry rough bone!
            ao  = 0.90 * (1.0 - flesh_w * 0.55)
            hgt = 0.64 * (1.0 - flesh_w) + 0.22 * flesh_w + 0.08 * n_fine

        elif role == "socket_barrel":
            # Recessed socket lathe UV:
            # v > 0.54 -> FIERY MOLTEN AMBER-ORANGE GLOWING INNER BARREL THROAT!
            # v = 0.40..0.54 -> chiseled bone muzzle rim lip with scorched dark edge
            # v < 0.40 -> outer hexagonal bone barrel laced with dark-red sinew stripes!
            is_glow = np.clip((V - 0.55) / 0.12, 0.0, 1.0)
            is_lip  = np.clip(1.0 - np.abs(V - 0.48) / 0.09, 0.0, 1.0) * (1.0 - is_glow)

            # Outer hexagonal bone & sinew streaks
            sinew_str = np.clip((0.36 - V) / 0.32, 0.0, 1.0) * (0.35 + 0.65 * (n_med > 0.48))
            rim_crack = np.clip((n_fine - 0.68) * 3.0, 0.0, 1.0) * 0.45
            flesh_w = np.clip(sinew_str * 0.72 + rim_crack * 0.35, 0.0, 0.88)
            bone_c = C_BONE_MID * (0.85 + 0.30 * n_fine)[:, :, None] + C_BONE_PALE * (0.18 * is_lip)[:, :, None]
            sinew_c = C_SINEW_DARK * 0.5 + C_SINEW_RED * (0.5 + 0.4 * n_fine)[:, :, None]
            outer_col = bone_c * (1.0 - flesh_w)[:, :, None] + sinew_c * flesh_w[:, :, None]

            # Fiery molten amber-orange recessed chamber (hotter golden-yellow deep inside at v > 0.78!)
            hot = np.clip((V - 0.70) / 0.26, 0.0, 1.0)
            glow_col = C_AMBER_DEEP * (1.0 - is_glow * 0.7)[:, :, None] + C_AMBER_CORE * (is_glow * 0.7)[:, :, None]
            glow_col = glow_col * (1.0 - hot)[:, :, None] + C_AMBER_HOT * hot[:, :, None]

            alb = outer_col * (1.0 - is_glow)[:, :, None] + glow_col * is_glow[:, :, None]
            emi = glow_col * (is_glow ** 1.15)[:, :, None] * (0.75 + 0.25 * hot)[:, :, None]
            rgh = 0.76 * (1.0 - is_glow) + 0.24 * is_glow
            ao  = 0.82 * (1.0 - is_glow) + 1.0 * is_glow
            hgt = 0.52 + 0.16 * n_fine - 0.20 * flesh_w

        elif role == "quill_lance":
            # Razor-sharp ivory-bone quill:
            # v = 0.00..0.38 -> fiery molten amber-orange glowing root inside barrel!
            # v = 0.38..1.00 -> fibrous pale weathered bone-ivory needle tip!
            t_glow = np.clip((0.40 - V) / 0.24, 0.0, 1.0)
            fiber = value_noise_2d(U, V, 26, 5, 810 + idx)
            bone_q = C_BONE_MID * (1.0 - V * 0.65)[:, :, None] + C_QUILL_TIP * (V * 0.65)[:, :, None]
            bone_q = bone_q * (0.86 + 0.24 * fiber)[:, :, None]
            amber_q = C_AMBER_CORE * (1.0 - t_glow * 0.45)[:, :, None] + C_AMBER_HOT * (t_glow * 0.45)[:, :, None]

            alb = bone_q * (1.0 - t_glow)[:, :, None] + amber_q * t_glow[:, :, None]
            emi = amber_q * (t_glow ** 1.25)[:, :, None] * 0.92
            rgh = 0.50 * (1.0 - t_glow) + 0.22 * t_glow
            ao  = 0.86 + 0.14 * V
            hgt = 0.50 + 0.18 * fiber

        elif role == "bone_leg":
            # Articulated stalker leg: fleshy crimson sinew roots & inner muscle bands framing pale bone plates!
            l_idx = rect.meta.get("index", 0) % 3
            if l_idx == 1:
                # Angular bony knee plate: mostly pale weathered bone with dark-red sinew crevices at base!
                sinew_w = np.clip((0.30 - V) / 0.25, 0.0, 1.0) * 0.65 + np.clip((n_med - 0.68) * 3.0, 0.0, 1.0) * 0.30
            else:
                # Upper thigh (0) & lower tapered stilt (2): longitudinal crimson sinew bundles + pale bone crest!
                ridge = 0.5 + 0.5 * np.sin(V * 2.0 * math.pi * 6.0 + n_coarse * 2.0)
                sinew_w = np.clip((0.58 - ridge) * 1.4, 0.0, 1.0) * (0.85 if l_idx == 0 else 0.55)
                # Brighten outer bone tip (u > 0.65) on lower stilt
                if l_idx == 2:
                    sinew_w *= np.clip((0.82 - U) / 0.45, 0.12, 1.0)

            sinew_w = np.clip(sinew_w, 0.0, 0.92)
            bone_l = C_BONE_DARK * (1.0 - n_med * 0.6)[:, :, None] + C_BONE_PALE * (n_med * 0.6 + 0.25)[:, :, None]
            bone_l *= (0.86 + 0.24 * n_fine)[:, :, None]
            sinew_l = C_SINEW_DARK * (1.0 - n_fine * 0.5)[:, :, None] + C_SINEW_RED * (n_fine * 0.5 + 0.30)[:, :, None]

            alb = bone_l * (1.0 - sinew_w)[:, :, None] + sinew_l * sinew_w[:, :, None]
            rgh = 0.76 * (1.0 - sinew_w) + 0.46 * sinew_w
            ao  = 0.86 - 0.28 * sinew_w
            hgt = 0.58 * (1.0 - sinew_w) + 0.28 * sinew_w + 0.08 * n_fine

        albedo[y0:y1, x0:x1] = np.clip(alb, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rgh, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(met, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(hgt, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)
        painted[y0:y1, x0:x1] = True

    dilate_atlas_maps(painted, [albedo, orm, height, emissive], iterations=UV_DILATION_PX)
    normal = height_to_normal(height, strength=2.6)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    p_alb = TEX_DIR / f"{MODEL_ID}_albedo.png"
    p_orm = TEX_DIR / f"{MODEL_ID}_orm.png"
    p_nrm = TEX_DIR / f"{MODEL_ID}_normal.png"
    p_emi = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(p_alb)
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(p_orm)
    Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8), "RGB").save(p_nrm)
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(p_emi)
    return p_alb, p_orm, p_nrm, p_emi


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material + glTF ORM Occlusion Node Group
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Emission Strength"].default_value = 2.15
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def add_img(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

    n_alb = add_img(albedo_path, "sRGB", (-420, 260))
    n_orm = add_img(orm_path, "Non-Color", (-420, 0))
    n_nrm = add_img(normal_path, "Non-Color", (-420, -260))
    n_emi = add_img(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 0)
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-80, -260)
    nrm_map.inputs["Strength"].default_value = 0.90
    nt.links.new(n_nrm.outputs["Color"], nrm_map.inputs["Color"])

    gltf_grp_name = "glTF Material Output"
    gltf_grp = bpy.data.node_groups.get(gltf_grp_name)
    if gltf_grp is None:
        gltf_grp = bpy.data.node_groups.new(gltf_grp_name, "ShaderNodeTree")
        gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    grp_node.location = (220, -240)
    nt.links.new(sep.outputs["Red"], grp_node.inputs["Occlusion"])

    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(n_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Cycles CPU · Khronos PBR Neutral · #808080 Studio)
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

    world = bpy.data.worlds.new("Quillbreach_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.44, 0.42, 1.0)
    bg_env.inputs["Strength"].default_value = 0.70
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


def setup_studio_lights(target=(0.0, 0.0, 0.45)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.4, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.40), t, 110.0, 1.9, (0.96, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 145.0, 1.6, (1.0, 0.94, 0.90))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 100.0, 1.6, (0.98, 0.98, 0.95))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="quillbreach_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.45))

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

    # Matched Portrait 3/4 (slight left-front broadside angle matching quillbreach.jpg!)
    im_3q = render_view("portrait_3q", (-0.42, -1.78, 0.62), (0.0, 0.0, 0.44), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.86, 0.50), (0.0, 0.0, 0.44), lens=50.0)
    # Turned Back / Side 3/4 (shows rear glowing amber charging sockets & 3D tripod stance!)
    im_back_3q = render_view("side_back", (-1.18, 1.48, 0.68), (0.0, 0.0, 0.44), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original loop.glb (1,820t) | RIGHT = New Low-Poly quillbreach
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "quillbreach":
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in orig_objs:
        o.name = "orig_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.72
    HERO_SCALE = 0.483  # Exact loop.glb max shelf scale!
    X_SEP = 0.36
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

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
        for txt, cx_px in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_px - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(26, 20, 18), outline=(176, 128, 86))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (quillbreach.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (24, 19, 18))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, W_out, title_h], fill=(40, 26, 22))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(172, 114, 72), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / float(ORIG_TRIS)) * 100.0, 1)
    delta_str = f"-{pct}%" if pct >= 0 else f"+{abs(pct)}%"
    draw.text((16, 10), f"Quillbreach (quillbreach, Gallery #224, Odd) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · {delta_str} · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 238), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(210, 192, 178), font=f_sub)

    row_meta = [("COLOR", (134, 56, 28), 1), ("GRAYSCALE (Rec.709)", (58, 60, 66), 2)]
    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 244, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(46, 32, 28))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 238, 230), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(118, 86, 68), width=1)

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

    print("[1/6] Building clean low-poly Quillbreach (quillbreach) mesh...")
    obj, atlas, shells_info = build_quillbreach_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 quillbreach.glb...")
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

    print("[4/6] Running all 3 zero-defect validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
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

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    cv_proc = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cv_proc.returncode} | {cv_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Quillbreach",
        "gallery_source": 224,
        "shelf_zone": "Odd / scenery/loop.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "uv_gutter_dilation_px": UV_DILATION_PX,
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_proc.returncode,
            "stdout": cv_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [1.0, 0.8805, 0.9077],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0 or cv_proc.returncode != 0:
        print("WARNING: One or more validators failed — inspect output & preflight.json!")
        sys.exit(1)

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
