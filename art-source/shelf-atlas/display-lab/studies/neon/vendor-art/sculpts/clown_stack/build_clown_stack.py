#!/usr/bin/env python3
"""
Neon Sculpt Worker — Vault and Tumble (`clown_stack`, Gallery #46, Pocket Circus)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `clown_stack`:
  - Target budget: ~2,900–3,400 tris (vs 5,348 packed tris in scenery/collectibles.glb = ~40% reduction)
  - 1 OPAQUE PBR material (`M_ClownStack`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "clown_stack"
  - Node extras: {"model": "clown_stack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Iconic features matching casting/refs/clown_stack.jpg:
      1. Bottom Acrobat (Vault): wide-stanced stout grape-purple strongman base, glossy pearlescent cream
         satin vest with giant golden 4-hole button, pleated golden neck ruffle, broad squashed purple head
         with tiny glossy black eyes & comical gritted-teeth straining frown, white taped wrists, raised left
         cupped hand supporting Tumble, and right extended fist clutching a glossy cherry-red juggling club.
      2. Top Acrobat (Tumble): joyful inverted golden-yellow handstand acrobat balancing one-handed in Vault's
         palm, white taped wrists, smiling golden face with tiny black eyes, pleated grape-purple neck ruffle,
         inverted pearlescent cream satin vest with giant purple 4-hole button, upward kicking yellow legs with
         chunky rounded feet, and extended upper-left fist holding the matching glossy cherry-red juggling club.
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/clown_stack"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/clown_stack.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "clown_stack"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ClownStack"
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
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * sx, p.y * sy, p.z * sz)))

        verts = [
            xform(Vector((0.0, 0.0, profile_rz[-1][1]))),  # 0 = north
            xform(Vector((0.0, 0.0, profile_rz[0][1]))),   # 1 = south
        ]
        inner_prof = list(reversed(profile_rz[1:-1]))
        n_rings = len(inner_prof)
        total_bands = n_rings + 1

        ring_ids = []
        for rad, zv in inner_prof:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)  # u=0.5 faces -Y (front)
                row.append(len(verts))
                verts.append(xform(Vector((rad * math.cos(theta), rad * math.sin(theta), zv))))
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

    def add_ruffle_torus(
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
        wave_amp: float = 0.24,
        wave_freq: int = 12,
        z_wave_amp: float = 0.35,
        scale_xyz=(1.0, 1.0, 1.0),
    ):
        """Playful pleated circus neck ruffle torus (strictly non-self-intersecting)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        grid = []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            w_rad = 1.0 + wave_amp * math.sin(wave_freq * th)
            z_off = minor_r * z_wave_amp * math.cos(wave_freq * th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * w_rad * cp
                zz = z_off + minor_r * sp
                p = Vector((rr * ct * sx, rr * st * sy, zz * sz))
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

    def add_tube(
        self,
        name: str,
        role: str,
        points: list,
        radii: list | float,
        segs: int,
        rect: AtlasRect,
        cap_scale: float = 0.85,
    ):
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
            frames.append((ti, ni, ti.cross(ni).normalized()))

        verts = []
        rings_idx = []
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


def sample_bezier(p0, p1, p2, p3, n: int) -> list[Vector]:
    p0, p1, p2, p3 = Vector(p0), Vector(p1), Vector(p2), Vector(p3)
    out = []
    for i in range(n):
        t = i / (n - 1)
        u = 1.0 - t
        out.append((u**3) * p0 + 3 * (u**2) * t * p1 + 3 * u * (t**2) * p2 + (t**3) * p3)
    return out


# ---------------------------------------------------------------------------
# Sculpt Geometry Builder for `clown_stack` (Vault & Tumble)
# ---------------------------------------------------------------------------
def build_clown_stack_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # -----------------------------------------------------------------------
    # Deterministic Non-Overlapping UV Atlas Layout (1024 x 1024)
    #   Top-Left  (0.00..0.50, 0.56..1.00): Vault Head (purple grimace!) + Tumble Head (yellow smile!)
    #   Top-Right (0.50..1.00, 0.56..1.00): Vault Satin Vest + Tumble Satin Vest
    #   Mid-Row   (0.00..1.00, 0.30..0.56): Yellow Ruffle + Purple Ruffle + 2 Red Juggling Clubs + 2 Buttons
    #   Bot-Left  (0.00..0.50, 0.00..0.30): Vault Purple Limbs/Feet/Hands + 4 Wrist Tapes + 4 Dot Eyes
    #   Bot-Right (0.50..1.00, 0.00..0.30): Tumble Yellow Limbs/Feet/Hands
    # -----------------------------------------------------------------------
    r_v_head = reg(AtlasRect("vault_head", "vault_head", 0.006, 0.785, 0.494, 0.994))
    r_t_head = reg(AtlasRect("tumble_head", "tumble_head", 0.006, 0.566, 0.494, 0.776))

    r_v_vest = reg(AtlasRect("vault_vest", "satin_vest", 0.506, 0.785, 0.994, 0.994))
    r_t_vest = reg(AtlasRect("tumble_vest", "satin_vest_inv", 0.506, 0.566, 0.994, 0.776))

    r_v_ruffle = reg(AtlasRect("vault_ruffle", "yellow_ruffle", 0.006, 0.436, 0.354, 0.556))
    r_t_ruffle = reg(AtlasRect("tumble_ruffle", "purple_ruffle", 0.364, 0.436, 0.712, 0.556))
    r_club_r = reg(AtlasRect("club_right", "red_club", 0.006, 0.306, 0.354, 0.426))
    r_club_l = reg(AtlasRect("club_left", "red_club", 0.364, 0.306, 0.712, 0.426))
    r_v_btn = reg(AtlasRect("vault_btn", "yellow_button", 0.722, 0.436, 0.854, 0.556))
    r_t_btn = reg(AtlasRect("tumble_btn", "purple_button", 0.862, 0.436, 0.994, 0.556))
    r_eyes = build_grid_rects("eye", "black_eye", 4, 4, 1, 0.720, 0.355, 0.996, 0.428, pad=0.003)
    for r in r_eyes:
        reg(r)
    r_tapes = build_grid_rects("tape", "wrist_tape", 4, 4, 1, 0.720, 0.298, 0.996, 0.350, pad=0.003)
    for r in r_tapes:
        reg(r)

    # Vault purple limbs/hands (12 cells in 4x3 grid on bottom-left)
    r_v_parts = build_grid_rects("v_part", "purple_skin", 12, 4, 3, 0.002, 0.004, 0.496, 0.296, pad=0.0035)
    for r in r_v_parts:
        reg(r)
    # Tumble yellow limbs/hands (12 cells in 4x3 grid on bottom-right)
    r_t_parts = build_grid_rects("t_part", "yellow_skin", 12, 4, 3, 0.502, 0.004, 0.996, 0.292, pad=0.0035)
    for r in r_t_parts:
        reg(r)

    # =======================================================================
    # A. BOTTOM ACROBAT — VAULT (Grape-Purple Strongman, Z = 0.00..0.48)
    # =======================================================================
    vx = -0.020  # Vault torso X center

    # 1. Vault Satin Vest Torso (Z = 0.082..0.285 — tailored flared circus vest silhouette!)
    v_vest_prof = [
        (0.0, 0.082),
        (0.100, 0.090),
        (0.130, 0.128),
        (0.118, 0.195),
        (0.104, 0.255),
        (0.072, 0.285),
        (0.0, 0.290),
    ]
    mb.add_lathe("vault_vest", "satin_vest", (vx, 0.0, 0.0), v_vest_prof, segs=16, rect=r_v_vest, scale_xyz=(1.06, 0.86, 1.0))

    # Giant Golden-Yellow 4-Hole Circus Button on front of Vault's vest
    btn_prof = [(0.0, -0.011), (0.026, -0.009), (0.028, 0.0), (0.026, 0.009), (0.0, 0.011)]
    mb.add_lathe(
        "vault_button",
        "yellow_button",
        (vx + 0.005, -0.104, 0.178),
        btn_prof,
        segs=10,
        rect=r_v_btn,
        rot_euler=(math.radians(90.0), 0.0, 0.0),
    )

    # 2. Vault Golden-Yellow Pleated Neck Ruffle Collar (Z = 0.272)
    mb.add_ruffle_torus(
        "vault_ruffle",
        "yellow_ruffle",
        (vx, -0.004, 0.270),
        major_r=0.085,
        minor_r=0.026,
        segs_u=24,
        segs_v=6,
        rect=r_v_ruffle,
        rot_euler=(math.radians(10.0), math.radians(-4.0), 0.0),
        wave_amp=0.25,
        wave_freq=10,
        z_wave_amp=0.34,
        scale_xyz=(1.08, 0.92, 1.0),
    )

    # 3. Vault Broad Squashed Expressive Purple Head (Z = 0.275..0.415)
    mb.add_sphere(
        "vault_head",
        "vault_head",
        (vx, -0.006, 0.345),
        radius=0.097,
        segs=18,
        rings=8,
        rect=r_v_head,
        scale_xyz=(1.08, 0.95, 0.74),
        rot_euler=(math.radians(-6.0), math.radians(-5.0), 0.0),
    )

    # Vault's 2 Tiny Glossy Black Dot Eyes
    mb.add_sphere("v_eye_l", "black_eye", (vx - 0.044, -0.092, 0.370), radius=0.0105, segs=6, rings=3, rect=r_eyes[0])
    mb.add_sphere("v_eye_r", "black_eye", (vx + 0.046, -0.090, 0.362), radius=0.0105, segs=6, rings=3, rect=r_eyes[1])

    # 4. Vault Wide-Stanced Stout Purple Legs & Chunky Rounded Feet (Z = 0.00..0.14)
    v_leg_l = sample_bezier(Vector((vx - 0.068, 0.0, 0.135)), Vector((vx - 0.125, -0.005, 0.10)), Vector((vx - 0.148, -0.008, 0.06)), Vector((vx - 0.152, -0.008, 0.028)), 5)
    mb.add_tube("v_leg_l", "purple_skin", v_leg_l, radii=[0.046, 0.042, 0.039, 0.036, 0.033], segs=6, rect=r_v_parts[0])
    v_leg_r = sample_bezier(Vector((vx + 0.068, 0.0, 0.135)), Vector((vx + 0.118, -0.005, 0.10)), Vector((vx + 0.135, -0.008, 0.06)), Vector((vx + 0.138, -0.008, 0.028)), 5)
    mb.add_tube("v_leg_r", "purple_skin", v_leg_r, radii=[0.046, 0.042, 0.039, 0.036, 0.033], segs=6, rect=r_v_parts[1])

    # Chunky flat-bottomed clown shoes/feet grounded at Z = 0.0!
    foot_prof = [(0.0, 0.0), (0.044, 0.002), (0.054, 0.016), (0.048, 0.036), (0.028, 0.046), (0.0, 0.048)]
    mb.add_lathe("v_foot_l", "purple_skin", (vx - 0.172, -0.018, 0.0), foot_prof, segs=10, rect=r_v_parts[2], scale_xyz=(1.08, 0.85, 0.90))
    mb.add_lathe("v_foot_r", "purple_skin", (vx + 0.156, -0.018, 0.0), foot_prof, segs=10, rect=r_v_parts[3], scale_xyz=(1.08, 0.85, 0.90))

    # 5. Vault Left Supporting Arm (-X, lifted straight up to Z = 0.475) + White Wrist Tape + Broad Cupped Palm
    v_arm_l = sample_bezier(
        Vector((vx - 0.088, 0.0, 0.240)),
        Vector((vx - 0.132, -0.005, 0.305)),
        Vector((vx - 0.142, -0.008, 0.380)),
        Vector((vx - 0.140, -0.008, 0.452)),
        5,
    )
    mb.add_tube("v_arm_l", "purple_skin", v_arm_l, radii=[0.040, 0.036, 0.034, 0.032, 0.030], segs=6, rect=r_v_parts[4])

    # White athletic wrist tape cuff (Vault left)
    tape_prof = [(0.0, -0.022), (0.036, -0.020), (0.037, 0.0), (0.036, 0.020), (0.0, 0.022)]
    mb.add_lathe("v_tape_l", "wrist_tape", (vx - 0.141, -0.008, 0.422), tape_prof, segs=10, rect=r_tapes[0])

    # Broad cupped purple support palm + flanking finger cushions (at Z = 0.468)
    palm_c = Vector((vx - 0.140, -0.008, 0.466))
    mb.add_sphere("v_palm_l", "purple_skin", palm_c, radius=0.044, segs=10, rings=4, rect=r_v_parts[5], scale_xyz=(1.35, 0.85, 0.52))
    mb.add_sphere("v_palm_thumb", "purple_skin", palm_c + Vector((+0.056, -0.004, 0.012)), radius=0.020, segs=6, rings=3, rect=r_v_parts[6], scale_xyz=(1.2, 0.85, 0.85))
    mb.add_sphere("v_palm_fingers", "purple_skin", palm_c + Vector((-0.058, -0.004, 0.010)), radius=0.021, segs=6, rings=3, rect=r_v_parts[7], scale_xyz=(1.2, 0.85, 0.85))

    # 6. Vault Right Extended Arm (+X) + Wrist Tape + Fist + Glossy Cherry-Red Juggling Club!
    v_arm_r = sample_bezier(
        Vector((vx + 0.088, 0.0, 0.240)),
        Vector((vx + 0.155, -0.006, 0.260)),
        Vector((vx + 0.215, -0.012, 0.285)),
        Vector((vx + 0.268, -0.016, 0.308)),
        5,
    )
    mb.add_tube("v_arm_r", "purple_skin", v_arm_r, radii=[0.040, 0.035, 0.032, 0.029, 0.028], segs=6, rect=r_v_parts[8])

    mb.add_lathe(
        "v_tape_r",
        "wrist_tape",
        (vx + 0.232, -0.013, 0.292),
        tape_prof,
        segs=10,
        rect=r_tapes[1],
        scale_xyz=(0.90, 0.90, 0.95),
        rot_euler=(0.0, math.radians(66.0), 0.0),
    )

    # Vault right gripping fist (3 plump staggered purple knuckle lobes clutching the club handle)
    r_grip = Vector((vx + 0.282, -0.018, 0.312))
    mb.add_sphere("v_fist_top", "purple_skin", r_grip + Vector((-0.008, -0.012, +0.020)), radius=0.021, segs=6, rings=3, rect=r_v_parts[9])
    mb.add_sphere("v_fist_mid", "purple_skin", r_grip + Vector((+0.012, -0.014, +0.000)), radius=0.020, segs=6, rings=3, rect=r_v_parts[10])
    mb.add_sphere("v_fist_bot", "purple_skin", r_grip + Vector((+0.004, -0.012, -0.018)), radius=0.019, segs=6, rings=3, rect=r_v_parts[11])

    # Bold Glossy Cherry-Red Juggling Club (Vault Right) — generous silhouette matching clown_stack.jpg!
    club_prof = [
        (0.0, -0.072),
        (0.020, -0.065),  # knob pommel
        (0.017, -0.050),
        (0.010, -0.032),  # slender handle neck
        (0.014, +0.012),
        (0.034, +0.088),  # swelling bowling-pin belly
        (0.046, +0.156),  # fullest shoulder
        (0.037, +0.202),
        (0.022, +0.220),
        (0.0, +0.225),
    ]
    mb.add_lathe(
        "club_right",
        "red_club",
        r_grip,
        club_prof,
        segs=12,
        rect=r_club_r,
        rot_euler=(math.radians(4.0), math.radians(32.0), 0.0),
    )

    # =======================================================================
    # B. TOP ACROBAT — TUMBLE (Joyful Inverted Golden-Yellow Acrobat, Z = 0.47..1.00)
    # =======================================================================
    t_hand_c = palm_c + Vector((0.0, -0.002, 0.022))  # Z ≈ 0.488 (deep overlap into v_palm_l!)
    mb.add_sphere("t_hand_palm", "yellow_skin", t_hand_c, radius=0.028, segs=8, rings=4, rect=r_t_parts[0], scale_xyz=(1.35, 0.90, 0.65))
    mb.add_sphere("t_hand_f0", "yellow_skin", t_hand_c + Vector((-0.026, -0.016, -0.004)), radius=0.013, segs=6, rings=3, rect=r_t_parts[1])
    mb.add_sphere("t_hand_f1", "yellow_skin", t_hand_c + Vector((0.000, -0.020, -0.006)), radius=0.0135, segs=6, rings=3, rect=r_t_parts[2])
    mb.add_sphere("t_hand_f2", "yellow_skin", t_hand_c + Vector((+0.026, -0.016, -0.004)), radius=0.013, segs=6, rings=3, rect=r_t_parts[3])

    t_bal_arm = [
        t_hand_c + Vector((0.0, 0.0, 0.005)),
        t_hand_c + Vector((0.005, 0.0, 0.055)),
        t_hand_c + Vector((0.015, 0.0, 0.115)),
    ]
    mb.add_tube("t_bal_arm", "yellow_skin", t_bal_arm, radii=[0.024, 0.026, 0.032], segs=6, rect=r_t_parts[4])

    mb.add_lathe(
        "t_tape_bal",
        "wrist_tape",
        t_hand_c + Vector((0.004, 0.0, 0.044)),
        tape_prof,
        segs=10,
        rect=r_tapes[2],
        scale_xyz=(0.76, 0.76, 0.85),
    )

    # 2. Tumble Joyful Golden-Yellow Head — pulled cleanly forward of purple ruffle so BOTH eyes & big smile beam!
    t_head_c = Vector((-0.116, -0.028, 0.634))
    mb.add_sphere(
        "tumble_head",
        "tumble_head",
        t_head_c,
        radius=0.082,
        segs=16,
        rings=8,
        rect=r_t_head,
        scale_xyz=(1.04, 0.96, 0.94),
        rot_euler=(math.radians(6.0), math.radians(-22.0), 0.0),
    )

    # Tumble's 2 Tiny Glossy Black Dot Eyes (100% clear of the purple ruffle!)
    mb.add_sphere("t_eye_l", "black_eye", t_head_c + Vector((-0.026, -0.074, +0.022)), radius=0.0095, segs=6, rings=3, rect=r_eyes[2])
    mb.add_sphere("t_eye_r", "black_eye", t_head_c + Vector((+0.036, -0.072, -0.002)), radius=0.0095, segs=6, rings=3, rect=r_eyes[3])

    # 3. Tumble Pleated Grape-Purple Neck Ruffle Collar (framing cleanly BEHIND Tumble's smiling face!)
    mb.add_ruffle_torus(
        "tumble_ruffle",
        "purple_ruffle",
        Vector((-0.068, +0.006, 0.704)),
        major_r=0.086,
        minor_r=0.028,
        segs_u=24,
        segs_v=6,
        rect=r_t_ruffle,
        rot_euler=(math.radians(12.0), math.radians(38.0), 0.0),
        wave_amp=0.26,
        wave_freq=10,
        z_wave_amp=0.34,
        scale_xyz=(1.06, 0.94, 1.0),
    )

    # 4. Tumble Inverted Pearlescent Cream Satin Vest (tilted ~38 deg, flared lower-chest hem!)
    t_vest_c = Vector((-0.012, +0.006, 0.772))
    t_vest_prof = [
        (0.0, -0.088),
        (0.070, -0.082),
        (0.102, -0.042),
        (0.114, +0.022),
        (0.104, +0.078),
        (0.066, +0.102),
        (0.0, +0.108),
    ]
    mb.add_lathe(
        "tumble_vest",
        "satin_vest_inv",
        t_vest_c,
        t_vest_prof,
        segs=16,
        rect=r_t_vest,
        scale_xyz=(1.04, 0.86, 1.0),
        rot_euler=(math.radians(4.0), math.radians(38.0), 0.0),
    )

    # Giant Grape-Purple 4-Hole Circus Button on front of Tumble's inverted vest!
    mb.add_lathe(
        "tumble_button",
        "purple_button",
        Vector((+0.022, -0.088, 0.778)),
        btn_prof,
        segs=10,
        rect=r_t_btn,
        scale_xyz=(0.96, 0.96, 0.96),
        rot_euler=(math.radians(90.0), 0.0, math.radians(-18.0)),
    )

    # 5. Tumble Joyful Upward Kicking Golden-Yellow Legs & Chunky Rounded Feet (Z = 0.82..1.00!)
    t_leg_top = sample_bezier(
        Vector((-0.018, 0.004, 0.822)),
        Vector((-0.008, 0.0, 0.886)),
        Vector((+0.006, -0.004, 0.934)),
        Vector((+0.020, -0.004, 0.964)),
        5,
    )
    mb.add_tube("t_leg_top", "yellow_skin", t_leg_top, radii=[0.044, 0.040, 0.036, 0.032, 0.030], segs=6, rect=r_t_parts[5])

    t_leg_side = sample_bezier(
        Vector((+0.050, 0.004, 0.782)),
        Vector((+0.104, 0.0, 0.806)),
        Vector((+0.146, -0.004, 0.832)),
        Vector((+0.178, -0.004, 0.854)),
        5,
    )
    mb.add_tube("t_leg_side", "yellow_skin", t_leg_side, radii=[0.044, 0.040, 0.036, 0.032, 0.030], segs=6, rect=r_t_parts[6])

    mb.add_sphere("t_foot_top", "yellow_skin", Vector((+0.026, -0.008, 0.974)), radius=0.042, segs=10, rings=4, rect=r_t_parts[7], scale_xyz=(1.15, 0.84, 0.82), rot_euler=(0.0, math.radians(18.0), 0.0))
    mb.add_sphere("t_foot_side", "yellow_skin", Vector((+0.200, -0.008, 0.864)), radius=0.042, segs=10, rings=4, rect=r_t_parts[8], scale_xyz=(1.15, 0.84, 0.82), rot_euler=(0.0, math.radians(52.0), 0.0))

    # 6. Tumble Extended Upper-Left Arm (-X) + Wrist Tape + Fist + Second Bold Glossy Red Juggling Club!
    t_arm_l = sample_bezier(
        Vector((-0.115, -0.004, 0.700)),
        Vector((-0.185, -0.008, 0.734)),
        Vector((-0.252, -0.012, 0.770)),
        Vector((-0.308, -0.016, 0.802)),
        5,
    )
    mb.add_tube("t_arm_l", "yellow_skin", t_arm_l, radii=[0.034, 0.030, 0.027, 0.025, 0.024], segs=6, rect=r_t_parts[9])

    mb.add_lathe(
        "t_tape_l",
        "wrist_tape",
        Vector((-0.278, -0.014, 0.786)),
        tape_prof,
        segs=10,
        rect=r_tapes[3],
        scale_xyz=(0.76, 0.76, 0.85),
        rot_euler=(0.0, math.radians(-60.0), 0.0),
    )

    l_grip = Vector((-0.328, -0.018, 0.814))
    mb.add_sphere("t_fist_top", "yellow_skin", l_grip + Vector((+0.006, -0.012, +0.018)), radius=0.0195, segs=6, rings=3, rect=r_t_parts[10])
    mb.add_sphere("t_fist_bot", "yellow_skin", l_grip + Vector((-0.012, -0.014, -0.006)), radius=0.019, segs=6, rings=3, rect=r_t_parts[11])

    mb.add_lathe(
        "club_left",
        "red_club",
        l_grip,
        club_prof,
        segs=12,
        rect=r_club_l,
        rot_euler=(math.radians(4.0), math.radians(-26.0), 0.0),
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
    alb = np.full((S, S, 3), [0.55, 0.30, 0.72], dtype=np.float32)
    orm = np.full((S, S, 3), [0.95, 0.45, 0.0], dtype=np.float32)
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

        if role == "vault_head":
            # Rich satin grape-purple vinyl/clay skin (#8C44B8) + iconic straining gritted-teeth frown!
            noise = fbm_2d(bh, bw, 10.0, 101)
            r = 0.50 + 0.08 * v + 0.04 * (noise - 0.5)
            g = 0.22 + 0.06 * v + 0.03 * (noise - 0.5)
            b = 0.68 + 0.08 * v + 0.04 * (noise - 0.5)

            # Wide downward-curving effort grimace across front face (u ≈ 0.5, v ≈ 0.42)
            du = (u - 0.50) / 0.155
            arch = 0.395 + 0.082 * np.cos(np.clip(du, -1.0, 1.0) * math.pi * 0.5)  # curves DOWN cleanly at corners!
            dv = (v - arch) / 0.025
            mouth = np.exp(-0.5 * (du**6 + dv**2))
            # Bright clenched white upper teeth ridge inside the upper lip of the grimace!
            dv_t = (v - (arch + 0.008)) / 0.012
            teeth = np.exp(-0.5 * ((du / 0.88) ** 6 + dv_t**2)) * (0.86 + 0.14 * np.cos(u * 140.0))

            r = r * (1.0 - 0.88 * mouth) + 0.09 * mouth
            g = g * (1.0 - 0.88 * mouth) + 0.03 * mouth
            b = b * (1.0 - 0.88 * mouth) + 0.13 * mouth

            r = r * (1.0 - 0.90 * teeth) + 0.96 * teeth
            g = g * (1.0 - 0.90 * teeth) + 0.94 * teeth
            b = b * (1.0 - 0.90 * teeth) + 0.91 * teeth

            ao = np.clip((0.86 + 0.14 * v) * (1.0 - 0.50 * mouth + 0.25 * teeth), 0.40, 1.0)
            rough = np.clip(0.38 + 0.06 * (noise - 0.5) - 0.14 * teeth, 0.20, 0.52)
            hmap = 0.08 * noise - 0.54 * mouth + 0.24 * teeth
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(hmap, strength=3.6)

        elif role == "tumble_head":
            # Joyful warm marigold-yellow satin vinyl/clay (#F6B41E) + big happy curved smile!
            noise = fbm_2d(bh, bw, 10.0, 102)
            r = 0.92 + 0.05 * v + 0.03 * (noise - 0.5)
            g = 0.64 + 0.09 * v + 0.03 * (noise - 0.5)
            b = 0.08 + 0.05 * v + 0.02 * (noise - 0.5)

            # Big joyful curved smile centered on front face (u ≈ 0.5, v ≈ 0.40)
            du = (u - 0.50) / 0.148
            smile_y = 0.460 - 0.098 * np.cos(np.clip(du, -1.0, 1.0) * math.pi * 0.5)  # deep joyful U-smile!
            dv = (v - smile_y) / 0.017
            smile = np.exp(-0.5 * (du**6 + dv**2))
            dimple = np.exp(-(((u - 0.355) / 0.016) ** 2 + ((v - 0.460) / 0.026) ** 2)) + np.exp(
                -(((u - 0.645) / 0.016) ** 2 + ((v - 0.460) / 0.026) ** 2)
            )
            mask = np.clip(smile + 0.75 * dimple, 0.0, 1.0)

            r = r * (1.0 - 0.88 * mask) + 0.10 * mask
            g = g * (1.0 - 0.88 * mask) + 0.05 * mask
            b = b * (1.0 - 0.88 * mask) + 0.01 * mask

            ao = np.clip((0.88 + 0.12 * v) * (1.0 - 0.42 * mask), 0.48, 1.0)
            rough = np.clip(0.36 + 0.06 * (noise - 0.5), 0.24, 0.48)
            hmap = 0.08 * noise - 0.42 * mask
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(hmap, strength=3.0)

        elif role in ("satin_vest", "satin_vest_inv"):
            # Glossy pearlescent cream silk-satin circus vest with draped fold sheen & front V-split seam!
            noise = fbm_2d(bh, bw, 8.0, 201 + idx)
            folds = 0.5 + 0.5 * np.sin((u * 14.0 + v * 3.5 + 0.6 * noise) * math.pi)
            r = 0.86 + 0.09 * folds + 0.03 * (noise - 0.5)
            g = 0.83 + 0.09 * folds + 0.03 * (noise - 0.5)
            b = 0.79 + 0.09 * folds + 0.03 * (noise - 0.5)

            # Subtle tailored center front placket seam & bottom V-notch lapel detail at u ≈ 0.5
            seam = np.exp(-((u - 0.50) / 0.010) ** 2) * ((v > 0.18) & (v < 0.85)).astype(np.float32)
            # Show peek of acrobat skin at lower front V-notch of vest!
            if role == "satin_vest":
                v_notch = (v < (0.28 - np.abs(u - 0.50) * 1.6)).astype(np.float32)
                r = r * (1.0 - v_notch) + 0.52 * v_notch
                g = g * (1.0 - v_notch) + 0.24 * v_notch
                b = b * (1.0 - v_notch) + 0.70 * v_notch
            else:
                v_notch = (v > (0.76 + np.abs(u - 0.50) * 1.4)).astype(np.float32)
                r = r * (1.0 - v_notch) + 0.94 * v_notch
                g = g * (1.0 - v_notch) + 0.68 * v_notch
                b = b * (1.0 - v_notch) + 0.10 * v_notch

            r *= 1.0 - 0.18 * seam
            g *= 1.0 - 0.18 * seam
            b *= 1.0 - 0.18 * seam

            ao = np.clip(0.84 + 0.14 * folds - 0.22 * seam, 0.55, 1.0)
            rough = np.clip(0.28 - 0.06 * folds + 0.08 * v_notch, 0.18, 0.45)
            hmap = 0.22 * folds - 0.28 * seam + 0.06 * noise
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.06)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(hmap, strength=2.6)

        elif role in ("yellow_ruffle", "purple_ruffle"):
            noise = fbm_2d(bh, bw, 12.0, 301 + idx)
            pleats = 0.5 + 0.5 * np.sin(u * 2.0 * math.pi * 10.0)
            if role == "yellow_ruffle":
                r = 0.88 + 0.10 * pleats
                g = 0.56 + 0.16 * pleats
                b = 0.05 + 0.07 * pleats
            else:
                r = 0.42 + 0.16 * pleats
                g = 0.16 + 0.10 * pleats
                b = 0.60 + 0.18 * pleats
            ao = np.clip(0.62 + 0.38 * pleats, 0.45, 1.0)
            rough = np.clip(0.68 - 0.10 * pleats, 0.48, 0.78)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.32 * pleats + 0.08 * noise, strength=3.0)

        elif role == "red_club":
            # Glossy lacquered cherry-red juggling club (#C8141C) with bright enamel wood-turn sheen!
            noise = fbm_2d(bh, bw, 10.0, 401 + idx)
            spec_band = np.exp(-((u - 0.42) / 0.11) ** 2) * (0.4 + 0.6 * v)
            r = 0.76 + 0.14 * v + 0.10 * spec_band + 0.03 * (noise - 0.5)
            g = 0.05 + 0.04 * v + 0.12 * spec_band
            b = 0.07 + 0.03 * v + 0.12 * spec_band
            ao = np.clip(0.84 + 0.16 * v, 0.68, 1.0)
            rough = np.clip(0.14 + 0.04 * (noise - 0.5), 0.09, 0.22)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.12)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.06 * noise, strength=1.2)
            emi[y0:y1, x0:x1] = np.clip(np.stack([0.08 * spec_band, 0.01 * spec_band, 0.01 * spec_band], axis=-1), 0.0, 1.0)

        elif role in ("yellow_button", "purple_button"):
            # Giant glossy 4-hole circus button (v=1 is front flat face -> draw 4 crisp buttonholes!)
            # Polar distance from front center (v=1)
            rad_d = 1.0 - v
            ang_u = u * 2.0 * math.pi
            px = rad_d * np.cos(ang_u)
            py = rad_d * np.sin(ang_u)
            holes = np.zeros_like(u)
            for hx, hy in ((-0.10, -0.10), (+0.10, -0.10), (-0.10, +0.10), (+0.10, +0.10)):
                holes = np.maximum(holes, np.exp(-(((px - hx) / 0.042) ** 2 + ((py - hy) / 0.042) ** 2)))
            rim = np.exp(-((rad_d - 0.34) / 0.055) ** 2)
            if role == "yellow_button":
                r = (0.94 + 0.04 * rim) * (1.0 - 0.80 * holes) + 0.14 * holes
                g = (0.68 + 0.04 * rim) * (1.0 - 0.80 * holes) + 0.08 * holes
                b = (0.08 + 0.02 * rim) * (1.0 - 0.80 * holes) + 0.02 * holes
            else:
                r = (0.56 + 0.06 * rim) * (1.0 - 0.80 * holes) + 0.08 * holes
                g = (0.26 + 0.04 * rim) * (1.0 - 0.80 * holes) + 0.03 * holes
                b = (0.76 + 0.06 * rim) * (1.0 - 0.80 * holes) + 0.12 * holes
            ao = np.clip(0.92 - 0.45 * holes + 0.08 * rim, 0.40, 1.0)
            rough = np.full_like(u, 0.24)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.full_like(ao, 0.05)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.22 * rim - 0.45 * holes, strength=3.2)

        elif role == "wrist_tape":
            # Wrapped off-white athletic cotton wrist tape with subtle spiral wrap lines
            noise = fbm_2d(bh, bw, 12.0, 501 + idx)
            wraps = 0.5 + 0.5 * np.sin((v * 5.0 + u * 0.8) * 2.0 * math.pi)
            r = 0.85 + 0.08 * wraps + 0.03 * (noise - 0.5)
            g = 0.82 + 0.08 * wraps + 0.03 * (noise - 0.5)
            b = 0.77 + 0.07 * wraps + 0.03 * (noise - 0.5)
            ao = np.clip(0.76 + 0.24 * wraps, 0.55, 1.0)
            rough = np.full_like(u, 0.82)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.28 * wraps + 0.08 * noise, strength=2.8)

        elif role == "black_eye":
            glint = np.exp(-(((u - 0.44) / 0.14) ** 2 + ((v - 0.66) / 0.15) ** 2))
            r = 0.02 + 0.65 * glint
            g = 0.02 + 0.65 * glint
            b = 0.03 + 0.70 * glint
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([np.full_like(u, 0.96), np.full_like(u, 0.06), np.full_like(u, 0.05)], axis=-1)
            emi[y0:y1, x0:x1] = np.clip(np.stack([0.14 * glint, 0.14 * glint, 0.16 * glint], axis=-1), 0.0, 1.0)

        elif role == "purple_skin":
            noise = fbm_2d(bh, bw, 8.0, 601 + idx)
            grad = 0.88 + 0.14 * np.sin(u * math.pi)
            r = (0.52 + 0.04 * (noise - 0.5)) * grad
            g = (0.24 + 0.03 * (noise - 0.5)) * grad
            b = (0.70 + 0.05 * (noise - 0.5)) * grad
            ao = np.clip(0.84 + 0.14 * np.sin(u * math.pi), 0.62, 1.0)
            rough = np.clip(0.38 + 0.06 * (noise - 0.5), 0.26, 0.50)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.08 * noise, strength=1.4)

        elif role == "yellow_skin":
            noise = fbm_2d(bh, bw, 8.0, 701 + idx)
            grad = 0.90 + 0.12 * np.sin(u * math.pi)
            r = (0.94 + 0.03 * (noise - 0.5)) * grad
            g = (0.68 + 0.04 * (noise - 0.5)) * grad
            b = (0.10 + 0.03 * (noise - 0.5)) * grad
            ao = np.clip(0.86 + 0.12 * np.sin(u * math.pi), 0.65, 1.0)
            rough = np.clip(0.36 + 0.06 * (noise - 0.5), 0.24, 0.48)
            alb[y0:y1, x0:x1] = np.clip(np.stack([r, g, b], axis=-1), 0.0, 1.0)
            orm[y0:y1, x0:x1] = np.stack([ao, rough, np.zeros_like(ao)], axis=-1)
            nrm[y0:y1, x0:x1] = height_to_normal(0.08 * noise, strength=1.4)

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
# Single OPAQUE PBR Material (M_ClownStack)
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

    # 4. Emissive Map (sRGB — subtle eye & enamel catchlight glint)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.35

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

    world = bpy.data.worlds.new("ClownStack_Studio")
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
    add_area_light("Key_FL", (-1.85, -2.25, 2.05), t, 145.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", (1.95, -1.85, 1.45), t, 92.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL", (-1.35, 2.35, 1.90), t, 120.0, 1.7, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR", (1.95, 1.65, 1.35), t, 85.0, 1.6, (0.96, 0.98, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="clown_stack_proof_"))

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

    # Matched 3/4 (gentle right-front angle matching clown_stack.jpg!)
    im_3q = render_view("matched_3q", (0.24, -1.78, 0.56), (0.0, 0.0, 0.50), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.80, 0.50), (0.0, 0.0, 0.50), lens=48.0)
    # Turned Side / Back 3/4 Profile
    im_back_3q = render_view("side_back", (1.28, 1.32, 0.62), (0.0, 0.0, 0.50), lens=48.0)

    # BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop):
    # LEFT = Original collectibles.glb clown_stack (5,348t) | RIGHT = New low-poly clown_stack
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID and o.type == "MESH":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "clown_stack not found in collectibles.glb"
    orig_obj.name = "clown_stack_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.55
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

    im_cart_col = annotate_cart(im_cart, "LEFT: Packed (5,348t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Packed (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (clown_stack.jpg)", ref_im, to_rec709_luma(ref_im)),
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

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 24, 58))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(158, 122, 188), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Vault and Tumble (clown_stack, Gallery #46, Pocket Circus) — Neon Low-Poly Sculpt Proof ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255),
        font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(206, 192, 224),
        font=f_sub,
    )

    row_meta = [
        ("COLOR", (102, 52, 134), 1),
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

    print("[1/6] Building clean low-poly Vault and Tumble (clown_stack) mesh...", flush=True)
    obj, atlas, shells_info = build_clown_stack_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris:,} tris, {len(atlas)} non-overlapping UV islands", flush=True)

    print("[2/6] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...", flush=True)
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 clown_stack.glb...", flush=True)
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
        "display_name": "Vault and Tumble",
        "gallery_source": 46,
        "brand": "Pocket Circus",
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
            "packed_triangles": 5348,
            "packed_inventory_reported_triangles": 5358,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / 5348.0) * 100.0, 2),
            "packed_dims_blender_xyz": [0.8653, 0.2642, 1.0],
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
