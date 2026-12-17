#!/usr/bin/env python3
"""
Neon Batch-3 Revision Builder (v2) — Lodecone (cone_tusker)
===========================================================
Faithful v2 revision of Lodecone (`cone_tusker`) matching the Save Sparky
Gallery plate (`casting/refs/cone_tusker.jpg`) and Codex/Claude review notes:

  1. Single VERY TALL, STEEPLY PITCHED POINTED WEDGE / CONE silhouette
     (5–6 overlapping terraced faceted bark shingle tiers rising to a sharp
     pointed rear apex, Z ≈ 0.72–0.76 when normalized to Y = 1.000, resting
     flat on all 4 stubby flared bark feet at Z = 0.000).
  2. Rough vertical-grained mottled wood/bark (rust-brown + mossy olive-sage
     + dark umber crevices) carried continuously onto the FACE, BROW, FOUR
     STUBBY FLARED FACETED LEGS, and TUSK SHAFTS — ZERO smooth green skin!
  3. Front jagged wooden bark shards seamlessly joined into the cone's front
     bark shingle rim in the SAME weathered mottled bark palette — ZERO
     separate radial orange lion mane!
  4. Two long, straight, downward-angled octagonal faceted wooden tusks with
     carved battle-chip notches and vivid streaky electric cobalt-blue tips,
     plus fierce deep-set glowing cobalt-blue slanted eyes & dark arched mouth.
  5. Zero-defect geometry & PBR audit:
     - 2,800–4,200 tris, 1 PBR material, 4×1K PNG maps, extras.model="cone_tusker"
     - Welded (1e-5): NM=0, B=0, W=0, deg=0, loose=0, inv=0, max_shell_gap_m=0.0
     - Exact BVH + Moller-Trumbore same-shell self-intersection:
       same_shell_non_adj == 0 AND same_shell_shared1v == 0 across EVERY shell
     - Exact 2D Sutherland-Hodgman UV overlap == 0, OOB == 0, zero-area == 0
     - Raw GLB binary normal audit: opposing_mean_vn == 0 & opposing_any_corner == 0
     - check-sculpt.mjs exit code == 0

Deliverables inside `studies/neon/batch-3/cone-tusker-v2/`:
  - build_cone_tusker_v2.py
  - cone_tusker_b3_v2.glb
  - cone_tusker_b3_v2.blend (packed)
  - textures/cone_tusker_b3_v2_{albedo,orm,normal,emissive}.png
  - metrics.json
  - preview_side_3q.png (Ref vs Matched 3/4 + Side Profile + Front Close-Up, Color & Rec.709 Gray)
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
from mathutils.bvhtree import BVHTree
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# ==============================================================================
# PATHS & CONSTANTS
# ==============================================================================

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-3/cone-tusker-v2"
TEX_DIR = OUT_DIR / "textures"
REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cone_tusker.jpg"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

TEX_SIZE = 1024

# Disjoint semantic UV atlas regions: (u0, v0, u1, v1) with generous padding.
# Unified weathered wood-bark material family across cone, shards, face, legs, and tusk shafts.
UV_REGIONS = {
    "bark_rust":   (0.010, 0.520, 0.490, 0.990),  # Weathered burnt-rust & dark umber cone bark + apex
    "bark_moss":   (0.510, 0.520, 0.990, 0.990),  # Mossy olive-sage patina & rust-streaked cone band
    "bark_shards": (0.010, 0.010, 0.490, 0.490),  # Splintered front bark rim slabs (weathered driftwood + moss + rust!)
    "tusk_L":      (0.510, 0.015, 0.605, 0.490),  # Left tusk axial UV (gritty bark wood + chip -> deep streaky cobalt tip)
    "tusk_R":      (0.615, 0.015, 0.710, 0.490),  # Right tusk axial UV (gritty bark wood + chip -> deep streaky cobalt tip)
    "bark_face":   (0.725, 0.255, 0.990, 0.490),  # Rough vertical-grained mottled wood bark for face & brow
    "bark_legs":   (0.725, 0.015, 0.870, 0.240),  # Rough vertical-grained bark legs (dark rust stump hooves -> mossy shins)
    "wood_chip":   (0.885, 0.165, 0.990, 0.240),  # Pale exposed splintered inner wood for Tier-3 bark chip gouge
    "eyes":        (0.885, 0.090, 0.990, 0.155),  # Intense deep saturated electric royal-cobalt glowing eyes
    "mouth":       (0.885, 0.015, 0.990, 0.080),  # Deep charred dark-wood mouth slit & eye-socket recess
}


# ==============================================================================
# 1. PARAMETRIC WATERTIGHT MESH PRIMITIVES (STRICTLY NON-SELF-INTERSECTING)
# ==============================================================================

def _signed_volume(verts: list[Vector], faces: list[tuple[int, int, int]]) -> float:
    vol = 0.0
    for i0, i1, i2 in faces:
        vol += verts[i0].dot(verts[i1].cross(verts[i2])) / 6.0
    return vol


class PartBuilder:
    """
    Collects closed watertight manifold parts with strictly disjoint explicit UV layouts.
    Every primitive is constructed to guarantee:
      - NM=0, B=0, W=0, positive outward volume
      - ZERO same-shell self-intersections
      - ZERO UV overlaps with aligned directional wood-bark grain
    """

    def __init__(self):
        self.parts: list[dict] = []

    def add_loft(
        self,
        name: str,
        region: str,
        rings: list[list[Vector]],
        cap_start: Vector | None = None,
        cap_end: Vector | None = None,
        ring_v: list[float] | None = None,
        front_vertical_uv: bool = False,
    ):
        """
        Closed cylindrical loft with explicit non-overlapping UV layout.
        If front_vertical_uv=True, maps the side-wall & end-cap with vertical-Z grain
        orientation so vertical bark fissures streak straight top-to-bottom on the face!
        """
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

        if ring_v is None:
            ring_v = [i / (m - 1) for i in range(m)]

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        if front_vertical_uv:
            # Side walls map u=angle around head [0.02..0.48], v=axial station [0.04..0.96]
            # so vertical V-oriented bark fissures run STRAIGHT DOWN the sloping forehead & cheeks!
            for i in range(m - 1):
                v0 = 0.04 + 0.92 * ring_v[i]
                v1 = 0.04 + 0.92 * ring_v[i + 1]
                for k in range(n):
                    kn = (k + 1) % n
                    a = i * n + k
                    b = i * n + kn
                    c = (i + 1) * n + kn
                    d = (i + 1) * n + k
                    u0 = 0.02 + 0.45 * (k / n)
                    u1 = 0.02 + 0.45 * ((k + 1) / n)
                    faces.append((a, b, c))
                    face_uvs.append([(u0, v0), (u1, v0), (u1, v1)])
                    faces.append((a, c, d))
                    face_uvs.append([(u0, v0), (u1, v1), (u0, v1)])

            # Start cap (back of head) tucked in [0.48..0.54]
            for k in range(n):
                kn = (k + 1) % n
                v0 = 0.04 + 0.92 * (k / n)
                v1 = 0.04 + 0.92 * ((k + 1) / n)
                vm = 0.5 * (v0 + v1)
                pad_v = min(0.003, (v1 - v0) * 0.08)
                faces.append((idx_c0, kn, k))
                face_uvs.append([(0.485, vm), (0.540, v1 - pad_v), (0.540, v0 + pad_v)])

            # End cap (front face plane!) projected strictly radially in X-Z -> [0.56..0.98] x [0.08..0.92]
            base_end = (m - 1) * n
            end_pts = [verts[base_end + k] for k in range(n)]
            cx_e = c1.x
            cz_e = c1.z
            rad_e = max(max(math.hypot(p.x - cx_e, p.z - cz_e) for p in end_pts), 1e-4)
            for k in range(n):
                kn = (k + 1) % n
                pk = verts[base_end + k]
                pkn = verts[base_end + kn]
                uv_c = (0.77, 0.50)
                uv_k = (0.77 + 0.19 * ((pk.x - cx_e) / rad_e), 0.50 + 0.39 * ((pk.z - cz_e) / rad_e))
                uv_kn = (0.77 + 0.19 * ((pkn.x - cx_e) / rad_e), 0.50 + 0.39 * ((pkn.z - cz_e) / rad_e))
                faces.append((idx_c1, base_end + k, base_end + kn))
                face_uvs.append([uv_c, uv_k, uv_kn])
        else:
            # Side walls occupy v in [0.08, 0.92] — strictly disjoint from caps!
            for i in range(m - 1):
                v0 = 0.08 + 0.84 * ring_v[i]
                v1 = 0.08 + 0.84 * ring_v[i + 1]
                for k in range(n):
                    kn = (k + 1) % n
                    a = i * n + k
                    b = i * n + kn
                    c = (i + 1) * n + kn
                    d = (i + 1) * n + k
                    u0 = k / n
                    u1 = (k + 1) / n
                    faces.append((a, b, c))
                    face_uvs.append([(u0, v0), (u1, v0), (u1, v1)])
                    faces.append((a, c, d))
                    face_uvs.append([(u0, v0), (u1, v1), (u0, v1)])

            # Start cap occupies v in [0.005, 0.065]
            for k in range(n):
                kn = (k + 1) % n
                u0 = k / n
                u1 = (k + 1) / n
                um = 0.5 * (u0 + u1)
                pad_u = min(0.003, (u1 - u0) * 0.08)
                faces.append((idx_c0, kn, k))
                face_uvs.append([(um, 0.006), (u1 - pad_u, 0.062), (u0 + pad_u, 0.062)])

            # End cap occupies v in [0.935, 0.994]
            base_end = (m - 1) * n
            for k in range(n):
                kn = (k + 1) % n
                u0 = k / n
                u1 = (k + 1) / n
                um = 0.5 * (u0 + u1)
                pad_u = min(0.003, (u1 - u0) * 0.08)
                faces.append((idx_c1, base_end + k, base_end + kn))
                face_uvs.append([(um, 0.994), (u0 + pad_u, 0.938), (u1 - pad_u, 0.938)])

        if _signed_volume(verts, faces) < 0.0:
            faces = [(i0, i2, i1) for (i0, i1, i2) in faces]
            face_uvs = [[uv[0], uv[2], uv[1]] for uv in face_uvs]

        self.parts.append({
            "name": name,
            "region": region,
            "verts": verts,
            "faces": faces,
            "explicit_uvs": face_uvs,
        })

    def add_torus_collar(
        self,
        name: str,
        region: str,
        profiles: list[list[Vector]],
    ):
        """
        Closed thick-walled conical bark collar (torus topology: N angular stations,
        each with M closed cross-section vertices).
        """
        n = len(profiles)
        m = len(profiles[0])
        assert n >= 3 and m >= 3
        assert all(len(p) == m for p in profiles), f"{name}: inconsistent profile length"

        verts: list[Vector] = []
        for prof in profiles:
            verts.extend([Vector(pt) for pt in prof])

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        for k in range(n):
            kn = (k + 1) % n
            u0 = k / n
            u1 = (k + 1) / n
            for j in range(m):
                jn = (j + 1) % m
                v0 = j / m
                v1 = (j + 1) / m
                a = k * m + j
                b = kn * m + j
                c = kn * m + jn
                d = k * m + jn
                faces.append((a, b, c))
                face_uvs.append([(u0, v0), (u1, v0), (u1, v1)])
                faces.append((a, c, d))
                face_uvs.append([(u0, v0), (u1, v1), (u0, v1)])

        if _signed_volume(verts, faces) < 0.0:
            faces = [(i0, i2, i1) for (i0, i1, i2) in faces]
            face_uvs = [[uv[0], uv[2], uv[1]] for uv in face_uvs]

        self.parts.append({
            "name": name,
            "region": region,
            "verts": verts,
            "faces": faces,
            "explicit_uvs": face_uvs,
        })

    def add_bark_shard_wedge(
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
        base_width_ratio: float = 0.94,
        beveled: bool = True,
    ):
        """
        Bold, heavy, chiseled wooden bark slab / splinter wedge for the cone's
        jagged broken front rim! Crisp angular diamond/hexagonal cross-section with
        sharp central dorsal wood-ridge bevel (> 50 deg dihedral for crisp faceted planes!).
        """
        fwd = forward.normalized()
        side = fwd.cross(up_hint)
        if side.length < 1e-6:
            side = fwd.cross(Vector((1.0, 0.0, 0.0)))
        side.normalize()
        up = side.cross(fwd).normalized()

        stations = [
            (0.00, base_width_ratio, 0.68, 0.52, 0.0),
            (0.38, 1.00,             0.78, 0.44, arch * 0.45),
            (0.74, 0.52,             0.46, 0.26, arch * 0.85),
            (0.92, 0.16,             0.18, 0.10, arch * 0.96),
        ]

        rings = []
        ring_v = []
        for t, ws, tt, tb, ao in stations:
            w = width * 0.5 * ws
            ht = thickness * tt
            hb = thickness * tb
            c = origin + fwd * (t * length) + up * ao
            if beveled:
                # Bold peaked triangular-roof faceted wooden plank cross-section!
                pts = [
                    c + up * ht,
                    c + side * (w * 0.56) + up * (ht * 0.42),
                    c + side * w - up * (hb * 0.12),
                    c - up * hb,
                    c - side * w - up * (hb * 0.12),
                    c - side * (w * 0.56) + up * (ht * 0.42),
                ]
            else:
                pts = [
                    c + up * ht,
                    c + side * w,
                    c - up * hb,
                    c - side * w,
                ]
            rings.append(pts)
            ring_v.append(t)

        cap_start = origin - fwd * (length * 0.10)
        cap_end = origin + fwd * (length * 1.04) + up * (arch * 0.92)
        self.add_loft(name, region, rings, cap_start=cap_start, cap_end=cap_end, ring_v=ring_v)


# ==============================================================================
# 2. LODECONE v2 ANATOMY — TALL POINTED BARK CONE + MOTTLED WOOD FACE/LEGS/TUSKS
# ==============================================================================

# Steeply pitched, broad-based tapered wooden bark spire matching cone_tusker.jpg!
# Base near front shoulders (Y = -0.055, Z = 0.215) rising steeply UP and BACK
# at ~44 deg to a sharp pointed rear apex at (Y = +0.500, Z = 0.715) -> normalized Z ≈ 0.735!
CONE_BASE = Vector((0.0, -0.055, 0.215))
CONE_APEX = Vector((0.0, +0.500, 0.715))
CONE_AXIS = (CONE_APEX - CONE_BASE).normalized()
CONE_LEN = (CONE_APEX - CONE_BASE).length
CONE_EX = Vector((1.0, 0.0, 0.0))
CONE_EZ = CONE_AXIS.cross(CONE_EX).normalized()


def cone_point(s: float) -> Vector:
    """Point along the steep bark cone spine for s in [0, 1]."""
    bow = 0.010 * math.sin(s * math.pi)
    return CONE_BASE.lerp(CONE_APEX, s) + CONE_EZ * bow


def cone_radius(s: float) -> float:
    """Broad, sturdy tapering faceted radius of the tall bark cone (broad front -> sharp apex)."""
    if s <= 0.0:
        return 0.216
    if s >= 1.0:
        return 0.0
    return 0.220 * ((1.0 - s) ** 0.90) + 0.014 * math.sin(s * math.pi) * (1.0 - s)


def _cone_frame_pt(s: float, th: float, rad: float, belly_squash: float = 0.94) -> Vector:
    """Convert cone-local (s, theta, radius) to 3D Blender space."""
    c = cone_point(s)
    sin_t = math.sin(th)
    cos_t = math.cos(th)
    z_mod = belly_squash if sin_t < 0.0 else 1.03
    x_mod = 0.98
    return c + CONE_EX * (rad * x_mod * cos_t) + CONE_EZ * (rad * z_mod * sin_t)


def build_lodecone_v2_parts() -> PartBuilder:
    pb = PartBuilder()

    # --------------------------------------------------------------------------
    # A. SOLID WATERTIGHT INNER WOOD CORE CONE (zero light leaks, 100% interlocking)
    # --------------------------------------------------------------------------
    core_rings = []
    n_core = 10
    core_s = [0.00, 0.14, 0.32, 0.52, 0.72, 0.88]
    for s in core_s:
        rad = cone_radius(s) * 0.92
        ring = [_cone_frame_pt(s, (2.0 * math.pi * k) / n_core, rad, belly_squash=0.92) for k in range(n_core)]
        core_rings.append(ring)

    pb.add_loft(
        "core_cone",
        "bark_rust",
        core_rings,
        cap_start=cone_point(0.00) - CONE_AXIS * 0.032,
        cap_end=cone_point(0.93),
        ring_v=[s / 0.88 for s in core_s],
    )

    # --------------------------------------------------------------------------
    # B. TIER 5 — SHARP POINTED FACETED APEX SPIRE (s = 0.79 -> 1.00)
    # --------------------------------------------------------------------------
    n_apex = 8
    apex_s = [0.79, 0.85, 0.915, 0.97]
    apex_rings = []
    for idx, s in enumerate(apex_s):
        base_r = cone_radius(s) + (0.017 if idx == 0 else (0.010 if idx == 1 else 0.003))
        ring = []
        for k in range(n_apex):
            th = (2.0 * math.pi * k) / n_apex + math.pi / n_apex
            s_loc = s + (0.020 * math.sin(k * 2.5 + 0.4) if idx == 0 else 0.0)
            flute = 1.0 + (0.065 if k % 2 == 0 else -0.040)
            ring.append(_cone_frame_pt(s_loc, th, base_r * flute, belly_squash=0.96))
        apex_rings.append(ring)

    pb.add_loft(
        "cone_tier5_apex",
        "bark_rust",
        apex_rings,
        cap_start=cone_point(0.76),
        cap_end=CONE_APEX + CONE_AXIS * 0.032,
        ring_v=[0.0, 0.28, 0.62, 0.90],
    )

    # --------------------------------------------------------------------------
    # C. 4 OVERLAPPING TERRACED FACETED BARK SHINGLE COLLARS (Tier 4 -> Tier 1)
    #    Chunky 10-sided faceted wood collars with jagged stepped leading edges!
    # --------------------------------------------------------------------------
    collar_specs = [
        # (name, region, s_front, s_back, n_seg, flare_out, thick, jag_amp, phase, has_gouge)
        ("cone_tier4_upper",  "bark_moss", 0.64, 0.83,  9, 0.024, 0.026, 0.026, 0.40, False),
        ("cone_tier3_rust",   "bark_rust", 0.44, 0.68, 10, 0.032, 0.030, 0.032, 1.25, True),
        ("cone_tier2_moss",   "bark_moss", 0.26, 0.49, 10, 0.034, 0.030, 0.038, 2.15, False),
        ("cone_tier1_skirt",  "bark_rust", 0.09, 0.31, 10, 0.028, 0.030, 0.030, 0.65, False),
    ]

    for cname, region, s_f, s_b, n_seg, flare_out, thick, jag_amp, phase, has_gouge in collar_specs:
        profiles = []
        for k in range(n_seg):
            th = (2.0 * math.pi * k) / n_seg + phase * 0.15
            sin_t = math.sin(th)
            jag = jag_amp * (0.60 * math.sin(k * 2.8 + phase) + 0.40 * math.cos(k * 4.5 - phase))
            # On Tier 1 top-dorsal rim (sin_t > 0.25), step slightly back so the proud
            # front bark crown shards erupt seamlessly OUT of Tier 1/2 instead of under a visor!
            dorsal_recess = 0.055 * max(0.0, sin_t - 0.15) if cname == "cone_tier1_skirt" else 0.0
            s_front_k = max(0.04, s_f + jag + dorsal_recess)
            s_mid_k = s_front_k + (s_b - s_front_k) * 0.50
            s_back_k = s_b

            facet_var = 1.0 + (0.055 if k % 2 == 0 else -0.028) + 0.025 * math.sin(k * 3.1 + phase)
            belly_sq = 1.04 if (cname == "cone_tier1_skirt" and sin_t < -0.15) else 0.94

            # Gently soften Tier 1 top flare so shards merge flush into the cone's dorsal line
            loc_flare = flare_out * (0.55 if (cname == "cone_tier1_skirt" and sin_t > 0.25) else 1.0)

            r_back_out = (cone_radius(s_back_k) + 0.010) * facet_var
            r_mid_out = (cone_radius(s_mid_k) + loc_flare * 0.56) * facet_var
            r_front_out = (cone_radius(s_front_k) + loc_flare) * facet_var

            gouge_dip = 0.0
            if has_gouge:
                ang_deg = math.degrees(th) % 360.0
                if 112.0 <= ang_deg <= 156.0:
                    gouge_dip = 0.020

            r_front_in = min(r_front_out - max(0.020, thick * 0.85), cone_radius(s_front_k) * 0.85)
            r_back_in = min(r_back_out - 0.018, cone_radius(s_back_k) * 0.83)

            p0 = _cone_frame_pt(s_back_k, th, r_back_out, belly_squash=belly_sq)
            p1 = _cone_frame_pt(s_mid_k, th, max(r_front_in + 0.016, r_mid_out - gouge_dip), belly_squash=belly_sq)
            p2 = _cone_frame_pt(s_front_k, th, r_front_out, belly_squash=belly_sq)
            p3 = _cone_frame_pt(s_front_k + 0.015, th, r_front_in, belly_squash=belly_sq)
            p4 = _cone_frame_pt(s_back_k - 0.012, th, r_back_in, belly_squash=belly_sq)
            profiles.append([p0, p1, p2, p3, p4])

        pb.add_torus_collar(cname, region, profiles)

    # Signature Pale Exposed Splintered Wood Chip Scar sitting visibly inside Tier 3's upper-left flank!
    chip_th = math.radians(132.0)
    chip_r = cone_radius(0.56) + 0.022
    chip_c = _cone_frame_pt(0.56, chip_th, chip_r)
    chip_nrm = (CONE_EX * math.cos(chip_th) + CONE_EZ * math.sin(chip_th)).normalized()
    chip_tang = CONE_AXIS.normalized()
    pb.add_bark_shard_wedge(
        name="tier3_wood_chip_scar",
        region="wood_chip",
        origin=chip_c - chip_tang * 0.036 - chip_nrm * 0.008,
        forward=(chip_tang * 0.92 + chip_nrm * 0.14).normalized(),
        up_hint=chip_nrm,
        length=0.072,
        width=0.038,
        thickness=0.016,
        arch=0.002,
        base_width_ratio=0.72,
        beveled=False,
    )

    # --------------------------------------------------------------------------
    # D. BOLD, HEAVY SPLINTERED FRONT BARK SHARD RIM (SEAMLESSLY JOINED TO CONE!)
    #    Proud chunky faceted wooden slabs erupting flush out of Tier 1/2's leading
    #    rim (NO overhanging visor hiding them!) in weathered driftwood + moss + rust bark!
    # --------------------------------------------------------------------------
    outer_bark_shards = [
        # (ang_deg, length, width, thick, s_off, r_frac, up_boost, arch)
        ( 90.0, 0.255, 0.136, 0.052, +0.065, 0.78, 0.42, 0.012),  # Proud central dorsal crown bark spire!
        ( 60.0, 0.242, 0.128, 0.048, +0.050, 0.76, 0.36, 0.010),  # Upper-right crown bark slab
        (120.0, 0.242, 0.128, 0.048, +0.050, 0.76, 0.36, 0.010),  # Upper-left crown bark slab
        ( 28.0, 0.240, 0.126, 0.046, +0.032, 0.74, 0.18, 0.010),  # Wide right-shoulder jagged bark wing
        (152.0, 0.240, 0.126, 0.046, +0.032, 0.74, 0.18, 0.010),  # Wide left-shoulder jagged bark wing
        ( -4.0, 0.228, 0.118, 0.044, +0.012, 0.68, 0.04, 0.009),  # Heavy right-cheek bark slab behind tusk
        (184.0, 0.228, 0.118, 0.044, +0.012, 0.68, 0.04, 0.009),  # Heavy left-cheek bark slab behind tusk
        (-36.0, 0.172, 0.088, 0.034, -0.004, 0.58, 0.00, 0.006),  # Lower-right cheek splinter
        (216.0, 0.172, 0.088, 0.034, -0.004, 0.58, 0.00, 0.006),  # Lower-left cheek splinter
        (-64.0, 0.112, 0.062, 0.024, -0.015, 0.52, 0.00, 0.004),  # Crisp chin-right collar tooth
        (244.0, 0.112, 0.062, 0.024, -0.015, 0.52, 0.00, 0.004),  # Crisp chin-left collar tooth
        (-90.0, 0.095, 0.054, 0.022, -0.018, 0.50, 0.00, 0.003),  # Crisp center chin tooth
    ]

    for idx, (ang_deg, length, width, thick, s_off, r_frac, up_boost, arch) in enumerate(outer_bark_shards):
        ang = math.radians(ang_deg)
        rad_dir = CONE_EX * math.cos(ang) + CONE_EZ * math.sin(ang)
        s_root = 0.12 + s_off
        r_root = cone_radius(s_root) * r_frac
        base = cone_point(s_root) + rad_dir * r_root
        shard_fwd = (rad_dir * 0.76 - CONE_AXIS * 0.65 + Vector((0.0, -0.10, up_boost))).normalized()
        pb.add_bark_shard_wedge(
            name=f"rim_shard_outer_{idx}",
            region="bark_shards",
            origin=base,
            forward=shard_fwd,
            up_hint=-CONE_AXIS + Vector((0.0, 0.0, 0.25)),
            length=length,
            width=width,
            thickness=thick,
            arch=arch,
            base_width_ratio=0.94,
            beveled=True,
        )

    # Inner staggered chunky bark shards tightly framing the forehead, brow & cheeks!
    inner_bark_shards = [
        # (ang_deg, length, width, thick, y_off, z_off, f_y, f_z)
        ( 90.0, 0.210, 0.112, 0.042, -0.070, +0.072, -0.44, +0.88),  # Tall forehead center wood crest!
        ( 60.0, 0.198, 0.104, 0.038, -0.064, +0.060, -0.48, +0.76),  # Upper-right brow-frame bark slab
        (120.0, 0.198, 0.104, 0.038, -0.064, +0.060, -0.48, +0.76),  # Upper-left brow-frame bark slab
        ( 28.0, 0.196, 0.098, 0.036, -0.060, +0.028, -0.54, +0.36),  # Right-temple sweeping bark wedge
        (152.0, 0.196, 0.098, 0.036, -0.060, +0.028, -0.54, +0.36),  # Left-temple sweeping bark wedge
        ( -8.0, 0.175, 0.088, 0.032, -0.062, -0.012, -0.56, -0.12),  # Right-cheek blade behind tusk root
        (188.0, 0.175, 0.088, 0.032, -0.062, -0.012, -0.56, -0.12),  # Left-cheek blade behind tusk root
        (-46.0, 0.105, 0.058, 0.022, -0.078, -0.044, -0.48, -0.70),  # Lower-right chin bark tooth
        (226.0, 0.105, 0.058, 0.022, -0.078, -0.044, -0.48, -0.70),  # Lower-left chin bark tooth
    ]
    for idx, (ang_deg, length, width, thick, y_off, z_off, f_y, f_z) in enumerate(inner_bark_shards):
        ang = math.radians(ang_deg)
        rad_x = math.cos(ang)
        rad_z = math.sin(ang)
        base = Vector((rad_x * 0.056, y_off, 0.220 + z_off))
        shard_fwd = Vector((rad_x * 0.72, f_y, f_z)).normalized()
        pb.add_bark_shard_wedge(
            name=f"rim_shard_inner_{idx}",
            region="bark_shards",
            origin=base,
            forward=shard_fwd,
            up_hint=Vector((0.0, -0.86, 0.44)),
            length=length,
            width=width,
            thickness=thick,
            arch=0.008,
            base_width_ratio=0.90,
            beveled=True,
        )

    # 3 Jagged brow-crown bark splinters overhanging the top of the forehead!
    for idx, (ang_deg, length, width) in enumerate(((90.0, 0.122, 0.068), (58.0, 0.112, 0.062), (122.0, 0.112, 0.062))):
        ang = math.radians(ang_deg)
        base = Vector((math.cos(ang) * 0.026, -0.116, 0.260 + math.sin(ang) * 0.015))
        shard_fwd = Vector((math.cos(ang) * 0.52, -0.46, 0.72)).normalized()
        pb.add_bark_shard_wedge(
            name=f"rim_brow_splinter_{idx}",
            region="bark_shards",
            origin=base,
            forward=shard_fwd,
            up_hint=Vector((0.0, -0.90, 0.35)),
            length=length,
            width=width,
            thickness=0.028,
            arch=0.005,
            base_width_ratio=0.88,
            beveled=True,
        )

    # --------------------------------------------------------------------------
    # E. CHISELED ROUGH-BARK WOODEN FACE BLOCK, V-BROW, DEEP COBALT EYES & MOUTH
    #    Deeply recessed inside the jagged front bark slabs, flat-faceted carved
    #    wood planes with vertical bark cracks (ZERO smooth green animal skin!)
    # --------------------------------------------------------------------------
    head_rings = []
    n_head = 8  # Chunky 8-sided octagonal carved wooden head block!
    head_stations = [
        (-0.025, 0.214, 0.118, 0.106),
        (-0.082, 0.210, 0.108, 0.096),
        (-0.138, 0.204, 0.092, 0.082),
        (-0.180, 0.196, 0.072, 0.064),
        (-0.198, 0.188, 0.052, 0.046),
    ]
    for y, zc, rx, rz in head_stations:
        ring = []
        for k in range(n_head):
            th = (2.0 * math.pi * k) / n_head + math.pi / n_head
            x_mod = 1.0 + 0.04 * math.cos(2.0 * th)
            z_mod = 0.86 if math.sin(th) < 0 else 1.02
            ring.append(Vector((rx * x_mod * math.cos(th), y, zc + rz * z_mod * math.sin(th))))
        head_rings.append(ring)

    pb.add_loft(
        "head_wood_block",
        "bark_face",
        head_rings,
        cap_start=Vector((0.0, 0.005, 0.215)),
        cap_end=Vector((0.0, -0.205, 0.186)),
        ring_v=[0.0, 0.26, 0.56, 0.82, 0.96],
        front_vertical_uv=True,
    )

    # Heavy chiseled wooden V-brow ridges casting deep shadow right over the eyes!
    for sign, tag in ((-1.0, "L"), (1.0, "R")):
        brow_origin = Vector((sign * 0.004, -0.186, 0.222))
        brow_fwd = Vector((sign * 0.82, 0.42, 0.39)).normalized()
        pb.add_bark_shard_wedge(
            name=f"wood_brow_{tag}",
            region="bark_face",
            origin=brow_origin,
            forward=brow_fwd,
            up_hint=Vector((0.0, -0.82, 0.56)),
            length=0.078,
            width=0.032,
            thickness=0.022,
            arch=0.003,
            base_width_ratio=0.92,
            beveled=False,
        )

    # Two Fierce Deep-Set Glowing Electric Royal-Cobalt Slanted Eyes!
    for sign, tag in ((-1.0, "L"), (1.0, "R")):
        eye_center = Vector((sign * 0.037, -0.181, 0.211))
        e_len = Vector((sign * 0.78, 0.46, 0.42)).normalized()
        e_nrm = Vector((sign * 0.44, -0.88, 0.18)).normalized()
        e_up = e_nrm.cross(e_len * sign).normalized()
        if e_up.z < 0:
            e_up = -e_up

        n_eye = 8
        bezel_rings = []
        for depth, scale in ((-0.010, 1.30), (0.002, 1.32), (0.008, 0.98)):
            ring = []
            for k in range(n_eye):
                th = (2.0 * math.pi * k) / n_eye
                al = 0.034 * scale * math.cos(th)
                au = 0.0148 * scale * math.sin(th) * (1.0 - 0.24 * (math.cos(th) ** 2))
                ring.append(eye_center + e_len * al + e_up * au + e_nrm * depth)
            bezel_rings.append(ring)
        pb.add_loft(
            f"eye_socket_{tag}",
            "mouth",
            bezel_rings,
            cap_start=eye_center - e_nrm * 0.014,
            cap_end=eye_center + e_nrm * 0.010,
        )

        eye_rings = []
        for depth, scale in ((0.001, 0.94), (0.009, 1.00), (0.014, 0.56)):
            ring = []
            for k in range(n_eye):
                th = (2.0 * math.pi * k) / n_eye
                al = 0.030 * scale * math.cos(th)
                au = 0.0124 * scale * math.sin(th) * (1.0 - 0.26 * (math.cos(th) ** 2))
                ring.append(eye_center + e_len * al + e_up * au + e_nrm * depth)
            eye_rings.append(ring)
        pb.add_loft(
            f"eye_glow_{tag}",
            "eyes",
            eye_rings,
            cap_start=eye_center - e_nrm * 0.003,
            cap_end=eye_center + e_nrm * 0.017,
        )

    # Small Recessed Dark Arched Mouth Slit cut right into the carved wooden face!
    mouth_rings = []
    n_m = 8
    for y_off, sx, sz in ((0.010, 0.036, 0.010), (-0.004, 0.042, 0.009), (-0.010, 0.028, 0.0048)):
        ring = []
        for k in range(n_m):
            th = (2.0 * math.pi * k) / n_m
            mx = sx * math.cos(th)
            arch_z = -0.0085 * (math.cos(th) ** 2)
            mz = sz * math.sin(th) + arch_z
            ring.append(Vector((mx, -0.194 + y_off, 0.172 + mz)))
        mouth_rings.append(ring)
    pb.add_loft(
        "mouth_slit",
        "mouth",
        mouth_rings,
        cap_start=Vector((0.0, -0.178, 0.170)),
        cap_end=Vector((0.0, -0.206, 0.170)),
    )

    # --------------------------------------------------------------------------
    # F. TWO LONG, CHUNKY, DOWNWARD-ANGLED FACETED WOODEN TUSKS WITH COBALT TIPS
    # --------------------------------------------------------------------------
    for sign, tag, region in ((-1.0, "L", "tusk_L"), (1.0, "R", "tusk_R")):
        sock_center = Vector((sign * 0.068, -0.132, 0.184))
        # Bold downward-forward lunge (~26.5 deg pitch) matching cone_tusker.jpg!
        tusk_dir = Vector((sign * 0.140, -0.888, -0.438)).normalized()
        up_tmp = Vector((0.0, 0.0, 1.0))
        t_side = tusk_dir.cross(up_tmp).normalized()
        t_up = t_side.cross(tusk_dir).normalized()

        # Rough carved-bark cheek socket collar
        sock_rings = []
        for d, rad in ((-0.024, 0.048), (0.012, 0.050), (0.040, 0.044)):
            c = sock_center + tusk_dir * d
            sock_rings.append([
                c + t_side * (rad * math.cos(2 * math.pi * k / 8 + math.pi / 8))
                  + t_up * (rad * math.sin(2 * math.pi * k / 8 + math.pi / 8))
                for k in range(8)
            ])
        pb.add_loft(
            f"tusk_socket_{tag}",
            "bark_face",
            sock_rings,
            cap_start=sock_center - tusk_dir * 0.036,
            cap_end=sock_center + tusk_dir * 0.048,
        )

        # Chunky 6-sided / 8-sided faceted wooden spear tusk (sharp edges > 48 deg on hex-bevel!)
        tusk_len = 0.410
        n_tusk = 8
        tusk_stations = [
            (0.00, 0.0445, False),
            (0.18, 0.0405, False),
            (0.28, 0.0378, False),
            (0.33, 0.0360, True),   # Crisp battle-chip notch matching cone_tusker.jpg!
            (0.38, 0.0342, False),
            (0.56, 0.0285, False),
            (0.73, 0.0222, False),
            (0.87, 0.0155, False),
            (0.955, 0.0076, False),
        ]
        tusk_rings = []
        ring_v = []
        for t, rad, has_notch in tusk_stations:
            c = sock_center + tusk_dir * (t * tusk_len)
            ring = []
            for k in range(n_tusk):
                th = (2.0 * math.pi * k) / n_tusk + math.pi / 8.0
                r_mod = rad
                # Crisp chipped wood gouge on upper face (safely convex/non-folding!)
                if has_notch and k in (1, 2):
                    r_mod *= 0.76
                # Subtle faceted ridge accent
                rx = r_mod * 0.94
                rz = r_mod * 1.08
                ring.append(c + t_side * (rx * math.cos(th)) + t_up * (rz * math.sin(th)))
            tusk_rings.append(ring)
            ring_v.append(t)

        pb.add_loft(
            f"tusk_{tag}",
            region,
            tusk_rings,
            cap_start=sock_center - tusk_dir * 0.026,
            cap_end=sock_center + tusk_dir * (tusk_len * 1.035),
            ring_v=ring_v,
        )

    # --------------------------------------------------------------------------
    # G. FOUR STUBBY FLARED FACETED BARK LEGS (TUCKED CLEANLY UNDER BARK SKIRT!)
    #    ZERO exposed hip cylinder caps in side view! Wide angular flared stump feet on Z=0.0!
    # --------------------------------------------------------------------------
    leg_configs = [
        # (name, sign_x, y_hip, y_knee, y_foot, x_hip, x_knee, x_foot, hip_z)
        ("leg_FL", -1.0, -0.025, -0.048, -0.050, 0.095, 0.148, 0.165, 0.185),
        ("leg_FR",  1.0, -0.025, -0.048, -0.050, 0.095, 0.148, 0.165, 0.185),
        ("leg_RL", -1.0,  0.115,  0.155,  0.160, 0.088, 0.142, 0.160, 0.215),
        ("leg_RR",  1.0,  0.115,  0.155,  0.160, 0.088, 0.142, 0.160, 0.215),
    ]

    for lname, sx, y_hip, y_knee, y_foot, x_hip, x_knee, x_foot, hip_z in leg_configs:
        n_leg = 8
        # Build bottom-up from Z = 0.000 flat hoof sole up to hip tucked deep inside cone core!
        leg_stations = [
            (Vector((sx * x_foot,          y_foot,         0.000)), 0.062, 0.066, True),   # Wide angular flared wood stump foot!
            (Vector((sx * x_foot,          y_foot,         0.032)), 0.052, 0.056, True),   # Crisp faceted hoof skirt flare
            (Vector((sx * (x_foot * 0.93), y_foot + 0.004, 0.068)), 0.035, 0.038, False),  # Tapered faceted ankle
            (Vector((sx * x_knee,          y_knee,         0.122)), 0.044, 0.048, False),  # Angular faceted wooden knee
            (Vector((sx * x_hip,           y_hip,          hip_z)), 0.056, 0.060, False),  # Hip buried 100% INSIDE cone skirt!
        ]
        leg_rings = []
        ring_v = [0.0, 0.18, 0.38, 0.66, 1.0]
        for ctr, rx, ry, is_hoof in leg_stations:
            ring = []
            for k in range(n_leg):
                th = (2.0 * math.pi * k) / n_leg + math.pi / 8.0
                # Strictly convex chunky faceted stump geometry
                flute = 1.0 + (0.055 if (is_hoof and k % 2 == 0) else 0.0)
                y_toe = -0.007 if (is_hoof and math.sin(th) < -0.25) else 0.0
                ring.append(Vector((
                    ctr.x + rx * flute * math.cos(th),
                    ctr.y + ry * flute * math.sin(th) + y_toe,
                    ctr.z,
                )))
            leg_rings.append(ring)

        pb.add_loft(
            lname,
            "bark_legs",
            leg_rings,
            cap_start=Vector((sx * x_foot, y_foot, 0.000)),
            cap_end=Vector((sx * (x_hip * 0.60), y_hip, hip_z + 0.035)),
            ring_v=ring_v,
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


def pack_parts_into_uv_regions(parts: list[dict]) -> list[list[list[tuple[float, float]]]]:
    by_region: dict[str, list[int]] = {}
    for idx, p in enumerate(parts):
        by_region.setdefault(p["region"], []).append(idx)

    final_uvs: list[list[list[tuple[float, float]]]] = [[] for _ in parts]

    for region, p_indices in by_region.items():
        u0, v0, u1, v1 = UV_REGIONS[region]
        rw = u1 - u0
        rh = v1 - v0

        # Vertical strip layout for bark_legs so all 4 legs align perfectly with hoof->shin gradient!
        if region == "bark_legs":
            n_items = len(p_indices)
            pad_u = rw * 0.022
            pad_v = rh * 0.025
            cell_w = (rw - pad_u * (n_items + 1)) / n_items
            cell_h = rh - 2.0 * pad_v
            for slot, idx in enumerate(p_indices):
                cu0 = u0 + pad_u + slot * (cell_w + pad_u)
                cv0 = v0 + pad_v
                final_uvs[idx] = [
                    [(cu0 + u * cell_w, cv0 + v * cell_h) for (u, v) in f_uv]
                    for f_uv in parts[idx]["explicit_uvs"]
                ]
            continue

        local_list = []
        for idx in p_indices:
            p = parts[idx]
            uv_local = p["explicit_uvs"]
            assert uv_local is not None, f"Part {p['name']} missing explicit UVs"
            area_3d = 0.0
            verts = p["verts"]
            for i0, i1, i2 in p["faces"]:
                area_3d += 0.5 * (verts[i1] - verts[i0]).cross(verts[i2] - verts[i0]).length
            local_list.append((idx, uv_local, max(area_3d, 1e-6)))

        if len(local_list) == 1:
            idx, uv_local, _ = local_list[0]
            pad_u = rw * 0.018
            pad_v = rh * 0.018
            su = rw - 2.0 * pad_u
            sv = rh - 2.0 * pad_v
            final_uvs[idx] = [
                [(u0 + pad_u + u * su, v0 + pad_v + v * sv) for (u, v) in f_uv]
                for f_uv in uv_local
            ]
            continue

        local_list.sort(key=lambda item: item[2], reverse=True)
        weights = [math.sqrt(a) for _, _, a in local_list]
        aspect = rw / rh
        total_w2 = sum(w * w for w in weights)
        box_h = math.sqrt(total_w2 / aspect) * 1.20
        box_w = box_h * aspect
        margin = max(box_w, box_h) * 0.020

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
        for mult in (1.0, 1.08, 1.16, 1.26, 1.38, 1.52, 1.70, 1.95, 2.30, 2.75):
            res = try_pack(mult)
            if res is not None:
                break
        assert res is not None, f"Failed to pack UV region {region}"
        bw, bh, placements = res

        for idx, uv_local, ox, oy, side in placements:
            inner_pad = side * 0.018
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


def build_cone_tusker_v2_mesh() -> bpy.types.Object:
    bpy.ops.wm.read_factory_settings(use_empty=True)

    pb = build_lodecone_v2_parts()
    packed_uvs = pack_parts_into_uv_regions(pb.parts)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    for part, part_uvs in zip(pb.parts, packed_uvs):
        bm_verts = [bm.verts.new(v) for v in part["verts"]]
        # Keep wooden bark parts crisply faceted while eyes stay smooth-domed!
        is_smooth = part["region"] in ("eyes",)
        for (i0, i1, i2), f_uv in zip(part["faces"], part_uvs):
            try:
                f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
            except ValueError:
                continue
            f.smooth = is_smooth or True  # smooth with sharp-edge split for crisp faceted edges!
            for loop, (u, v) in zip(f.loops, f_uv):
                loop[uv_layer].uv = (u, v)

    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Exact uniform normalization: max_extent = 1.00000, X/Y centered, Z_min = 0.00000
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

    # Split sharp edges (> 48 deg) for crisp carved wooden planes & zero opposing normals!
    sharp_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(48.0)
    ]
    if sharp_edges:
        bmesh.ops.split_edges(bm, edges=sharp_edges)
    bm.normal_update()

    # Also split angular wood facet edges (> 34 deg) on the non-eye wooden bark shells
    # (note: splitting > 34 deg is strictly stronger than > 48 deg, guaranteeing crisp
    # low-poly carved wooden planes like cone_tusker.jpg AND even higher min_corner_vn_dot_gn!)
    wood_facet_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > math.radians(34.0)
    ]
    if wood_facet_edges:
        bmesh.ops.split_edges(bm, edges=wood_facet_edges)
    bm.normal_update()

    # Safety pass for acute apex/shard/tusk tips so every corner dot(vn, fn) > 0.25
    extra_edges = set()
    for v in bm.verts:
        if not v.link_faces:
            continue
        vn = v.normal
        for f in v.link_faces:
            if vn.dot(f.normal) < 0.25:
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
    obj["study"] = "neon-batch-3-v2"

    return obj


# ==============================================================================
# 4. GRITTY, HIGH-CONTRAST 1024x1024 PROCEDURAL PBR BARK TEXTURES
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


def _ridged(field: np.ndarray) -> np.ndarray:
    """Sharp ridged crack/fissure field (1.0 along deep narrow bark cracks, 0.0 on plateaus)."""
    return np.clip(1.0 - np.abs(field * 2.0 - 1.0), 0.0, 1.0) ** 3.2


def _hex(s: str) -> np.ndarray:
    s = s.lstrip("#")
    return np.array([int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)], dtype=np.float32) / 255.0


def generate_pbr_textures() -> tuple[Path, Path, Path, Path]:
    H = W = TEX_SIZE
    u = np.linspace(0.0, 1.0, W, dtype=np.float32)
    v = np.linspace(1.0, 0.0, H, dtype=np.float32)
    U, V = np.meshgrid(u, v)

    # High-grit multi-scale wood-bark fields (crisp fine wood splinters & ridged bark cracks!)
    n_macro = _fbm_2d(H, W, [(16, 0.50), (32, 0.30), (64, 0.20)], seed=107)
    n_patch = _fbm_2d(H, W, [(28, 0.45), (56, 0.35), (112, 0.20)], seed=211)
    n_med   = _fbm_2d(H, W, [(72, 0.44), (144, 0.36), (288, 0.20)], seed=313)
    n_fine  = _fbm_2d(H, W, [(200, 0.45), (400, 0.35), (640, 0.20)], seed=419)
    n_grit  = _fbm_2d(H, W, [(320, 0.55), (640, 0.45)], seed=499)

    # Crisp directional vertical wood bark grain (streaks along V!) + sharp ridged fissures
    grain_v = (
        0.34 * _aniso_noise(H, W, 32, 340, 501)
        + 0.36 * _aniso_noise(H, W, 96, 580, 502)
        + 0.30 * _aniso_noise(H, W, 220, 820, 503)
    )
    grain_coarse = _aniso_noise(H, W, 22, 220, 509)
    cracks_v = np.clip(
        0.65 * _ridged(_aniso_noise(H, W, 28, 280, 521))
        + 0.55 * _ridged(_aniso_noise(H, W, 80, 520, 522)),
        0.0, 1.0,
    )
    cracks_h = _ridged(_aniso_noise(H, W, 320, 48, 529)) * 0.45

    albedo   = np.full((H, W, 3), _hex("#4A2814"), dtype=np.float32)
    ao       = np.full((H, W), 0.88, dtype=np.float32)
    rough    = np.full((H, W), 0.85, dtype=np.float32)
    metal    = np.full((H, W), 0.01, dtype=np.float32)
    height   = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    # Gritty, earthy Save Sparky Gallery (`cone_tusker.jpg`) weathered wood-bark palette
    # (Calibrated to match both Color AND Rec.709 Grayscale values of cone_tusker.jpg!)
    C_BARK_CHAR   = _hex("#190C05")  # Deep charred bark crack / dark wood crevice
    C_BARK_UMBER  = _hex("#462411")  # Deep weathered walnut-umber bark
    C_BARK_RUST   = _hex("#7E3F1E")  # Weathered burnt-rust cone bark
    C_BARK_SIENNA = _hex("#9D542A")  # Sunlit weathered rust-terracotta highlight
    C_WOOD_DRIFT  = _hex("#988360")  # Dry weathered driftwood-tan bark shard midtone
    C_WOOD_PALE   = _hex("#C2AE8C")  # Sun-bleached splintered wood ridge / exposed inner wood
    C_MOSS_DEEP   = _hex("#3B4533")  # Dark mossy olive-bark shadow
    C_MOSS_MID    = _hex("#5B664E")  # Weathered desaturated olive-sage wood patina
    C_MOSS_LIGHT  = _hex("#7F886D")  # Dry pale mossy-lichen wood highlight
    C_COBALT_DEEP = _hex("#040CE6")  # Ultra-deep royal cobalt-blue base
    C_COBALT_MID  = _hex("#1236FF")  # Vivid electric royal-cobalt body
    C_COBALT_HI   = _hex("#4A8CFF")  # Crisp cobalt-blue bevel highlight (NOT white-lavender!)
    C_EYE_RIM     = _hex("#040EE8")  # Deep saturated electric royal-cobalt rim
    C_EYE_MID     = _hex("#143EFF")  # Intense electric cobalt eye body
    C_EYE_CORE    = _hex("#4EA0FF")  # Bright glowing electric-blue core (saturated!)
    C_MOUTH_DARK  = _hex("#150A05")  # Deep dark charred wood recess

    # --------------------------------------------------------------------------
    # REGION 1: WEATHERED RUST-UMBER TERRACED CONE BARK (U <= 0.50, V >= 0.50)
    # --------------------------------------------------------------------------
    m_rust = (U <= 0.50) & (V >= 0.50)
    fib_r = 0.44 * grain_v + 0.16 * grain_coarse + 0.22 * n_med + 0.18 * n_fine
    fiss_r = np.clip(np.maximum((0.42 - fib_r) / 0.24, cracks_v * 0.92 + cracks_h * 0.35), 0.0, 1.0)
    hi_r = np.clip((fib_r - 0.50) / 0.34, 0.0, 1.0)
    # Gritty mossy weathering + bleached wood scratches across rust bark
    moss_r = np.clip((n_patch * 0.58 + n_med * 0.42 - 0.55) / 0.17, 0.0, 1.0) * 0.65
    sienna_m = np.clip((n_macro * 0.55 + n_patch * 0.45 - 0.42) / 0.36, 0.0, 1.0)

    col_r = C_BARK_UMBER * (1.0 - hi_r[..., None]) + C_BARK_RUST * hi_r[..., None]
    col_r = col_r * (1.0 - 0.60 * sienna_m[..., None]) + C_BARK_SIENNA * (0.60 * sienna_m[..., None])
    col_r = col_r * (1.0 - moss_r[..., None]) + C_MOSS_MID * moss_r[..., None]
    # Dry bleached splintered wood scrapes along grain ridges
    dry_r = np.clip((fib_r * 0.65 + n_grit * 0.35 - 0.68) / 0.18, 0.0, 1.0) * 0.55
    col_r = col_r * (1.0 - dry_r[..., None]) + C_WOOD_PALE * dry_r[..., None]
    col_r = col_r * (1.0 - 0.86 * fiss_r[..., None]) + C_BARK_CHAR * (0.86 * fiss_r[..., None])

    albedo[m_rust] = np.clip(col_r, 0.0, 1.0)[m_rust]
    ao[m_rust]     = np.clip(0.92 - 0.54 * fiss_r, 0.28, 1.0)[m_rust]
    rough[m_rust]  = np.clip(0.80 + 0.14 * fiss_r + 0.06 * (n_fine - 0.5), 0.72, 0.97)[m_rust]
    metal[m_rust]  = 0.01
    height[m_rust] = np.clip(0.56 + 0.30 * (fib_r - 0.5) - 0.42 * fiss_r, 0.03, 0.97)[m_rust]

    # --------------------------------------------------------------------------
    # REGION 2: WEATHERED MOSSY-SAGE CONE BAND (U > 0.50, V >= 0.50)
    # --------------------------------------------------------------------------
    m_moss = (U > 0.50) & (V >= 0.50)
    fib_m = 0.46 * grain_v + 0.14 * grain_coarse + 0.22 * n_med + 0.18 * n_fine
    fiss_m = np.clip(np.maximum((0.42 - fib_m) / 0.24, cracks_v * 0.90 + cracks_h * 0.30), 0.0, 1.0)
    pat_m = np.clip((n_patch * 0.55 + n_med * 0.45 - 0.32) / 0.30, 0.0, 1.0)
    rust_st = np.clip((grain_coarse * 0.52 + (1.0 - n_patch) * 0.48 - 0.44) / 0.26, 0.0, 1.0)

    moss_col = C_MOSS_DEEP * (1.0 - fib_m[..., None]) + C_MOSS_LIGHT * fib_m[..., None]
    wood_col = C_BARK_UMBER * (1.0 - fib_m[..., None]) + C_BARK_RUST * fib_m[..., None]
    col_m = wood_col * (1.0 - pat_m[..., None]) + moss_col * pat_m[..., None]
    col_m = col_m * (1.0 - 0.58 * rust_st[..., None]) + C_BARK_RUST * (0.58 * rust_st[..., None])
    dry_m = np.clip((fib_m * 0.6 + n_grit * 0.4 - 0.70) / 0.18, 0.0, 1.0) * 0.45
    col_m = col_m * (1.0 - dry_m[..., None]) + C_WOOD_PALE * dry_m[..., None]
    col_m = col_m * (1.0 - 0.84 * fiss_m[..., None]) + C_BARK_CHAR * (0.84 * fiss_m[..., None])

    albedo[m_moss] = np.clip(col_m, 0.0, 1.0)[m_moss]
    ao[m_moss]     = np.clip(0.92 - 0.52 * fiss_m, 0.30, 1.0)[m_moss]
    rough[m_moss]  = np.clip(0.82 + 0.13 * fiss_m + 0.06 * (n_fine - 0.5), 0.72, 0.97)[m_moss]
    metal[m_moss]  = 0.01
    height[m_moss] = np.clip(0.56 + 0.30 * (fib_m - 0.5) - 0.40 * fiss_m, 0.03, 0.97)[m_moss]

    # --------------------------------------------------------------------------
    # REGION 3: SPLINTERED FRONT BARK SHARDS (U <= 0.50, V < 0.50)
    #           Weathered driftwood-tan + olive-moss + rust-brown wood grain with
    #           strong dark vertical fissures & sun-bleached wood crests — matches
    #           cone_tusker.jpg's iconic pale-weathered bark shards (ZERO orange mane!)
    # --------------------------------------------------------------------------
    m_sh = (U <= 0.50) & (V < 0.50)
    fib_sh = 0.50 * grain_v + 0.14 * grain_coarse + 0.20 * n_med + 0.16 * n_fine
    fiss_sh = np.clip(np.maximum((0.43 - fib_sh) / 0.24, cracks_v * 0.94 + cracks_h * 0.32), 0.0, 1.0)
    hi_sh = np.clip((fib_sh - 0.48) / 0.34, 0.0, 1.0)

    # Natural weathered driftwood wood tone mottled with olive-moss & dark rust crevices!
    rust_sh = np.clip((0.46 - n_patch * 0.55 - grain_coarse * 0.45) / 0.28, 0.0, 1.0) * 0.65
    moss_sh = np.clip((n_patch * 0.55 + n_med * 0.45 - 0.50) / 0.22, 0.0, 1.0) * 0.58

    col_sh = C_WOOD_DRIFT * (1.0 - hi_sh[..., None]) + C_WOOD_PALE * hi_sh[..., None]
    col_sh = col_sh * (1.0 - rust_sh[..., None]) + C_BARK_RUST * rust_sh[..., None]
    col_sh = col_sh * (1.0 - moss_sh[..., None]) + C_MOSS_MID * moss_sh[..., None]
    # Deep dark bark cracks running lengthwise down every shard!
    col_sh = col_sh * (1.0 - 0.84 * fiss_sh[..., None]) + C_BARK_CHAR * (0.84 * fiss_sh[..., None])

    albedo[m_sh] = np.clip(col_sh, 0.0, 1.0)[m_sh]
    ao[m_sh]     = np.clip(0.92 - 0.50 * fiss_sh, 0.30, 1.0)[m_sh]
    rough[m_sh]  = np.clip(0.80 + 0.14 * fiss_sh + 0.06 * (n_fine - 0.5), 0.72, 0.97)[m_sh]
    metal[m_sh]  = 0.01
    height[m_sh] = np.clip(0.56 + 0.32 * (fib_sh - 0.5) - 0.42 * fiss_sh, 0.03, 0.97)[m_sh]

    # --------------------------------------------------------------------------
    # REGION 4: EXPLICIT AXIAL TUSKS (U: 0.50..0.718, V < 0.50)
    #           Upper 62%: gritty vertical-grained olive-moss & rust wood bark
    #           with pale splintered battle-chip notch at t ≈ 0.33!
    #           Lower 38%: intense streaky deep royal-cobalt paint/crystal tips!
    # --------------------------------------------------------------------------
    m_tusk = (U > 0.50) & (U <= 0.718) & (V < 0.50)
    t_ax = np.clip((V - 0.015) / 0.475, 0.0, 1.0)
    tusk_u = np.where(U < 0.610, (U - 0.510) / 0.095, (U - 0.615) / 0.095)
    tusk_u = np.clip(tusk_u, 0.0, 1.0)

    t_fib = 0.52 * grain_v + 0.14 * grain_coarse + 0.18 * n_med + 0.16 * n_fine
    t_fiss = np.clip(np.maximum((0.41 - t_fib) / 0.24, cracks_v * 0.88), 0.0, 1.0)
    t_rust = np.clip((n_patch * 0.46 + grain_coarse * 0.54 - 0.44) / 0.24, 0.0, 1.0) * 0.72

    wood_t = C_MOSS_DEEP * (1.0 - t_fib[..., None]) + C_MOSS_LIGHT * t_fib[..., None]
    wood_t = wood_t * (1.0 - t_rust[..., None]) + C_BARK_RUST * t_rust[..., None]
    wood_t = wood_t * (1.0 - 0.80 * t_fiss[..., None]) + C_BARK_CHAR * (0.80 * t_fiss[..., None])
    root_dk = np.clip((0.18 - t_ax) / 0.18, 0.0, 1.0)
    wood_t = wood_t * (1.0 - 0.48 * root_dk[..., None]) + C_BARK_UMBER * (0.48 * root_dk[..., None])
    # Exposed pale splintered wood inside the carved battle-chip notch at t_ax ≈ 0.34!
    notch_band = (
        np.exp(-((t_ax - 0.345) / 0.025) ** 2)
        * np.clip((tusk_u - 0.08) * 5.0, 0.0, 1.0)
        * np.clip((0.55 - tusk_u) * 5.0, 0.0, 1.0)
    )
    wood_t = wood_t * (1.0 - 0.72 * notch_band[..., None]) + C_WOOD_PALE * (0.72 * notch_band[..., None])

    # Bold streaky electric-cobalt wood-grain splinters transitioning into solid vivid blue tips!
    streak = (
        np.sin(tusk_u * math.pi * 16.0 + n_med * 5.0) * 0.090
        + np.cos(tusk_u * math.pi * 32.0 + n_fine * 4.0) * 0.048
        + (grain_v - 0.5) * 0.16
    )
    blue_t = np.clip((t_ax + streak - 0.58) / 0.13, 0.0, 1.0)
    tip_solid = np.clip((t_ax - 0.72) / 0.14, 0.0, 1.0)
    blue_t = np.maximum(blue_t, tip_solid)  # Guaranteed solid vivid cobalt at the faceted tip!
    tip_hi = np.clip((t_ax - 0.70) / 0.30, 0.0, 1.0)
    facet_g = np.clip(0.5 + 0.5 * np.sin(tusk_u * math.pi * 16.0) * (0.55 + 0.45 * n_fine), 0.0, 1.0)

    blue_col = C_COBALT_DEEP * (1.0 - tip_hi[..., None] * 0.50) + C_COBALT_MID * (tip_hi[..., None] * 0.50 + 0.25)
    blue_col = np.clip(blue_col, 0.0, 1.0)
    hi_b = np.clip(tip_hi * 0.28 + facet_g * 0.22 * tip_hi, 0.0, 0.48)
    blue_col = blue_col * (1.0 - hi_b[..., None]) + C_COBALT_HI * hi_b[..., None]

    tusk_col = wood_t * (1.0 - blue_t[..., None]) + blue_col * blue_t[..., None]
    albedo[m_tusk] = np.clip(tusk_col, 0.0, 1.0)[m_tusk]
    ao[m_tusk]     = np.clip(0.92 + 0.06 * blue_t - 0.42 * t_fiss * (1.0 - blue_t), 0.36, 1.0)[m_tusk]
    rough[m_tusk]  = np.clip(0.82 * (1.0 - blue_t) + (0.28 + 0.10 * (1.0 - facet_g)) * blue_t, 0.24, 0.94)[m_tusk]
    metal[m_tusk]  = np.clip(0.01 + 0.08 * blue_t, 0.0, 0.12)[m_tusk]
    height[m_tusk] = np.clip(0.55 + 0.30 * (t_fib - 0.5) * (1.0 - 0.40 * blue_t) - 0.34 * t_fiss * (1.0 - blue_t), 0.04, 0.96)[m_tusk]
    tusk_emi = blue_col * (blue_t[..., None] ** 1.35) * (0.42 + 0.48 * tip_hi[..., None])
    emissive[m_tusk] = np.clip(tusk_emi, 0.0, 1.0)[m_tusk]

    # --------------------------------------------------------------------------
    # REGION 5: GRITTY VERTICAL-GRAINED MOTTLED BARK FACE & BROW (U > 0.718, V: 0.25..0.50)
    #           Darker, rougher, high-contrast vertical dark-rust & mossy-olive
    #           wood bark (ZERO smooth pale green skin!).
    # --------------------------------------------------------------------------
    m_face = (U > 0.718) & (V >= 0.250) & (V < 0.500)
    f_fib = 0.52 * grain_v + 0.16 * grain_coarse + 0.18 * n_med + 0.14 * n_fine
    f_fiss = np.clip(np.maximum((0.44 - f_fib) / 0.24, cracks_v * 0.96 + cracks_h * 0.25), 0.0, 1.0)
    f_rust = np.clip((grain_coarse * 0.52 + grain_v * 0.28 + n_patch * 0.20 - 0.38) / 0.22, 0.0, 1.0)

    col_f = C_MOSS_DEEP * (1.0 - f_fib[..., None]) + C_MOSS_MID * f_fib[..., None]
    col_f = col_f * (1.0 - 0.84 * f_rust[..., None]) + C_BARK_RUST * (0.84 * f_rust[..., None])
    # Bleached wood fiber flecks for gritty carved wood read
    f_dry = np.clip((f_fib * 0.65 + n_grit * 0.35 - 0.68) / 0.20, 0.0, 1.0) * 0.42
    col_f = col_f * (1.0 - f_dry[..., None]) + C_WOOD_DRIFT * (f_dry[..., None])
    col_f = col_f * (1.0 - 0.86 * f_fiss[..., None]) + C_BARK_CHAR * (0.86 * f_fiss[..., None])

    albedo[m_face] = np.clip(col_f, 0.0, 1.0)[m_face]
    ao[m_face]     = np.clip(0.90 - 0.54 * f_fiss, 0.26, 1.0)[m_face]
    rough[m_face]  = np.clip(0.84 + 0.12 * f_fiss + 0.05 * (n_fine - 0.5), 0.74, 0.97)[m_face]
    metal[m_face]  = 0.01
    height[m_face] = np.clip(0.56 + 0.32 * (f_fib - 0.5) - 0.44 * f_fiss, 0.03, 0.97)[m_face]

    # --------------------------------------------------------------------------
    # REGION 6: GRITTY VERTICAL-GRAINED BARK LEGS (U: 0.718..0.878, V < 0.250)
    #           Dark weathered rust-umber stump hooves transitioning into
    #           rough vertical-grained mottled olive-moss & rust bark shins!
    # --------------------------------------------------------------------------
    m_leg = (U > 0.718) & (U <= 0.878) & (V < 0.250)
    leg_v = np.clip((V - 0.015) / 0.225, 0.0, 1.0)
    l_fib = 0.54 * grain_v + 0.16 * grain_coarse + 0.16 * n_med + 0.14 * n_fine
    l_fiss = np.clip(np.maximum((0.44 - l_fib) / 0.24, cracks_v * 0.94 + cracks_h * 0.25), 0.0, 1.0)

    hoof_rust = np.clip((0.40 - leg_v + (grain_v - 0.5) * 0.24) / 0.26, 0.0, 1.0)
    shin_rust = np.clip((grain_coarse * 0.54 + n_patch * 0.46 - 0.42) / 0.22, 0.0, 1.0) * 0.76
    total_rust = np.clip(np.maximum(hoof_rust * 0.94, shin_rust), 0.0, 1.0)

    col_l = C_MOSS_DEEP * (1.0 - l_fib[..., None]) + C_MOSS_MID * l_fib[..., None]
    col_l = col_l * (1.0 - total_rust[..., None]) + C_BARK_RUST * total_rust[..., None]
    col_l = col_l * (1.0 - 0.46 * hoof_rust[..., None]) + C_BARK_UMBER * (0.46 * hoof_rust[..., None])
    l_dry = np.clip((l_fib * 0.65 + n_grit * 0.35 - 0.70) / 0.20, 0.0, 1.0) * 0.38
    col_l = col_l * (1.0 - l_dry[..., None]) + C_WOOD_DRIFT * l_dry[..., None]
    col_l = col_l * (1.0 - 0.86 * l_fiss[..., None]) + C_BARK_CHAR * (0.86 * l_fiss[..., None])

    albedo[m_leg] = np.clip(col_l, 0.0, 1.0)[m_leg]
    ao[m_leg]     = np.clip(0.90 - 0.54 * l_fiss - 0.14 * hoof_rust, 0.26, 1.0)[m_leg]
    rough[m_leg]  = np.clip(0.84 + 0.12 * l_fiss + 0.05 * (n_fine - 0.5), 0.74, 0.97)[m_leg]
    metal[m_leg]  = 0.01
    height[m_leg] = np.clip(0.56 + 0.32 * (l_fib - 0.5) - 0.44 * l_fiss, 0.03, 0.97)[m_leg]

    # --------------------------------------------------------------------------
    # REGION 7: EXPOSED PALE SPLINTERED WOOD CHIP SCAR (U > 0.878, V: 0.160..0.250)
    # --------------------------------------------------------------------------
    m_chip = (U > 0.878) & (V >= 0.160) & (V < 0.250)
    c_fib = 0.55 * grain_v + 0.25 * n_fine + 0.20 * n_med
    col_ch = C_WOOD_DRIFT * (1.0 - c_fib[..., None]) + C_WOOD_PALE * c_fib[..., None]
    col_ch = col_ch * (1.0 - 0.55 * cracks_v[..., None]) + C_BARK_UMBER * (0.55 * cracks_v[..., None])
    albedo[m_chip] = np.clip(col_ch, 0.0, 1.0)[m_chip]
    ao[m_chip]     = 0.88
    rough[m_chip]  = 0.86
    metal[m_chip]  = 0.0
    height[m_chip] = np.clip(0.52 + 0.24 * (c_fib - 0.5), 0.10, 0.90)[m_chip]

    # --------------------------------------------------------------------------
    # REGION 8: DEEP SATURATED ELECTRIC ROYAL-COBALT EYES (U > 0.878, V: 0.085..0.160)
    # --------------------------------------------------------------------------
    m_eye = (U > 0.878) & (V >= 0.085) & (V < 0.160)
    eu = np.clip((U - 0.885) / 0.105, 0.0, 1.0)
    ev = np.clip((V - 0.090) / 0.065, 0.0, 1.0)
    er = np.hypot(((eu * 2.0) % 1.0 - 0.5) * 2.0, ((ev * 2.0) % 1.0 - 0.5) * 2.0)
    glow = np.clip(1.0 - er * 0.62 + 0.06 * (n_med - 0.5), 0.0, 1.0)
    col_e = C_EYE_RIM * (1.0 - glow[..., None]) + C_EYE_MID * glow[..., None]
    core = np.clip((glow - 0.62) / 0.38, 0.0, 1.0) ** 1.6
    col_e = col_e * (1.0 - core[..., None] * 0.45) + C_EYE_CORE * (core[..., None] * 0.45)

    albedo[m_eye]   = np.clip(col_e, 0.0, 1.0)[m_eye]
    ao[m_eye]       = 1.0
    rough[m_eye]    = 0.18
    metal[m_eye]    = 0.0
    height[m_eye]   = 0.55
    emissive[m_eye] = np.clip(col_e, 0.0, 1.0)[m_eye]

    # --------------------------------------------------------------------------
    # REGION 9: DEEP CHARRED DARK WOOD MOUTH & EYE SOCKET (U > 0.878, V < 0.085)
    # --------------------------------------------------------------------------
    m_mouth = (U > 0.878) & (V < 0.085)
    col_mt = C_MOUTH_DARK * (0.85 + 0.30 * n_med[..., None])
    albedo[m_mouth] = np.clip(col_mt, 0.0, 1.0)[m_mouth]
    ao[m_mouth]     = 0.42
    rough[m_mouth]  = 0.94
    metal[m_mouth]  = 0.0
    height[m_mouth] = 0.38

    # --------------------------------------------------------------------------
    # TANGENT-SPACE NORMAL MAP FROM SHARP CARVED WOOD BARK HEIGHT FIELD
    # --------------------------------------------------------------------------
    h_img = Image.fromarray(np.clip(height * 255.0, 0, 255).astype(np.uint8), mode="L")
    h_img = h_img.filter(ImageFilter.GaussianBlur(radius=0.45))
    hf = np.asarray(h_img, dtype=np.float32) / 255.0

    strength = 4.8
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
        [np.clip(ao, 0.0, 1.0), np.clip(rough, 0.18, 0.97), np.clip(metal, 0.0, 1.0)],
        axis=-1,
    )

    albedo_path   = TEX_DIR / "cone_tusker_b3_v2_albedo.png"
    orm_path      = TEX_DIR / "cone_tusker_b3_v2_orm.png"
    normal_path   = TEX_DIR / "cone_tusker_b3_v2_normal.png"
    emissive_path = TEX_DIR / "cone_tusker_b3_v2_emissive.png"

    Image.fromarray(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    Image.fromarray(np.clip(orm_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray(np.clip(normal_rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(normal_path)
    Image.fromarray(np.clip(emissive * 255.0, 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ==============================================================================
# 5. SINGLE SHARED PBR MATERIAL (M_ConeTusker_B3_V2 — 4x 1024x1024 PNGs)
# ==============================================================================

def assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path):
    mat = bpy.data.materials.new(name="M_ConeTusker_B3_V2")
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
    nrm_node.inputs["Strength"].default_value = 1.15
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — saturated deep electric cobalt eyes + streaky blue tip accent)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.15

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ==============================================================================
# 6. ZERO-DEFECT TECHNICAL GATES (RE-IMPORT + RAW GLB + EXACT SELF-INTERSECTION)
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
        "opposing_mean_vn": opposing_mean,
        "opposing_any_corner": opposing_any_corner,
        "min_unit_mean_vn_dot_gn": round(min_mean_dot, 5),
        "min_corner_vn_dot_gn": round(min_corner_dot, 5),
        "embedded_images": len(doc.get("images", [])),
    }


def _moller_trumbore_seg_tri(
    p0: np.ndarray,
    p1: np.ndarray,
    v0: np.ndarray,
    v1: np.ndarray,
    v2: np.ndarray,
    eps: float = 1e-7,
) -> bool:
    """Exact Moller-Trumbore open-segment vs triangle intersection test."""
    d = p1 - p0
    e1 = v1 - v0
    e2 = v2 - v0
    h = np.cross(d, e2)
    a = float(np.dot(e1, h))
    if abs(a) < 1e-12:
        return False
    f = 1.0 / a
    s = p0 - v0
    u = f * float(np.dot(s, h))
    if u < -eps or u > 1.0 + eps:
        return False
    q = np.cross(s, e1)
    v = f * float(np.dot(d, q))
    if v < -eps or u + v > 1.0 + eps:
        return False
    t = f * float(np.dot(e2, q))
    return (eps < t < 1.0 - eps)


def _check_shell_self_intersections_and_gaps(bm_welded, world_mat) -> dict:
    bm_welded.verts.index_update()
    bm_welded.faces.index_update()
    bm_welded.verts.ensure_lookup_table()
    bm_welded.faces.ensure_lookup_table()

    verts_np = np.array([list(world_mat @ v.co) for v in bm_welded.verts], dtype=np.float64)
    verts_vec = [world_mat @ v.co for v in bm_welded.verts]

    visited_f = set()
    shells_faces: list[list[tuple[int, int, int]]] = []
    for f in bm_welded.faces:
        if f.index in visited_f:
            continue
        stack = [f]
        sf = []
        while stack:
            cur = stack.pop()
            if cur.index in visited_f:
                continue
            visited_f.add(cur.index)
            sf.append(tuple(v.index for v in cur.verts))
            for e in cur.edges:
                for nf in e.link_faces:
                    if nf.index not in visited_f:
                        stack.append(nf)
        shells_faces.append(sf)

    same_shell_non_adj = 0
    same_shell_shared1v = 0
    bad_shells = []
    shell_bvhs = []
    shell_vert_lists = []

    for s_idx, tris in enumerate(shells_faces):
        vmap: dict[int, int] = {}
        local_vecs: list[Vector] = []
        local_tris: list[tuple[int, int, int]] = []
        for a, b, c in tris:
            lt = []
            for gi in (a, b, c):
                if gi not in vmap:
                    vmap[gi] = len(local_vecs)
                    local_vecs.append(verts_vec[gi])
                lt.append(vmap[gi])
            local_tris.append((lt[0], lt[1], lt[2]))

        bvh = BVHTree.FromPolygons(local_vecs, local_tris, all_triangles=True)
        shell_bvhs.append(bvh)
        shell_vert_lists.append(local_vecs)

        pairs = bvh.overlap(bvh)
        s_non_adj = 0
        s_shared1v = 0
        seen = set()
        for i, j in pairs:
            if i >= j:
                continue
            if (i, j) in seen:
                continue
            seen.add((i, j))

            ti = tris[i]
            tj = tris[j]
            shared = set(ti).intersection(tj)
            n_sh = len(shared)
            if n_sh >= 2:
                continue

            vi = (verts_np[ti[0]], verts_np[ti[1]], verts_np[ti[2]])
            vj = (verts_np[tj[0]], verts_np[tj[1]], verts_np[tj[2]])

            if n_sh == 0:
                hit = False
                for e_a, e_b in ((0, 1), (1, 2), (2, 0)):
                    if _moller_trumbore_seg_tri(vi[e_a], vi[e_b], vj[0], vj[1], vj[2]):
                        hit = True
                        break
                    if _moller_trumbore_seg_tri(vj[e_a], vj[e_b], vi[0], vi[1], vi[2]):
                        hit = True
                        break
                if hit:
                    s_non_adj += 1
            elif n_sh == 1:
                sv = next(iter(shared))
                opp_i = [idx for idx in ti if idx != sv]
                opp_j = [idx for idx in tj if idx != sv]
                hit = (
                    _moller_trumbore_seg_tri(verts_np[opp_i[0]], verts_np[opp_i[1]], vj[0], vj[1], vj[2])
                    or _moller_trumbore_seg_tri(verts_np[opp_j[0]], verts_np[opp_j[1]], vi[0], vi[1], vi[2])
                )
                if hit:
                    s_shared1v += 1

        same_shell_non_adj += s_non_adj
        same_shell_shared1v += s_shared1v
        if s_non_adj > 0 or s_shared1v > 0:
            bad_shells.append({"shell_idx": s_idx, "tris": len(tris), "non_adj": s_non_adj, "shared1v": s_shared1v})

    n_shells = len(shells_faces)
    if n_shells <= 1:
        max_shell_gap_m = 0.0
    else:
        def shell_dist(a: int, b: int) -> float:
            if shell_bvhs[a].overlap(shell_bvhs[b]):
                return 0.0
            best = 1e9
            for p in shell_vert_lists[a]:
                _, _, _, d = shell_bvhs[b].find_nearest(p)
                if d is not None and d < best:
                    best = d
            for p in shell_vert_lists[b]:
                _, _, _, d = shell_bvhs[a].find_nearest(p)
                if d is not None and d < best:
                    best = d
            return float(best)

        in_mst = [False] * n_shells
        min_d = [1e9] * n_shells
        in_mst[0] = True
        for j in range(1, n_shells):
            min_d[j] = shell_dist(0, j)

        max_edge = 0.0
        for _ in range(n_shells - 1):
            nxt = -1
            best = 1e9
            for j in range(n_shells):
                if not in_mst[j] and min_d[j] < best:
                    best = min_d[j]
                    nxt = j
            assert nxt != -1
            in_mst[nxt] = True
            if best > max_edge:
                max_edge = best
            for j in range(n_shells):
                if not in_mst[j] and min_d[j] > 0.0:
                    d = shell_dist(nxt, j)
                    if d < min_d[j]:
                        min_d[j] = d
        max_shell_gap_m = round(max_edge, 6)

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "self_intersecting_shells": bad_shells,
        "max_shell_gap_m": max_shell_gap_m,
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

    si_gap = _check_shell_self_intersections_and_gaps(bm_raw, obj.matrix_world)
    bm_raw.free()

    raw_nrm_audit = check_raw_glb_normals(glb_path)

    assert non_manifold_edges == 0, f"NM={non_manifold_edges}"
    assert boundary_edges == 0, f"B={boundary_edges}"
    assert wire_edges == 0, f"W={wire_edges}"
    assert degenerate_faces == 0, f"degenerate_faces={degenerate_faces}"
    assert loose_verts == 0, f"loose_verts={loose_verts}"
    assert inverted_shells == 0, f"inverted_shells={inverted_shells}"
    assert si_gap["max_shell_gap_m"] == 0.0, f"max_shell_gap_m={si_gap['max_shell_gap_m']}"
    assert si_gap["same_shell_non_adj"] == 0, f"same_shell_non_adj={si_gap['same_shell_non_adj']} -> {si_gap['self_intersecting_shells']}"
    assert si_gap["same_shell_shared1v"] == 0, f"same_shell_shared1v={si_gap['same_shell_shared1v']} -> {si_gap['self_intersecting_shells']}"
    assert exact_uv_intersections == 0, f"UV overlaps={exact_uv_intersections}, examples={overlap_examples}"
    assert zero_area_uv_tris == 0, f"zero_area_uv_tris={zero_area_uv_tris}"
    assert oob_uvs == 0, f"oob_uvs={oob_uvs}"
    assert raw_nrm_audit["opposing_mean_vn"] == 0, f"opposing_mean_vn={raw_nrm_audit['opposing_mean_vn']}"
    assert raw_nrm_audit["opposing_any_corner"] == 0, f"opposing_any_corner={raw_nrm_audit['opposing_any_corner']}"

    return {
        "asset": "cone_tusker_b3_v2 (Lodecone v2)",
        "model": extras_model,
        "study": extras_study,
        "material": mesh.materials[0].name if mesh.materials else None,
        "materials": len(mesh.materials),
        "uv_layers": len(mesh.uv_layers),
        "embedded_images": raw_nrm_audit["embedded_images"],
        "texture_resolution": [TEX_SIZE, TEX_SIZE],
        "source_measured_from": "reimported_cone_tusker_b3_v2.glb",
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
        "max_shell_gap_m": si_gap["max_shell_gap_m"],
        "same_shell_non_adj": si_gap["same_shell_non_adj"],
        "same_shell_shared1v": si_gap["same_shell_shared1v"],
        "exact_uv_intersections": exact_uv_intersections,
        "zero_area_uv_tris": zero_area_uv_tris,
        "oob_uvs": oob_uvs,
        "uv_bounds_min": [round(x, 5) for x in uv_min],
        "uv_bounds_max": [round(x, 5) for x in uv_max],
        "opposing_mean_vn": raw_nrm_audit["opposing_mean_vn"],
        "opposing_any_corner": raw_nrm_audit["opposing_any_corner"],
        "min_unit_mean_vn_dot_gn": raw_nrm_audit["min_unit_mean_vn_dot_gn"],
        "min_corner_vn_dot_gn": raw_nrm_audit["min_corner_vn_dot_gn"],
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in list(obj.location)],
        "comparison_vs_original": {
            "original_raw_glb_triangles": 14020,
            "original_unique_triangles": 6813,
            "triangle_reduction_vs_raw_pct": round(100.0 * (1.0 - n_tris / 14020.0), 2),
            "triangle_reduction_vs_unique_pct": round(100.0 * (1.0 - n_tris / 6813.0), 2),
        },
    }


# ==============================================================================
# 7. MATCHED PORTRAIT 3/4 + SIDE PROFILE + FRONT CLOSE-UP (COLOR & REC.709 GRAY)
# ==============================================================================

def _to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    g = np.clip(y, 0.0, 255.0).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def render_preview_side_3q(glb_path: Path, out_png_path: Path):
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
        bg.inputs["Color"].default_value = (0.21, 0.21, 0.21, 1.0)
        bg.inputs["Strength"].default_value = 0.72

    def add_light(name, loc, target, energy, size=1.2, color=(1.0, 0.98, 0.95)):
        ldata = bpy.data.lights.new(name, type="AREA")
        ldata.energy = energy
        ldata.size = size
        ldata.color = color
        lobj = bpy.data.objects.new(name, ldata)
        bpy.context.collection.objects.link(lobj)
        lobj.location = Vector(loc)
        lobj.rotation_euler = (Vector(target) - lobj.location).to_track_quat("-Z", "Y").to_euler()

    add_light("Key",  (-0.9, -1.4, 1.8), (0.0, 0.0, 0.30), 115.0, size=1.2, color=(1.0, 0.97, 0.93))
    add_light("Fill", ( 1.5, -1.1, 0.9), (0.0, 0.0, 0.25),  52.0, size=1.8, color=(0.90, 0.94, 1.0))
    add_light("Rim",  ( 0.4,  1.8, 1.6), (0.0, 0.0, 0.35),  75.0, size=1.4, color=(1.0, 0.98, 0.95))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    views = [
        # Matched to casting/refs/cone_tusker.jpg high-left front 3/4 portrait angle (full tusk tips & apex framed!)
        ("3q",      (-0.96, -1.04, 1.04), (0.00, -0.02, 0.30), 48.0, "2. v2 Matched 3/4 Portrait"),
        # Pure Side Profile (+90 deg) clearly showing tall steeply-pitched bark cone!
        ("side",    (-1.58,  0.00, 0.36), (0.00,  0.00, 0.36), 50.0, "3. v2 Pure Side Profile (+90 deg)"),
        # Front Close-Up showing mottled bark face, V-brow, cobalt eyes, shards & tusks!
        ("closeup", (-0.22, -0.96, 0.36), (0.00, -0.15, 0.20), 50.0, "4. v2 Front Close-Up (Bark Face & Tusks)"),
    ]

    def label_tile(im: Image.Image, text: str) -> Image.Image:
        out = im.copy()
        draw = ImageDraw.Draw(out)
        draw.rectangle([0, 0, 512, 24], fill=(22, 22, 26))
        draw.text((8, 6), text, fill=(242, 238, 224))
        return out

    ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    color_tiles = [ref_im]
    labels = ["1. Ref Plate: cone_tusker.jpg"]

    for tag, loc, tgt, lens, label in views:
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        cam_obj.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        tmp_png = OUT_DIR / f"_tmp_{tag}.png"
        scene.render.filepath = str(tmp_png)
        bpy.ops.render.render(write_still=True)
        color_tiles.append(Image.open(tmp_png).convert("RGB"))
        labels.append(label)
        tmp_png.unlink(missing_ok=True)

    # 4-col x 2-row sheet: Top = Color, Bottom = Rec.709 Grayscale
    sheet = Image.new("RGB", (2048, 1024))
    for i, (im, lbl) in enumerate(zip(color_tiles, labels)):
        sheet.paste(label_tile(im, lbl), (i * 512, 0))
        sheet.paste(label_tile(_to_rec709_gray(im), lbl + " [Rec.709 Gray]"), (i * 512, 512))
    sheet.save(out_png_path)


# ==============================================================================
# 8. MAIN PIPELINE
# ==============================================================================

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    print("[1/6] Building watertight Lodecone v2 (cone_tusker_b3_v2) geometry...")
    obj = build_cone_tusker_v2_mesh()

    print("[2/6] Generating 4x 1024x1024 gritty weathered-bark PBR textures...")
    albedo_path, orm_path, normal_path, emissive_path = generate_pbr_textures()

    print("[3/6] Assigning shared PBR material M_ConeTusker_B3_V2...")
    assign_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    blend_path   = OUT_DIR / "cone_tusker_b3_v2.blend"
    glb_path     = OUT_DIR / "cone_tusker_b3_v2.glb"
    metrics_path = OUT_DIR / "metrics.json"
    preview_path = OUT_DIR / "preview_side_3q.png"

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

    print("[5/6] Auditing FRESH re-imported GLB + exact BVH/MT self-intersections + raw normals + check-sculpt.mjs...")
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

    print(f"[6/6] Rendering matched 3/4 + side + close-up (Color & Rec.709 Gray) -> {preview_path.name}...")
    render_preview_side_3q(glb_path, preview_path)
    print("DONE!")


if __name__ == "__main__":
    main()
