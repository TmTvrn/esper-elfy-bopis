#!/usr/bin/env python3
"""
Neon Batch 5 Production Replacement: Tundra Belle (tundra_belle, Gallery 689)

Faithful, clean, low-poly OPAQUE GLB replacement matching `casting/refs/tundra_belle.jpg`
and `/tmp/tundra_belle_original.blend` stock orientation & proportions (~0.98 x 0.32 x 1.00):
  - Prancing Winter Centaur Stance: slender pale-ice cervine lower body with 3 faceted
    ice-crystal hooves planted flat on Z = 0.0 and front-left foreleg raised high in a
    proud prancing bend, adorned with 4 bright crimson satin ankle bows (collar, knot,
    twin loops, trailing notched ribbons) above 4 crisp faceted crystal hooves
  - Iconic Huge Sweeping Fluffy White Plume Tail: multi-layered sculpted S-curving snowy
    plume with 7 feathered lock tufts sweeping high behind her haunches
  - Tailored Crimson-Red Velvet Jacket, White Fur V-Collar & Snow-Cloth Bustle Skirt:
    hourglass crimson velvet coat with 4 gleaming domed gold buttons, lush white fur
    V-collar, 3/4 sleeves + crimson elbow/wrist gloves (right hand poised on hip, left
    hand gracefully raised palm-up toward the crystals), and pleated white snow-cloth
    bustle drape with bold crimson border trim
  - Expressive Joyful Face, Thick Side Braid, Flowing Snowy Hair, Pink-Lined Deer Ears &
    Faceted Silver-Ice Antlers: upward-tilted pale ice-blue face with sparkling sapphire
    eyes & snowflake catchlights, rosy cheeks, cheerful open smile, swept snowy bangs,
    back mane, thick sculpted woven side braid over right shoulder, long pink-lined ears,
    and branching silver-ice crystal antlers
  - 4 Ascending Floating Faceted Ice-Crystal Snowflake Flowers above her raised foreleg
    & hand (expected_assemblies = 5: 1 main body + 4 floating crystal stars)

Zero-Defect Technical Gates (12/12 neon_preflight.py):
  - Exact root node name == "tundra_belle", extras {model, study, expected_assemblies}
  - 1 OPAQUE PBR material (M_TundraBelle_B5), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - 3,000-4,400 tris (leaner & far cleaner than 5,442 raw tris in attic.glb)
  - 0 opposing normals, 0 UV overlaps, 0 OOB UVs, watertight welded manifold, 0 crossings
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = (
    REPO_ROOT
    / "art-source"
    / "shelf-atlas"
    / "display-lab"
    / "studies"
    / "neon"
    / "batch-5"
    / "tundra-belle"
)
TEX_DIR = OUT_DIR / "textures"
REF_IMG_PATH = (
    REPO_ROOT
    / "art-source"
    / "shelf-atlas"
    / "display-lab"
    / "casting"
    / "refs"
    / "tundra_belle.jpg"
)
PREFLIGHT_SCRIPT = (
    REPO_ROOT
    / "art-source"
    / "shelf-atlas"
    / "display-lab"
    / "studies"
    / "neon"
    / "tools"
    / "neon_preflight.py"
)
CHECK_SCULPT = REPO_ROOT / "tools" / "check-sculpt.mjs"

ASSET_NAME = "tundra_belle_b5"
MODEL_ID = "tundra_belle"
STUDY_ID = "neon-batch-5"
MATERIAL_NAME = "M_TundraBelle_B5"
EXPECTED_ASSEMBLIES = 5  # 1 main centaur assembly + 4 floating crystal snowflake flowers
TEX_SIZE = 1024

ORIG_RAW_TRIS = 5442
ORIG_BBOX_SIZE = [0.98343, 0.31849, 1.0]

# ---------------------------------------------------------------------------
# Strictly Disjoint UV Atlas Layout in [0.015, 0.985]^2
# All rects are (u0, v0, u1, v1) with Blender UV V=0 bottom, V=1 top.
# ---------------------------------------------------------------------------
UV_HERO = {
    "head_front":   (0.015, 0.645, 0.355, 0.985),  # 348 x 348 px expressive face!
    "head_back":    (0.365, 0.855, 0.465, 0.985),  # pale frost-blue skull back
    "bustle_skirt": (0.475, 0.855, 0.775, 0.985),  # white snow-cloth bustle + crimson border
    "jacket_front": (0.365, 0.645, 0.615, 0.845),  # crimson velvet bodice + V-neck chest
    "jacket_back":  (0.625, 0.645, 0.775, 0.845),  # crimson velvet back bodice
    "deer_body":    (0.785, 0.645, 0.985, 0.985),  # frosty ice-white cervine lower body
}

UV_ZONES = {
    "tail_plume":    (0.015, 0.425, 0.495, 0.635),  # sweeping snowy white plume + feather tufts
    "hair_braid":    (0.505, 0.425, 0.985, 0.635),  # snowy hair crown, bangs, locks, side braid
    "crystals":      (0.015, 0.215, 0.495, 0.415),  # 4 crystal flowers, 4 crystal hooves, antlers
    "crimson_gear":  (0.505, 0.215, 0.985, 0.415),  # sleeves, gloves, 4 crimson ankle bows
    "legs_ears_fur": (0.015, 0.015, 0.780, 0.205),  # 4 deer legs, fur V-collar, pink-lined ears
    "gold_accents":  (0.790, 0.015, 0.985, 0.205),  # 4 gold buttons + neck/wrist ice skin
}


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Shelf Packer
# ---------------------------------------------------------------------------
class UVShelfPacker:
    """Packs strictly disjoint rectangular UV tiles inside a reserved UV zone."""

    def __init__(self, zone: tuple[float, float, float, float], pad: float = 0.0026):
        self.u0, self.v0, self.u1, self.v1 = zone
        self.pad = pad
        self.cur_u = self.u0 + pad
        self.cur_v = self.v0 + pad
        self.row_h = 0.0
        self.allocated: list[tuple[float, float, float, float]] = []

    def alloc(self, w: float, h: float) -> tuple[float, float, float, float]:
        if self.cur_u + w + self.pad > self.u1:
            self.cur_u = self.u0 + self.pad
            self.cur_v += self.row_h + self.pad
            self.row_h = 0.0
        if self.cur_v + h + self.pad > self.v1:
            raise RuntimeError(
                f"UVShelfPacker overflow! Requested ({w:.4f}, {h:.4f}) at "
                f"({self.cur_u:.4f}, {self.cur_v:.4f}) in zone {(self.u0, self.v0, self.u1, self.v1)}"
            )
        box = (self.cur_u, self.cur_v, self.cur_u + w, self.cur_v + h)
        self.cur_u += w + self.pad
        self.row_h = max(self.row_h, h)
        self.allocated.append(box)
        return box


# ---------------------------------------------------------------------------
# Math & Curve Helpers
# ---------------------------------------------------------------------------
def smoothstep(e0: float, e1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3.0 - 2.0 * t)


def bezier_quad(p0: Vector, p1: Vector, p2: Vector, t: float) -> Vector:
    u = 1.0 - t
    return p0 * (u * u) + p1 * (2.0 * u * t) + p2 * (t * t)


def bezier_cubic(p0: Vector, p1: Vector, p2: Vector, p3: Vector, t: float) -> Vector:
    u = 1.0 - t
    return (
        p0 * (u * u * u)
        + p1 * (3.0 * u * u * t)
        + p2 * (3.0 * u * t * t)
        + p3 * (t * t * t)
    )


def sample_polyline_cubic(p0, p1, p2, p3, n_pts: int) -> list[Vector]:
    v0, v1, v2, v3 = Vector(p0), Vector(p1), Vector(p2), Vector(p3)
    return [bezier_cubic(v0, v1, v2, v3, i / (n_pts - 1)) for i in range(n_pts)]


def sample_polyline_quad(p0, p1, p2, n_pts: int) -> list[Vector]:
    v0, v1, v2 = Vector(p0), Vector(p1), Vector(p2)
    return [bezier_quad(v0, v1, v2, i / (n_pts - 1)) for i in range(n_pts)]


def parallel_transport_frames(pts: list[Vector], hint_up: Vector | None = None):
    """Twist-free orthonormal (tangent, normal, binormal) frames along a polyline."""
    n = len(pts)
    tangents = []
    for i in range(n):
        if i == 0:
            t = pts[1] - pts[0]
        elif i == n - 1:
            t = pts[-1] - pts[-2]
        else:
            t = pts[i + 1] - pts[i - 1]
        tangents.append(t.normalized())

    t0 = tangents[0]
    if hint_up is None or abs(t0.dot(hint_up.normalized())) > 0.92:
        cand = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.85 else Vector((1.0, 0.0, 0.0))
    else:
        cand = hint_up.normalized()
    n0 = (cand - t0 * cand.dot(t0)).normalized()
    b0 = t0.cross(n0).normalized()

    normals = [n0]
    binormals = [b0]
    for i in range(1, n):
        tp = tangents[i - 1]
        ti = tangents[i]
        axis = tp.cross(ti)
        if axis.length > 1e-8:
            ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
            rot = Matrix.Rotation(ang, 3, axis.normalized())
            ni = (rot @ normals[-1]).normalized()
        else:
            ni = normals[-1].copy()
        ni = (ni - ti * ni.dot(ti)).normalized()
        bi = ti.cross(ni).normalized()
        normals.append(ni)
        binormals.append(bi)
    return tangents, normals, binormals


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder
# ---------------------------------------------------------------------------
class TundraBelleBuilder:
    """Constructs clean watertight manifold shells with strictly disjoint UVs."""

    def __init__(self):
        self.shells: list[dict] = []
        self.packers = {
            name: UVShelfPacker(rect, pad=0.0026)
            for name, rect in UV_ZONES.items()
        }
        self.painted_boxes: dict[str, list[dict]] = {
            "tail_plume": [],
            "hair": [],
            "braid": [],
            "crystal_flower": [],
            "crystal_hoof": [],
            "antler": [],
            "crimson_velvet": [],
            "crimson_bow": [],
            "deer_leg": [],
            "fur_collar": [],
            "deer_ear": [],
            "gold": [],
            "ice_skin": [],
        }

    def _add_shell(
        self,
        name: str,
        verts: list[Vector],
        faces: list[tuple[int, int, int]],
        face_uvs: list[list[tuple[float, float]]],
        sharp_deg: float = 46.0,
    ):
        assert len(faces) == len(face_uvs), f"UV count mismatch in {name}"
        vol = 0.0
        for i0, i1, i2 in faces:
            vol += verts[i0].dot(verts[i1].cross(verts[i2])) / 6.0
        if vol < 0.0:
            faces = [(i0, i2, i1) for (i0, i1, i2) in faces]
            face_uvs = [[uv[0], uv[2], uv[1]] for uv in face_uvs]
            vol = -vol
        assert vol > 1e-11, f"Degenerate zero-volume shell {name}: vol={vol}"
        self.shells.append({
            "name": name,
            "verts": verts,
            "faces": faces,
            "face_uvs": face_uvs,
            "sharp_deg": sharp_deg,
        })

    def add_swept_tube(
        self,
        name: str,
        pts: list[Vector],
        radii: list[tuple[float, float]],
        n_sides: int,
        uv_box: tuple[float, float, float, float],
        hint_up: Vector | None = None,
        twist_rad: float = 0.0,
        angle_offset: float = 0.0,
        sharp_deg: float = 46.0,
        profile_fn=None,
    ):
        """
        Sweeps a closed n_sides polygonal tube along pts with elliptical radii (rn, rb).
        Maps side strip + both end caps strictly disjointly inside uv_box!
        V runs 0 (start) -> 1 (end) along tube length.
        """
        m = len(pts)
        assert m >= 2 and len(radii) == m
        tangents, normals, binormals = parallel_transport_frames(pts, hint_up=hint_up)

        verts: list[Vector] = []
        for i in range(m):
            t_frac = i / (m - 1)
            rn, rb = radii[i]
            n_vec, b_vec = normals[i], binormals[i]
            tw = twist_rad * t_frac + angle_offset
            for j in range(n_sides):
                ang = (2.0 * math.pi * j) / n_sides + tw
                if profile_fn is not None:
                    cn, cb = profile_fn(ang, t_frac)
                else:
                    cn, cb = math.cos(ang), math.sin(ang)
                p = pts[i] + n_vec * (rn * cn) + b_vec * (rb * cb)
                verts.append(p)

        # Slightly domed end caps so cap normals stay smooth & strictly outward
        cap_start_off = min(radii[0][0], radii[0][1]) * 0.25
        cap_end_off = min(radii[-1][0], radii[-1][1]) * 0.25
        c0_idx = len(verts)
        verts.append(pts[0] - tangents[0] * cap_start_off)
        c1_idx = len(verts)
        verts.append(pts[-1] + tangents[-1] * cap_end_off)

        u0, v0, u1, v1 = uv_box
        uw = u1 - u0
        vh = v1 - v0
        # Side strip uses left 80% of width; caps use right 18% stacked vertically
        side_u0 = u0 + 0.004 * uw
        side_u1 = u0 + 0.796 * uw
        side_v0 = v0 + 0.008 * vh
        side_v1 = v1 - 0.008 * vh

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        for i in range(m - 1):
            va = side_v0 + (i / (m - 1)) * (side_v1 - side_v0)
            vb = side_v0 + ((i + 1) / (m - 1)) * (side_v1 - side_v0)
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                ua = side_u0 + (j / n_sides) * (side_u1 - side_u0)
                ub = side_u0 + ((j + 1) / n_sides) * (side_u1 - side_u0)
                v00 = i * n_sides + j
                v01 = i * n_sides + jn
                v10 = (i + 1) * n_sides + j
                v11 = (i + 1) * n_sides + jn
                faces.append((v00, v01, v11))
                face_uvs.append([(ua, va), (ub, va), (ub, vb)])
                faces.append((v00, v11, v10))
                face_uvs.append([(ua, va), (ub, vb), (ua, vb)])

        # End caps strictly disjoint inside right strip
        cap_u_c = u0 + 0.900 * uw
        cap_r_u = 0.082 * uw
        cap_r_v = min(0.20 * vh, cap_r_u)
        cap0_vc = v0 + 0.25 * vh
        cap1_vc = v0 + 0.75 * vh

        for j in range(n_sides):
            jn = (j + 1) % n_sides
            a0 = (2.0 * math.pi * j) / n_sides
            a1 = (2.0 * math.pi * (j + 1)) / n_sides
            # Start cap (bottom)
            p_uv0 = (cap_u_c + cap_r_u * math.cos(a0), cap0_vc + cap_r_v * math.sin(a0))
            p_uv1 = (cap_u_c + cap_r_u * math.cos(a1), cap0_vc + cap_r_v * math.sin(a1))
            faces.append((c0_idx, jn, j))
            face_uvs.append([(cap_u_c, cap0_vc), p_uv1, p_uv0])
            # End cap (top)
            q_uv0 = (cap_u_c + cap_r_u * math.cos(a0), cap1_vc + cap_r_v * math.sin(a0))
            q_uv1 = (cap_u_c + cap_r_u * math.cos(a1), cap1_vc + cap_r_v * math.sin(a1))
            base = (m - 1) * n_sides
            faces.append((c1_idx, base + j, base + jn))
            face_uvs.append([(cap_u_c, cap1_vc), q_uv0, q_uv1])

        self._add_shell(name, verts, faces, face_uvs, sharp_deg=sharp_deg)

    def add_ellipsoid(
        self,
        name: str,
        center: Vector,
        radii: tuple[float, float, float],
        rot_mat: Matrix,
        n_lon: int,
        n_lat: int,
        uv_box: tuple[float, float, float, float],
        sharp_deg: float = 46.0,
        deform_fn=None,
    ):
        """Closed UV sphere/ellipsoid with strictly non-overlapping rectangular UV grid."""
        rx, ry, rz = radii
        verts: list[Vector] = []
        # Bottom pole
        p_bot = Vector((0.0, 0.0, -rz))
        if deform_fn:
            p_bot = deform_fn(p_bot, 0.0, -1.0)
        verts.append(center + rot_mat @ p_bot)

        # Intermediate rings (1 .. n_lat-1)
        for i in range(1, n_lat):
            phi = -0.5 * math.pi + math.pi * (i / n_lat)
            cphi = math.cos(phi)
            sphi = math.sin(phi)
            for j in range(n_lon):
                theta = (2.0 * math.pi * j) / n_lon
                local = Vector((rx * cphi * math.sin(theta), -ry * cphi * math.cos(theta), rz * sphi))
                if deform_fn:
                    local = deform_fn(local, theta, sphi)
                verts.append(center + rot_mat @ local)

        # Top pole
        p_top = Vector((0.0, 0.0, +rz))
        if deform_fn:
            p_top = deform_fn(p_top, 0.0, +1.0)
        top_idx = len(verts)
        verts.append(center + rot_mat @ p_top)

        u0, v0, u1, v1 = uv_box
        pad_u = 0.008 * (u1 - u0)
        pad_v = 0.008 * (v1 - v0)
        ua0, ua1 = u0 + pad_u, u1 - pad_u
        va0, va1 = v0 + pad_v, v1 - pad_v

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        # Bottom cap
        v_ring1 = va0 + (1.0 / n_lat) * (va1 - va0)
        for j in range(n_lon):
            jn = (j + 1) % n_lon
            u_a = ua0 + (j / n_lon) * (ua1 - ua0)
            u_b = ua0 + ((j + 1) / n_lon) * (ua1 - ua0)
            u_m = 0.5 * (u_a + u_b)
            faces.append((0, 1 + jn, 1 + j))
            face_uvs.append([(u_m, va0), (u_b, v_ring1), (u_a, v_ring1)])

        # Middle bands
        for i in range(1, n_lat - 1):
            va = va0 + (i / n_lat) * (va1 - va0)
            vb = va0 + ((i + 1) / n_lat) * (va1 - va0)
            r0 = 1 + (i - 1) * n_lon
            r1 = 1 + i * n_lon
            for j in range(n_lon):
                jn = (j + 1) % n_lon
                u_a = ua0 + (j / n_lon) * (ua1 - ua0)
                u_b = ua0 + ((j + 1) / n_lon) * (ua1 - ua0)
                faces.append((r0 + j, r0 + jn, r1 + jn))
                face_uvs.append([(u_a, va), (u_b, va), (u_b, vb)])
                faces.append((r0 + j, r1 + jn, r1 + j))
                face_uvs.append([(u_a, va), (u_b, vb), (u_a, vb)])

        # Top cap
        r_last = 1 + (n_lat - 2) * n_lon
        v_last = va0 + ((n_lat - 1) / n_lat) * (va1 - va0)
        for j in range(n_lon):
            jn = (j + 1) % n_lon
            u_a = ua0 + (j / n_lon) * (ua1 - ua0)
            u_b = ua0 + ((j + 1) / n_lon) * (ua1 - ua0)
            u_m = 0.5 * (u_a + u_b)
            faces.append((top_idx, r_last + j, r_last + jn))
            face_uvs.append([(u_m, va1), (u_a, v_last), (u_b, v_last)])

        self._add_shell(name, verts, faces, face_uvs, sharp_deg=sharp_deg)

    def add_split_hemisphere_loft(
        self,
        name: str,
        center: Vector,
        rot_mat: Matrix,
        n_lon_half: int,
        n_lat: int,
        uv_front: tuple[float, float, float, float],
        uv_back: tuple[float, float, float, float],
        point_fn,
        sharp_deg: float = 48.0,
    ):
        """
        Builds a closed sculpted loft (e.g. Head or Torso) where:
          - Front hemisphere (theta in [-pi/2, +pi/2], facing -Y) maps linearly to uv_front!
          - Back hemisphere (theta in [+pi/2, +3*pi/2], facing +Y) maps linearly to uv_back!
        Guarantees 100% injective, strictly non-overlapping UVs with huge texel density on front!
        """
        n_lon = 2 * n_lon_half
        verts: list[Vector] = []
        verts.append(center + rot_mat @ point_fn(0.0, -1.0))  # bottom pole

        for i in range(1, n_lat):
            v_frac = i / n_lat  # 0..1 bottom->top
            s_lat = 2.0 * v_frac - 1.0  # -1..+1
            for j in range(n_lon):
                # j = 0 -> theta = -pi/2 (-X right side), j = n_lon_half/2 -> theta = 0 (-Y front),
                # j = n_lon_half -> theta = +pi/2 (+X left side)
                theta = -0.5 * math.pi + (2.0 * math.pi * j) / n_lon
                verts.append(center + rot_mat @ point_fn(theta, s_lat))

        top_idx = len(verts)
        verts.append(center + rot_mat @ point_fn(0.0, +1.0))  # top pole

        def map_uv(j_idx: int, j_end: int, i_idx: int, is_back: bool) -> tuple[float, float]:
            box = uv_back if is_back else uv_front
            u0, v0, u1, v1 = box
            pu = 0.008 * (u1 - u0)
            pv = 0.008 * (v1 - v0)
            if not is_back:
                lu = j_idx / n_lon_half
            else:
                lu = (j_idx - n_lon_half) / n_lon_half
            lv = i_idx / n_lat
            return (u0 + pu + lu * (u1 - u0 - 2 * pu), v0 + pv + lv * (v1 - v0 - 2 * pv))

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        # Bottom cap
        for j in range(n_lon):
            jn = (j + 1) % n_lon
            is_back = j >= n_lon_half
            ua, v1_uv = map_uv(j, j + 1, 1, is_back)
            ub, _ = map_uv(j + 1, j + 1, 1, is_back)
            _, v0_uv = map_uv(j, j + 1, 0, is_back)
            faces.append((0, 1 + jn, 1 + j))
            face_uvs.append([(0.5 * (ua + ub), v0_uv), (ub, v1_uv), (ua, v1_uv)])

        # Middle bands
        for i in range(1, n_lat - 1):
            r0 = 1 + (i - 1) * n_lon
            r1 = 1 + i * n_lon
            for j in range(n_lon):
                jn = (j + 1) % n_lon
                is_back = j >= n_lon_half
                ua, va = map_uv(j, j + 1, i, is_back)
                ub, vb = map_uv(j + 1, j + 1, i + 1, is_back)
                faces.append((r0 + j, r0 + jn, r1 + jn))
                face_uvs.append([(ua, va), (ub, va), (ub, vb)])
                faces.append((r0 + j, r1 + jn, r1 + j))
                face_uvs.append([(ua, va), (ub, vb), (ua, vb)])

        # Top cap
        r_last = 1 + (n_lat - 2) * n_lon
        for j in range(n_lon):
            jn = (j + 1) % n_lon
            is_back = j >= n_lon_half
            ua, v_l = map_uv(j, j + 1, n_lat - 1, is_back)
            ub, _ = map_uv(j + 1, j + 1, n_lat - 1, is_back)
            _, v_t = map_uv(j, j + 1, n_lat, is_back)
            faces.append((top_idx, r_last + j, r_last + jn))
            face_uvs.append([(0.5 * (ua + ub), v_t), (ua, v_l), (ub, v_l)])

        self._add_shell(name, verts, faces, face_uvs, sharp_deg=sharp_deg)

    # -----------------------------------------------------------------------
    # 1. Quadruped Deer Lower Body & 4 Prancing Legs + Hooves + Crimson Bows
    # -----------------------------------------------------------------------
    def add_deer_lower_body(self):
        """Slender, graceful winter cervine barrel, chest ruff, and rounded haunches."""
        # Spine runs from rump (-0.275) forward to proud chest (+0.055)
        n_rings = 8
        n_sides = 8
        pts = []
        radii = []
        for i in range(n_rings):
            t = i / (n_rings - 1)  # 0 = rump (-X), 1 = front chest (+X)
            x = -0.275 + t * 0.335
            z = 0.432 - 0.012 * math.sin(math.pi * t) + 0.018 * (t ** 2)
            if t < 0.14:
                s = smoothstep(0.0, 0.14, t)
                rz = 0.028 + 0.044 * s
                ry = 0.026 + 0.044 * s
            elif t < 0.78:
                u = (t - 0.14) / 0.64
                rz = 0.072 - 0.012 * math.sin(math.pi * u) + 0.008 * u
                ry = 0.070 - 0.008 * math.sin(math.pi * u) + 0.002 * u
            else:
                s = 1.0 - smoothstep(0.78, 1.0, t)
                rz = 0.022 + 0.058 * s
                ry = 0.022 + 0.048 * s
            pts.append(Vector((x, 0.0, z)))
            radii.append((rz, ry))

        def body_profile(ang: float, t: float):
            cn = math.cos(ang)
            cb = math.sin(ang)
            if cn > 0.0:
                cn *= 0.88
            else:
                cn *= 1.05 + 0.14 * smoothstep(0.55, 0.90, t)
            return cn, cb

        self.add_swept_tube(
            "deer_body",
            pts,
            radii,
            n_sides=n_sides,
            uv_box=UV_HERO["deer_body"],
            hint_up=Vector((0.0, 0.0, 1.0)),
            sharp_deg=52.0,
            profile_fn=body_profile,
        )

        # Fluffy front chest fur ruff beneath her crimson jacket peplum
        ruff_box = self.packers["legs_ears_fur"].alloc(0.074, 0.074)
        self.painted_boxes["fur_collar"].append({"box": ruff_box})
        self.add_ellipsoid(
            "deer_chest_ruff",
            center=Vector((0.028, -0.004, 0.405)),
            radii=(0.046, 0.044, 0.054),
            rot_mat=Euler((0.0, math.radians(18), 0.0)).to_matrix(),
            n_lon=6,
            n_lat=4,
            uv_box=ruff_box,
            sharp_deg=55.0,
        )

    def _add_faceted_crystal_hoof(
        self,
        name: str,
        ankle_pt: Vector,
        tip_pt: Vector,
        forward_dir: Vector,
        is_planted: bool,
    ):
        """
        Crisp 6-sided faceted diamond-cut ice-crystal deer hoof.
        Planted hooves sit cleanly flat at Z = 0.000; raised hoof tapers to a crystal point!
        """
        axis = (tip_pt - ankle_pt)
        length = axis.length
        d = axis.normalized()
        f = (forward_dir - d * forward_dir.dot(d)).normalized()
        r = d.cross(f).normalized()

        if is_planted:
            rings_spec = [
                (-0.14, 0.017, 0.014, 0.000),
                ( 0.25, 0.022, 0.018, 0.004),
                ( 0.68, 0.027, 0.021, 0.009),
                ( 1.00, 0.020, 0.016, 0.010),
            ]
        else:
            rings_spec = [
                (-0.15, 0.017, 0.014, 0.000),
                ( 0.25, 0.023, 0.019, 0.003),
                ( 0.60, 0.022, 0.018, 0.004),
                ( 0.92, 0.009, 0.007, 0.002),
            ]

        n_sides = 6
        verts: list[Vector] = []
        for s_frac, rf, rr, f_off in rings_spec:
            c = ankle_pt + d * (s_frac * length) + f * f_off
            for j in range(n_sides):
                ang = (2.0 * math.pi * j) / n_sides
                p = c + f * (rf * math.cos(ang)) + r * (rr * math.sin(ang))
                if is_planted and s_frac >= 0.99:
                    p.z = tip_pt.z
                verts.append(p)

        c_top_idx = len(verts)
        verts.append(ankle_pt - d * (0.20 * length))
        c_bot_idx = len(verts)
        if is_planted:
            bot_p = tip_pt + f * 0.010
            bot_p.z = tip_pt.z
            verts.append(bot_p)
        else:
            verts.append(tip_pt + d * 0.006 + f * 0.002)

        uv_box = self.packers["crystals"].alloc(0.072, 0.072)
        self.painted_boxes["crystal_hoof"].append({"box": uv_box})
        u0, v0, u1, v1 = uv_box
        uw, vh = u1 - u0, v1 - v0
        su0, su1 = u0 + 0.01 * uw, u0 + 0.78 * uw
        sv0, sv1 = v0 + 0.02 * vh, v1 - 0.02 * vh

        faces = []
        face_uvs = []
        nr = len(rings_spec)
        for i in range(nr - 1):
            va = sv0 + (i / (nr - 1)) * (sv1 - sv0)
            vb = sv0 + ((i + 1) / (nr - 1)) * (sv1 - sv0)
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                ua = su0 + (j / n_sides) * (su1 - su0)
                ub = su0 + ((j + 1) / n_sides) * (su1 - su0)
                a0 = i * n_sides + j
                a1 = i * n_sides + jn
                b0 = (i + 1) * n_sides + j
                b1 = (i + 1) * n_sides + jn
                faces.append((a0, a1, b1))
                face_uvs.append([(ua, va), (ub, va), (ub, vb)])
                faces.append((a0, b1, b0))
                face_uvs.append([(ua, va), (ub, vb), (ua, vb)])

        cu = u0 + 0.89 * uw
        cru = 0.08 * uw
        crv = min(0.19 * vh, cru)
        cv0, cv1 = v0 + 0.25 * vh, v0 + 0.75 * vh
        base_bot = (nr - 1) * n_sides
        for j in range(n_sides):
            jn = (j + 1) % n_sides
            a0 = (2.0 * math.pi * j) / n_sides
            a1 = (2.0 * math.pi * (j + 1)) / n_sides
            faces.append((c_top_idx, jn, j))
            face_uvs.append([
                (cu, cv0),
                (cu + cru * math.cos(a1), cv0 + crv * math.sin(a1)),
                (cu + cru * math.cos(a0), cv0 + crv * math.sin(a0)),
            ])
            faces.append((c_bot_idx, base_bot + j, base_bot + jn))
            face_uvs.append([
                (cu, cv1),
                (cu + cru * math.cos(a0), cv1 + crv * math.sin(a0)),
                (cu + cru * math.cos(a1), cv1 + crv * math.sin(a1)),
            ])

        self._add_shell(name, verts, faces, face_uvs, sharp_deg=26.0)

    def _add_crimson_ankle_bow(
        self,
        name: str,
        center: Vector,
        leg_dir: Vector,
        bow_out_dir: Vector,
    ):
        """
        Bright crimson satin ankle bow right above each crystal hoof:
        wrap collar + front knot + 2 curved ribbon loops + 2 fluttering ribbon tails!
        """
        up = leg_dir.normalized()
        if up.z < 0:
            up = -up
        out = (bow_out_dir - up * bow_out_dir.dot(up)).normalized()
        side = up.cross(out).normalized()

        b_box = self.packers["crimson_gear"].alloc(0.044, 0.032)
        self.painted_boxes["crimson_bow"].append({"box": b_box})
        rot_band = Matrix((side, out, up)).transposed()
        self.add_ellipsoid(
            f"{name}_band",
            center=center,
            radii=(0.022, 0.024, 0.011),
            rot_mat=rot_band,
            n_lon=6,
            n_lat=3,
            uv_box=b_box,
            sharp_deg=50.0,
        )

        knot_c = center + out * 0.020
        k_box = self.packers["crimson_gear"].alloc(0.032, 0.032)
        self.painted_boxes["crimson_bow"].append({"box": k_box})
        self.add_ellipsoid(
            f"{name}_knot",
            center=knot_c,
            radii=(0.011, 0.010, 0.010),
            rot_mat=rot_band,
            n_lon=5,
            n_lat=3,
            uv_box=k_box,
            sharp_deg=50.0,
        )

        for sgn, lbl in [(-1.0, "L"), (+1.0, "R")]:
            lp_box = self.packers["crimson_gear"].alloc(0.042, 0.032)
            self.painted_boxes["crimson_bow"].append({"box": lp_box})
            pts = [
                knot_c - out * 0.004,
                knot_c + side * (sgn * 0.022) + out * 0.005 + up * 0.006,
                knot_c + side * (sgn * 0.036) - out * 0.002 + up * 0.000,
            ]
            rads = [(0.0055, 0.0045), (0.0130, 0.0054), (0.0045, 0.0034)]
            self.add_swept_tube(
                f"{name}_loop_{lbl}",
                pts,
                rads,
                n_sides=4,
                uv_box=lp_box,
                hint_up=up,
                sharp_deg=48.0,
            )

            tl_box = self.packers["crimson_gear"].alloc(0.042, 0.032)
            self.painted_boxes["crimson_bow"].append({"box": tl_box})
            tpts = [
                knot_c - out * 0.002 - up * 0.002,
                knot_c + side * (sgn * 0.018) + out * 0.005 - up * 0.026,
                knot_c + side * (sgn * 0.030) + out * 0.000 - up * 0.054,
            ]
            trads = [(0.0045, 0.0032), (0.0090, 0.0028), (0.0040, 0.0022)]
            self.add_swept_tube(
                f"{name}_tail_{lbl}",
                tpts,
                trads,
                n_sides=4,
                uv_box=tl_box,
                hint_up=out,
                sharp_deg=48.0,
            )

    def add_four_prancing_legs(self):
        """
        4 slender cervine legs matching `tundra_belle.jpg` & `/tmp/tundra_belle_original.blend`:
          - Hind-Left  (-X, -Y): planted at Z = 0.000
          - Hind-Right (-X, +Y): planted at Z = 0.000 (angled forward in graceful prance)
          - Front-Right (+X, -Y): proudly extended forward, planted at Z = 0.000
          - Front-Left  (+X, +Y): RAISED HIGH in proud prancing bend, hoof poised in air!
        """
        legs_data = [
            (
                "leg_hl",
                [
                    Vector((-0.220, -0.042, 0.430)),
                    Vector((-0.262, -0.044, 0.332)),
                    Vector((-0.324, -0.038, 0.228)),
                    Vector((-0.342, -0.034, 0.155)),
                    Vector((-0.354, -0.030, 0.088)),
                ],
                [(0.046, 0.036), (0.035, 0.028), (0.019, 0.017), (0.015, 0.014), (0.016, 0.015)],
                Vector((-0.356, -0.030, 0.000)),
                Vector((1.0, -0.25, 0.0)),
                Vector((0.25, -1.0, 0.0)),
                True,
            ),
            (
                "leg_hr",
                [
                    Vector((-0.195, +0.040, 0.430)),
                    Vector((-0.232, +0.048, 0.328)),
                    Vector((-0.238, +0.064, 0.215)),
                    Vector((-0.205, +0.072, 0.150)),
                    Vector((-0.174, +0.078, 0.088)),
                ],
                [(0.044, 0.035), (0.034, 0.027), (0.018, 0.016), (0.015, 0.014), (0.016, 0.015)],
                Vector((-0.168, +0.078, 0.000)),
                Vector((1.0, -0.20, 0.0)),
                Vector((0.30, -1.0, 0.0)),
                True,
            ),
            (
                "leg_fr",
                [
                    Vector((-0.012, -0.040, 0.425)),
                    Vector((+0.015, -0.050, 0.342)),
                    Vector((+0.048, -0.064, 0.248)),
                    Vector((+0.082, -0.074, 0.168)),
                    Vector((+0.114, -0.082, 0.088)),
                ],
                [(0.044, 0.034), (0.032, 0.026), (0.020, 0.018), (0.0155, 0.0145), (0.016, 0.015)],
                Vector((+0.125, -0.084, 0.000)),
                Vector((1.0, -0.25, 0.0)),
                Vector((0.25, -1.0, 0.0)),
                True,
            ),
            (
                "leg_fl",  # PROUD RAISED PRANCING FORELEG!
                [
                    Vector((+0.012, +0.030, 0.422)),
                    Vector((+0.082, +0.026, 0.468)),
                    Vector((+0.158, +0.018, 0.518)),  # proud high prancing knee!
                    Vector((+0.172, +0.016, 0.456)),
                    Vector((+0.162, +0.016, 0.358)),  # poised fetlock/ankle
                ],
                [
                    (0.040, 0.032),
                    (0.027, 0.023),
                    (0.019, 0.017),
                    (0.016, 0.015),
                    (0.0155, 0.0145),
                ],
                Vector((+0.132, +0.014, 0.272)),  # poised faceted ice crystal hoof!
                Vector((0.85, -0.40, -0.30)),
                Vector((0.35, -1.0, 0.0)),
                False,
            ),
        ]

        for name, pts, rads, hoof_tip, hoof_fwd, bow_out, is_planted in legs_data:
            leg_box = self.packers["legs_ears_fur"].alloc(0.082, 0.086)
            self.painted_boxes["deer_leg"].append({"box": leg_box})
            self.add_swept_tube(
                name,
                pts,
                rads,
                n_sides=6,
                uv_box=leg_box,
                hint_up=Vector((0.0, 1.0, 0.0)),
                sharp_deg=50.0,
            )
            ankle = pts[-1]
            self._add_faceted_crystal_hoof(f"{name}_hoof", ankle, hoof_tip, hoof_fwd, is_planted)
            leg_dir = (pts[-2] - pts[-1]).normalized()
            self._add_crimson_ankle_bow(f"{name}_bow", ankle + leg_dir * 0.010, leg_dir, bow_out)

    # -----------------------------------------------------------------------
    # 2. Iconic Huge Sweeping Fluffy White Plume Tail
    # -----------------------------------------------------------------------
    def add_sweeping_plume_tail(self):
        """
        Huge, dramatic, gracefully S-curving multi-layered snowy-white winter plume tail
        sweeping behind her haunches to X ~ -0.495, Z ~ 0.74 with distinct feathery tips!
        """
        core_pts = sample_polyline_cubic(
            (-0.255, 0.000, 0.445),
            (-0.420, 0.004, 0.432),
            (-0.500, 0.006, 0.635),
            (-0.305, 0.002, 0.735),
            n_pts=8,
        )
        core_rads = []
        for i in range(len(core_pts)):
            t = i / (len(core_pts) - 1)
            env = 0.40 + 0.80 * math.sin(math.pi * (t ** 0.70))
            if t > 0.78:
                env *= 1.0 - 0.72 * smoothstep(0.78, 1.0, t)
            core_rads.append((0.068 * env, 0.056 * env))

        core_box = self.packers["tail_plume"].alloc(0.112, 0.094)
        self.painted_boxes["tail_plume"].append({"box": core_box})
        self.add_swept_tube(
            "tail_plume_core",
            core_pts,
            core_rads,
            n_sides=7,
            uv_box=core_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=54.0,
        )

        # 6 Lush sculpted feathery snow-plume tufts fanning dramatically at the crest & outer edge!
        tufts = [
            # Topmost sweeping crest curl
            (
                (-0.380, 0.002, 0.565),
                (-0.475, 0.005, 0.665),
                (-0.415, 0.004, 0.750),
                (-0.278, 0.000, 0.748),
                0.044, 0.032,
            ),
            # Dramatic outer upper-left fanned feather tip (-X crest spike!)
            (
                (-0.370, -0.014, 0.525),
                (-0.470, -0.020, 0.585),
                (-0.515, -0.018, 0.675),
                (-0.440, -0.010, 0.732),
                0.038, 0.026,
            ),
            # Back-side upper feather lock (+Y for full 360 plume richness!)
            (
                (-0.370, +0.018, 0.525),
                (-0.468, +0.026, 0.585),
                (-0.502, +0.024, 0.672),
                (-0.420, +0.014, 0.728),
                0.038, 0.026,
            ),
            # Mid-outer sweeping flame-like feather flare (-X)
            (
                (-0.335, -0.012, 0.462),
                (-0.445, -0.022, 0.490),
                (-0.505, -0.020, 0.575),
                (-0.490, -0.012, 0.648),
                0.042, 0.028,
            ),
            # Lower sweeping belly plume tuft
            (
                (-0.295, -0.006, 0.440),
                (-0.395, -0.012, 0.412),
                (-0.468, -0.010, 0.455),
                (-0.482, -0.005, 0.530),
                0.038, 0.026,
            ),
            # Inner upper curl accent
            (
                (-0.320, -0.002, 0.500),
                (-0.390, -0.006, 0.568),
                (-0.398, -0.004, 0.655),
                (-0.315, 0.000, 0.695),
                0.032, 0.024,
            ),
        ]

        for idx, (p0, p1, p2, p3, r_main, r_side) in enumerate(tufts):
            tpts = sample_polyline_cubic(p0, p1, p2, p3, n_pts=5)
            trads = []
            for k in range(len(tpts)):
                u = k / (len(tpts) - 1)
                e = math.sin(math.pi * (0.14 + 0.84 * u)) ** 0.78
                trads.append((max(0.0035, r_main * e), max(0.0028, r_side * e)))
            tbox = self.packers["tail_plume"].alloc(0.098, 0.094)
            self.painted_boxes["tail_plume"].append({"box": tbox})
            self.add_swept_tube(
                f"tail_tuft_{idx}",
                tpts,
                trads,
                n_sides=5,
                uv_box=tbox,
                hint_up=Vector((0.0, 1.0, 0.0)),
                sharp_deg=54.0,
            )

    # -----------------------------------------------------------------------
    # 3. White Snow-Cloth Bustle Skirt with Bold Crimson Border Trim
    # -----------------------------------------------------------------------
    def add_bustle_skirt(self):
        """
        Sculpted closed-volume draped white snow-cloth saddle/bustle skirt with
        soft pleated flank folds, wavy scalloped hem, and crisp crimson border trim!
        """
        n_x = 7   # front (-0.018) to rear (-0.282)
        n_s = 8   # cross-arch from front-flank (-Y) over spine (+Z) to back-flank (+Y)
        n_ring = 2 * n_s

        verts: list[Vector] = []
        for ix in range(n_x):
            tx = ix / (n_x - 1)
            x = -0.018 - tx * 0.264
            spine_z = 0.494 - 0.010 * math.sin(math.pi * tx) - 0.014 * (tx ** 1.4)
            # Flared scalloped silhouette over haunches
            half_w = 0.066 + 0.020 * math.sin(math.pi * tx) + 0.014 * tx
            pleat_wave = 0.016 * math.sin(tx * 3.2 * math.pi + 0.3)
            # Front edge angles higher like a tailored saddle bustle, dipping deep mid-flank!
            hem_drop = 0.084 + 0.044 * math.sin(math.pi * (tx ** 0.85)) + pleat_wave

            outer_pts = []
            inner_pts = []
            thick = 0.009
            for k in range(n_s):
                u_s = -1.0 + 2.0 * (k / (n_s - 1))
                ang = u_s * (0.50 * math.pi)
                flank_fac = abs(u_s) ** 1.5
                ripple = 0.011 * flank_fac * math.sin(tx * 4.5 * math.pi)
                y_out = math.sin(ang) * (half_w + 0.018 * flank_fac + ripple)
                z_out = spine_z - (1.0 - math.cos(ang)) * hem_drop
                ny = math.sin(ang)
                nz = math.cos(ang)
                n_yz = Vector((0.0, ny, nz)).normalized()
                p_out = Vector((x, y_out, z_out))
                p_in = p_out - n_yz * thick
                outer_pts.append(p_out)
                inner_pts.append(p_in)

            ring = outer_pts + list(reversed(inner_pts))
            verts.extend(ring)

        c_front = sum(verts[:n_ring], Vector()) / n_ring
        c_front.x += 0.008
        c_rear = sum(verts[(n_x - 1) * n_ring:], Vector()) / n_ring
        c_rear.x -= 0.008
        cf_idx = len(verts)
        verts.append(c_front)
        cr_idx = len(verts)
        verts.append(c_rear)

        u0, v0, u1, v1 = UV_HERO["bustle_skirt"]
        uw, vh = u1 - u0, v1 - v0
        su0, su1 = u0 + 0.008 * uw, u0 + 0.82 * uw
        sv0, sv1 = v0 + 0.012 * vh, v1 - 0.012 * vh

        faces = []
        face_uvs = []
        for ix in range(n_x - 1):
            ua = su0 + (ix / (n_x - 1)) * (su1 - su0)
            ub = su0 + ((ix + 1) / (n_x - 1)) * (su1 - su0)
            r0 = ix * n_ring
            r1 = (ix + 1) * n_ring
            for j in range(n_ring):
                jn = (j + 1) % n_ring
                va = sv0 + (j / n_ring) * (sv1 - sv0)
                vb = sv0 + ((j + 1) / n_ring) * (sv1 - sv0)
                faces.append((r0 + j, r0 + jn, r1 + jn))
                face_uvs.append([(ua, va), (ua, vb), (ub, vb)])
                faces.append((r0 + j, r1 + jn, r1 + j))
                face_uvs.append([(ua, va), (ub, vb), (ub, va)])

        cu = u0 + 0.91 * uw
        cru = 0.070 * uw
        crv = min(0.20 * vh, cru)
        cvf, cvr = v0 + 0.25 * vh, v0 + 0.75 * vh
        base_r = (n_x - 1) * n_ring
        for j in range(n_ring):
            jn = (j + 1) % n_ring
            a0 = (2.0 * math.pi * j) / n_ring
            a1 = (2.0 * math.pi * (j + 1)) / n_ring
            faces.append((cf_idx, jn, j))
            face_uvs.append([
                (cu, cvf),
                (cu + cru * math.cos(a1), cvf + crv * math.sin(a1)),
                (cu + cru * math.cos(a0), cvf + crv * math.sin(a0)),
            ])
            faces.append((cr_idx, base_r + j, base_r + jn))
            face_uvs.append([
                (cu, cvr),
                (cu + cru * math.cos(a0), cvr + crv * math.sin(a0)),
                (cu + cru * math.cos(a1), cvr + crv * math.sin(a1)),
            ])

        self._add_shell("bustle_skirt", verts, faces, face_uvs, sharp_deg=44.0)

    # -----------------------------------------------------------------------
    # 4. Tailored Crimson Velvet Jacket Torso, White Fur V-Collar, Gold Buttons & Arms
    # -----------------------------------------------------------------------
    def add_upper_torso_and_jacket(self):
        """
        Graceful hourglass human torso in tailored crimson-red velvet coat:
        flared peplum hem over withers, narrow cinched waist, contoured bust, V-neckline,
        lush fluffy white fur V-collar (2 non-crossing R/L halves), 4 gold buttons, & neck!
        """
        torso_origin = Vector((-0.020, -0.008, 0.582))
        torso_rot = Euler((math.radians(-4), math.radians(5), math.radians(24))).to_matrix()

        def torso_pt(theta: float, s_lat: float) -> Vector:
            v = 0.5 * (s_lat + 1.0)
            z = -0.145 + v * 0.278
            if v < 0.08:
                k = math.sqrt(max(0.0, 1.0 - ((0.08 - v) / 0.08) ** 2))
                rx = 0.072 * k
                ry = 0.062 * k
            elif v < 0.36:
                u = (v - 0.08) / 0.28
                rx = 0.072 - 0.029 * smoothstep(0.0, 1.0, u)
                ry = 0.062 - 0.025 * smoothstep(0.0, 1.0, u)
            elif v < 0.72:
                u = (v - 0.36) / 0.36
                rx = 0.043 + 0.024 * smoothstep(0.0, 1.0, u)
                ry = 0.037 + 0.024 * smoothstep(0.0, 0.9, u)
            elif v < 0.90:
                u = (v - 0.72) / 0.18
                rx = 0.067 - 0.012 * u
                ry = 0.061 - 0.024 * u
            else:
                k = math.sqrt(max(0.0, 1.0 - ((v - 0.90) / 0.10) ** 2))
                rx = 0.055 * k
                ry = 0.037 * k

            sx = math.sin(theta)
            cy = -math.cos(theta)
            x = rx * sx
            y = ry * cy
            if cy < 0.0:
                bust_env = math.exp(-((v - 0.65) / 0.11) ** 2) * ((-cy) ** 1.3)
                y -= 0.018 * bust_env
                cleav = math.exp(-((sx) / 0.22) ** 2) * bust_env
                y += 0.005 * cleav
            y += 0.010 * math.sin(math.pi * v)
            return Vector((x, y, z))

        self.add_split_hemisphere_loft(
            "jacket_torso",
            center=torso_origin,
            rot_mat=torso_rot,
            n_lon_half=6,
            n_lat=10,
            uv_front=UV_HERO["jacket_front"],
            uv_back=UV_HERO["jacket_back"],
            point_fn=torso_pt,
            sharp_deg=50.0,
        )

        # Graceful pale ice-blue neck connecting torso up into head (cute balanced proportions!)
        neck_box = self.packers["gold_accents"].alloc(0.058, 0.052)
        self.painted_boxes["ice_skin"].append({"box": neck_box})
        neck_pts = [
            Vector((-0.020, -0.008, 0.678)),
            Vector((-0.019, -0.011, 0.715)),
            Vector((-0.017, -0.014, 0.750)),
        ]
        self.add_swept_tube(
            "neck",
            neck_pts,
            [(0.024, 0.022), (0.019, 0.018), (0.021, 0.020)],
            n_sides=6,
            uv_box=neck_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=52.0,
        )

        # Lush Fluffy White Fur V-Collar built as 2 smooth overlapping R & L lapels -> ZERO self-crossings!
        collar_halves = [
            (
                "fur_collar_R",
                [
                    Vector((+0.014, -0.058, 0.072)),
                    Vector((-0.036, -0.054, 0.098)),
                    Vector((-0.064, -0.012, 0.112)),
                    Vector((-0.046, +0.038, 0.118)),
                    Vector((+0.008, +0.050, 0.122)),
                ],
                [(0.015, 0.013), (0.024, 0.020), (0.026, 0.022), (0.024, 0.020), (0.022, 0.019)],
            ),
            (
                "fur_collar_L",
                [
                    Vector((-0.008, +0.050, 0.122)),
                    Vector((+0.046, +0.038, 0.118)),
                    Vector((+0.064, -0.012, 0.112)),
                    Vector((+0.038, -0.054, 0.096)),
                    Vector((+0.002, -0.058, 0.072)),
                ],
                [(0.022, 0.019), (0.024, 0.020), (0.026, 0.022), (0.024, 0.020), (0.015, 0.013)],
            ),
        ]
        for cname, cloc, crads in collar_halves:
            cbox = self.packers["legs_ears_fur"].alloc(0.088, 0.072)
            self.painted_boxes["fur_collar"].append({"box": cbox})
            self.add_swept_tube(
                cname,
                [torso_origin + torso_rot @ p for p in cloc],
                crads,
                n_sides=6,
                uv_box=cbox,
                hint_up=Vector((0.0, 0.0, 1.0)),
                sharp_deg=55.0,
            )

        # 4 Smooth Gleaming Domed Gold Buttons embedded cleanly into the crimson jacket placket!
        btn_specs = [
            (0.24,  0.42),
            (0.22,  0.18),
            (0.20, -0.08),
            (0.20, -0.34),
        ]
        for bi, (theta_b, slat_b) in enumerate(btn_specs):
            surf_p = torso_pt(theta_b, slat_b)
            bp_loc = surf_p + Vector((0.0, -0.001, 0.0))
            bp = torso_origin + torso_rot @ bp_loc
            gbox = self.packers["gold_accents"].alloc(0.038, 0.038)
            self.painted_boxes["gold"].append({"box": gbox})
            self.add_ellipsoid(
                f"gold_button_{bi}",
                center=bp,
                radii=(0.0108, 0.0100, 0.0108),
                rot_mat=torso_rot,
                n_lon=8,
                n_lat=4,
                uv_box=gbox,
                sharp_deg=55.0,
            )

        return torso_origin, torso_rot

    def add_arms_and_crimson_gloves(self):
        """
        - Right Arm (-X side): crimson 3/4 sleeve, elbow akimbo, slender pale-ice wrist,
          crimson gloved hand poised proudly on her hip!
        - Left Arm (+X side): crimson 3/4 sleeve, elbow bent upward, slender pale-ice wrist,
          crimson gloved hand raised HIGH palm-up with fanned delicate fingers toward crystals!
        """
        # ---- RIGHT ARM (Viewer's left, hand on hip) ----
        r_sleeve_pts = [
            Vector((-0.058, -0.020, 0.672)),
            Vector((-0.118, -0.044, 0.646)),
            Vector((-0.168, -0.056, 0.614)),
            Vector((-0.144, -0.066, 0.584)),
        ]
        rs_box = self.packers["crimson_gear"].alloc(0.068, 0.046)
        self.painted_boxes["crimson_velvet"].append({"box": rs_box})
        self.add_swept_tube(
            "arm_r_sleeve",
            r_sleeve_pts,
            [(0.024, 0.022), (0.020, 0.019), (0.018, 0.017), (0.019, 0.018)],
            n_sides=6,
            uv_box=rs_box,
            hint_up=Vector((0.0, 0.0, 1.0)),
            sharp_deg=50.0,
        )

        # Taper ends neatly inside sleeve & glove cuff so ZERO skin peeks through seams!
        r_skin_pts = [
            Vector((-0.148, -0.065, 0.588)),
            Vector((-0.122, -0.064, 0.566)),
            Vector((-0.098, -0.061, 0.550)),
        ]
        rsk_box = self.packers["gold_accents"].alloc(0.046, 0.040)
        self.painted_boxes["ice_skin"].append({"box": rsk_box})
        self.add_swept_tube(
            "arm_r_wrist_skin",
            r_skin_pts,
            [(0.0135, 0.0125), (0.0130, 0.0122), (0.0095, 0.0090)],
            n_sides=5,
            uv_box=rsk_box,
            hint_up=Vector((0.0, 0.0, 1.0)),
            sharp_deg=50.0,
        )

        r_glove_pts = [
            Vector((-0.104, -0.062, 0.553)),
            Vector((-0.076, -0.056, 0.538)),
            Vector((-0.048, -0.050, 0.530)),
        ]
        rg_box = self.packers["crimson_gear"].alloc(0.058, 0.044)
        self.painted_boxes["crimson_velvet"].append({"box": rg_box})
        self.add_swept_tube(
            "arm_r_glove_hand",
            r_glove_pts,
            [(0.0155, 0.0140), (0.0150, 0.0105), (0.0110, 0.0070)],
            n_sides=5,
            uv_box=rg_box,
            hint_up=Vector((0.0, 0.0, 1.0)),
            sharp_deg=50.0,
        )

        # ---- LEFT ARM (Viewer's right, raised HIGH gracefully toward crystal flowers!) ----
        l_sleeve_pts = [
            Vector((+0.030, +0.016, 0.672)),
            Vector((+0.078, +0.010, 0.652)),
            Vector((+0.106, +0.002, 0.646)),
            Vector((+0.122, -0.012, 0.700)),
        ]
        ls_box = self.packers["crimson_gear"].alloc(0.068, 0.046)
        self.painted_boxes["crimson_velvet"].append({"box": ls_box})
        self.add_swept_tube(
            "arm_l_sleeve",
            l_sleeve_pts,
            [(0.023, 0.021), (0.019, 0.018), (0.018, 0.017), (0.019, 0.018)],
            n_sides=6,
            uv_box=ls_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=50.0,
        )

        # Taper cleanly inside sleeve & glove cuff so ZERO skin peeks through glove seam!
        l_skin_pts = [
            Vector((+0.120, -0.010, 0.694)),
            Vector((+0.126, -0.021, 0.732)),
            Vector((+0.130, -0.030, 0.768)),
        ]
        lsk_box = self.packers["gold_accents"].alloc(0.046, 0.040)
        self.painted_boxes["ice_skin"].append({"box": lsk_box})
        self.add_swept_tube(
            "arm_l_wrist_skin",
            l_skin_pts,
            [(0.0135, 0.0125), (0.0125, 0.0120), (0.0095, 0.0090)],
            n_sides=5,
            uv_box=lsk_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=50.0,
        )

        # Left Crimson Gloved Hand poised gracefully at cheek/chin height (Z ~ 0.79..0.83)!
        l_glove_pts = [
            Vector((+0.128, -0.029, 0.760)),
            Vector((+0.140, -0.036, 0.785)),
            Vector((+0.160, -0.040, 0.796)),
        ]
        lg_box = self.packers["crimson_gear"].alloc(0.058, 0.044)
        self.painted_boxes["crimson_velvet"].append({"box": lg_box})
        self.add_swept_tube(
            "arm_l_glove_palm",
            l_glove_pts,
            [(0.0155, 0.0145), (0.0135, 0.0105), (0.0140, 0.0082)],
            n_sides=5,
            uv_box=lg_box,
            hint_up=Vector((0.0, 0.0, 1.0)),
            sharp_deg=50.0,
        )

        finger_specs = [
            (
                Vector((0.144, -0.038, 0.790)),
                Vector((0.154, -0.042, 0.814)),
                Vector((0.162, -0.042, 0.832)),
                0.0046,
            ),
            (
                Vector((0.156, -0.038, 0.794)),
                Vector((0.176, -0.040, 0.814)),
                Vector((0.194, -0.040, 0.832)),
                0.0044,
            ),
            (
                Vector((0.158, -0.034, 0.793)),
                Vector((0.184, -0.034, 0.808)),
                Vector((0.204, -0.033, 0.820)),
                0.0043,
            ),
            (
                Vector((0.156, -0.030, 0.791)),
                Vector((0.180, -0.028, 0.800)),
                Vector((0.198, -0.027, 0.806)),
                0.0044,
            ),
        ]
        for fi, (f0, f1, f2, fr) in enumerate(finger_specs):
            fbox = self.packers["crimson_gear"].alloc(0.038, 0.030)
            self.painted_boxes["crimson_velvet"].append({"box": fbox})
            self.add_swept_tube(
                f"arm_l_finger_{fi}",
                [f0, f1, f2],
                [(fr, fr * 0.9), (fr * 0.85, fr * 0.8), (fr * 0.45, fr * 0.45)],
                n_sides=4,
                uv_box=fbox,
                hint_up=Vector((0.0, 0.0, 1.0)),
                sharp_deg=48.0,
            )

    # -----------------------------------------------------------------------
    # 5. Expressive Stylized Head, Hair, Thick Woven Side Braid, Ears & Ice Antlers
    # -----------------------------------------------------------------------
    def add_head_hair_ears_antlers(self):
        """
        Matches Tundra Belle's joyful upward-tilted expression from `tundra_belle.jpg`:
        rounder storybook pale ice-blue head, lush swept bangs framing her face,
        iconic thick woven side braid draped over her right shoulder, long pink-lined
        deer ears, and delicate faceted silver-ice branching antlers!
        """
        head_c = Vector((-0.017, -0.016, 0.786))
        head_rot = Euler((math.radians(15), math.radians(-8), math.radians(20))).to_matrix()

        def head_pt(theta: float, s_lat: float) -> Vector:
            phi = 0.5 * math.pi * s_lat
            cphi = math.cos(phi)
            sphi = math.sin(phi)
            sx = math.sin(theta)
            cy = -math.cos(theta)

            rx = 0.058
            ry = 0.056
            rz = 0.058

            if sphi < 0.0:
                chin_taper = 1.0 - 0.34 * ((-sphi) ** 1.4)
                rx *= chin_taper
                ry *= 0.96 - 0.16 * ((-sphi) ** 1.2)
            else:
                rx *= 1.0 + 0.05 * math.sin(math.pi * sphi)

            x = rx * cphi * sx
            y = ry * cphi * cy
            z = rz * sphi

            if cy < 0.0:
                front_w = -cy
                cheek = math.exp(-((abs(sx) - 0.54) / 0.28) ** 2) * math.exp(-((s_lat + 0.18) / 0.25) ** 2)
                y -= 0.0055 * cheek * front_w
                nose = math.exp(-(sx / 0.16) ** 2) * math.exp(-((s_lat + 0.06) / 0.13) ** 2)
                y -= 0.0085 * nose * front_w
                z += 0.0020 * nose * front_w
                chin = math.exp(-(sx / 0.28) ** 2) * math.exp(-((s_lat + 0.72) / 0.22) ** 2)
                y -= 0.0040 * chin * front_w
                z -= 0.0030 * chin * front_w

            return Vector((x, y, z))

        self.add_split_hemisphere_loft(
            "head",
            center=head_c,
            rot_mat=head_rot,
            n_lon_half=8,
            n_lat=10,
            uv_front=UV_HERO["head_front"],
            uv_back=UV_HERO["head_back"],
            point_fn=head_pt,
            sharp_deg=55.0,
        )

        # ---- VOLUMINOUS SNOWY-WHITE HAIR CROWN & LUSH FRAMING BANGS ----
        hc_box = self.packers["hair_braid"].alloc(0.092, 0.068)
        self.painted_boxes["hair"].append({"box": hc_box})
        self.add_ellipsoid(
            "hair_crown",
            center=head_c + head_rot @ Vector((0.000, 0.015, 0.016)),
            radii=(0.066, 0.063, 0.063),
            rot_mat=head_rot,
            n_lon=9,
            n_lat=5,
            uv_box=hc_box,
            sharp_deg=54.0,
        )

        # Lush S-curved forehead waves & cheek-framing bangs (matching `tundra_belle.jpg`!)
        bangs_specs = [
            (
                Vector((-0.004, -0.032, 0.056)),
                Vector((+0.030, -0.058, 0.050)),
                Vector((+0.058, -0.042, 0.018)),
                Vector((+0.064, -0.012, -0.022)),
                0.020, 0.014,
            ),
            (
                Vector((-0.018, -0.028, 0.064)),
                Vector((-0.004, -0.060, 0.062)),
                Vector((+0.020, -0.062, 0.040)),
                Vector((+0.038, -0.052, 0.018)),
                0.017, 0.012,
            ),
            (
                Vector((-0.008, -0.032, 0.060)),
                Vector((-0.048, -0.054, 0.046)),
                Vector((-0.070, -0.030, 0.004)),
                Vector((-0.064, -0.024, -0.048)),
                0.024, 0.017,
            ),
            (
                Vector((-0.052, -0.020, 0.026)),
                Vector((-0.072, -0.020, -0.010)),
                Vector((-0.072, -0.010, -0.046)),
                Vector((-0.056, -0.014, -0.068)),
                0.020, 0.015,
            ),
        ]
        for idx, (p0, p1, p2, p3, r0, r1) in enumerate(bangs_specs):
            wpts = [head_c + head_rot @ p for p in sample_polyline_cubic(p0, p1, p2, p3, 5)]
            rads = []
            for k in range(len(wpts)):
                u = k / (len(wpts) - 1)
                e = math.sin(math.pi * (0.15 + 0.80 * u)) ** 0.7
                rads.append((max(0.004, r0 * e), max(0.003, r1 * e)))
            bbox = self.packers["hair_braid"].alloc(0.062, 0.056)
            self.painted_boxes["hair"].append({"box": bbox})
            self.add_swept_tube(
                f"hair_bang_{idx}",
                wpts,
                rads,
                n_sides=5,
                uv_box=bbox,
                hint_up=Vector((0.0, 0.0, 1.0)),
                sharp_deg=52.0,
            )

        # 4 Lush Flowing snowy back hair locks tucked gracefully behind neck & fur collar
        for bi, x_off in enumerate([-0.038, -0.012, +0.014, +0.038]):
            y_bow = 0.056 - 0.008 * abs(x_off / 0.038)
            lpts = [
                head_c + head_rot @ Vector((x_off * 0.75, y_bow * 0.70, 0.042)),
                head_c + head_rot @ Vector((x_off * 1.02, y_bow * 1.15, 0.002)),
                head_c + head_rot @ Vector((x_off * 1.06, y_bow * 1.25, -0.044)),
                head_c + head_rot @ Vector((x_off * 0.90, y_bow * 1.12, -0.088)),
            ]
            rads = [(0.018, 0.014), (0.023, 0.017), (0.019, 0.014), (0.006, 0.005)]
            lbox = self.packers["hair_braid"].alloc(0.060, 0.056)
            self.painted_boxes["hair"].append({"box": lbox})
            self.add_swept_tube(
                f"hair_back_lock_{bi}",
                lpts,
                rads,
                n_sides=5,
                uv_box=lbox,
                hint_up=Vector((1.0, 0.0, 0.0)),
                sharp_deg=52.0,
            )

        # ---- ICONIC THICK SCULPTED WOVEN SIDE BRAID OVER RIGHT SHOULDER ----
        braid_curve = sample_polyline_cubic(
            (-0.072, -0.028, 0.736),
            (-0.060, -0.078, 0.692),
            (-0.046, -0.088, 0.616),
            (-0.058, -0.074, 0.548),
            n_pts=8,
        )
        bcore_box = self.packers["hair_braid"].alloc(0.052, 0.056)
        self.painted_boxes["braid"].append({"box": bcore_box})
        self.add_swept_tube(
            "hair_braid_core",
            braid_curve,
            [(0.019 - 0.010 * (i / 7), 0.016 - 0.008 * (i / 7)) for i in range(8)],
            n_sides=5,
            uv_box=bcore_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=50.0,
        )

        # 7 Plump alternating chevron plait pillows along the braid!
        for k in range(7):
            t = k / 6.5
            p = braid_curve[k]
            sgn = -1.0 if (k % 2 == 0) else +1.0
            sc = 1.12 - 0.42 * t
            plait_c = p + Vector((sgn * 0.009 * sc, -0.005 * sc, 0.0))
            plait_rot = Euler((math.radians(15), math.radians(sgn * 36), math.radians(18))).to_matrix()
            pbox = self.packers["hair_braid"].alloc(0.042, 0.040)
            self.painted_boxes["braid"].append({"box": pbox})
            self.add_ellipsoid(
                f"hair_braid_plait_{k}",
                center=plait_c,
                radii=(0.020 * sc, 0.017 * sc, 0.025 * sc),
                rot_mat=plait_rot,
                n_lon=6,
                n_lat=4,
                uv_box=pbox,
                sharp_deg=50.0,
            )

        tip_pts = [
            braid_curve[-1] + Vector((0.0, 0.0, 0.008)),
            braid_curve[-1] + Vector((-0.008, -0.004, -0.014)),
            braid_curve[-1] + Vector((-0.016, -0.002, -0.032)),
        ]
        btip_box = self.packers["hair_braid"].alloc(0.040, 0.040)
        self.painted_boxes["hair"].append({"box": btip_box})
        self.add_swept_tube(
            "hair_braid_tip",
            tip_pts,
            [(0.010, 0.008), (0.007, 0.006), (0.0025, 0.0025)],
            n_sides=5,
            uv_box=btip_box,
            hint_up=Vector((0.0, 1.0, 0.0)),
            sharp_deg=50.0,
        )

        # ---- LONG SLENDER PINK-LINED DEER EARS ----
        ear_specs = [
            (
                "ear_r",
                [
                    Vector((-0.050,  0.002,  0.002)),
                    Vector((-0.094,  0.000, -0.008)),
                    Vector((-0.146, -0.004, -0.026)),
                    Vector((-0.194, -0.008, -0.046)),
                ],
                [(0.014, 0.010), (0.024, 0.011), (0.019, 0.008), (0.004, 0.003)],
            ),
            (
                "ear_l",
                [
                    Vector((+0.050,  0.006,  0.004)),
                    Vector((+0.084,  0.014, -0.002)),
                    Vector((+0.118,  0.022, -0.014)),
                    Vector((+0.142,  0.026, -0.024)),
                ],
                [(0.013, 0.009), (0.021, 0.010), (0.016, 0.007), (0.004, 0.003)],
            ),
        ]
        for ename, eloc_pts, erads in ear_specs:
            epts = [head_c + head_rot @ p for p in eloc_pts]
            ebox = self.packers["legs_ears_fur"].alloc(0.082, 0.072)
            self.painted_boxes["deer_ear"].append({"box": ebox})
            self.add_swept_tube(
                ename,
                epts,
                erads,
                n_sides=6,
                uv_box=ebox,
                hint_up=Vector((0.0, 0.0, 1.0)),
                sharp_deg=48.0,
            )

        # ---- DELICATE FACETED SILVER-ICE BRANCHING ANTLERS ----
        for sgn, lbl in [(-1.0, "R"), (+1.0, "L")]:
            beam_local = [
                Vector((sgn * 0.026, -0.006, 0.046)),
                Vector((sgn * 0.038, -0.010, 0.084)),
                Vector((sgn * 0.058, -0.014, 0.118)),
                Vector((sgn * 0.070, -0.010, 0.150)),
            ]
            bpts = [head_c + head_rot @ p for p in beam_local]
            abox = self.packers["crystals"].alloc(0.044, 0.044)
            self.painted_boxes["antler"].append({"box": abox})
            self.add_swept_tube(
                f"antler_{lbl}_beam",
                bpts,
                [(0.0085, 0.0075), (0.0068, 0.0062), (0.0052, 0.0048), (0.0022, 0.0022)],
                n_sides=4,
                uv_box=abox,
                hint_up=Vector((0.0, 1.0, 0.0)),
                sharp_deg=30.0,
            )

            tine1_local = [
                Vector((sgn * 0.036, -0.009, 0.078)),
                Vector((sgn * 0.026, -0.024, 0.106)),
                Vector((sgn * 0.024, -0.030, 0.128)),
            ]
            t1box = self.packers["crystals"].alloc(0.034, 0.034)
            self.painted_boxes["antler"].append({"box": t1box})
            self.add_swept_tube(
                f"antler_{lbl}_tine1",
                [head_c + head_rot @ p for p in tine1_local],
                [(0.0052, 0.0048), (0.0038, 0.0035), (0.0018, 0.0018)],
                n_sides=4,
                uv_box=t1box,
                hint_up=Vector((1.0, 0.0, 0.0)),
                sharp_deg=30.0,
            )

            tine2_local = [
                Vector((sgn * 0.054, -0.013, 0.110)),
                Vector((sgn * 0.044, -0.006, 0.132)),
                Vector((sgn * 0.040, -0.002, 0.148)),
            ]
            t2box = self.packers["crystals"].alloc(0.034, 0.034)
            self.painted_boxes["antler"].append({"box": t2box})
            self.add_swept_tube(
                f"antler_{lbl}_tine2",
                [head_c + head_rot @ p for p in tine2_local],
                [(0.0048, 0.0044), (0.0034, 0.0032), (0.0016, 0.0016)],
                n_sides=4,
                uv_box=t2box,
                hint_up=Vector((1.0, 0.0, 0.0)),
                sharp_deg=30.0,
            )

    # -----------------------------------------------------------------------
    # 6. Four Ascending Floating Faceted Ice-Crystal Snowflake Flowers
    # -----------------------------------------------------------------------
    def _add_crystal_flower(
        self,
        name: str,
        center: Vector,
        radius: float,
        thickness: float,
        rot_euler: Euler,
    ):
        """
        Single watertight, strictly star-convex 6-petaled faceted cut-ice snowflake flower!
        Broad lush crystalline poinsettia/snowflake petals matching `tundra_belle.jpg`!
        """
        rot = rot_euler.to_matrix()
        n_petals = 6
        rim_pts = []
        for k in range(n_petals):
            base_a = (2.0 * math.pi * k) / n_petals + math.radians(15.0)
            spec = [
                (base_a - math.radians(30.0), 0.28 * radius),
                (base_a - math.radians(16.5), 0.68 * radius),
                (base_a,                      1.00 * radius),
                (base_a + math.radians(16.5), 0.68 * radius),
            ]
            for ang, r in spec:
                rim_pts.append(Vector((r * math.cos(ang), 0.0, r * math.sin(ang))))

        front_mid = []
        back_mid = []
        for k in range(n_petals):
            base_a = (2.0 * math.pi * k) / n_petals + math.radians(15.0)
            a_val = base_a - math.radians(30.0)
            r_val = 0.18 * radius
            y_val = 0.44 * thickness
            front_mid.append(Vector((r_val * math.cos(a_val), -y_val, r_val * math.sin(a_val))))
            back_mid.append(Vector((r_val * math.cos(a_val), +y_val, r_val * math.sin(a_val))))

            a_pk = base_a
            r_pk = 0.48 * radius
            y_pk = 0.90 * thickness
            front_mid.append(Vector((r_pk * math.cos(a_pk), -y_pk, r_pk * math.sin(a_pk))))
            back_mid.append(Vector((r_pk * math.cos(a_pk), +y_pk, r_pk * math.sin(a_pk))))

        front_apex = Vector((0.0, -1.00 * thickness, 0.0))
        back_apex = Vector((0.0, +1.00 * thickness, 0.0))

        verts: list[Vector] = []
        for p in rim_pts:
            verts.append(center + rot @ p)
        idx_fm = len(verts)
        for p in front_mid:
            verts.append(center + rot @ p)
        idx_bm = len(verts)
        for p in back_mid:
            verts.append(center + rot @ p)
        idx_fa = len(verts)
        verts.append(center + rot @ front_apex)
        idx_ba = len(verts)
        verts.append(center + rot @ back_apex)

        uv_box = self.packers["crystals"].alloc(0.092, 0.080)
        self.painted_boxes["crystal_flower"].append({"box": uv_box})
        u0, v0, u1, v1 = uv_box
        uw, vh = u1 - u0, v1 - v0
        r_uv = min(0.225 * uw, 0.45 * vh)
        cf_u, cf_v = u0 + 0.25 * uw, v0 + 0.50 * vh
        cb_u, cb_v = u0 + 0.75 * uw, v0 + 0.50 * vh

        def uv_proj(local_p: Vector, is_front: bool) -> tuple[float, float]:
            cu = cf_u if is_front else cb_u
            cv = cf_v if is_front else cb_v
            nx = local_p.x / radius
            nz = local_p.z / radius
            return (cu + nx * r_uv, cv + nz * r_uv)

        faces = []
        face_uvs = []
        # Connect front & back cleanly around each of the 6 petals (16 tris/petal = 96 tris total!)
        for k in range(n_petals):
            r_val0 = (4 * k) % 24
            r_shL  = (4 * k + 1) % 24
            r_tip  = (4 * k + 2) % 24
            r_shR  = (4 * k + 3) % 24
            r_val1 = (4 * (k + 1)) % 24

            fm_v0 = idx_fm + (2 * k) % 12
            fm_pk = idx_fm + (2 * k + 1) % 12
            fm_v1 = idx_fm + (2 * (k + 1)) % 12

            bm_v0 = idx_bm + (2 * k) % 12
            bm_pk = idx_bm + (2 * k + 1) % 12
            bm_v1 = idx_bm + (2 * (k + 1)) % 12

            # Local positions for exact non-overlapping planar UV projection
            lv0 = rim_pts[r_val0]
            lsl = rim_pts[r_shL]
            ltp = rim_pts[r_tip]
            lsr = rim_pts[r_shR]
            lv1 = rim_pts[r_val1]

            lfv0 = front_mid[(2 * k) % 12]
            lfpk = front_mid[(2 * k + 1) % 12]
            lfv1 = front_mid[(2 * (k + 1)) % 12]

            # Front 8 triangles for petal k (CCW viewed from -Y)
            front_tris = [
                (idx_fa, fm_v0, fm_pk, front_apex, lfv0, lfpk),
                (idx_fa, fm_pk, fm_v1, front_apex, lfpk, lfv1),
                (fm_v0, r_val0, r_shL, lfv0, lv0, lsl),
                (fm_v0, r_shL, fm_pk,  lfv0, lsl, lfpk),
                (fm_pk, r_shL, r_tip,  lfpk, lsl, ltp),
                (fm_pk, r_tip, r_shR,  lfpk, ltp, lsr),
                (fm_pk, r_shR, fm_v1,  lfpk, lsr, lfv1),
                (fm_v1, r_shR, r_val1, lfv1, lsr, lv1),
            ]
            for a, b, c, pa, pb, pc in front_tris:
                faces.append((a, b, c))
                face_uvs.append([uv_proj(pa, True), uv_proj(pb, True), uv_proj(pc, True)])

            # Back 8 triangles (reversed winding for outward +Y normals)
            back_tris = [
                (idx_ba, bm_pk, bm_v0, back_apex, lfpk, lfv0),
                (idx_ba, bm_v1, bm_pk, back_apex, lfv1, lfpk),
                (bm_v0, r_shL, r_val0, lfv0, lsl, lv0),
                (bm_v0, bm_pk, r_shL,  lfv0, lfpk, lsl),
                (bm_pk, r_tip, r_shL,  lfpk, ltp, lsl),
                (bm_pk, r_shR, r_tip,  lfpk, lsr, ltp),
                (bm_pk, bm_v1, r_shR,  lfpk, lfv1, lsr),
                (bm_v1, r_val1, r_shR, lfv1, lv1, lsr),
            ]
            for a, b, c, pa, pb, pc in back_tris:
                faces.append((a, b, c))
                face_uvs.append([uv_proj(pa, False), uv_proj(pb, False), uv_proj(pc, False)])

        self._add_shell(name, verts, faces, face_uvs, sharp_deg=20.0)

    def add_floating_crystal_flowers(self):
        """
        4 ascending faceted crystalline snowflake flowers sweeping up-right from above
        her prancing knee to upper right (matching `tundra_belle.jpg` & stock silhouette!).
        """
        flowers = [
            # (name, center, outer_radius, half_thickness, euler_deg)
            ("crystal_flower_1", Vector((+0.184, -0.026, 0.568)), 0.044, 0.012, ( 6,  -8, -10)),
            ("crystal_flower_2", Vector((+0.244, -0.032, 0.652)), 0.064, 0.016, ( 8, -12, -16)),
            ("crystal_flower_3", Vector((+0.312, -0.040, 0.754)), 0.084, 0.020, ( 5, -14, -20)),
            ("crystal_flower_4", Vector((+0.396, -0.048, 0.892)), 0.114, 0.026, ( 4, -10, -14)),
        ]
        for fname, c, r, th, edeg in flowers:
            self._add_crystal_flower(
                fname,
                c,
                r,
                th,
                Euler(tuple(math.radians(a) for a in edeg)),
            )

    # -----------------------------------------------------------------------
    # Assemble, Normalize & Sharp-Edge Split
    # -----------------------------------------------------------------------
    def build_blender_object(self):
        """Assembles all shells into a normalized Blender Mesh Object named `tundra_belle`."""
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")

        shell_metadata = []
        edge_thresholds = {}
        for sh in self.shells:
            bm_verts = [bm.verts.new(v) for v in sh["verts"]]
            sh_faces = []
            for (i0, i1, i2), uvs in zip(sh["faces"], sh["face_uvs"]):
                f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
                for loop, uv in zip(f.loops, uvs):
                    loop[uv_layer].uv = uv
                sh_faces.append(f)
            thr = math.radians(sh.get("sharp_deg", 46.0))
            for f in sh_faces:
                for e in f.edges:
                    if e not in edge_thresholds or thr < edge_thresholds[e]:
                        edge_thresholds[e] = thr
            shell_metadata.append({"name": sh["name"], "tris": len(sh["faces"])})

        bm.verts.ensure_lookup_table()
        bm.faces.ensure_lookup_table()

        # Normalize: origin (0,0,0), X/Y centered, Z_min == 0.0, max_extent == 1.0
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

        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        bm.normal_update()

        # Per-shell sharp-edge split -> razor-crisp crystal facets & silky smooth organic forms, 0 opposing normals!
        sharp_edges = [
            e for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > edge_thresholds.get(e, math.radians(46.0))
        ]
        if sharp_edges:
            bmesh.ops.split_edges(bm, edges=sharp_edges)
        bm.normal_update()

        me = bpy.data.meshes.new(MODEL_ID)
        bm.to_mesh(me)
        bm.free()

        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.update()

        # MANDATORY EXACT ENGINE ROOT NODE NAME & EXTRAS
        obj = bpy.data.objects.new(MODEL_ID, me)
        bpy.context.scene.collection.objects.link(obj)
        obj.location = (0.0, 0.0, 0.0)
        obj["model"] = MODEL_ID
        obj["study"] = STUDY_ID
        obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

        return obj, shell_metadata


# ---------------------------------------------------------------------------
# Painterly 4 x 1024x1024 OPAQUE PBR Texture Suite (albedo, orm, normal, emissive)
# ---------------------------------------------------------------------------
def _uv_slice(box: tuple[float, float, float, float], pad_px: int = 3):
    """Returns (py0, py1, px0, px1, lx, ly) where lx, ly in [0,1] (bottom->top)."""
    u0, v0, u1, v1 = box
    px0 = max(0, int(math.floor(u0 * TEX_SIZE)) - pad_px)
    px1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + pad_px)
    py0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - pad_px)
    py1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + pad_px)
    xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / TEX_SIZE
    lx_1d = np.clip((xs - u0) / max(1e-6, (u1 - u0)), 0.0, 1.0)
    ly_1d = np.clip((ys - v0) / max(1e-6, (v1 - v0)), 0.0, 1.0)
    lx, ly = np.meshgrid(lx_1d, ly_1d)
    return py0, py1, px0, px1, lx, ly


def _hash_noise(lx: np.ndarray, ly: np.ndarray, freq_x: float, freq_y: float, seed: float = 0.0) -> np.ndarray:
    a = np.sin(lx * freq_x * 6.28318 + seed) * np.cos(ly * freq_y * 6.28318 + seed * 1.37)
    b = np.sin((lx * 1.7 + ly * 0.9) * freq_x * 3.14159 + seed * 2.1)
    return 0.5 + 0.30 * a + 0.20 * b


def height_to_normal_map(h: np.ndarray, strength: float = 2.6) -> np.ndarray:
    """Converts [0..1] float heightfield (H, W) into OpenGL tangent-space RGB normal map."""
    gx = np.zeros_like(h)
    gy = np.zeros_like(h)
    gx[:, 1:-1] = (h[:, 2:] - h[:, :-2]) * 0.5 * strength * (TEX_SIZE / 256.0)
    gy[1:-1, :] = (h[:-2, :] - h[2:, :]) * 0.5 * strength * (TEX_SIZE / 256.0)
    nx = -gx
    ny = -gy
    nz = np.ones_like(h)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-12)
    nx *= inv
    ny *= inv
    nz *= inv
    rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)
    return np.clip(np.round(rgb * 255.0), 0, 255).astype(np.uint8)


def paint_pbr_textures(painted_boxes: dict[str, list[dict]]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    H = W = TEX_SIZE

    # Base neutral frost-white canvas
    albedo = np.full((H, W, 3), (0.86, 0.90, 0.96), dtype=np.float32)
    occ = np.full((H, W), 0.96, dtype=np.float32)
    rough = np.full((H, W), 0.62, dtype=np.float32)
    metal = np.full((H, W), 0.00, dtype=np.float32)
    height = np.full((H, W), 0.50, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    def paint_box(box, col_fn, r_val=0.60, m_val=0.0, o_val=0.95, h_fn=None, e_fn=None):
        py0, py1, px0, px1, lx, ly = _uv_slice(box, pad_px=3)
        c = col_fn(lx, ly)
        albedo[py0:py1, px0:px1] = c
        rough[py0:py1, px0:px1] = r_val(lx, ly) if callable(r_val) else r_val
        metal[py0:py1, px0:px1] = m_val(lx, ly) if callable(m_val) else m_val
        occ[py0:py1, px0:px1] = o_val(lx, ly) if callable(o_val) else o_val
        if h_fn is not None:
            height[py0:py1, px0:px1] = h_fn(lx, ly)
        if e_fn is not None:
            emissive[py0:py1, px0:px1] = e_fn(lx, ly)

    # ------------------------------------------------------------------
    # 1. HERO EXPRESSIVE FACE (`head_front` — 348 x 348 px!)
    # ------------------------------------------------------------------
    py0, py1, px0, px1, lx, ly = _uv_slice(UV_HERO["head_front"], pad_px=3)
    # Pale frost ice-blue complexion with soft pearlescent center & gentle lavender rim shading
    rad_c = np.sqrt(((lx - 0.50) / 0.48) ** 2 + ((ly - 0.50) / 0.48) ** 2)
    skin = np.empty((py1 - py0, px1 - px0, 3), dtype=np.float32)
    skin[..., 0] = 0.85 - 0.14 * np.clip(rad_c, 0, 1) ** 1.4
    skin[..., 1] = 0.89 - 0.11 * np.clip(rad_c, 0, 1) ** 1.4
    skin[..., 2] = 0.98 - 0.06 * np.clip(rad_c, 0, 1) ** 1.4
    # Subtle warm-lavender chin & under-nose contour
    chin_sh = np.exp(-((lx - 0.50) / 0.24) ** 2 - ((ly - 0.12) / 0.10) ** 2)
    skin[..., 0] -= 0.06 * chin_sh
    skin[..., 1] -= 0.07 * chin_sh
    skin[..., 2] -= 0.02 * chin_sh

    # Rosy winter blush cheeks!
    for cx in (0.315, 0.685):
        blush = np.exp(-((lx - cx) / 0.105) ** 2 - ((ly - 0.415) / 0.068) ** 2)
        skin[..., 0] = skin[..., 0] * (1.0 - 0.52 * blush) + 0.96 * (0.52 * blush)
        skin[..., 1] = skin[..., 1] * (1.0 - 0.52 * blush) + 0.55 * (0.52 * blush)
        skin[..., 2] = skin[..., 2] * (1.0 - 0.52 * blush) + 0.68 * (0.52 * blush)

    # Cute nose bridge highlight & tiny pink tip shadow
    nose_hi = np.exp(-((lx - 0.50) / 0.028) ** 2 - ((ly - 0.49) / 0.045) ** 2)
    skin = np.clip(skin + nose_hi[..., None] * np.array([0.07, 0.07, 0.05], dtype=np.float32), 0.0, 1.0)
    nose_sh = np.exp(-((lx - 0.50) / 0.036) ** 2 - ((ly - 0.445) / 0.014) ** 2)
    skin[..., 0] *= (1.0 - 0.12 * nose_sh)
    skin[..., 1] *= (1.0 - 0.18 * nose_sh)
    skin[..., 2] *= (1.0 - 0.08 * nose_sh)

    # Face roughness / emissive arrays
    face_r = np.full((py1 - py0, px1 - px0), 0.46, dtype=np.float32)
    face_e = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
    face_h = np.full((py1 - py0, px1 - px0), 0.50, dtype=np.float32)

    # LARGE SPARKLING SAPPHIRE-BLUE EYES with snowy snowflake-star catchlights & curved dark lashes!
    for side_idx, (ecx, sgn) in enumerate([(0.335, -1.0), (0.665, +1.0)]):
        ecy = 0.498
        dx = (lx - ecx)
        dy = (ly - ecy)
        rx_e, ry_e = 0.112, 0.080
        # Gentle sweet almond tilt (never angry!)
        dy_t = dy - sgn * 0.05 * dx
        d_eye = np.sqrt((dx / rx_e) ** 2 + (dy_t / ry_e) ** 2)

        # Crisp white sclera inside almond
        sclera_m = np.clip((1.0 - d_eye) * 14.0, 0.0, 1.0)
        skin = skin * (1.0 - sclera_m[..., None]) + np.array([0.97, 0.99, 1.00], dtype=np.float32) * sclera_m[..., None]
        face_r = face_r * (1.0 - sclera_m) + 0.15 * sclera_m

        # Deep sapphire-to-ice-cyan circular iris inside eye (gazing warmly right toward crystals!)
        ix = (lx - (ecx + 0.014)) / 0.072
        iy = (ly - (ecy - 0.002)) / 0.072
        r_iris = np.sqrt(ix * ix + iy * iy)
        iris_m = sclera_m * np.clip((1.0 - r_iris) * 16.0, 0.0, 1.0)

        iris_col = np.zeros_like(skin)
        low_glow = np.clip((-iy + 0.35) / 1.15, 0.0, 1.0)
        iris_col[..., 0] = 0.05 + 0.25 * (low_glow ** 1.5)
        iris_col[..., 1] = 0.14 + 0.56 * (low_glow ** 1.2)
        iris_col[..., 2] = 0.50 + 0.48 * (low_glow ** 0.85)
        limbal = np.clip((r_iris - 0.76) / 0.24, 0.0, 1.0)
        iris_col *= (1.0 - 0.70 * limbal)[..., None]

        pupil_m = iris_m * np.clip((0.36 - r_iris) * 18.0, 0.0, 1.0)
        iris_col = iris_col * (1.0 - pupil_m[..., None]) + np.array([0.02, 0.03, 0.12], dtype=np.float32) * pupil_m[..., None]

        # Crisp 6-ray Snowflake Star Catchlight inside iris + secondary pinpoint sparkle!
        ang_i = np.arctan2(iy - 0.16, ix + 0.16)
        r_star = np.sqrt((ix + 0.16) ** 2 + (iy - 0.16) ** 2)
        star_rays = 0.5 + 0.5 * np.cos(6.0 * ang_i)
        star_m = iris_m * np.clip((0.30 + 0.16 * (star_rays ** 2) - r_star) * 14.0, 0.0, 1.0)
        dot2 = iris_m * np.exp(-((ix - 0.28) ** 2 + (iy + 0.24) ** 2) / 0.042)
        sparkle = np.clip(star_m + 0.90 * dot2, 0.0, 1.0)
        iris_col = iris_col * (1.0 - sparkle[..., None]) + np.array([0.98, 1.00, 1.00], dtype=np.float32) * sparkle[..., None]

        skin = skin * (1.0 - iris_m[..., None]) + iris_col * iris_m[..., None]
        face_r = face_r * (1.0 - iris_m) + 0.09 * iris_m
        face_e[..., 0] = np.maximum(face_e[..., 0], 0.34 * sparkle + 0.05 * iris_m * low_glow)
        face_e[..., 1] = np.maximum(face_e[..., 1], 0.48 * sparkle + 0.14 * iris_m * low_glow)
        face_e[..., 2] = np.maximum(face_e[..., 2], 0.60 * sparkle + 0.26 * iris_m * low_glow)

        # Sweet curved dark-navy upper eyelash arch with graceful outer wing flick!
        lash_arc = ecy + 0.072 * np.sqrt(np.clip(1.0 - (dx / (rx_e * 1.12)) ** 2, 0.0, 1.0)) + sgn * 0.05 * dx
        in_x = np.abs(dx) < rx_e * 1.14
        lash_d = np.abs(ly - lash_arc)
        lash_w = 0.018 + 0.010 * np.clip((sgn * dx) / rx_e, 0.0, 1.0)
        lash_m = np.where(in_x, np.clip((lash_w - lash_d) / 0.008, 0.0, 1.0), 0.0)
        wing_x = ecx + sgn * rx_e * 1.02
        wing_y = ecy + 0.016
        wx = (lx - wing_x) * sgn
        wy = (ly - wing_y) - 0.50 * wx
        wing_m = np.where((wx > -0.010) & (wx < 0.050), np.clip((0.012 - np.abs(wy)) / 0.006, 0.0, 1.0) * (1.0 - wx / 0.054), 0.0)
        low_arc = ecy - 0.070 * np.sqrt(np.clip(1.0 - (dx / (rx_e * 0.95)) ** 2, 0.0, 1.0)) + sgn * 0.04 * dx
        low_m = np.where(np.abs(dx) < rx_e * 0.86, np.clip((0.007 - np.abs(ly - low_arc)) / 0.004, 0.0, 1.0) * 0.65, 0.0)

        all_lash = np.clip(lash_m + wing_m + low_m, 0.0, 1.0)
        skin = skin * (1.0 - all_lash[..., None]) + np.array([0.05, 0.06, 0.15], dtype=np.float32) * all_lash[..., None]
        face_h += 0.04 * all_lash

        # Joyful, gently raised frosted-silver arched eyebrow (high inner arch -> soft outer curve!)
        brow_arc = ecy + 0.106 + 0.028 * np.cos(0.5 * math.pi * np.clip(dx / 0.105, -1.0, 1.0)) - sgn * 0.05 * dx
        brow_m = np.where(np.abs(dx) < 0.098, np.clip((0.010 - np.abs(ly - brow_arc)) / 0.005, 0.0, 1.0), 0.0)
        skin = skin * (1.0 - 0.82 * brow_m[..., None]) + np.array([0.44, 0.54, 0.74], dtype=np.float32) * (0.82 * brow_m[..., None])

    # JOYFUL OPEN SMILE (`ly ~ 0.27..0.35`)!
    mx = (lx - 0.50) / 0.118
    my = (ly - 0.312) / 0.060
    top_curve = 0.24 + 0.24 * (mx * mx)
    bot_curve = -0.94 + 1.20 * (mx * mx)
    in_mouth_x = np.abs(mx) < 1.0
    in_cavity = in_mouth_x & (my < top_curve) & (my > bot_curve)
    d_top = np.abs(my - top_curve)
    d_bot = np.abs(my - bot_curve)
    upper_lip = np.where(np.abs(mx) < 1.10, np.clip((0.28 - d_top) / 0.14, 0.0, 1.0), 0.0)
    lower_lip = np.where(np.abs(mx) < 1.04, np.clip((0.36 - d_bot) / 0.16, 0.0, 1.0), 0.0)
    lip_m = np.clip(upper_lip + lower_lip, 0.0, 1.0)

    lip_col = np.array([0.76, 0.17, 0.34], dtype=np.float32)
    skin = skin * (1.0 - lip_m[..., None]) + lip_col * lip_m[..., None]
    face_r = face_r * (1.0 - lip_m) + 0.26 * lip_m

    cav_f = in_cavity.astype(np.float32)
    mouth_col = np.zeros_like(skin)
    mouth_col[..., 0] = 0.20
    mouth_col[..., 1] = 0.03
    mouth_col[..., 2] = 0.09
    teeth = in_cavity & (my > top_curve - 0.42)
    mouth_col[teeth] = np.array([0.98, 0.99, 1.00], dtype=np.float32)
    tongue = in_cavity & (my < bot_curve + 0.38) & (np.abs(mx) < 0.62)
    mouth_col[tongue] = np.array([0.76, 0.26, 0.40], dtype=np.float32)
    skin = skin * (1.0 - cav_f[..., None]) + mouth_col * cav_f[..., None]
    face_h -= 0.06 * cav_f

    albedo[py0:py1, px0:px1] = np.clip(skin, 0.0, 1.0)
    rough[py0:py1, px0:px1] = face_r
    emissive[py0:py1, px0:px1] = face_e
    height[py0:py1, px0:px1] = face_h

    # Head back (pale ice-blue)
    paint_box(
        UV_HERO["head_back"],
        lambda x, y: np.stack([0.78 + 0.04 * y, 0.83 + 0.04 * y, 0.94 + 0.03 * y], axis=-1),
        r_val=0.52,
    )

    # ------------------------------------------------------------------
    # 2. DEEP ROYAL CRIMSON VELVET JACKET (`jacket_front` & `jacket_back`)
    # ------------------------------------------------------------------
    def paint_jacket_front(lx, ly):
        # Rich deep royal wine-crimson velvet matching `tundra_belle.jpg`!
        n_v = _hash_noise(lx, ly, 18.0, 22.0, 1.1)
        shade_v = 0.72 + 0.28 * np.sin(math.pi * lx)
        # Sculptural under-bust & waist corset shading
        waist_sh = 1.0 - 0.24 * np.exp(-((ly - 0.42) / 0.14) ** 2)
        col = np.empty((*lx.shape, 3), dtype=np.float32)
        col[..., 0] = (0.46 * shade_v + 0.04 * n_v) * waist_sh
        col[..., 1] = (0.025 * shade_v + 0.010 * n_v) * waist_sh
        col[..., 2] = (0.065 * shade_v + 0.015 * n_v) * waist_sh

        for sx in (0.32, 0.68):
            seam = np.exp(-((lx - sx) / 0.014) ** 2) * (ly < 0.78)
            col *= (1.0 - 0.42 * seam)[..., None]
        plack = np.exp(-((lx - 0.56) / 0.016) ** 2) * (ly < 0.72)
        col *= (1.0 - 0.34 * plack)[..., None]

        # Pale ice-blue upper chest / decolletage skin inside deep V-neckline
        v_half_w = 0.34 * np.clip((ly - 0.69) / 0.28, 0.0, 1.0)
        v_soft = np.clip((v_half_w - np.abs(lx - 0.50)) * 28.0, 0.0, 1.0) * (ly > 0.69)
        ice_chest = np.stack([
            0.78 + 0.06 * ly,
            0.84 + 0.05 * ly,
            0.96 + 0.02 * ly,
        ], axis=-1)
        col = col * (1.0 - v_soft[..., None]) + ice_chest * v_soft[..., None]
        return np.clip(col, 0.0, 1.0)

    paint_box(
        UV_HERO["jacket_front"],
        paint_jacket_front,
        r_val=0.68,
        h_fn=lambda x, y: 0.50 + 0.035 * _hash_noise(x, y, 24.0, 24.0, 2.3)
        - 0.06 * np.exp(-((x - 0.32) / 0.014) ** 2)
        - 0.06 * np.exp(-((x - 0.68) / 0.014) ** 2),
    )

    def paint_jacket_back(lx, ly):
        n_v = _hash_noise(lx, ly, 16.0, 20.0, 3.7)
        shade_v = 0.74 + 0.26 * np.sin(math.pi * lx)
        col = np.empty((*lx.shape, 3), dtype=np.float32)
        col[..., 0] = 0.43 * shade_v + 0.04 * n_v
        col[..., 1] = 0.022 * shade_v + 0.010 * n_v
        col[..., 2] = 0.060 * shade_v + 0.015 * n_v
        seam = np.exp(-((lx - 0.50) / 0.016) ** 2)
        col *= (1.0 - 0.38 * seam)[..., None]
        return np.clip(col, 0.0, 1.0)

    paint_box(
        UV_HERO["jacket_back"],
        paint_jacket_back,
        r_val=0.70,
        h_fn=lambda x, y: 0.50 + 0.035 * _hash_noise(x, y, 20.0, 20.0, 4.1) - 0.06 * np.exp(-((x - 0.50) / 0.016) ** 2),
    )

    # ------------------------------------------------------------------
    # 3. WHITE SNOW-CLOTH BUSTLE SKIRT WITH CRISP THIN CRIMSON TRIM
    # ------------------------------------------------------------------
    def paint_bustle(lx, ly):
        weave = _hash_noise(lx, ly, 40.0, 40.0, 5.5)
        # Soft sculptural pleated folds across the snow-cloth drape
        fold = 0.5 + 0.5 * np.sin(lx * 4.5 * math.pi * 2.0)
        pleat_sh = 0.84 + 0.14 * fold + 0.02 * weave
        col = np.empty((*lx.shape, 3), dtype=np.float32)
        col[..., 0] = 0.94 * pleat_sh
        col[..., 1] = 0.95 * pleat_sh
        col[..., 2] = 0.98 * pleat_sh

        # Crisp narrow royal-crimson border ribbon along BOTH flank hems & rear hem!
        d_hem1 = np.minimum(ly, 1.0 - ly)
        d_hem2 = np.abs(ly - 0.50)
        on_flank_hem = (d_hem1 < 0.028) | (d_hem2 < 0.028)
        on_rear_hem = (lx > 0.775) & (lx < 0.835)
        trim = (on_flank_hem | on_rear_hem).astype(np.float32)
        # Subtle dark piping line right above the crimson hem
        pipe = (((d_hem1 >= 0.028) & (d_hem1 < 0.036)) | ((d_hem2 >= 0.028) & (d_hem2 < 0.036))).astype(np.float32)
        col *= (1.0 - 0.16 * pipe)[..., None]
        crim = np.array([0.48, 0.030, 0.070], dtype=np.float32)
        col = col * (1.0 - trim[..., None]) + crim * trim[..., None]
        return np.clip(col, 0.0, 1.0)

    paint_box(
        UV_HERO["bustle_skirt"],
        paint_bustle,
        r_val=0.76,
        h_fn=lambda x, y: 0.50 + 0.065 * np.sin(x * 4.5 * math.pi * 2.0) + 0.02 * _hash_noise(x, y, 40.0, 40.0, 6.2),
    )

    # ------------------------------------------------------------------
    # 4. FROSTY ICE-WHITE CERVINE DEER BODY (`deer_body`)
    # ------------------------------------------------------------------
    def paint_deer_body(lx, ly):
        fur = _hash_noise(lx, ly, 26.0, 14.0, 7.3)
        shade = 0.5 + 0.5 * np.cos(lx * 2.0 * math.pi)
        col = np.empty((*lx.shape, 3), dtype=np.float32)
        col[..., 0] = 0.78 + 0.16 * shade + 0.03 * fur
        col[..., 1] = 0.84 + 0.12 * shade + 0.03 * fur
        col[..., 2] = 0.94 + 0.05 * shade + 0.02 * fur
        return np.clip(col, 0.0, 1.0)

    paint_box(
        UV_HERO["deer_body"],
        paint_deer_body,
        r_val=0.74,
        h_fn=lambda x, y: 0.50 + 0.05 * _hash_noise(x, y, 30.0, 14.0, 8.1),
    )

    # ------------------------------------------------------------------
    # 5. SWEEPING SNOWY PLUME TAIL (`tail_plume`)
    # ------------------------------------------------------------------
    for item in painted_boxes["tail_plume"]:
        def _plume_col(lx, ly):
            streak = 0.5 + 0.5 * np.sin(lx * 14.0 * math.pi + 1.5 * np.sin(ly * 4.0 * math.pi))
            tip_bright = 0.62 + 0.38 * (ly ** 0.60)
            col = np.empty((*lx.shape, 3), dtype=np.float32)
            col[..., 0] = (0.72 + 0.22 * streak) * tip_bright + 0.06 * (1.0 - tip_bright)
            col[..., 1] = (0.80 + 0.17 * streak) * tip_bright + 0.08 * (1.0 - tip_bright)
            col[..., 2] = (0.92 + 0.07 * streak) * tip_bright + 0.05 * (1.0 - tip_bright)
            return np.clip(col, 0.0, 1.0)

        paint_box(
            item["box"],
            _plume_col,
            r_val=0.70,
            h_fn=lambda x, y: 0.50 + 0.09 * np.sin(x * 16.0 * math.pi + 1.4 * np.sin(y * 3.0 * math.pi)),
        )

    # ------------------------------------------------------------------
    # 6. SNOWY HAIR & THICK WOVEN SIDE BRAID (`hair`, `braid`)
    # ------------------------------------------------------------------
    for item in painted_boxes["hair"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.82 + 0.12 * np.sin(x * 18.0 * math.pi) + 0.04 * y,
                0.86 + 0.10 * np.sin(x * 18.0 * math.pi) + 0.03 * y,
                0.95 + 0.04 * np.sin(x * 18.0 * math.pi) + 0.02 * y,
            ], axis=-1), 0.0, 1.0),
            r_val=0.54,
            h_fn=lambda x, y: 0.50 + 0.07 * np.sin(x * 18.0 * math.pi),
        )

    for item in painted_boxes["braid"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.70 + 0.22 * np.sin(math.pi * y) + 0.06 * np.sin((x + y) * 14.0 * math.pi),
                0.77 + 0.18 * np.sin(math.pi * y) + 0.05 * np.sin((x + y) * 14.0 * math.pi),
                0.90 + 0.08 * np.sin(math.pi * y) + 0.03 * np.sin((x + y) * 14.0 * math.pi),
            ], axis=-1), 0.0, 1.0),
            r_val=0.56,
            h_fn=lambda x, y: 0.50 + 0.10 * np.sin((x + y) * 14.0 * math.pi),
        )

    # ------------------------------------------------------------------
    # 7. HIGH-CONTRAST CUT-CRYSTAL SNOWFLAKE FLOWERS, HOOVES & ANTLERS
    # ------------------------------------------------------------------
    for item in painted_boxes["crystal_flower"]:
        def _flower_col(lx, ly):
            hx = np.where(lx < 0.5, (lx - 0.25) * 4.0, (lx - 0.75) * 4.0)
            hy = (ly - 0.50) * 2.0
            r = np.sqrt(hx * hx + hy * hy)
            ang = np.arctan2(hy, hx) - math.radians(15.0)
            # Alternating bright diamond-white vs deep steel-sapphire left/right crystal bevel facets!
            lr_facet = np.sin(6.0 * ang)  # -1 on right bevel, +1 on left bevel!
            spine = np.exp(-((np.sin(3.0 * ang)) / 0.14) ** 2)
            radial_cut = 0.5 + 0.5 * np.cos(r * 5.0 * math.pi)
            core_jewel = np.exp(-(r / 0.22) ** 2)

            # High-contrast faceted ice palette (reads like real cut diamond crystal in color AND grayscale!)
            base_r = 0.52 + 0.26 * lr_facet + 0.12 * radial_cut + 0.28 * spine + 0.18 * core_jewel
            base_g = 0.64 + 0.22 * lr_facet + 0.10 * radial_cut + 0.24 * spine + 0.15 * core_jewel
            base_b = 0.84 + 0.12 * lr_facet + 0.06 * radial_cut + 0.14 * spine + 0.10 * core_jewel
            return np.clip(np.stack([base_r, base_g, base_b], axis=-1), 0.18, 1.0)

        def _flower_emi(lx, ly):
            hx = np.where(lx < 0.5, (lx - 0.25) * 4.0, (lx - 0.75) * 4.0)
            hy = (ly - 0.50) * 2.0
            r = np.sqrt(hx * hx + hy * hy)
            ang = np.arctan2(hy, hx) - math.radians(15.0)
            spine = np.exp(-((np.sin(3.0 * ang)) / 0.12) ** 2)
            glow = 0.06 + 0.28 * spine + 0.26 * np.exp(-(r / 0.20) ** 2)
            return np.stack([0.55 * glow, 0.80 * glow, 1.00 * glow], axis=-1)

        paint_box(
            item["box"],
            _flower_col,
            r_val=0.10,
            m_val=0.28,
            o_val=1.0,
            h_fn=lambda x, y: 0.50 + 0.12 * np.abs(np.sin(x * 12.0 * math.pi) * np.cos(y * 12.0 * math.pi)),
            e_fn=_flower_emi,
        )

    for item in painted_boxes["crystal_hoof"]:
        def _hoof_col(lx, ly):
            # Bold alternating sapphire & diamond-white cut-crystal hoof facets!
            lr = np.sin(lx * 6.0 * math.pi)
            edge_hi = np.exp(-(np.abs(np.sin(lx * 6.0 * math.pi)) / 0.14) ** 2)
            tip_glint = ly ** 1.5
            col = np.empty((*lx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.36 + 0.28 * (lr > 0).astype(np.float32) + 0.34 * edge_hi + 0.12 * tip_glint
            col[..., 1] = 0.52 + 0.26 * (lr > 0).astype(np.float32) + 0.26 * edge_hi + 0.10 * tip_glint
            col[..., 2] = 0.78 + 0.16 * (lr > 0).astype(np.float32) + 0.14 * edge_hi
            return np.clip(col, 0.16, 1.0)

        def _hoof_emi(lx, ly):
            edge_hi = np.exp(-(np.abs(np.sin(lx * 6.0 * math.pi)) / 0.14) ** 2)
            g = 0.05 + 0.24 * edge_hi + 0.10 * (ly ** 1.6)
            return np.stack([0.45 * g, 0.76 * g, 1.00 * g], axis=-1)

        paint_box(
            item["box"],
            _hoof_col,
            r_val=0.10,
            m_val=0.30,
            o_val=1.0,
            h_fn=lambda x, y: 0.50 + 0.10 * np.abs(np.sin(x * 6.0 * math.pi)),
            e_fn=_hoof_emi,
        )

    for item in painted_boxes["antler"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.56 + 0.32 * y,
                0.68 + 0.24 * y,
                0.86 + 0.12 * y,
            ], axis=-1), 0.0, 1.0),
            r_val=0.14,
            m_val=0.42,
            o_val=0.98,
            e_fn=lambda x, y: np.stack([0.08 * y, 0.15 * y, 0.22 * y], axis=-1),
        )

    # ------------------------------------------------------------------
    # 8. DEEP ROYAL CRIMSON VELVET SLEEVES/GLOVES & SATIN ANKLE BOWS
    # ------------------------------------------------------------------
    for item in painted_boxes["crimson_velvet"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.44 + 0.11 * np.sin(math.pi * y) + 0.03 * _hash_noise(x, y, 16, 16, 9.1),
                0.025 + 0.020 * np.sin(math.pi * y),
                0.065 + 0.030 * np.sin(math.pi * y),
            ], axis=-1), 0.0, 1.0),
            r_val=0.64,
            h_fn=lambda x, y: 0.50 + 0.035 * _hash_noise(x, y, 22, 22, 9.5),
        )

    for item in painted_boxes["crimson_bow"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.56 + 0.14 * np.sin(math.pi * y),
                0.035 + 0.030 * np.sin(math.pi * y),
                0.085 + 0.035 * np.sin(math.pi * y),
            ], axis=-1), 0.0, 1.0),
            r_val=0.34,  # glossy deep royal crimson satin ribbon!
        )

    # ------------------------------------------------------------------
    # 9. DEER LEGS, FLUFFY WHITE FUR COLLAR, PINK-LINED EARS (`legs_ears_fur`)
    # ------------------------------------------------------------------
    for item in painted_boxes["deer_leg"]:
        def _leg_col(lx, ly):
            blue_band = np.exp(-((ly - 0.72) / 0.26) ** 2)
            fur = _hash_noise(lx, ly, 20.0, 12.0, 10.2)
            col = np.empty((*lx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.86 - 0.26 * blue_band + 0.03 * fur
            col[..., 1] = 0.90 - 0.18 * blue_band + 0.03 * fur
            col[..., 2] = 0.97 - 0.04 * blue_band + 0.02 * fur
            return np.clip(col, 0.0, 1.0)

        paint_box(
            item["box"],
            _leg_col,
            r_val=0.72,
            h_fn=lambda x, y: 0.50 + 0.035 * _hash_noise(x, y, 24.0, 10.0, 10.7),
        )

    for item in painted_boxes["fur_collar"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.90 + 0.07 * _hash_noise(x, y, 22, 14, 11.1),
                0.92 + 0.06 * _hash_noise(x, y, 22, 14, 11.1),
                0.97 + 0.02 * _hash_noise(x, y, 22, 14, 11.1),
            ], axis=-1), 0.0, 1.0),
            r_val=0.84,
            h_fn=lambda x, y: 0.50 + 0.08 * _hash_noise(x, y, 26, 16, 11.4),
        )

    for item in painted_boxes["deer_ear"]:
        def _ear_col(lx, ly):
            pink_m = np.exp(-((lx - 0.28) / 0.16) ** 2) * np.sin(math.pi * np.clip(ly, 0.08, 0.92))
            pink_m = np.clip(pink_m * 1.25, 0.0, 1.0)
            col = np.empty((*lx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.88 * (1.0 - pink_m) + 0.94 * pink_m
            col[..., 1] = 0.91 * (1.0 - pink_m) + 0.64 * pink_m
            col[..., 2] = 0.97 * (1.0 - pink_m) + 0.76 * pink_m
            return np.clip(col, 0.0, 1.0)

        paint_box(item["box"], _ear_col, r_val=0.68)

    # ------------------------------------------------------------------
    # 10. POLISHED GOLD BUTTONS & PALE ICE-BLUE WRIST/NECK SKIN
    # ------------------------------------------------------------------
    for item in painted_boxes["gold"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.94 + 0.04 * y,
                0.76 + 0.06 * y,
                0.24 + 0.06 * y,
            ], axis=-1), 0.0, 1.0),
            r_val=0.20,
            m_val=0.94,
        )

    for item in painted_boxes["ice_skin"]:
        paint_box(
            item["box"],
            lambda x, y: np.clip(np.stack([
                0.80 + 0.05 * y,
                0.85 + 0.05 * y,
                0.96 + 0.02 * y,
            ], axis=-1), 0.0, 1.0),
            r_val=0.46,
        )

    # Save all 4 x 1024x1024 PNG maps
    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    Image.fromarray(np.clip(np.round(albedo * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(albedo_path)
    orm_rgb = np.stack([occ, rough, metal], axis=-1)
    Image.fromarray(np.clip(np.round(orm_rgb * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(orm_path)
    nrm_rgb = height_to_normal_map(height, strength=2.4)
    Image.fromarray(nrm_rgb, mode="RGB").save(normal_path)
    Image.fromarray(np.clip(np.round(emissive * 255.0), 0, 255).astype(np.uint8), mode="RGB").save(emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MATERIAL_NAME)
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

    # 4. Emissive Map (sRGB — subtle icy crystal & eye catchlight sparkle)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.72

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Mandatory 5x2 Proof Sheet Renderer (Cycles CPU · Khronos PBR Neutral)
# Columns:
#   1. Gallery Ref (tundra_belle.jpg)
#   2. Matched Portrait 3/4
#   3. Front (-Y)
#   4. Turned Side/Back Profile
#   5. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
# Rows:
#   Row 1: Color
#   Row 2: Rec.709 Grayscale
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    cands = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def configure_cycles_studio(res_x=512, res_y=512, samples=24):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.025
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3

    sc.render.resolution_x = res_x
    sc.render.resolution_y = res_y
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"

    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Neutral_Studio")
    sc.world = world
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.62
    nt.links.new(lp_n.outputs["Is Camera Ray"], mix_n.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix_n.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix_n.inputs[2])
    nt.links.new(mix_n.outputs["Shader"], out_n.inputs["Surface"])


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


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


def add_shelf_box(name, loc, dims, color_rgb=(0.16, 0.14, 0.18), roughness=0.80):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    o.data.materials.append(mat)
    return o


def render_proof_sheet(glb_path: Path, out_png: Path):
    """Renders the mandatory 5x2 Color + Rec.709 Grayscale proof sheet from re-imported GLB."""
    panels = []
    # Panel 1: Gallery Reference
    ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    panels.append(("1. Gallery Ref: tundra_belle.jpg", ref_im))

    # Fresh re-import of our exported GLB for studio views (2, 3, 4)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles_studio(512, 512, samples=24)

    target = Vector((0.0, 0.0, 0.49))
    add_area_light("Key",  (-1.45, -2.10, 1.85), target, 145.0, 1.6, (1.00, 0.98, 0.96))
    add_area_light("Fill", ( 1.85, -1.75, 1.25), target,  90.0, 1.9, (0.92, 0.96, 1.00))
    add_area_light("Rim",  ( 1.20,  2.20, 1.80), target, 130.0, 1.6, (0.98, 0.99, 1.00))
    add_area_light("Side", (-2.05,  1.20, 1.15), target,  80.0, 1.5, (0.96, 0.97, 1.00))

    cd = bpy.data.cameras.new("Cam")
    cam = bpy.data.objects.new("Cam", cd)
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam

    studio_views = [
        ("2. B5 Matched Portrait 3/4", (0.28, -1.62, 0.56), (0.01, 0.0, 0.51), 50.0),
        ("3. B5 Front (-Y)",           (0.00, -1.68, 0.50), (0.00, 0.0, 0.50), 50.0),
        ("4. B5 Turned Side/Back",     (-1.18, 1.32, 0.62), (-0.02, 0.0, 0.49), 50.0),
    ]
    for i, (label, loc, tgt, lens) in enumerate(studio_views):
        cd.sensor_fit = "AUTO"
        cd.lens = lens
        cam.location = Vector(loc)
        point_at(cam, tgt)
        tmp = OUT_DIR / f"_tmp_proof_{i}.png"
        bpy.context.scene.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        with Image.open(tmp) as im:
            panels.append((label, im.convert("RGB").copy()))
        tmp.unlink(missing_ok=True)

    # Panel 5: Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop!)
    # Hero Carousel Display Bay (1.28m hero scale on Z=0.34m deck, spanning Z=0.34..1.62m across Z=0.95m eye-line!)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    b5 = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
    shelf_scale = 1.28
    deck_z = 0.34
    b5.scale = (shelf_scale, shelf_scale, shelf_scale)
    b5.location = (0.0, 0.0, deck_z)

    # Dark charcoal-plum carousel shelf bay framing (so snow-white plume, crystal flowers & royal crimson coat pop!)
    add_shelf_box("Shelf_Deck",   (0.0, 0.08, deck_z - 0.03), (3.4, 1.05, 0.06), (0.075, 0.068, 0.085), 0.72)
    add_shelf_box("Shelf_Canopy", (0.0, 0.08, 1.82),          (3.4, 1.05, 0.06), (0.055, 0.050, 0.065), 0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.08),          (3.4, 0.05, 1.54), (0.065, 0.060, 0.078), 0.86)

    configure_cycles_studio(512, 512, samples=24)
    ctgt = Vector((0.0, 0.0, 0.95))
    add_area_light("Shelf_Key",  (-1.2, -2.3, 2.1), ctgt, 175.0, 1.5, (1.00, 0.98, 0.95))
    add_area_light("Shelf_Fill", ( 1.5, -1.9, 1.2), ctgt,  95.0, 1.8, (0.90, 0.95, 1.00))
    add_area_light("Shelf_Spot", ( 0.0, -0.45, 1.72), ctgt, 45.0, 0.7, (0.98, 0.99, 1.00))

    cd2 = bpy.data.cameras.new("CartCam")
    cd2.sensor_fit = "VERTICAL"
    cd2.angle = math.radians(75.0)  # Exact 75 deg vFOV!
    cam2 = bpy.data.objects.new("CartCam", cd2)
    bpy.context.collection.objects.link(cam2)
    bpy.context.scene.camera = cam2
    cam2.location = Vector((0.0, -2.00, 0.95))  # Exact Z=0.95m, 2.0m stop!
    point_at(cam2, (0.0, 0.0, 0.95))

    tmp_cart = OUT_DIR / "_tmp_proof_cart.png"
    bpy.context.scene.render.filepath = str(tmp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(tmp_cart) as im:
        panels.append(("5. BOPIS Cart (Z=0.95m, 75°vFOV, 2.0m)", im.convert("RGB").copy()))
    tmp_cart.unlink(missing_ok=True)

    # Compose clean 5 x 2 labeled proof sheet (Color top row, Rec.709 Grayscale bottom row)
    pw, ph = 512, 512
    title_h = 54
    lbl_h = 26
    pad = 8
    cols = len(panels)
    sheet_w = cols * pw + (cols + 1) * pad
    sheet_h = title_h + 2 * (lbl_h + ph + pad) + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 26, 32))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)

    draw.text((14, 8), "TUNDRA BELLE (tundra_belle · Gallery 689) — Neon Batch 5 Proof Sheet", fill=(244, 246, 252), font=f_title)
    draw.text((14, 34), "Cycles CPU · Khronos PBR Neutral · #808080 Neutral Studio · Top: Color | Bottom: Rec.709 Grayscale", fill=(185, 194, 210), font=f_sub)

    for ci, (label, im) in enumerate(panels):
        x0 = pad + ci * (pw + pad)
        # Row 0: Color
        y0 = title_h
        draw.rectangle([x0, y0, x0 + pw, y0 + lbl_h], fill=(34, 38, 46))
        draw.text((x0 + 8, y0 + 5), label, fill=(240, 244, 250), font=f_lbl)
        sheet.paste(im, (x0, y0 + lbl_h))

        # Row 1: Rec.709 Grayscale
        y1 = title_h + lbl_h + ph + pad
        draw.rectangle([x0, y1, x0 + pw, y1 + lbl_h], fill=(34, 38, 46))
        draw.text((x0 + 8, y1 + 5), f"{label} [Rec.709 Gray]", fill=(210, 216, 224), font=f_lbl)
        sheet.paste(to_rec709_gray(im), (x0, y1 + lbl_h))

    sheet.save(out_png)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly opaque Tundra Belle (tundra_belle_b5)...")
    builder = TundraBelleBuilder()
    builder.add_deer_lower_body()
    builder.add_four_prancing_legs()
    builder.add_sweeping_plume_tail()
    builder.add_bustle_skirt()
    builder.add_upper_torso_and_jacket()
    builder.add_arms_and_crimson_gloves()
    builder.add_head_hair_ears_antlers()
    builder.add_floating_crystal_flowers()

    obj, shell_meta = builder.build_blender_object()
    total_pre_tris = sum(s["tris"] for s in shell_meta)
    print(f"      Built {len(shell_meta)} sub-shells ({total_pre_tris} tris)")

    print("[2/5] Painting 4 x 1024x1024 OPAQUE PBR textures (albedo, orm, normal, emissive)...")
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(builder.painted_boxes)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    print("[3/5] Saving packed .blend and exporting glTF 2.0 .glb with extras...")
    blend_path = OUT_DIR / f"{ASSET_NAME}.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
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

    print("[4/5] Running neon_preflight.py (12/12 zero-defect checks)...")
    pf_proc = subprocess.run(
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
    print(pf_proc.stdout)
    if pf_proc.stderr.strip():
        print(pf_proc.stderr)
    raw_out = pf_proc.stdout
    preflight_data = json.loads(raw_out[raw_out.index("{"):])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Save structured metrics.json
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb_and_preflight",
        "root_node_name": preflight_data["root_node_name"],
        "triangles": preflight_data["triangles"],
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MATERIAL_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "textures": [
            f"textures/{ASSET_NAME}_albedo.png",
            f"textures/{ASSET_NAME}_orm.png",
            f"textures/{ASSET_NAME}_normal.png",
            f"textures/{ASSET_NAME}_emissive.png",
        ],
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_non_manifold_edges": preflight_data["welded_topology"]["non_manifold_edges"],
        "welded_boundary_edges": preflight_data["welded_topology"]["boundary_edges"],
        "welded_inward_normal_shells": preflight_data["welded_topology"]["inverted_shells"],
        "same_shell_non_adj": preflight_data["self_intersections"]["same_shell_non_adj"],
        "same_shell_shared1v": preflight_data["self_intersections"]["same_shell_shared1v"],
        "shell_contact_components": preflight_data["assemblies"]["contact_components"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "exact_uv_intersections": preflight_data["uvs"]["exact_2d_overlaps"],
        "zero_area_uv_tris": preflight_data["uvs"]["zero_area_uv_tris"],
        "out_of_bounds_uvs": preflight_data["uvs"]["oob_uvs"],
        "opposing_mean_vn": preflight_data["normals"]["opposing_mean_vn"],
        "opposing_any_corner": preflight_data["normals"]["opposing_any_corner"],
        "min_dot_mean_vn_gn": preflight_data["normals"]["min_dot_mean"],
        "min_dot_corner_vn_gn": preflight_data["normals"]["min_dot_corner"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks_passed": sum(1 for v in preflight_data["checks"].values() if v),
        "preflight_checks_total": len(preflight_data["checks"]),
        "file_size_bytes": preflight_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "source_pack": "attic.glb (/tmp/tundra_belle_original.blend)",
            "original_triangles": ORIG_RAW_TRIS,
            "new_triangles": preflight_data["triangles"],
            "triangle_delta_pct": round(100.0 * (preflight_data["triangles"] - ORIG_RAW_TRIS) / ORIG_RAW_TRIS, 2),
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": preflight_data["dims_blender"],
        },
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[5/5] Rendering 5x2 Cycles Khronos PBR Neutral proof_sheet.png...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path)
    print(f"Done! Proof sheet saved to: {proof_path}")

    # Clean up any __pycache__
    for pc in OUT_DIR.rglob("__pycache__"):
        shutil.rmtree(pc, ignore_errors=True)

    if pf_proc.returncode != 0:
        sys.exit(pf_proc.returncode)


if __name__ == "__main__":
    main()
