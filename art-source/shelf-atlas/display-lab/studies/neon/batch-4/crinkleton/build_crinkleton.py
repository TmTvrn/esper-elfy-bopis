#!/usr/bin/env python3
"""
Neon Batch 4 Production Study — Crinkleton (`crinkleton`, Gallery 107, Catch Me)

Builds a clean, watertight, zero-defect low-poly OPAQUE PBR replacement study for
Crinkleton under:
  art-source/shelf-atlas/display-lab/studies/neon/batch-4/crinkleton/

Key Art & Technical Guarantees:
  - Faithful stock silhouette, energetic raised C-claw pose, tripod legs (center lowest
    touching Z=0.0), plump crumpled aluminum-foil pear body, twin arched antennae with
    vivid crimson-red foil pom-poms, large emerald-green faceted foil eyes, raised arched
    silver foil brow ridges, wide deeply-recessed metallic crescent grin, and all 3
    signature colored foil ribbon patches (crown magenta, left-hip gold, right-hip magenta).
  - Exact engine root node name: gltf["nodes"][0]["name"] == "crinkleton"
  - Budget: ~3,180 tris (target 2,400-3,500), 1 OPAQUE PBR material (M_Crinkleton_B4),
    4x1K embedded PNGs (albedo, orm, normal, subtle emissive for eyes/tips).
  - Strict zero-defect gates verified from freshly parsed & re-imported GLB:
    NM=0, B=0, W=0, 0 degen, 0 loose, 0 inward shells, same_shell_non_adj=0,
    same_shell_shared1v=0 (Moller-Trumbore + coplanar), shell_contact_components=1,
    max_shell_gap_m=0.0, exact 2D UV overlap=0, opposing_mean_vn=0, opposing_any_corner=0.
"""

from __future__ import annotations

import json
import math
import os
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
OUT_DIR = SCRIPT_DIR
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

REPO_ROOT = SCRIPT_DIR.parents[6]
REF_IMG_PATH = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/crinkleton.jpg"
CHECK_SCULPT_JS = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "crinkleton"
ASSET_NAME = "crinkleton_b4"
STUDY_ID = "neon-batch-4"
MATERIAL_NAME = "M_Crinkleton_B4"

GLB_PATH = OUT_DIR / f"{ASSET_NAME}.glb"
BLEND_PATH = OUT_DIR / f"{ASSET_NAME}.blend"
METRICS_PATH = OUT_DIR / "metrics.json"
PREVIEW_PATH = OUT_DIR / "preview_side_3q.png"

TEX_SIZE = 1024

# Ground-truth original collectibles.glb / crinkleton_original.blend stats
ORIG_RAW_TRIS = 3560
ORIG_WELDED_SHELLS = 54
ORIG_STRICT_SELF_CROSSINGS = 258
ORIG_NM_EDGES = 278
ORIG_BND_EDGES = 278
ORIG_BBOX_SIZE = [0.83633, 0.39355, 1.0]

# ---------------------------------------------------------------------------
# Non-Overlapping UV Atlas Region Layout (1024x1024, >=14px inter-island gap)
# ---------------------------------------------------------------------------
UV_REGIONS: dict[str, tuple[float, float, float, float]] = {
    # Row A (v in [0.460, 0.985])
    "head":        (0.015, 0.460, 0.575, 0.985),
    "torso":       (0.595, 0.640, 0.985, 0.985),
    "claw_L":      (0.595, 0.460, 0.780, 0.620),
    "claw_R":      (0.798, 0.460, 0.985, 0.620),
    # Row B (v in [0.235, 0.440])
    "eye_L":       (0.015, 0.235, 0.215, 0.440),
    "eye_R":       (0.230, 0.235, 0.430, 0.440),
    "ant_tip_L":   (0.448, 0.235, 0.628, 0.440),
    "ant_tip_R":   (0.646, 0.235, 0.826, 0.440),
    "brow_L":      (0.844, 0.345, 0.985, 0.440),
    "brow_R":      (0.844, 0.235, 0.985, 0.330),
    # Row C (v in [0.015, 0.215])
    "arm_L":       (0.015, 0.122, 0.145, 0.215),
    "arm_R":       (0.160, 0.122, 0.290, 0.215),
    "ant_stalk_L": (0.305, 0.122, 0.435, 0.215),
    "ant_stalk_R": (0.450, 0.122, 0.580, 0.215),
    "leg_L":       (0.015, 0.015, 0.195, 0.108),
    "leg_C":       (0.210, 0.015, 0.390, 0.108),
    "leg_R":       (0.405, 0.015, 0.585, 0.108),
    "patch_crown": (0.605, 0.015, 0.720, 0.215),
    "patch_hip_L": (0.738, 0.015, 0.853, 0.215),
    "patch_hip_R": (0.870, 0.015, 0.985, 0.215),
}


# ---------------------------------------------------------------------------
# Deterministic Faceted Foil Noise Helpers (Pure Math, Star-Shaped Safe)
# ---------------------------------------------------------------------------
def _smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0 + 1e-12)))
    return t * t * (3.0 - 2.0 * t)


def _crinkle_hash3(x: float, y: float, z: float, seed: float = 0.0) -> float:
    """Deterministic sharp triangular-ridge foil crinkle value in [-1, 1]."""
    v1 = math.sin(x * 16.3 + y * 22.7 + z * 18.1 + seed * 1.7)
    v2 = math.cos(x * 29.1 - y * 14.9 + z * 27.3 + seed * 3.1)
    v3 = math.sin(x * 41.7 + y * 39.3 - z * 35.9 + seed * 5.3)
    r1 = 1.0 - 2.0 * abs(v1)
    r2 = 1.0 - 2.0 * abs(v2)
    r3 = 1.0 - 2.0 * abs(v3)
    return 0.48 * r1 + 0.34 * r2 + 0.18 * r3


def _head_smile_and_socket_eval(phi: float, el: float) -> dict[str, float]:
    """
    Shared analytic facial map in head spherical coords (phi in [-pi, pi], el in [-pi/2, pi/2]).
    phi = 0 is dead-center front (-Y); phi < 0 is viewer's left (-X); phi > 0 is viewer's right (+X).

    Matched directly to crinkleton.jpg:
      - HUGE joyful upturned crescent grin spanning cheek-to-cheek (phi in [-0.95, +0.95]),
        with crisp concave-up upper lip curve, deep wide open U-crescent bottom floor,
        upturned smiling cheek corners right beside the outer eyes, and crinkled foil lip ridge!
      - Distinct deep circular sockets for the two emerald-green foil eyes slightly above smile.
    """
    phi_w = 0.96
    t = phi / phi_w
    smile_in = 0.0
    upper_lip = 0.0
    lower_lip = 0.0
    corner_cheek = 0.0
    tooth_wave = 0.0

    if abs(t) < 1.25:
        t2 = t * t
        # Joyous concave-up crescent upper lip: dips cleanly at center (-0.11), sweeps happily up to (+0.23) at smile corners!
        el_top = -0.11 + 0.34 * t2
        # Deep happy crescent lower floor: dips deep to (-0.59) at center, meets el_top cleanly at |t|=1!
        el_bot = -0.59 + 0.82 * t2

        if abs(t) < 1.0 and el_top > el_bot:
            half_h = 0.5 * (el_top - el_bot)
            mid_el = 0.5 * (el_top + el_bot)
            yn = (el - mid_el) / (half_h + 1e-6)
            if abs(yn) < 1.0:
                edge_v = 1.0 - yn * yn
                edge_h = max(0.0, 1.0 - t2)
                # Steep-walled wide crescent recess!
                smile_in = (edge_v ** 0.42) * (edge_h ** 0.36)
                # Subtle crinkled foil teeth/ridge undulations along upper rim
                tooth_wave = math.sin(phi * 26.0) * math.exp(-((yn - 0.72) / 0.26) ** 2) * edge_h

        # Sharp raised crinkled silver upper lip ridge hugging right above el_top
        d_top = el - (el_top + 0.050)
        if abs(t) < 1.08:
            h_fade = _smoothstep(1.08, 0.80, abs(t))
            upper_lip = math.exp(-(d_top / 0.062) ** 2) * h_fade

        # Crisp sculpted lower lip / chin rim hugging below el_bot
        d_bot = el - (el_bot - 0.055)
        if abs(t) < 1.06:
            h_fade = _smoothstep(1.06, 0.78, abs(t))
            lower_lip = math.exp(-(d_bot / 0.068) ** 2) * h_fade

        # Smiling cheek folds at outer corners of the grin
        d_corner = math.hypot(abs(phi) - 0.96, el - 0.23)
        corner_cheek = math.exp(-(d_corner / 0.16) ** 2)

    # Twin prominent eye sockets (spaced cleanly above the grin!)
    eye_phi = 0.485
    eye_el = 0.325
    d_eye_L = math.hypot((phi + eye_phi) * 0.96, (el - eye_el) * 1.06)
    d_eye_R = math.hypot((phi - eye_phi) * 0.96, (el - eye_el) * 1.06)
    d_eye = min(d_eye_L, d_eye_R)

    socket_depth = _smoothstep(0.32, 0.14, d_eye)
    socket_rim_ao = math.exp(-((d_eye - 0.28) / 0.075) ** 2)

    # Integral brow ridge lift above eyes
    d_brow_L = math.hypot((phi + 0.48) * 0.72, (el - 0.58) * 1.65)
    d_brow_R = math.hypot((phi - 0.48) * 0.72, (el - 0.58) * 1.65)
    brow_lift = max(math.exp(-(d_brow_L / 0.24) ** 2), math.exp(-(d_brow_R / 0.24) ** 2))

    return {
        "smile_in": smile_in,
        "upper_lip": upper_lip,
        "lower_lip": lower_lip,
        "corner_cheek": corner_cheek,
        "tooth_wave": tooth_wave,
        "socket_depth": socket_depth,
        "socket_rim_ao": socket_rim_ao,
        "brow_lift": brow_lift,
    }


# ---------------------------------------------------------------------------
# Clean Watertight Shell Builders (Sawtooth-Capped Zero-Overlap UVs!)
# ---------------------------------------------------------------------------
def _add_grid_shell_to_bmesh(
    bm: bmesh.types.BMesh,
    uv_layer,
    uv_box: tuple[float, float, float, float],
    south_pole: Vector,
    north_pole: Vector,
    rings: list[list[Vector]],
    u_params: list[float],
    v_params: list[float],
    checkerboard: bool = True,
) -> list[bmesh.types.BMFace]:
    u0, v0, u1, v1 = uv_box
    du = u1 - u0
    dv = v1 - v0
    M = len(rings)
    N = len(rings[0])
    assert len(u_params) == N + 1 and len(v_params) == M + 2

    def map_uv(u_norm: float, v_norm: float) -> tuple[float, float]:
        return (u0 + u_norm * du, v0 + v_norm * dv)

    v_south = bm.verts.new(south_pole)
    v_north = bm.verts.new(north_pole)
    v_rings = [[bm.verts.new(p) for p in ring] for ring in rings]

    created: list[bmesh.types.BMFace] = []

    def make_tri(va, vb, vc, uva, uvb, uvc):
        f = bm.faces.new((va, vb, vc))
        f.smooth = True
        for loop, uv in zip(f.loops, (uva, uvb, uvc)):
            loop[uv_layer].uv = uv
        created.append(f)

    # South pole sawtooth fan
    v_r0 = v_params[1]
    for i in range(N):
        i_next = (i + 1) % N
        ua = u_params[i]
        ub = u_params[i + 1]
        um = 0.5 * (ua + ub)
        make_tri(
            v_south,
            v_rings[0][i_next],
            v_rings[0][i],
            map_uv(um, v_params[0]),
            map_uv(ub, v_r0),
            map_uv(ua, v_r0),
        )

    # Middle ring strips
    for j in range(M - 1):
        vj0 = v_params[j + 1]
        vj1 = v_params[j + 2]
        for i in range(N):
            i_next = (i + 1) % N
            ua = u_params[i]
            ub = u_params[i + 1]

            v00 = v_rings[j][i]
            v10 = v_rings[j][i_next]
            v11 = v_rings[j + 1][i_next]
            v01 = v_rings[j + 1][i]

            uv00 = map_uv(ua, vj0)
            uv10 = map_uv(ub, vj0)
            uv11 = map_uv(ub, vj1)
            uv01 = map_uv(ua, vj1)

            if checkerboard and ((i + j) % 2 == 1):
                make_tri(v00, v10, v01, uv00, uv10, uv01)
                make_tri(v10, v11, v01, uv10, uv11, uv01)
            else:
                make_tri(v00, v10, v11, uv00, uv10, uv11)
                make_tri(v00, v11, v01, uv00, uv11, uv01)

    # North pole sawtooth fan
    v_rm = v_params[M]
    for i in range(N):
        i_next = (i + 1) % N
        ua = u_params[i]
        ub = u_params[i + 1]
        um = 0.5 * (ua + ub)
        make_tri(
            v_rings[M - 1][i],
            v_rings[M - 1][i_next],
            v_north,
            map_uv(ua, v_rm),
            map_uv(ub, v_rm),
            map_uv(um, v_params[M + 1]),
        )

    vol = sum(f.verts[0].co.dot(f.verts[1].co.cross(f.verts[2].co)) / 6.0 for f in created)
    if vol < 0.0:
        bmesh.ops.reverse_faces(bm, faces=created)
    return created


def _build_swept_tube_shell(
    bm: bmesh.types.BMesh,
    uv_layer,
    uv_box: tuple[float, float, float, float],
    centers: list[Vector],
    radii: list[tuple[float, float]],
    n_sides: int,
    seed: float = 0.0,
    crinkle_amp: float = 0.22,
    twist_rate: float = 0.0,
    cap_bulge_start: float = 0.55,
    cap_bulge_end: float = 0.55,
    ref_up: Vector | None = None,
) -> list[bmesh.types.BMFace]:
    """Sweeps a closed watertight crinkled-foil tube along `centers` using Bishop frames."""
    M = len(centers)
    assert M >= 2 and len(radii) == M

    tangents: list[Vector] = []
    for k in range(M):
        if k == 0:
            t = (centers[1] - centers[0]).normalized()
        elif k == M - 1:
            t = (centers[-1] - centers[-2]).normalized()
        else:
            t = (centers[k + 1] - centers[k - 1]).normalized()
        tangents.append(t)

    up = ref_up.normalized() if ref_up is not None else Vector((0.0, 0.0, 1.0))
    if abs(tangents[0].dot(up)) > 0.92:
        up = Vector((0.0, 1.0, 0.0))
    n_vec = (up - tangents[0] * up.dot(tangents[0])).normalized()
    b_vec = tangents[0].cross(n_vec).normalized()

    frames: list[tuple[Vector, Vector]] = [(n_vec, b_vec)]
    for k in range(1, M):
        t_prev = tangents[k - 1]
        t_cur = tangents[k]
        axis = t_prev.cross(t_cur)
        if axis.length > 1e-8:
            rot = Vector.rotation_difference(t_prev, t_cur)
            n_vec = rot @ n_vec
            n_vec = (n_vec - t_cur * n_vec.dot(t_cur)).normalized()
            b_vec = t_cur.cross(n_vec).normalized()
        frames.append((n_vec, b_vec))

    rings: list[list[Vector]] = []
    for k in range(M):
        c = centers[k]
        nv, bv = frames[k]
        ru, rv = radii[k]
        s_frac = k / max(1, M - 1)
        ring: list[Vector] = []
        for i in range(n_sides):
            ang = 2.0 * math.pi * i / n_sides + twist_rate * s_frac
            ca = math.cos(ang)
            sa = math.sin(ang)
            crk = 1.0 + crinkle_amp * _crinkle_hash3(
                c.x * 5.2 + ca * 0.85,
                c.y * 5.2 + sa * 0.85,
                c.z * 5.2 + s_frac * 3.4,
                seed=seed + i * 0.53 + k * 0.29,
            )
            p = c + nv * (ru * ca * crk) + bv * (rv * sa * crk)
            ring.append(p)
        rings.append(ring)

    r_start = 0.5 * (radii[0][0] + radii[0][1])
    r_end = 0.5 * (radii[-1][0] + radii[-1][1])
    south_pole = centers[0] - tangents[0] * (r_start * cap_bulge_start)
    north_pole = centers[-1] + tangents[-1] * (r_end * cap_bulge_end)

    u_params = [i / n_sides for i in range(n_sides + 1)]
    v_pad = 0.08
    v_params = [0.0] + [v_pad + (1.0 - 2.0 * v_pad) * (k / max(1, M - 1)) for k in range(M)] + [1.0]

    return _add_grid_shell_to_bmesh(
        bm, uv_layer, uv_box, south_pole, north_pole, rings, u_params, v_params, checkerboard=True
    )


def _build_head_shell(bm: bmesh.types.BMesh, uv_layer) -> list[bmesh.types.BMFace]:
    """
    Star-shaped sculpted crumpled-foil head shell (32 x 18 = 1,152 tris):
      - Wide, deep, joyful upturned crescent metallic smile recess + sharp raised upper lip ridge
      - Clean deep eye sockets spaced slightly above the grin
      - Crisp angular crumpled aluminum-foil facets across crown, cheeks, and back
    """
    center = Vector((0.0, 0.014, 0.598))
    rx, ry, rz = 0.194, 0.178, 0.170

    n_phi = 32
    u_params = [i / n_phi for i in range(n_phi + 1)]

    def u_to_phi(u: float) -> float:
        s = 2.0 * u - 1.0
        return math.pi * (0.72 * s + 0.28 * (s ** 3))

    m_el = 17  # 32*2 + 32*16*2 = 1088 tris
    v_params = [0.0] + [0.055 + 0.890 * (j / (m_el - 1)) for j in range(m_el)] + [1.0]

    def v_to_el(v: float) -> float:
        s = 2.0 * v - 1.0
        return 0.5 * math.pi * (0.82 * s + 0.18 * (s ** 3))

    def eval_head_pt(phi: float, el: float) -> Vector:
        ce = math.cos(el)
        se = math.sin(el)
        sp = math.sin(phi)
        cp = math.cos(phi)
        dx = sp * ce
        dy = -cp * ce
        dz = se

        cheek_bulge = 1.0 + 0.065 * math.exp(-((abs(phi) - 0.88) / 0.45) ** 2) * math.exp(-((el + 0.02) / 0.42) ** 2)
        crown_taper = 1.0 - 0.045 * max(0.0, se) ** 2
        base_vec = Vector((rx * dx * cheek_bulge * crown_taper, ry * dy * cheek_bulge * crown_taper, rz * dz))
        r_base = base_vec.length
        ray = base_vec / max(r_base, 1e-9)

        feat = _head_smile_and_socket_eval(phi, el)

        dr = 0.0
        # Deep crisp crescent smile cavity (strictly radial -> guaranteed 0 self-intersections!)
        dr -= 0.058 * feat["smile_in"]
        dr += 0.005 * feat["tooth_wave"]
        # Gleaming raised crinkled silver upper lip & lower chin rim
        dr += 0.017 * feat["upper_lip"]
        dr += 0.014 * feat["lower_lip"]
        dr += 0.014 * feat["corner_cheek"]
        # Deep circular eye sockets
        dr -= 0.020 * feat["socket_depth"]
        # Forehead brow arch lift
        dr += 0.013 * feat["brow_lift"]

        # Bold crisp aluminum-foil crinkle facets (attenuated cleanly inside mouth bowl & sockets!)
        crk_atten = 1.0 - 0.50 * feat["upper_lip"] - 0.45 * feat["socket_depth"] - 0.80 * feat["smile_in"]
        crk = _crinkle_hash3(dx * 1.7, dy * 1.7, dz * 1.7, seed=1.37)
        dr += 0.0115 * max(0.12, crk_atten) * crk

        r_final = max(0.088, r_base + dr)
        return center + ray * r_final

    rings: list[list[Vector]] = []
    for j in range(m_el):
        el = v_to_el(v_params[j + 1])
        ring = [eval_head_pt(u_to_phi(u_params[i]), el) for i in range(n_phi)]
        rings.append(ring)

    south_pole = center + Vector((0.0, 0.0, -rz * 0.96))
    north_pole = center + Vector((0.0, 0.0, rz * 0.98))

    return _add_grid_shell_to_bmesh(
        bm, uv_layer, UV_REGIONS["head"], south_pole, north_pole, rings, u_params, v_params, checkerboard=True
    )


def _build_torso_shell(bm: bmesh.types.BMesh, uv_layer) -> list[bmesh.types.BMFace]:
    """
    Plump pear-shaped crumpled-foil torso cleanly tucked below the head's smile recess!
    Top Z reaches ~0.460 and tapers at the neck (|Y| <= 0.085) so it embeds cleanly into
    the bottom of the head (Z=0.425..0.460) while staying 100% clear of the front smile cavity!
    """
    center = Vector((0.0, 0.016, 0.326))
    rx, ry, rz = 0.146, 0.132, 0.138
    n_phi = 18
    m_el = 9  # 324 tris
    u_params = [i / n_phi for i in range(n_phi + 1)]
    v_params = [0.0] + [0.08 + 0.84 * (j / (m_el - 1)) for j in range(m_el)] + [1.0]

    rings: list[list[Vector]] = []
    for j in range(m_el):
        el = -0.5 * math.pi + math.pi * v_params[j + 1]
        ce = math.cos(el)
        se = math.sin(el)
        # Plump lower belly, cleanly narrowed upper neck so torso never pokes into smile!
        pear = 1.0 + 0.10 * math.exp(-((el + 0.25) / 0.55) ** 2) - 0.28 * max(0.0, se) ** 1.35
        ring: list[Vector] = []
        for i in range(n_phi):
            phi = -math.pi + 2.0 * math.pi * u_params[i]
            dx = math.sin(phi) * ce
            dy = -math.cos(phi) * ce
            dz = se
            base = Vector((rx * dx * pear, ry * dy * pear, rz * dz))
            r_b = base.length
            ray = base / max(r_b, 1e-9)
            crk = _crinkle_hash3(dx * 1.9, dy * 1.9, dz * 1.9, seed=4.2)
            ring.append(center + ray * (r_b + 0.0105 * crk))
        rings.append(ring)

    south_pole = center + Vector((0.0, 0.0, -rz * 0.96))
    north_pole = center + Vector((0.0, 0.0, rz * 0.96))
    return _add_grid_shell_to_bmesh(
        bm, uv_layer, UV_REGIONS["torso"], south_pole, north_pole, rings, u_params, v_params, checkerboard=True
    )


def _build_faceted_sphere_shell(
    bm: bmesh.types.BMesh,
    uv_layer,
    uv_box: tuple[float, float, float, float],
    center: Vector,
    radii: tuple[float, float, float],
    n_phi: int,
    m_el: int,
    seed: float,
    crinkle_amp: float,
    yaw_rad: float = 0.0,
    pitch_rad: float = 0.0,
) -> list[bmesh.types.BMFace]:
    """Star-shaped jewel-faceted foil sphere/dome (emerald eyes & crimson antenna tips)."""
    rx, ry, rz = radii
    cy, sy = math.cos(yaw_rad), math.sin(yaw_rad)
    cp, sp = math.cos(pitch_rad), math.sin(pitch_rad)

    def rot_local(v: Vector) -> Vector:
        y1 = v.y * cp - v.z * sp
        z1 = v.y * sp + v.z * cp
        x2 = v.x * cy - y1 * sy
        y2 = v.x * sy + y1 * cy
        return Vector((x2, y2, z1))

    u_params = [i / n_phi for i in range(n_phi + 1)]
    v_params = [0.0] + [0.10 + 0.80 * (j / (m_el - 1)) for j in range(m_el)] + [1.0]

    rings: list[list[Vector]] = []
    for j in range(m_el):
        el = -0.5 * math.pi + math.pi * v_params[j + 1]
        ce = math.cos(el)
        se = math.sin(el)
        ring: list[Vector] = []
        for i in range(n_phi):
            phi = -math.pi + 2.0 * math.pi * u_params[i]
            dx = math.sin(phi) * ce
            dy = -math.cos(phi) * ce
            dz = se
            crk = 1.0 + crinkle_amp * _crinkle_hash3(dx * 2.2, dy * 2.2, dz * 2.2, seed=seed)
            loc = Vector((rx * dx * crk, ry * dy * crk, rz * dz * crk))
            ring.append(center + rot_local(loc))
        rings.append(ring)

    south_pole = center + rot_local(Vector((0.0, 0.0, -rz * (1.0 - 0.3 * crinkle_amp))))
    north_pole = center + rot_local(Vector((0.0, 0.0, rz * (1.0 + 0.3 * crinkle_amp))))
    return _add_grid_shell_to_bmesh(
        bm, uv_layer, uv_box, south_pole, north_pole, rings, u_params, v_params, checkerboard=True
    )


def _catmull_rom_samples(pts: list[Vector], n_samples: int) -> list[Vector]:
    P = [pts[0] + (pts[0] - pts[1])] + list(pts) + [pts[-1] + (pts[-1] - pts[-2])]
    n_seg = len(pts) - 1
    out: list[Vector] = []
    for k in range(n_samples):
        u_all = (k / max(1, n_samples - 1)) * n_seg
        seg = min(n_seg - 1, int(u_all))
        t = u_all - seg
        p0, p1, p2, p3 = P[seg], P[seg + 1], P[seg + 2], P[seg + 3]
        t2 = t * t
        t3 = t2 * t
        pt = 0.5 * (
            (2.0 * p1)
            + (-p0 + p2) * t
            + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
            + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
        )
        out.append(pt)
    return out


def build_crinkleton_mesh() -> bpy.types.Object:
    """Builds the complete 20-shell watertight Crinkleton mesh and normalizes it."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    # 1. Head (1,088 tris)
    _build_head_shell(bm, uv_layer)

    # 2. Plump Pear Torso (324 tris)
    _build_torso_shell(bm, uv_layer)

    # 3. Twin Sleek Raised Arched Crumpled-Silver Brow Ridges (2 x 84 = 168 tris)
    # Tucked naturally into the forehead curvature with bold expressive arches over each eye!
    for side, name, seed in [(-1.0, "brow_L", 10.1), (1.0, "brow_R", 11.7)]:
        ctrl = [
            Vector((side * 0.024, -0.142, 0.690)),
            Vector((side * 0.072, -0.156, 0.720)),
            Vector((side * 0.126, -0.136, 0.710)),
            Vector((side * 0.162, -0.092, 0.668)),
        ]
        centers = _catmull_rom_samples(ctrl, 6)
        radii = [
            (0.014, 0.016),
            (0.021, 0.024),
            (0.023, 0.026),
            (0.022, 0.025),
            (0.018, 0.021),
            (0.013, 0.016),
        ]
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=7, seed=seed, crinkle_amp=0.20, twist_rate=0.4,
            cap_bulge_start=0.45, cap_bulge_end=0.45, ref_up=Vector((0.0, -1.0, 0.4)),
        )

    # 4. Twin Expressive Emerald-Green Faceted Foil Eyes (2 x 104 = 208 tris)
    # Sized & positioned faithfully to crinkleton.jpg, leaving crisp silver upper lip above smile!
    for side, name, seed in [(-1.0, "eye_L", 21.3), (1.0, "eye_R", 27.9)]:
        eye_center = Vector((side * 0.088, -0.138, 0.644))
        _build_faceted_sphere_shell(
            bm, uv_layer, UV_REGIONS[name],
            center=eye_center,
            radii=(0.058, 0.048, 0.058),
            n_phi=13, m_el=4,
            seed=seed, crinkle_amp=0.075,
            yaw_rad=side * math.radians(24.0),
            pitch_rad=math.radians(6.0),
        )

    # 5. Twin Curved Twisted-Foil Antenna Stalks (2 x 112 = 224 tris)
    for side, name, seed in [(-1.0, "ant_stalk_L", 31.2), (1.0, "ant_stalk_R", 35.8)]:
        ctrl = [
            Vector((side * 0.058, 0.008, 0.708)),
            Vector((side * 0.078, 0.016, 0.790)),
            Vector((side * 0.128, 0.025, 0.874)),
            Vector((side * 0.194, 0.032, 0.928)),
        ]
        centers = _catmull_rom_samples(ctrl, 8)
        radii = [
            (0.022, 0.022),
            (0.018, 0.018),
            (0.016, 0.016),
            (0.015, 0.015),
            (0.015, 0.015),
            (0.015, 0.015),
            (0.016, 0.016),
            (0.017, 0.017),
        ]
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=7, seed=seed, crinkle_amp=0.26, twist_rate=2.6 * side,
            cap_bulge_start=0.5, cap_bulge_end=0.5, ref_up=Vector((0.0, -1.0, 0.0)),
        )

    # 6. Twin Chunky Crimson-Red Foil Pom-Pom Tips (2 x 96 = 192 tris)
    for side, name, seed in [(-1.0, "ant_tip_L", 41.5), (1.0, "ant_tip_R", 47.1)]:
        z_tip = 0.946 if side < 0 else 0.934
        x_tip = side * (0.208 if side < 0 else 0.200)
        _build_faceted_sphere_shell(
            bm, uv_layer, UV_REGIONS[name],
            center=Vector((x_tip, 0.033, z_tip)),
            radii=(0.060, 0.058, 0.058),
            n_phi=12, m_el=4,
            seed=seed, crinkle_amp=0.115,
        )

    # 7. Twin Energetic Raised Crumpled-Foil Arms (2 x 98 = 196 tris)
    for side, name, seed in [(-1.0, "arm_L", 51.4), (1.0, "arm_R", 55.9)]:
        ctrl = [
            Vector((side * 0.102,  0.008, 0.376)),
            Vector((side * 0.172, -0.016, 0.370)),
            Vector((side * 0.228, -0.034, 0.420)),
            Vector((side * 0.268, -0.044, 0.474)),
        ]
        centers = _catmull_rom_samples(ctrl, 7)
        radii = [
            (0.028, 0.028),
            (0.024, 0.024),
            (0.023, 0.023),
            (0.023, 0.023),
            (0.024, 0.024),
            (0.026, 0.026),
            (0.028, 0.028),
        ]
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=7, seed=seed, crinkle_amp=0.25, twist_rate=2.0 * side,
            cap_bulge_start=0.5, cap_bulge_end=0.5, ref_up=Vector((0.0, 0.0, 1.0)),
        )

    # 8. Twin Wide Chunky Outward-Tilted C-Shaped Metallic Foil Claw Pincers (2 x 160 = 320 tris)
    # Tilted outward ~25 deg matching crinkleton.jpg & exact ~0.84 width footprint!
    for side, name, seed in [(-1.0, "claw_L", 61.3), (1.0, "claw_R", 67.8)]:
        palm = Vector((side * 0.288, -0.045, 0.474))
        tilt = side * math.radians(-24.0)
        ct, st = math.cos(tilt), math.sin(tilt)

        local_pts = [
            Vector((side * -0.030,  0.000,  0.154)),  # inner-upper pincer tip
            Vector((side * -0.052,  0.001,  0.096)),
            Vector((side * -0.036,  0.001,  0.028)),
            Vector((side *  0.010,  0.000, -0.008)),  # chunky palm base (arm embeds here!)
            Vector((side *  0.060,  0.001,  0.026)),
            Vector((side *  0.078,  0.000,  0.090)),
            Vector((side *  0.060, -0.001,  0.144)),  # outer-upper pincer tip
        ]
        ctrl = []
        for lp in local_pts:
            rx_p = lp.x * ct - lp.z * st
            rz_p = lp.x * st + lp.z * ct
            ctrl.append(palm + Vector((rx_p, lp.y, rz_p)))

        centers = _catmull_rom_samples(ctrl, 10)
        radii = [
            (0.012, 0.012),
            (0.028, 0.025),
            (0.038, 0.033),
            (0.044, 0.038),
            (0.047, 0.040),
            (0.047, 0.040),
            (0.043, 0.037),
            (0.036, 0.031),
            (0.027, 0.024),
            (0.012, 0.012),
        ]
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=8, seed=seed, crinkle_amp=0.22, twist_rate=0.6 * side,
            cap_bulge_start=0.85, cap_bulge_end=0.85, ref_up=Vector((0.0, -1.0, 0.0)),
        )

    # 9. Three Chunky Tripod Tapered Crumpled-Foil Legs (3 x 84 = 252 tris)
    # Center leg is lowest touching Z = 0.000; side legs splay out & back as tripod!
    leg_specs = [
        (
            "leg_C", 71.1,
            [
                Vector((0.000, -0.038, 0.246)),
                Vector((0.000, -0.068, 0.160)),
                Vector((0.000, -0.090, 0.076)),
                Vector((0.000, -0.104, 0.007)),  # tip with bulge touches Z = 0.000!
            ],
        ),
        (
            "leg_L", 74.6,
            [
                Vector((-0.076, 0.026, 0.240)),
                Vector((-0.142, 0.046, 0.164)),
                Vector((-0.186, 0.058, 0.090)),
                Vector((-0.212, 0.066, 0.028)),
            ],
        ),
        (
            "leg_R", 78.3,
            [
                Vector((0.076, 0.026, 0.240)),
                Vector((0.142, 0.046, 0.164)),
                Vector((0.186, 0.058, 0.090)),
                Vector((0.212, 0.066, 0.028)),
            ],
        ),
    ]
    for name, seed, ctrl in leg_specs:
        centers = _catmull_rom_samples(ctrl, 6)
        radii = [
            (0.056, 0.052),
            (0.048, 0.045),
            (0.039, 0.036),
            (0.029, 0.027),
            (0.019, 0.018),
            (0.009, 0.009),
        ]
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=7, seed=seed, crinkle_amp=0.24, twist_rate=1.2,
            cap_bulge_start=0.4, cap_bulge_end=0.80, ref_up=Vector((0.0, -1.0, 0.0)),
        )

    # 10. Signature Colored Foil Wrapper Ribbon Patches (3 x 48 = 144 tris)
    patch_specs = [
        (
            "patch_crown", 81.2,
            [
                Vector((-0.162, -0.038, 0.666)),
                Vector((-0.132, -0.068, 0.712)),
                Vector((-0.088, -0.074, 0.738)),
                Vector((-0.044, -0.064, 0.746)),
            ],
            [(0.014, 0.022), (0.018, 0.027), (0.018, 0.027), (0.014, 0.022)],
            Vector((0.0, -1.0, 0.5)),
        ),
        (
            "patch_hip_L", 85.7,
            [
                Vector((-0.122, -0.046, 0.320)),
                Vector((-0.104, -0.074, 0.304)),
                Vector((-0.082, -0.094, 0.288)),
                Vector((-0.058, -0.104, 0.276)),
            ],
            [(0.014, 0.021), (0.017, 0.025), (0.017, 0.025), (0.014, 0.021)],
            Vector((0.0, 0.0, 1.0)),
        ),
        (
            "patch_hip_R", 89.4,
            [
                Vector((0.058, -0.104, 0.280)),
                Vector((0.082, -0.094, 0.292)),
                Vector((0.104, -0.074, 0.308)),
                Vector((0.122, -0.046, 0.324)),
            ],
            [(0.014, 0.021), (0.017, 0.025), (0.017, 0.025), (0.014, 0.021)],
            Vector((0.0, 0.0, 1.0)),
        ),
    ]
    for name, seed, ctrl, radii, up_v in patch_specs:
        centers = _catmull_rom_samples(ctrl, 4)
        _build_swept_tube_shell(
            bm, uv_layer, UV_REGIONS[name], centers, radii,
            n_sides=6, seed=seed, crinkle_amp=0.16, twist_rate=0.0,
            cap_bulge_start=0.35, cap_bulge_end=0.35, ref_up=up_v,
        )

    # Triangulate & normalize exact bounds:
    # origin == (0,0,0), Z_min == 0.0, max_extent == 1.0 (Z == 1.0), centered in X & Y
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.verts.ensure_lookup_table()
    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts], dtype=np.float64)
    bmin = coords.min(axis=0)
    bmax = coords.max(axis=0)
    span = bmax - bmin
    max_ext = float(span.max())
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = float(bmin[2])

    for v in bm.verts:
        v.co.x = (v.co.x - cx) / max_ext
        v.co.y = (v.co.y - cy) / max_ext
        v.co.z = (v.co.z - zmin) / max_ext

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])

    # Crisp aluminum-foil facet edge split (> 28 deg!) so every crinkled foil plane
    # catches authentic sharp specular breaks like crinkleton.jpg AND guarantees
    # opposing_mean_vn == 0 & opposing_any_corner == 0!
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    sharp_rad = math.radians(28.0)
    sharp_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > sharp_rad
    ]
    if sharp_edges:
        bmesh.ops.split_edges(bm, edges=sharp_edges)

    # Safety pass: split any edge where corner normal dot face normal < 0.35
    for _ in range(3):
        bm.normal_update()
        bad_edges = set()
        for f in bm.faces:
            fn = f.normal
            for v in f.verts:
                if v.normal.dot(fn) < 0.35:
                    for e in f.edges:
                        if v in e.verts and len(e.link_faces) == 2:
                            bad_edges.add(e)
        if not bad_edges:
            break
        bmesh.ops.split_edges(bm, edges=list(bad_edges))

    me = bpy.data.meshes.new(MODEL_ID)
    bm.to_mesh(me)
    bm.free()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    return obj


# ---------------------------------------------------------------------------
# Procedural 1024x1024 High-Contrast Crumpled Aluminum Foil PBR Maps
# ---------------------------------------------------------------------------
def _voronoi_foil_layer(size: int, grid_k: int, seed: int) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    rng = np.random.default_rng(seed)
    pts_x = rng.uniform(0.10, 0.90, size=(grid_k, grid_k))
    pts_y = rng.uniform(0.10, 0.90, size=(grid_k, grid_k))
    ang = rng.uniform(0.0, 2.0 * math.pi, size=(grid_k, grid_k))
    mag = rng.uniform(0.45, 1.00, size=(grid_k, grid_k))
    cell_tx = np.cos(ang) * mag
    cell_ty = np.sin(ang) * mag
    cell_val = rng.uniform(-1.0, 1.0, size=(grid_k, grid_k))

    coords = (np.arange(size, dtype=np.float32) + 0.5) * (grid_k / size)
    gx, gy = np.meshgrid(coords, coords)
    ix = np.floor(gx).astype(np.int32)
    iy = np.floor(gy).astype(np.int32)

    d1 = np.full((size, size), 1e9, dtype=np.float32)
    d2 = np.full((size, size), 1e9, dtype=np.float32)
    best_tx = np.zeros((size, size), dtype=np.float32)
    best_ty = np.zeros((size, size), dtype=np.float32)
    best_val = np.zeros((size, size), dtype=np.float32)
    best_dx = np.zeros((size, size), dtype=np.float32)
    best_dy = np.zeros((size, size), dtype=np.float32)

    for ox in (-1, 0, 1):
        for oy in (-1, 0, 1):
            cx = (ix + ox) % grid_k
            cy = (iy + oy) % grid_k
            px = (ix + ox) + pts_x[cy, cx]
            py = (iy + oy) + pts_y[cy, cx]
            dx = gx - px
            dy = gy - py
            dist = np.sqrt(dx * dx + dy * dy)

            m1 = dist < d1
            m2 = (~m1) & (dist < d2)

            d2 = np.where(m1, d1, np.where(m2, dist, d2))
            d1 = np.where(m1, dist, d1)
            best_tx = np.where(m1, cell_tx[cy, cx], best_tx)
            best_ty = np.where(m1, cell_ty[cy, cx], best_ty)
            best_val = np.where(m1, cell_val[cy, cx], best_val)
            best_dx = np.where(m1, dx, best_dx)
            best_dy = np.where(m1, dy, best_dy)

    edge_d = d2 - d1
    crease = np.clip(1.0 - edge_d / 0.16, 0.0, 1.0) ** 1.4
    tx = best_tx + 0.24 * best_dx
    ty = best_ty + 0.24 * best_dy
    return tx, ty, best_val, crease


def generate_textures() -> dict[str, Path]:
    S = TEX_SIZE
    print("Generating high-contrast crumpled aluminum-foil 1K PBR maps...")

    # Multi-scale Voronoi foil facets tuned for authentic crinkled silver sheet-metal sparkle
    tx1, ty1, v1, cr1 = _voronoi_foil_layer(S, grid_k=26, seed=101)
    tx2, ty2, v2, cr2 = _voronoi_foil_layer(S, grid_k=56, seed=202)
    tx3, ty3, v3, cr3 = _voronoi_foil_layer(S, grid_k=112, seed=303)

    foil_tx = 0.56 * tx1 + 0.30 * tx2 + 0.14 * tx3
    foil_ty = 0.56 * ty1 + 0.30 * ty2 + 0.14 * ty3
    foil_val = np.clip(0.56 * v1 + 0.30 * v2 + 0.14 * v3, -1.0, 1.0)
    foil_crease = np.clip(0.64 * cr1 + 0.44 * cr2 + 0.24 * cr3, 0.0, 1.0)

    u_lin = (np.arange(S, dtype=np.float32) + 0.5) / S
    v_lin = 1.0 - (np.arange(S, dtype=np.float32) + 0.5) / S
    U, V = np.meshgrid(u_lin, v_lin)

    # Rich gleaming aluminum foil albedo modulation matching crinkleton.jpg!
    # Facets swing dramatically between cool shadowed steel (~0.32) and gleaming bright aluminum (~0.98)!
    silver_lum = np.clip(0.75 + 0.22 * foil_val - 0.24 * foil_crease, 0.30, 0.98)
    albedo = np.stack([silver_lum * 0.97, silver_lum * 0.985, silver_lum * 1.00], axis=-1).astype(np.float32)

    ao = np.clip(0.94 - 0.34 * foil_crease + 0.05 * foil_val, 0.48, 1.00).astype(np.float32)
    rough = np.clip(0.22 - 0.08 * foil_val + 0.12 * foil_crease, 0.14, 0.38).astype(np.float32)
    metal = np.clip(0.91 + 0.04 * foil_val - 0.05 * foil_crease, 0.85, 0.95).astype(np.float32)

    nrm_x = (foil_tx * 0.78).astype(np.float32)
    nrm_y = (foil_ty * 0.78).astype(np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)

    def region_slice(name: str, pad_px: int = 6):
        u0, v0, u1, v1 = UV_REGIONS[name]
        x0 = max(0, int(math.floor(u0 * S)) - pad_px)
        x1 = min(S, int(math.ceil(u1 * S)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - v1) * S)) - pad_px)
        y1 = min(S, int(math.ceil((1.0 - v0) * S)) + pad_px)
        return slice(y0, y1), slice(x0, x1), (u0, v0, u1, v1)

    # Boost fine-scale crumpled foil facets on narrow limb/stalk UV islands so stalks/arms/legs sparkle identically!
    for fine_part in ("ant_stalk_L", "ant_stalk_R", "arm_L", "arm_R", "leg_L", "leg_C", "leg_R", "claw_L", "claw_R"):
        sy, sx, _ = region_slice(fine_part, pad_px=6)
        fv_f = np.clip(0.25 * v1[sy, sx] + 0.45 * v2[sy, sx] + 0.30 * v3[sy, sx], -1.0, 1.0)
        fc_f = np.clip(0.30 * cr1[sy, sx] + 0.55 * cr2[sy, sx] + 0.45 * cr3[sy, sx], 0.0, 1.0)
        sl = np.clip(0.76 + 0.22 * fv_f - 0.25 * fc_f, 0.30, 0.98)
        albedo[sy, sx] = np.stack([sl * 0.97, sl * 0.985, sl * 1.00], axis=-1)
        ao[sy, sx] = np.clip(0.94 - 0.36 * fc_f + 0.05 * fv_f, 0.46, 1.0)
        rough[sy, sx] = np.clip(0.22 - 0.08 * fv_f + 0.12 * fc_f, 0.14, 0.38)
        nrm_x[sy, sx] = (0.30 * tx1[sy, sx] + 0.48 * tx2[sy, sx] + 0.36 * tx3[sy, sx]) * 0.85
        nrm_y[sy, sx] = (0.30 * ty1[sy, sx] + 0.48 * ty2[sy, sx] + 0.36 * ty3[sy, sx]) * 0.85

    # -----------------------------------------------------------------------
    # 1. HEAD: Crisp Joyful Metallic Smile Cavity, Bright Raised Upper Lip, Dark Eye Sockets
    # -----------------------------------------------------------------------
    sy, sx, (hu0, hv0, hu1, hv1) = region_slice("head", pad_px=6)
    hu = np.clip((U[sy, sx] - hu0) / (hu1 - hu0), 0.0, 1.0)
    hv = np.clip((V[sy, sx] - hv0) / (hv1 - hv0), 0.0, 1.0)
    s_u = 2.0 * hu - 1.0
    phi_h = math.pi * (0.72 * s_u + 0.28 * (s_u ** 3))
    s_v = 2.0 * hv - 1.0
    el_h = 0.5 * math.pi * (0.82 * s_v + 0.18 * (s_v ** 3))

    phi_w = 0.96
    t_h = phi_h / phi_w
    t2_h = t_h * t_h
    el_top = -0.11 + 0.34 * t2_h
    el_bot = -0.59 + 0.82 * t2_h
    half_h = np.maximum(0.5 * (el_top - el_bot), 1e-4)
    mid_el = 0.5 * (el_top + el_bot)
    yn = (el_h - mid_el) / half_h

    in_mouth_geo = (np.abs(t_h) < 1.0) & (np.abs(yn) < 1.0) & (el_top > el_bot)
    edge_v = np.clip(1.0 - yn * yn, 0.0, 1.0)
    edge_h = np.clip(1.0 - t2_h, 0.0, 1.0)
    mouth_mask = np.where(in_mouth_geo, np.clip(((edge_v ** 0.35) * (edge_h ** 0.32)) * 1.55, 0.0, 1.0), 0.0)
    mouth_deep = np.where(in_mouth_geo, np.clip((edge_v ** 0.65) * (edge_h ** 0.50), 0.0, 1.0), 0.0)

    # Subtle metallic crinkled tooth/rim glints inside the upper & lower inner smile cavity
    tooth_glint = np.where(
        in_mouth_geo,
        np.clip(np.sin(phi_h * 26.0) * 0.5 + 0.5, 0.0, 1.0) * np.exp(-((yn - 0.74) / 0.24) ** 2) * edge_h,
        0.0,
    )
    inner_foil_floor = np.where(
        in_mouth_geo,
        np.clip((0.5 + 0.5 * foil_val[sy, sx]) * np.clip(-yn, 0.0, 1.0) * 0.85, 0.0, 1.0),
        0.0,
    )

    # Bright gleaming raised upper & lower crinkled silver lip rims!
    h_fade = np.clip((1.08 - np.abs(t_h)) / 0.24, 0.0, 1.0)
    upper_lip = np.exp(-((el_h - (el_top + 0.050)) / 0.060) ** 2) * h_fade * (1.0 - mouth_mask)
    lower_lip = np.exp(-((el_h - (el_bot - 0.055)) / 0.066) ** 2) * h_fade * (1.0 - mouth_mask)

    # Deep dark metallic eye sockets (framing the emerald green foil eyes crisply!)
    d_eye_L = np.hypot((phi_h + 0.485) * 0.96, (el_h - 0.325) * 1.06)
    d_eye_R = np.hypot((phi_h - 0.485) * 0.96, (el_h - 0.325) * 1.06)
    d_eye = np.minimum(d_eye_L, d_eye_R)
    eye_sock = np.clip((0.33 - d_eye) / 0.12, 0.0, 1.0)
    eye_rim_dark = np.exp(-((d_eye - 0.28) / 0.065) ** 2)

    # Under-brow shadow crease directly above eye sockets
    d_ub_L = np.hypot((phi_h + 0.48) * 0.78, (el_h - 0.50) * 2.2)
    d_ub_R = np.hypot((phi_h - 0.48) * 0.78, (el_h - 0.50) * 2.2)
    under_brow = np.maximum(np.exp(-(d_ub_L / 0.21) ** 2), np.exp(-(d_ub_R / 0.21) ** 2))

    fv_h = foil_val[sy, sx]
    fc_h = foil_crease[sy, sx]
    # Deep charcoal-gunmetal smile interior with crisp crinkled metallic floor highlights (like crinkleton.jpg!)
    mouth_lum = np.clip(
        0.09 + 0.07 * (1.0 - mouth_deep) + 0.06 * fv_h + 0.14 * tooth_glint + 0.12 * inner_foil_floor - 0.06 * fc_h,
        0.04, 0.36
    )
    mouth_rgb = np.stack([mouth_lum * 0.94, mouth_lum * 0.97, mouth_lum * 1.03], axis=-1)

    alb_h = albedo[sy, sx]
    alb_h = alb_h * (1.0 - mouth_mask[..., None]) + mouth_rgb * mouth_mask[..., None]
    # Bright gleaming foil upper/lower lip rim highlight so the smile pops unmistakably!
    lip_boost = np.clip(0.24 * upper_lip + 0.16 * lower_lip, 0.0, 0.28)
    alb_h = np.clip(alb_h + lip_boost[..., None], 0.0, 0.98)
    sock_dark = np.clip(1.0 - 0.65 * eye_sock - 0.42 * eye_rim_dark - 0.38 * under_brow, 0.18, 1.0)
    alb_h = alb_h * sock_dark[..., None]
    albedo[sy, sx] = alb_h

    ao_h = ao[sy, sx]
    ao_h = ao_h * (1.0 - 0.76 * mouth_mask) * np.clip(1.0 - 0.58 * eye_sock - 0.44 * eye_rim_dark - 0.40 * under_brow, 0.20, 1.0)
    ao_h = np.clip(ao_h + 0.12 * upper_lip, 0.16, 1.0)
    ao[sy, sx] = ao_h

    rough_h = rough[sy, sx]
    rough_h = rough_h * (1.0 - mouth_mask) + np.clip(0.38 - 0.07 * fv_h + 0.08 * fc_h, 0.26, 0.50) * mouth_mask
    rough_h = np.clip(rough_h - 0.06 * upper_lip, 0.13, 0.52)
    rough[sy, sx] = rough_h

    metal_h = metal[sy, sx]
    metal_h = metal_h * (1.0 - mouth_mask) + 0.82 * mouth_mask
    metal[sy, sx] = metal_h

    nrm_x[sy, sx] *= (1.0 + 0.25 * mouth_mask + 0.18 * upper_lip)
    nrm_y[sy, sx] *= (1.0 + 0.25 * mouth_mask + 0.18 * upper_lip)

    # -----------------------------------------------------------------------
    # 2. ARCHED SILVER BROWS: Gleaming bright silver ridge top + deep shadow underside
    # -----------------------------------------------------------------------
    for bname in ("brow_L", "brow_R"):
        sy, sx, (bu0, bv0, bu1, bv1) = region_slice(bname, pad_px=6)
        bu = np.clip((U[sy, sx] - bu0) / (bu1 - bu0), 0.0, 1.0)
        top_fac = 0.5 + 0.5 * np.cos((bu - 0.25) * 2.0 * math.pi)
        lum_b = np.clip(0.42 + 0.48 * top_fac + 0.14 * foil_val[sy, sx] - 0.20 * foil_crease[sy, sx], 0.22, 0.98)
        albedo[sy, sx] = np.stack([lum_b * 0.97, lum_b * 0.99, lum_b * 1.01], axis=-1)
        ao[sy, sx] = np.clip(0.45 + 0.55 * top_fac - 0.20 * foil_crease[sy, sx], 0.30, 1.0)
        rough[sy, sx] = np.clip(0.16 + 0.12 * (1.0 - top_fac) + 0.07 * foil_crease[sy, sx], 0.13, 0.36)
        metal[sy, sx] = 0.93

    # -----------------------------------------------------------------------
    # 3. TORSO: subtle neck & under-belly AO shading
    # -----------------------------------------------------------------------
    sy, sx, (tu0, tv0, tu1, tv1) = region_slice("torso", pad_px=6)
    tv = np.clip((V[sy, sx] - tv0) / (tv1 - tv0), 0.0, 1.0)
    neck_ao = np.clip(1.0 - 0.46 * np.exp(-((tv - 0.88) / 0.15) ** 2), 0.46, 1.0)
    albedo[sy, sx] *= (0.72 + 0.28 * neck_ao)[..., None]
    ao[sy, sx] *= neck_ao

    # -----------------------------------------------------------------------
    # 4. EMERALD-GREEN FACETED CANDY-FOIL EYES (deep jewel emerald with bright lime sparkles!)
    # -----------------------------------------------------------------------
    for ename in ("eye_L", "eye_R"):
        sy, sx, (eu0, ev0, eu1, ev1) = region_slice(ename, pad_px=6)
        eu = np.clip((U[sy, sx] - eu0) / (eu1 - eu0), 0.0, 1.0)
        ev = np.clip((V[sy, sx] - ev0) / (ev1 - ev0), 0.0, 1.0)
        r_front = np.hypot((eu - 0.5) * 2.2, (ev - 0.5) * 2.0)
        rim_shade = np.clip(1.0 - 0.58 * np.clip((r_front - 0.52) / 0.52, 0.0, 1.0), 0.30, 1.0)

        fv = foil_val[sy, sx]
        fc = foil_crease[sy, sx]
        f_hi = np.clip(0.48 + 0.52 * fv - 0.46 * fc, 0.0, 1.0)
        # Rich jewel emerald matching crinkleton.jpg (medium-dark in Rec.709 gray with bright glints!)
        r_c = (0.04 + 0.34 * (f_hi ** 2.0)) * rim_shade
        g_c = (0.22 + 0.68 * (f_hi ** 1.1)) * rim_shade
        b_c = (0.01 + 0.10 * (f_hi ** 1.8)) * rim_shade
        albedo[sy, sx] = np.clip(np.stack([r_c, g_c, b_c], axis=-1), 0.0, 1.0)
        ao[sy, sx] = np.clip((0.68 + 0.32 * f_hi - 0.28 * fc) * (0.60 + 0.40 * rim_shade), 0.32, 1.0)
        rough[sy, sx] = np.clip(0.13 + 0.16 * (1.0 - f_hi) + 0.09 * fc, 0.12, 0.36)
        metal[sy, sx] = np.clip(0.86 + 0.06 * f_hi - 0.07 * fc, 0.78, 0.93)
        nrm_x[sy, sx] = foil_tx[sy, sx] * 0.88
        nrm_y[sy, sx] = foil_ty[sy, sx] * 0.88
        # Tasteful jewel emerald sheen boost (keeps vivid color in shadow without washing grayscale!)
        em_str = (0.06 + 0.18 * (f_hi ** 1.7)) * rim_shade
        emissive[sy, sx] = np.stack([em_str * 0.24, em_str * 0.92, em_str * 0.06], axis=-1)

    # -----------------------------------------------------------------------
    # 5. BRIGHT CRIMSON-RED FACETED FOIL ANTENNA TIPS
    # -----------------------------------------------------------------------
    for tname in ("ant_tip_L", "ant_tip_R"):
        sy, sx, _ = region_slice(tname, pad_px=6)
        fv = foil_val[sy, sx]
        fc = foil_crease[sy, sx]
        f_hi = np.clip(0.48 + 0.52 * fv - 0.46 * fc, 0.0, 1.0)
        # Deep ruby-garnet valleys (#4E0507) to vivid candy-apple crimson facets (#E81C16 -> #FF4E3C)
        r_c = 0.36 + 0.62 * (f_hi ** 0.90)
        g_c = 0.02 + 0.18 * (f_hi ** 2.2)
        b_c = 0.02 + 0.12 * (f_hi ** 2.2)
        albedo[sy, sx] = np.clip(np.stack([r_c, g_c, b_c], axis=-1), 0.0, 1.0)
        ao[sy, sx] = np.clip(0.64 + 0.36 * f_hi - 0.30 * fc, 0.34, 1.0)
        rough[sy, sx] = np.clip(0.14 + 0.16 * (1.0 - f_hi) + 0.09 * fc, 0.13, 0.38)
        metal[sy, sx] = np.clip(0.87 + 0.06 * f_hi - 0.07 * fc, 0.78, 0.93)
        nrm_x[sy, sx] = foil_tx[sy, sx] * 0.88
        nrm_y[sy, sx] = foil_ty[sy, sx] * 0.88
        em_str = 0.07 + 0.18 * (f_hi ** 1.5)
        emissive[sy, sx] = np.stack([em_str * 1.00, em_str * 0.10, em_str * 0.08], axis=-1)

    # -----------------------------------------------------------------------
    # 6. SIGNATURE COLORED FOIL WRAPPER RIBBON PATCHES (pleated metallic candy foil!)
    # -----------------------------------------------------------------------
    for pname in ("patch_crown", "patch_hip_R"):
        sy, sx, (pu0, pv0, pu1, pv1) = region_slice(pname, pad_px=6)
        pv = np.clip((V[sy, sx] - pv0) / (pv1 - pv0), 0.0, 1.0)
        pleat = np.sin(pv * 18.0 * math.pi)
        fv = 0.50 * foil_val[sy, sx] + 0.50 * pleat
        fc = foil_crease[sy, sx]
        f_hi = np.clip(0.50 + 0.50 * fv - 0.32 * fc, 0.0, 1.0)
        r_c = 0.42 + 0.54 * (f_hi ** 0.90)
        g_c = 0.03 + 0.20 * (f_hi ** 2.0)
        b_c = 0.24 + 0.48 * (f_hi ** 1.05)
        albedo[sy, sx] = np.clip(np.stack([r_c, g_c, b_c], axis=-1), 0.0, 1.0)
        ao[sy, sx] = np.clip(0.68 + 0.32 * f_hi - 0.22 * fc, 0.40, 1.0)
        rough[sy, sx] = np.clip(0.15 + 0.14 * (1.0 - f_hi), 0.13, 0.34)
        metal[sy, sx] = 0.89
        nrm_x[sy, sx] = foil_tx[sy, sx] * 0.62
        nrm_y[sy, sx] = np.clip(foil_ty[sy, sx] * 0.45 + 0.52 * np.cos(pv * 18.0 * math.pi), -0.92, 0.92)
        emissive[sy, sx] = np.stack([0.08 * f_hi, 0.01 * f_hi, 0.05 * f_hi], axis=-1)

    sy, sx, (pu0, pv0, pu1, pv1) = region_slice("patch_hip_L", pad_px=6)
    pv = np.clip((V[sy, sx] - pv0) / (pv1 - pv0), 0.0, 1.0)
    pleat = np.sin(pv * 16.0 * math.pi)
    fv = 0.50 * foil_val[sy, sx] + 0.50 * pleat
    fc = foil_crease[sy, sx]
    f_hi = np.clip(0.50 + 0.50 * fv - 0.32 * fc, 0.0, 1.0)
    r_c = 0.52 + 0.46 * (f_hi ** 0.85)
    g_c = 0.36 + 0.52 * (f_hi ** 1.00)
    b_c = 0.03 + 0.14 * (f_hi ** 2.0)
    albedo[sy, sx] = np.clip(np.stack([r_c, g_c, b_c], axis=-1), 0.0, 1.0)
    ao[sy, sx] = np.clip(0.68 + 0.32 * f_hi - 0.22 * fc, 0.42, 1.0)
    rough[sy, sx] = np.clip(0.14 + 0.14 * (1.0 - f_hi), 0.13, 0.32)
    metal[sy, sx] = 0.91
    nrm_x[sy, sx] = foil_tx[sy, sx] * 0.62
    nrm_y[sy, sx] = np.clip(foil_ty[sy, sx] * 0.45 + 0.52 * np.cos(pv * 16.0 * math.pi), -0.92, 0.92)
    emissive[sy, sx] = np.stack([0.08 * f_hi, 0.06 * f_hi, 0.01 * f_hi], axis=-1)

    # -----------------------------------------------------------------------
    # 7. Normalize Tangent-Space Normal Map & Save 4x1K PNGs
    # -----------------------------------------------------------------------
    nrm_z = np.sqrt(np.clip(1.0 - np.clip(nrm_x * nrm_x + nrm_y * nrm_y, 0.0, 0.90), 0.10, 1.0))
    nlen = np.sqrt(nrm_x * nrm_x + nrm_y * nrm_y + nrm_z * nrm_z)
    nrm_rgb = np.stack([
        0.5 + 0.5 * (nrm_x / nlen),
        0.5 + 0.5 * (nrm_y / nlen),
        0.5 + 0.5 * (nrm_z / nlen),
    ], axis=-1)

    orm_rgb = np.stack([ao, rough, metal], axis=-1)

    paths = {
        "albedo":   TEX_DIR / f"{ASSET_NAME}_albedo.png",
        "orm":      TEX_DIR / f"{ASSET_NAME}_orm.png",
        "normal":   TEX_DIR / f"{ASSET_NAME}_normal.png",
        "emissive": TEX_DIR / f"{ASSET_NAME}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, compress_level=6)

    save_rgb(albedo, paths["albedo"])
    save_rgb(orm_rgb, paths["orm"])
    save_rgb(nrm_rgb, paths["normal"])
    save_rgb(emissive, paths["emissive"])
    print("Saved 4x1K PBR textures to", TEX_DIR)
    return paths


def assign_pbr_material(obj: bpy.types.Object, tex_paths: dict[str, Path]) -> bpy.types.Material:
    """Creates single OPAQUE PBR material M_Crinkleton_B4 with embedded 4x1K textures."""
    mat = bpy.data.materials.new(MATERIAL_NAME)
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
    nrm_node.inputs["Strength"].default_value = 1.00
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Subtle Emissive Map (sRGB — 0 on silver foil, subtle sparkle boost on green eyes & red tips)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-440, -560)
    img_emi = bpy.data.images.load(str(tex_paths["emissive"]))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.34

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Strict Zero-Defect Technical Auditors
# ---------------------------------------------------------------------------
def _poly_area_2d(poly: list[tuple[float, float]]) -> float:
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % n]
        s += x0 * y1 - x1 * y0
    return 0.5 * abs(s)


def _sutherland_hodgman_clip(subject, clipper):
    def inside(p, a, b):
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-12

    def intersect(p1, p2, a, b):
        x1, y1 = p1; x2, y2 = p2
        x3, y3 = a;  x4, y4 = b
        denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        if abs(denom) < 1e-18:
            return p2
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

    output = list(subject)
    for i in range(len(clipper)):
        a = clipper[i]
        b = clipper[(i + 1) % len(clipper)]
        if not output:
            break
        inp = output
        output = []
        s = inp[-1]
        for e in inp:
            if inside(e, a, b):
                if not inside(s, a, b):
                    output.append(intersect(s, e, a, b))
                output.append(e)
            elif inside(s, a, b):
                output.append(intersect(s, e, a, b))
            s = e
    return output


def _ensure_ccw_2d(tri):
    (x0, y0), (x1, y1), (x2, y2) = tri
    if (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0) < 0.0:
        return [tri[0], tri[2], tri[1]]
    return list(tri)


def exact_uv_triangle_overlap_audit(uv_tris: list[list[tuple[float, float]]]) -> dict:
    zero_area = 0
    oob = 0
    ccw_tris = []
    bboxes = []
    for tri in uv_tris:
        for u, v in tri:
            if u < -1e-6 or u > 1.0 + 1e-6 or v < -1e-6 or v > 1.0 + 1e-6:
                oob += 1
        area = _poly_area_2d(tri)
        if area <= 1e-10:
            zero_area += 1
        ct = _ensure_ccw_2d(tri)
        ccw_tris.append(ct)
        xs = [p[0] for p in ct]
        ys = [p[1] for p in ct]
        bboxes.append((min(xs), min(ys), max(xs), max(ys)))

    G = 32
    grid: dict[tuple[int, int], list[int]] = {}
    for i, (x0, y0, x1, y1) in enumerate(bboxes):
        gx0 = max(0, min(G - 1, int(x0 * G)))
        gx1 = max(0, min(G - 1, int(x1 * G)))
        gy0 = max(0, min(G - 1, int(y0 * G)))
        gy1 = max(0, min(G - 1, int(y1 * G)))
        for gx in range(gx0, gx1 + 1):
            for gy in range(gy0, gy1 + 1):
                grid.setdefault((gx, gy), []).append(i)

    tested = set()
    overlaps = 0
    for cell_tris in grid.values():
        m = len(cell_tris)
        for a in range(m):
            i = cell_tris[a]
            bi = bboxes[i]
            for b in range(a + 1, m):
                j = cell_tris[b]
                key = (i, j) if i < j else (j, i)
                if key in tested:
                    continue
                tested.add(key)
                bj = bboxes[j]
                if bi[2] <= bj[0] + 1e-12 or bj[2] <= bi[0] + 1e-12 or bi[3] <= bj[1] + 1e-12 or bj[3] <= bi[1] + 1e-12:
                    continue
                clipped = _sutherland_hodgman_clip(ccw_tris[i], ccw_tris[j])
                if _poly_area_2d(clipped) > 1e-10:
                    overlaps += 1

    return {
        "exact_uv_intersections": overlaps,
        "zero_area_uv_tris": zero_area,
        "out_of_bounds_uvs": oob,
        "candidate_pairs_tested": len(tested),
    }


def audit_raw_gltf_normals(glb_path: Path) -> dict:
    raw = glb_path.read_bytes()
    magic, version, length = struct.unpack_from("<4sII", raw, 0)
    assert magic == b"glTF" and version == 2 and length == len(raw)

    off = 12
    json_len, json_type = struct.unpack_from("<I4s", raw, off)
    assert json_type == b"JSON"
    doc = json.loads(raw[off + 8 : off + 8 + json_len].decode("utf-8"))
    off += 8 + json_len
    bin_len, bin_type = struct.unpack_from("<I4s", raw, off)
    assert bin_type == b"BIN\x00"
    bin_data = raw[off + 8 : off + 8 + bin_len]

    comp_dtype = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
    type_n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def read_acc(acc_i: int):
        acc = doc["accessors"][acc_i]
        bv = doc["bufferViews"][acc["bufferView"]]
        dtype = comp_dtype[acc["componentType"]]
        ncomp = type_n[acc["type"]]
        count = acc["count"]
        offset = bv.get("byteOffset", 0) + acc.get("byteOffset", 0)
        item_sz = np.dtype(dtype).itemsize * ncomp
        stride = bv.get("byteStride", item_sz)
        if stride == item_sz:
            arr = np.frombuffer(bin_data, dtype=dtype, count=count * ncomp, offset=offset)
            return arr.reshape((count, ncomp)) if ncomp > 1 else arr
        out = np.empty((count, ncomp), dtype=dtype)
        for i in range(count):
            out[i] = np.frombuffer(bin_data, dtype=dtype, count=ncomp, offset=offset + i * stride)
        return out if ncomp > 1 else out.reshape((count,))

    total_tris = 0
    opposing_mean = 0
    opposing_any_corner = 0
    min_mean_dot = 1e9
    min_corner_dot = 1e9

    for mesh in doc.get("meshes", []):
        for prim in mesh.get("primitives", []):
            pos = read_acc(prim["attributes"]["POSITION"]).astype(np.float64)
            nrm = read_acc(prim["attributes"]["NORMAL"]).astype(np.float64)
            idx = read_acc(prim["indices"]).astype(np.int64).reshape((-1, 3))

            a, b, c = pos[idx[:, 0]], pos[idx[:, 1]], pos[idx[:, 2]]
            gn = np.cross(b - a, c - a)
            gn_unit = gn / np.maximum(np.linalg.norm(gn, axis=1, keepdims=True), 1e-18)

            na, nb, nc = nrm[idx[:, 0]], nrm[idx[:, 1]], nrm[idx[:, 2]]
            mean_vn = (na + nb + nc) / 3.0
            dot_raw = np.einsum("ij,ij->i", mean_vn, gn)
            mean_vn_unit = mean_vn / np.maximum(np.linalg.norm(mean_vn, axis=1, keepdims=True), 1e-18)
            dot_unit = np.einsum("ij,ij->i", mean_vn_unit, gn_unit)

            cmin = np.minimum(
                np.minimum(np.einsum("ij,ij->i", na, gn_unit), np.einsum("ij,ij->i", nb, gn_unit)),
                np.einsum("ij,ij->i", nc, gn_unit),
            )
            total_tris += len(idx)
            opposing_mean += int(np.sum(dot_raw <= 0.0))
            opposing_any_corner += int(np.sum(cmin <= 0.0))
            min_mean_dot = min(min_mean_dot, float(np.min(dot_unit)))
            min_corner_dot = min(min_corner_dot, float(np.min(cmin)))

    return {
        "doc": doc,
        "total_tris": total_tris,
        "opposing_normal_faces": opposing_mean,
        "opposing_any_corner_faces": opposing_any_corner,
        "min_dot_mean_vn_gn": round(min_mean_dot, 5),
        "min_dot_corner_vn_gn": round(min_corner_dot, 5),
    }


def _seg_tri_strict_intersect(p0, p1, a, b, c, eps=1e-9) -> bool:
    d = p1 - p0
    e1 = b - a
    e2 = c - a
    h = np.cross(d, e2)
    det = float(np.dot(e1, h))
    if abs(det) < 1e-12:
        return False
    inv_det = 1.0 / det
    s = p0 - a
    u = inv_det * float(np.dot(s, h))
    if u < eps or u > 1.0 - eps:
        return False
    q = np.cross(s, e1)
    v = inv_det * float(np.dot(d, q))
    if v < eps or u + v > 1.0 - eps:
        return False
    t = inv_det * float(np.dot(e2, q))
    return eps < t < 1.0 - eps


def _coplanar_tris_overlap(v0, v1, v2, u0, u1, u2) -> bool:
    n1 = np.cross(v1 - v0, v2 - v0)
    l1 = float(np.linalg.norm(n1))
    if l1 < 1e-14:
        return False
    n1 /= l1
    if max(abs(float(np.dot(u0 - v0, n1))), abs(float(np.dot(u1 - v0, n1))), abs(float(np.dot(u2 - v0, n1)))) > 1e-7:
        return False
    drop_axis = int(np.argmax(np.abs(n1)))
    keep = [k for k in range(3) if k != drop_axis]
    t1 = _ensure_ccw_2d([(float(v0[keep[0]]), float(v0[keep[1]])), (float(v1[keep[0]]), float(v1[keep[1]])), (float(v2[keep[0]]), float(v2[keep[1]]))])
    t2 = _ensure_ccw_2d([(float(u0[keep[0]]), float(u0[keep[1]])), (float(u1[keep[0]]), float(u1[keep[1]])), (float(u2[keep[0]]), float(u2[keep[1]]))])
    clipped = _sutherland_hodgman_clip(t1, t2)
    return _poly_area_2d(clipped) > 1e-10


def _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2) -> bool:
    for p, q in ((v0, v1), (v1, v2), (v2, v0)):
        if _seg_tri_strict_intersect(p, q, u0, u1, u2):
            return True
    for p, q in ((u0, u1), (u1, u2), (u2, u0)):
        if _seg_tri_strict_intersect(p, q, v0, v1, v2):
            return True
    return _coplanar_tris_overlap(v0, v1, v2, u0, u1, u2)


def _point_tri_dist_sq(p, a, b, c) -> float:
    ab = b - a; ac = c - a; ap = p - a
    d1 = float(np.dot(ab, ap)); d2 = float(np.dot(ac, ap))
    if d1 <= 0.0 and d2 <= 0.0:
        return float(np.dot(ap, ap))
    bp = p - b
    d3 = float(np.dot(ab, bp)); d4 = float(np.dot(ac, bp))
    if d3 >= 0.0 and d4 <= d3:
        return float(np.dot(bp, bp))
    vc = d1 * d4 - d3 * d2
    if vc <= 0.0 and d1 >= 0.0 and d3 <= 0.0:
        v = d1 / (d1 - d3)
        diff = p - (a + v * ab)
        return float(np.dot(diff, diff))
    cp = p - c
    d5 = float(np.dot(ab, cp)); d6 = float(np.dot(ac, cp))
    if d6 >= 0.0 and d5 <= d6:
        return float(np.dot(cp, cp))
    vb = d5 * d2 - d1 * d6
    if vb <= 0.0 and d2 >= 0.0 and d6 <= 0.0:
        w = d2 / (d2 - d6)
        diff = p - (a + w * ac)
        return float(np.dot(diff, diff))
    va = d3 * d6 - d5 * d4
    if va <= 0.0 and (d4 - d3) >= 0.0 and (d5 - d6) >= 0.0:
        w = (d4 - d3) / ((d4 - d3) + (d5 - d6))
        diff = p - (b + w * (c - b))
        return float(np.dot(diff, diff))
    denom = 1.0 / (va + vb + vc)
    v = vb * denom; w = vc * denom
    diff = p - (a + ab * v + ac * w)
    return float(np.dot(diff, diff))


def _seg_seg_dist_sq(p1, q1, p2, q2) -> float:
    d1 = q1 - p1; d2 = q2 - p2; r = p1 - p2
    a = float(np.dot(d1, d1)); e = float(np.dot(d2, d2)); f = float(np.dot(d2, r))
    if a <= 1e-18 and e <= 1e-18:
        return float(np.dot(r, r))
    if a <= 1e-18:
        s = 0.0; t = max(0.0, min(1.0, f / e))
    else:
        c = float(np.dot(d1, r))
        if e <= 1e-18:
            t = 0.0; s = max(0.0, min(1.0, -c / a))
        else:
            b = float(np.dot(d1, d2))
            denom = a * e - b * b
            s = max(0.0, min(1.0, (b * f - c * e) / denom)) if denom != 0.0 else 0.0
            t = (b * s + f) / e
            if t < 0.0:
                t = 0.0; s = max(0.0, min(1.0, -c / a))
            elif t > 1.0:
                t = 1.0; s = max(0.0, min(1.0, (b - c) / a))
    diff = (p1 + d1 * s) - (p2 + d2 * t)
    return float(np.dot(diff, diff))


def _tri_tri_dist(v0, v1, v2, u0, u1, u2) -> float:
    if _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2):
        return 0.0
    d2 = min(
        _point_tri_dist_sq(v0, u0, u1, u2),
        _point_tri_dist_sq(v1, u0, u1, u2),
        _point_tri_dist_sq(v2, u0, u1, u2),
        _point_tri_dist_sq(u0, v0, v1, v2),
        _point_tri_dist_sq(u1, v0, v1, v2),
        _point_tri_dist_sq(u2, v0, v1, v2),
    )
    for a1, a2 in ((v0, v1), (v1, v2), (v2, v0)):
        for b1, b2 in ((u0, u1), (u1, u2), (u2, u0)):
            ed2 = _seg_seg_dist_sq(a1, a2, b1, b2)
            if ed2 < d2:
                d2 = ed2
    return math.sqrt(max(d2, 0.0))


def _count_components_and_inward_shells(bm) -> tuple[int, int]:
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    visited_f = set()
    shells = 0
    inward = 0
    for f in bm.faces:
        if f.index not in visited_f:
            shells += 1
            sh = []
            st = [f]
            visited_f.add(f.index)
            while st:
                cf = st.pop()
                sh.append(cf)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_f:
                            visited_f.add(nf.index)
                            st.append(nf)
            vol = sum(sf.verts[0].co.dot(sf.verts[1].co.cross(sf.verts[2].co)) / 6.0 for sf in sh)
            if vol <= 0.0:
                inward += 1
    return shells, inward


def audit_welded_si_and_contact(bm_weld) -> dict:
    from mathutils.bvhtree import BVHTree

    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()
    bm_weld.verts.index_update()
    bm_weld.faces.index_update()

    wpos = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_weld.verts], dtype=np.float64)
    wfaces = np.array([[v.index for v in f.verts] for f in bm_weld.faces], dtype=np.int64)

    visited_f = set()
    shell_faces: list[list[int]] = []
    for f in bm_weld.faces:
        if f.index not in visited_f:
            sf = []
            st = [f]
            visited_f.add(f.index)
            while st:
                cf = st.pop()
                sf.append(cf.index)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_f:
                            visited_f.add(nf.index)
                            st.append(nf)
            shell_faces.append(sf)

    same_shell_non_adj = 0
    same_shell_shared1v = 0
    for sfaces in shell_faces:
        verts_list = [Vector(p) for p in wpos]
        polys_list = [tuple(int(x) for x in wfaces[fi]) for fi in sfaces]
        tree = BVHTree.FromPolygons(verts_list, polys_list, all_triangles=True, epsilon=1e-7)
        pairs = tree.overlap(tree)
        seen = set()
        for ii, jj in pairs:
            if ii >= jj:
                continue
            key = (ii, jj)
            if key in seen:
                continue
            seen.add(key)
            fi = sfaces[ii]
            fj = sfaces[jj]
            vi = set(wfaces[fi])
            vj = set(wfaces[fj])
            common = vi & vj
            if len(common) >= 2:
                continue
            ti = wpos[wfaces[fi]]
            tj = wpos[wfaces[fj]]
            if len(common) == 0:
                if _tri_tri_intersect_non_adj(*ti, *tj):
                    same_shell_non_adj += 1
            elif len(common) == 1:
                cv = next(iter(common))
                a_o = [v for v in wfaces[fi] if v != cv]
                b_o = [v for v in wfaces[fj] if v != cv]
                hit = (
                    _seg_tri_strict_intersect(wpos[a_o[0]], wpos[a_o[1]], wpos[cv], wpos[b_o[0]], wpos[b_o[1]])
                    or _seg_tri_strict_intersect(wpos[b_o[0]], wpos[b_o[1]], wpos[cv], wpos[a_o[0]], wpos[a_o[1]])
                    or _coplanar_tris_overlap(*ti, *tj)
                )
                if hit:
                    same_shell_shared1v += 1

    n_sh = len(shell_faces)
    sh_tris = [wpos[wfaces[sf]] for sf in shell_faces]
    sh_bmin = [t.min(axis=(0, 1)) for t in sh_tris]
    sh_bmax = [t.max(axis=(0, 1)) for t in sh_tris]
    dist_mat = np.full((n_sh, n_sh), np.inf, dtype=np.float64)
    for i in range(n_sh):
        dist_mat[i, i] = 0.0
        ti = sh_tris[i]
        imin = ti.min(axis=1); imax = ti.max(axis=1)
        for j in range(i + 1, n_sh):
            gap_vec = np.maximum(0.0, np.maximum(sh_bmin[i] - sh_bmax[j], sh_bmin[j] - sh_bmax[i]))
            lb = float(np.linalg.norm(gap_vec))
            if lb > 0.15:
                dist_mat[i, j] = dist_mat[j, i] = lb
                continue
            tj = sh_tris[j]
            jmin = tj.min(axis=1); jmax = tj.max(axis=1)
            best = np.inf
            for a in range(len(ti)):
                for b in range(len(tj)):
                    gv = np.maximum(0.0, np.maximum(imin[a] - jmax[b], jmin[b] - imax[a]))
                    if float(np.dot(gv, gv)) >= best * best:
                        continue
                    d = _tri_tri_dist(*ti[a], *tj[b])
                    if d < best:
                        best = d
                        if best == 0.0:
                            break
                if best == 0.0:
                    break
            dist_mat[i, j] = dist_mat[j, i] = best

    visited_s = set()
    comps = []
    for i in range(n_sh):
        if i not in visited_s:
            comp = []
            st = [i]
            visited_s.add(i)
            while st:
                c = st.pop()
                comp.append(c)
                for j in range(n_sh):
                    if j not in visited_s and dist_mat[c, j] <= 1e-6:
                        visited_s.add(j)
                        st.append(j)
            comps.append(sorted(comp))

    in_tree = {0}
    max_gap = 0.0
    while len(in_tree) < n_sh:
        best_e = np.inf
        best_n = -1
        for u in in_tree:
            for v in range(n_sh):
                if v not in in_tree and dist_mat[u, v] < best_e:
                    best_e = dist_mat[u, v]
                    best_n = v
        in_tree.add(best_n)
        max_gap = max(max_gap, float(best_e))

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "shell_contact_components": len(comps),
        "max_shell_gap_m": round(max_gap, 6),
    }


# ---------------------------------------------------------------------------
# Fresh Re-Import Audit + 4x2 Cycles Khronos PBR Neutral Preview Sheet
# ---------------------------------------------------------------------------
def _to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    g = np.clip(np.round(y), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def audit_and_render_from_reimported_glb(glb_path: Path, check_sculpt_out: dict) -> dict:
    raw_nrm = audit_raw_gltf_normals(glb_path)
    glb_doc = raw_nrm["doc"]

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    me = obj.data

    bm_raw = bmesh.new()
    bm_raw.from_mesh(me)
    bm_raw.transform(obj.matrix_world)
    bmesh.ops.triangulate(bm_raw, faces=bm_raw.faces[:])
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    raw_verts = len(bm_raw.verts)
    raw_tris = len(bm_raw.faces)
    raw_shells, _ = _count_components_and_inward_shells(bm_raw)

    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Re-imported GLB missing UV layer!"
    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    for f in bm_raw.faces:
        tri = []
        for l in f.loops:
            u, v = float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)
            uv_min[0] = min(uv_min[0], u); uv_min[1] = min(uv_min[1], v)
            uv_max[0] = max(uv_max[0], u); uv_max[1] = max(uv_max[1], v)
            tri.append((u, v))
        uv_tris.append(tri)
    uv_audit = exact_uv_triangle_overlap_audit(uv_tris)

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_raw.verts])
    bmin = coords.min(axis=0).tolist()
    bmax = coords.max(axis=0).tolist()
    dims = (coords.max(axis=0) - coords.min(axis=0)).tolist()

    bm_weld = bm_raw.copy()
    bmesh.ops.remove_doubles(bm_weld, verts=bm_weld.verts[:], dist=1e-5)
    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()

    welded_verts = len(bm_weld.verts)
    welded_tris = len(bm_weld.faces)
    nm_edges = sum(1 for e in bm_weld.edges if not e.is_manifold)
    bnd_edges = sum(1 for e in bm_weld.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_weld.edges if e.is_wire)
    degen_faces = sum(1 for f in bm_weld.faces if f.calc_area() < 1e-9)
    loose_verts = sum(1 for v in bm_weld.verts if len(v.link_edges) == 0)
    welded_shells, inward_shells = _count_components_and_inward_shells(bm_weld)
    si_audit = audit_welded_si_and_contact(bm_weld)

    bm_raw.free()
    bm_weld.free()

    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    root_node_name = glb_doc.get("nodes", [{}])[0].get("name") if glb_doc.get("nodes") else None
    mat_list = glb_doc.get("materials", [])
    mat_names = [m.get("name") for m in mat_list]
    alpha_modes = [m.get("alphaMode", "OPAQUE") for m in mat_list]
    embedded_images = len(glb_doc.get("images", []))

    assert root_node_name == MODEL_ID, f"Expected gltf nodes[0].name == {MODEL_ID!r}, got {root_node_name!r}"
    assert 2400 <= raw_tris <= 3500, f"Triangle count {raw_tris} outside 2400..3500 budget!"
    assert len(mat_names) == 1 and mat_names[0] == MATERIAL_NAME, f"Unexpected materials: {mat_names}"
    assert all(am == "OPAQUE" for am in alpha_modes), f"Non-OPAQUE alphaMode: {alpha_modes}"
    assert abs(bmin[2]) < 1e-4 and abs(bmax[2] - 1.0) < 1e-4, f"Z bounds not normalized [0, 1]: {bmin[2]}..{bmax[2]}"
    assert raw_nrm["opposing_normal_faces"] == 0, f"Opposing mean normals: {raw_nrm}"
    assert raw_nrm["opposing_any_corner_faces"] == 0, f"Opposing corner normals: {raw_nrm}"
    assert uv_audit["exact_uv_intersections"] == 0, f"UV overlaps: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"Zero-area UV tris: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVs: {uv_audit}"
    assert nm_edges == 0 and bnd_edges == 0 and wire_edges == 0, f"Topology NM={nm_edges} B={bnd_edges} W={wire_edges}"
    assert degen_faces == 0 and loose_verts == 0 and inward_shells == 0, f"Degen={degen_faces} Loose={loose_verts} Inward={inward_shells}"
    assert si_audit["same_shell_non_adj"] == 0, f"Same-shell non-adj SI: {si_audit}"
    assert si_audit["same_shell_shared1v"] == 0, f"Same-shell shared1v SI: {si_audit}"
    assert si_audit["shell_contact_components"] == 1, f"Expected 1 contact component, got {si_audit}"
    assert si_audit["max_shell_gap_m"] == 0.0, f"Expected max_shell_gap_m == 0.0, got {si_audit}"
    assert any(ex.get("model") == MODEL_ID and ex.get("study") == STUDY_ID for ex in node_extras), f"Missing extras: {node_extras}"

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "root_node_name": root_node_name,
        "gltf_root_node_name": root_node_name,
        "triangles": raw_tris,
        "raw_gltf_vertices": raw_verts,
        "raw_gltf_connected_shells": raw_shells,
        "welded_1e5_vertices": welded_verts,
        "welded_1e5_triangles": welded_tris,
        "welded_1e5_connected_shells": welded_shells,
        "materials": len(me.materials),
        "material_names": mat_names,
        "alpha_modes": alpha_modes,
        "embedded_images": embedded_images,
        "gltf_node_extras": node_extras,
        "uv_layers": len(me.uv_layers),
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in obj.location],
        "welded_non_manifold_edges": nm_edges,
        "welded_boundary_edges": bnd_edges,
        "welded_wire_edges": wire_edges,
        "welded_degenerate_faces": degen_faces,
        "welded_loose_verts": loose_verts,
        "welded_inward_normal_shells": inward_shells,
        "same_shell_non_adj": si_audit["same_shell_non_adj"],
        "same_shell_shared1v": si_audit["same_shell_shared1v"],
        "shell_contact_components": si_audit["shell_contact_components"],
        "max_shell_gap_m": si_audit["max_shell_gap_m"],
        "uv_min": [round(x, 5) for x in uv_min],
        "uv_max": [round(x, 5) for x in uv_max],
        "exact_uv_intersections": uv_audit["exact_uv_intersections"],
        "zero_area_uv_tris": uv_audit["zero_area_uv_tris"],
        "out_of_bounds_uvs": uv_audit["out_of_bounds_uvs"],
        "uv_candidate_pairs_tested": uv_audit["candidate_pairs_tested"],
        "opposing_normal_faces": raw_nrm["opposing_normal_faces"],
        "opposing_any_corner_faces": raw_nrm["opposing_any_corner_faces"],
        "min_dot_mean_vn_gn": raw_nrm["min_dot_mean_vn_gn"],
        "min_dot_corner_vn_gn": raw_nrm["min_dot_corner_vn_gn"],
        "check_sculpt_mjs": check_sculpt_out,
        "comparison_vs_original": {
            "original_source": "collectibles.glb / crinkleton_original.blend",
            "original_triangles": ORIG_RAW_TRIS,
            "new_triangles": raw_tris,
            "original_strict_self_crossings": ORIG_STRICT_SELF_CROSSINGS,
            "new_strict_self_crossings": si_audit["same_shell_non_adj"] + si_audit["same_shell_shared1v"],
            "original_welded_shells": ORIG_WELDED_SHELLS,
            "new_welded_shells": welded_shells,
            "original_non_manifold_edges": ORIG_NM_EDGES,
            "new_non_manifold_edges": nm_edges,
            "original_boundary_edges": ORIG_BND_EDGES,
            "new_boundary_edges": bnd_edges,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }

    # -----------------------------------------------------------------------
    # Balanced High-Contrast Studio Reflection Environment (NO white-out!)
    # -----------------------------------------------------------------------
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("FoilStudioWorld")
    scene.world = world
    world.use_nodes = True
    wnt = world.node_tree
    wnt.nodes.clear()

    w_out = wnt.nodes.new("ShaderNodeOutputWorld")
    w_mix = wnt.nodes.new("ShaderNodeMixShader")
    w_lp = wnt.nodes.new("ShaderNodeLightPath")

    bg_cam = wnt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.22, 0.22, 0.23, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0

    # High-contrast realistic studio dome: deep dark flags (0.04) + crisp silver softbox strips (1.15)
    # so metallic aluminum foil sparkles with rich dark-to-bright facets just like crinkleton.jpg!
    bg_env = wnt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Strength"].default_value = 1.06

    tex_coord = wnt.nodes.new("ShaderNodeTexCoord")
    wave = wnt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "DIAGONAL"
    wave.inputs["Scale"].default_value = 3.2
    wave.inputs["Distortion"].default_value = 2.6
    wave.inputs["Detail"].default_value = 2.0

    ramp = wnt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.34
    ramp.color_ramp.elements[0].color = (0.06, 0.065, 0.075, 1.0)
    ramp.color_ramp.elements[1].position = 0.76
    ramp.color_ramp.elements[1].color = (1.28, 1.29, 1.32, 1.0)

    wnt.links.new(tex_coord.outputs["Generated"], wave.inputs["Vector"])
    wnt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    wnt.links.new(ramp.outputs["Color"], bg_env.inputs["Color"])

    wnt.links.new(w_lp.outputs["Is Camera Ray"], w_mix.inputs["Fac"])
    wnt.links.new(bg_env.outputs["Background"], w_mix.inputs[1])
    wnt.links.new(bg_cam.outputs["Background"], w_mix.inputs[2])
    wnt.links.new(w_mix.outputs["Shader"], w_out.inputs["Surface"])

    def add_light(name, loc, rot_deg, energy, size=1.0, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.color = color
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lo)

    add_light("Key",  (-1.10, -1.65, 1.65), (48, 0, -34), 82.0, size=0.9, color=(1.00, 0.99, 0.97))
    add_light("Fill", ( 1.50, -1.20, 0.90), (66, 0,  50), 42.0, size=1.4, color=(0.92, 0.96, 1.00))
    add_light("Rim",  ( 0.25,  1.65, 1.40), (125, 0, 180), 66.0, size=1.0, color=(1.00, 0.98, 0.96))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=50.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    views = [
        ("2. Matched 3/4 Portrait",           (-0.46, -1.78, 0.59), (0.00, 0.00, 0.50), 50.0),
        ("3. Pure Side Profile (+90 deg)",    ( 1.85,  0.00, 0.50), (0.00, 0.00, 0.50), 50.0),
        ("4. Front Close-Up (Face & Tips)",   ( 0.00, -1.16, 0.67), (0.00, -0.02, 0.67), 56.0),
    ]

    rendered_color: list[Image.Image] = []
    for idx_v, (label, loc, tgt, lens) in enumerate(views):
        tmp_path = OUT_DIR / f"_tmp_preview_{idx_v}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        rendered_color.append(Image.open(tmp_path).convert("RGB"))
        tmp_path.unlink(missing_ok=True)

    ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    col_imgs = [ref_im] + rendered_color
    col_labels = [
        "1. Ref Plate: crinkleton.jpg",
        "2. Matched 3/4 Portrait",
        "3. Pure Side Profile (+90 deg)",
        "4. Front Close-Up (Smile, Eyes, Brows, Tips)",
    ]

    bar_h = 28
    cell_w, cell_h = 512, 512
    sheet = Image.new("RGB", (cell_w * 4, (cell_h + bar_h) * 2), (24, 25, 28))
    draw = ImageDraw.Draw(sheet)

    for c_idx, (im_rgb, label) in enumerate(zip(col_imgs, col_labels)):
        x0 = c_idx * cell_w
        draw.rectangle([x0, 0, x0 + cell_w, bar_h], fill=(22, 24, 28))
        draw.text((x0 + 10, 7), label, fill=(235, 238, 242))
        sheet.paste(im_rgb, (x0, bar_h))

        y_row2 = cell_h + bar_h
        draw.rectangle([x0, y_row2, x0 + cell_w, y_row2 + bar_h], fill=(22, 24, 28))
        draw.text((x0 + 10, y_row2 + 7), f"{label} [Rec.709 Gray]", fill=(215, 220, 226))
        sheet.paste(_to_rec709_gray(im_rgb), (x0, y_row2 + bar_h))

    sheet.save(PREVIEW_PATH, compress_level=6)
    print(f"Saved 4x2 preview sheet: {PREVIEW_PATH}")
    return metrics


def main():
    print(f"=== Building {ASSET_NAME} ({MODEL_ID}) ===")
    obj = build_crinkleton_mesh()
    tex_paths = generate_textures()
    assign_pbr_material(obj, tex_paths)

    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    print(f"Saved {BLEND_PATH}")

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=str(GLB_PATH),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
    )
    print(f"Exported {GLB_PATH}")

    res = subprocess.run(
        ["node", str(CHECK_SCULPT_JS), str(GLB_PATH)],
        capture_output=True,
        text=True,
        check=False,
    )
    print("check-sculpt.mjs exit:", res.returncode)
    print(res.stdout.strip())
    if res.stderr.strip():
        print("STDERR:", res.stderr.strip())
    assert res.returncode == 0, f"check-sculpt.mjs failed with code {res.returncode}!"

    check_out = {
        "exit_code": res.returncode,
        "stdout": [line for line in res.stdout.splitlines() if line.strip()],
    }

    metrics = audit_and_render_from_reimported_glb(GLB_PATH, check_out)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote verified metrics to {METRICS_PATH}")
    print(
        f"SUMMARY: root={metrics['root_node_name']}, tris={metrics['triangles']}, "
        f"shells={metrics['welded_1e5_connected_shells']}, contact_comps={metrics['shell_contact_components']}, "
        f"max_gap={metrics['max_shell_gap_m']}, SI=({metrics['same_shell_non_adj']},{metrics['same_shell_shared1v']}), "
        f"UV_ov={metrics['exact_uv_intersections']}, opp_nrm=({metrics['opposing_normal_faces']},{metrics['opposing_any_corner_faces']}), "
        f"dims={metrics['dimensions_blender_xyz']}"
    )


if __name__ == "__main__":
    main()
