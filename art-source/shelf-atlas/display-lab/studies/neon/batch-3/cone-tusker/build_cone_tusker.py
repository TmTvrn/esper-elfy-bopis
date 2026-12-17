#!/usr/bin/env python3
"""
Neon Batch-3 Production Builder — Lodecone (cone_tusker)
========================================================
Clean, watertight, low-poly hero rebuild honoring the Save Sparky Gallery plate
(`casting/refs/cone_tusker.jpg`) and matching `scenery/station.glb` exact
normalization (`Y = 1.000 m`, facing `-Y` Blender / `+Z` glTF, resting flat on
`Z = 0.000`, origin `(0, 0, 0)`).

Deliverables inside `studies/neon/batch-3/cone-tusker/`:
  - build_cone_tusker.py
  - cone_tusker_b3.blend (packed)
  - cone_tusker_b3.glb
  - textures/ (4x 1024x1024 PNGs: albedo, orm, normal, emissive)
  - metrics.json (reconciled from fresh re-import + raw glTF binary parse)
  - preview_check.png (2x2 Cycles Khronos PBR Neutral diagnostic render)
"""

from __future__ import annotations

import json
import math
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# ==============================================================================
# PATHS & CONSTANTS
# ==============================================================================

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker"
TEX_DIR = OUT_DIR / "textures"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024

# Semantic UV atlas regions: (u0, v0, u1, v1) — strictly disjoint with padding
UV_REGIONS = {
    "bark_amber": (0.015, 0.515, 0.485, 0.985),    # Warm burnt-sienna/amber bark pinecone scales + tip + core
    "bark_sage":  (0.515, 0.515, 0.985, 0.985),    # Weathered sage-lichen patina & dark umber pinecone bands
    "ruff":       (0.015, 0.015, 0.485, 0.485),    # Weathered driftwood-gold / burnt-ochre spiky shoulder ruff
    "tusk_L":     (0.515, 0.020, 0.615, 0.480),    # Left tusk explicit axial UV (mossy stone -> cobalt crystal tip)
    "tusk_R":     (0.625, 0.020, 0.725, 0.480),    # Right tusk explicit axial UV (mossy stone -> cobalt crystal tip)
    "face_legs":  (0.745, 0.185, 0.985, 0.485),    # Weathered mossy-wood face, brow & flared hoof-pillar legs
    "eyes":       (0.745, 0.015, 0.860, 0.165),    # Intense luminous electric-cobalt almond eyes
    "mouth":      (0.875, 0.015, 0.985, 0.165),    # Dark recessed grimacing crescent mouth
}


# ==============================================================================
# 1. PARAMETRIC WATERTIGHT MESH PRIMITIVES (EACH SHELL CLOSED & OUTWARD)
# ==============================================================================

class PartBuilder:
    """Collects closed watertight manifold parts with per-face UV region tags and optional explicit UVs."""

    def __init__(self):
        self.parts: list[dict] = []

    def add_loft(
        self,
        name: str,
        region: str,
        rings: list[list[Vector]],
        cap_start: Vector | None = None,
        cap_end: Vector | None = None,
        explicit_uv: bool = False,
        ring_v: list[float] | None = None,
    ):
        n = len(rings[0])
        assert all(len(r) == n for r in rings), f"{name}: inconsistent ring lengths"
        m = len(rings)
        assert m >= 2, f"{name}: need at least 2 rings"

        verts: list[Vector] = []
        for r in rings:
            verts.extend([Vector(p) for p in r])

        c0 = (sum(rings[0], Vector((0.0, 0.0, 0.0))) / n) if cap_start is None else Vector(cap_start)
        idx_c0 = len(verts)
        verts.append(c0)

        c1 = (sum(rings[-1], Vector((0.0, 0.0, 0.0))) / n) if cap_end is None else Vector(cap_end)
        idx_c1 = len(verts)
        verts.append(c1)

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] | None = [] if explicit_uv else None

        if ring_v is None:
            ring_v = [i / (m - 1) for i in range(m)]

        for i in range(m - 1):
            v0 = ring_v[i]
            v1 = ring_v[i + 1]
            for k in range(n):
                kn = (k + 1) % n
                a = i * n + k
                b = i * n + kn
                c = (i + 1) * n + kn
                d = (i + 1) * n + k
                faces.append((a, b, c))
                faces.append((a, c, d))
                if explicit_uv:
                    u0 = k / n
                    u1 = (k + 1) / n
                    vb0 = 0.08 + 0.84 * v0
                    vb1 = 0.08 + 0.84 * v1
                    face_uvs.append([(u0, vb0), (u1, vb0), (u1, vb1)])
                    face_uvs.append([(u0, vb0), (u1, vb1), (u0, vb1)])

        for k in range(n):
            kn = (k + 1) % n
            faces.append((idx_c0, kn, k))
            if explicit_uv:
                u0 = k / n
                u1 = (k + 1) / n
                um = 0.5 * (u0 + u1)
                face_uvs.append([(um, 0.005), (u1 - 0.002, 0.060), (u0 + 0.002, 0.060)])

        base_end = (m - 1) * n
        for k in range(n):
            kn = (k + 1) % n
            faces.append((idx_c1, base_end + k, base_end + kn))
            if explicit_uv:
                u0 = k / n
                u1 = (k + 1) / n
                um = 0.5 * (u0 + u1)
                face_uvs.append([(um, 0.995), (u0 + 0.002, 0.940), (u1 - 0.002, 0.940)])

        vol = 0.0
        for i0, i1, i2 in faces:
            vol += verts[i0].dot(verts[i1].cross(verts[i2])) / 6.0
        if vol < 0.0:
            faces = [(i0, i2, i1) for (i0, i1, i2) in faces]
            if face_uvs is not None:
                face_uvs = [[uv[0], uv[2], uv[1]] for uv in face_uvs]

        self.parts.append({
            "name": name,
            "region": region,
            "verts": verts,
            "faces": faces,
            "explicit_uvs": face_uvs,
        })

    def add_sharp_ruff_blade(
        self,
        name: str,
        region: str,
        origin: Vector,
        forward: Vector,
        up_hint: Vector,
        length: float,
        width: float,
        thickness: float,
        arch: float = 0.0,
        base_width_ratio: float = 0.88,
        beveled: bool = False,
    ):
        """
        Sharp, chiseled, faceted wooden leaf-spike for Lodecone's iconic spiky ruff!
        Crisp angular blade with central dorsal spine ridge and razor-tapered triangular tip.
        """
        fwd = forward.normalized()
        side = fwd.cross(up_hint)
        if side.length < 1e-6:
            side = fwd.cross(Vector((1.0, 0.0, 0.0)))
        side.normalize()
        up = side.cross(fwd).normalized()

        stations = [
            (0.00, base_width_ratio, 0.56, 0.46, 0.0),
            (0.42, 1.00,             0.64, 0.36, arch * 0.55),
            (0.84, 0.34,             0.28, 0.15, arch * 0.95),
        ]

        rings = []
        for t, ws, tt, tb, ao in stations:
            w = width * 0.5 * ws
            ht = thickness * tt
            hb = thickness * tb
            c = origin + fwd * (t * length) + up * ao
            if beveled:
                pts = [
                    c + up * ht,
                    c + side * (w * 0.58) + up * (ht * 0.48),
                    c + side * w,
                    c - up * hb,
                    c - side * w,
                    c - side * (w * 0.58) + up * (ht * 0.48),
                ]
            else:
                pts = [
                    c + up * ht,
                    c + side * w,
                    c - up * hb,
                    c - side * w,
                ]
            rings.append(pts)

        cap_start = origin - fwd * (length * 0.08)
        cap_end   = origin + fwd * (length * 1.04) + up * (arch * 0.80)

        self.add_loft(name, region, rings, cap_start=cap_start, cap_end=cap_end)

    def add_cone_scale_plate(
        self,
        name: str,
        region: str,
        axis_center_back: Vector,
        axis_center_front: Vector,
        axis_dir: Vector,
        theta_center: float,
        dtheta: float,
        r_back: float,
        r_front: float,
        thickness: float,
        lip_flare: float = 0.015,
        notch: bool = False,
    ):
        """
        Curved overlapping armored pinecone bract plate wrapping around the conical spine.
        4 axial stations give crisp arched bark curvature + stepped scalloped forward lip!
        """
        fwd = axis_dir.normalized()
        ref = Vector((0.0, 0.0, 1.0))
        if abs(fwd.dot(ref)) > 0.95:
            ref = Vector((1.0, 0.0, 0.0))
        e_x = ref.cross(fwd).normalized()
        e_z = fwd.cross(e_x).normalized()

        def radial(th: float) -> Vector:
            return e_x * math.cos(th) + e_z * math.sin(th)

        stations = [
            (0.00, r_back,                                          0.76, 0.84),
            (0.34, r_back * 0.66 + r_front * 0.34 + lip_flare * 0.28, 0.94, 0.96),
            (0.68, r_back * 0.30 + r_front * 0.70 + lip_flare * 0.68, 1.00, 1.00),
            (0.93, r_front + lip_flare,                             0.92, 0.82),
        ]

        rings = []
        for s_idx, (t, rad, w_frac, th_frac) in enumerate(stations):
            c = axis_center_back.lerp(axis_center_front, t)
            ht = thickness * th_frac
            half_ang = 0.5 * dtheta * w_frac
            angs = [theta_center - half_ang, theta_center, theta_center + half_ang]

            r_mid_bump = ht * 0.34
            if notch and s_idx in (2, 3):
                r_mid_bump = -ht * 0.44

            p_out_l = c + radial(angs[0]) * (rad + ht * 0.24)
            p_out_m = c + radial(angs[1]) * (rad + ht * 0.60 + r_mid_bump)
            p_out_r = c + radial(angs[2]) * (rad + ht * 0.24)
            p_in_r  = c + radial(angs[2]) * (rad - ht * 0.45)
            p_in_m  = c + radial(angs[1]) * (rad - ht * 0.55)
            p_in_l  = c + radial(angs[0]) * (rad - ht * 0.45)
            rings.append([p_out_l, p_out_m, p_out_r, p_in_r, p_in_m, p_in_l])

        c_back_pt  = axis_center_back  + radial(theta_center) * (r_back - thickness * 0.08) - fwd * 0.008
        c_front_pt = axis_center_front + radial(theta_center) * (r_front + lip_flare * 0.94) + fwd * 0.018

        self.add_loft(name, region, rings, cap_start=c_back_pt, cap_end=c_front_pt)


# ==============================================================================
# 2. LODECONE (cone_tusker) ANATOMICAL SCULPT — GALLERY PLATE FIDELITY
# ==============================================================================

def spine_point(s: float) -> Vector:
    """
    Central spine curve of Lodecone's tilted conical pinecone torso.
    s = 0.0 -> front shoulder collar (Y = -0.10, Z = 0.172)
    s = 1.0 -> upturned sharp conical rear tip (Y = +0.50, Z = 0.352)
    """
    y = -0.10 + 0.60 * s
    z = 0.164 + 0.178 * (s ** 1.18) + 0.014 * math.sin(s * math.pi)
    return Vector((0.0, y, z))


def spine_radius(s: float) -> float:
    """Tapering radius profile of the pinecone torso along spine s in [0, 1]."""
    if s < 0.16:
        t = s / 0.16
        return 0.106 + 0.042 * math.sin(t * math.pi * 0.5)
    t = (s - 0.16) / 0.84
    return 0.148 * ((1.0 - t) ** 0.84)


def build_lodecone_parts() -> PartBuilder:
    pb = PartBuilder()

    # --------------------------------------------------------------------------
    # A. INNER CORE TORSO / BELLY (watertight solid backing beneath all scales)
    # --------------------------------------------------------------------------
    core_rings = []
    n_core = 10
    s_vals = [0.00, 0.14, 0.30, 0.48, 0.66, 0.82, 0.93]
    for s in s_vals:
        c = spine_point(s)
        rx = spine_radius(s) * 0.95
        rz = spine_radius(s) * 0.88
        tang = (spine_point(min(1.0, s + 0.01)) - spine_point(max(0.0, s - 0.01))).normalized()
        ex = Vector((1.0, 0.0, 0.0))
        ez = tang.cross(ex).normalized()
        ring = []
        for k in range(n_core):
            th = (2.0 * math.pi * k) / n_core
            z_mod = 0.88 if math.sin(th) < 0 else 1.04
            ring.append(c + ex * (rx * math.cos(th)) + ez * (rz * z_mod * math.sin(th)))
        core_rings.append(ring)

    pb.add_loft(
        "core_torso",
        "bark_amber",
        core_rings,
        cap_start=spine_point(0.0) + Vector((0.0, -0.025, 0.0)),
        cap_end=spine_point(0.97),
    )

    # --------------------------------------------------------------------------
    # B. TIER 4 — REAR POINTED PINECONE TIP CAP (proud upturned conical apex!)
    # --------------------------------------------------------------------------
    tip_rings = []
    n_tip = 8
    tip_s = [0.78, 0.85, 0.93, 0.985]
    tip_r = [0.072, 0.054, 0.030, 0.008]
    for s, r in zip(tip_s, tip_r):
        c = spine_point(s)
        tang = (spine_point(min(1.0, s + 0.01)) - spine_point(max(0.0, s - 0.01))).normalized()
        ex = Vector((1.0, 0.0, 0.0))
        ez = tang.cross(ex).normalized()
        ring = []
        for k in range(n_tip):
            th = (2.0 * math.pi * k) / n_tip
            flute = 1.0 + (0.09 if k % 2 == 0 else -0.05)
            lip_b = 1.10 if s == tip_s[0] else 1.0
            ring.append(c + ex * (r * flute * lip_b * math.cos(th)) + ez * (r * flute * lip_b * 0.96 * math.sin(th)))
        tip_rings.append(ring)

    pb.add_loft(
        "cone_tip_cap",
        "bark_amber",
        tip_rings,
        cap_start=spine_point(0.75),
        cap_end=spine_point(1.00) + Vector((0.0, 0.020, 0.014)),
    )

    # --------------------------------------------------------------------------
    # C. 4 TIERED OVERLAPPING SCULPTED PINECONE SCALE RINGS
    #    Crisp, bold shingled bands matching cone_tusker.jpg's burnt-amber &
    #    weathered sage-patina armor tiers!
    # --------------------------------------------------------------------------
    tier_specs = [
        # (tier_name, region, s_back, s_front, count, phase_deg, r_boost, thickness, lip_flare, notch_idx)
        ("tier3_upper_rear", "bark_amber", 0.82, 0.60, 6,  30.0, 0.008, 0.022, 0.022, -1),
        ("tier2_mid_rear",   "bark_amber", 0.65, 0.42, 7,   8.0, 0.010, 0.026, 0.028,  1),
        ("tier1_mid_front",  "bark_sage",  0.47, 0.25, 8,  22.5, 0.010, 0.027, 0.026, -1),
        ("tier0_front_base", "bark_amber", 0.30, 0.13, 8,   0.0, 0.006, 0.024, 0.018, -1),  # tucked cleanly behind ruff!
    ]

    for tname, region, s_back, s_front, count, phase_deg, r_boost, thick, flare, notch_idx in tier_specs:
        c_back = spine_point(s_back)
        c_front = spine_point(s_front)
        fwd_dir = (c_front - c_back).normalized()
        r_b = spine_radius(s_back) + r_boost
        r_f = spine_radius(s_front) + r_boost
        step_ang = (2.0 * math.pi) / count
        dtheta = step_ang * 1.20

        for k in range(count):
            th = math.radians(phase_deg) + k * step_ang
            var = 1.0 + 0.06 * math.sin(k * 2.3 + s_back * 7.0)
            sin_th = math.sin(th)
            belly_trim = 0.86 if (sin_th < -0.45 and s_front < 0.35) else 1.0
            # Keep dorsal top of frontmost tier0 neatly below the outer ruff crown
            top_trim = 0.90 if (tname == "tier0_front_base" and sin_th > 0.55) else 1.0
            scale_region = region
            if tname == "tier3_upper_rear" and k in (1, 2):
                scale_region = "bark_sage"
            if tname == "tier0_front_base" and sin_th > 0.35:
                scale_region = "bark_sage"

            pb.add_cone_scale_plate(
                name=f"{tname}_s{k}",
                region=scale_region,
                axis_center_back=c_back,
                axis_center_front=c_front,
                axis_dir=fwd_dir,
                theta_center=th,
                dtheta=dtheta,
                r_back=r_b * belly_trim * top_trim,
                r_front=r_f * belly_trim * top_trim * var,
                thickness=thick,
                lip_flare=flare * var * top_trim,
                notch=(k == notch_idx),
            )

    # --------------------------------------------------------------------------
    # D. CHISELED SPIKY GOLDEN-TAN / DRIFTWOOD SHOULDER RUFF (2 LAYERED RINGS)
    #    Majestic sunburst crown framing the fierce brow & cheeks cleanly!
    # --------------------------------------------------------------------------
    collar_center = Vector((0.0, -0.055, 0.184))

    # Outer Ruff Ring: 12 sharp beveled chiseled wooden spikes
    outer_specs = [
        # (angle_deg, length, width, thickness, y_off, f_tilt, arch)
        ( 90.0, 0.152, 0.092, 0.028, -0.012, -0.14, 0.008),  # Tall hero center crown spike!
        ( 60.0, 0.146, 0.088, 0.026, -0.006, -0.14, 0.008),  # Upper-right crown spike
        (120.0, 0.146, 0.088, 0.026, -0.006, -0.14, 0.008),  # Upper-left crown spike
        ( 26.0, 0.156, 0.088, 0.026, -0.002, -0.12, 0.007),  # Wide right flare (X ≈ +0.214)
        (154.0, 0.156, 0.088, 0.026, -0.002, -0.12, 0.007),  # Wide left flare (X ≈ -0.214)
        ( -6.0, 0.146, 0.082, 0.024, -0.004, -0.16, 0.007),  # Lower-right cheek blade
        (186.0, 0.146, 0.082, 0.024, -0.004, -0.16, 0.007),  # Lower-left cheek blade
        (-36.0, 0.118, 0.068, 0.021, -0.016, -0.26, 0.005),  # Outer-right beard spike
        (216.0, 0.118, 0.068, 0.021, -0.016, -0.26, 0.005),  # Outer-left beard spike
        (-66.0, 0.095, 0.056, 0.018, -0.028, -0.32, 0.004),  # Chin-right beard spike
        (246.0, 0.095, 0.056, 0.018, -0.028, -0.32, 0.004),  # Chin-left beard spike
        (-90.0, 0.078, 0.050, 0.017, -0.032, -0.36, 0.003),  # Center chin beard spike
    ]

    for idx, (ang_deg, length, width, thick, y_off, f_tilt, arch) in enumerate(outer_specs):
        ang = math.radians(ang_deg)
        rad_dir = Vector((math.cos(ang), 0.0, math.sin(ang)))
        base = collar_center + Vector((0.0, y_off, 0.0)) + rad_dir * 0.072
        fwd_vec = (rad_dir + Vector((0.0, f_tilt, 0.0))).normalized()
        pb.add_sharp_ruff_blade(
            name=f"ruff_outer_{idx}",
            region="ruff",
            origin=base,
            forward=fwd_vec,
            up_hint=Vector((0.0, -1.0, 0.15)),
            length=length,
            width=width,
            thickness=thick,
            arch=arch,
            base_width_ratio=0.90,
            beveled=True,
        )

    # Inner Crown & Forehead Ruff Layer (9 sharp staggered spikes framing brow & cheeks closely!)
    inner_specs = [
        ( 90.0, 0.116, 0.070, 0.022, -0.068, -0.34, 0.006),  # Center forehead crown spike!
        ( 66.0, 0.116, 0.070, 0.022, -0.056, -0.30, 0.006),  # Upper-right brow-frame spike
        (114.0, 0.116, 0.070, 0.022, -0.056, -0.30, 0.006),  # Upper-left brow-frame spike
        ( 38.0, 0.118, 0.068, 0.022, -0.044, -0.24, 0.006),  # Right temple spike
        (142.0, 0.118, 0.068, 0.022, -0.044, -0.24, 0.006),  # Left temple spike
        (  8.0, 0.106, 0.062, 0.020, -0.038, -0.24, 0.005),  # Right cheek-frame spike
        (172.0, 0.106, 0.062, 0.020, -0.038, -0.24, 0.005),  # Left cheek-frame spike
        (-22.0, 0.092, 0.054, 0.018, -0.038, -0.28, 0.004),  # Lower-right jaw spike
        (202.0, 0.092, 0.054, 0.018, -0.038, -0.28, 0.004),  # Lower-left jaw spike
    ]
    for idx, (ang_deg, length, width, thick, y_off, f_tilt, arch) in enumerate(inner_specs):
        ang = math.radians(ang_deg)
        rad_dir = Vector((math.cos(ang), 0.0, math.sin(ang)))
        base = collar_center + Vector((0.0, y_off, 0.008)) + rad_dir * 0.052
        fwd_vec = (rad_dir + Vector((0.0, f_tilt, 0.0))).normalized()
        pb.add_sharp_ruff_blade(
            name=f"ruff_inner_{idx}",
            region="ruff",
            origin=base,
            forward=fwd_vec,
            up_hint=Vector((0.0, -1.0, 0.20)),
            length=length,
            width=width,
            thickness=thick,
            arch=arch,
            base_width_ratio=0.84,
            beveled=False,
        )

    # 3 Small Forehead Tuft Spikes right over the V-brow bridge (eliminates bald dome look!)
    for idx, (ang_deg, length, width) in enumerate(((90.0, 0.072, 0.046), (62.0, 0.066, 0.042), (118.0, 0.066, 0.042))):
        ang = math.radians(ang_deg)
        rad_dir = Vector((math.cos(ang), 0.0, math.sin(ang)))
        base = Vector((0.0, -0.156, 0.208)) + rad_dir * 0.028
        fwd_vec = (rad_dir + Vector((0.0, -0.45, 0.15))).normalized()
        pb.add_sharp_ruff_blade(
            name=f"ruff_brow_tuft_{idx}",
            region="ruff",
            origin=base,
            forward=fwd_vec,
            up_hint=Vector((0.0, -1.0, 0.25)),
            length=length,
            width=width,
            thickness=0.016,
            arch=0.004,
            base_width_ratio=0.85,
            beveled=False,
        )

    # --------------------------------------------------------------------------
    # E. FIERCE COMPACT FACE, V-FURROWED BROW, UNOBSTRUCTED GLOWING BLUE EYES & MOUTH
    # --------------------------------------------------------------------------
    # E1. Compact sculpted cranium & snout nestled tight inside the ruff collar
    head_rings = []
    n_head = 10
    head_stations = [
        (-0.070, 0.186, 0.088, 0.078),
        (-0.118, 0.185, 0.092, 0.078),
        (-0.162, 0.182, 0.084, 0.072),
        (-0.198, 0.175, 0.060, 0.052),
        (-0.218, 0.168, 0.030, 0.028),
    ]
    for y, zc, rx, rz in head_stations:
        ring = []
        for k in range(n_head):
            th = (2.0 * math.pi * k) / n_head
            x_mod = 1.0 + 0.06 * math.cos(2.0 * th)
            z_mod = 0.88 if math.sin(th) < 0 else 0.96
            ring.append(Vector((rx * x_mod * math.cos(th), y, zc + rz * z_mod * math.sin(th))))
        head_rings.append(ring)

    pb.add_loft(
        "head_cranium",
        "face_legs",
        head_rings,
        cap_start=Vector((0.0, -0.052, 0.186)),
        cap_end=Vector((0.0, -0.228, 0.166)),
    )

    # E2. Sleek Flush V-Furrowed Armored Brow Ridges directly above the eyes!
    for sign, tag in ((-1.0, "L"), (1.0, "R")):
        brow_origin = Vector((sign * 0.006, -0.204, 0.206))
        brow_fwd = Vector((sign * 0.84, 0.38, 0.36)).normalized()
        pb.add_sharp_ruff_blade(
            name=f"brow_{tag}",
            region="face_legs",
            origin=brow_origin,
            forward=brow_fwd,
            up_hint=Vector((0.0, -0.85, 0.55)),
            length=0.064,
            width=0.026,
            thickness=0.016,
            arch=0.003,
            base_width_ratio=0.90,
            beveled=False,
        )

    # E3. Two Bold, 100% UNOBSTRUCTED Glowing Electric-Cobalt Almond Eyes + Dark Shadowed Rim!
    #     Positioned cleanly ABOVE the lower-cheek tusk roots (Z = 0.202 vs tusk socket Z = 0.158!)
    for sign, tag in ((-1.0, "L"), (1.0, "R")):
        eye_center = Vector((sign * 0.036, -0.198, 0.199))
        # Fierce inward-downward V-slant matching cone_tusker.jpg!
        e_len = Vector((sign * 0.82, 0.42, 0.38)).normalized()
        e_nrm = Vector((sign * 0.40, -0.90, 0.16)).normalized()
        e_up = e_nrm.cross(e_len * sign).normalized()
        if e_up.z < 0:
            e_up = -e_up

        # Dark sculpted eye-socket bezel rim behind the glowing lens for razor-sharp contrast!
        n_eye = 8
        bezel_rings = []
        for depth, scale in ((-0.008, 1.18), (0.002, 1.22), (0.006, 0.96)):
            ring = []
            for k in range(n_eye):
                th = (2.0 * math.pi * k) / n_eye
                al = 0.032 * scale * math.cos(th)
                au = 0.0155 * scale * math.sin(th) * (1.0 - 0.18 * (math.cos(th) ** 2))
                ring.append(eye_center + e_len * al + e_up * au + e_nrm * depth)
            bezel_rings.append(ring)
        pb.add_loft(
            f"eye_bezel_{tag}",
            "mouth",
            bezel_rings,
            cap_start=eye_center - e_nrm * 0.012,
            cap_end=eye_center + e_nrm * 0.007,
        )

        # Bright luminous cobalt-blue domed almond eye sitting proud inside the dark bezel!
        eye_rings = []
        for depth, scale in ((0.000, 0.96), (0.007, 1.00), (0.013, 0.62)):
            ring = []
            for k in range(n_eye):
                th = (2.0 * math.pi * k) / n_eye
                al = 0.029 * scale * math.cos(th)
                au = 0.0138 * scale * math.sin(th) * (1.0 - 0.18 * (math.cos(th) ** 2))
                ring.append(eye_center + e_len * al + e_up * au + e_nrm * depth)
            eye_rings.append(ring)

        pb.add_loft(
            f"eye_{tag}",
            "eyes",
            eye_rings,
            cap_start=eye_center - e_nrm * 0.004,
            cap_end=eye_center + e_nrm * 0.016,
        )

    # E4. Dark Recessed Grimacing Crescent Mouth + Sturdy Chin Lip right between the tusks!
    mouth_rings = []
    n_m = 8
    for y_off, sx, sz in ((0.008, 0.036, 0.010), (-0.005, 0.041, 0.0095), (-0.010, 0.028, 0.005)):
        ring = []
        for k in range(n_m):
            th = (2.0 * math.pi * k) / n_m
            mx = sx * math.cos(th)
            frown_z = -0.006 * (math.cos(th) ** 2)
            mz = sz * math.sin(th) + frown_z
            ring.append(Vector((mx, -0.214 + y_off, 0.155 + mz)))
        mouth_rings.append(ring)
    pb.add_loft(
        "mouth_grimace",
        "mouth",
        mouth_rings,
        cap_start=Vector((0.0, -0.200, 0.154)),
        cap_end=Vector((0.0, -0.225, 0.154)),
    )

    # --------------------------------------------------------------------------
    # F. TWO LONG, STURDY TAPERED BLUE-TIPPED TUSKS (LOWER-CHEEK ORIGIN, ZERO EYE CLIP!)
    # --------------------------------------------------------------------------
    for sign, tag, region in ((-1.0, "L", "tusk_L"), (1.0, "R", "tusk_R")):
        # Emerges cleanly from lower-outer cheek BELOW the glowing eyes, framing the mouth!
        sock_center = Vector((sign * 0.062, -0.150, 0.160))
        tusk_dir = Vector((sign * 0.135, -0.952, -0.275)).normalized()
        up_tmp = Vector((0.0, 0.0, 1.0))
        t_side = tusk_dir.cross(up_tmp).normalized()
        t_up = t_side.cross(tusk_dir).normalized()

        # Sturdy tusk socket boss embedded in lower cheek
        sock_rings = []
        for d, rad in ((-0.016, 0.039), (0.012, 0.041), (0.034, 0.036)):
            c = sock_center + tusk_dir * d
            sock_rings.append([
                c + t_side * (rad * math.cos(2 * math.pi * k / 8)) + t_up * (rad * math.sin(2 * math.pi * k / 8))
                for k in range(8)
            ])
        pb.add_loft(
            f"tusk_socket_{tag}",
            "face_legs",
            sock_rings,
            cap_start=sock_center - tusk_dir * 0.025,
            cap_end=sock_center + tusk_dir * 0.040,
        )

        # Bold faceted octagonal tusk shaft -> vivid electric-cobalt crystal tip!
        tusk_len = 0.372
        n_tusk = 8
        tusk_stations = [
            (0.00, 0.0360, 0.000, False),
            (0.18, 0.0332, 0.002, False),
            (0.35, 0.0294, 0.004, True),   # weathered battle-gouge notch matching cone_tusker.jpg!
            (0.54, 0.0252, 0.004, False),
            (0.71, 0.0210, 0.003, False),
            (0.86, 0.0156, 0.001, False),
            (0.96, 0.0075, 0.000, False),
        ]
        tusk_rings = []
        ring_v = []
        for t, rad, drop, has_notch in tusk_stations:
            c = sock_center + tusk_dir * (t * tusk_len) + t_up * drop
            ring = []
            for k in range(n_tusk):
                th = (2.0 * math.pi * k) / n_tusk + math.pi / 8.0
                r_mod = rad
                if has_notch and k in (1, 2):
                    r_mod *= 0.83
                rx = r_mod * 0.94
                rz = r_mod * 1.07
                ring.append(c + t_side * (rx * math.cos(th)) + t_up * (rz * math.sin(th)))
            tusk_rings.append(ring)
            ring_v.append(t)

        pb.add_loft(
            f"tusk_{tag}",
            region,
            tusk_rings,
            cap_start=sock_center - tusk_dir * 0.020,
            cap_end=sock_center + tusk_dir * (tusk_len * 1.028),
            explicit_uv=True,
            ring_v=ring_v,
        )

    # --------------------------------------------------------------------------
    # G. FOUR STURDY PLANTED QUADRUPED PILLAR-LEGS & FLARED HOOF-FEET (Z = 0.000)
    #    Matches cone_tusker.jpg's bold, grounded, faceted flared hooves!
    # --------------------------------------------------------------------------
    leg_configs = [
        # (name, sign_x, y_hip, y_knee, y_foot, x_hip, x_knee, x_foot, hip_z)
        ("leg_FL", -1.0, -0.012, -0.028, -0.022, 0.114, 0.146, 0.152, 0.156),
        ("leg_FR",  1.0, -0.012, -0.028, -0.022, 0.114, 0.146, 0.152, 0.156),
        ("leg_RL", -1.0,  0.175,  0.194,  0.180, 0.106, 0.136, 0.142, 0.182),
        ("leg_RR",  1.0,  0.175,  0.194,  0.180, 0.106, 0.136, 0.142, 0.182),
    ]

    for lname, sx, y_hip, y_knee, y_foot, x_hip, x_knee, x_foot, hip_z in leg_configs:
        n_leg = 8
        leg_stations = [
            (Vector((sx * x_hip,  y_hip,  hip_z)), 0.045, 0.047),
            (Vector((sx * x_knee, y_knee, 0.096)), 0.036, 0.038),
            (Vector((sx * (x_foot * 0.96), y_foot + 0.002, 0.048)), 0.029, 0.031),
            (Vector((sx * x_foot, y_foot, 0.022)), 0.042, 0.045),
            (Vector((sx * x_foot, y_foot, 0.000)), 0.048, 0.052),  # wide sturdy flared hoof on Z=0.000!
        ]
        leg_rings = []
        for idx, (ctr, rx, ry) in enumerate(leg_stations):
            ring = []
            for k in range(n_leg):
                th = (2.0 * math.pi * k) / n_leg + math.pi / 8.0
                # Subtle faceted toe-fluting around the flared lower hoof (like cone_tusker.jpg!)
                toe_flute = 1.0 + (0.08 if (idx >= 3 and k % 2 == 0) else 0.0)
                y_extra = -0.007 if (idx >= 3 and math.sin(th) < -0.2) else 0.0
                ring.append(Vector((
                    ctr.x + rx * toe_flute * math.cos(th),
                    ctr.y + ry * toe_flute * math.sin(th) + y_extra,
                    ctr.z,
                )))
            leg_rings.append(ring)

        pb.add_loft(
            lname,
            "face_legs",
            leg_rings,
            cap_start=Vector((sx * x_hip * 0.84, y_hip, hip_z + 0.022)),
            cap_end=Vector((sx * x_foot, y_foot, 0.000)),
        )

    return pb


# ==============================================================================
# 3. EXACT ZERO-OVERLAP UV PACKING + SHARP-EDGE SPLIT + NORMALIZATION
# ==============================================================================

def _poly_2d_area(poly: list[tuple[float, float]]) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * s


def _clip_poly_halfplane(
    poly: list[tuple[float, float]],
    ax: float, ay: float, bx: float, by: float,
) -> list[tuple[float, float]]:
    if not poly:
        return []
    out = []
    ex, ey = bx - ax, by - ay
    n = len(poly)
    for i in range(n):
        sx, sy = poly[i]
        px, py = poly[(i + 1) % n]
        ds = ex * (sy - ay) - ey * (sx - ax)
        dp = ex * (py - ay) - ey * (px - ax)
        s_in = ds >= -1e-12
        p_in = dp >= -1e-12
        if s_in and p_in:
            out.append((px, py))
        elif s_in and not p_in:
            denom = ds - dp
            if abs(denom) > 1e-15:
                t = ds / denom
                out.append((sx + t * (px - sx), sy + t * (py - sy)))
        elif not s_in and p_in:
            denom = ds - dp
            if abs(denom) > 1e-15:
                t = ds / denom
                out.append((sx + t * (px - sx), sy + t * (py - sy)))
            out.append((px, py))
    return out


def _sutherland_hodgman_overlap_area(
    tri1: list[tuple[float, float]],
    tri2: list[tuple[float, float]],
) -> float:
    p1 = list(tri1)
    p2 = list(tri2)
    if _poly_2d_area(p1) < 0.0:
        p1.reverse()
    if _poly_2d_area(p2) < 0.0:
        p2.reverse()
    poly = p1
    for i in range(3):
        ax, ay = p2[i]
        bx, by = p2[(i + 1) % 3]
        poly = _clip_poly_halfplane(poly, ax, ay, bx, by)
        if len(poly) < 3:
            return 0.0
    return abs(_poly_2d_area(poly))


def _unwrap_part_to_unit_square(part: dict) -> list[list[tuple[float, float]]]:
    if part["explicit_uvs"] is not None:
        return part["explicit_uvs"]

    verts = part["verts"]
    faces = part["faces"]

    buckets: dict[int, list[tuple[int, list[tuple[float, float]]]]] = {i: [] for i in range(6)}
    for f_idx, (i0, i1, i2) in enumerate(faces):
        v0, v1, v2 = verts[i0], verts[i1], verts[i2]
        n = (v1 - v0).cross(v2 - v0)
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        if ax >= ay and ax >= az:
            if n.x >= 0:
                b_id = 0
                pts = [(v.y, v.z) for v in (v0, v1, v2)]
            else:
                b_id = 1
                pts = [(-v.y, v.z) for v in (v0, v1, v2)]
        elif ay >= ax and ay >= az:
            if n.y >= 0:
                b_id = 2
                pts = [(-v.x, v.z) for v in (v0, v1, v2)]
            else:
                b_id = 3
                pts = [(v.x, v.z) for v in (v0, v1, v2)]
        else:
            if n.z >= 0:
                b_id = 4
                pts = [(v.x, v.y) for v in (v0, v1, v2)]
            else:
                b_id = 5
                pts = [(v.x, -v.y) for v in (v0, v1, v2)]
        buckets[b_id].append((f_idx, pts))

    charts: list[list[tuple[int, list[tuple[float, float]]]]] = []
    for b_id in range(6):
        items = buckets[b_id]
        if not items:
            continue
        sub_charts: list[list[tuple[int, list[tuple[float, float]]]]] = []
        for f_idx, pts in items:
            placed = False
            for sc in sub_charts:
                conflict = False
                for _, other_pts in sc:
                    if _sutherland_hodgman_overlap_area(pts, other_pts) > 1e-11:
                        conflict = True
                        break
                if not conflict:
                    sc.append((f_idx, pts))
                    placed = True
                    break
            if not placed:
                sub_charts.append([(f_idx, pts)])
        charts.extend(sub_charts)

    chart_boxes = []
    for sc in charts:
        xs = [p[0] for _, pts in sc for p in pts]
        ys = [p[1] for _, pts in sc for p in pts]
        minx, maxx = min(xs), max(xs)
        miny, maxy = min(ys), max(ys)
        w = max(maxx - minx, 1e-5)
        h = max(maxy - miny, 1e-5)
        chart_boxes.append((sc, minx, miny, w, h))

    chart_boxes.sort(key=lambda item: item[4], reverse=True)
    total_area = sum(w * h for _, _, _, w, h in chart_boxes)
    target_w = max(math.sqrt(total_area * 1.45), max(w for _, _, _, w, _ in chart_boxes))
    pad = target_w * 0.035

    x_cur = 0.0
    y_cur = 0.0
    row_h = 0.0
    placed_charts = []
    max_x_used = 0.0
    for sc, minx, miny, w, h in chart_boxes:
        if x_cur > 0.0 and x_cur + w > target_w:
            x_cur = 0.0
            y_cur += row_h + pad
            row_h = 0.0
        placed_charts.append((sc, minx, miny, x_cur, y_cur))
        max_x_used = max(max_x_used, x_cur + w)
        x_cur += w + pad
        row_h = max(row_h, h)

    max_y_used = y_cur + row_h
    span = max(max_x_used, max_y_used, 1e-5)

    out_uvs: list[list[tuple[float, float]]] = [[] for _ in faces]
    for sc, minx, miny, ox, oy in placed_charts:
        for f_idx, pts in sc:
            out_uvs[f_idx] = [
                ((px - minx + ox) / span, (py - miny + oy) / span)
                for (px, py) in pts
            ]
    return out_uvs


def pack_parts_into_uv_regions(parts: list[dict]) -> list[list[list[tuple[float, float]]]]:
    by_region: dict[str, list[int]] = {}
    for idx, p in enumerate(parts):
        by_region.setdefault(p["region"], []).append(idx)

    final_uvs: list[list[list[tuple[float, float]]]] = [[] for _ in parts]

    for region, p_indices in by_region.items():
        u0, v0, u1, v1 = UV_REGIONS[region]
        rw = u1 - u0
        rh = v1 - v0

        local_list = []
        for idx in p_indices:
            p = parts[idx]
            uv_local = _unwrap_part_to_unit_square(p)
            area_3d = 0.0
            verts = p["verts"]
            for i0, i1, i2 in p["faces"]:
                area_3d += 0.5 * (verts[i1] - verts[i0]).cross(verts[i2] - verts[i0]).length
            local_list.append((idx, uv_local, max(area_3d, 1e-6)))

        if len(local_list) == 1:
            idx, uv_local, _ = local_list[0]
            pad_u = rw * 0.02
            pad_v = rh * 0.02
            su = rw - 2 * pad_u
            sv = rh - 2 * pad_v
            final_uvs[idx] = [
                [(u0 + pad_u + u * su, v0 + pad_v + v * sv) for (u, v) in f_uv]
                for f_uv in uv_local
            ]
            continue

        local_list.sort(key=lambda item: item[2], reverse=True)
        weights = [math.sqrt(a) for _, _, a in local_list]
        aspect = rw / rh
        total_w2 = sum(w * w for w in weights)
        box_h = math.sqrt(total_w2 / aspect) * 1.22
        box_w = box_h * aspect
        margin = max(box_w, box_h) * 0.018

        def try_pack(scale_mult: float):
            bw = box_w * scale_mult
            bh = box_h * scale_mult
            m = margin * scale_mult
            xc, yc, rh_cur = m, m, 0.0
            placements = []
            max_y = 0.0
            for (idx, uv_local, _), w in zip(local_list, weights):
                side = w
                if xc > m and xc + side + m > bw:
                    xc = m
                    yc += rh_cur + m
                    rh_cur = 0.0
                if xc + side + m > bw:
                    return None
                placements.append((idx, uv_local, xc, yc, side))
                xc += side + m
                rh_cur = max(rh_cur, side)
                max_y = max(max_y, yc + side + m)
            if max_y > bh:
                return None
            return (bw, bh, placements)

        res = None
        for mult in (1.0, 1.08, 1.16, 1.26, 1.38, 1.52, 1.70, 1.95, 2.30):
            res = try_pack(mult)
            if res is not None:
                break
        assert res is not None, f"Failed to pack UV region {region}"
        bw, bh, placements = res

        for idx, uv_local, ox, oy, side in placements:
            inner_pad = side * 0.015
            eff = side - 2.0 * inner_pad
            final_uvs[idx] = [
                [
                    (
                        u0 + ((ox + inner_pad + u * eff) / bw) * rw,
                        v0 + ((oy + inner_pad + v * eff) / bh) * rh,
                    )
                    for (u, v) in f_uv
                ]
                for f_uv in uv_local
            ]

    return final_uvs


def build_cone_tusker_mesh() -> bpy.types.Object:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    pb = build_lodecone_parts()
    packed_uvs = pack_parts_into_uv_regions(pb.parts)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for part, part_uvs in zip(pb.parts, packed_uvs):
        bm_verts = [bm.verts.new(v) for v in part["verts"]]
        for (i0, i1, i2), f_uv in zip(part["faces"], part_uvs):
            try:
                f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
            except ValueError:
                continue
            f.smooth = True
            for loop, (u, v) in zip(f.loops, f_uv):
                loop[uv_layer].uv = (u, v)

    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Exact uniform normalization: max_extent = 1.00000 (unit depth Y), X centered, Z_min = 0.00000
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    zs = [v.co.z for v in bm.verts]
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    zmin = min(zs)
    span = max(max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))
    scale = 1.0 / span

    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale
        if v.co.z < 1e-4:
            v.co.z = 0.0

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.normal_update()

    # Split sharp edges (> 52 deg) for crisp carved wood/scale/crystal planes & zero opposing normals
    sharp_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(52.0)
    ]
    if sharp_edges:
        bmesh.ops.split_edges(bm, edges=sharp_edges)
    bm.normal_update()

    # Safety pass for acute cone/blade tips so every corner dot(vn, fn) > 0.20
    extra_edges = set()
    for v in bm.verts:
        if not v.link_faces:
            continue
        vn = v.normal
        for f in v.link_faces:
            if vn.dot(f.normal) < 0.22:
                for e in v.link_edges:
                    if len(e.link_faces) == 2:
                        extra_edges.add(e)
                break
    if extra_edges:
        bmesh.ops.split_edges(bm, edges=list(extra_edges))
    bm.normal_update()

    mesh = bpy.data.meshes.new("cone_tusker")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("cone_tusker", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = "cone_tusker"
    obj["study"] = "neon-batch-3"

    return obj


# ==============================================================================
# 4. HIGH-DETAIL PROCEDURAL 1024x1024 PBR TEXTURES (RICH WEATHERED BARK & LICHEN)
# ==============================================================================

def _fbm_2d(h: int, w: int, octaves: list[tuple[int, float]], seed: int = 42) -> np.ndarray:
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for freq, amp in octaves:
        grid = rng.random((freq, freq), dtype=np.float32)
        im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L").resize((w, h), Image.Resampling.BILINEAR)
        acc += (np.asarray(im, dtype=np.float32) / 255.0) * amp
        wsum += amp
    return np.clip(acc / max(wsum, 1e-6), 0.0, 1.0)


def _aniso_noise(h: int, w: int, fh: int, fw: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    grid = rng.random((fh, fw), dtype=np.float32)
    im = Image.fromarray((grid * 255.0).astype(np.uint8), mode="L").resize((w, h), Image.Resampling.BILINEAR)
    return np.asarray(im, dtype=np.float32) / 255.0


def _hex(s: str) -> np.ndarray:
    s = s.lstrip("#")
    return np.array([int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)], dtype=np.float32) / 255.0


def generate_pbr_textures() -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    u = np.linspace(0.0, 1.0, W, dtype=np.float32)
    v = np.linspace(1.0, 0.0, H, dtype=np.float32)
    U, V = np.meshgrid(u, v)

    # Multi-frequency organic bark, weathering, lichen & wood-fiber fields
    # Tuned to tile-scale frequencies so EVERY individual scale, ruff blade, face & leg shows
    # crisp tactile bark wood grain & mottled patina matching casting/refs/cone_tusker.jpg!
    n_patch = _fbm_2d(H, W, [(24, 0.50), (48, 0.30), (96, 0.20)], seed=101)
    n_med   = _fbm_2d(H, W, [(48, 0.45), (96, 0.35), (192, 0.20)], seed=202)
    n_fine  = _fbm_2d(H, W, [(128, 0.50), (256, 0.32), (384, 0.18)], seed=303)

    # Crisp high-frequency anisotropic wood bark fibers (both directions so every UV chart gets crisp grain!)
    grain_v = 0.55 * _aniso_noise(H, W, 56, 360, 404) + 0.45 * _aniso_noise(H, W, 110, 512, 405)
    grain_h = 0.55 * _aniso_noise(H, W, 360, 56, 406) + 0.45 * _aniso_noise(H, W, 512, 110, 407)
    bark_cross = 0.50 * grain_v + 0.25 * grain_h + 0.25 * n_fine

    albedo   = np.full((H, W, 3), _hex("#6B4226"), dtype=np.float32)
    ao       = np.full((H, W), 0.90, dtype=np.float32)
    rough    = np.full((H, W), 0.80, dtype=np.float32)
    metal    = np.full((H, W), 0.02, dtype=np.float32)
    height   = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Exact Save Sparky Gallery palette (`casting/refs/cone_tusker.jpg`)
    C_BARK_DEEP   = _hex("#2F180B")  # Deep bark furrow / pinecone crevice
    C_BARK_MID    = _hex("#6B3E21")  # Rich weathered bark umber
    C_BARK_AMBER  = _hex("#A35E2F")  # Warm sunlit burnt-amber wood
    C_BARK_RUST   = _hex("#B8622E")  # Vibrant rust-sienna highlight
    C_SAGE_DARK   = _hex("#4F5E4D")  # Deep mossy-lichen stone shadow
    C_SAGE_MID    = _hex("#72836C")  # Weathered verdigris-sage patina
    C_SAGE_LIGHT  = _hex("#98A48C")  # Pale dry lichen crest
    C_RUFF_DARK   = _hex("#5B3419")  # Deep sienna wood-bristle crease
    C_RUFF_MID    = _hex("#9E6F3F")  # Weathered driftwood ochre-tan
    C_RUFF_GOLD   = _hex("#C49D6A")  # Sun-bleached golden-tan ruff highlight
    C_RUFF_MOSS   = _hex("#8E967B")  # Subtle lichen weathering on ruff tips
    C_TUSK_DARK   = _hex("#4E5645")  # Deep olive-stone crevice
    C_TUSK_STONE  = _hex("#7D856E")  # Mossy weathered stone tusk shaft
    C_TUSK_IVORY  = _hex("#ABA48B")  # Pale carved bone-stone highlight
    C_CRYSTAL_DP  = _hex("#1222E0")  # Deep electric royal-cobalt crystal
    C_CRYSTAL_MID = _hex("#2656FF")  # Vivid luminous cobalt-blue crystal
    C_CRYSTAL_HI  = _hex("#6EC2FF")  # Bright cyan-blue crystalline bevel glint
    C_EYE_RIM     = _hex("#1126F5")  # Intense royal cobalt-blue eye rim
    C_EYE_MID     = _hex("#2E6BFF")  # Vivid electric-blue iris
    C_EYE_CORE    = _hex("#9BE0FF")  # Crisp glowing cyan-blue center
    C_MOUTH_BG    = _hex("#24120A")  # Deep dark scowling mouth shadow

    # --------------------------------------------------------------------------
    # REGION 1: WARM BURNT-AMBER PINECONE BARK SCALES (U <= 0.50, V >= 0.50)
    # --------------------------------------------------------------------------
    m_amber = (U <= 0.50) & (V >= 0.50)
    fib_a = 0.45 * grain_v + 0.25 * n_med + 0.30 * n_fine
    crev_a = np.clip((0.40 - fib_a) / 0.26, 0.0, 1.0)
    hi_a   = np.clip((fib_a - 0.50) / 0.36, 0.0, 1.0)
    # Distinct weathered sage-lichen mottling patches like cone_tusker.jpg!
    moss_a = np.clip((n_patch * 0.65 + n_med * 0.35 - 0.58) / 0.16, 0.0, 1.0) * 0.55

    col_a = C_BARK_MID * (1.0 - hi_a[..., None]) + C_BARK_AMBER * hi_a[..., None]
    rust_m = np.clip((n_patch - 0.42) / 0.40, 0.0, 1.0)
    col_a = col_a * (1.0 - 0.48 * rust_m[..., None]) + C_BARK_RUST * (0.48 * rust_m[..., None])
    col_a = col_a * (1.0 - 0.78 * crev_a[..., None]) + C_BARK_DEEP * (0.78 * crev_a[..., None])
    col_a = col_a * (1.0 - moss_a[..., None]) + C_SAGE_LIGHT * moss_a[..., None]

    albedo[m_amber] = np.clip(col_a, 0.0, 1.0)[m_amber]
    ao[m_amber]     = np.clip(0.95 - 0.42 * crev_a, 0.40, 1.0)[m_amber]
    rough[m_amber]  = np.clip(0.72 + 0.18 * crev_a + 0.08 * moss_a + 0.06 * (n_fine - 0.5), 0.60, 0.96)[m_amber]
    metal[m_amber]  = 0.02
    height[m_amber] = np.clip(0.56 + 0.26 * (fib_a - 0.5) - 0.34 * crev_a, 0.05, 0.95)[m_amber]

    # --------------------------------------------------------------------------
    # REGION 2: WEATHERED SAGE-LICHEN PATINA & UMBER SCALES (U > 0.50, V >= 0.50)
    # --------------------------------------------------------------------------
    m_sage = (U > 0.50) & (V >= 0.50)
    fib_s = 0.46 * grain_v + 0.24 * n_med + 0.30 * n_fine
    crev_s = np.clip((0.39 - fib_s) / 0.25, 0.0, 1.0)
    patina_m = np.clip((n_patch * 0.60 + n_med * 0.40 - 0.32) / 0.36, 0.0, 1.0)

    bark_base = C_BARK_MID * (1.0 - 0.4 * fib_s[..., None]) + C_BARK_AMBER * (0.4 * fib_s[..., None])
    sage_pat  = C_SAGE_DARK * (1.0 - fib_s[..., None]) + C_SAGE_LIGHT * fib_s[..., None]
    col_s = bark_base * (1.0 - patina_m[..., None]) + sage_pat * patina_m[..., None]
    col_s = col_s * (1.0 - 0.72 * crev_s[..., None]) + C_BARK_DEEP * (0.72 * crev_s[..., None])

    albedo[m_sage] = np.clip(col_s, 0.0, 1.0)[m_sage]
    ao[m_sage]     = np.clip(0.94 - 0.40 * crev_s, 0.42, 1.0)[m_sage]
    rough[m_sage]  = np.clip(0.76 + 0.16 * crev_s + 0.06 * (n_fine - 0.5), 0.62, 0.95)[m_sage]
    metal[m_sage]  = 0.02
    height[m_sage] = np.clip(0.55 + 0.25 * (fib_s - 0.5) - 0.32 * crev_s, 0.05, 0.95)[m_sage]

    # --------------------------------------------------------------------------
    # REGION 3: WEATHERED DRIFTWOOD-GOLD / BURNT-OCHRE RUFF (U <= 0.50, V < 0.50)
    #           High-contrast wood-bristle striations + sienna bark creases (NOT smooth peach!)
    # --------------------------------------------------------------------------
    m_ruff = (U <= 0.50) & (V < 0.50)
    fib_r  = 0.45 * bark_cross + 0.30 * grain_v + 0.25 * n_med
    crev_r = np.clip((0.43 - fib_r) / 0.26, 0.0, 1.0)
    hi_r   = np.clip((fib_r - 0.52) / 0.34, 0.0, 1.0)
    # Weathered mossy-sage patches & sienna bark grain matching cone_tusker.jpg's ruff!
    moss_r = np.clip((n_patch - 0.58) / 0.22, 0.0, 1.0) * 0.48
    rust_r = np.clip((0.40 - n_patch) / 0.24, 0.0, 1.0) * 0.52

    col_r = C_RUFF_MID * (1.0 - hi_r[..., None]) + C_RUFF_GOLD * hi_r[..., None]
    col_r = col_r * (1.0 - rust_r[..., None]) + C_BARK_AMBER * rust_r[..., None]
    col_r = col_r * (1.0 - 0.72 * crev_r[..., None]) + C_RUFF_DARK * (0.72 * crev_r[..., None])
    col_r = col_r * (1.0 - moss_r[..., None]) + C_RUFF_MOSS * moss_r[..., None]

    albedo[m_ruff] = np.clip(col_r, 0.0, 1.0)[m_ruff]
    ao[m_ruff]     = np.clip(0.94 - 0.38 * crev_r, 0.46, 1.0)[m_ruff]
    rough[m_ruff]  = np.clip(0.74 + 0.16 * crev_r + 0.06 * (n_fine - 0.5), 0.62, 0.94)[m_ruff]
    metal[m_ruff]  = 0.02
    height[m_ruff] = np.clip(0.56 + 0.28 * (fib_r - 0.5) - 0.30 * crev_r, 0.06, 0.94)[m_ruff]

    # --------------------------------------------------------------------------
    # REGION 4: EXPLICIT AXIAL TUSKS (U: 0.50..0.735, V < 0.50)
    #           Weathered stone-bark shaft -> streaky crystalline veins -> vivid cobalt tips!
    # --------------------------------------------------------------------------
    m_tusk = (U > 0.50) & (U <= 0.735) & (V < 0.50)
    t_ax = np.clip((V - 0.020) / 0.460, 0.0, 1.0)
    tusk_u_mod = np.where(U < 0.620, (U - 0.515) / 0.100, (U - 0.625) / 0.100)
    tusk_u_mod = np.clip(tusk_u_mod, 0.0, 1.0)

    t_grain = 0.50 * grain_v + 0.26 * n_med + 0.24 * n_fine
    t_crev  = np.clip((0.38 - t_grain) / 0.26, 0.0, 1.0)
    t_rust  = np.clip((n_patch - 0.54) / 0.24, 0.0, 1.0) * 0.46

    stone_col = C_TUSK_STONE * (1.0 - np.clip((t_grain - 0.48) / 0.42, 0.0, 1.0)[..., None]) + C_TUSK_IVORY * np.clip((t_grain - 0.48) / 0.42, 0.0, 1.0)[..., None]
    stone_col = stone_col * (1.0 - t_rust[..., None]) + C_BARK_AMBER * t_rust[..., None]
    stone_col = stone_col * (1.0 - 0.62 * t_crev[..., None]) + C_TUSK_DARK * (0.62 * t_crev[..., None])
    root_dark = np.clip((0.18 - t_ax) / 0.18, 0.0, 1.0)
    stone_col = stone_col * (1.0 - 0.45 * root_dark[..., None]) + C_BARK_MID * (0.45 * root_dark[..., None])

    # Streaky electric-cobalt mineral splinters creeping up the stone shaft (matching cone_tusker.jpg!)
    streak = (
        np.sin(tusk_u_mod * math.pi * 12.0 + n_med * 5.0) * 0.075
        + np.cos(tusk_u_mod * math.pi * 24.0 + n_fine * 3.0) * 0.035
        + (n_fine - 0.5) * 0.075
    )
    crys_t = np.clip((t_ax + streak - 0.55) / 0.16, 0.0, 1.0)
    tip_bright = np.clip((t_ax - 0.64) / 0.36, 0.0, 1.0)
    facet_glint = np.clip(0.5 + 0.5 * np.sin(tusk_u_mod * math.pi * 16.0) * (0.55 + 0.45 * n_fine), 0.0, 1.0)

    crys_col = C_CRYSTAL_DP * (1.0 - tip_bright[..., None] * 0.55) + C_CRYSTAL_MID * (tip_bright[..., None] * 0.55 + 0.30)
    crys_col = np.clip(crys_col, 0.0, 1.0)
    hi_mix = np.clip(tip_bright * 0.42 + facet_glint * 0.34 * tip_bright, 0.0, 0.72)
    crys_col = crys_col * (1.0 - hi_mix[..., None]) + C_CRYSTAL_HI * hi_mix[..., None]

    tusk_col = stone_col * (1.0 - crys_t[..., None]) + crys_col * crys_t[..., None]
    albedo[m_tusk] = np.clip(tusk_col, 0.0, 1.0)[m_tusk]
    ao[m_tusk]     = np.clip(0.92 + 0.08 * crys_t - 0.25 * t_crev * (1.0 - crys_t), 0.52, 1.0)[m_tusk]
    rough[m_tusk]  = np.clip(0.76 * (1.0 - crys_t) + (0.22 + 0.08 * (1.0 - facet_glint)) * crys_t, 0.20, 0.88)[m_tusk]
    metal[m_tusk]  = np.clip(0.02 + 0.14 * crys_t, 0.0, 0.18)[m_tusk]
    height[m_tusk] = np.clip(0.54 + 0.24 * (t_grain - 0.5) * (1.0 - 0.55 * crys_t) - 0.20 * t_crev * (1.0 - crys_t) + 0.14 * (facet_glint - 0.5) * crys_t, 0.08, 0.92)[m_tusk]
    # Rich electric royal-cobalt emissive glow on the crystal tips!
    tusk_emi = crys_col * (crys_t[..., None] ** 1.35) * (0.45 + 0.55 * tip_bright[..., None])
    emissive[m_tusk] = np.clip(tusk_emi, 0.0, 1.0)[m_tusk]

    # --------------------------------------------------------------------------
    # REGION 5: FACE, BROW & FLARED HOOF-LEGS (U > 0.735, V: 0.175..0.50)
    #           Weathered mossy-sage stone/wood heavily streaked with burnt-umber bark!
    # --------------------------------------------------------------------------
    m_fl = (U > 0.735) & (V >= 0.175) & (V < 0.50)
    fl_fib  = 0.48 * grain_v + 0.26 * n_med + 0.26 * n_fine
    fl_crev = np.clip((0.39 - fl_fib) / 0.25, 0.0, 1.0)
    # Strong vertical rust-brown wood streaks running through mossy-sage stone (cone_tusker.jpg!)
    fl_rust = np.clip((n_patch * 0.50 + grain_v * 0.50 - 0.46) / 0.26, 0.0, 1.0)

    col_fl = C_SAGE_DARK * (1.0 - fl_fib[..., None]) + C_SAGE_LIGHT * fl_fib[..., None]
    col_fl = col_fl * (1.0 - 0.72 * fl_rust[..., None]) + C_BARK_AMBER * (0.72 * fl_rust[..., None])
    col_fl = col_fl * (1.0 - 0.70 * fl_crev[..., None]) + C_BARK_DEEP * (0.70 * fl_crev[..., None])

    albedo[m_fl] = np.clip(col_fl, 0.0, 1.0)[m_fl]
    ao[m_fl]     = np.clip(0.93 - 0.38 * fl_crev, 0.44, 1.0)[m_fl]
    rough[m_fl]  = np.clip(0.76 + 0.16 * fl_crev + 0.06 * (n_fine - 0.5), 0.62, 0.95)[m_fl]
    metal[m_fl]  = 0.02
    height[m_fl] = np.clip(0.55 + 0.25 * (fl_fib - 0.5) - 0.30 * fl_crev, 0.06, 0.94)[m_fl]

    # --------------------------------------------------------------------------
    # REGION 6: VIVID LUMINOUS COBALT-BLUE EYES (U: 0.735..0.868, V < 0.175)
    # --------------------------------------------------------------------------
    m_eye = (U > 0.735) & (U <= 0.868) & (V < 0.175)
    eu = np.clip((U - 0.745) / 0.115, 0.0, 1.0)
    ev = np.clip((V - 0.015) / 0.150, 0.0, 1.0)
    # Periodic glow so both eye sub-tiles hit vivid electric cobalt with bright cyan-blue center!
    er = np.hypot(((eu * 2.0) % 1.0 - 0.5) * 2.0, ((ev * 2.0) % 1.0 - 0.5) * 2.0)
    glow = np.clip(1.0 - er * 0.52 + 0.10 * (n_med - 0.5), 0.0, 1.0)
    col_e = C_EYE_RIM * (1.0 - glow[..., None]) + C_EYE_MID * glow[..., None]
    core = np.clip((glow - 0.55) / 0.45, 0.0, 1.0) ** 1.4
    col_e = col_e * (1.0 - core[..., None] * 0.65) + C_EYE_CORE * (core[..., None] * 0.65)

    albedo[m_eye]   = np.clip(col_e, 0.0, 1.0)[m_eye]
    ao[m_eye]       = 1.0
    rough[m_eye]    = 0.16
    metal[m_eye]    = 0.0
    height[m_eye]   = 0.56
    emissive[m_eye] = np.clip(col_e, 0.0, 1.0)[m_eye]

    # --------------------------------------------------------------------------
    # REGION 7: DARK RECESSED MOUTH CAVITY (U > 0.868, V < 0.175)
    # --------------------------------------------------------------------------
    m_mouth = (U > 0.868) & (V < 0.175)
    col_m = C_MOUTH_BG * (0.85 + 0.30 * n_med[..., None])
    albedo[m_mouth] = np.clip(col_m, 0.0, 1.0)[m_mouth]
    ao[m_mouth]     = 0.58
    rough[m_mouth]  = 0.90
    metal[m_mouth]  = 0.0
    height[m_mouth] = 0.42

    # --------------------------------------------------------------------------
    # TANGENT-SPACE NORMAL MAP FROM CRISP BARK HEIGHT FIELD
    # --------------------------------------------------------------------------
    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_img = h_img.filter(ImageFilter.GaussianBlur(radius=0.65))
    hf = np.asarray(h_img, dtype=np.float32) / 255.0

    strength = 3.4
    gx = (np.roll(hf, -1, axis=1) - np.roll(hf, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(hf, 1, axis=0) - np.roll(hf, -1, axis=0)) * 0.5 * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(hf)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    normal_rgb = np.stack(
        [(nx * inv_len) * 0.5 + 0.5, (ny * inv_len) * 0.5 + 0.5, (nz * inv_len) * 0.5 + 0.5],
        axis=-1,
    )

    orm_rgb = np.stack(
        [np.clip(ao, 0.0, 1.0), np.clip(rough, 0.16, 0.96), np.clip(metal, 0.0, 1.0)],
        axis=-1,
    )

    albedo_path   = TEX_DIR / "cone_tusker_b3_albedo.png"
    orm_path      = TEX_DIR / "cone_tusker_b3_orm.png"
    normal_path   = TEX_DIR / "cone_tusker_b3_normal.png"
    emissive_path = TEX_DIR / "cone_tusker_b3_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 5. SINGLE SHARED PBR MATERIAL (M_ConeTusker_B3 — 4x 1024x1024 EMBEDDED PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_ConeTusker_B3")
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (540, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (200, 0)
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

    # 4. Emissive Map (sRGB — luminous electric-cobalt crystal tusk tips & eyes)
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


# ==============================================================================
# 6. MANDATORY ZERO-DEFECT TECHNICAL GATES (FRESH RE-IMPORT + RAW GLB PARSER)
# ==============================================================================

COMPONENT_DTYPES = {
    5120: np.int8,
    5121: np.uint8,
    5122: np.int16,
    5123: np.uint16,
    5125: np.uint32,
    5126: np.float32,
}
TYPE_COUNTS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def check_raw_glb_normals(glb_path: Path) -> dict:
    raw = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    assert magic == b"glTF" and version == 2 and length == len(raw)

    json_len, json_type = struct.unpack_from("<I4s", raw, 12)
    assert json_type == b"JSON"
    doc = json.loads(raw[20 : 20 + json_len].decode("utf-8"))

    bin_off = 20 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", raw, bin_off)
    assert bin_type == b"BIN\x00"
    bin_data = raw[bin_off + 8 : bin_off + 8 + bin_len]

    def read_accessor(acc_idx: int) -> np.ndarray:
        acc = doc["accessors"][acc_idx]
        bv = doc["bufferViews"][acc["bufferView"]]
        dtype = COMPONENT_DTYPES[acc["componentType"]]
        ncomp = TYPE_COUNTS[acc["type"]]
        count = acc["count"]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        itemsize = np.dtype(dtype).itemsize * ncomp
        stride = bv.get("byteStride", itemsize)
        if stride == itemsize:
            arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=offset)
            return arr.reshape((count, ncomp)) if ncomp > 1 else arr.copy()
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=offset + i * stride)
        return out if ncomp > 1 else out.reshape(-1)

    opposing_mean = 0
    opposing_any_corner = 0
    min_mean_dot = 1e9
    min_corner_dot = 1e9
    total_tris = 0

    for mesh in doc.get("meshes", []):
        for prim in mesh.get("primitives", []):
            attrs = prim["attributes"]
            pos = read_accessor(attrs["POSITION"]).astype(np.float64)
            nrm = read_accessor(attrs["NORMAL"]).astype(np.float64)
            if "indices" in prim:
                tris = read_accessor(prim["indices"]).astype(np.int64).reshape(-1, 3)
            else:
                tris = np.arange(len(pos), dtype=np.int64).reshape(-1, 3)

            a = pos[tris[:, 0]]
            b = pos[tris[:, 1]]
            c = pos[tris[:, 2]]
            gn_raw = np.cross(b - a, c - a)
            gn_len = np.linalg.norm(gn_raw, axis=1, keepdims=True)
            gn = gn_raw / np.maximum(gn_len, 1e-15)

            vn0 = nrm[tris[:, 0]]
            vn1 = nrm[tris[:, 1]]
            vn2 = nrm[tris[:, 2]]
            mean_vn = (vn0 + vn1 + vn2) / 3.0

            raw_dots = np.sum(mean_vn * gn_raw, axis=1)
            unit_mean_dots = np.sum(
                (mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-15)) * gn,
                axis=1,
            )
            c0 = np.sum(vn0 * gn, axis=1)
            c1 = np.sum(vn1 * gn, axis=1)
            c2 = np.sum(vn2 * gn, axis=1)
            c_min = np.minimum(np.minimum(c0, c1), c2)

            opposing_mean += int(np.sum(raw_dots <= 0.0))
            opposing_any_corner += int(np.sum(c_min <= 0.0))
            min_mean_dot = min(min_mean_dot, float(np.min(unit_mean_dots)))
            min_corner_dot = min(min_corner_dot, float(np.min(c_min)))
            total_tris += len(tris)

    return {
        "total_tris": total_tris,
        "opposing_normal_faces": opposing_mean,
        "any_corner_opposing_faces": opposing_any_corner,
        "min_unit_mean_vn_dot_gn": round(min_mean_dot, 5),
        "min_corner_vn_dot_gn": round(min_corner_dot, 5),
        "embedded_images": len(doc.get("images", [])),
    }


def _count_connected_components(bm) -> int:
    bm.verts.ensure_lookup_table()
    visited = set()
    comps = 0
    for v in bm.verts:
        if v.index in visited:
            continue
        comps += 1
        stack = [v]
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            for e in cur.link_edges:
                o = e.other_vert(cur)
                if o.index not in visited:
                    stack.append(o)
    return comps


def audit_reimported_glb(glb_path: Path) -> dict:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, found {len(mesh_objs)}"
    obj = mesh_objs[0]
    mesh = obj.data

    extras_model = obj.get("model")
    extras_study = obj.get("study")
    assert extras_model == "cone_tusker", f"Missing/wrong model extra: {extras_model}"
    assert extras_study == "neon-batch-3", f"Missing/wrong study extra: {extras_study}"

    bm_raw = bmesh.new()
    bm_raw.from_mesh(mesh)
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Missing UV layer on re-imported GLB"

    raw_gltf_vertices = len(bm_raw.verts)
    n_tris = len(bm_raw.faces)
    raw_components = _count_connected_components(bm_raw)

    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    oob_uvs = 0
    zero_area_uv_tris = 0

    for f in bm_raw.faces:
        assert len(f.loops) == 3, f"Non-triangle face ({len(f.loops)} verts) in GLB"
        pts = [(float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)) for l in f.loops]
        for (ux, uy) in pts:
            uv_min[0] = min(uv_min[0], ux)
            uv_min[1] = min(uv_min[1], uy)
            uv_max[0] = max(uv_max[0], ux)
            uv_max[1] = max(uv_max[1], uy)
            if ux < -1e-5 or ux > 1.0 + 1e-5 or uy < -1e-5 or uy > 1.0 + 1e-5:
                oob_uvs += 1
        area = abs(_poly_2d_area(pts))
        if area < 1e-10:
            zero_area_uv_tris += 1
        uv_tris.append(pts)

    tris_arr = np.array(uv_tris, dtype=np.float64)
    bb_min = tris_arr.min(axis=1)
    bb_max = tris_arr.max(axis=1)

    exact_uv_intersections = 0
    overlap_examples = []
    eps_bb = 1e-9
    for i in range(n_tris):
        cands = np.where(
            (bb_min[i + 1 :, 0] < bb_max[i, 0] - eps_bb)
            & (bb_max[i + 1 :, 0] > bb_min[i, 0] + eps_bb)
            & (bb_min[i + 1 :, 1] < bb_max[i, 1] - eps_bb)
            & (bb_max[i + 1 :, 1] > bb_min[i, 1] + eps_bb)
        )[0]
        for off in cands:
            j = i + 1 + int(off)
            area = _sutherland_hodgman_overlap_area(uv_tris[i], uv_tris[j])
            if area > 1e-10:
                exact_uv_intersections += 1
                if len(overlap_examples) < 5:
                    overlap_examples.append((i, j, area))

    world_coords = np.array([list(obj.matrix_world @ v.co) for v in bm_raw.verts], dtype=np.float64)
    bmin = world_coords.min(axis=0).tolist()
    bmax = world_coords.max(axis=0).tolist()
    dims = (world_coords.max(axis=0) - world_coords.min(axis=0)).tolist()

    # Position-welded (1e-5) manifold & signed volume check
    bmesh.ops.remove_doubles(bm_raw, verts=bm_raw.verts[:], dist=1e-5)
    bm_raw.verts.index_update()
    bm_raw.edges.index_update()
    bm_raw.faces.index_update()
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    position_welded_vertices = len(bm_raw.verts)
    position_welded_shells = _count_connected_components(bm_raw)
    non_manifold_edges = sum(1 for e in bm_raw.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm_raw.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_raw.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm_raw.faces if f.calc_area() < 1e-10)
    loose_verts = sum(1 for v in bm_raw.verts if len(v.link_edges) == 0)

    visited_f = set()
    inverted_shells = 0
    for f in bm_raw.faces:
        if f.index in visited_f:
            continue
        stack = [f]
        sf = []
        while stack:
            cur = stack.pop()
            if cur.index in visited_f:
                continue
            visited_f.add(cur.index)
            sf.append(cur)
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited_f:
                        stack.append(nf)
        vol = 0.0
        for tri in sf:
            v0, v1, v2 = [obj.matrix_world @ v.co for v in tri.verts]
            vol += v0.dot(v1.cross(v2)) / 6.0
        if vol <= 0.0:
            inverted_shells += 1

    bm_raw.free()

    raw_nrm_audit = check_raw_glb_normals(glb_path)

    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections}, examples={overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert raw_nrm_audit["opposing_normal_faces"] == 0, f"Opposing normal faces: {raw_nrm_audit['opposing_normal_faces']}"
    assert raw_nrm_audit["any_corner_opposing_faces"] == 0, f"Any-corner opposing faces: {raw_nrm_audit['any_corner_opposing_faces']}"

    return {
        "asset": "cone_tusker_b3 (Lodecone)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "embedded_images": raw_nrm_audit["embedded_images"],
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "source_measured_from": "reimported_cone_tusker_b3.glb",
        "triangles": n_tris,
        "raw_gltf_vertices": raw_gltf_vertices,
        "position_welded_vertices": position_welded_vertices,
        "raw_components": raw_components,
        "position_welded_shells": position_welded_shells,
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "inverted_shells": inverted_shells,
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_normal_faces": raw_nrm_audit["opposing_normal_faces"],
        "any_corner_opposing_faces": raw_nrm_audit["any_corner_opposing_faces"],
        "min_unit_mean_vn_dot_gn": raw_nrm_audit["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_nrm_audit["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "comparison_vs_original": {
            "original_raw_glb_triangles": 14020,
            "original_unique_triangles": 6813,
            "original_duplicate_pct": 51.4,
            "original_shells": 32,
            "original_dimensions_xyz": [0.42726, 1.00000, 0.37843],
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 14020.0), 2),
            "triangle_reduction_vs_unique_pct": round(100.0 * (1.0 - n_tris / 6813.0), 2),
        },
    }


# ==============================================================================
# 7. 2x2 CYCLES KHRONOS PBR NEUTRAL DIAGNOSTIC RENDER OF RE-IMPORTED GLB
# ==============================================================================

def render_preview_sheet(glb_path: Path, out_png_path: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"

    world = bpy.data.worlds.new("Studio")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.22, 0.22, 0.23, 1.0)
        bg.inputs["Strength"].default_value = 0.80

    def add_light(name, loc, target, energy, size=1.4, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key",  ( 1.2, -1.5, 1.6), (0.0, 0.0, 0.18), 95.0, size=1.3, color=(1.0, 0.97, 0.93))
    add_light("Fill", (-1.5, -1.2, 0.9), (0.0, 0.0, 0.18), 52.0, size=1.8, color=(0.90, 0.94, 1.0))
    add_light("Rim",  ( 0.3,  1.8, 1.4), (0.0, 0.0, 0.22), 75.0, size=1.4, color=(1.0, 0.98, 0.95))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        # 1. Front 3/4 Reference Angle (matched to cone_tusker.jpg!)
        ("f34",     (-0.74, -0.88, 0.68), (0.00, -0.02, 0.18), 50.0, "1. Front 3/4 (Ref Gallery Angle)"),
        # 2. Close-up: Ruff, Fierce Brow, Glowing Eyes & Blue-Tipped Tusks
        ("closeup", (-0.28, -0.78, 0.36), (0.00, -0.22, 0.17), 52.0, "2. Close-Up: Ruff, Face & Blue Tusks"),
        # 3. Profile +90 deg Silhouette showing layered pinecone scales
        ("profile", (-1.35,  0.00, 0.22), (0.00,  0.00, 0.19), 50.0, "3. Profile +90° (Layered Pinecone Scales)"),
        # 4. Back 3/4 View
        ("back34",  ( 0.85,  0.98, 0.56), (0.00,  0.05, 0.20), 50.0, "4. Back 3/4 (Shingled Cone & Legs)"),
    ]

    tiles = []
    for tag, loc, tgt, lens, label in views:
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_png).convert("RGB")
        draw = ImageDraw.Draw(im)
        draw.rectangle([0, 0, 512, 24], fill=(22, 22, 25))
        draw.text((8, 6), label, fill=(240, 236, 220))
        tiles.append(im)
        tmp_png.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024))
    sheet.paste(tiles[0], (0, 0))
    sheet.paste(tiles[1], (512, 0))
    sheet.paste(tiles[2], (0, 512))
    sheet.paste(tiles[3], (512, 512))
    sheet.save(out_png_path)


# ==============================================================================
# 8. MAIN PIPELINE
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/6] Building watertight Lodecone (cone_tusker_b3) geometry...")
    obj = build_cone_tusker_mesh()

    print("[2/6] Generating 4x 1024x1024 procedural PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/6] Assigning shared PBR material M_ConeTusker_B3...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    blend_path   = OUT_DIR / "cone_tusker_b3.blend"
    glb_path     = OUT_DIR / "cone_tusker_b3.glb"
    metrics_path = OUT_DIR / "metrics.json"
    preview_path = OUT_DIR / "preview_check.png"

    print(f"[4/6] Saving packed .blend -> {blend_path.name} and exporting .glb -> {glb_path.name}...")
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_apply=True,
    )

    print("[5/6] Auditing FRESH re-imported GLB + raw glTF normals + check-sculpt.mjs...")
    metrics = audit_reimported_glb(glb_path)

    res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        capture_output=True,
        text=True,
        check=False,
    )
    print(res.stdout.strip())
    if res.stderr.strip():
        print(res.stderr.strip(), file=sys.stderr)
    assert res.returncode == 0, f"check-sculpt.mjs failed with exit code {res.returncode}"
    metrics["check_sculpt_exit_code"] = res.returncode
    metrics["check_sculpt_output"] = res.stdout.strip().splitlines()

    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(f"Reconciled metrics written to {metrics_path.name}:")
    print(json.dumps(metrics, indent=2))

    print(f"[6/6] Rendering 2x2 Cycles Khronos PBR Neutral preview -> {preview_path.name}...")
    render_preview_sheet(glb_path, preview_path)
    print("DONE!")


if __name__ == "__main__":
    main()
