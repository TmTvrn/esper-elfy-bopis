#!/usr/bin/env python3
"""
Neon Batch 4 Hero Replacement Study: Vitreel (vitreel, Gallery 47, Prism Play)

Builds a faithful, clean, zero-defect low-poly stained-glass cathedral creature:
  - Pointed gothic crown & thick dimensional beveled plum-bronze frame (~0.11 m deep)
    with glowing stained-glass side cathedral windows visible in 3/4 and side views
  - Hero 3D raised stained-glass Rose Eye Medallion: chamfered circular outer bezel,
    12 radiating teardrop petals (symmetric cobalt-blue & ruby-red) with 12 glowing
    golden-amber interstitial spandrels, 12 physical 3D raised radial lead spoke ribs,
    3D raised almond eye bezel, ruby upper eyelid with 3D curved lead brow bar,
    glowing golden-amber faceted eyeball, and bold 3D dark vertical diamond slit pupil
  - Matching 3D back cathedral rose window & leaded gothic back glass for 360° polish
  - Tapered lower gothic window body with crisp leaded ruby, cobalt, and amber panes
    plus physical 3D raised metallic mullion ribs
  - Pair of folded cathedral-buttress jewel wings swept downward and angled back
    with thick beveled dark plum-bronze ridges, dual gothic wingtips, and faceted
    stained glass on both front and back faces
  - 7 planned floating leaded stained-glass crystal shards cleanly suspended beneath
    the tapered body tip (bottom-center cobalt dagger tip sets Z_min = 0.00000)

Expected Assembly Count: 8 (1 tightly interlocked main window+wings assembly with
0.000 mm internal gap + 7 non-intersecting floating stained-glass shards).

Outputs in studies/neon/batch-4/vitreel/:
  - vitreel_b4.glb / vitreel_b4.blend
  - textures/vitreel_b4_{albedo,orm,normal,emissive}.png (4 x 1024x1024)
  - metrics.json (freshly parsed from exported GLB + check-sculpt.mjs)
  - preview_check.png (3x2 Cycles Khronos PBR Neutral vs vitreel.jpg)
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
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter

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
    / "batch-4"
    / "vitreel"
)
TEX_DIR = OUT_DIR / "textures"
REF_IMG_PATH = (
    REPO_ROOT
    / "art-source"
    / "shelf-atlas"
    / "display-lab"
    / "casting"
    / "refs"
    / "vitreel.jpg"
)

ASSET_NAME = "vitreel_b4"
MODEL_ID = "vitreel"
STUDY_ID = "neon-batch-4"
MATERIAL_NAME = "M_Vitreel_B4"
EXPECTED_ASSEMBLIES = 8
TEX_SIZE = 1024

# Original station.glb / /tmp/vitreel_original.blend baseline stats
ORIG_RAW_TRIS = 540
ORIG_WELDED_SHELLS = 14
ORIG_BBOX_SIZE = [0.53316, 0.27943, 1.0]

# Hero Rose Medallion Center (in pre-normalized design space; matches Z=0..1 closely)
ROSE_CX = 0.0
ROSE_CZ = 0.708
ROSE_R_OUT = 0.144
ROSE_R_IN = 0.126

# Eye Almond Center & Radii
EYE_CX = 0.0
EYE_CZ = 0.708
EYE_RX = 0.086
EYE_RZ = 0.056

# ---------------------------------------------------------------------------
# UV Atlas Layout (Strictly Disjoint Rectangles in [0.015, 0.985]^2)
# ---------------------------------------------------------------------------
# All boxes are (u0, v0, u1, v1) in Blender UV coordinates (V=0 bottom, V=1 top).
UV_BOXES = {
    # Row 1: Hero Front Stained Glass (V: 0.54 .. 0.98)
    "rose_front":       (0.020, 0.640, 0.340, 0.960),  # 328x328 px
    "eye_ball":         (0.360, 0.770, 0.560, 0.960),  # 205x195 px
    "body_front":       (0.580, 0.540, 0.780, 0.970),  # 205x440 px
    "body_back":        (0.800, 0.540, 0.980, 0.970),  # 184x440 px

    # Eye Pupil (dedicated obsidian matte patch, strictly disjoint)
    "eye_pupil":        (0.365, 0.640, 0.455, 0.750),  # 92x112 px
    # Back Rose Central Jewel
    "back_jewel":       (0.470, 0.640, 0.560, 0.750),  # 92x112 px

    # Row 2: Back Rose, Side Cathedral Windows, Folded Jewel Wings (V: 0.22 .. 0.52)
    "rose_back":        (0.020, 0.280, 0.240, 0.500),  # 225x225 px
    "body_sides":       (0.255, 0.260, 0.425, 0.520),  # 174x266 px

    # Left Wing 6 disjoint panels (U: 0.440 .. 0.700, V: 0.225 .. 0.520)
    "wing_buttress_L_f": (0.442, 0.380, 0.522, 0.515),
    "wing_buttress_L_b": (0.442, 0.228, 0.522, 0.363),
    "wing_fore_L_f":     (0.530, 0.380, 0.610, 0.515),
    "wing_fore_L_b":     (0.530, 0.228, 0.610, 0.363),
    "wing_aft_L_f":      (0.618, 0.380, 0.698, 0.515),
    "wing_aft_L_b":      (0.618, 0.228, 0.698, 0.363),

    # Right Wing 6 disjoint panels (U: 0.720 .. 0.980, V: 0.225 .. 0.520)
    "wing_buttress_R_f": (0.722, 0.380, 0.802, 0.515),
    "wing_buttress_R_b": (0.722, 0.228, 0.802, 0.363),
    "wing_fore_R_f":     (0.810, 0.380, 0.890, 0.515),
    "wing_fore_R_b":     (0.810, 0.228, 0.890, 0.363),
    "wing_aft_R_f":      (0.898, 0.380, 0.978, 0.515),
    "wing_aft_R_b":      (0.898, 0.228, 0.978, 0.363),
}

# Row 3: 7 Floating Shards (14 disjoint mini-tiles: front & back of each shard)
# V: 0.115 .. 0.210, 7 columns across U: 0.020 .. 0.980
SHARD_SPECS = [
    # (id, label, color_mode, shape, center_xyz, w, h, thick, roll_deg, yaw_deg)
    ("shard_1", "Upper-left ruby diamond",        "ruby",  "diamond", (-0.128, -0.018, 0.276), 0.036, 0.096, 0.017,  +7.0, +10.0),
    ("shard_2", "Mid-left gold/cobalt diamond",   "split_l", "diamond", (-0.074, -0.024, 0.228), 0.044, 0.072, 0.018,  -9.0,  +6.0),
    ("shard_3", "Far-left tiny cobalt triangle",  "cobalt", "tri_l",   (-0.096, -0.030, 0.156), 0.032, 0.038, 0.015, +14.0, +12.0),
    ("shard_4", "Lower-left bold ruby diamond",   "ruby",  "diamond", (-0.048, -0.020, 0.102), 0.045, 0.096, 0.019,  -4.0,  +5.0),
    ("shard_5", "Upper-right small ruby triangle","ruby",  "tri_r",   (+0.078, -0.014, 0.240), 0.034, 0.056, 0.016, -15.0, -10.0),
    ("shard_6", "Mid-right gold/cobalt kite",     "split_r", "kite",    (+0.034, -0.026, 0.164), 0.052, 0.098, 0.020,  +6.0,  -8.0),
    ("shard_7", "Bottom-center cobalt dagger",    "cobalt", "dagger",  (+0.008, -0.020, 0.037), 0.032, 0.074, 0.016,  +3.0,  -4.0),
]

for idx_s, spec in enumerate(SHARD_SPECS):
    sid = spec[0]
    col_w = (0.980 - 0.020) / 7.0
    cu0 = 0.020 + idx_s * col_w + 0.005
    cu1 = 0.020 + (idx_s + 1) * col_w - 0.005
    cm = 0.5 * (cu0 + cu1)
    UV_BOXES[f"{sid}_f"] = (cu0, 0.120, cm - 0.003, 0.205)
    UV_BOXES[f"{sid}_b"] = (cm + 0.003, 0.120, cu1, 0.205)

# Row 4: Metallic Plum-Bronze Leading & Bevels Reserve Zone (V: 0.015 .. 0.105)
METAL_ZONE = (0.015, 0.015, 0.985, 0.105)


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Shelf Packer for Metallic Strips/Rims
# ---------------------------------------------------------------------------
class UVShelfPacker:
    """Packs strictly disjoint rectangular UV strips inside a reserved UV zone."""

    def __init__(self, zone: tuple[float, float, float, float], pad: float = 0.0022):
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
                f"cur=({self.cur_u:.4f}, {self.cur_v:.4f}) in zone {self.u0, self.v0, self.u1, self.v1}"
            )
        box = (self.cur_u, self.cur_v, self.cur_u + w, self.cur_v + h)
        self.cur_u += w + self.pad
        self.row_h = max(self.row_h, h)
        self.allocated.append(box)
        return box


# ---------------------------------------------------------------------------
# Mesh Builder Helpers (Watertight, Strictly Outward, Zero Self-Intersection)
# ---------------------------------------------------------------------------
class VitreelMeshBuilder:
    """Builds clean closed manifold shells with guaranteed non-overlapping UVs."""

    def __init__(self):
        self.shells: list[dict] = []
        self.metal_packer = UVShelfPacker(METAL_ZONE, pad=0.0020)
        # Keep metallic reserve in V: 0.015..0.105 + a second spill zone if needed?
        # Wait: let's check capacity: area of (0.97 x 0.09) = 0.0873, with tiny strips
        # of height 0.0065 and width ~0.04..0.12 we can pack 120+ strips cleanly!

    def _add_shell(
        self,
        name: str,
        assembly: str,
        verts: list[Vector],
        faces: list[tuple[int, int, int]],
        face_uvs: list[list[tuple[float, float]]],
    ):
        assert len(faces) == len(face_uvs), f"UV count mismatch in {name}"
        # Verify positive signed volume (outward normals)
        vol = 0.0
        for i0, i1, i2 in faces:
            vol += verts[i0].dot(verts[i1].cross(verts[i2])) / 6.0
        if vol < 0.0:
            faces = [(i0, i2, i1) for (i0, i1, i2) in faces]
            face_uvs = [[uv[0], uv[2], uv[1]] for uv in face_uvs]
            vol = -vol
        assert vol > 1e-10, f"Degenerate zero-volume shell {name}: vol={vol}"
        self.shells.append({
            "name": name,
            "assembly": assembly,
            "verts": verts,
            "faces": faces,
            "face_uvs": face_uvs,
        })

    def _map_2d_to_rect(
        self,
        pt: tuple[float, float],
        src_bounds: tuple[float, float, float, float],
        dst_rect: tuple[float, float, float, float],
        inset: float = 0.02,
    ) -> tuple[float, float]:
        sx0, sy0, sx1, sy1 = src_bounds
        du0, dv0, du1, dv1 = dst_rect
        tx = (pt[0] - sx0) / max(sx1 - sx0, 1e-9)
        ty = (pt[1] - sy0) / max(sy1 - sy0, 1e-9)
        tx = inset + tx * (1.0 - 2.0 * inset)
        ty = inset + ty * (1.0 - 2.0 * inset)
        return (du0 + tx * (du1 - du0), dv0 + ty * (dv1 - dv0))

    def _quad_strip_faces_and_uvs(
        self,
        ring_a: list[int],
        ring_b: list[int],
        uv_box: tuple[float, float, float, float],
        reverse_winding: bool = False,
    ) -> tuple[list[tuple[int, int, int]], list[list[tuple[float, float]]]]:
        n = len(ring_a)
        u0, v0, u1, v1 = uv_box
        faces = []
        uvs = []
        for i in range(n):
            j = (i + 1) % n
            ua = u0 + (i / n) * (u1 - u0)
            ub = u0 + ((i + 1) / n) * (u1 - u0)
            a0, a1 = ring_a[i], ring_a[j]
            b0, b1 = ring_b[i], ring_b[j]
            if not reverse_winding:
                faces.append((a0, a1, b1))
                uvs.append([(ua, v0), (ub, v0), (ub, v1)])
                faces.append((a0, b1, b0))
                uvs.append([(ua, v0), (ub, v1), (ua, v1)])
            else:
                faces.append((a0, b1, a1))
                uvs.append([(ua, v0), (ub, v1), (ub, v0)])
                faces.append((a0, b0, b1))
                uvs.append([(ua, v0), (ua, v1), (ub, v1)])
        return faces, uvs

    def add_beveled_panel(
        self,
        name: str,
        assembly: str,
        origin: Vector,
        u_axis: Vector,
        v_axis: Vector,
        pts_2d: list[tuple[float, float]],
        center_2d: tuple[float, float],
        half_thick: float,
        rim_frac: float,
        recess_depth: float,
        front_uv_rect: tuple[float, float, float, float],
        back_uv_rect: tuple[float, float, float, float],
        side_uv_rect: tuple[float, float, float, float] | None = None,
        glass_dome: float = 0.0,
        belt_flare: float = 1.02,
        src_bounds: tuple[float, float, float, float] | None = None,
        flip_back_u: bool = False,
    ):
        """
        Closed watertight beveled stained-glass panel extruded along local n_axis.
        pts_2d MUST be strictly star-shaped CCW around center_2d in (u_axis, v_axis).
        n_axis = u_axis.cross(v_axis).normalized() points toward the FRONT face.
        """
        u_ax = u_axis.normalized()
        v_ax = (v_axis - u_ax * v_axis.dot(u_ax)).normalized()
        n_ax = u_ax.cross(v_ax).normalized()

        cx, cy = center_2d
        n = len(pts_2d)

        if src_bounds is None:
            xs = [p[0] for p in pts_2d]
            ys = [p[1] for p in pts_2d]
            src_bounds = (min(xs), min(ys), max(xs), max(ys))

        def to_world(p2: tuple[float, float], t_n: float) -> Vector:
            return origin + u_ax * p2[0] + v_ax * p2[1] + n_ax * t_n

        def scale_pt(p2: tuple[float, float], s: float) -> tuple[float, float]:
            return (cx + (p2[0] - cx) * s, cy + (p2[1] - cy) * s)

        s_glass = 1.0 - rim_frac
        s_lip = 1.0 - rim_frac * 0.45
        t_glass = half_thick - recess_depth
        t_belt = half_thick * 0.68

        # 8 concentric rings from back (-n_ax) to front (+n_ax) + 2 center apex verts
        ring_specs = [
            (s_glass,    -t_glass),
            (s_lip,      -half_thick),
            (1.00,       -half_thick),
            (belt_flare, -t_belt),
            (belt_flare, +t_belt),
            (1.00,       +half_thick),
            (s_lip,      +half_thick),
            (s_glass,    +t_glass),
        ]

        verts: list[Vector] = []
        rings_idx: list[list[int]] = []
        ring_pts2d: list[list[tuple[float, float]]] = []
        for sc, tn in ring_specs:
            r_idx = []
            r_p2 = []
            for p in pts_2d:
                sp = scale_pt(p, sc)
                r_idx.append(len(verts))
                verts.append(to_world(sp, tn))
                r_p2.append(sp)
            rings_idx.append(r_idx)
            ring_pts2d.append(r_p2)

        idx_back_c = len(verts)
        verts.append(to_world(center_2d, -(t_glass + glass_dome)))
        idx_front_c = len(verts)
        verts.append(to_world(center_2d, +(t_glass + glass_dome)))

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        # Back glass fan (facing -n_ax -> CW in (u, v))
        c_uv_b = self._map_2d_to_rect(center_2d, src_bounds, back_uv_rect)
        if flip_back_u:
            c_uv_b = (back_uv_rect[0] + back_uv_rect[2] - c_uv_b[0], c_uv_b[1])
        b_ring = rings_idx[0]
        b_p2 = ring_pts2d[0]
        for i in range(n):
            j = (i + 1) % n
            uv_i = self._map_2d_to_rect(b_p2[i], src_bounds, back_uv_rect)
            uv_j = self._map_2d_to_rect(b_p2[j], src_bounds, back_uv_rect)
            if flip_back_u:
                uv_i = (back_uv_rect[0] + back_uv_rect[2] - uv_i[0], uv_i[1])
                uv_j = (back_uv_rect[0] + back_uv_rect[2] - uv_j[0], uv_j[1])
            faces.append((idx_back_c, b_ring[j], b_ring[i]))
            face_uvs.append([c_uv_b, uv_j, uv_i])

        # Front glass fan (facing +n_ax -> CCW in (u, v))
        c_uv_f = self._map_2d_to_rect(center_2d, src_bounds, front_uv_rect)
        f_ring = rings_idx[-1]
        f_p2 = ring_pts2d[-1]
        for i in range(n):
            j = (i + 1) % n
            uv_i = self._map_2d_to_rect(f_p2[i], src_bounds, front_uv_rect)
            uv_j = self._map_2d_to_rect(f_p2[j], src_bounds, front_uv_rect)
            faces.append((idx_front_c, f_ring[i], f_ring[j]))
            face_uvs.append([c_uv_f, uv_i, uv_j])

        # 7 connecting quad rings
        strip_w = min(0.085, 0.0055 * n)
        strip_h = 0.0062
        for r in range(len(rings_idx) - 1):
            if r == 3 and side_uv_rect is not None:
                # Special side-wall UV strip (e.g. body_core glowing side cathedral windows!)
                uv_box = side_uv_rect
            else:
                uv_box = self.metal_packer.alloc(strip_w, strip_h)
            rf, ru = self._quad_strip_faces_and_uvs(rings_idx[r], rings_idx[r + 1], uv_box)
            faces.extend(rf)
            face_uvs.extend(ru)

        self._add_shell(name, assembly, verts, faces, face_uvs)

    def add_beveled_ring(
        self,
        name: str,
        assembly: str,
        center: Vector,
        profile_pts_xz: list[tuple[float, float]],
        cross_section_sy: list[tuple[float, float]],
    ):
        """
        Closed watertight chamfered bezel ring (circular rose bezel, almond eye bezel).
        profile_pts_xz: closed CCW loop of 2D offsets (dx, dz) around center.
        cross_section_sy: closed loop of (scale_factor, dy_offset) forming a convex
                          cross-section in (radial_scale, y).
        """
        n_seg = len(profile_pts_xz)
        n_cs = len(cross_section_sy)
        verts: list[Vector] = []
        rings: list[list[int]] = []
        for sc, dy in cross_section_sy:
            r_idx = []
            for dx, dz in profile_pts_xz:
                r_idx.append(len(verts))
                verts.append(Vector((center.x + dx * sc, center.y + dy, center.z + dz * sc)))
            rings.append(r_idx)

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []
        strip_w = min(0.115, 0.0038 * n_seg)
        strip_h = 0.0058
        for k in range(n_cs):
            k_next = (k + 1) % n_cs
            uv_box = self.metal_packer.alloc(strip_w, strip_h)
            rf, ru = self._quad_strip_faces_and_uvs(rings[k], rings[k_next], uv_box)
            faces.extend(rf)
            face_uvs.extend(ru)

        self._add_shell(name, assembly, verts, faces, face_uvs)

    def add_domed_disc(
        self,
        name: str,
        assembly: str,
        center: Vector,
        profile_pts_xz: list[tuple[float, float]],
        y_back: float,
        y_rim: float,
        y_mid: float,
        y_apex: float,
        front_uv_rect: tuple[float, float, float, float],
        mid_scale: float = 0.62,
        facing_dir: float = -1.0,
        flip_u: bool = False,
    ):
        """
        Watertight domed stained-glass disc (rose window disc, almond eyeball).
        facing_dir = -1.0 means front points toward -Y; +1.0 means toward +Y.
        """
        n = len(profile_pts_xz)
        xs = [p[0] for p in profile_pts_xz]
        zs = [p[1] for p in profile_pts_xz]
        src_bounds = (min(xs), min(zs), max(xs), max(zs))

        verts: list[Vector] = []
        r_back = []
        r_rim = []
        r_mid = []
        for dx, dz in profile_pts_xz:
            r_back.append(len(verts))
            verts.append(Vector((center.x + dx, y_back, center.z + dz)))
        for dx, dz in profile_pts_xz:
            r_rim.append(len(verts))
            verts.append(Vector((center.x + dx, y_rim, center.z + dz)))
        for dx, dz in profile_pts_xz:
            r_mid.append(len(verts))
            verts.append(Vector((center.x + dx * mid_scale, y_mid, center.z + dz * mid_scale)))

        idx_bc = len(verts)
        verts.append(Vector((center.x, y_back, center.z)))
        idx_fc = len(verts)
        verts.append(Vector((center.x, y_apex, center.z)))

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        def map_uv(dx: float, dz: float) -> tuple[float, float]:
            u, v = self._map_2d_to_rect((dx, dz), src_bounds, front_uv_rect, inset=0.025)
            if flip_u:
                u = front_uv_rect[0] + front_uv_rect[2] - u
            return (u, v)

        # Front dome outer ring (r_rim -> r_mid) & inner fan (r_mid -> idx_fc)
        uv_fc = map_uv(0.0, 0.0)
        for i in range(n):
            j = (i + 1) % n
            u_ri = map_uv(*profile_pts_xz[i])
            u_rj = map_uv(*profile_pts_xz[j])
            u_mi = map_uv(profile_pts_xz[i][0] * mid_scale, profile_pts_xz[i][1] * mid_scale)
            u_mj = map_uv(profile_pts_xz[j][0] * mid_scale, profile_pts_xz[j][1] * mid_scale)
            if facing_dir < 0.0:
                faces.append((r_rim[i], r_rim[j], r_mid[j]))
                face_uvs.append([u_ri, u_rj, u_mj])
                faces.append((r_rim[i], r_mid[j], r_mid[i]))
                face_uvs.append([u_ri, u_mj, u_mi])
                faces.append((idx_fc, r_mid[i], r_mid[j]))
                face_uvs.append([uv_fc, u_mi, u_mj])
            else:
                faces.append((r_rim[i], r_mid[j], r_rim[j]))
                face_uvs.append([u_ri, u_mj, u_rj])
                faces.append((r_rim[i], r_mid[i], r_mid[j]))
                face_uvs.append([u_ri, u_mi, u_mj])
                faces.append((idx_fc, r_mid[j], r_mid[i]))
                face_uvs.append([uv_fc, u_mj, u_mi])

        # Side rim strip (hidden inside bezel -> metallic packer)
        uv_side = self.metal_packer.alloc(min(0.09, 0.003 * n), 0.0055)
        rf, ru = self._quad_strip_faces_and_uvs(
            r_back, r_rim, uv_side, reverse_winding=(facing_dir > 0.0)
        )
        faces.extend(rf)
        face_uvs.extend(ru)

        # Hidden back cap (planar fan packed cleanly into metallic zone)
        back_box = self.metal_packer.alloc(0.024, 0.012)
        bc_uv = (0.5 * (back_box[0] + back_box[2]), 0.5 * (back_box[1] + back_box[3]))
        for i in range(n):
            j = (i + 1) % n
            uv_i = self._map_2d_to_rect(profile_pts_xz[i], src_bounds, back_box, inset=0.05)
            uv_j = self._map_2d_to_rect(profile_pts_xz[j], src_bounds, back_box, inset=0.05)
            if facing_dir < 0.0:
                faces.append((idx_bc, r_back[j], r_back[i]))
                face_uvs.append([bc_uv, uv_j, uv_i])
            else:
                faces.append((idx_bc, r_back[i], r_back[j]))
                face_uvs.append([bc_uv, uv_i, uv_j])

        self._add_shell(name, assembly, verts, faces, face_uvs)

    def add_lead_bar(
        self,
        name: str,
        assembly: str,
        p0: Vector,
        p1: Vector,
        normal: Vector,
        w_base: float,
        w_top: float,
        h_back: float,
        h_front: float,
        uv_override_box: tuple[float, float, float, float] | None = None,
    ):
        """
        Clean strictly-convex 8-vertex trapezoidal lead mullion / spoke / ridge bar (12 tris).
        Zero self-intersections possible.
        """
        axis = (p1 - p0)
        if axis.length < 1e-6:
            return
        t_ax = axis.normalized()
        n_ax = (normal - t_ax * normal.dot(t_ax)).normalized()
        s_ax = t_ax.cross(n_ax).normalized()

        # Base quad (at -h_back along n_ax, width w_base) & Top quad (at +h_front, width w_top)
        hb0 = w_base * 0.5
        ht0 = w_top * 0.5
        verts = [
            p0 - s_ax * hb0 - n_ax * h_back,   # 0
            p0 + s_ax * hb0 - n_ax * h_back,   # 1
            p1 + s_ax * hb0 - n_ax * h_back,   # 2
            p1 - s_ax * hb0 - n_ax * h_back,   # 3
            p0 - s_ax * ht0 + n_ax * h_front,  # 4
            p0 + s_ax * ht0 + n_ax * h_front,  # 5
            p1 + s_ax * ht0 + n_ax * h_front,  # 6
            p1 - s_ax * ht0 + n_ax * h_front,  # 7
        ]

        quads = [
            (0, 3, 2, 1),  # bottom
            (4, 5, 6, 7),  # top
            (0, 1, 5, 4),  # cap p0
            (2, 3, 7, 6),  # cap p1
            (1, 2, 6, 5),  # side +s
            (3, 0, 4, 7),  # side -s
        ]

        box = uv_override_box if uv_override_box is not None else self.metal_packer.alloc(0.036, 0.0065)
        u0, v0, u1, v1 = box
        # Subdivide box horizontally into 6 disjoint sub-quads so 0 UV overlap!
        faces = []
        face_uvs = []
        for qi, (a, b, c, d) in enumerate(quads):
            qu0 = u0 + (qi / 6.0) * (u1 - u0) + 0.0002
            qu1 = u0 + ((qi + 1) / 6.0) * (u1 - u0) - 0.0002
            faces.append((a, b, c))
            face_uvs.append([(qu0, v0), (qu1, v0), (qu1, v1)])
            faces.append((a, c, d))
            face_uvs.append([(qu0, v0), (qu1, v1), (qu0, v1)])

        self._add_shell(name, assembly, verts, faces, face_uvs)

    def add_beveled_gem_boss(
        self,
        name: str,
        assembly: str,
        center: Vector,
        pts_xz: list[tuple[float, float]],
        y_back: float,
        y_base: float,
        y_top: float,
        top_scale: float,
        uv_box: tuple[float, float, float, float],
        facing_dir: float = -1.0,
    ):
        """
        Clean strictly-convex beveled jewel/pupil boss (used for front slit pupil & back rosette boss).
        """
        n = len(pts_xz)
        verts: list[Vector] = []
        r_back = []
        r_base = []
        r_top = []
        for dx, dz in pts_xz:
            r_back.append(len(verts))
            verts.append(Vector((center.x + dx, y_back, center.z + dz)))
        for dx, dz in pts_xz:
            r_base.append(len(verts))
            verts.append(Vector((center.x + dx, y_base, center.z + dz)))
        for dx, dz in pts_xz:
            r_top.append(len(verts))
            verts.append(Vector((center.x + dx * top_scale, y_top, center.z + dz * top_scale)))

        idx_bc = len(verts)
        verts.append(Vector((center.x, y_back, center.z)))
        idx_fc = len(verts)
        verts.append(Vector((center.x, y_top + facing_dir * 0.003, center.z)))

        # Split uv_box into 4 strictly disjoint horizontal slices for back, side1, bevel, front!
        u0, v0, u1, v1 = uv_box
        xs = [p[0] for p in pts_xz]
        zs = [p[1] for p in pts_xz]
        sb = (min(xs), min(zs), max(xs), max(zs))

        b_front = (u0 + 0.003, v0 + 0.42 * (v1 - v0), u1 - 0.003, v1 - 0.003)
        b_bevel = (u0 + 0.003, v0 + 0.28 * (v1 - v0), u1 - 0.003, v0 + 0.39 * (v1 - v0))
        b_side  = (u0 + 0.003, v0 + 0.14 * (v1 - v0), u1 - 0.003, v0 + 0.25 * (v1 - v0))
        b_back  = (u0 + 0.003, v0 + 0.003,           u1 - 0.003, v0 + 0.11 * (v1 - v0))

        faces = []
        face_uvs = []
        # Front cap
        fc_uv = self._map_2d_to_rect((0.0, 0.0), sb, b_front)
        for i in range(n):
            j = (i + 1) % n
            ui = self._map_2d_to_rect((pts_xz[i][0] * top_scale, pts_xz[i][1] * top_scale), sb, b_front)
            uj = self._map_2d_to_rect((pts_xz[j][0] * top_scale, pts_xz[j][1] * top_scale), sb, b_front)
            if facing_dir < 0.0:
                faces.append((idx_fc, r_top[i], r_top[j]))
                face_uvs.append([fc_uv, ui, uj])
            else:
                faces.append((idx_fc, r_top[j], r_top[i]))
                face_uvs.append([fc_uv, uj, ui])

        # Bevel & side
        rf1, ru1 = self._quad_strip_faces_and_uvs(r_base, r_top, b_bevel, reverse_winding=(facing_dir > 0.0))
        rf2, ru2 = self._quad_strip_faces_and_uvs(r_back, r_base, b_side, reverse_winding=(facing_dir > 0.0))
        faces.extend(rf1); face_uvs.extend(ru1)
        faces.extend(rf2); face_uvs.extend(ru2)

        # Back cap
        bc_uv = self._map_2d_to_rect((0.0, 0.0), sb, b_back)
        for i in range(n):
            j = (i + 1) % n
            ui = self._map_2d_to_rect(pts_xz[i], sb, b_back)
            uj = self._map_2d_to_rect(pts_xz[j], sb, b_back)
            if facing_dir < 0.0:
                faces.append((idx_bc, r_back[j], r_back[i]))
                face_uvs.append([bc_uv, uj, ui])
            else:
                faces.append((idx_bc, r_back[i], r_back[j]))
                face_uvs.append([bc_uv, ui, uj])

        self._add_shell(name, assembly, verts, faces, face_uvs)


# ---------------------------------------------------------------------------
# Parametric Profile Generators
# ---------------------------------------------------------------------------
def make_circle_xz(radius: float, n_seg: int) -> list[tuple[float, float]]:
    pts = []
    for i in range(n_seg):
        a = (2.0 * math.pi * i) / n_seg
        pts.append((radius * math.cos(a), radius * math.sin(a)))
    return pts


def make_almond_xz(rx: float, rz: float, n_seg: int = 24) -> list[tuple[float, float]]:
    """
    Crisp pointed gothic almond (vesica) contour with sharp corners at (+rx, 0) & (-rx, 0).
    Strictly convex and symmetric!
    """
    assert n_seg % 2 == 0
    half = n_seg // 2
    pts = []
    # Top arch from +rx to -rx (CCW)
    for i in range(half):
        t = i / half  # 0 .. <1
        s = math.cos(math.pi * t)  # +1 -> -1
        x = rx * s
        z = rz * (1.0 - s * s) ** 0.86
        pts.append((x, z))
    # Bottom arch from -rx to +rx (CCW)
    for i in range(half):
        t = i / half
        s = -math.cos(math.pi * t)  # -1 -> +1
        x = rx * s
        z = -rz * (1.0 - s * s) ** 0.86
        pts.append((x, z))
    return pts


def make_shard_polygon(shape: str, w: float, h: float) -> list[tuple[float, float]]:
    """Strictly convex CCW 2D polygon centered near (0, 0)."""
    hw = w * 0.5
    hh = h * 0.5
    if shape == "diamond":
        return [(0.0, -hh), (hw, 0.0), (0.0, +hh), (-hw, 0.0)]
    elif shape == "kite":
        return [(0.0, -hh), (hw, +hh * 0.22), (0.0, +hh), (-hw, +hh * 0.16)]
    elif shape == "dagger":
        # Inverted teardrop/dagger: sharpest point at bottom (-hh)!
        return [(0.0, -hh), (hw, +hh * 0.42), (0.0, +hh), (-hw, +hh * 0.42)]
    elif shape == "tri_l":
        return [(+hw * 0.35, -hh), (+hw, +hh * 0.72), (-hw, +hh * 0.55)]
    elif shape == "tri_r":
        return [(-hw * 0.40, -hh), (+hw, +hh * 0.78), (-hw * 0.85, +hh * 0.30)]
    raise ValueError(f"Unknown shard shape: {shape}")


# ---------------------------------------------------------------------------
# Body Profile & Wing Frame Helpers
# ---------------------------------------------------------------------------
# Strictly star-shaped symmetric 16-gon gothic cathedral silhouette around (0.0, 0.60)
BODY_PROFILE_XZ = [
    ( 0.000, 1.000),  # 0: Gothic crown apex
    (-0.074, 0.928),  # 1: Upper arch left (generous gothic crown spandrel!)
    (-0.128, 0.842),  # 2: Upper-mid arch left
    (-0.154, 0.736),  # 3: Upper cheek left
    (-0.152, 0.634),  # 4: Lower cheek left (frames rose medallion centered at 68.3%)
    (-0.116, 0.544),  # 5: Shoulder taper step left
    (-0.098, 0.422),  # 6: Mid torso left
    (-0.082, 0.296),  # 7: Lower torso corner left
    ( 0.000, 0.202),  # 8: Sharp gothic bottom tip
    ( 0.082, 0.296),  # 9: Lower torso corner right
    ( 0.098, 0.422),  # 10: Mid torso right
    ( 0.116, 0.544),  # 11: Shoulder taper step right
    ( 0.152, 0.634),  # 12: Lower cheek right
    ( 0.154, 0.736),  # 13: Upper cheek right
    ( 0.128, 0.842),  # 14: Upper-mid arch right
    ( 0.074, 0.928),  # 15: Upper arch right
]
BODY_CENTER_XZ = (0.0, 0.595)
BODY_BOUNDS_XZ = (-0.154, 0.202, 0.154, 1.000)


def build_wing_panel_on_side(
    builder: VitreelMeshBuilder,
    name: str,
    side: int,  # +1 for Right (+X), -1 for Left (-X)
    pts_3d_right: list[Vector],
    half_thick: float,
    rim_frac: float,
    recess_depth: float,
    front_uv_rect: tuple[float, float, float, float],
    back_uv_rect: tuple[float, float, float, float],
):
    """
    Fits an exact best-fit plane to pts_3d_right (projected cleanly onto that plane
    so vertices are 100% coplanar), mirrors cleanly in X when side == -1, and builds
    a strictly convex beveled stained-glass wing panel!
    """
    if side == -1:
        pts_3d = [Vector((-p.x, p.y, p.z)) for p in pts_3d_right]
    else:
        pts_3d = [p.copy() for p in pts_3d_right]

    origin = sum(pts_3d, Vector((0, 0, 0))) / len(pts_3d)
    pts_np = np.array([[p.x - origin.x, p.y - origin.y, p.z - origin.z] for p in pts_3d])
    _, _, vh = np.linalg.svd(pts_np, full_matrices=False)
    n_ax = Vector(vh[2].tolist()).normalized()
    if n_ax.y > 0.0:
        n_ax = -n_ax
    v_ax = (Vector((0.0, 0.0, 1.0)) - n_ax * n_ax.z).normalized()
    u_ax = v_ax.cross(n_ax).normalized()

    pts_2d = [((p - origin).dot(u_ax), (p - origin).dot(v_ax)) for p in pts_3d]
    pts_2d.sort(key=lambda q: math.atan2(q[1], q[0]))

    builder.add_beveled_panel(
        name=name,
        assembly="main_body",
        origin=origin,
        u_axis=u_ax,
        v_axis=v_ax,
        pts_2d=pts_2d,
        center_2d=(0.0, 0.0),
        half_thick=half_thick,
        rim_frac=rim_frac,
        recess_depth=recess_depth,
        front_uv_rect=front_uv_rect,
        back_uv_rect=back_uv_rect,
        glass_dome=0.0025,
        belt_flare=1.015,
        flip_back_u=True,
    )
    return origin, u_ax, v_ax, n_ax, pts_2d


# ---------------------------------------------------------------------------
# Full Vitreel Character Mesh Assembly
# ---------------------------------------------------------------------------
def build_vitreel_mesh():
    builder = VitreelMeshBuilder()

    # 1. Main Pointed Gothic Crown & Tapered Window Body (sets Z_max!)
    builder.add_beveled_panel(
        name="body_core",
        assembly="main_body",
        origin=Vector((0.0, 0.0, 0.0)),
        u_axis=Vector((1.0, 0.0, 0.0)),
        v_axis=Vector((0.0, 0.0, 1.0)),
        pts_2d=BODY_PROFILE_XZ,
        center_2d=BODY_CENTER_XZ,
        half_thick=0.056,       # Total body frame thickness = 0.112 m!
        rim_frac=0.110,         # Bold dark plum-bronze outer gothic frame
        recess_depth=0.013,     # Crisp 13 mm recessed stained glass
        front_uv_rect=UV_BOXES["body_front"],
        back_uv_rect=UV_BOXES["body_back"],
        side_uv_rect=UV_BOXES["body_sides"],
        glass_dome=0.0,
        belt_flare=1.022,
        src_bounds=BODY_BOUNDS_XZ,
        flip_back_u=True,
    )

    # 2. 7 PLANNED FLOATING STAINED-GLASS CRYSTAL SHARDS (shard_7 sets Z_min!)
    for spec in SHARD_SPECS:
        sid, _label, _cmode, shape, c_xyz, w, h, thick, roll_deg, yaw_deg = spec
        pts_2d = make_shard_polygon(shape, w, h)
        rot_m = (
            Matrix.Rotation(math.radians(yaw_deg), 3, "Z")
            @ Matrix.Rotation(math.radians(roll_deg), 3, "Y")
        )
        u_ax = (rot_m @ Vector((1.0, 0.0, 0.0))).normalized()
        v_ax = (rot_m @ Vector((0.0, 0.0, 1.0))).normalized()
        builder.add_beveled_panel(
            name=sid,
            assembly=sid,
            origin=Vector(c_xyz),
            u_axis=u_ax,
            v_axis=v_ax,
            pts_2d=pts_2d,
            center_2d=(0.0, 0.0),
            half_thick=thick * 0.5,
            rim_frac=0.22,
            recess_depth=0.0032,
            front_uv_rect=UV_BOXES[f"{sid}_f"],
            back_uv_rect=UV_BOXES[f"{sid}_b"],
            glass_dome=0.0036,
            belt_flare=1.03,
            flip_back_u=True,
        )

    # Solve exact pre-normalization iris/pupil Z so post-normalization iris & pupil center == 0.68300!
    z_all_bounds = [v.z for sh in builder.shells for v in sh["verts"]]
    z_min_ref = min(z_all_bounds)
    z_max_ref = max(z_all_bounds)
    exact_iris_z = z_min_ref + 0.6830 * (z_max_ref - z_min_ref)
    rose_cz = exact_iris_z
    eye_cz = exact_iris_z

    # 3. Physical 3D Raised Lead Mullion Ribs on Front & Back Crown + Torso + Sides
    builder.add_lead_bar(
        "lead_crown_spine_f", "main_body",
        Vector((0.0, -0.044, rose_cz + 0.136)), Vector((0.0, -0.044, 0.985)),
        Vector((0.0, -1.0, 0.0)), w_base=0.011, w_top=0.0055, h_back=0.010, h_front=0.009,
    )
    builder.add_lead_bar(
        "lead_crown_spine_b", "main_body",
        Vector((0.0, +0.044, rose_cz + 0.136)), Vector((0.0, +0.044, 0.985)),
        Vector((0.0, +1.0, 0.0)), w_base=0.011, w_top=0.0055, h_back=0.010, h_front=0.009,
    )
    builder.add_lead_bar(
        "lead_torso_spine_f", "main_body",
        Vector((0.0, -0.044, 0.212)), Vector((0.0, -0.044, rose_cz - 0.132)),
        Vector((0.0, -1.0, 0.0)), w_base=0.011, w_top=0.0055, h_back=0.010, h_front=0.009,
    )
    builder.add_lead_bar(
        "lead_torso_spine_b", "main_body",
        Vector((0.0, +0.044, 0.212)), Vector((0.0, +0.044, rose_cz - 0.132)),
        Vector((0.0, +1.0, 0.0)), w_base=0.011, w_top=0.0055, h_back=0.010, h_front=0.009,
    )
    # Front torso diagonal gothic lead ribs (EXACTLY aligned with painted amber kite & diamond edges!)
    for sgn, tag in ((-1, "L"), (+1, "R")):
        builder.add_lead_bar(
            f"lead_torso_diag_upper_{tag}", "main_body",
            Vector((0.0, -0.044, 0.456)), Vector((sgn * 0.054, -0.044, 0.546)),
            Vector((0.0, -1.0, 0.0)), w_base=0.0085, w_top=0.0042, h_back=0.008, h_front=0.0065,
        )
        builder.add_lead_bar(
            f"lead_torso_diag_mid_{tag}", "main_body",
            Vector((0.0, -0.044, 0.424)), Vector((sgn * 0.045, -0.044, 0.360)),
            Vector((0.0, -1.0, 0.0)), w_base=0.0085, w_top=0.0042, h_back=0.008, h_front=0.0065,
        )
        builder.add_lead_bar(
            f"lead_torso_diag_low_{tag}", "main_body",
            Vector((0.0, -0.044, 0.296)), Vector((sgn * 0.045, -0.044, 0.360)),
            Vector((0.0, -1.0, 0.0)), w_base=0.0085, w_top=0.0042, h_back=0.008, h_front=0.0065,
        )
        builder.add_lead_bar(
            f"lead_side_div_{tag}", "main_body",
            Vector((sgn * 0.155, -0.046, 0.736)), Vector((sgn * 0.155, +0.046, 0.736)),
            Vector((sgn * 1.0, 0.0, 0.0)), w_base=0.011, w_top=0.006, h_back=0.014, h_front=0.006,
        )

    # 4. HERO FRONT 3D STAINED-GLASS ROSE EYE MEDALLION (centered at EXACT 68.30% height!)
    rose_center_f = Vector((ROSE_CX, 0.0, rose_cz))
    rose_profile_32 = make_circle_xz(ROSE_R_OUT, 32)
    rose_cs_front = [
        (0.880, -0.036),  # inner back (embedded deep in body_core!)
        (1.015, -0.036),  # outer back
        (1.015, -0.070),  # outer front shoulder
        (0.975, -0.080),  # outer front bevel lip
        (0.905, -0.080),  # inner front bevel lip
        (0.880, -0.068),  # inner front shoulder
    ]
    builder.add_beveled_ring(
        "rose_frame_front", "main_body", rose_center_f, rose_profile_32, rose_cs_front
    )

    rose_disc_profile_32 = make_circle_xz(ROSE_R_IN + 0.007, 32)
    builder.add_domed_disc(
        "rose_disc_front", "main_body", rose_center_f, rose_disc_profile_32,
        y_back=-0.034, y_rim=-0.065, y_mid=-0.070, y_apex=-0.073,
        front_uv_rect=UV_BOXES["rose_front"], mid_scale=0.60, facing_dir=-1.0,
    )

    # 12 physical 3D raised radial lead spoke ribs separating the 12 teardrop petals!
    for k in range(12):
        ang = math.radians(k * 30.0 + 15.0)
        ca, sa = math.cos(ang), math.sin(ang)
        r_eye_est = 1.0 / math.sqrt((ca / (EYE_RX * 0.90)) ** 2 + (sa / (EYE_RZ * 0.90)) ** 2)
        r_in_spoke = max(0.042, min(r_eye_est * 0.96, 0.080))
        r_out_spoke = ROSE_R_IN + 0.006
        p0 = Vector((ROSE_CX + ca * r_in_spoke, -0.070, rose_cz + sa * r_in_spoke))
        p1 = Vector((ROSE_CX + ca * r_out_spoke, -0.066, rose_cz + sa * r_out_spoke))
        builder.add_lead_bar(
            f"rose_spoke_{k:02d}", "main_body", p0, p1,
            Vector((0.0, -1.0, 0.0)), w_base=0.0072, w_top=0.0036, h_back=0.010, h_front=0.0062,
        )

    # 3D Raised Almond-Shaped Eye Bezel Frame (24 segments, centered at exact_iris_z!)
    eye_center_f = Vector((EYE_CX, 0.0, eye_cz))
    almond_24 = make_almond_xz(EYE_RX, EYE_RZ, 24)
    eye_cs_front = [
        (0.835, -0.056),
        (1.020, -0.056),
        (1.020, -0.085),
        (0.965, -0.095),
        (0.875, -0.095),
        (0.835, -0.084),
    ]
    builder.add_beveled_ring(
        "eye_bezel_front", "main_body", eye_center_f, almond_24, eye_cs_front
    )

    # 3D Domed Golden-Amber Almond Eyeball + Ruby Upper Lid (centered at exact_iris_z!)
    almond_ball_24 = make_almond_xz(EYE_RX * 0.905, EYE_RZ * 0.905, 24)
    builder.add_domed_disc(
        "eye_ball_front", "main_body", eye_center_f, almond_ball_24,
        y_back=-0.058, y_rim=-0.082, y_mid=-0.089, y_apex=-0.093,
        front_uv_rect=UV_BOXES["eye_ball"], mid_scale=0.58, facing_dir=-1.0,
    )

    # 3D Raised Curved Lead Eyelid Brow Separator Bar (arches cleanly above symmetric pupil top tip!)
    lid_pts = []
    for i in range(5):
        s = -0.84 + (i / 4.0) * 1.68
        lx = EYE_CX + EYE_RX * 0.88 * s
        lz = eye_cz + EYE_RZ * (0.20 + 0.30 * (1.0 - s * s))
        ly = -0.088 - 0.004 * (1.0 - s * s)
        lid_pts.append(Vector((lx, ly, lz)))
    for i in range(4):
        builder.add_lead_bar(
            f"eye_lid_bar_{i}", "main_body", lid_pts[i], lid_pts[i + 1],
            Vector((0.0, -1.0, 0.0)), w_base=0.0066, w_top=0.0033, h_back=0.010, h_front=0.0055,
        )

    # Bold 3D Beveled Vertical Diamond Slit Pupil — strictly symmetric around exact_iris_z!
    pupil_pts = [
        ( 0.000, -0.0285),  # sharp bottom tip
        (+0.014,  0.0000),  # right waist
        ( 0.000, +0.0285),  # sharp top tip (kisses right under curved ruby upper lid bar!)
        (-0.014,  0.0000),  # left waist
    ]
    builder.add_beveled_gem_boss(
        "eye_pupil_front", "main_body", Vector((EYE_CX, 0.0, eye_cz)),
        pupil_pts, y_back=-0.072, y_base=-0.091, y_top=-0.096,
        top_scale=0.56, uv_box=UV_BOXES["eye_pupil"], facing_dir=-1.0,
    )

    # 5. BACK CATHEDRAL ROSE WINDOW MEDALLION (360° Showcase Quality, aligned with front rose!)
    rose_profile_24 = make_circle_xz(ROSE_R_OUT, 24)
    rose_cs_back = [
        (0.880, +0.066),
        (0.905, +0.076),
        (0.975, +0.076),
        (1.015, +0.066),
        (1.015, +0.036),
        (0.880, +0.036),
    ]
    builder.add_beveled_ring(
        "rose_frame_back", "main_body", rose_center_f, rose_profile_24, rose_cs_back
    )
    rose_disc_back_24 = make_circle_xz(ROSE_R_IN + 0.007, 24)
    builder.add_domed_disc(
        "rose_disc_back", "main_body", rose_center_f, rose_disc_back_24,
        y_back=+0.034, y_rim=+0.063, y_mid=+0.068, y_apex=+0.071,
        front_uv_rect=UV_BOXES["rose_back"], mid_scale=0.60, facing_dir=+1.0, flip_u=True,
    )
    back_jewel_pts = make_circle_xz(0.036, 8)
    builder.add_beveled_gem_boss(
        "rose_jewel_back", "main_body", Vector((ROSE_CX, 0.0, rose_cz)),
        back_jewel_pts, y_back=+0.056, y_base=+0.070, y_top=+0.077,
        top_scale=0.58, uv_box=UV_BOXES["back_jewel"], facing_dir=+1.0,
    )

    # 6. PAIR OF SLEEK FOLDED CATHEDRAL BUTTRESS JEWEL WINGS (Symmetric L/R!)
    wing_buttress_R_pts = [
        Vector((0.082, +0.010, 0.580)),  # deep inside body_core upper shoulder
        Vector((0.162, -0.022, 0.658)),  # wing dramatic raised shoulder peak
        Vector((0.172, +0.002, 0.425)),  # lower inner crease
        Vector((0.078, +0.012, 0.405)),  # deep inside body_core mid waist
    ]
    wing_fore_R_pts = [
        Vector((0.156, -0.022, 0.660)),  # overlaps shoulder peak!
        Vector((0.232, +0.044, 0.535)),  # upper outer bend
        Vector((0.224, +0.056, 0.398)),  # mid crease
        Vector((0.162, +0.024, 0.292)),  # sharp secondary inner gothic fang tip
        Vector((0.148, -0.008, 0.448)),  # inner fold edge (overlaps buttress!)
    ]
    wing_aft_R_pts = [
        Vector((0.198, +0.016, 0.585)),  # overlaps fore blade upper ridge!
        Vector((0.268, +0.092, 0.480)),  # outer upper elbow
        Vector((0.282, +0.130, 0.372)),  # sleek outer jewel knee (total X span ~0.578 m!)
        Vector((0.246, +0.150, 0.160)),  # dramatic razor-sharp lower dagger wingtip!
        Vector((0.184, +0.044, 0.345)),  # inner lower anchor (overlaps fore blade!)
    ]

    for side, stag in ((-1, "L"), (+1, "R")):
        build_wing_panel_on_side(
            builder, f"wing_buttress_{stag}", side, wing_buttress_R_pts,
            half_thick=0.018, rim_frac=0.145, recess_depth=0.0055,
            front_uv_rect=UV_BOXES[f"wing_buttress_{stag}_f"],
            back_uv_rect=UV_BOXES[f"wing_buttress_{stag}_b"],
        )
        build_wing_panel_on_side(
            builder, f"wing_fore_{stag}", side, wing_fore_R_pts,
            half_thick=0.017, rim_frac=0.140, recess_depth=0.0055,
            front_uv_rect=UV_BOXES[f"wing_fore_{stag}_f"],
            back_uv_rect=UV_BOXES[f"wing_fore_{stag}_b"],
        )
        build_wing_panel_on_side(
            builder, f"wing_aft_{stag}", side, wing_aft_R_pts,
            half_thick=0.016, rim_frac=0.145, recess_depth=0.0050,
            front_uv_rect=UV_BOXES[f"wing_aft_{stag}_f"],
            back_uv_rect=UV_BOXES[f"wing_aft_{stag}_b"],
        )
        p_peak = Vector((side * 0.160, -0.024, 0.660))
        p_mid  = Vector((side * 0.230, +0.044, 0.532))
        p_tip  = Vector((side * 0.246, +0.146, 0.168))
        n_ridge = Vector((side * 0.45, -0.82, 0.35)).normalized()
        builder.add_lead_bar(
            f"wing_ridge_top_{stag}", "main_body", p_peak, p_mid, n_ridge,
            w_base=0.015, w_top=0.0065, h_back=0.014, h_front=0.0095,
        )
        builder.add_lead_bar(
            f"wing_ridge_outer_{stag}", "main_body", p_mid, p_tip,
            Vector((side * 0.72, -0.62, 0.30)).normalized(),
            w_base=0.014, w_top=0.0058, h_back=0.014, h_front=0.0085,
        )

    # Assemble into Blender BMesh & normalize strictly:
    # Z_min = 0.00000, max_extent = 1.00000 (Z = 1.0), centered in X and Y, origin (0,0,0)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    shell_metadata = []
    for sh in builder.shells:
        v_map = [bm.verts.new(v) for v in sh["verts"]]
        for tri, tri_uvs in zip(sh["faces"], sh["face_uvs"]):
            f = bm.faces.new((v_map[tri[0]], v_map[tri[1]], v_map[tri[2]]))
            for loop, uv in zip(f.loops, tri_uvs):
                loop[uv_layer].uv = uv
        shell_metadata.append({
            "name": sh["name"],
            "assembly": sh["assembly"],
            "tris": len(sh["faces"]),
        })

    bm.verts.ensure_lookup_table()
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

    # Crisp cathedral metallic & stained-glass facet sharp-edge split (> 46 deg)!
    sharp_rad = math.radians(46.0)
    sharp_edges = [
        e for e in bm.edges
        if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > sharp_rad
    ]
    if sharp_edges:
        bmesh.ops.split_edges(bm, edges=sharp_edges)
    bm.normal_update()

    me = bpy.data.meshes.new(MODEL_ID)
    bm.to_mesh(me)
    bm.free()

    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()

    # Engine preflight gate: root glTF mesh node MUST be named exactly "vitreel"!
    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)

    # Mandatory glTF node extras (including expected_assemblies!)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, shell_metadata


# ---------------------------------------------------------------------------
# Procedural Stained-Glass + Plum-Bronze Leading PBR Texture Painting (4x1K)
# ---------------------------------------------------------------------------
def _uv_grid(box: tuple[float, float, float, float], size: int = TEX_SIZE):
    """Returns pixel slice (x0, x1, y0, y1) and normalized local (lx, ly) grids in [0, 1]."""
    u0, v0, u1, v1 = box
    px0 = max(0, int(math.floor(u0 * size)) - 2)
    px1 = min(size, int(math.ceil(u1 * size)) + 2)
    py0 = max(0, int(math.floor((1.0 - v1) * size)) - 2)
    py1 = min(size, int(math.ceil((1.0 - v0) * size)) + 2)
    xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / size
    ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / size
    uu, vv = np.meshgrid(xs, ys)
    lx = (uu - u0) / max(u1 - u0, 1e-9)
    ly = (vv - v0) / max(v1 - v0, 1e-9)
    return px0, px1, py0, py1, lx, ly


def _voronoi_glass_facets(lx: np.ndarray, ly: np.ndarray, seed: int, n_cells: int = 28):
    """
    Fast vectorized Voronoi crystal facets for hammered/faceted cathedral glass!
    Returns (cell_val in [-1, 1], edge_dist in [0, 1], facet_gx, facet_gy).
    """
    rng = np.random.default_rng(seed)
    pts = rng.uniform(-0.15, 1.15, size=(n_cells, 2)).astype(np.float32)
    vals = rng.uniform(-1.0, 1.0, size=(n_cells,)).astype(np.float32)
    tilts = rng.uniform(-1.0, 1.0, size=(n_cells, 2)).astype(np.float32)

    H, W = lx.shape
    d1 = np.full((H, W), 1e9, dtype=np.float32)
    d2 = np.full((H, W), 1e9, dtype=np.float32)
    best_i = np.zeros((H, W), dtype=np.int32)

    for k in range(n_cells):
        dx = lx - pts[k, 0]
        dy = ly - pts[k, 1]
        d = dx * dx + dy * dy
        m1 = d < d1
        d2 = np.where(m1, d1, np.minimum(d2, d))
        d1 = np.where(m1, d, d1)
        best_i = np.where(m1, k, best_i)

    edge_d = np.sqrt(np.maximum(d2, 0.0)) - np.sqrt(np.maximum(d1, 0.0))
    cell_v = vals[best_i]
    gx = tilts[best_i, 0]
    gy = tilts[best_i, 1]
    return cell_v, np.clip(edge_d * 10.0, 0.0, 1.0), gx, gy


# Deeply saturated cathedral stained-glass palette (tuned for Khronos PBR Neutral
# so vivid jewel ruby, cobalt, and honey-amber NEVER wash out to pastel!)
GLASS_PALETTES = {
    "amber": {
        "core": np.array([1.00, 0.84, 0.015], dtype=np.float32),
        "edge": np.array([0.62, 0.24, 0.004], dtype=np.float32),
        "emi_core": np.array([0.98, 0.72, 0.010], dtype=np.float32),
        "emi_edge": np.array([0.40, 0.12, 0.002], dtype=np.float32),
    },
    "eye_gold": {
        "core": np.array([1.00, 0.88, 0.020], dtype=np.float32),
        "edge": np.array([0.74, 0.34, 0.005], dtype=np.float32),
        "emi_core": np.array([1.00, 0.78, 0.012], dtype=np.float32),
        "emi_edge": np.array([0.52, 0.18, 0.002], dtype=np.float32),
    },
    "ruby": {
        "core": np.array([0.94, 0.05, 0.025], dtype=np.float32),
        "edge": np.array([0.28, 0.006, 0.014], dtype=np.float32),
        "emi_core": np.array([0.86, 0.025, 0.010], dtype=np.float32),
        "emi_edge": np.array([0.16, 0.003, 0.005], dtype=np.float32),
    },
    "cobalt": {
        "core": np.array([0.04, 0.24, 0.98], dtype=np.float32),
        "edge": np.array([0.006, 0.032, 0.34], dtype=np.float32),
        "emi_core": np.array([0.025, 0.19, 0.94], dtype=np.float32),
        "emi_edge": np.array([0.003, 0.015, 0.20], dtype=np.float32),
    },
}

LEAD_ALBEDO = np.array([0.19, 0.115, 0.185], dtype=np.float32)     # Dark plum-bronze
LEAD_HIGHLIGHT = np.array([0.32, 0.21, 0.31], dtype=np.float32)    # Subtle bevel ridge tint
OBSIDIAN_ALBEDO = np.array([0.022, 0.016, 0.026], dtype=np.float32)


def _apply_glass_shading(
    albedo: np.ndarray,
    orm: np.ndarray,
    emissive: np.ndarray,
    height: np.ndarray,
    px0: int, px1: int, py0: int, py1: int,
    lx: np.ndarray, ly: np.ndarray,
    pane_color: np.ndarray,   # (H, W) int: 0=lead, 1=amber, 2=ruby, 3=cobalt, 4=eye_gold
    lead_mask: np.ndarray,    # (H, W) float in [0, 1] (1 = solid raised lead came)
    glow_center: np.ndarray,  # (H, W) float in [0, 1] (1 = luminous pane core, 0 = near lead)
    seed: int,
    n_cells: int = 34,
):
    H, W = lx.shape
    cell_v, edge_d, _gx, _gy = _voronoi_glass_facets(lx, ly, seed=seed, n_cells=n_cells)

    # Pronounced faceted jewel-cut stained-glass variation (matches hammered crystal facets in vitreel.jpg!)
    facet_mod = 0.62 + 0.50 * (0.5 + 0.5 * cell_v) * (0.65 + 0.35 * edge_d)
    core_t = np.clip(glow_center * facet_mod, 0.0, 1.0)[..., None]

    alb = np.zeros((H, W, 3), dtype=np.float32)
    emi = np.zeros((H, W, 3), dtype=np.float32)

    code_map = {1: "amber", 2: "ruby", 3: "cobalt", 4: "eye_gold"}
    for code, pname in code_map.items():
        m = (pane_color == code)
        if not np.any(m):
            continue
        pal = GLASS_PALETTES[pname]
        c_alb = pal["edge"] * (1.0 - core_t) + pal["core"] * core_t
        c_emi = pal["emi_edge"] * (1.0 - core_t) + pal["emi_core"] * core_t
        # Crisp crystalline facet edge highlights (hue-preserving, never milky!)
        facet_rim = np.clip((1.0 - edge_d) * 0.22, 0.0, 0.22)[..., None]
        sparkle = np.clip((cell_v - 0.30) * 0.22, 0.0, 0.18)[..., None]
        c_alb = np.clip(c_alb * (0.90 + 0.25 * edge_d[..., None]) + (sparkle + facet_rim * 0.35) * pal["core"], 0.0, 1.0)
        c_emi = np.clip(c_emi * (0.88 + 0.22 * edge_d[..., None]) + sparkle * 0.65 * pal["emi_core"], 0.0, 1.0)
        alb[m] = c_alb[m]
        emi[m] = c_emi[m]

    # Lead cames: crisp dark plum-bronze metallic ridges, 0 emissive!
    lm = np.clip(lead_mask, 0.0, 1.0)
    lead_col = LEAD_ALBEDO * (1.0 - 0.35 * lm[..., None]) + LEAD_HIGHLIGHT * (0.35 * lm[..., None])
    lm3 = lm[..., None]

    final_alb = alb * (1.0 - lm3) + lead_col * lm3
    final_emi = emi * (1.0 - lm3)  # Lead cames have strictly 0.0 emissive!

    # ORM: R=AO, G=Roughness, B=Metallic
    ao = np.clip(0.68 + 0.32 * glow_center - 0.26 * (lm * (1.0 - lm) * 4.0), 0.40, 1.0)
    rough = (0.20 + 0.08 * (1.0 - edge_d)) * (1.0 - lm) + 0.46 * lm
    metal = 0.04 * (1.0 - lm) + 0.74 * lm

    # Height field for normal map: faceted crystal planes + bold raised lead ridges
    h_glass = 0.26 + 0.22 * (0.5 + 0.5 * cell_v) * edge_d + 0.06 * glow_center
    h_val = h_glass * (1.0 - lm) + (0.78 + 0.22 * lm) * lm

    albedo[py0:py1, px0:px1] = np.clip(final_alb, 0.0, 1.0)
    orm[py0:py1, px0:px1, 0] = np.clip(ao, 0.0, 1.0)
    orm[py0:py1, px0:px1, 1] = np.clip(rough, 0.05, 1.0)
    orm[py0:py1, px0:px1, 2] = np.clip(metal, 0.0, 1.0)
    emissive[py0:py1, px0:px1] = np.clip(final_emi, 0.0, 1.0)
    height[py0:py1, px0:px1] = np.clip(h_val, 0.0, 1.0)


def _dist_to_seg(px: np.ndarray, py: np.ndarray, x0: float, y0: float, x1: float, y1: float) -> np.ndarray:
    dx, dy = x1 - x0, y1 - y0
    l2 = dx * dx + dy * dy + 1e-12
    t = np.clip(((px - x0) * dx + (py - y0) * dy) / l2, 0.0, 1.0)
    qx = x0 + t * dx
    qy = y0 + t * dy
    return np.hypot(px - qx, py - qy)


def paint_pbr_textures():
    """Generates 4 x 1024x1024 PNGs: albedo, orm, normal, emissive."""
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    S = TEX_SIZE

    # Initialize entire atlas with rich plum-bronze metallic base (for all bevels/frames/ribs!)
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
    brushed = 0.5 + 0.5 * np.sin(xx * 240.0 + np.sin(yy * 90.0) * 2.5)
    fine_grain = 0.5 + 0.5 * np.sin(xx * 510.0 - yy * 380.0)
    metal_var = 0.90 + 0.14 * brushed + 0.06 * fine_grain

    albedo = np.zeros((S, S, 3), dtype=np.float32)
    albedo[..., 0] = np.clip(LEAD_ALBEDO[0] * metal_var * 1.08, 0.0, 1.0)
    albedo[..., 1] = np.clip(LEAD_ALBEDO[1] * metal_var * 1.05, 0.0, 1.0)
    albedo[..., 2] = np.clip(LEAD_ALBEDO[2] * metal_var * 1.08, 0.0, 1.0)

    orm = np.zeros((S, S, 3), dtype=np.float32)
    orm[..., 0] = 0.92 - 0.06 * (1.0 - brushed)
    orm[..., 1] = 0.44 + 0.08 * (1.0 - fine_grain)
    orm[..., 2] = 0.76

    emissive = np.zeros((S, S, 3), dtype=np.float32)
    height = 0.72 + 0.05 * brushed + 0.03 * fine_grain

    # -----------------------------------------------------------------------
    # 1. HERO FRONT 12-PETAL ROSE WINDOW MEDALLION ("rose_front")
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["rose_front"])
    dx = (lx - 0.5) / 0.475
    dz = (ly - 0.5) / 0.475
    rad = np.hypot(dx, dz)
    ang = np.arctan2(dz, dx)

    # Exact 12-petal symmetric color sequence from vitreel.jpg:
    # 12:00=Blue, 1:00=Blue, 2:00=Red, 3:00=Blue, 4:00=Red, 5:00=Blue, 6:00=Red,
    # 7:00=Blue, 8:00=Red, 9:00=Blue, 10:00=Red, 11:00=Blue
    petal_colors = [3, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3]

    cw_deg = (90.0 - np.degrees(ang)) % 360.0
    sector_f = (cw_deg + 15.0) / 30.0
    sector_idx = np.floor(sector_f).astype(np.int32) % 12
    ang_off = ((cw_deg - sector_idx * 30.0 + 180.0) % 360.0 - 180.0) / 15.0

    # Pointed gothic teardrop petals leaving bold glowing golden-amber scalloped outer spandrels!
    r_petal_outer = 0.58 + 0.36 * np.power(np.maximum(0.0, 1.0 - np.power(np.abs(ang_off), 1.45)), 0.78)

    pane_c = np.ones_like(rad, dtype=np.int32)  # default = 1 (golden-amber interstitials!)
    in_petal = rad < r_petal_outer
    petal_lut = np.array(petal_colors, dtype=np.int32)
    pane_c = np.where(in_petal, petal_lut[sector_idx], 1)

    dist_petal_edge = np.abs(rad - r_petal_outer)
    dist_spoke = (1.0 - np.abs(ang_off)) * np.maximum(rad, 0.25) * (math.pi / 12.0)
    dist_outer_ring = np.maximum(0.0, 0.96 - rad)

    min_lead_d = np.minimum(np.minimum(dist_petal_edge, dist_spoke), dist_outer_ring)
    lead_m = np.clip((0.045 - min_lead_d) / 0.020, 0.0, 1.0)
    lead_m = np.where(rad > 0.955, 1.0, lead_m)

    glow_c = np.clip(min_lead_d / 0.13, 0.14, 1.0)
    _apply_glass_shading(
        albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
        pane_c, lead_m, glow_c, seed=101, n_cells=64,
    )

    # -----------------------------------------------------------------------
    # 2. HERO ALMOND EYE BALL + BOLD ARCHED RUBY UPPER EYELID ("eye_ball")
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["eye_ball"])
    ex = (lx - 0.5) / 0.475
    ez = (ly - 0.5) / 0.475

    # Bold arched ruby upper eyelid matching vitreel.jpg (arches cleanly above symmetric pupil!)
    lid_curve_z = 0.22 + 0.34 * (1.0 - np.minimum(ex * ex, 1.0))
    pane_c = np.where(ez > lid_curve_z, 2, 4)  # 2=ruby upper lid, 4=eye_gold luminous iris!

    d_lid = np.abs(ez - lid_curve_z)
    d_lid_sub1 = np.where(ez > lid_curve_z, np.abs(ex + 0.36), 1.0)
    d_lid_sub2 = np.where(ez > lid_curve_z, np.abs(ex - 0.36), 1.0)
    almond_env = (1.0 - np.minimum(ex * ex, 1.0)) ** 0.86
    d_rim = np.maximum(0.0, almond_env - np.abs(ez))

    min_d = np.minimum(np.minimum(d_lid, d_rim), np.minimum(d_lid_sub1, d_lid_sub2))
    lead_m = np.clip((0.056 - min_d) / 0.022, 0.0, 1.0)

    # Rich incandescent golden-amber glow radiating around the dark vertical slit pupil!
    radial_eye_glow = np.clip(1.05 - 0.72 * np.hypot(ex * 0.85, ez * 1.1), 0.18, 1.0)
    glow_c = np.where(ez > lid_curve_z, np.clip(min_d / 0.15, 0.20, 0.95), radial_eye_glow)
    _apply_glass_shading(
        albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
        pane_c, lead_m, glow_c, seed=202, n_cells=42,
    )

    # -----------------------------------------------------------------------
    # 3. DARK OBSIDIAN VERTICAL SLIT PUPIL ("eye_pupil") — matte-satin, zero glare!
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["eye_pupil"])
    albedo[py0:py1, px0:px1] = OBSIDIAN_ALBEDO
    orm[py0:py1, px0:px1, 0] = 0.85
    orm[py0:py1, px0:px1, 1] = 0.62  # Satin-matte obsidian (no bright white specular dot!)
    orm[py0:py1, px0:px1, 2] = 0.06
    emissive[py0:py1, px0:px1] = 0.0
    height[py0:py1, px0:px1] = 0.85

    # -----------------------------------------------------------------------
    # 4. BACK ROSE CENTRAL JEWEL BOSS ("back_jewel")
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["back_jewel"])
    d_c = np.hypot(lx - 0.5, ly - 0.5)
    pane_c = np.where(d_c < 0.28, 1, 2)
    lead_m = np.clip((0.045 - np.abs(d_c - 0.28)) / 0.02, 0.0, 1.0)
    lead_m = np.where(ly < 0.40, 1.0, lead_m)
    glow_c = np.clip(1.0 - d_c * 1.6, 0.28, 1.0)
    _apply_glass_shading(
        albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
        pane_c, lead_m, glow_c, seed=255, n_cells=16,
    )

    # -----------------------------------------------------------------------
    # 5. BACK CATHEDRAL ROSE WINDOW ("rose_back")
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["rose_back"])
    dx = (lx - 0.5) / 0.475
    dz = (ly - 0.5) / 0.475
    rad = np.hypot(dx, dz)
    ang = np.arctan2(dz, dx)
    cw_deg = (90.0 - np.degrees(ang)) % 360.0
    sector_idx = np.floor((cw_deg + 15.0) / 30.0).astype(np.int32) % 12
    ang_off = ((cw_deg - sector_idx * 30.0 + 180.0) % 360.0 - 180.0) / 15.0
    r_petal = 0.58 + 0.36 * np.power(np.maximum(0.0, 1.0 - np.power(np.abs(ang_off), 1.45)), 0.78)

    alt_lut = np.array([3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2], dtype=np.int32)
    pane_c = np.where(rad < 0.34, 1, np.where(rad < r_petal, alt_lut[sector_idx], 1))
    d_p = np.abs(rad - r_petal)
    d_in = np.abs(rad - 0.34)
    d_sp = (1.0 - np.abs(ang_off)) * np.maximum(rad, 0.25) * (math.pi / 12.0)
    min_d = np.minimum(np.minimum(d_p, d_in), np.minimum(d_sp, np.maximum(0.0, 0.96 - rad)))
    lead_m = np.clip((0.045 - min_d) / 0.022, 0.0, 1.0)
    lead_m = np.where(rad > 0.955, 1.0, lead_m)
    glow_c = np.clip(min_d / 0.13, 0.18, 1.0)
    _apply_glass_shading(
        albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
        pane_c, lead_m, glow_c, seed=303, n_cells=52,
    )

    # -----------------------------------------------------------------------
    # 6. MAIN GOTHIC CROWN & TAPERED TORSO WINDOWS ("body_front" & "body_back")
    # -----------------------------------------------------------------------
    for box_key, seed_b in (("body_front", 404), ("body_back", 405)):
        px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES[box_key])
        bx0, bz0, bx1, bz1 = BODY_BOUNDS_XZ
        tx = (lx - 0.02) / 0.96
        tz = (ly - 0.02) / 0.96
        wx = bx0 + tx * (bx1 - bx0)
        wz = bz0 + tz * (bz1 - bz0)
        ax = np.abs(wx)

        pane_c = np.full(wx.shape, 2, dtype=np.int32)  # default ruby

        # Upper Crown (wz > 0.64): bold twin golden-amber apex triangles + large cobalt arch spandrels!
        crown_amber_line = 0.848 + 0.72 * ax
        in_crown_amber = (wz > crown_amber_line) & (ax < 0.070)
        in_crown = wz > 0.64
        pane_c = np.where(in_crown, np.where(in_crown_amber, 1, 3), pane_c)

        # Lower Tapered Gothic Torso (wz <= 0.64) — EXACTLY aligned with 3D lead ribs!
        in_cobalt_lancet = (wz >= 0.340) & (wz <= 0.548) & (ax < 0.051)
        pane_c = np.where(in_cobalt_lancet, 3, pane_c)

        amber_side_tri = (
            (wz >= 0.442) & (wz <= 0.530) & (ax >= 0.051) & (ax < 0.094)
            & (wz > 0.442 + 1.05 * (ax - 0.051))
        )
        pane_c = np.where(amber_side_tri, 1, pane_c)

        upper_kite_w = np.clip((wz - 0.456) * (0.054 / 0.090), 0.0, 0.058)
        in_upper_kite = (wz >= 0.456) & (wz <= 0.568) & (ax < upper_kite_w)
        pane_c = np.where(in_upper_kite, 1, pane_c)

        d_diamond = np.abs(wz - 0.360) / 0.064 + ax / 0.045
        in_mid_diamond = d_diamond < 1.0
        pane_c = np.where(in_mid_diamond, 1, pane_c)

        in_low_cobalt = (wz < 0.348) & (ax > 0.036)
        pane_c = np.where(in_low_cobalt, 3, pane_c)

        in_bot_ruby = (wz < 0.308) & (ax <= 0.036)
        pane_c = np.where(in_bot_ruby, 2, pane_c)

        c_pad = np.pad(pane_c, 3, mode="edge")
        is_edge = np.zeros_like(pane_c, dtype=np.float32)
        for dy_k in range(-3, 4):
            for dx_k in range(-3, 4):
                if dx_k * dx_k + dy_k * dy_k <= 9:
                    shifted = c_pad[3 + dy_k : 3 + dy_k + pane_c.shape[0], 3 + dx_k : 3 + dx_k + pane_c.shape[1]]
                    is_edge = np.maximum(is_edge, (shifted != pane_c).astype(np.float32))

        d_center = ax
        d_c1 = _dist_to_seg(ax, wz, 0.0, 0.848, 0.088, 0.912)
        d_c2 = _dist_to_seg(ax, wz, 0.051, 0.340, 0.051, 0.548)
        d_c3 = _dist_to_seg(ax, wz, 0.036, 0.215, 0.036, 0.348)
        d_line = np.minimum(np.minimum(d_center, d_c1), np.minimum(d_c2, d_c3))
        line_mask = np.clip((0.0062 - d_line) / 0.0028, 0.0, 1.0)
        lead_m = np.maximum(is_edge, line_mask)

        lead_img = Image.fromarray((lead_m * 255).astype(np.uint8))
        lead_blur = np.asarray(lead_img.filter(ImageFilter.GaussianBlur(radius=6.0)), dtype=np.float32) / 255.0
        glow_c = np.clip(1.0 - lead_blur * 1.15, 0.16, 1.0)

        _apply_glass_shading(
            albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
            pane_c, lead_m, glow_c, seed=seed_b, n_cells=58,
        )

    # -----------------------------------------------------------------------
    # 7. BODY SIDE CATHEDRAL WINDOWS ("body_sides")
    # -----------------------------------------------------------------------
    px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES["body_sides"])
    edge_f = lx * 16.0
    pane_c = np.zeros_like(lx, dtype=np.int32)
    is_amber_side = ((edge_f >= 1.12) & (edge_f <= 2.88)) | ((edge_f >= 13.12) & (edge_f <= 14.88))
    is_ruby_side  = ((edge_f >= 3.10) & (edge_f <= 4.05)) | ((edge_f >= 11.95) & (edge_f <= 12.90))
    in_glass_y = (ly >= 0.16) & (ly <= 0.84)

    pane_c = np.where(is_amber_side & in_glass_y, 1, pane_c)
    pane_c = np.where(is_ruby_side & in_glass_y, 2, pane_c)

    edge_frac = edge_f - np.floor(edge_f)
    near_v_frame = (ly < 0.17) | (ly > 0.83)
    # Keep a thin seam only between edge 2->3 & 12->13 (amber vs ruby) and outer ends
    near_e_frame = (
        ((edge_f > 2.90) & (edge_f < 3.12)) | ((edge_f > 12.88) & (edge_f < 13.10))
        | (edge_f < 1.18) | ((edge_f > 3.95) & (edge_f < 12.05)) | (edge_f > 14.82)
    )
    is_glass = (pane_c > 0)
    lead_m = np.where(is_glass & (~near_v_frame) & (~near_e_frame), 0.0, 1.0).astype(np.float32)

    wy_glow = 1.0 - np.abs(ly - 0.5) * 2.2
    wx_glow = 1.0 - np.abs(edge_frac - 0.5) * 1.4
    glow_c = np.clip(np.minimum(wy_glow, wx_glow) * 1.35, 0.25, 1.0)
    _apply_glass_shading(
        albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
        pane_c, lead_m, glow_c, seed=505, n_cells=42,
    )

    # -----------------------------------------------------------------------
    # 8. FOLDED CATHEDRAL JEWEL WINGS (Left & Right, Front & Back!)
    # -----------------------------------------------------------------------
    wing_configs = [
        ("buttress", 601),
        ("fore",     602),
        ("aft",      603),
    ]
    for side_tag in ("L", "R"):
        for wkind, wseed in wing_configs:
            for fb in ("f", "b"):
                key = f"wing_{wkind}_{side_tag}_{fb}"
                px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES[key])
                ux = (1.0 - lx) if side_tag == "L" else lx
                uy = ly

                if wkind == "buttress":
                    # Glowing ruby-red upper shoulder & golden-amber lower cathedral panes
                    pane_c = np.where(uy > 0.54 - 0.14 * ux, 2, 1)
                    d1 = np.abs(uy - (0.54 - 0.14 * ux))
                    d2 = np.abs(ux - 0.52)
                    d_min = np.minimum(d1, d2)
                elif wkind == "fore":
                    # Bold sweeping cobalt-blue cathedral blade, glowing amber lower fang, ruby upper tip!
                    pane_c = np.full(ux.shape, 3, dtype=np.int32)  # cobalt
                    pane_c = np.where(uy < 0.42 + 0.16 * (1.0 - ux), 1, pane_c)  # amber lower fang
                    pane_c = np.where(uy > 0.72 - 0.12 * ux, 2, pane_c)          # ruby upper shoulder pane
                    d1 = np.abs(uy - (0.42 + 0.16 * (1.0 - ux)))
                    d2 = np.abs(uy - (0.72 - 0.12 * ux))
                    d3 = _dist_to_seg(ux, uy, 0.25, 0.64, 0.88, 0.36)
                    d_min = np.minimum(np.minimum(d1, d2), d3)
                else:  # "aft" — dramatic swept outer cathedral dagger blade!
                    # Rich ruby-red long inner dagger, cobalt-blue outer facet, glowing amber upper & bottom tip!
                    pane_c = np.full(ux.shape, 2, dtype=np.int32)  # ruby
                    pane_c = np.where((ux > 0.50) & (uy > 0.28) & (uy < 0.68), 3, pane_c)  # cobalt outer facet
                    pane_c = np.where(uy < 0.34 - 0.10 * ux, 1, pane_c)                    # amber needle tip
                    pane_c = np.where((uy > 0.68) & (ux > 0.38), 1, pane_c)                # amber upper outer pane
                    d1 = np.abs(ux - 0.50)
                    d2 = np.abs(uy - (0.34 - 0.10 * ux))
                    d3 = np.abs(uy - 0.68)
                    d_min = np.minimum(np.minimum(d1, d2), d3)

                lead_m = np.clip((0.044 - d_min) / 0.020, 0.0, 1.0)
                glow_c = np.clip(d_min / 0.15, 0.20, 1.0)
                _apply_glass_shading(
                    albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
                    pane_c, lead_m, glow_c, seed=wseed + (10 if side_tag == "R" else 0), n_cells=30,
                )

    # -----------------------------------------------------------------------
    # 9. 7 FLOATING STAINED-GLASS CRYSTAL SHARDS (Front & Back!)
    # -----------------------------------------------------------------------
    for idx_s, spec in enumerate(SHARD_SPECS):
        sid, _label, cmode = spec[0], spec[1], spec[2]
        for fb in ("f", "b"):
            px0, px1, py0, py1, lx, ly = _uv_grid(UV_BOXES[f"{sid}_{fb}"])
            if cmode == "ruby":
                pane_c = np.full(lx.shape, 2, dtype=np.int32)
                d_came = np.full(lx.shape, 1.0, dtype=np.float32)
            elif cmode == "cobalt":
                pane_c = np.full(lx.shape, 3, dtype=np.int32)
                d_came = np.full(lx.shape, 1.0, dtype=np.float32)
            elif cmode == "split_l":
                diag = (ly - 0.5) - (lx - 0.5) * 0.75
                pane_c = np.where(diag > 0.0, 1, 3)
                d_came = np.abs(diag)
            else:
                pane_c = np.where(lx < 0.50, 1, 3)
                d_came = np.abs(lx - 0.50)

            d_center = np.hypot((lx - 0.5) * 2.0, (ly - 0.5) * 2.0)
            lead_m = np.clip((0.068 - d_came) / 0.028, 0.0, 1.0)
            glow_c = np.clip(1.0 - d_center * 0.62, 0.26, 1.0)
            _apply_glass_shading(
                albedo, orm, emissive, height, px0, px1, py0, py1, lx, ly,
                pane_c, lead_m, glow_c, seed=700 + idx_s * 7, n_cells=16,
            )

    # -----------------------------------------------------------------------
    # Compute crisp Sobel tangent-space Normal Map from height field!
    # -----------------------------------------------------------------------
    h_pad = np.pad(height, 1, mode="edge")
    gx = (
        (h_pad[0:-2, 2:] + 2.0 * h_pad[1:-1, 2:] + h_pad[2:, 2:])
        - (h_pad[0:-2, 0:-2] + 2.0 * h_pad[1:-1, 0:-2] + h_pad[2:, 0:-2])
    )
    gy = (
        (h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:])
        - (h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:])
    )
    strength = 3.0
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(nx, dtype=np.float32)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        0.5 + 0.5 * (nx / nlen),
        0.5 + 0.5 * (ny / nlen),
        0.5 + 0.5 * (nz / nlen),
    ], axis=-1)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(albedo_path)
    Image.fromarray((np.clip(orm, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(normal_path)
    Image.fromarray((np.clip(emissive, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(emissive_path)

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
    nrm_node.inputs["Strength"].default_value = 0.90
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — rich jewel-saturated internal stained-glass glow!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.88

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Strict Zero-Defect Audits (Raw GLB Normals, Exact 2D UV Overlap, Exact 3D SI & Gaps)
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
    n = len(uv_tris)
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

    # Spatial grid acceleration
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


def _seg_tri_strict_intersect(p0, p1, a, b, c, eps=1e-9):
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


def _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2):
    for p, q in ((v0, v1), (v1, v2), (v2, v0)):
        if _seg_tri_strict_intersect(p, q, u0, u1, u2):
            return True
    for p, q in ((u0, u1), (u1, u2), (u2, u0)):
        if _seg_tri_strict_intersect(p, q, v0, v1, v2):
            return True
    return False


def _point_tri_dist_sq(p, a, b, c):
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


def _seg_seg_dist_sq(p1, q1, p2, q2):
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


def _tri_tri_dist(v0, v1, v2, u0, u1, u2):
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


def _count_components_and_inward_shells(bm):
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


def audit_welded_si_and_assemblies(bm_weld):
    """
    Verifies:
      1. Exact same-shell self-intersections (non-adjacent & shared-1v) == 0 across EVERY shell.
      2. Exact 3D triangle-triangle inter-shell contact graph & assembly decomposition.
      3. Detailed per-assembly breakdown (shell IDs, tris, bbox, exact float distances).
    """
    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()
    bm_weld.verts.index_update()
    bm_weld.faces.index_update()

    wpos = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_weld.verts], dtype=np.float64)
    wfaces = np.array([[v.index for v in f.verts] for f in bm_weld.faces], dtype=np.int64)

    visited_f = set()
    shell_faces = []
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
        m = len(sfaces)
        tris = wpos[wfaces[sfaces]]
        tmins = tris.min(axis=1)
        tmaxs = tris.max(axis=1)
        for ii in range(m):
            fi = sfaces[ii]
            vi = set(wfaces[fi])
            for jj in range(ii + 1, m):
                if (
                    tmaxs[ii, 0] < tmins[jj, 0] - 1e-9 or tmaxs[jj, 0] < tmins[ii, 0] - 1e-9 or
                    tmaxs[ii, 1] < tmins[jj, 1] - 1e-9 or tmaxs[jj, 1] < tmins[ii, 1] - 1e-9 or
                    tmaxs[ii, 2] < tmins[jj, 2] - 1e-9 or tmaxs[jj, 2] < tmins[ii, 2] - 1e-9
                ):
                    continue
                fj = sfaces[jj]
                common = vi & set(wfaces[fj])
                if len(common) >= 2:
                    continue
                if len(common) == 0:
                    if _tri_tri_intersect_non_adj(*tris[ii], *tris[jj]):
                        same_shell_non_adj += 1
                elif len(common) == 1:
                    cv = next(iter(common))
                    a_o = [v for v in wfaces[fi] if v != cv]
                    b_o = [v for v in wfaces[fj] if v != cv]
                    if (
                        _seg_tri_strict_intersect(wpos[a_o[0]], wpos[a_o[1]], wpos[cv], wpos[b_o[0]], wpos[b_o[1]]) or
                        _seg_tri_strict_intersect(wpos[b_o[0]], wpos[b_o[1]], wpos[cv], wpos[a_o[0]], wpos[a_o[1]])
                    ):
                        same_shell_shared1v += 1

    # Exact inter-shell distance matrix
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
            if lb > 0.12:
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

    # Contact components (dist <= 1e-6)
    visited_s = set()
    assemblies = []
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
            assemblies.append(sorted(comp))

    # Sort assemblies: largest tri count first (main body = index 0), then shards by Z descending!
    def asm_sort_key(comp):
        tris_n = sum(len(shell_faces[s]) for s in comp)
        all_pts = np.concatenate([sh_tris[s].reshape(-1, 3) for s in comp], axis=0)
        cz = float(all_pts[:, 2].mean())
        return (-tris_n, -cz)

    assemblies.sort(key=asm_sort_key)

    # Exact inter-assembly distance matrix & per-assembly breakdown
    n_asm = len(assemblies)
    asm_dist = np.full((n_asm, n_asm), np.inf, dtype=np.float64)
    for ai in range(n_asm):
        asm_dist[ai, ai] = 0.0
        for aj in range(ai + 1, n_asm):
            d_min = min(float(dist_mat[u, v]) for u in assemblies[ai] for v in assemblies[aj])
            asm_dist[ai, aj] = asm_dist[aj, ai] = d_min

    # Check internal MST gap within assembly #0 (main body + wings + rose eye)
    main_comp = assemblies[0]
    in_tree = {main_comp[0]}
    main_internal_gap = 0.0
    while len(in_tree) < len(main_comp):
        best_e = np.inf; best_n = -1
        for u in in_tree:
            for v in main_comp:
                if v not in in_tree and dist_mat[u, v] < best_e:
                    best_e = dist_mat[u, v]; best_n = v
        in_tree.add(best_n)
        main_internal_gap = max(main_internal_gap, float(best_e))

    breakdown = []
    for ai, comp in enumerate(assemblies):
        tris_n = sum(len(shell_faces[s]) for s in comp)
        pts = np.concatenate([sh_tris[s].reshape(-1, 3) for s in comp], axis=0)
        bmin = pts.min(axis=0).tolist()
        bmax = pts.max(axis=0).tolist()
        cent = pts.mean(axis=0).tolist()
        dist_to_main = float(asm_dist[ai, 0]) if ai > 0 else 0.0
        nearest_other = min(float(asm_dist[ai, aj]) for aj in range(n_asm) if aj != ai) if n_asm > 1 else 0.0
        role = "main_window_and_wings" if ai == 0 else f"floating_shard_{ai}"
        breakdown.append({
            "assembly_index": ai,
            "role": role,
            "welded_shell_ids": comp,
            "shell_count": len(comp),
            "triangles": tris_n,
            "centroid_xyz": [round(x, 5) for x in cent],
            "bbox_min_xyz": [round(x, 5) for x in bmin],
            "bbox_max_xyz": [round(x, 5) for x in bmax],
            "float_gap_to_main_m": round(dist_to_main, 5),
            "float_gap_to_nearest_assembly_m": round(nearest_other, 5),
        })

    min_inter_asm_gap = (
        min(float(asm_dist[i, j]) for i in range(n_asm) for j in range(i + 1, n_asm))
        if n_asm > 1 else 0.0
    )

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "shell_contact_components": n_asm,
        "main_assembly_max_internal_gap_m": round(main_internal_gap, 6),
        "min_inter_assembly_float_gap_m": round(min_inter_asm_gap, 6),
        "assembly_breakdown": breakdown,
    }


# ---------------------------------------------------------------------------
# Fresh GLB Re-Import Audit + 3x2 Cycles Khronos PBR Neutral Preview Sheet
# ---------------------------------------------------------------------------
def audit_and_render_from_reimported_glb(glb_path: Path, out_png_path: Path, check_sculpt_out: dict):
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

    # Exact Color Lab Prism Beam Iris & Pupil Alignment Verification from Re-Imported GLB!
    def _box_verts_center(uv_box):
        u0, v0, u1, v1 = uv_box
        pts = []
        for f in bm_raw.faces:
            us = [float(l[uv_layer].uv.x) for l in f.loops]
            vs = [float(l[uv_layer].uv.y) for l in f.loops]
            if all(u0 - 1e-4 <= u <= u1 + 1e-4 and v0 - 1e-4 <= v <= v1 + 1e-4 for u, v in zip(us, vs)):
                for v in f.verts:
                    pts.append([v.co.x, v.co.y, v.co.z])
        assert len(pts) > 0, f"No faces found in UV box {uv_box}"
        arr = np.array(pts, dtype=np.float64)
        # BBox midpoint in X and Z, front-most surface mean Y
        mid = 0.5 * (arr.min(axis=0) + arr.max(axis=0))
        front_y = float(arr[:, 1].min())
        return [float(mid[0]), front_y, float(mid[2])]

    iris_center_xyz = _box_verts_center(UV_BOXES["eye_ball"])
    pupil_center_xyz = _box_verts_center(UV_BOXES["eye_pupil"])
    iris_height_pct = (iris_center_xyz[2] - bmin[2]) / dims[2] * 100.0
    pupil_height_pct = (pupil_center_xyz[2] - bmin[2]) / dims[2] * 100.0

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
    si_asm_audit = audit_welded_si_and_assemblies(bm_weld)

    bm_raw.free()
    bm_weld.free()

    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    root_node_name = glb_doc.get("nodes", [{}])[0].get("name") if glb_doc.get("nodes") else None
    mat_names = [m.get("name") for m in glb_doc.get("materials", [])]
    embedded_images = len(glb_doc.get("images", []))

    # STRICT MANDATORY ZERO-DEFECT TECHNICAL GATES + ENGINE ALIGNMENT GATES
    assert root_node_name == MODEL_ID, (
        f"ENGINE PREFLIGHT GATE FAILED: glTF nodes[0].name == {root_node_name!r}, expected {MODEL_ID!r}!"
    )
    assert abs(iris_center_xyz[2] - 0.6830) <= 0.0005, (
        f"IRIS ALIGNMENT GATE FAILED: iris_center_z={iris_center_xyz[2]:.6f}, expected 0.6830 ± 0.0005!"
    )
    assert abs(pupil_center_xyz[2] - 0.6830) <= 0.0005, (
        f"PUPIL ALIGNMENT GATE FAILED: pupil_center_z={pupil_center_xyz[2]:.6f}, expected 0.6830 ± 0.0005!"
    )
    assert abs(iris_center_xyz[0]) <= 0.0001 and abs(pupil_center_xyz[0]) <= 0.0001, (
        f"IRIS/PUPIL X CENTERING FAILED: iris_x={iris_center_xyz[0]:.6f}, pupil_x={pupil_center_xyz[0]:.6f}"
    )
    assert 2400 <= raw_tris <= 3800, f"Triangle count {raw_tris} outside 2400..3800 target!"
    assert raw_nrm["opposing_normal_faces"] == 0, f"OPPOSING NORMAL FACES: {raw_nrm}"
    assert raw_nrm["opposing_any_corner_faces"] == 0, f"OPPOSING CORNER FACES: {raw_nrm}"
    assert uv_audit["exact_uv_intersections"] == 0, f"UV INTERSECTIONS: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"ZERO-AREA UV TRIS: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVS: {uv_audit}"
    assert nm_edges == 0, f"Non-manifold welded edges: {nm_edges}"
    assert bnd_edges == 0, f"Boundary welded edges: {bnd_edges}"
    assert wire_edges == 0, f"Wire welded edges: {wire_edges}"
    assert degen_faces == 0, f"Degenerate faces: {degen_faces}"
    assert loose_verts == 0, f"Loose verts: {loose_verts}"
    assert inward_shells == 0, f"Inward normal shells: {inward_shells}"
    assert si_asm_audit["same_shell_non_adj"] == 0, f"SAME-SHELL NON-ADJ SI: {si_asm_audit}"
    assert si_asm_audit["same_shell_shared1v"] == 0, f"SAME-SHELL SHARED-1V SI: {si_asm_audit}"
    assert si_asm_audit["shell_contact_components"] == EXPECTED_ASSEMBLIES, (
        f"Expected {EXPECTED_ASSEMBLIES} contact assemblies, got {si_asm_audit['shell_contact_components']}: "
        f"{si_asm_audit['assembly_breakdown']}"
    )
    assert si_asm_audit["main_assembly_max_internal_gap_m"] == 0.0, (
        f"Main assembly internal gap > 0: {si_asm_audit['main_assembly_max_internal_gap_m']}"
    )
    assert len(mat_names) == 1 and mat_names[0] == MATERIAL_NAME, f"Unexpected materials: {mat_names}"
    assert embedded_images == 4, f"Expected 4 embedded PNGs (albedo/orm/normal/emissive), got {embedded_images}"
    assert any(
        ex.get("model") == MODEL_ID and ex.get("expected_assemblies") == EXPECTED_ASSEMBLIES
        for ex in node_extras
    ), f"Missing required glTF extras: {node_extras}"

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": root_node_name,
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "iris_center_xyz": [round(x, 6) for x in iris_center_xyz],
        "iris_center_height_pct": round(iris_height_pct, 4),
        "pupil_center_xyz": [round(x, 6) for x in pupil_center_xyz],
        "pupil_center_height_pct": round(pupil_height_pct, 4),
        "triangles": raw_tris,
        "raw_gltf_vertices": raw_verts,
        "raw_gltf_connected_shells": raw_shells,
        "welded_1e5_vertices": welded_verts,
        "welded_1e5_triangles": welded_tris,
        "welded_1e5_connected_shells": welded_shells,
        "materials": len(me.materials),
        "material_names": mat_names,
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
        "same_shell_non_adj": si_asm_audit["same_shell_non_adj"],
        "same_shell_shared1v": si_asm_audit["same_shell_shared1v"],
        "shell_contact_components": si_asm_audit["shell_contact_components"],
        "main_assembly_max_internal_gap_m": si_asm_audit["main_assembly_max_internal_gap_m"],
        "min_inter_assembly_float_gap_m": si_asm_audit["min_inter_assembly_float_gap_m"],
        "assembly_breakdown": si_asm_audit["assembly_breakdown"],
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
            "original_triangles": ORIG_RAW_TRIS,
            "new_triangles": raw_tris,
            "original_welded_shells": ORIG_WELDED_SHELLS,
            "new_welded_shells": welded_shells,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }

    # 3x2 Cycles CPU Khronos PBR Neutral Verification Sheet (with vitreel.jpg side-by-side!)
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

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        # Neutral studio gray matching vitreel.jpg backdrop
        bg.inputs["Color"].default_value = (0.26, 0.26, 0.27, 1.0)
        bg.inputs["Strength"].default_value = 0.90

    def add_light(name, ltype, loc, rot_deg, energy, size=1.2, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == "AREA":
            ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lo)

    add_light("Key",  "AREA", ( 1.05, -1.55, 1.45), (52, 0,  32), 105.0, size=1.1, color=(1.00, 0.97, 0.93))
    add_light("Fill", "AREA", (-1.45, -1.10, 0.95), (64, 0, -52),  52.0, size=1.6, color=(0.90, 0.94, 1.00))
    add_light("Rim",  "AREA", (-0.45,  1.65, 1.35), (122, 0, 165), 88.0, size=1.1, color=(1.00, 0.95, 0.90))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=52.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Matched portrait yaw (+26 deg around Z -> camera in +X, -Y seeing +X crown side windows!)
    r_cam = 1.72
    yaw_ref = math.radians(26.0)
    views = [
        ("Matched 3/4 Portrait", (r_cam * math.sin(yaw_ref), -r_cam * math.cos(yaw_ref), 0.54), (0.00, 0.00, 0.50), 52.0),
        ("Front (-Y) Hero",      ( 0.00, -1.72, 0.50), (0.00, 0.00, 0.50), 52.0),
        ("Close-up Rose Eye",    ( 0.16, -0.68, 0.683), (0.00, -0.05, 0.683), 62.0),
        ("Side Profile (+X)",    ( 1.72,  0.00, 0.50), (0.00, 0.00, 0.50), 52.0),
        ("Back 3/4 (+Y)",        (-0.82,  1.50, 0.54), (0.00, 0.00, 0.50), 52.0),
    ]

    rendered = []
    for i, (label, loc, tgt, lens) in enumerate(views):
        tmp_path = OUT_DIR / f"_tmp_view_{i}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_path).convert("RGB")
        draw = ImageDraw.Draw(im)
        draw.rectangle([8, 8, 210, 32], fill=(18, 19, 22))
        draw.text((14, 14), label, fill=(240, 232, 212))
        rendered.append(im)
        tmp_path.unlink(missing_ok=True)

    # Panel 0: Reference image vitreel.jpg resized to 512x512
    ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    draw_r = ImageDraw.Draw(ref_im)
    draw_r.rectangle([8, 8, 210, 32], fill=(18, 19, 22))
    draw_r.text((14, 14), "Reference (vitreel.jpg)", fill=(240, 232, 212))

    # Compose 3x2 sheet (1536 x 1024):
    # Top row: Reference | Matched 3/4 Portrait | Front (-Y) Hero
    # Bot row: Close-up Rose Eye | Side Profile (+X) | Back 3/4 (+Y)
    panels = [ref_im, rendered[0], rendered[1], rendered[2], rendered[3], rendered[4]]
    sheet = Image.new("RGB", (1536, 1024), (48, 49, 52))
    coords_xy = [(0, 0), (512, 0), (1024, 0), (0, 512), (512, 512), (1024, 512)]
    for im, xy in zip(panels, coords_xy):
        sheet.paste(im, xy)
    sheet.save(out_png_path)

    return metrics


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly stained-glass Vitreel (vitreel_b4) mesh...")
    obj, shell_meta = build_vitreel_mesh()
    print(f"      Built {len(shell_meta)} sub-shells ({sum(s['tris'] for s in shell_meta)} pre-audit tris)")

    print("[2/5] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures()
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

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

    print("[4/5] Running node tools/check-sculpt.mjs...")
    checker = REPO_ROOT / "tools" / "check-sculpt.mjs"
    proc = subprocess.run(
        ["node", str(checker), str(glb_path)],
        capture_output=True, text=True, check=False,
    )
    print(proc.stdout.strip())
    if proc.stderr.strip():
        print(proc.stderr.strip())
    assert proc.returncode == 0, f"check-sculpt.mjs failed with code {proc.returncode}"
    check_sculpt_out = {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
    }

    print("[5/5] Fresh GLB re-import zero-defect audit + 3x2 Cycles Khronos PBR Neutral preview...")
    preview_path = OUT_DIR / "preview_check.png"
    metrics = audit_and_render_from_reimported_glb(glb_path, preview_path, check_sculpt_out)

    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))
    print("Done! Preview saved to:", preview_path)


if __name__ == "__main__":
    main()
