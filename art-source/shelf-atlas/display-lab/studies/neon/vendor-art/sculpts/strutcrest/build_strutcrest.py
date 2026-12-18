#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Strutcrest (strutcrest, Gallery #172, Orbit League / Flick)

Proud, aristocratic low-poly stadium-mascot bird strutting in mid-parade:
  - Gigantic 7-lobe scalloped peacock fan crest spreading transversely behind the head,
    featuring a crisp 7-pointed white starburst center, royal cobalt-blue field, 7 golden-outlined
    cobalt diamond eye-spots, and chunky chiseled stadium-gold outer bevel border
  - Proud chin-up white avian head with golden crown cap, golden cheek wedges, royal blue nape,
    upturned faceted white beak with dark closed-mouth split & nostril, and half-closed snooty
    lavender-purple almond eyelids with bold curved black lash lines
  - Slender cobalt neck with white V-throat stripe atop a puffed-out white chest trimmed with a
    bold 3-point golden zigzag chevron collar and rich royal cobalt flanks/back
  - Twin short jaunty upturned 3-lobe scalloped wings (royal blue with bright diamond flecks and
    white-and-gold scalloped tips) and a 5-feather layered white/cobalt/gold fanned tail tuft
  - Iconic mid-stride strutting stance: right leg planted firmly flat on Z = 0.000, left leg bent
    at the avian hock and lifted proudly forward in mid-march; cobalt upper thigh cuffs, golden
    faceted shins with crisp white zigzag sock bands, and 4-toed (3 forward + 1 rear spur) golden
    feet tipped with sharp royal-cobalt claws

Technical Contract:
  - Target budget: ~1,400–2,200 tris (vs 1,224 raw loop.glb tris — dramatically richer silhouette,
    100% watertight manifold, zero inward normals, zero disconnected fragments!)
  - 1 OPAQUE PBR material (M_Strutcrest), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=14px inter-island spacing (zero cross-material bleed!)
  - Exact engine root node name: "strutcrest"
  - Extras: {"model": "strutcrest", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS -> preflight.json)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/strutcrest"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/strutcrest.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "strutcrest"
ASSET_NAME = "strutcrest"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Strutcrest"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1224
ORIG_DIMS_BLENDER = [0.68227, 0.70504, 1.0]
SHELF_MAX_M = 0.462
TEX_SIZE = 1024
UV_DILATION_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Disjoint UV Atlas Allocation (>=14px Gutters for 6px Dilation)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0072) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight Outward-Manifold Mesh Primitive Builders (Consistent Edge Winding!)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        """Assert EVERY undirected edge has exactly 2 incident faces with OPPOSITE edge directions!"""
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = False):
        self._verify_consistent_manifold(name, local_tris)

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
        """
        UV sphere where u=0.50 faces straight -Y (front!), u=0.0/1.0 faces +Y (back),
        v=1.0 is +Z top pole, v=0.0 is -Z bottom pole.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xf(Vector((0.0, 0.0, 1.0))), xf(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                # theta = pi/2 at s=0 (+Y), 3*pi/2 at s=segs/2 (-Y front!)
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_sculpted_torso(self, name: str, role: str, stations: list, rect: AtlasRect,
                           segs: int = 12, smooth: bool = False):
        """
        Faceted proud avian torso lofted from bottom rump/pelvis to upper shoulder collar.
        Each station: (z, cx, cy, rx, ry_front, ry_back)
        Azimuth: s=0 -> +Y back, s=segs/4 -> -X right, s=segs/2 -> -Y front puffed chest!, s=3*segs/4 -> +X left!
        UV: u = 0.02..0.98 (0.50 == straight -Y front breast!), v = 0.02..0.98 (bottom -> top)
        """
        z0, cx0, cy0, rx0, ryf0, ryb0 = stations[0]
        zt, cxt, cyt, rxt, ryft, rybt = stations[-1]

        verts = [
            Vector((cx0, cy0, z0 - 0.018)),  # 0: bottom pole
            Vector((cxt, cyt, zt + 0.016)),  # 1: top pole
        ]
        rings_idx = []
        for z, cx, cy, rx, ry_f, ry_b in stations:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                ct, st = math.cos(theta), math.sin(theta)
                # st < 0 -> front (-Y puffed breast), st > 0 -> back (+Y)
                ry = ry_f if st < 0.0 else ry_b
                # Subtle keel ridge along front breastbone!
                keel = 1.0 + 0.06 * max(0.0, -st) ** 3
                row.append(len(verts))
                verts.append(Vector((cx + ct * rx, cy + st * ry * keel, z)))
            rings_idx.append(row)

        n_st = len(rings_idx)
        tris, uvs = [], []

        r0 = rings_idx[0]
        v_bot, v_r0 = 0.02, 0.02 + 0.96 / (n_st + 1)
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), v_bot), (u1, v_r0), (u0, v_r0)))

        for ri in range(n_st - 1):
            va = 0.02 + 0.96 * ((ri + 1) / (n_st + 1))
            vb = 0.02 + 0.96 * ((ri + 2) / (n_st + 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        rl = rings_idx[-1]
        v_rl, v_top = 0.02 + 0.96 * (n_st / (n_st + 1)), 0.98
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_rl), (u1, v_rl)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_scalloped_fan(self, name: str, role: str, hub_pos, rot_euler,
                          n_lobes: int, span_deg: float, r_valley: float, r_peak: float,
                          r_bottom: float, t_hub: float, t_mid: float, t_rim: float,
                          cup_y: float, rect: AtlasRect, segs_per_lobe: int = 2,
                          crown_profile_fn=None, smooth: bool = False):
        """
        Watertight, thick, faceted, chiseled-rim scalloped fan shell (used for BOTH the iconic
        7-lobe royal peacock crest fan AND the twin 3-lobe scalloped wings!).

        Topology: homeomorphic to UV sphere (front_pole -> 5 concentric rings -> back_pole).
        Local fan frame BEFORE rot_euler:
          +X = fan right/left width, +Z = fan upward sweep, -Y = front face, +Y = back face!
        UV layout:
          lu in [0.02..0.88] spans the exact n_lobes scalloped arc (lobe k peak at (k+0.5)/n_lobes!)
          lu in [0.88..0.98] spans the buried bottom hub closure rays.
          lv in [0.50..0.98] = FRONT face (0.98 = hub center, 0.56 = inner bevel edge, 0.50 = outer ridge)
          lv in [0.02..0.50] = BACK face  (0.50 = outer ridge, 0.44 = back inner bevel, 0.02 = back hub)
        """
        hub = Vector(hub_pos)
        R = Euler(rot_euler, "XYZ").to_matrix()

        # Build strictly monotone perimeter rays (angle in radians measured from +Z toward +X)
        half_span = math.radians(span_deg * 0.5)
        n_arc = n_lobes * segs_per_lobe
        rays = []  # list of (angle_rad, outer_r, u_coord, is_arc)

        for i in range(n_arc + 1):
            t_arc = i / n_arc  # 0..1 from -half_span to +half_span
            ang = -half_span + t_arc * (2.0 * half_span)
            # Lobe local phase [0..1] per lobe: 0 & 1 = valley, 0.5 = sharp peak!
            lobe_pos = (i % segs_per_lobe) / segs_per_lobe
            tri_wave = 1.0 - abs(2.0 * lobe_pos - 1.0)  # 0 at valleys, 1 at peaks!
            r_raw = r_valley + (r_peak - r_valley) * (tri_wave ** 0.85)
            if crown_profile_fn is not None:
                r_raw *= crown_profile_fn(t_arc)
            u_val = 0.02 + 0.86 * t_arc
            rays.append((ang, r_raw, u_val, True))

        # 3 buried bottom closure rays completing the full 360° loop around hub!
        rem_start = half_span
        rem_end = 2.0 * math.pi - half_span
        for bi in range(1, 4):
            fb = bi / 4.0
            ang = rem_start + fb * (rem_end - rem_start)
            u_val = 0.88 + 0.10 * fb
            rays.append((ang, r_bottom, u_val, False))

        N = len(rays)

        # 5 concentric rings from front-mid -> front-bevel-in -> outer-ridge -> back-bevel-in -> back-mid
        # Each ring: (radial_frac, y_sign_and_t_factor, cup_frac, v_uv)
        ring_specs = [
            (0.48, -1.00, 0.42, 0.80),  # 0: front mid starburst ridge
            (0.84, -0.92, 0.86, 0.58),  # 1: front inner gold-rim bevel shoulder
            (1.00,  0.00, 1.00, 0.50),  # 2: chiseled outer golden ridge edge!
            (0.84, +0.92, 0.86, 0.42),  # 3: back inner gold-rim bevel shoulder
            (0.48, +1.00, 0.42, 0.20),  # 4: back mid rib ring
        ]

        verts = [
            hub + R @ Vector((0.0, -t_hub, 0.0)),  # 0: front hub pole
            hub + R @ Vector((0.0, +t_hub, 0.0)),  # 1: back hub pole
        ]
        rings_idx = []
        for r_frac, y_fac, c_frac, _ in ring_specs:
            row = []
            for ang, r_out, _, is_arc in rays:
                rr = r_out * r_frac
                lx = math.sin(ang) * rr
                lz = math.cos(ang) * rr
                # Subtle forward cupping on outer fan wings (-Y is forward!)
                lateral = abs(math.sin(ang)) if is_arc else 0.0
                cup = -cup_y * (lateral ** 1.6) * c_frac
                # Scale thickness cleanly near buried bottom so zero self-intersection
                base_t = t_mid if abs(r_frac - 0.48) < 0.1 else t_rim
                if not is_arc:
                    base_t = min(base_t, r_bottom * 0.34)
                ly = cup + y_fac * base_t
                row.append(len(verts))
                verts.append(hub + R @ Vector((lx, ly, lz)))
            rings_idx.append(row)

        tris, uvs = [], []

        # Front pole fan (idx 0 -> ring 0)
        r0 = rings_idx[0]
        v_fp = 0.98
        v_r0 = ring_specs[0][3]
        for s in range(N):
            sn = (s + 1) % N
            u0 = rays[s][2]
            u1 = rays[sn][2] if sn != 0 else 0.98
            tris.append((0, r0[s], r0[sn]))
            uvs.append(((0.5 * (u0 + u1), v_fp), (u0, v_r0), (u1, v_r0)))

        # Quad strips across the 5 concentric rings
        for ri in range(len(rings_idx) - 1):
            va = ring_specs[ri][3]
            vb = ring_specs[ri + 1][3]
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(N):
                sn = (s + 1) % N
                u0 = rays[s][2]
                u1 = rays[sn][2] if sn != 0 else 0.98
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        # Back pole fan (ring 4 -> idx 1)
        rl = rings_idx[-1]
        v_rl = ring_specs[-1][3]
        v_bp = 0.02
        for s in range(N):
            sn = (s + 1) % N
            u0 = rays[s][2]
            u1 = rays[sn][2] if sn != 0 else 0.98
            tris.append((rl[s], 1, rl[sn]))
            uvs.append(((u0, v_rl), (0.5 * (u0 + u1), v_bp), (u1, v_rl)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = False, cap_start_scale: float = 0.65,
                      cap_end_scale: float = 0.65, sharp_end: bool = False):
        """
        Watertight parallel-transport lofted tube / plume / beak / limb / toe.
        UV: u in [0.02..0.98] along length (0.02=start, 0.98=end/tip!), v in [0.02..0.98] around perimeter.
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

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
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.55))

        if cap_start_scale > 0.0:
            mid_s = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[0] - t_s * (rm_s * 0.28) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_start_scale
                mid_s.append(len(verts)); verts.append(p)
            rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        if not sharp_end and cap_end_scale > 0.0:
            mid_e = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[-1] + t_e * (rm_e * 0.28) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_end_scale
                mid_e.append(len(verts)); verts.append(p)
            rings_idx.append(mid_e)
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (rm_e * 0.55))
        else:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (rm_e * 2.15))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = 0.02 + 0.96 * ((r + 1) / total_steps), 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_flat_soled_toe(self, name: str, role: str, base_pos, dir_xy, length: float,
                           w_base: float, h_base: float, claw_len: float, rect: AtlasRect,
                           z_floor: float | None = 0.0, pitch_deg: float = 0.0):
        """
        Faceted 5-sided avian toe with a flat underside (optionally flush on Z=z_floor for planted foot!)
        and a crisp tapered royal-cobalt pyramidal claw tip!
        UV: u = 0.02..0.98 along toe (base -> golden shaft -> blue claw tip at u > 0.68!)
        """
        b = Vector(base_pos)
        d2 = Vector((dir_xy[0], dir_xy[1], 0.0)).normalized()
        cp = math.cos(math.radians(pitch_deg))
        sp = math.sin(math.radians(pitch_deg))
        fwd = Vector((d2.x * cp, d2.y * cp, sp)).normalized()
        side = Vector((-d2.y, d2.x, 0.0)).normalized()
        up = side.cross(fwd).normalized()
        if up.z < 0.0:
            up = -up

        # Cross-section: 5 vertices around pentagon with flat bottom edge (indices 0 & 4 on sole!)
        # Ordered CCW looking down +fwd:
        profile_5 = [
            (-0.78, 0.00),  # bottom-left
            (+0.78, 0.00),  # bottom-right
            (+1.00, 0.52),  # mid-right
            ( 0.00, 1.00),  # top ridge
            (-1.00, 0.52),  # mid-left
        ]

        # 3 stations along shaft + buried rear cap + sharp claw tip!
        st_specs = [
            (-0.014,            w_base * 0.82, h_base * 0.85),  # buried inside foot hub
            (length * 0.36,     w_base * 0.92, h_base * 0.92),  # golden mid shaft
            (length * 0.72,     w_base * 0.82, h_base * 0.84),  # gold/blue claw joint
            (length * 0.88,     w_base * 0.50, h_base * 0.54),  # claw taper
        ]

        def clamp_floor(pt: Vector) -> Vector:
            if z_floor is not None and pt.z < z_floor:
                return Vector((pt.x, pt.y, z_floor))
            return pt

        verts = [clamp_floor(b + fwd * (-0.024) + up * (h_base * 0.35))]  # 0: rear cap apex
        rings_idx = []
        for s_dist, w, h in st_specs:
            ctr = b + fwd * s_dist
            row = []
            for sx, su in profile_5:
                pt = ctr + side * (sx * w) + up * (su * h)
                if z_floor is not None:
                    # Keep sole flush at z_floor!
                    if su == 0.0:
                        pt = Vector((pt.x, pt.y, z_floor))
                    else:
                        pt = Vector((pt.x, pt.y, max(z_floor + 0.004, pt.z)))
                row.append(len(verts))
                verts.append(pt)
            rings_idx.append(row)

        tip_pt = b + fwd * (length + claw_len) + up * (h_base * 0.06)
        if z_floor is not None:
            tip_pt = Vector((tip_pt.x, tip_pt.y, z_floor + 0.002))
        apex_tip = len(verts)
        verts.append(tip_pt)

        segs = 5
        n_rings = len(rings_idx)
        total_steps = n_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((0, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(n_rings - 1):
            ua = 0.02 + 0.96 * ((r + 1) / total_steps)
            ub = 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (n_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_tip))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Strutcrest (strutcrest) Sculpted Geometry & Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_strutcrest_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (1024x1024, 100% Disjoint, >=14px Gutters for 6px Dilation!) ===
    # Top hero band (v: 0.600..0.988): Gigantic 7-lobe scalloped peacock fan crest!
    r_crest  = reg(AtlasRect("crest_fan",  "crest_fan",   0.012, 0.600, 0.988, 0.988))

    # Upper-mid band (v: 0.300..0.584): Puffed mascot torso, proud head, beak & neck!
    r_torso  = reg(AtlasRect("torso",      "bird_torso",  0.012, 0.300, 0.450, 0.584))
    r_head   = reg(AtlasRect("head",       "bird_head",   0.466, 0.300, 0.780, 0.584))
    r_beak   = reg(AtlasRect("beak",       "bird_beak",   0.796, 0.450, 0.988, 0.584))
    r_neck   = reg(AtlasRect("neck",       "bird_neck",   0.796, 0.300, 0.988, 0.434))

    # Lower-mid band (v: 0.156..0.284): Snooty lavender eyes, twin scalloped wings, 5 tail feathers!
    r_eye_l  = reg(AtlasRect("eye_l",      "snooty_eye",  0.012, 0.156, 0.140, 0.284, {"side": +1}))
    r_eye_r  = reg(AtlasRect("eye_r",      "snooty_eye",  0.156, 0.156, 0.284, 0.284, {"side": -1}))
    r_wing_l = reg(AtlasRect("wing_l",     "bird_wing",   0.300, 0.156, 0.472, 0.284, {"side": +1}))
    r_wing_r = reg(AtlasRect("wing_r",     "bird_wing",   0.488, 0.156, 0.660, 0.284, {"side": -1}))
    tail_rects = build_grid_rects("tail",  "tail_plume",  5, cols=5, rows=1,
                                  u0=0.676, v0=0.156, u1=0.988, v1=0.284, pad=0.0072)
    atlas.extend(tail_rects)

    # Bottom band (v: 0.012..0.140): Cobalt thighs, golden white-zigzag shins, foot hubs & 8 clawed toes!
    thigh_rects = build_grid_rects("thigh", "cobalt_thigh", 2, cols=2, rows=1,
                                   u0=0.012, v0=0.012, u1=0.190, v1=0.140, pad=0.0072)
    shin_rects  = build_grid_rects("shin",  "gold_shin",    2, cols=2, rows=1,
                                   u0=0.206, v0=0.012, u1=0.430, v1=0.140, pad=0.0072)
    hub_rects   = build_grid_rects("hub",   "foot_hub",     2, cols=2, rows=1,
                                   u0=0.446, v0=0.012, u1=0.580, v1=0.140, pad=0.0072)
    toe_rects   = build_grid_rects("toe",   "bird_toe",     8, cols=4, rows=2,
                                   u0=0.596, v0=0.012, u1=0.988, v1=0.140, pad=0.0072)
    atlas.extend(thigh_rects)
    atlas.extend(shin_rects)
    atlas.extend(hub_rects)
    atlas.extend(toe_rects)

    # =========================================================================
    # 1. GIGANTIC 7-LOBE SCALLOPED PEACOCK FAN CREST (Hero Crown Halo!)
    # =========================================================================
    # Spreads transversely left-to-right (-X to +X) directly behind the crown of the head,
    # sweeping majestically up and back so it commands the upper ~46% of the silhouette!
    def crest_crown_scale(t_arc: float) -> float:
        return 0.92 + 0.13 * math.sin(t_arc * math.pi)

    mb.add_scalloped_fan(
        "crest_fan", "crest_fan",
        hub_pos=(0.0, -0.012, 0.652),
        rot_euler=(math.radians(-30.0), 0.0, 0.0),
        n_lobes=7, span_deg=214.0,
        r_valley=0.332, r_peak=0.415, r_bottom=0.048,
        t_hub=0.032, t_mid=0.026, t_rim=0.025,
        cup_y=0.046, rect=r_crest, segs_per_lobe=2,
        crown_profile_fn=crest_crown_scale, smooth=False,
    )

    # =========================================================================
    # 2. PROUD CHIN-UP HEAD, UPTURNED WHITE BEAK & SNOOTY LAVENDER EYES
    # =========================================================================
    head_c = Vector((0.0, -0.072, 0.658))
    head_rot = (math.radians(26.0), 0.0, 0.0)
    mb.add_sphere(
        "head", "bird_head", head_c, 0.092,
        segs=12, rings=7, rect=r_head,
        scale_xyz=(0.95, 1.18, 1.00), rot_euler=head_rot, smooth=False,
    )

    # Full seamless upturned white conical beak jutting proudly forward-up (-Y, +Z)!
    beak_pts = [
        (0.0, -0.114, 0.654),  # deeply embedded inside front of head
        (0.0, -0.162, 0.674),  # full white cheek-to-beak bridge
        (0.0, -0.204, 0.696),  # crisp mid taper
        (0.0, -0.236, 0.714),  # sharp pre-tip
    ]
    beak_rad = [(0.056, 0.054), (0.043, 0.042), (0.025, 0.026), (0.011, 0.012)]
    mb.add_loft_tube(
        "beak", "bird_beak", beak_pts, beak_rad,
        segs=6, rect=r_beak, up_hint=(0.0, 0.0, 1.0),
        smooth=False, cap_start_scale=0.60, sharp_end=True,
    )

    # Twin smooth-shaded half-closed snooty lavender-lilac almond eyelids!
    for side, s_lbl, r_eye in ((+1, "l", r_eye_l), (-1, "r", r_eye_r)):
        eye_pos = Vector((side * 0.062, -0.112, 0.684))
        yaw = side * math.radians(-62.0)
        pitch = math.radians(20.0)
        roll = side * math.radians(-12.0)
        mb.add_sphere(
            f"eye_{s_lbl}", "snooty_eye", eye_pos, 0.036,
            segs=10, rings=6, rect=r_eye,
            scale_xyz=(1.14, 0.60, 0.68), rot_euler=(pitch, roll, yaw), smooth=True,
        )

    # =========================================================================
    # 3. SLENDER REGAL NECK & PUFFED-OUT STADIUM-MASCOT TORSO
    # =========================================================================
    neck_pts = [
        (0.0, -0.058, 0.495),  # rooted deep inside upper torso
        (0.0, -0.058, 0.555),  # slender proud mid-neck
        (0.0, -0.064, 0.614),  # upper throat embedded inside head
    ]
    neck_rad = [(0.052, 0.058), (0.038, 0.044), (0.046, 0.052)]
    mb.add_loft_tube(
        "neck", "bird_neck", neck_pts, neck_rad,
        segs=8, rect=r_neck, up_hint=(0.0, -1.0, 0.0), smooth=False,
    )

    # Plump proud bird chest (puffed white front + bold golden zigzag collar + deep cobalt back & rump!)
    torso_stations = [
        # (z, cx, cy, rx, ry_front, ry_back)
        (0.304, 0.0, +0.026, 0.074, 0.078, 0.092),  # lower pelvis/belly
        (0.352, 0.0, +0.008, 0.110, 0.144, 0.132),  # plump lower breast & rump
        (0.412, 0.0, -0.012, 0.130, 0.194, 0.138),  # full proud puffed chest apex!
        (0.468, 0.0, -0.024, 0.118, 0.172, 0.122),  # upper chest (bold golden zigzag chevron!)
        (0.514, 0.0, -0.038, 0.086, 0.106, 0.090),  # cobalt collar shoulder taper
        (0.540, 0.0, -0.050, 0.054, 0.064, 0.062),  # neck root socket
    ]
    mb.add_sculpted_torso("torso", "bird_torso", torso_stations, r_torso, segs=12, smooth=False)

    # =========================================================================
    # 4. TWIN SHORT JAUNTY UPTURNED 3-LOBE SCALLOPED WINGS
    # =========================================================================
    for side, s_lbl, r_w in ((+1, "l", r_wing_l), (-1, "r", r_wing_r)):
        wing_hub = Vector((side * 0.092, +0.014, 0.418))
        rot_w = (
            math.radians(-46.0),           # perked jauntily up & back!
            side * math.radians(22.0),     # flared outward from flanks!
            side * math.radians(-74.0),    # aligned cleanly along flank side!
        )
        mb.add_scalloped_fan(
            f"wing_{s_lbl}", "bird_wing",
            hub_pos=wing_hub, rot_euler=rot_w,
            n_lobes=3, span_deg=124.0,
            r_valley=0.134, r_peak=0.182, r_bottom=0.032,
            t_hub=0.025, t_mid=0.020, t_rim=0.018,
            cup_y=0.016, rect=r_w, segs_per_lobe=2, smooth=False,
        )

    # =========================================================================
    # 5. PERKY 5-FEATHER LAYERED BROAD FANNED TAIL TUFT (White / Cobalt / Gold Tips!)
    # =========================================================================
    tail_root = Vector((0.0, +0.106, 0.390))
    tail_specs = [
        # (yaw_deg, pitch_deg, length, width, thick)
        (  0.0,  +28.0, 0.236, 0.052, 0.013),  # 0: top-center hero leaf plume
        (+24.0,  +16.0, 0.220, 0.048, 0.012),  # 1: upper-left leaf plume
        (-24.0,  +16.0, 0.220, 0.048, 0.012),  # 2: upper-right leaf plume
        (+38.0,   -4.0, 0.198, 0.044, 0.011),  # 3: lower-left sweeping plume
        (-38.0,   -4.0, 0.198, 0.044, 0.011),  # 4: lower-right sweeping plume
    ]
    for ti, (yaw_d, pitch_d, t_len, t_w, t_th) in enumerate(tail_specs):
        yr = math.radians(yaw_d)
        pr = math.radians(pitch_d)
        d_fwd = Vector((math.sin(yr) * math.cos(pr), math.cos(yr) * math.cos(pr), math.sin(pr))).normalized()
        droop = Vector((0.0, 0.0, -0.028))
        p0 = tail_root - d_fwd * 0.032
        p1 = tail_root + d_fwd * (t_len * 0.38) + Vector((0.0, 0.0, 0.012))
        p2 = tail_root + d_fwd * (t_len * 0.74) + droop * 0.45
        p3 = tail_root + d_fwd * (t_len * 0.92) + droop
        mb.add_loft_tube(
            f"tail_{ti}", "tail_plume",
            [p0, p1, p2, p3],
            [(t_w * 0.48, t_th * 0.85), (t_w * 1.00, t_th), (t_w * 0.82, t_th * 0.78), (t_w * 0.34, t_th * 0.42)],
            segs=6, rect=tail_rects[ti], up_hint=(0.0, 0.0, 1.0),
            smooth=False, cap_start_scale=0.55, sharp_end=True,
        )

    # =========================================================================
    # 6. STURDY STRUTTING LEGS, WHITE-ZIGZAG SOCK SHINS & BLUE-CLAWED FEET
    # =========================================================================
    # --- RIGHT LEG (-X): PLANTED FIRMLY FLAT ON Z = 0.000! ---
    r_hip   = Vector((-0.072, +0.022, 0.344))
    r_knee  = Vector((-0.080, +0.088, 0.244))  # crisp backward-bent avian hock!
    r_hock  = Vector((-0.082, +0.104, 0.222))
    r_mid   = Vector((-0.082, +0.062, 0.124))
    r_ankle = Vector((-0.082, +0.018, 0.028))

    mb.add_loft_tube(
        "thigh_r", "cobalt_thigh",
        [r_hip + Vector((0.0, 0.0, 0.032)), r_hip, r_knee + Vector((0.0, -0.006, 0.010))],
        [0.056, 0.052, 0.039],
        segs=8, rect=thigh_rects[0], up_hint=(0.0, -1.0, 0.0), smooth=False,
    )
    mb.add_loft_tube(
        "shin_r", "gold_shin",
        [r_knee + Vector((0.0, -0.010, 0.024)), r_hock, r_mid, r_ankle, Vector((r_ankle.x, r_ankle.y, 0.014))],
        [0.031, 0.028, 0.025, 0.026, 0.028],
        segs=6, rect=shin_rects[0], up_hint=(0.0, -1.0, 0.0), smooth=False,
    )
    mb.add_sphere(
        "foot_hub_r", "foot_hub",
        (r_ankle.x, r_ankle.y, 0.024), 0.032,
        segs=6, rings=4, rect=hub_rects[0],
        scale_xyz=(1.15, 1.15, 0.750), smooth=False,
    )
    planted_toe_specs = [
        (  0.0, 0.098, 0.019, 0.028, 0.034),  # center forward toe
        (+38.0, 0.082, 0.017, 0.026, 0.028),  # inner-left forward toe
        (-38.0, 0.082, 0.017, 0.026, 0.028),  # outer-right forward toe
        (180.0, 0.054, 0.017, 0.026, 0.024),  # rear spur toe (+Y)
    ]
    for ti, (ang_d, t_len, wb, hb, cl) in enumerate(planted_toe_specs):
        ar = math.radians(ang_d)
        dxy = (math.sin(ar), -math.cos(ar))
        mb.add_flat_soled_toe(
            f"toe_r{ti}", "bird_toe",
            base_pos=(r_ankle.x, r_ankle.y, 0.000),
            dir_xy=dxy, length=t_len, w_base=wb, h_base=hb, claw_len=cl,
            rect=toe_rects[ti], z_floor=0.000, pitch_deg=0.0,
        )

    # --- LEFT LEG (+X): HIGH-STEPPING STRUTTING PARADE STRIDE! ---
    l_hip   = Vector((+0.072, -0.048, 0.344))
    l_knee  = Vector((+0.080, -0.028, 0.276))
    l_hock  = Vector((+0.084, +0.024, 0.248))  # sharp backward-bent avian hock!
    l_mid   = Vector((+0.086, -0.076, 0.198))  # proud forward-marching shin!
    l_ankle = Vector((+0.088, -0.168, 0.148))  # jaunty lifted foot!

    mb.add_loft_tube(
        "thigh_l", "cobalt_thigh",
        [l_hip + Vector((0.0, 0.0, 0.032)), l_hip, l_knee],
        [0.056, 0.052, 0.039],
        segs=8, rect=thigh_rects[1], up_hint=(0.0, -1.0, 0.0), smooth=False,
    )
    mb.add_loft_tube(
        "shin_l", "gold_shin",
        [l_knee + Vector((0.0, 0.0, 0.018)), l_hock, l_mid, l_ankle],
        [0.031, 0.028, 0.025, 0.027],
        segs=6, rect=shin_rects[1], up_hint=(0.0, -1.0, 0.0), smooth=False,
    )
    mb.add_sphere(
        "foot_hub_l", "foot_hub",
        l_ankle, 0.032,
        segs=6, rings=4, rect=hub_rects[1],
        scale_xyz=(1.15, 1.15, 0.85), smooth=False,
    )
    lifted_toe_specs = [
        (  0.0, 0.096, 0.018, 0.027, 0.034, -22.0),
        (+38.0, 0.080, 0.017, 0.025, 0.028, -20.0),
        (-38.0, 0.080, 0.017, 0.025, 0.028, -20.0),
        (180.0, 0.052, 0.017, 0.025, 0.024,  -8.0),
    ]
    for ti, (ang_d, t_len, wb, hb, cl, ptch) in enumerate(lifted_toe_specs):
        ar = math.radians(ang_d)
        dxy = (math.sin(ar), -math.cos(ar))
        mb.add_flat_soled_toe(
            f"toe_l{ti}", "bird_toe",
            base_pos=(l_ankle.x, l_ankle.y, l_ankle.z - 0.014),
            dir_xy=dxy, length=t_len, w_base=wb, h_base=hb, claw_len=cl,
            rect=toe_rects[4 + ti], z_floor=None, pitch_deg=ptch,
        )

    # =========================================================================
    # Normalize exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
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
# Procedural 4 x 1024x1024 Painterly Stadium-Mascot PBR Painter (6px Dilation!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=3):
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


def _rect_to_px(rect: AtlasRect, pad_px: int = UV_DILATION_PX):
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


def _height_to_normal(height: np.ndarray, strength: float = 1.8) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _mix(a, b, t):
    t3 = np.clip(t, 0.0, 1.0)[:, :, None]
    return a * (1.0 - t3) + b * t3


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Deep rich electric royal ultramarine cobalt + vivid stadium marigold gold + crisp ivory white
    # (Calibrated in both sRGB color AND Rec.709 grayscale luma to match strutcrest.jpg!)
    COBALT_DEEP  = np.array([0.018, 0.048, 0.360], dtype=np.float32)
    COBALT_MID   = np.array([0.038, 0.112, 0.660], dtype=np.float32)
    COBALT_HI    = np.array([0.088, 0.215, 0.850], dtype=np.float32)

    GOLD_DEEP    = np.array([0.740, 0.440, 0.018], dtype=np.float32)
    GOLD_MID     = np.array([0.965, 0.715, 0.060], dtype=np.float32)
    GOLD_HI      = np.array([1.000, 0.885, 0.245], dtype=np.float32)

    WHITE_SHAD   = np.array([0.780, 0.805, 0.860], dtype=np.float32)
    WHITE_PURE   = np.array([0.975, 0.980, 0.992], dtype=np.float32)

    LAV_LO       = np.array([0.420, 0.305, 0.835], dtype=np.float32)
    LAV_HI       = np.array([0.690, 0.580, 0.975], dtype=np.float32)
    INK_BLACK    = np.array([0.025, 0.025, 0.040], dtype=np.float32)

    alb = np.full((H, W, 3), COBALT_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 0.94
    orm[:, :, 1] = 0.52
    orm[:, :, 2] = 0.04
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        n_big = _smooth_noise_2d(lu, lv, seed=11 + idx * 13, freq_u=5.0, freq_v=5.0, octaves=3)
        n_med = _smooth_noise_2d(lu, lv, seed=29 + idx * 17, freq_u=14.0, freq_v=14.0, octaves=3)
        n_fin = _smooth_noise_2d(lu, lv, seed=47 + idx * 19, freq_u=32.0, freq_v=32.0, octaves=2)
        brush = 0.55 * n_med + 0.45 * n_fin

        cobalt = _mix(COBALT_DEEP[None, None, :], COBALT_HI[None, None, :], 0.22 + 0.56 * brush)
        gold   = _mix(GOLD_DEEP[None, None, :],   GOLD_HI[None, None, :],   0.32 + 0.60 * brush)
        white  = _mix(WHITE_SHAD[None, None, :],  WHITE_PURE[None, None, :], 0.50 + 0.50 * brush)

        col   = cobalt.copy()
        ao    = np.full_like(lu, 0.92)
        rough = np.full_like(lu, 0.52)
        metal = np.full_like(lu, 0.04)
        hgt   = 0.50 + 0.08 * (n_fin - 0.5)
        em    = np.zeros((*lu.shape, 3), dtype=np.float32)

        role = rect.role

        if role == "crest_fan":
            # === HERO 7-LOBE SCALLOPED PEACOCK CREST (FRONT & BACK!) ===
            t_arc = np.clip((lu - 0.02) / 0.86, 0.0, 0.9999)
            lobe_u = (t_arc * 7.0) % 1.0
            du_lobe = np.abs(lobe_u - 0.5)  # 0 at lobe center peak, 0.5 at valleys

            is_front = lv >= 0.50
            r_front = np.clip((0.98 - lv) / 0.48, 0.0, 1.0)
            r_back  = np.clip((lv - 0.02) / 0.48, 0.0, 1.0)
            rad = np.where(is_front, r_front, r_back)

            barbs = 0.5 + 0.5 * np.sin(2.0 * math.pi * (t_arc * 56.0 + 0.12 * n_med))
            cobalt_f = _mix(COBALT_DEEP[None, None, :], COBALT_HI[None, None, :], 0.20 + 0.48 * brush + 0.16 * barbs)

            # 1) Front face: Razor-sharp 7-pointed white starburst radiating from hub!
            star_edge = 0.48 - 0.64 * du_lobe
            star_m = np.clip((star_edge - r_front) / 0.020, 0.0, 1.0) * is_front.astype(np.float32)
            valley_split = np.clip((0.065 - (0.5 - du_lobe)) / 0.022, 0.0, 1.0) * np.clip((r_front - 0.16) / 0.08, 0.0, 1.0)
            star_m = np.clip(star_m * (1.0 - 0.85 * valley_split), 0.0, 1.0)

            # 2) Front face: 7 CRISP SYMMETRIC polar-corrected golden-outlined royal-blue diamond eye-spots!
            # Scale angular width by (r_front / 0.64) so the diamond is perfectly symmetric in 3D fan space!
            du_world = du_lobe * np.clip(r_front / 0.635, 0.55, 1.45)
            d_diamond = (du_world / 0.275) + (np.abs(r_front - 0.635) / 0.132)
            dia_outer = np.clip((1.00 - d_diamond) / 0.048, 0.0, 1.0) * is_front.astype(np.float32)
            dia_inner = np.clip((0.50 - d_diamond) / 0.048, 0.0, 1.0) * is_front.astype(np.float32)
            dia_gold_ring = np.clip(dia_outer - dia_inner, 0.0, 1.0)

            # 3) Back face: bold golden radial feather ribs + deep cobalt plumage!
            back_f = (~is_front).astype(np.float32)
            back_rib = np.clip((0.125 - du_lobe) / 0.032, 0.0, 1.0) * np.clip((r_back - 0.10) / 0.12, 0.0, 1.0) * back_f
            back_gold_m = np.clip(back_rib * 0.88, 0.0, 1.0)

            # 4) Thick chiseled golden-yellow outer rim border!
            rim_m = np.clip((rad - 0.815) / 0.020, 0.0, 1.0)

            col = cobalt_f
            valley_ao = 1.0 - 0.30 * np.clip((du_lobe - 0.34) / 0.16, 0.0, 1.0) * np.clip((0.82 - rad) / 0.15, 0.0, 1.0)
            col = col * valley_ao[:, :, None]
            col = _mix(col, white, star_m)
            col = _mix(col, COBALT_MID[None, None, :] * (0.85 + 0.18 * brush[:, :, None]), dia_inner)
            gold_all = np.clip(np.maximum(np.maximum(dia_gold_ring, rim_m), back_gold_m), 0.0, 1.0)
            col = _mix(col, gold, gold_all)

            buried = np.clip((lu - 0.88) / 0.015, 0.0, 1.0)
            col = _mix(col, cobalt_f, buried * (1.0 - rim_m))

            ao    = np.clip(0.84 + 0.16 * valley_ao - 0.10 * np.clip((0.16 - rad) / 0.16, 0.0, 1.0), 0.65, 1.0)
            rough = 0.50 * (1.0 - gold_all) + 0.34 * gold_all + 0.08 * star_m
            metal = 0.04 * (1.0 - gold_all) + 0.24 * gold_all
            hgt   = 0.50 + 0.14 * barbs * (1.0 - rim_m) + 0.24 * dia_gold_ring + 0.18 * rim_m + 0.10 * star_m
            em    = gold * (0.045 * gold_all[:, :, None])

        elif role == "bird_torso":
            # === PUFFED WHITE BREAST + BOLD 3-POINT GOLDEN ZIGZAG COLLAR + DEEP COBALT BACK ===
            dx_f = np.abs(lu - 0.50)
            chest_w = 0.245 * (0.80 + 0.26 * np.sin(np.clip((lv - 0.12) / 0.74, 0.0, 1.0) * math.pi))
            in_front = np.clip((chest_w - dx_f) / 0.016, 0.0, 1.0)

            zig = 0.075 * (1.0 - 2.0 * np.abs(((lu - 0.50) * 7.8 + 0.5) % 1.0 - 0.5))
            white_bot = np.clip((lv - 0.18) / 0.022, 0.0, 1.0)
            zig_bot_y = 0.605 + zig
            zig_top_y = 0.730 + zig
            white_m = in_front * white_bot * np.clip((zig_bot_y - lv) / 0.015, 0.0, 1.0)
            gold_collar_m = (
                np.clip((chest_w + 0.025 - dx_f) / 0.016, 0.0, 1.0)
                * np.clip((lv - zig_bot_y) / 0.015, 0.0, 1.0)
                * np.clip((zig_top_y - lv) / 0.015, 0.0, 1.0)
            )

            col = cobalt
            col = _mix(col, white, white_m)
            col = _mix(col, gold, gold_collar_m)
            ao  = np.clip(0.84 + 0.16 * np.sin(lv * math.pi), 0.72, 1.0)
            rough = 0.52 * (1.0 - gold_collar_m) + 0.34 * gold_collar_m + 0.08 * white_m
            metal = 0.04 * (1.0 - gold_collar_m) + 0.24 * gold_collar_m
            hgt   = 0.50 + 0.10 * (brush - 0.5) + 0.20 * gold_collar_m
            em    = gold * (0.040 * gold_collar_m[:, :, None])

        elif role == "bird_head":
            # === WHITE FACE + GOLDEN CROWN CAP + BOLD GOLDEN CHEEK WEDGES + DEEP COBALT NAPE ===
            dx_f = np.abs(lu - 0.50)
            face_edge = 0.280 + 0.08 * np.clip((lv - 0.35) / 0.45, 0.0, 1.0)
            white_face = np.clip((face_edge - dx_f) / 0.020, 0.0, 1.0)

            crown_line = 0.720 - 0.050 * np.exp(-((dx_f / 0.18) ** 2))
            gold_crown = np.clip((lv - crown_line) / 0.020, 0.0, 1.0) * np.clip((0.38 - dx_f) / 0.03, 0.0, 1.0)

            cheek_u = np.abs(dx_f - 0.220)
            cheek_v = np.abs(lv - 0.330)
            cheek_tri = np.clip((0.128 - (cheek_u * 1.08 + cheek_v * 0.98)) / 0.016, 0.0, 1.0)

            col = cobalt
            col = _mix(col, white, white_face)
            gold_m = np.clip(np.maximum(gold_crown, cheek_tri), 0.0, 1.0)
            col = _mix(col, gold, gold_m)
            ao = np.clip(0.86 + 0.14 * lv, 0.76, 1.0)
            rough = 0.54 * (1.0 - gold_m) + 0.34 * gold_m
            metal = 0.03 * (1.0 - gold_m) + 0.22 * gold_m
            hgt = 0.50 + 0.08 * (brush - 0.5) + 0.14 * gold_m

        elif role == "bird_beak":
            # === CRISP UPTURNED WHITE BEAK WITH JET-BLACK MOUTH SPLIT & NOSTRIL DOT ===
            col = white.copy()
            col = _mix(col, WHITE_SHAD[None, None, :] * 0.94, np.clip((0.24 - lu) / 0.18, 0.0, 1.0))

            d_side1 = np.minimum(lv, 1.0 - lv)
            d_side2 = np.abs(lv - 0.50)
            d_mouth = np.minimum(d_side1, d_side2)
            mouth_line = (
                np.clip((0.034 - d_mouth) / 0.012, 0.0, 1.0)
                * np.clip((lu - 0.32) / 0.08, 0.0, 1.0)
                * np.clip((0.97 - lu) / 0.03, 0.0, 1.0)
            )
            tip_dark = np.clip((lu - 0.92) / 0.04, 0.0, 1.0) * 0.70
            nostril1 = np.exp(-(((lu - 0.72) / 0.032) ** 2 + ((lv - 0.14) / 0.028) ** 2))
            nostril2 = np.exp(-(((lu - 0.72) / 0.032) ** 2 + ((lv - 0.36) / 0.028) ** 2))
            ink_m = np.clip(np.maximum(np.maximum(mouth_line, tip_dark), np.maximum(nostril1, nostril2)), 0.0, 1.0)

            col = _mix(col, INK_BLACK[None, None, :], ink_m)
            rough = 0.36 * (1.0 - ink_m) + 0.25 * ink_m
            metal = np.full_like(lu, 0.03)
            hgt = 0.55 - 0.25 * mouth_line

        elif role == "snooty_eye":
            # === HALF-CLOSED SNOOTY RICH-LAVENDER EYELIDS WITH SLEEK CURVED BLACK LASH ARC ===
            grad_v = np.clip((lv - 0.28) / 0.50, 0.0, 1.0)
            col = _mix(LAV_LO[None, None, :], LAV_HI[None, None, :], 0.20 + 0.72 * grad_v)
            side = rect.meta.get("side", 1)
            curve_y = 0.30 + 0.055 * ((lu - 0.50) * 2.2) ** 2 + (0.035 * side * (lu - 0.50))
            lower_lash = np.clip((0.072 - np.abs(lv - curve_y)) / 0.018, 0.0, 1.0)
            upper_rim = np.clip((lv - 0.80) / 0.05, 0.0, 1.0) * 0.82
            below_lash = np.clip((curve_y - 0.058 - lv) / 0.03, 0.0, 1.0)
            col = _mix(col, white, below_lash)
            black_m = np.clip(np.maximum(lower_lash, upper_rim), 0.0, 1.0)
            col = _mix(col, INK_BLACK[None, None, :], black_m)
            lid_hi = np.exp(-(((lu - 0.50) / 0.20) ** 2 + ((lv - 0.58) / 0.13) ** 2)) * (1.0 - black_m) * (1.0 - below_lash)
            col = np.clip(col + lid_hi[:, :, None] * 0.16, 0.0, 1.0)
            ao = np.full_like(lu, 0.96)
            rough = 0.30 * (1.0 - black_m) + 0.35 * black_m
            metal = np.full_like(lu, 0.02)
            hgt = 0.55 - 0.20 * lower_lash
            em = LAV_LO[None, None, :] * (0.04 * (1.0 - black_m[:, :, None]) * (1.0 - below_lash[:, :, None]))

        elif role == "bird_neck":
            d_front = np.abs(lv - 0.25)
            throat_w = 0.12 + 0.08 * lu
            white_v = np.clip((throat_w - d_front) / 0.020, 0.0, 1.0)
            col = _mix(cobalt, white, white_v)
            ao = np.clip(0.84 + 0.14 * lu, 0.76, 1.0)
            rough = 0.50 + 0.08 * white_v
            metal = np.full_like(lu, 0.04)

        elif role == "bird_wing":
            t_arc = np.clip((lu - 0.02) / 0.86, 0.0, 0.9999)
            lobe_u = (t_arc * 3.0) % 1.0
            du_lobe = np.abs(lobe_u - 0.5)
            is_front = lv >= 0.50
            rad = np.where(is_front, np.clip((0.98 - lv) / 0.48, 0.0, 1.0), np.clip((lv - 0.02) / 0.48, 0.0, 1.0))

            gold_tip = np.clip((rad - 0.76) / 0.030, 0.0, 1.0)
            white_tip = np.clip((rad - 0.62) / 0.030, 0.0, 1.0) * (1.0 - gold_tip) * np.clip((0.34 - du_lobe) / 0.10, 0.0, 1.0)
            fleck_d = (du_lobe / 0.20) + (np.abs(rad - 0.46) / 0.13)
            fleck_m = np.clip((1.0 - fleck_d) / 0.12, 0.0, 1.0) * (t_arc > 0.12).astype(np.float32)

            col = cobalt
            col = _mix(col, white, np.clip(white_tip + 0.95 * fleck_m, 0.0, 1.0))
            col = _mix(col, gold, gold_tip)
            rough = 0.48 * (1.0 - gold_tip) + 0.34 * gold_tip
            metal = 0.04 * (1.0 - gold_tip) + 0.24 * gold_tip
            hgt = 0.50 + 0.16 * gold_tip + 0.10 * fleck_m

        elif role == "tail_plume":
            # === BRIGHT WHITE VANES + CRISP ROYAL-BLUE CENTER STRIPE + BOLD GOLDEN OUTER TIP ===
            col = white.copy()
            blue_m = np.clip((lu - 0.14) / 0.05, 0.0, 1.0) * np.clip((0.64 - lu) / 0.06, 0.0, 1.0)
            # Keep upper & side edges crisp white, place bold royal-blue chevron along center spine!
            chev = np.abs(np.sin(lv * math.pi * 2.0))
            blue_band = blue_m * np.clip((0.52 - chev * 0.42) / 0.16, 0.0, 1.0)
            gold_tip = np.clip((lu - 0.60) / 0.05, 0.0, 1.0)

            col = _mix(col, cobalt, blue_band)
            col = _mix(col, gold, gold_tip)
            rough = 0.52 * (1.0 - gold_tip) + 0.34 * gold_tip
            metal = 0.04 * (1.0 - gold_tip) + 0.22 * gold_tip
            hgt = 0.50 + 0.14 * gold_tip
            em = gold * (0.035 * gold_tip[:, :, None])

        elif role == "cobalt_thigh":
            col = cobalt
            ao = np.clip(0.76 + 0.22 * lu, 0.72, 0.98)
            rough = np.full_like(lu, 0.48)
            metal = np.full_like(lu, 0.05)

        elif role == "gold_shin":
            # === GOLDEN AVIAN SHINS WITH BOLD SIGNATURE WHITE ZIGZAG SOCK BAND! ===
            # Placed cleanly on lower straight shin segment (lu ~ 0.52..0.72)!
            zig_sock = 0.062 * (1.0 - 2.0 * np.abs((lv * 3.0) % 1.0 - 0.5))
            sock_m = (
                np.clip((lu - (0.52 + zig_sock)) / 0.016, 0.0, 1.0)
                * np.clip(((0.68 + zig_sock) - lu) / 0.016, 0.0, 1.0)
            )
            scales = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 18.0 + 0.25 * np.sin(2.0 * math.pi * lv * 3.0)))
            col = _mix(gold * (0.90 + 0.14 * scales[:, :, None]), white, sock_m)
            ao = np.clip(0.84 + 0.14 * np.sin(lu * math.pi), 0.78, 0.98)
            rough = 0.44 * (1.0 - sock_m) + 0.56 * sock_m
            metal = 0.08 * (1.0 - sock_m) + 0.02 * sock_m
            hgt = 0.50 + 0.12 * scales * (1.0 - sock_m) + 0.12 * sock_m

        elif role == "foot_hub":
            col = gold
            rough = np.full_like(lu, 0.44)
            metal = np.full_like(lu, 0.08)

        elif role == "bird_toe":
            # === STURDY GOLDEN TOES WITH BOLD DEEP-COBALT CLAW TIPS! ===
            claw_m = np.clip((lu - 0.56) / 0.028, 0.0, 1.0)
            col = _mix(gold, cobalt, claw_m)
            rough = 0.44 * (1.0 - claw_m) + 0.26 * claw_m
            metal = 0.08 * (1.0 - claw_m) + 0.14 * claw_m
            hgt = 0.50 + 0.14 * claw_m

        alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.45, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.18, 0.85)
        orm[y0:y1, x0:x1, 2] = np.clip(metal, 0.0, 0.60)
        nrm[y0:y1, x0:x1] = _height_to_normal(hgt, strength=1.8)
        emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Strutcrest)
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
    nrm_node.inputs["Strength"].default_value = 0.72
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.85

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

    world = bpy.data.worlds.new("Strutcrest_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.49, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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
    add_area_light("Key_FL",  (-1.65, -2.20, 2.05), t, 150.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.40), t, 115.0, 1.8, (0.97, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.30,  2.15, 1.85), t, 130.0, 1.6, (1.0, 0.98, 0.95))
    add_area_light("Rim_BR",  ( 1.75,  1.65, 1.40), t, 100.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.22), roughness=0.80):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="strutcrest_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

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

    # Matched 3/4 matching strutcrest.jpg (viewing bird's right-front 3/4 so crest, face, wing & strut all read!)
    im_3q = render_view("matched_3q", (-1.30, -1.24, 0.62), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y) straight-on stadium mascot crest & puffed chest view!
    im_front = render_view("front", (0.0, -1.88, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    # Back/Side 3/4 showcasing golden-ribbed back of crest, scalloped wings & fanned tail tuft!
    im_back_3q = render_view("side_back", (1.25, 1.40, 0.66), (0.0, 0.0, 0.50), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,224t | RIGHT: New Strutcrest)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "strutcrest":
            orig_obj = o
            orig_obj.name = "orig_strutcrest"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.72
    HERO_SCALE = SHELF_MAX_M  # Exact 0.462m flick court shelf placement scale!
    X_SEP = 0.36
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.23, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.15, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.18, 0.21), roughness=0.88)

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
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(18, 28, 56), outline=(235, 185, 45))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 250, 242), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (strutcrest.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4 Strut", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Crest)", im_front, to_rec709_luma(im_front)),
        ("New — Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (16, 20, 32))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(20, 32, 68))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(238, 188, 44), width=2)
    f_title = load_font(21, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Strutcrest (strutcrest, Gallery #172, Orbit League / Flick) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(252, 250, 244), font=f_title,
    )
    draw.text(
        (16, 41),
        f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={SHELF_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
        fill=(216, 224, 240), font=f_sub,
    )

    row_meta = [
        ("COLOR", (30, 64, 158), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 72), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 250, 244, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(24, 38, 76))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 246, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(218, 174, 52), width=1)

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
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} low-poly sculpted stadium-mascot mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_strutcrest_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x 1024x1024 PBR textures ({UV_DILATION_PX}px UV gutter dilation)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)

    print(f"[3/6] Assigning single OPAQUE PBR material ({MAT_NAME}) & exporting GLB...")
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    print(f"      Exported: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k} -> {pf_data}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    delta_pct = round(((tri_count - ORIG_RAW_TRIS) / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 172,
        "home": "flick",
        "collection": "Orbit League",
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": UV_DILATION_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": SHELF_MAX_M,
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": tri_count,
            "delta_pct": delta_pct,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0 or vm_res.returncode != 0:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
