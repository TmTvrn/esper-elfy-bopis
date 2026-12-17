#!/usr/bin/env python3
"""
Neon Batch 5 Production Study — Lux Tripwire (`orbit_raver`, Gallery 72)

Builds a faithful, watertight, zero-defect low-poly OPAQUE PBR replacement GLB under:
  art-source/shelf-atlas/display-lab/studies/neon/batch-5/orbit-raver/

Key Artistic & Technical Guarantees:
  - Faithful to casting/refs/orbit_raver.jpg and /tmp/orbit_raver_original.blend proportions:
    * Dynamic crouching alien raver pose suspended in front of her neon-pink double laser triangle
    * Bright glossy neon-yellow oversized puffer crop jacket with glowing yellow seam piping,
      popped collar, black ribbed waistband & cuffs, and dark hex-mesh halter undershirt
    * Deep cosmic-purple alien skin with glowing cyan freckles, huge dark eyes with vivid glowing
      cyan ring irises, cheeky white-toothed grin with protruding bright cyan-blue tongue, sleek
      flared A-line dark-violet-to-hot-pink fiber-optic bob hair, and twin curving glowing antennae
    * Right hand raised high doing the finger-snap pose; left hand reaching down to grip/rest on
      the bottom-right orbiting drone orb
    * Dark tech leggings patterned with glowing cyan PCB circuit-board traces, and chunky white
      futuristic platform sneakers with glowing yellow LED soles
    * 3 faceted white-and-charcoal sci-fi drone orbs with glowing yellow circular lens bezels and
      cyan accent vents linked by the outer hot-pink laser triangle (Assembly 0, grounded on
      bottom-left orb at Z = 0.0), plus the concentric floating inner hot-pink laser triangle
      (Assembly 1 — preserved designed separation, expected_assemblies = 2)
  - Exact engine root node name: gltf["nodes"][0]["name"] == "orbit_raver"
  - Node extras: model="orbit_raver", study="neon-batch-5", expected_assemblies=2
  - Single OPAQUE PBR material M_OrbitRaver_B5 with 4x1K PNG textures (albedo, orm, normal, emissive)
  - Passes all 12 checks of neon_preflight.py with 0 defects.
"""

from __future__ import annotations

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/orbit_raver.jpg"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
ORIG_BLEND = Path("/tmp/orbit_raver_original.blend")

MODEL_ID = "orbit_raver"
ASSET_NAME = "orbit_raver_b5"
STUDY_ID = "neon-batch-5"
MATERIAL_NAME = "M_OrbitRaver_B5"
EXPECTED_ASSEMBLIES = 2

GLB_PATH = OUT_DIR / f"{ASSET_NAME}.glb"
BLEND_PATH = OUT_DIR / f"{ASSET_NAME}.blend"
METRICS_PATH = OUT_DIR / "metrics.json"
PREFLIGHT_PATH = OUT_DIR / "preflight.json"
PROOF_PATH = OUT_DIR / "proof_sheet.png"

TEX_SIZE = 1024
PYTHON_EXE = sys.executable

# ---------------------------------------------------------------------------
# Strictly Disjoint UV Atlas Layout (all tiles within [0.015, 0.985]^2)
# Every shell receives a unique, non-overlapping rectangle with >= 8px gutter.
# ---------------------------------------------------------------------------
UV_REGIONS: dict[str, tuple[float, float, float, float]] = {
    # Row 1 (v in [0.715, 0.985]) — Hero Face, Sleek A-Line Fiber-Optic Bob Hair, Eyes, Antennae
    "head":           (0.015, 0.715, 0.305, 0.985),
    "hair_crown":     (0.320, 0.715, 0.625, 0.985),
    "hair_bangs":     (0.640, 0.855, 0.805, 0.985),
    "eye_R":          (0.640, 0.715, 0.720, 0.840),
    "eye_L":          (0.732, 0.715, 0.812, 0.840),
    "tongue":         (0.828, 0.895, 0.902, 0.985),
    "ant_R":          (0.828, 0.805, 0.985, 0.882),
    "ant_L":          (0.828, 0.715, 0.985, 0.792),
    "neck":           (0.916, 0.895, 0.985, 0.985),

    # Row 2 (v in [0.445, 0.700]) — Iconic Yellow Puffer Jacket & Torso
    "jacket_back":    (0.015, 0.445, 0.235, 0.700),
    "jacket_lapel_R": (0.250, 0.578, 0.395, 0.700),
    "jacket_lapel_L": (0.250, 0.445, 0.395, 0.565),
    "jacket_collar":  (0.410, 0.578, 0.575, 0.700),
    "jacket_hem":     (0.410, 0.445, 0.575, 0.565),
    "sleeve_R_up":    (0.590, 0.578, 0.780, 0.700),
    "sleeve_R_lo":    (0.590, 0.445, 0.780, 0.565),
    "sleeve_L":       (0.795, 0.445, 0.985, 0.700),

    # Row 3 (v in [0.220, 0.430]) — Torso Mesh, Leggings, Sneakers
    "torso":          (0.015, 0.220, 0.175, 0.430),
    "pelvis_shorts":  (0.190, 0.220, 0.335, 0.430),
    "thigh_R":        (0.350, 0.330, 0.495, 0.430),
    "thigh_L":        (0.350, 0.220, 0.495, 0.318),
    "calf_R":         (0.510, 0.330, 0.640, 0.430),
    "calf_L":         (0.510, 0.220, 0.640, 0.318),
    "shoe_R":         (0.655, 0.330, 0.815, 0.430),
    "shoe_L":         (0.655, 0.220, 0.815, 0.318),
    "sole_R":         (0.830, 0.330, 0.985, 0.430),
    "sole_L":         (0.830, 0.220, 0.985, 0.318),

    # Row 4 (v in [0.015, 0.205]) — 3 Drone Orbs, Lenses, Laser Triangles, Cuffs, Hands
    "orb_TL":         (0.015, 0.015, 0.155, 0.205),
    "orb_BL":         (0.168, 0.015, 0.308, 0.205),
    "orb_BR":         (0.321, 0.015, 0.461, 0.205),
    "lens_TL":        (0.474, 0.145, 0.542, 0.205),
    "lens_BL":        (0.474, 0.080, 0.542, 0.136),
    "lens_BR":        (0.474, 0.015, 0.542, 0.071),
    "outer_tri_0":    (0.555, 0.174, 0.660, 0.205),
    "outer_tri_1":    (0.555, 0.136, 0.660, 0.165),
    "outer_tri_2":    (0.555, 0.098, 0.660, 0.127),
    "inner_tri_0":    (0.555, 0.068, 0.660, 0.090),
    "inner_tri_1":    (0.555, 0.041, 0.660, 0.061),
    "inner_tri_2":    (0.555, 0.015, 0.660, 0.034),
    "cuff_R":         (0.673, 0.145, 0.750, 0.205),
    "cuff_L":         (0.673, 0.080, 0.750, 0.136),
    "wrist_R":        (0.673, 0.015, 0.710, 0.071),
    "wrist_L":        (0.718, 0.015, 0.755, 0.071),
    "hand_R_palm":    (0.765, 0.118, 0.838, 0.205),
    "hand_L_palm":    (0.765, 0.015, 0.838, 0.105),
    "finger_R_0":     (0.850, 0.174, 0.912, 0.205),
    "finger_R_1":     (0.850, 0.136, 0.912, 0.165),
    "finger_R_2":     (0.850, 0.098, 0.912, 0.127),
    "finger_L_0":     (0.922, 0.174, 0.985, 0.205),
    "finger_L_1":     (0.922, 0.136, 0.985, 0.165),
    "finger_L_2":     (0.922, 0.098, 0.985, 0.127),
    "finger_L_3":     (0.850, 0.015, 0.985, 0.085),
}


def verify_uv_regions_disjoint():
    keys = list(UV_REGIONS.keys())
    for k, (u0, v0, u1, v1) in UV_REGIONS.items():
        assert 0.01 <= u0 < u1 <= 0.99 and 0.01 <= v0 < v1 <= 0.99, f"OOB UV region {k}"
    for i in range(len(keys)):
        a = UV_REGIONS[keys[i]]
        for j in range(i + 1, len(keys)):
            b = UV_REGIONS[keys[j]]
            overlap_u = min(a[2], b[2]) - max(a[0], b[0])
            overlap_v = min(a[3], b[3]) - max(a[1], b[1])
            assert not (overlap_u > -0.004 and overlap_v > -0.004), (
                f"UV regions {keys[i]} and {keys[j]} overlap or lack gutter!"
            )


# ---------------------------------------------------------------------------
# Watertight Closed-Shell Geometry Primitives (Zero Self-Intersection, Zero UV Overlap)
# ---------------------------------------------------------------------------
def _make_rot_basis(forward: Vector, up_hint: Vector = Vector((0, 0, 1))) -> tuple[Vector, Vector, Vector]:
    z = forward.normalized()
    if abs(z.dot(up_hint)) > 0.96:
        up_hint = Vector((1, 0, 0))
    x = up_hint.cross(z).normalized()
    y = z.cross(x).normalized()
    return x, y, z


def add_uv_grid_shell(
    bm: bmesh.types.BMesh,
    uv_layer,
    region_name: str,
    south_pole: Vector,
    rings: list[list[Vector]],
    north_pole: Vector,
    flip_v: bool = False,
) -> list[bmesh.types.BMFace]:
    """
    Creates a strictly watertight, positively oriented closed manifold shell from:
      south_pole -> rings[0] -> ... -> rings[M-1] -> north_pole
    Assigns strictly non-overlapping analytic UVs inside UV_REGIONS[region_name].
    Guaranteed: NM=0, B=0, W=0, positive volume, 0 UV overlaps, 0 zero-area UV tris.
    """
    u0, v0, u1, v1 = UV_REGIONS[region_name]
    n_r = len(rings)
    n_u = len(rings[0])
    assert n_r >= 2 and n_u >= 3

    # Build triangle index list in local vertex indexing first to check signed volume
    # Local indices: 0 = south_pole, 1..n_r*n_u = ring verts, 1+n_r*n_u = north_pole
    pts: list[Vector] = [Vector(south_pole)]
    for r in rings:
        assert len(r) == n_u
        pts.extend(Vector(p) for p in r)
    pts.append(Vector(north_pole))
    idx_s = 0
    idx_n = len(pts) - 1

    def ridx(j: int, i: int) -> int:
        return 1 + j * n_u + (i % n_u)

    tris: list[tuple[int, int, int, tuple[float, float], tuple[float, float], tuple[float, float]]] = []
    du = (u1 - u0) / n_u
    dv = (v1 - v0) / (n_r + 1)

    def v_of(step: int) -> float:
        t = step / (n_r + 1)
        return (v1 - t * (v1 - v0)) if flip_v else (v0 + t * (v1 - v0))

    # South pole fan: (south, ring[0][i+1], ring[0][i])
    vs_pole = v_of(0)
    v_r0 = v_of(1)
    for i in range(n_u):
        ua = u0 + i * du
        ub = u0 + (i + 1) * du
        um = 0.5 * (ua + ub)
        tris.append((idx_s, ridx(0, i + 1), ridx(0, i), (um, vs_pole), (ub, v_r0), (ua, v_r0)))

    # Body quad strips split into 2 tris
    for j in range(n_r - 1):
        va = v_of(j + 1)
        vb = v_of(j + 2)
        for i in range(n_u):
            ua = u0 + i * du
            ub = u0 + (i + 1) * du
            a = ridx(j, i)
            b = ridx(j, i + 1)
            c = ridx(j + 1, i + 1)
            d = ridx(j + 1, i)
            tris.append((a, b, c, (ua, va), (ub, va), (ub, vb)))
            tris.append((a, c, d, (ua, va), (ub, vb), (ua, vb)))

    # North pole fan: (north, ring[-1][i], ring[-1][i+1])
    vn_pole = v_of(n_r + 1)
    v_rn = v_of(n_r)
    for i in range(n_u):
        ua = u0 + i * du
        ub = u0 + (i + 1) * du
        um = 0.5 * (ua + ub)
        tris.append((idx_n, ridx(n_r - 1, i), ridx(n_r - 1, i + 1), (um, vn_pole), (ua, v_rn), (ub, v_rn)))

    # Signed volume check
    vol = 0.0
    for a, b, c, _, _, _ in tris:
        vol += pts[a].dot(pts[b].cross(pts[c])) / 6.0
    flip_wind = vol < 0.0

    bverts = [bm.verts.new(p) for p in pts]
    faces = []
    for a, b, c, uva, uvb, uvc in tris:
        if flip_wind:
            f = bm.faces.new((bverts[a], bverts[c], bverts[b]))
            uvs = (uva, uvc, uvb)
        else:
            f = bm.faces.new((bverts[a], bverts[b], bverts[c]))
            uvs = (uva, uvb, uvc)
        f.smooth = True
        for loop, uv in zip(f.loops, uvs):
            loop[uv_layer].uv = uv
        faces.append(f)
    return faces


def add_sculpted_blob(
    bm: bmesh.types.BMesh,
    uv_layer,
    region_name: str,
    center: Vector,
    rx: float,
    ry: float,
    rz: float,
    n_u: int = 12,
    n_v: int = 7,
    rot_euler: tuple[float, float, float] = (0.0, 0.0, 0.0),
    deform_fn=None,
    theta_offset: float = -math.pi * 0.5,
) -> list[bmesh.types.BMFace]:
    """
    Star-shaped sculpted ellipsoid/superellipsoid in local coordinates.
    theta=0 corresponds to -Y (front) when theta_offset=-pi/2 so u=0.5 faces straight front (-Y)!
    Actually: let's set theta(i) = pi/2 + 2*pi*(i/n_u) so:
      u=0.0 -> +Y (back seam!), u=0.25 -> -X (viewer left), u=0.5 -> -Y (front face center!), u=0.75 -> +X (viewer right)
    That puts the UV seam cleanly on the BACK (+Y) and centers the FACE at u=0.5!
    """
    mat = Matrix.Translation(center) @ Euler(rot_euler, "XYZ").to_matrix().to_4x4()

    def eval_pt(theta: float, phi: float) -> Vector:
        # phi in [-pi/2, +pi/2]
        cp = math.cos(phi)
        sp = math.sin(phi)
        ct = math.cos(theta)
        st = math.sin(theta)
        lx = rx * cp * ct
        ly = ry * cp * st
        lz = rz * sp
        if deform_fn is not None:
            lx, ly, lz = deform_fn(lx, ly, lz, theta, phi)
        return mat @ Vector((lx, ly, lz))

    south = eval_pt(0.0, -math.pi * 0.5)
    north = eval_pt(0.0, math.pi * 0.5)
    rings = []
    for j in range(1, n_v + 1):
        phi = -math.pi * 0.5 + math.pi * (j / (n_v + 1))
        ring = []
        for i in range(n_u):
            # u=0 -> +Y (theta=pi/2), u=0.25 -> -X (theta=pi), u=0.5 -> -Y (theta=3pi/2), u=0.75 -> +X (theta=2pi)
            theta = math.pi * 0.5 + 2.0 * math.pi * (i / n_u)
            ring.append(eval_pt(theta, phi))
        rings.append(ring)
    return add_uv_grid_shell(bm, uv_layer, region_name, south, rings, north)


def add_swept_tube(
    bm: bmesh.types.BMesh,
    uv_layer,
    region_name: str,
    spine: list[Vector],
    radii: list[float] | list[tuple[float, float]],
    n_u: int = 8,
    cap_round: float = 0.65,
    up_hint: Vector = Vector((0, 0, 1)),
    twist_fn=None,
) -> list[bmesh.types.BMFace]:
    """
    Watertight smoothly capped swept tube using parallel-transport (Bishop) frames.
    Adds smooth rounded dome caps at both ends so corner normals NEVER oppose face normals.
    """
    n_s = len(spine)
    assert n_s >= 2 and len(radii) == n_s

    def get_r(k: int) -> tuple[float, float]:
        rv = radii[k]
        if isinstance(rv, (tuple, list)):
            return float(rv[0]), float(rv[1])
        return float(rv), float(rv)

    # Compute tangents
    tangents = []
    for k in range(n_s):
        if k == 0:
            t = spine[1] - spine[0]
        elif k == n_s - 1:
            t = spine[-1] - spine[-2]
        else:
            t = spine[k + 1] - spine[k - 1]
        tangents.append(t.normalized())

    # Parallel transport frame along spine
    xs, ys = [], []
    x0, y0, _ = _make_rot_basis(tangents[0], up_hint)
    xs.append(x0)
    ys.append(y0)
    for k in range(1, n_s):
        t_prev = tangents[k - 1]
        t_cur = tangents[k]
        axis = t_prev.cross(t_cur)
        if axis.length > 1e-7:
            angle = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            xk = (rot @ xs[-1]).normalized()
        else:
            xk = xs[-1].copy()
        yk = t_cur.cross(xk).normalized()
        xk = yk.cross(t_cur).normalized()
        xs.append(xk)
        ys.append(yk)

    rings = []

    def make_ring(center: Vector, xv: Vector, yv: Vector, rx: float, ry: float, t_norm: float) -> list[Vector]:
        ring = []
        tw = twist_fn(t_norm) if twist_fn else 0.0
        for i in range(n_u):
            th = 2.0 * math.pi * (i / n_u) + tw
            ring.append(center + xv * (rx * math.cos(th)) + yv * (ry * math.sin(th)))
        return ring

    # Smooth rounded start dome cap
    r0x, r0y = get_r(0)
    r0m = 0.5 * (r0x + r0y)
    cap0 = r0m * cap_round
    south_pole = spine[0] - tangents[0] * cap0
    rings.append(make_ring(spine[0] - tangents[0] * (cap0 * 0.58), xs[0], ys[0], r0x * 0.72, r0y * 0.72, 0.0))

    # Main spine rings
    for k in range(n_s):
        rkx, rky = get_r(k)
        rings.append(make_ring(spine[k], xs[k], ys[k], rkx, rky, k / max(1, n_s - 1)))

    # Smooth rounded end dome cap
    r1x, r1y = get_r(n_s - 1)
    r1m = 0.5 * (r1x + r1y)
    cap1 = r1m * cap_round
    rings.append(make_ring(spine[-1] + tangents[-1] * (cap1 * 0.58), xs[-1], ys[-1], r1x * 0.72, r1y * 0.72, 1.0))
    north_pole = spine[-1] + tangents[-1] * cap1

    return add_uv_grid_shell(bm, uv_layer, region_name, south_pole, rings, north_pole)


def add_beam_cylinder(
    bm: bmesh.types.BMesh,
    uv_layer,
    region_name: str,
    p0: Vector,
    p1: Vector,
    radius: float,
    n_u: int = 6,
) -> list[bmesh.types.BMFace]:
    """Crisp closed hexagonal laser beam with smooth rounded end caps."""
    d = p1 - p0
    mid = 0.5 * (p0 + p1)
    return add_swept_tube(
        bm, uv_layer, region_name,
        [p0, mid, p1],
        [radius, radius, radius],
        n_u=n_u,
        cap_round=0.65,
    )


def eval_catmull_rom(pts: list[Vector], n_samples: int) -> list[Vector]:
    """Smooth spline interpolation through control points."""
    if len(pts) == 2:
        return [pts[0].lerp(pts[1], i / (n_samples - 1)) for i in range(n_samples)]
    ext = [pts[0] + (pts[0] - pts[1])] + list(pts) + [pts[-1] + (pts[-1] - pts[-2])]
    out = []
    segs = len(pts) - 1
    for s in range(n_samples):
        u = s / (n_samples - 1) * segs
        idx = min(segs - 1, int(u))
        t = u - idx
        p0, p1, p2, p3 = ext[idx], ext[idx + 1], ext[idx + 2], ext[idx + 3]
        t2, t3 = t * t, t * t * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return out


# ---------------------------------------------------------------------------
# Build Lux Tripwire (`orbit_raver`) Geometry
# ---------------------------------------------------------------------------
def build_orbit_raver_mesh() -> bpy.types.Object:
    verify_uv_regions_disjoint()

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # =========================================================================
    # 1. THREE ORBITING DRONE ORBS & DOUBLE NEON-PINK LASER TRIANGLES
    #    Larger chunky white-and-charcoal faceted orbs with prominent front-angled
    #    glowing yellow circular lens rings + cyan vents!
    # =========================================================================
    R_ORB = 0.072
    P_TL = Vector((-0.402, +0.148, +0.628))
    P_BL = Vector((-0.422, -0.015, +0.072))  # bottom at Z = 0.000
    P_BR = Vector((+0.422, +0.080, +0.200))  # top at Z = +0.272, right under hand_L!

    def orb_deform(lx, ly, lz, theta, phi):
        eq = math.exp(-((phi / 0.16) ** 2))
        scale = 1.0 - 0.032 * eq
        p_rib = 0.016 * math.cos(4.0 * theta) * (math.cos(phi) ** 2)
        return lx * (scale + p_rib), ly * (scale + p_rib), lz * scale

    # Aim each orb's glowing yellow circular lens clearly toward viewer-front (-Y) + inward!
    orb_specs = [
        ("orb_TL", "lens_TL", P_TL, Vector((+0.42, -0.86, -0.28)).normalized()),
        ("orb_BL", "lens_BL", P_BL, Vector((+0.44, -0.84, +0.32)).normalized()),
        ("orb_BR", "lens_BR", P_BR, Vector((-0.48, -0.85, +0.22)).normalized()),
    ]
    for orb_reg, lens_reg, orb_c, lens_dir in orb_specs:
        add_sculpted_blob(
            bm, uv_layer, orb_reg, orb_c,
            R_ORB, R_ORB, R_ORB,
            n_u=10, n_v=6,
            deform_fn=orb_deform,
        )
        p_in = orb_c + lens_dir * (R_ORB * 0.68)
        p_out = orb_c + lens_dir * (R_ORB * 1.06)
        add_swept_tube(
            bm, uv_layer, lens_reg,
            [p_in, p_out],
            [R_ORB * 0.54, R_ORB * 0.44],
            n_u=8,
            cap_round=0.45,
        )

    # Outer hot-pink laser triangle (plugs straight into all 3 orbs -> Assembly 0!)
    OUTER_R = 0.0092
    add_swept_tube(bm, uv_layer, "outer_tri_0", [P_TL, P_BL], [OUTER_R, OUTER_R], n_u=5, cap_round=0.6)
    add_swept_tube(bm, uv_layer, "outer_tri_1", [P_BL, P_BR], [OUTER_R, OUTER_R], n_u=5, cap_round=0.6)
    add_swept_tube(bm, uv_layer, "outer_tri_2", [P_BR, P_TL], [OUTER_R, OUTER_R], n_u=5, cap_round=0.6)

    # Inner floating nested pink laser triangle (Assembly 1 — deliberate designed separation!)
    C_TRI = (P_TL + P_BL + P_BR) / 3.0
    INNER_SCALE = 0.66
    INNER_SHIFT = Vector((0.004, +0.022, -0.004))
    I_TL = C_TRI + (P_TL - C_TRI) * INNER_SCALE + INNER_SHIFT
    I_BL = C_TRI + (P_BL - C_TRI) * INNER_SCALE + INNER_SHIFT
    I_BR = C_TRI + (P_BR - C_TRI) * INNER_SCALE + INNER_SHIFT
    INNER_R = 0.0066

    def ext_pair(a: Vector, b: Vector, e: float) -> tuple[Vector, Vector]:
        d = (b - a).normalized()
        return a - d * e, b + d * e

    a0, b0 = ext_pair(I_TL, I_BL, INNER_R * 0.45)
    a1, b1 = ext_pair(I_BL, I_BR, INNER_R * 0.45)
    a2, b2 = ext_pair(I_BR, I_TL, INNER_R * 0.45)
    add_swept_tube(bm, uv_layer, "inner_tri_0", [a0, b0], [INNER_R, INNER_R], n_u=5, cap_round=0.6)
    add_swept_tube(bm, uv_layer, "inner_tri_1", [a1, b1], [INNER_R, INNER_R], n_u=5, cap_round=0.6)
    add_swept_tube(bm, uv_layer, "inner_tri_2", [a2, b2], [INNER_R, INNER_R], n_u=5, cap_round=0.6)

    # =========================================================================
    # 2. ALIEN RAVER HEAD, EXPRESSIVE FACE, SLEEK A-LINE BOB HAIR & ANTENNAE
    # =========================================================================
    HEAD_C = Vector((+0.036, -0.072, +0.788))
    HEAD_ROT = (math.radians(-3.0), math.radians(-7.0), math.radians(10.0))
    HEAD_MAT = Matrix.Translation(HEAD_C) @ Euler(HEAD_ROT, "XYZ").to_matrix().to_4x4()

    def head_deform(lx, ly, lz, theta, phi):
        t_chin = max(0.0, -math.sin(phi))
        x_scale = 1.0 - 0.30 * (t_chin ** 1.35)
        y_scale = 1.0 - 0.14 * (t_chin ** 1.45)
        front = max(0.0, -math.sin(theta))
        cheek = math.exp(-((phi + 0.12) / 0.34) ** 2) * (math.cos(theta) ** 2) * front
        nose = math.exp(-((phi + 0.04) / 0.18) ** 2) * (front ** 5)
        lx2 = lx * (x_scale + 0.09 * cheek)
        ly2 = ly * y_scale - 0.010 * nose - 0.005 * cheek
        return lx2, ly2, lz

    add_sculpted_blob(
        bm, uv_layer, "head", HEAD_C,
        rx=0.094, ry=0.090, rz=0.100,
        n_u=16, n_v=10,
        rot_euler=HEAD_ROT,
        deform_fn=head_deform,
    )

    # Big expressive glossy dark-obsidian alien eyes with blazing cyan ring irises!
    for side, reg in [(-1.0, "eye_R"), (+1.0, "eye_L")]:
        eloc = HEAD_MAT @ Vector((side * 0.036, -0.076, +0.004))
        erot = (
            HEAD_ROT[0] + math.radians(-4.0),
            HEAD_ROT[1] + math.radians(side * 8.0),
            HEAD_ROT[2] + math.radians(-side * 10.0),
        )
        add_sculpted_blob(
            bm, uv_layer, reg, eloc,
            rx=0.029, ry=0.016, rz=0.023,
            n_u=8, n_v=5,
            rot_euler=erot,
        )

    # Cheeky bright cyan-blue tongue sticking playfully out of right corner of grin!
    tongue_pts = [
        HEAD_MAT @ Vector((+0.016, -0.074, -0.048)),
        HEAD_MAT @ Vector((+0.032, -0.095, -0.056)),
        HEAD_MAT @ Vector((+0.045, -0.106, -0.064)),
    ]
    add_swept_tube(
        bm, uv_layer, "tongue",
        tongue_pts,
        [(0.014, 0.007), (0.016, 0.007), (0.011, 0.005)],
        n_u=6,
        cap_round=0.6,
        up_hint=Vector((0, 0, 1)),
    )

    # CONTINUOUS SLEEK FLARED A-LINE FIBER-OPTIC BOB HAIR (star-shaped safe -> 0 SI!)
    # Flares smoothly from sleek dome at crown into wide crisp A-line wedge framing her face,
    # while smoothly ducking behind the front face (-Y) so her purple alien face pops boldly!
    def hair_bob_deform(lx, ly, lz, theta, phi):
        # Smooth A-line flare as we go from crown (phi=+pi/2) down to bob hem (phi=-0.48)
        t_down = max(0.0, min(1.0, (0.45 - math.sin(phi)) / 1.35))
        # Wide A-line cone flare on sides (|cos(theta)|) and back (sin(theta) > 0)
        side_w = abs(math.cos(theta))
        front = max(0.0, -math.sin(theta))
        back = max(0.0, math.sin(theta))

        # Front face cutout window: smoothly recess lower-front (-Y) inside skull (r ~ 0.052 < R_head 0.090)
        # while keeping the sides (|cos(theta)| > 0.55) flaring boldly outward to frame her cheeks!
        front_window = (front ** 1.65) * max(0.0, min(1.0, (0.58 - math.sin(phi)) / 0.55))

        flare_x = 1.0 + 0.58 * (t_down ** 1.15) * (0.45 + 0.55 * side_w)
        flare_y = 1.0 + 0.36 * (t_down ** 1.10) * back

        # Pull bottom pole gently up so the bob finishes with a crisp flat angled trim at jawline!
        t_hem = max(0.0, (-math.sin(phi) - 0.55) / 0.45)
        lz2 = lz + 0.036 * (t_hem ** 1.4) - 0.012 * t_down * back

        recess = 1.0 - 0.56 * front_window
        lx2 = lx * flare_x * (1.0 - 0.38 * front_window)
        ly2 = ly * flare_y * recess
        return lx2, ly2, lz2

    add_sculpted_blob(
        bm, uv_layer, "hair_crown", HEAD_MAT @ Vector((0.0, +0.012, +0.014)),
        rx=0.112, ry=0.110, rz=0.116,
        n_u=20, n_v=10,
        rot_euler=HEAD_ROT,
        deform_fn=hair_bob_deform,
    )

    # Sleek tapered wispy forehead bangs tucked seamlessly into the crown parting
    bang_pts = [
        HEAD_MAT @ Vector((-0.064, -0.044, +0.074)),
        HEAD_MAT @ Vector((-0.034, -0.076, +0.078)),
        HEAD_MAT @ Vector((+0.000, -0.083, +0.076)),
        HEAD_MAT @ Vector((+0.034, -0.076, +0.078)),
        HEAD_MAT @ Vector((+0.064, -0.044, +0.074)),
    ]
    add_swept_tube(
        bm, uv_layer, "hair_bangs",
        bang_pts,
        [(0.010, 0.013), (0.012, 0.016), (0.011, 0.015), (0.012, 0.016), (0.010, 0.013)],
        n_u=5,
        cap_round=0.55,
        up_hint=Vector((0, 0, 1)),
    )

    # Twin graceful curving glowing purple-pink antennae
    ant_r_ctrl = [
        HEAD_MAT @ Vector((-0.026, -0.034, +0.095)),
        HEAD_MAT @ Vector((-0.058, -0.052, +0.152)),
        HEAD_MAT @ Vector((-0.114, -0.064, +0.184)),
        HEAD_MAT @ Vector((-0.160, -0.058, +0.168)),
    ]
    ant_r_pts = eval_catmull_rom(ant_r_ctrl, 6)
    ant_r_rad = [0.009, 0.0074, 0.0062, 0.0054, 0.0068, 0.0095]
    add_swept_tube(bm, uv_layer, "ant_R", ant_r_pts, ant_r_rad, n_u=5, cap_round=0.7)

    ant_l_ctrl = [
        HEAD_MAT @ Vector((+0.018, -0.024, +0.098)),
        HEAD_MAT @ Vector((+0.016, -0.034, +0.158)),
        HEAD_MAT @ Vector((+0.004, -0.040, +0.198)),
        HEAD_MAT @ Vector((-0.016, -0.044, +0.212)),
    ]
    ant_l_pts = eval_catmull_rom(ant_l_ctrl, 6)
    ant_l_rad = [0.009, 0.0074, 0.0062, 0.0054, 0.0068, 0.0095]
    add_swept_tube(bm, uv_layer, "ant_L", ant_l_pts, ant_l_rad, n_u=5, cap_round=0.7)

    # =========================================================================
    # 3. NECK, DARK MESH TORSO & BELTED SHORTS
    # =========================================================================
    add_swept_tube(
        bm, uv_layer, "neck",
        [HEAD_MAT @ Vector((0.0, 0.0, -0.072)), Vector((+0.012, -0.052, +0.635))],
        [0.026, 0.030],
        n_u=6,
        cap_round=0.5,
    )

    torso_spine = [
        Vector((+0.008, -0.050, +0.648)),
        Vector((-0.002, -0.054, +0.592)),
        Vector((-0.024, -0.044, +0.525)),
        Vector((-0.055, -0.025, +0.460)),
    ]
    add_swept_tube(
        bm, uv_layer, "torso",
        torso_spine,
        [(0.068, 0.046), (0.072, 0.052), (0.054, 0.044), (0.064, 0.054)],
        n_u=8,
        cap_round=0.5,
        up_hint=Vector((0, 1, 0)),
    )

    add_sculpted_blob(
        bm, uv_layer, "pelvis_shorts",
        Vector((-0.072, -0.022, +0.425)),
        rx=0.092, ry=0.078, rz=0.068,
        n_u=8, n_v=5,
        rot_euler=(math.radians(10.0), math.radians(-14.0), math.radians(16.0)),
    )

    # =========================================================================
    # 4. BRIGHT NEON-YELLOW OVERSIZED PUFFER CROP JACKET (HERO PIECE!)
    # =========================================================================
    def jacket_puff(lx, ly, lz, theta, phi):
        rib = 0.075 * math.sin(phi * 5.0)
        return lx * (1.0 + rib), ly * (1.0 + rib), lz

    add_sculpted_blob(
        bm, uv_layer, "jacket_back",
        Vector((-0.008, -0.010, +0.585)),
        rx=0.108, ry=0.065, rz=0.090,
        n_u=10, n_v=5,
        rot_euler=(math.radians(8.0), math.radians(-8.0), math.radians(10.0)),
        deform_fn=jacket_puff,
    )

    add_sculpted_blob(
        bm, uv_layer, "jacket_lapel_R",
        Vector((-0.068, -0.074, +0.590)),
        rx=0.055, ry=0.050, rz=0.078,
        n_u=7, n_v=5,
        rot_euler=(math.radians(-6.0), math.radians(-18.0), math.radians(-14.0)),
        deform_fn=jacket_puff,
    )
    add_sculpted_blob(
        bm, uv_layer, "jacket_lapel_L",
        Vector((+0.068, -0.066, +0.570)),
        rx=0.052, ry=0.048, rz=0.076,
        n_u=7, n_v=5,
        rot_euler=(math.radians(-4.0), math.radians(16.0), math.radians(22.0)),
        deform_fn=jacket_puff,
    )

    collar_pts = [
        Vector((-0.076, -0.078, +0.652)),
        Vector((-0.080, -0.036, +0.672)),
        Vector((+0.004, +0.006, +0.680)),
        Vector((+0.086, -0.016, +0.656)),
        Vector((+0.084, -0.064, +0.632)),
    ]
    add_swept_tube(
        bm, uv_layer, "jacket_collar",
        collar_pts,
        [(0.016, 0.030), (0.020, 0.036), (0.022, 0.038), (0.020, 0.036), (0.016, 0.030)],
        n_u=6,
        cap_round=0.55,
        up_hint=Vector((0, 0, 1)),
    )

    add_swept_tube(
        bm, uv_layer, "jacket_hem",
        [Vector((-0.028, -0.042, +0.538)), Vector((-0.036, -0.038, +0.504))],
        [(0.076, 0.064), (0.070, 0.060)],
        n_u=8,
        cap_round=0.45,
        up_hint=Vector((0, 1, 0)),
    )

    # Right sleeve split cleanly at the gathered puffer elbow into 2 puffy vinyl lobes (zero SI!)
    slv_r_up_pts = eval_catmull_rom([
        Vector((-0.078, -0.042, +0.625)),
        Vector((-0.148, -0.049, +0.584)),
        Vector((-0.214, -0.058, +0.568)),
    ], 4)
    add_swept_tube(bm, uv_layer, "sleeve_R_up", slv_r_up_pts, [0.056, 0.076, 0.068, 0.060], n_u=8, cap_round=0.55)

    slv_r_lo_pts = eval_catmull_rom([
        Vector((-0.216, -0.062, +0.576)),
        Vector((-0.244, -0.074, +0.630)),
        Vector((-0.236, -0.082, +0.686)),
    ], 4)
    add_swept_tube(bm, uv_layer, "sleeve_R_lo", slv_r_lo_pts, [0.062, 0.078, 0.064, 0.044], n_u=8, cap_round=0.55)

    add_swept_tube(
        bm, uv_layer, "cuff_R",
        [Vector((-0.234, -0.082, +0.676)), Vector((-0.240, -0.086, +0.718))],
        [0.035, 0.030],
        n_u=6,
        cap_round=0.45,
    )

    # Left sleeve reaching smoothly down-right toward bottom-right orb
    slv_l_ctrl = [
        Vector((+0.078, -0.038, +0.594)),
        Vector((+0.155, -0.010, +0.535)),
        Vector((+0.235, +0.020, +0.460)),
        Vector((+0.314, +0.050, +0.372)),
    ]
    slv_l_pts = eval_catmull_rom(slv_l_ctrl, 6)
    slv_l_rad = [0.054, 0.074, 0.062, 0.078, 0.064, 0.044]
    add_swept_tube(bm, uv_layer, "sleeve_L", slv_l_pts, slv_l_rad, n_u=8, cap_round=0.55)

    add_swept_tube(
        bm, uv_layer, "cuff_L",
        [Vector((+0.308, +0.047, +0.380)), Vector((+0.340, +0.058, +0.344))],
        [0.033, 0.029],
        n_u=6,
        cap_round=0.45,
    )

    # =========================================================================
    # 5. WRISTS & EXPRESSIVE FINGERLESS-GLOVED HANDS
    # =========================================================================
    add_swept_tube(
        bm, uv_layer, "wrist_R",
        [Vector((-0.238, -0.085, +0.710)), Vector((-0.248, -0.092, +0.760))],
        [0.020, 0.019],
        n_u=5,
        cap_round=0.5,
    )
    add_sculpted_blob(
        bm, uv_layer, "hand_R_palm",
        Vector((-0.252, -0.095, +0.782)),
        rx=0.029, ry=0.025, rz=0.033,
        n_u=6, n_v=4,
        rot_euler=(math.radians(8.0), math.radians(10.0), math.radians(-15.0)),
    )
    add_swept_tube(
        bm, uv_layer, "finger_R_0",
        [Vector((-0.238, -0.106, +0.780)), Vector((-0.232, -0.114, +0.810)), Vector((-0.242, -0.112, +0.832))],
        [0.010, 0.009, 0.0075],
        n_u=5, cap_round=0.65,
    )
    add_swept_tube(
        bm, uv_layer, "finger_R_1",
        [Vector((-0.256, -0.102, +0.804)), Vector((-0.248, -0.110, +0.834)), Vector((-0.228, -0.108, +0.846))],
        [0.0095, 0.0085, 0.007],
        n_u=5, cap_round=0.65,
    )
    add_swept_tube(
        bm, uv_layer, "finger_R_2",
        [Vector((-0.268, -0.092, +0.800)), Vector((-0.278, -0.092, +0.834)), Vector((-0.274, -0.094, +0.856))],
        [0.009, 0.008, 0.0068],
        n_u=5, cap_round=0.65,
    )

    # Left wrist & gloved hand resting FIRMLY on top of bottom-right orb (P_BR = (+0.422, +0.080, +0.200), R=0.072 -> top Z=+0.272)
    add_swept_tube(
        bm, uv_layer, "wrist_L",
        [Vector((+0.334, +0.056, +0.350)), Vector((+0.382, +0.070, +0.298))],
        [0.019, 0.018],
        n_u=5,
        cap_round=0.5,
    )
    add_sculpted_blob(
        bm, uv_layer, "hand_L_palm",
        Vector((+0.406, +0.076, +0.278)),
        rx=0.033, ry=0.029, rz=0.022,
        n_u=6, n_v=4,
        rot_euler=(math.radians(6.0), math.radians(30.0), math.radians(-10.0)),
    )
    add_swept_tube(
        bm, uv_layer, "finger_L_0",
        [Vector((+0.386, +0.068, +0.274)), Vector((+0.366, +0.058, +0.250)), Vector((+0.356, +0.054, +0.218))],
        [0.0095, 0.0085, 0.007],
        n_u=5, cap_round=0.65,
    )
    add_swept_tube(
        bm, uv_layer, "finger_L_1",
        [Vector((+0.412, +0.060, +0.276)), Vector((+0.428, +0.044, +0.258)), Vector((+0.438, +0.036, +0.230))],
        [0.0095, 0.0085, 0.007],
        n_u=5, cap_round=0.65,
    )
    add_swept_tube(
        bm, uv_layer, "finger_L_2",
        [Vector((+0.424, +0.076, +0.276)), Vector((+0.454, +0.070, +0.256)), Vector((+0.470, +0.064, +0.226))],
        [0.0095, 0.0085, 0.007],
        n_u=5, cap_round=0.65,
    )
    add_swept_tube(
        bm, uv_layer, "finger_L_3",
        [Vector((+0.422, +0.090, +0.272)), Vector((+0.456, +0.096, +0.250)), Vector((+0.474, +0.098, +0.222))],
        [0.009, 0.008, 0.0068],
        n_u=5, cap_round=0.65,
    )

    # =========================================================================
    # 6. DYNAMIC CROUCHED LEGS (CYAN CIRCUIT LEGGINGS) & CHUNKY LED SNEAKERS
    # =========================================================================
    r_hip = Vector((-0.098, -0.036, +0.414))
    r_knee = Vector((+0.062, -0.120, +0.400))
    r_ankle = Vector((-0.094, -0.096, +0.268))
    add_swept_tube(
        bm, uv_layer, "thigh_R",
        eval_catmull_rom([r_hip, Vector((-0.015, -0.088, +0.426)), r_knee], 4),
        [0.064, 0.060, 0.054, 0.045],
        n_u=7, cap_round=0.6,
    )
    add_swept_tube(
        bm, uv_layer, "calf_R",
        eval_catmull_rom([r_knee, Vector((-0.018, -0.110, +0.328)), r_ankle], 4),
        [0.044, 0.045, 0.038, 0.031],
        n_u=7, cap_round=0.6,
    )

    l_hip = Vector((-0.042, -0.002, +0.404))
    l_knee = Vector((+0.126, -0.074, +0.368))
    l_ankle = Vector((-0.016, -0.048, +0.280))
    add_swept_tube(
        bm, uv_layer, "thigh_L",
        eval_catmull_rom([l_hip, Vector((+0.045, -0.044, +0.396)), l_knee], 4),
        [0.060, 0.056, 0.050, 0.043],
        n_u=7, cap_round=0.6,
    )
    add_swept_tube(
        bm, uv_layer, "calf_L",
        eval_catmull_rom([l_knee, Vector((+0.052, -0.060, +0.316)), l_ankle], 4),
        [0.042, 0.043, 0.036, 0.030],
        n_u=7, cap_round=0.6,
    )

    # Chunky futuristic skate/platform sneakers with sculpted dual-pod glowing yellow LED sole!
    def add_chunky_sneaker(shoe_reg: str, sole_reg: str, heel_pos: Vector, toe_pos: Vector, up_vec: Vector, scale: float = 1.0):
        fwd = (toe_pos - heel_pos).normalized()
        up = up_vec.normalized()
        s_pts = [
            heel_pos - fwd * (0.016 * scale),
            heel_pos.lerp(toe_pos, 0.34) + up * (0.016 * scale),
            heel_pos.lerp(toe_pos, 0.72) - up * (0.002 * scale),
            toe_pos + fwd * (0.006 * scale),
        ]
        add_swept_tube(
            bm, uv_layer, shoe_reg,
            s_pts,
            [
                (0.042 * scale, 0.054 * scale),
                (0.046 * scale, 0.056 * scale),
                (0.045 * scale, 0.038 * scale),
                (0.038 * scale, 0.026 * scale),
            ],
            n_u=8,
            cap_round=0.55,
            up_hint=up,
        )
        # Dual-pod chunky glowing yellow LED platform sole (thick heel + arched instep + chunky forefoot!)
        sole_off = -up * (0.046 * scale)
        sole_pts = [
            heel_pos + sole_off - fwd * (0.024 * scale),
            heel_pos.lerp(toe_pos, 0.44) + sole_off + up * (0.006 * scale),
            heel_pos.lerp(toe_pos, 0.78) + sole_off + up * (0.002 * scale),
            toe_pos + sole_off + up * (0.012 * scale) + fwd * (0.010 * scale),
        ]
        add_swept_tube(
            bm, uv_layer, sole_reg,
            sole_pts,
            [
                (0.048 * scale, 0.028 * scale),
                (0.042 * scale, 0.018 * scale),
                (0.048 * scale, 0.025 * scale),
                (0.040 * scale, 0.018 * scale),
            ],
            n_u=7,
            cap_round=0.45,
            up_hint=up,
        )

    add_chunky_sneaker(
        "shoe_R", "sole_R",
        heel_pos=Vector((-0.148, -0.098, +0.268)),
        toe_pos=Vector((-0.084, -0.148, +0.160)),
        up_vec=Vector((+0.78, -0.36, +0.52)),
        scale=1.06,
    )
    add_chunky_sneaker(
        "shoe_L", "sole_L",
        heel_pos=Vector((-0.050, -0.052, +0.285)),
        toe_pos=Vector((+0.012, -0.096, +0.192)),
        up_vec=Vector((+0.78, -0.36, +0.52)),
        scale=1.00,
    )

    # =========================================================================
    # 7. FINALIZE MESH, NORMALIZE TO Z_min=0.0, max_extent=1.0, origin=(0,0,0)
    # =========================================================================
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    bmin = coords.min(axis=0)
    bmax = coords.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    z0 = bmin[2]

    scale_f = 1.0 / max_ext
    for v in bm.verts:
        v.co.x = (v.co.x - cx) * scale_f
        v.co.y = (v.co.y - cy) * scale_f
        v.co.z = (v.co.z - z0) * scale_f

    me = bpy.data.meshes.new(MODEL_ID)
    bm.to_mesh(me)
    bm.free()

    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    # Exact Neon Batch-5 node extras (incl. Astra replaces_transparent_shell flag)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES
    obj["replaces_transparent_shell"] = True
    obj["replaces_shell_id"] = "orbit_raver_shell"

    return obj


# ---------------------------------------------------------------------------
# Procedural 1024x1024 PBR Texture Atlas Generator (Albedo, ORM, Normal, Emissive)
# ---------------------------------------------------------------------------
def _uv_px_bounds(region: tuple[float, float, float, float], pad_px: int = 5):
    u0, v0, u1, v1 = region
    x0 = max(0, int(math.floor(u0 * TEX_SIZE)) - pad_px)
    x1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + pad_px)
    # PIL Y=0 is top (v=1.0), Y=TEX_SIZE is bottom (v=0.0)
    y0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - pad_px)
    y1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + pad_px)
    return x0, y0, x1, y1


def _local_uv_grids(region: tuple[float, float, float, float], pad_px: int = 5):
    """Returns (x0, y0, x1, y1, uu, vv) where uu, vv are local [0..1] coords inside the region."""
    u0, v0, u1, v1 = region
    x0, y0, x1, y1 = _uv_px_bounds(region, pad_px=pad_px)
    xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / TEX_SIZE  # v in [0,1]
    u_grid, v_grid = np.meshgrid(xs, ys)
    uu = np.clip((u_grid - u0) / max(1e-6, u1 - u0), 0.0, 1.0)
    vv = np.clip((v_grid - v0) / max(1e-6, v1 - v0), 0.0, 1.0)
    return x0, y0, x1, y1, uu, vv


def _smoothstep_np(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def generate_textures() -> dict[str, Path]:
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.16, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.55, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    def put_region(name, col, r_val, m_val, ao_val=1.0, h_val=0.5, emi=None):
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[name])
        albedo[y0:y1, x0:x1] = col
        rough[y0:y1, x0:x1] = r_val
        metal[y0:y1, x0:x1] = m_val
        ao[y0:y1, x0:x1] = ao_val
        height[y0:y1, x0:x1] = h_val
        if emi is not None:
            emissive[y0:y1, x0:x1] = emi

    # -------------------------------------------------------------------------
    # 1. HEAD — Deep Cosmic Purple Alien Skin + Cyan Freckles + Winged Eyeliner
    #           + Cheeky Grin with Gleaming Teeth!
    #    Note: u=0.5 is exact front (-Y), v=0.5 is equator (eye/nose line).
    # -------------------------------------------------------------------------
    x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS["head"])
    # Rich purple cosmic gradient (brighter iridescent lilac on nose/cheekbones, deeper violet on jaw/back)
    face_front = np.exp(-(((uu - 0.50) / 0.24) ** 2))
    skin_base = np.zeros((*uu.shape, 3), dtype=np.float32)
    skin_base[..., 0] = 0.24 + 0.14 * face_front * np.exp(-(((vv - 0.52) / 0.26) ** 2))
    skin_base[..., 1] = 0.11 + 0.08 * face_front * np.exp(-(((vv - 0.52) / 0.24) ** 2))
    skin_base[..., 2] = 0.44 + 0.20 * face_front * np.exp(-(((vv - 0.54) / 0.28) ** 2))

    # Subtle cheekbone magenta-pink blush under eyes
    blush_l = np.exp(-(((uu - 0.59) / 0.065) ** 2 + ((vv - 0.44) / 0.055) ** 2))
    blush_r = np.exp(-(((uu - 0.41) / 0.065) ** 2 + ((vv - 0.44) / 0.055) ** 2))
    blush = np.clip(blush_l + blush_r, 0.0, 1.0)
    skin_base[..., 0] += 0.16 * blush
    skin_base[..., 2] += 0.10 * blush

    # Dark dramatic alien eye socket shadow / winged eyeliner halo around eye positions
    for eu, sgn in [(0.425, -1.0), (0.575, 1.0)]:
        du_e = (uu - eu) / 0.062
        dv_e = (vv - 0.525 - sgn * 0.015 * du_e) / 0.055
        liner = np.exp(-((du_e ** 2 + dv_e ** 2) * 1.15))
        skin_base *= (1.0 - 0.85 * _smoothstep_np(0.32, 0.68, liner))[..., None]
        # Subtle dark arched eyebrows above eyes
        brow = np.exp(-(((uu - eu) / 0.048) ** 2 + ((vv - 0.625 + 0.014 * ((uu - eu) / 0.048) ** 2) / 0.014) ** 2))
        skin_base *= (1.0 - 0.65 * brow)[..., None]

    # Cheeky wide mischievous grin (centered slightly right u=0.505, v=0.355)
    mu = (uu - 0.505) / 0.095
    mv_curve = 0.352 + 0.028 * (mu ** 2)  # upturned smile curve!
    mv = (vv - mv_curve) / 0.028
    mouth_mask = _smoothstep_np(1.05, 0.72, mu ** 2 + mv ** 2)
    # Dark lip outline
    lip_ring = _smoothstep_np(1.45, 0.95, mu ** 2 + (mv * 0.78) ** 2) * (1.0 - mouth_mask)
    skin_base = skin_base * (1.0 - 0.72 * lip_ring)[..., None] + np.array([0.14, 0.04, 0.24]) * (0.72 * lip_ring)[..., None]
    # Dark mouth interior + gleaming white stylized teeth row!
    teeth_band = _smoothstep_np(-0.15, 0.25, mv) * mouth_mask
    tooth_sep = 0.80 + 0.20 * np.cos(mu * 24.0)
    mouth_col = np.zeros_like(skin_base)
    mouth_col[..., 0] = 0.06 + 0.86 * teeth_band * tooth_sep
    mouth_col[..., 1] = 0.02 + 0.87 * teeth_band * tooth_sep
    mouth_col[..., 2] = 0.12 + 0.85 * teeth_band * tooth_sep
    skin_base = skin_base * (1.0 - mouth_mask)[..., None] + mouth_col * mouth_mask[..., None]

    # Glowing electric-cyan alien star freckles across nose bridge, cheeks & forehead!
    rng = np.random.default_rng(7205)
    head_emi = np.zeros_like(skin_base)
    freckle_centers = [
        # Forehead constellation
        (0.500, 0.675, 0.0065), (0.470, 0.655, 0.005), (0.530, 0.655, 0.005),
        (0.495, 0.618, 0.0055), (0.514, 0.635, 0.0045),
        # Nose bridge & under-eye glowing cyan freckles
        (0.498, 0.505, 0.005), (0.508, 0.482, 0.0045), (0.490, 0.470, 0.0045),
    ]
    for side_u in [0.405, 0.595]:
        for _ in range(14):
            fu = side_u + float(rng.uniform(-0.055, 0.055))
            fv = 0.435 + float(rng.uniform(-0.048, 0.042))
            fr = float(rng.uniform(0.0032, 0.0060))
            freckle_centers.append((fu, fv, fr))
    for fu, fv, fr in freckle_centers:
        dot = np.exp(-(((uu - fu) ** 2 + (vv - fv) ** 2) / (fr ** 2)))
        skin_base[..., 0] = np.maximum(skin_base[..., 0], 0.15 * dot)
        skin_base[..., 1] = np.maximum(skin_base[..., 1], 0.92 * dot)
        skin_base[..., 2] = np.maximum(skin_base[..., 2], 1.00 * dot)
        head_emi[..., 0] += 0.08 * dot
        head_emi[..., 1] += 0.88 * dot
        head_emi[..., 2] += 1.00 * dot

    head_r = np.full(uu.shape, 0.42, dtype=np.float32) - 0.12 * face_front
    head_h = 0.50 + 0.04 * mouth_mask + 0.02 * blush
    put_region("head", np.clip(skin_base, 0.0, 1.0), np.clip(head_r, 0.25, 0.65), 0.04, 0.96, head_h, np.clip(head_emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # 2. EYES — Glossy Deep Obsidian Sclera + Crisp Black Pupil + Sharp Cyan Ring Iris!
    # -------------------------------------------------------------------------
    for ename in ["eye_R", "eye_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[ename])
        # Front center of eye dome is u=0.50, v=0.50
        du = (uu - 0.50) * 4.4
        dv = (vv - 0.50) * 2.8
        rad = np.sqrt(du ** 2 + dv ** 2)
        # Sharp glowing electric-cyan RING iris around deep jet-black central pupil!
        iris_ring = _smoothstep_np(0.22, 0.28, rad) * (1.0 - _smoothstep_np(0.45, 0.53, rad))
        ang = np.arctan2(dv, du)
        fib = 0.88 + 0.12 * np.sin(ang * 16.0)
        iris_glow = iris_ring * fib
        # Tiny offset glossy catchlight sparkle (keeps center pupil pitch black!)
        catch = np.exp(-(((uu - 0.455) / 0.016) ** 2 + ((vv - 0.575) / 0.020) ** 2))
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.012 + 0.05 * iris_glow + 0.95 * catch
        col[..., 1] = 0.012 + 0.94 * iris_glow + 0.98 * catch
        col[..., 2] = 0.028 + 1.00 * iris_glow + 1.00 * catch
        emi = np.zeros_like(col)
        emi[..., 0] = 0.03 * iris_glow + 0.30 * catch
        emi[..., 1] = 0.95 * iris_glow + 0.38 * catch
        emi[..., 2] = 1.00 * iris_glow + 0.40 * catch
        put_region(ename, np.clip(col, 0.0, 1.0), 0.08, 0.04, 1.0, 0.55 + 0.05 * iris_ring, np.clip(emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # 3. TONGUE — Cheeky Bright Electric Cyan-Blue Tongue!
    # -------------------------------------------------------------------------
    x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS["tongue"])
    col = np.zeros((*uu.shape, 3), dtype=np.float32)
    col[..., 0] = 0.08 + 0.08 * vv
    col[..., 1] = 0.70 + 0.20 * vv
    col[..., 2] = 0.99
    emi = np.zeros_like(col)
    emi[..., 0] = 0.04
    emi[..., 1] = 0.36 * (0.5 + 0.5 * vv)
    emi[..., 2] = 0.52 * (0.5 + 0.5 * vv)
    put_region("tongue", col, 0.24, 0.0, 0.95, 0.50, emi)

    # -------------------------------------------------------------------------
    # 4. FIBER-OPTIC A-LINE BOB HAIR — Dark Glossy Violet Roots -> Blazing Hot-Pink Tips!
    # -------------------------------------------------------------------------
    for hname, is_bangs in [("hair_crown", False), ("hair_bangs", True)]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[hname])
        t_tip = 1.0 - vv  # v=0 is bottom flared hem of the A-line bob!
        strand_u = uu * (78.0 if not is_bangs else 28.0)
        strands = 0.5 + 0.5 * np.sin(strand_u * 2.0 * math.pi)
        strands2 = 0.5 + 0.5 * np.sin(strand_u * 4.7 * math.pi + 1.3)
        jitter = 0.06 * np.sin(uu * 34.0) + 0.03 * np.cos(uu * 67.0)
        # Keep top 55% deep glossy violet-indigo, bottom 40% vivid blazing hot-pink fiber-optic tips!
        pink_mask = _smoothstep_np(0.50 + jitter, 0.76 + jitter, t_tip) if not is_bangs else np.zeros_like(t_tip)
        tip_spark = _smoothstep_np(0.66 + jitter, 0.92, t_tip) * (0.65 + 0.35 * strands2) if not is_bangs else np.zeros_like(t_tip)

        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        root_r = 0.13 + 0.16 * strands
        root_g = 0.05 + 0.06 * strands
        root_b = 0.28 + 0.24 * strands
        col[..., 0] = root_r * (1.0 - pink_mask) + 1.00 * pink_mask
        col[..., 1] = root_g * (1.0 - pink_mask) + (0.10 + 0.24 * tip_spark) * pink_mask
        col[..., 2] = root_b * (1.0 - pink_mask) + (0.76 + 0.18 * strands) * pink_mask

        emi = np.zeros_like(col)
        if not is_bangs:
            emi[..., 0] = 0.96 * pink_mask + 0.25 * tip_spark
            emi[..., 1] = 0.08 * pink_mask + 0.18 * tip_spark
            emi[..., 2] = 0.72 * pink_mask + 0.22 * tip_spark

        h_h = 0.50 + 0.12 * strands + 0.05 * strands2
        h_r = 0.24 + 0.12 * (1.0 - strands)
        put_region(hname, np.clip(col, 0.0, 1.0), h_r, 0.08, 0.94, h_h, np.clip(emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # 5. TWIN ANTENNAE — Glossy Violet Stalk -> Glowing Hot-Pink Bulb Tips!
    # -------------------------------------------------------------------------
    for aname in ["ant_R", "ant_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[aname])
        tip = _smoothstep_np(0.68, 0.94, vv)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.34 * (1.0 - tip) + 1.00 * tip
        col[..., 1] = 0.14 * (1.0 - tip) + 0.22 * tip
        col[..., 2] = 0.62 * (1.0 - tip) + 0.85 * tip
        emi = np.zeros_like(col)
        emi[..., 0] = 0.12 + 0.88 * tip
        emi[..., 1] = 0.04 + 0.24 * tip
        emi[..., 2] = 0.22 + 0.72 * tip
        put_region(aname, col, 0.22, 0.10, 0.95, 0.50, np.clip(emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # 6. PURPLE ALIEN SKIN PARTS (Neck, Wrists)
    # -------------------------------------------------------------------------
    for sname in ["neck", "wrist_R", "wrist_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[sname])
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.26 + 0.04 * vv
        col[..., 1] = 0.11 + 0.02 * vv
        col[..., 2] = 0.48 + 0.06 * vv
        put_region(sname, col, 0.42, 0.04, 0.90, 0.50)

    # -------------------------------------------------------------------------
    # 7. BRIGHT NEON-YELLOW OVERSIZED PUFFER VINYL JACKET + GLOWING YELLOW PIPING!
    #    Rich amber-gold fold contrast + crisp blazing lemon-yellow LED seam piping!
    # -------------------------------------------------------------------------
    def paint_yellow_jacket(name: str, is_sleeve: bool = False, is_collar: bool = False):
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[name])
        # Sculpted vinyl crinkle & puffer folds: warm amber-ochre valleys -> bright canary crests
        fold1 = np.sin(uu * 16.0 + vv * 10.0) * 0.5 + 0.5
        fold2 = np.cos(uu * 25.0 - vv * 19.0) * 0.5 + 0.5
        crinkle = 0.58 * fold1 + 0.42 * fold2

        # Rich translucent-look amber-gold to bright canary-yellow vinyl (vivid even in flat shop light!)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.68 + 0.30 * crinkle
        col[..., 1] = 0.46 + 0.36 * crinkle
        col[..., 2] = 0.01 + 0.05 * crinkle

        if is_sleeve:
            # Crisp wavy neon-yellow LED piping spiraling visibly down the front & top of the puffy sleeves!
            wave_u = (uu + 0.18 * np.sin(vv * 8.0)) % 1.0
            d_pipe = np.minimum(np.abs(wave_u - 0.25), np.abs(wave_u - 0.75))
            pipe = np.exp(-((d_pipe / 0.036) ** 2))
            # Deeper amber-brown translucent shadow gathers along puffer folds!
            gather = np.exp(-(((vv - 0.35) / 0.055) ** 2)) + np.exp(-(((vv - 0.70) / 0.055) ** 2))
            col *= (1.0 - 0.36 * np.clip(gather, 0.0, 1.0))[..., None]
        elif is_collar:
            pipe = _smoothstep_np(0.65, 0.88, vv)
        else:
            # Front lapels & jacket back: bold glowing yellow neon piping along lapel edges & collar seam!
            edge_u = np.minimum(np.abs(uu - 0.50), np.minimum(uu, 1.0 - uu))
            pipe = np.exp(-((edge_u / 0.052) ** 2)) + 0.85 * np.exp(-(((vv - 0.82) / 0.055) ** 2))
            pipe = np.clip(pipe, 0.0, 1.0)
            quilts = np.exp(-(((vv - 0.48) / 0.06) ** 2))
            col *= (1.0 - 0.30 * quilts)[..., None]

        # Incandescent bright lemon-yellow piping highlights
        col[..., 0] = np.clip(col[..., 0] + 0.32 * pipe, 0.0, 1.0)
        col[..., 1] = np.clip(col[..., 1] + 0.48 * pipe, 0.0, 1.0)
        col[..., 2] = np.clip(col[..., 2] + 0.42 * pipe, 0.0, 1.0)

        # Emissive: gentle golden glow on body so shop lighting stays bright + STRONG blazing yellow neon piping!
        emi = np.zeros_like(col)
        emi[..., 0] = 0.08 + 0.92 * pipe
        emi[..., 1] = 0.05 + 0.88 * pipe
        emi[..., 2] = 0.00 + 0.22 * pipe

        j_r = 0.16 + 0.14 * (1.0 - crinkle)
        j_h = 0.46 + 0.22 * crinkle + 0.14 * pipe
        put_region(name, col, j_r, 0.04, 0.92, j_h, np.clip(emi, 0.0, 1.0))

    paint_yellow_jacket("jacket_back", is_sleeve=False)
    paint_yellow_jacket("jacket_lapel_R", is_sleeve=False)
    paint_yellow_jacket("jacket_lapel_L", is_sleeve=False)
    paint_yellow_jacket("jacket_collar", is_collar=True)
    paint_yellow_jacket("sleeve_R_up", is_sleeve=True)
    paint_yellow_jacket("sleeve_R_lo", is_sleeve=True)
    paint_yellow_jacket("sleeve_L", is_sleeve=True)

    # Black ribbed cuffs & cropped waistband
    for cname in ["jacket_hem", "cuff_R", "cuff_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[cname])
        rib = 0.5 + 0.5 * np.sin(uu * 42.0 * math.pi)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.06 + 0.04 * rib
        col[..., 1] = 0.06 + 0.04 * rib
        col[..., 2] = 0.08 + 0.05 * rib
        put_region(cname, col, 0.72, 0.05, 0.88, 0.45 + 0.14 * rib)

    # -------------------------------------------------------------------------
    # 8. DARK HEX-MESH HALTER TORSO & TACTICAL BELTED SHORTS
    # -------------------------------------------------------------------------
    x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS["torso"])
    g1 = np.abs(np.sin((uu * 24.0 + vv * 18.0) * math.pi))
    g2 = np.abs(np.sin((uu * 24.0 - vv * 18.0) * math.pi))
    mesh_net = _smoothstep_np(0.28, 0.12, np.minimum(g1, g2))
    halter = _smoothstep_np(0.22, 0.45, vv) * (1.0 - _smoothstep_np(0.58, 0.72, vv))
    col = np.zeros((*uu.shape, 3), dtype=np.float32)
    skin_r, skin_g, skin_b = 0.28, 0.12, 0.46
    dark_fac = np.clip(0.35 + 0.55 * mesh_net + 0.42 * halter, 0.0, 0.95)
    col[..., 0] = skin_r * (1.0 - dark_fac) + 0.06 * dark_fac
    col[..., 1] = skin_g * (1.0 - dark_fac) + 0.06 * dark_fac
    col[..., 2] = skin_b * (1.0 - dark_fac) + 0.09 * dark_fac
    put_region("torso", col, 0.52, 0.10, 0.90, 0.46 + 0.12 * mesh_net)

    x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS["pelvis_shorts"])
    belt = _smoothstep_np(0.70, 0.78, vv) * (1.0 - _smoothstep_np(0.88, 0.94, vv))
    buckle = belt * np.exp(-(((uu - 0.50) / 0.065) ** 2))
    col = np.zeros((*uu.shape, 3), dtype=np.float32)
    col[..., 0] = 0.08 + 0.05 * belt + 0.65 * buckle
    col[..., 1] = 0.08 + 0.05 * belt + 0.67 * buckle
    col[..., 2] = 0.11 + 0.06 * belt + 0.72 * buckle
    r_sh = 0.34 - 0.14 * buckle
    m_sh = 0.10 + 0.30 * buckle
    put_region("pelvis_shorts", col, r_sh, m_sh, 0.88, 0.48 + 0.12 * belt + 0.10 * buckle)

    # -------------------------------------------------------------------------
    # 9. BLACK FINGERLESS GLOVES & PURPLE ALIEN FINGERS
    # -------------------------------------------------------------------------
    for hname in ["hand_R_palm", "hand_L_palm"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[hname])
        cutout = np.exp(-(((uu - 0.50) / 0.14) ** 2 + ((vv - 0.52) / 0.16) ** 2))
        cut_m = _smoothstep_np(0.45, 0.72, cutout)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.08 * (1.0 - cut_m) + 0.30 * cut_m
        col[..., 1] = 0.08 * (1.0 - cut_m) + 0.13 * cut_m
        col[..., 2] = 0.10 * (1.0 - cut_m) + 0.52 * cut_m
        put_region(hname, col, 0.34 + 0.14 * cut_m, 0.12 * (1.0 - cut_m), 0.90, 0.52 - 0.06 * cut_m)

    for fname in ["finger_R_0", "finger_R_1", "finger_R_2", "finger_L_0", "finger_L_1", "finger_L_2", "finger_L_3"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[fname])
        skin_m = _smoothstep_np(0.28, 0.42, vv)
        nail_m = _smoothstep_np(0.84, 0.94, vv)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.08 * (1.0 - skin_m) + 0.30 * skin_m * (1.0 - nail_m) + 0.18 * nail_m
        col[..., 1] = 0.08 * (1.0 - skin_m) + 0.13 * skin_m * (1.0 - nail_m) + 0.08 * nail_m
        col[..., 2] = 0.10 * (1.0 - skin_m) + 0.52 * skin_m * (1.0 - nail_m) + 0.36 * nail_m
        put_region(fname, col, 0.36 - 0.18 * nail_m, 0.10 * nail_m, 0.92, 0.50)

    # -------------------------------------------------------------------------
    # 10. DARK TECH LEGGINGS WITH GLOWING CYAN PCB CIRCUIT-BOARD TRACES!
    # -------------------------------------------------------------------------
    for lname in ["thigh_R", "thigh_L", "calf_R", "calf_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[lname])
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.065
        col[..., 1] = 0.070
        col[..., 2] = 0.105

        trace = np.zeros(uu.shape, dtype=np.float32)
        for u_c in [0.16, 0.32, 0.50, 0.68, 0.84]:
            jog = 0.06 * _smoothstep_np(0.42, 0.58, vv) * (1.0 if u_c < 0.5 else -1.0)
            d = np.abs(uu - (u_c + jog))
            trace = np.maximum(trace, np.exp(-((d / 0.011) ** 2)))
            for v_n in [0.22, 0.55, 0.82]:
                nd = np.sqrt(((uu - (u_c + (0.06 if (v_n > 0.5 and u_c < 0.5) else (-0.06 if v_n > 0.5 else 0.0)))) / 0.020) ** 2 + ((vv - v_n) / 0.026) ** 2)
                trace = np.maximum(trace, _smoothstep_np(1.1, 0.4, nd))

        for v_b in [0.34, 0.70]:
            br = np.exp(-(((vv - v_b) / 0.012) ** 2)) * _smoothstep_np(0.14, 0.18, uu) * (1.0 - _smoothstep_np(0.82, 0.86, uu))
            trace = np.maximum(trace, 0.75 * br)

        col[..., 0] = col[..., 0] * (1.0 - trace) + 0.06 * trace
        col[..., 1] = col[..., 1] * (1.0 - trace) + 0.90 * trace
        col[..., 2] = col[..., 2] * (1.0 - trace) + 1.00 * trace

        emi = np.zeros_like(col)
        emi[..., 0] = 0.04 * trace
        emi[..., 1] = 0.85 * trace
        emi[..., 2] = 1.00 * trace
        put_region(lname, col, 0.36 - 0.14 * trace, 0.08 + 0.10 * trace, 0.90, 0.48 + 0.08 * trace, emi)

    # -------------------------------------------------------------------------
    # 11. CHUNKY WHITE FUTURISTIC SNEAKERS & GLOWING YELLOW LED PLATFORM SOLES!
    #     NOTE: In add_swept_tube, u=0.25 is TOP vamp (laces!), u=0.0 & u=0.5 are SIDES!
    # -------------------------------------------------------------------------
    for sname in ["shoe_R", "shoe_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[sname])
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.90
        col[..., 1] = 0.91
        col[..., 2] = 0.94
        # Clean leather panel stitch seams & padded ankle collar
        seam = np.exp(-(((vv - 0.34) / 0.020) ** 2)) + np.exp(-(((vv - 0.74) / 0.020) ** 2))
        col *= (1.0 - 0.20 * np.clip(seam, 0.0, 1.0))[..., None]
        # Dark sneaker laces ONLY on top vamp strip centered at u=0.25!
        vamp = _smoothstep_np(0.17, 0.21, uu) * (1.0 - _smoothstep_np(0.29, 0.33, uu)) * _smoothstep_np(0.28, 0.34, vv) * (1.0 - _smoothstep_np(0.72, 0.78, vv))
        lace_bars = 0.5 + 0.5 * np.sin(vv * 32.0 * math.pi)
        dark_lace = vamp * (0.42 + 0.58 * lace_bars)
        # Sleek small charcoal side-swoosh accent on outer/inner sides (u ~ 0.02/0.98 and u ~ 0.50)
        side_d = np.minimum(np.abs(uu - 0.50), np.minimum(uu, 1.0 - uu))
        side_swoosh = np.exp(-((side_d / 0.036) ** 2)) * _smoothstep_np(0.26, 0.36, vv) * (1.0 - _smoothstep_np(0.56, 0.66, vv))
        dark_m = np.clip(dark_lace + 0.85 * side_swoosh, 0.0, 1.0)
        col = col * (1.0 - dark_m)[..., None] + np.array([0.16, 0.16, 0.20]) * dark_m[..., None]
        put_region(sname, col, 0.36 + 0.22 * dark_m, 0.04, 0.95, 0.50 + 0.08 * lace_bars * vamp - 0.05 * seam)

    # Glowing yellow LED chunky platform soles!
    for slname in ["sole_R", "sole_L"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[slname])
        seg = 0.5 + 0.5 * np.cos(vv * 16.0 * math.pi)
        led_band = 0.78 + 0.22 * seg
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 1.00
        col[..., 1] = 0.86 * led_band + 0.10
        col[..., 2] = 0.06 + 0.14 * (1.0 - led_band)
        emi = np.zeros_like(col)
        emi[..., 0] = 1.00 * led_band
        emi[..., 1] = 0.84 * led_band
        emi[..., 2] = 0.06 * led_band
        put_region(slname, col, 0.22, 0.04, 0.96, 0.50 + 0.10 * seg, emi)

    # -------------------------------------------------------------------------
    # 12. 3 FACETED WHITE-AND-CHARCOAL SCI-FI DRONE ORBS + YELLOW LENS RINGS!
    # -------------------------------------------------------------------------
    for oname in ["orb_TL", "orb_BL", "orb_BR"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[oname])
        # White ceramic armor plates with crisp dark charcoal panel seams & equatorial band
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.85
        col[..., 1] = 0.86
        col[..., 2] = 0.89

        # Charcoal metallic equatorial tech channel
        eq_band = np.exp(-(((vv - 0.50) / 0.10) ** 2))
        eq_m = _smoothstep_np(0.45, 0.75, eq_band)
        # Panel seam grid (4 vertical meridians + 2 latitude seams)
        seam_u = np.exp(-((np.sin(uu * 4.0 * math.pi) / 0.09) ** 2))
        seam_v = np.exp(-(((vv - 0.28) / 0.022) ** 2)) + np.exp(-(((vv - 0.72) / 0.022) ** 2))
        seams = np.clip(seam_u + seam_v, 0.0, 1.0)

        dark_armor = np.clip(eq_m + 0.75 * seams, 0.0, 1.0)
        col = col * (1.0 - dark_armor)[..., None] + np.array([0.14, 0.15, 0.19]) * dark_armor[..., None]

        # Glowing cyan rectangular accent vents placed cleanly around top/bottom/equator!
        vent = np.zeros(uu.shape, dtype=np.float32)
        for vu, vv_c in [(0.25, 0.50), (0.75, 0.50), (0.50, 0.80), (0.50, 0.20)]:
            box = _smoothstep_np(0.085, 0.055, np.abs(uu - vu)) * _smoothstep_np(0.055, 0.030, np.abs(vv - vv_c))
            vent = np.maximum(vent, box)
        # Also a subtle glowing yellow ring halo on the front-facing hemisphere
        col[..., 0] = col[..., 0] * (1.0 - vent) + 0.08 * vent
        col[..., 1] = col[..., 1] * (1.0 - vent) + 0.90 * vent
        col[..., 2] = col[..., 2] * (1.0 - vent) + 1.00 * vent

        emi = np.zeros_like(col)
        emi[..., 0] = 0.05 * vent
        emi[..., 1] = 0.88 * vent
        emi[..., 2] = 1.00 * vent

        o_r = 0.28 + 0.16 * eq_m
        o_m = 0.04 + 0.22 * eq_m
        o_h = 0.52 - 0.14 * seams - 0.10 * eq_m + 0.08 * vent
        put_region(oname, col, o_r, o_m, 0.96, o_h, emi)

    # Raised circular yellow-rimmed drone lens bezels!
    for lname in ["lens_TL", "lens_BL", "lens_BR"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[lname])
        # Dark charcoal outer barrel -> blazing glowing circular yellow lens ring -> glowing optic core!
        ring_m = _smoothstep_np(0.45, 0.62, vv) * (1.0 - _smoothstep_np(0.84, 0.95, vv))
        core_m = _smoothstep_np(0.88, 0.96, vv)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 0.16 * (1.0 - ring_m) + 1.00 * ring_m
        col[..., 1] = 0.17 * (1.0 - ring_m) + 0.88 * ring_m
        col[..., 2] = 0.20 * (1.0 - ring_m) + 0.08 * ring_m
        col *= (1.0 - 0.72 * core_m)[..., None]

        emi = np.zeros_like(col)
        emi[..., 0] = 1.00 * ring_m + 0.48 * core_m
        emi[..., 1] = 0.86 * ring_m + 0.34 * core_m
        emi[..., 2] = 0.06 * ring_m
        put_region(lname, col, 0.24, 0.25 * (1.0 - ring_m), 0.96, 0.52 + 0.12 * ring_m, np.clip(emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # 13. OUTER & INNER NEON HOT-PINK LASER TRIANGLES!
    # -------------------------------------------------------------------------
    for tname in ["outer_tri_0", "outer_tri_1", "outer_tri_2", "inner_tri_0", "inner_tri_1", "inner_tri_2"]:
        x0, y0, x1, y1, uu, vv = _local_uv_grids(UV_REGIONS[tname])
        is_inner = tname.startswith("inner")
        # Radiant electric hot-pink laser core (blazing white-pink center highlight + neon magenta body!)
        pulse = 0.88 + 0.12 * np.sin(uu * 2.0 * math.pi)
        col = np.zeros((*uu.shape, 3), dtype=np.float32)
        col[..., 0] = 1.00
        col[..., 1] = 0.24 if not is_inner else 0.34
        col[..., 2] = 0.82 if not is_inner else 0.88
        emi = np.zeros_like(col)
        emi[..., 0] = 1.00 * pulse
        emi[..., 1] = (0.18 if not is_inner else 0.28) * pulse
        emi[..., 2] = (0.78 if not is_inner else 0.84) * pulse
        put_region(tname, col, 0.18, 0.0, 1.0, 0.50, np.clip(emi, 0.0, 1.0))

    # -------------------------------------------------------------------------
    # Convert Height Map -> Crisp Tangent-Space Normal Map (OpenGL +Y up)
    # -------------------------------------------------------------------------
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    strength = 2.6
    nx = -gx * strength
    ny = gy * strength  # PIL row-down -> OpenGL +Y up
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    normal = np.stack([nx * inv_len * 0.5 + 0.5, ny * inv_len * 0.5 + 0.5, nz * inv_len * 0.5 + 0.5], axis=-1)

    orm = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.04, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)

    paths = {
        "albedo": TEX_DIR / f"{ASSET_NAME}_albedo.png",
        "orm": TEX_DIR / f"{ASSET_NAME}_orm.png",
        "normal": TEX_DIR / f"{ASSET_NAME}_normal.png",
        "emissive": TEX_DIR / f"{ASSET_NAME}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(albedo, paths["albedo"])
    save_rgb(orm, paths["orm"])
    save_rgb(normal, paths["normal"])
    save_rgb(emissive, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (`M_OrbitRaver_B5`)
# ---------------------------------------------------------------------------
def build_material(obj: bpy.types.Object, tex_paths: dict[str, Path]) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=MATERIAL_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (560, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-440, 320)
    img_alb = bpy.data.images.load(str(tex_paths["albedo"]))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=AO -> glTF Material Output, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-440, 20)
    img_orm = bpy.data.images.load(str(tex_paths["orm"]))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-140, 20)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (220, -340)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-440, -280)
    img_nrm = bpy.data.images.load(str(tex_paths["normal"]))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-120, -280)
    nrm_node.inputs["Strength"].default_value = 1.0
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Vivid Neon Emissive Map (sRGB)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-440, -560)
    img_emi = bpy.data.images.load(str(tex_paths["emissive"]))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.65

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Export BLEND & GLB
# ---------------------------------------------------------------------------
def export_assets(obj: bpy.types.Object):
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
    )


# ---------------------------------------------------------------------------
# Run Official neon_preflight.py & Build Detailed metrics.json
# ---------------------------------------------------------------------------
def run_preflight_and_metrics():
    cmd = [
        PYTHON_EXE,
        str(PREFLIGHT_PY),
        str(GLB_PATH),
        "--model",
        MODEL_ID,
        "--expected-assemblies",
        str(EXPECTED_ASSEMBLIES),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    # Extract JSON block from stdout (Blender may print startup banner lines before '{')
    out_txt = res.stdout
    j_start = out_txt.find("{")
    assert j_start != -1, f"neon_preflight.py did not output JSON:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}"
    preflight = json.loads(out_txt[j_start:])
    PREFLIGHT_PATH.write_text(json.dumps(preflight, indent=2) + "\n")

    # Compute per-assembly breakdown from freshly re-imported GLB
    sys.path.insert(0, str(PREFLIGHT_PY.parent))
    import neon_preflight as npf
    from mathutils import bvhtree

    gltf, bin_data, _ = npf.parse_glb(str(GLB_PATH))
    prim = gltf["meshes"][0]["primitives"][0]
    pos_gltf = npf.read_accessor(gltf, bin_data, prim["attributes"]["POSITION"]).astype(np.float64)
    idx = npf.read_accessor(gltf, bin_data, prim["indices"]).astype(np.int64).reshape(-1, 3)
    V = np.column_stack([pos_gltf[:, 0], -pos_gltf[:, 2], pos_gltf[:, 1]])
    F = idx

    q = np.round(V * 1e5).astype(np.int64)
    _, uniq_idx, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    Fw = inv[F]
    parent = {}

    def find(x):
        while parent.get(x, x) != x:
            parent[x] = parent.get(parent[x], parent[x])
            x = parent[x]
        return x

    for tri in Fw:
        a, b, c = int(tri[0]), int(tri[1]), int(tri[2])
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
        rb, rc = find(b), find(c)
        if rb != rc:
            parent[rb] = rc

    shell_roots = [find(int(tri[0])) for tri in Fw]
    uniq_roots = sorted(set(shell_roots))
    root_to_id = {r: i for i, r in enumerate(uniq_roots)}
    tri_shell = [root_to_id[r] for r in shell_roots]
    n_shells = len(uniq_roots)

    bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in F], all_triangles=True)
    adj = {i: set() for i in range(n_shells)}
    for i, j in bvh.overlap(bvh):
        si, sj = tri_shell[i], tri_shell[j]
        if si != sj:
            adj[si].add(sj)
            adj[sj].add(si)

    seen = set()
    assemblies = []
    for s in range(n_shells):
        if s in seen:
            continue
        comp = []
        st = [s]
        seen.add(s)
        while st:
            cur = st.pop()
            comp.append(cur)
            for nb in adj[cur]:
                if nb not in seen:
                    seen.add(nb)
                    st.append(nb)
        comp_tris = [ti for ti, sh in enumerate(tri_shell) if sh in comp]
        pts = V[F[comp_tris]].reshape(-1, 3)
        cmin = pts.min(axis=0)
        cmax = pts.max(axis=0)
        assemblies.append({
            "shell_count": len(comp),
            "welded_shell_ids": sorted(comp),
            "triangles": len(comp_tris),
            "bbox_min_blender_xyz": [round(float(x), 5) for x in cmin],
            "bbox_max_blender_xyz": [round(float(x), 5) for x in cmax],
        })
    assemblies.sort(key=lambda a: a["triangles"], reverse=True)
    roles = [
        "main_figure_outer_laser_triangle_and_3_orbs (grounded on bottom-left orb Z=0.0; left hand resting on bottom-right orb)",
        "inner_floating_neon_pink_laser_triangle (designed concentric floating separation)",
    ]
    for idx_a, a in enumerate(assemblies):
        a["assembly_index"] = idx_a
        a["role"] = roles[idx_a] if idx_a < len(roles) else f"extra_assembly_{idx_a}"

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "gallery_id": 72,
        "display_name": "Lux Tripwire",
        "source_of_metrics": "fresh_raw_glb_parse_and_neon_preflight",
        "gltf_root_node_name": preflight["root_node_name"],
        "extras": preflight["extras"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "orbit_raver_shell",
        "triangles": preflight["triangles"],
        "raw_gltf_vertices": preflight["raw_vertices"],
        "welded_1e5_vertices": preflight["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight["welded_topology"]["welded_shells"],
        "materials": preflight["scene_counts"]["materials"],
        "material_names": [MATERIAL_NAME],
        "alpha_modes": preflight["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "bbox_min_blender_xyz": preflight["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight["bbox_max_blender"],
        "dimensions_blender_xyz": preflight["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "preflight_all_passed": preflight["all_passed"],
        "preflight_checks": preflight["checks"],
        "normals": preflight["normals"],
        "welded_topology": preflight["welded_topology"],
        "self_intersections": preflight["self_intersections"],
        "uvs": preflight["uvs"],
        "assemblies": preflight["assemblies"],
        "assembly_breakdown": assemblies,
        "comparison_vs_original": {
            "original_source": "collectibles.glb / /tmp/orbit_raver_original.blend (orbit_raver + orbit_raver_shell)",
            "original_triangles": 4526,
            "new_triangles": preflight["triangles"],
            "original_bbox_size_blender_xyz": [0.96175, 0.42228, 1.0],
            "new_bbox_size_blender_xyz": preflight["dims_blender"],
        },
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    return preflight, metrics, res.returncode


# ---------------------------------------------------------------------------
# Cycles CPU Khronos PBR Neutral Proof Sheet Renderer (Mandatory 5-Panel Color + Rec.709 Gray)
# ---------------------------------------------------------------------------
def _load_font(size: int, bold: bool = False):
    cands = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def _to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def _configure_cycles_studio(res_x: int, res_y: int, samples: int = 24):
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

    world = bpy.data.worlds.new("Neon_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)  # sRGB #808080
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.36, 0.36, 0.38, 1.0)
    bg_env.inputs["Strength"].default_value = 0.55

    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def _point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def _add_area_light(name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name=name, object_data=ld)
    bpy.context.collection.objects.link(lo)
    lo.location = Vector(loc)
    _point_at(lo, target)
    return lo


def _make_cam(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("ProofCam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("ProofCam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    _point_at(co, target)
    bpy.context.scene.camera = co
    return co


def _add_shelf_box(name, loc, dims, color_rgb=(0.20, 0.19, 0.24), roughness=0.80):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = dims
    m = bpy.data.materials.new(name + "_Mat")
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    o.data.materials.append(m)
    return o


def render_proof_sheet(tris: int):
    with tempfile.TemporaryDirectory(prefix="orbit_raver_proof_") as td:
        tmp = Path(td)
        PW, PH = 480, 480

        # 1. Re-import freshly exported GLB for studio views
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        _configure_cycles_studio(PW, PH, samples=24)

        tgt = (0.0, 0.0, 0.50)
        _add_area_light("Key",      (1.65, -2.25, 1.85), tgt, 125.0, 1.6, (1.0, 0.98, 0.96))
        _add_area_light("Fill",     (-1.90, -1.75, 1.30), tgt, 72.0,  2.0, (0.94, 0.96, 1.0))
        _add_area_light("BackRim",  (-1.20,  2.25, 1.75), tgt, 110.0, 1.7, (1.0, 0.98, 0.98))
        _add_area_light("SideFill", (2.10,   1.00, 1.15), tgt, 60.0,  1.6, (0.96, 0.97, 1.0))

        def snap(name, loc, target, lens=50.0, vfov_deg=None):
            cam = _make_cam(loc, target, lens=lens, vfov_deg=vfov_deg)
            p = tmp / f"{name}.png"
            bpy.context.scene.render.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            bpy.data.objects.remove(cam, do_unlink=True)
            with Image.open(p) as im:
                return im.convert("RGB").copy()

        # Matched Portrait 3/4 (matches orbit_raver.jpg framing & scale!)
        im_3q = snap("portrait_3q", (0.40, -1.56, 0.59), (0.0, 0.0, 0.50), lens=50.0)
        # Front -Y
        im_front = snap("front_y", (0.0, -1.64, 0.50), (0.0, 0.0, 0.50), lens=50.0)
        # Turned Side/Back Profile (shows depth, yellow puffer jacket back, bob hair, orb triangle separation!)
        im_profile = snap("turned_profile", (-1.34, 1.02, 0.56), (0.0, 0.0, 0.50), lens=50.0)

        # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75° vFOV, 2.0m stop): Original vs B5
        bpy.ops.wm.read_factory_settings(use_empty=True)
        # Load original blend meshes on the LEFT (-0.52m) if present
        orig_objs = []
        if ORIG_BLEND.exists():
            with bpy.data.libraries.load(str(ORIG_BLEND), link=False) as (df, dt):
                dt.objects = [n for n in df.objects if "orbit_raver" in n]
            for o in dt.objects:
                if o is not None and o.type == "MESH":
                    bpy.context.collection.objects.link(o)
                    o.location = (-0.54, 0.0, 0.48)
                    orig_objs.append(o)

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(GLB_PATH))
        b5_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        for o in b5_objs:
            o.location = (+0.54, 0.0, 0.48)

        _add_shelf_box("Shelf_Deck",   (0.0, 0.05, 0.45), (2.8, 0.85, 0.06), (0.20, 0.19, 0.24), 0.78)
        _add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.76), (2.8, 0.85, 0.06), (0.14, 0.13, 0.18), 0.80)
        _add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.10), (2.8, 0.05, 1.40), (0.16, 0.15, 0.21), 0.86)

        _configure_cycles_studio(PW, PH, samples=24)
        t_cart = (0.0, 0.0, 0.98)
        _add_area_light("Cart_Key",  (1.75, -2.20, 2.20), t_cart, 145.0, 1.6, (1.0, 0.98, 0.95))
        _add_area_light("Cart_Fill", (-1.95, -1.80, 1.70), t_cart, 90.0,  2.0, (0.94, 0.96, 1.0))
        _add_area_light("Cart_Rim",  (0.0,   1.80, 2.05), t_cart, 95.0,  1.6, (1.0, 0.99, 0.98))

        im_cart_raw = snap("bopis_cart", (0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)

        def annotate_cart(im: Image.Image, left_lbl: str, right_lbl: str) -> Image.Image:
            out = im.copy()
            dr = ImageDraw.Draw(out)
            f = _load_font(12, bold=True)
            for txt, cx in [(left_lbl, int(PW * 0.27)), (right_lbl, int(PW * 0.73))]:
                bb = dr.textbbox((0, 0), txt, font=f)
                tw, th = bb[2] - bb[0], bb[3] - bb[1]
                x0 = cx - tw // 2 - 7
                y0 = PH - th - 16
                dr.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(140, 118, 168))
                dr.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 228), font=f)
            return out

        im_cart_col = annotate_cart(im_cart_raw, "LEFT: Original (4526t)", f"RIGHT: B5 ({tris}t)")
        im_cart_gray = annotate_cart(_to_rec709_gray(im_cart_raw), "LEFT: Original (Luma)", f"RIGHT: B5 (Luma)")

        with Image.open(REF_IMG_PATH) as rim:
            im_ref = rim.convert("RGB").resize((PW, PH), Image.Resampling.LANCZOS)

        # Compose 2x5 Proof Sheet (Top: Color | Bottom: Rec.709 Grayscale)
        rows = [
            [
                (im_ref,      "1. Gallery Ref (orbit_raver.jpg)"),
                (im_3q,       f"2. Matched Portrait 3/4 ({tris} tris)"),
                (im_front,    "3. Front (-Y Hero Silhouette)"),
                (im_profile,  "4. Turned Side/Back Profile"),
                (im_cart_col, "5. BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)"),
            ],
            [
                (_to_rec709_gray(im_ref),     "1. Gallery Ref (Rec.709 Gray)"),
                (_to_rec709_gray(im_3q),      "2. Matched Portrait 3/4 (Gray)"),
                (_to_rec709_gray(im_front),   "3. Front -Y (Rec.709 Gray)"),
                (_to_rec709_gray(im_profile), "4. Turned Side/Back (Gray)"),
                (im_cart_gray,                "5. BOPIS Cart Pickup (Gray)"),
            ],
        ]

        title_h = 68
        label_h = 30
        pad = 10
        badge_w = 36
        n_rows, n_cols = 2, 5
        total_w = badge_w + pad + n_cols * (PW + pad)
        total_h = title_h + pad + n_rows * (label_h + PH + pad)

        canvas = Image.new("RGB", (total_w, total_h), (24, 20, 32))
        draw = ImageDraw.Draw(canvas)
        f_title = _load_font(22, bold=True)
        f_sub = _load_font(13, bold=False)
        f_lbl = _load_font(13, bold=True)
        f_badge = _load_font(13, bold=True)

        draw.rectangle([0, 0, total_w, title_h], fill=(34, 22, 48))
        draw.line([(0, title_h - 1), (total_w, title_h - 1)], fill=(195, 76, 175), width=2)
        draw.text(
            (16, 10),
            f"Lux Tripwire (`orbit_raver`, Gallery 72) — Neon Batch 5 Production Proof Sheet",
            fill=(255, 244, 210),
            font=f_title,
        )
        draw.text(
            (16, 40),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · 24 spp · {tris} tris · 1 OPAQUE Mat (M_OrbitRaver_B5) · 4x1K PNGs · expected_assemblies={EXPECTED_ASSEMBLIES} (Outer Triangle+Figure vs Floating Inner Triangle)",
            fill=(212, 196, 228),
            font=f_sub,
        )

        badges = [("COLOR", (88, 34, 92)), ("GRAYSCALE (Rec.709)", (58, 58, 66))]
        for r_idx, row in enumerate(rows):
            y0 = title_h + pad + r_idx * (label_h + PH + pad)
            btxt, bcol = badges[r_idx]
            draw.rectangle([4, y0, badge_w - 4, y0 + label_h + PH], fill=bcol)
            ti = Image.new("RGBA", (label_h + PH, badge_w - 8), (0, 0, 0, 0))
            td = ImageDraw.Draw(ti)
            bb = td.textbbox((0, 0), btxt, font=f_badge)
            td.text(((label_h + PH - (bb[2] - bb[0])) // 2, (badge_w - 8 - (bb[3] - bb[1])) // 2 - 1), btxt, fill=(255, 244, 228, 255), font=f_badge)
            rot = ti.rotate(90, expand=True)
            canvas.paste(rot, (4, y0), rot)

            for c_idx, (im, lbl) in enumerate(row):
                x0 = badge_w + pad + c_idx * (PW + pad)
                draw.rectangle([x0, y0, x0 + PW, y0 + label_h], fill=(44, 34, 56))
                draw.text((x0 + 10, y0 + 7), lbl, fill=(246, 238, 252), font=f_lbl)
                canvas.paste(im, (x0, y0 + label_h))
                draw.rectangle([x0, y0, x0 + PW - 1, y0 + label_h + PH - 1], outline=(96, 78, 118), width=1)

        canvas.save(PROOF_PATH, format="PNG")
        print(f"[Proof] Saved {PROOF_PATH} ({total_w}x{total_h})")


def main():
    print("=== Building Lux Tripwire (orbit_raver, Neon Batch 5) ===")
    tex_paths = generate_textures()
    print("[1/4] Generated 4x1K PBR textures in", TEX_DIR)

    obj = build_orbit_raver_mesh()
    build_material(obj, tex_paths)
    export_assets(obj)
    print(f"[2/4] Exported {GLB_PATH.name} and {BLEND_PATH.name}")

    preflight, metrics, rc = run_preflight_and_metrics()
    print(f"[3/4] neon_preflight.py exit={rc}, all_passed={preflight['all_passed']}")
    print("      triangles:", preflight["triangles"], "dims:", preflight["dims_blender"])
    print("      checks:", json.dumps(preflight["checks"]))
    if not preflight["all_passed"]:
        print("PREFLIGHT REPORT:\n", json.dumps(preflight, indent=2))
        sys.exit(1)

    render_proof_sheet(preflight["triangles"])
    print("[4/4] Done! All deliverables generated and 12/12 preflight checks PASSED.")


if __name__ == "__main__":
    main()
