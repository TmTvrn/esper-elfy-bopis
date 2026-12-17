#!/usr/bin/env python3
"""
Neon Batch 4 Hero Replacement Study: Thornwail (thornwail, Gallery 246, Otherself Manor)

Builds a faithful, clean, zero-defect low-poly opaque replacement study matching
`casting/refs/thornwail.jpg` and `/tmp/thornwail_original.blend` stock pose & silhouette:
  - Screaming pale parchment stitched mask (#E8E2D8) tilted slightly upward/right:
    real 3D recessed eye sockets, worried brow ridge, deeply recessed 3D screaming
    oval mouth cavity with 4 sculpted sharp white upper fangs, large dark-ringed
    expressive eyes with pale staring pupils, dark plum-violet weeping tear streaks,
    and crisp black stitched-scar cross-marks on forehead & cheek
  - High sweeping crest of 13 curved angular black-violet thorns fading cleanly into
    vivid crimson-red sharp tips (#C8141E-#E81C24), reaching Z_max ~ 0.88
  - 12 sculpted 3D faceted deeply shaded dark bramble leaves tucked cleanly around
    the bramble collar, crown border, and thorn crest base
  - Tangled angular bramble vine cage bars & 6 sculpted non-self-intersecting curling
    spiral vine tendrils framing the mask, ribcage, and waist
  - Inner crimson-plum shredded torso core framed by 8 physical 3D pale parchment
    curved rib bars and a central X-stitched vertical sternum
  - Thin angular cream-&-deep-purple horizontal-striped rag arms and bent legs with
    black stitch cuffs, ending in massive boxy bramble-wrapped clenched spiked fists
    (with red-tipped thorns & right elbow spikes) and 3-toed dark plum-red clawed feet
    planted flat on Z = 0.0

Zero-Defect Technical Gates:
  - Root glTF node name == "thornwail", extras {model: "thornwail", study: "neon-batch-4"}
  - 1 OPAQUE PBR material (M_Thornwail_B4), 3 x 1024x1024 PNGs (albedo, orm, normal)
  - 3,200-4,600 tris (-15% to -38% vs 5,174 raw in attic.glb)
  - Sharp-edge split (> 48 deg) -> opposing_mean_vn == 0, opposing_any_corner == 0
  - Exact 2D Sutherland-Hodgman UV overlap == 0, 0 OOB UVs, 0 zero-area UV tris
  - Welded (1e-5): NM=0, B=0, W=0, 0 degen, 0 loose, 0 inward shells
  - STRICT Same-Shell Self-Intersection: same_shell_non_adj == 0, same_shell_shared1v == 0
  - Single connected assembly: shell_contact_components == 1, max_shell_gap_m == 0.0
  - node tools/check-sculpt.mjs exits 0
"""

from __future__ import annotations

import json
import math
import struct
import subprocess
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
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
    / "thornwail"
)
TEX_DIR = OUT_DIR / "textures"
REF_IMG_PATH = (
    REPO_ROOT
    / "art-source"
    / "shelf-atlas"
    / "display-lab"
    / "casting"
    / "refs"
    / "thornwail.jpg"
)

ASSET_NAME = "thornwail_b4"
MODEL_ID = "thornwail"
STUDY_ID = "neon-batch-4"
MATERIAL_NAME = "M_Thornwail_B4"
TEX_SIZE = 1024

# Baseline metrics from /tmp/thornwail_original.blend (attic.glb)
ORIG_RAW_TRIS = 5174
ORIG_STRICT_CROSSINGS = 369
ORIG_BBOX_SIZE = [1.0, 0.5414, 0.8782]

# ---------------------------------------------------------------------------
# Strictly Disjoint UV Atlas Layout in [0.015, 0.985]^2
# All rects are (u0, v0, u1, v1) in Blender UV coords (V=0 bottom, V=1 top).
# ---------------------------------------------------------------------------
UV_BOXES = {
    # Hero Screaming Pale Mask (420 x 430 px!)
    "mask_front":  (0.015, 0.565, 0.425, 0.985),
    "mask_back":   (0.435, 0.815, 0.560, 0.985),

    # Shredded Crimson-Plum Inner Torso
    "torso_front": (0.435, 0.565, 0.605, 0.805),
    "torso_back":  (0.615, 0.565, 0.745, 0.805),

    # Stitched Pale Vertical Sternum Strip
    "sternum":     (0.570, 0.815, 0.640, 0.985),

    # 4 Striped Rag Limbs (vertical strips, V = 0 root -> 1 wrist/ankle)
    "arm_L":       (0.652, 0.815, 0.728, 0.985),
    "arm_R":       (0.736, 0.815, 0.812, 0.985),
    "leg_L":       (0.820, 0.815, 0.896, 0.985),
    "leg_R":       (0.904, 0.815, 0.982, 0.985),
}

# Disjoint Shelf-Packer Material Zones
ZONES = {
    "fists_feet": (0.755, 0.565, 0.985, 0.805),  # Boxy fists, thumbs, foot blocks & claws
    "thorns":     (0.015, 0.385, 0.985, 0.555),  # High red-tipped crest thorns + fist/elbow spikes
    "leaves":     (0.015, 0.215, 0.985, 0.375),  # Deeply shaded dark bramble leaves
    "bramble":    (0.015, 0.015, 0.740, 0.205),  # Tangled vine cage bars, fist bands, spirals
    "ribs":       (0.750, 0.015, 0.985, 0.205),  # 8 pale parchment curved rib bars + 4 upper fangs
}


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Shelf Packer
# ---------------------------------------------------------------------------
class UVShelfPacker:
    """Packs strictly disjoint rectangular UV tiles inside a reserved UV zone."""

    def __init__(self, zone: tuple[float, float, float, float], pad: float = 0.0024):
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
# Smooth Math & Frame Helpers
# ---------------------------------------------------------------------------
def smoothstep(edge0: float, edge1: float, x: float) -> float:
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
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


def parallel_transport_frames(pts: list[Vector], hint_up: Vector | None = None):
    """Compute twist-free orthonormal (tangent, normal, binormal) frames along a polyline."""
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
        ti_prev = tangents[i - 1]
        ti = tangents[i]
        axis = ti_prev.cross(ti)
        if axis.length > 1e-8:
            angle = math.acos(max(-1.0, min(1.0, ti_prev.dot(ti))))
            rot = Matrix.Rotation(angle, 3, axis.normalized())
            ni = (rot @ normals[-1]).normalized()
        else:
            ni = normals[-1].copy()
        ni = (ni - ti * ni.dot(ti)).normalized()
        bi = ti.cross(ni).normalized()
        normals.append(ni)
        binormals.append(bi)
    return tangents, normals, binormals


# ---------------------------------------------------------------------------
# Watertight Manifold Shell Builder (Guaranteed Non-Overlapping UVs)
# ---------------------------------------------------------------------------
class ThornwailBuilder:
    """Constructs clean watertight manifold shells with strictly disjoint UVs."""

    def __init__(self):
        self.shells: list[dict] = []
        self.packers = {
            name: UVShelfPacker(rect, pad=0.0022)
            for name, rect in ZONES.items()
        }
        # Track UV boxes by category so texture painter paints exact custom maps per box
        self.painted_boxes: dict[str, list[dict]] = {
            "thorns": [],
            "leaves": [],
            "bramble": [],
            "ribs": [],
            "fangs": [],
            "fists": [],
            "feet": [],
            "claws": [],
        }

    def _add_shell(
        self,
        name: str,
        verts: list[Vector],
        faces: list[tuple[int, int, int]],
        face_uvs: list[list[tuple[float, float]]],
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
    ):
        """
        Sweeps a closed n_sides polygonal tube along pts with elliptical radii (rx, ry).
        Maps side quads + both end caps strictly disjointly inside uv_box!
        V runs 0 (start) -> 1 (end) along the tube length.
        """
        m = len(pts)
        assert m >= 2 and len(radii) == m
        tangents, normals, binormals = parallel_transport_frames(pts, hint_up=hint_up)

        verts: list[Vector] = []
        rings: list[list[int]] = []
        for i in range(m):
            c = pts[i]
            ni = normals[i]
            bi = binormals[i]
            rx, ry = radii[i]
            ang_tw = twist_rad * (i / max(1, m - 1)) + angle_offset
            ring = []
            for j in range(n_sides):
                a = 2.0 * math.pi * j / n_sides + ang_tw
                p = c + ni * (rx * math.cos(a)) + bi * (ry * math.sin(a))
                ring.append(len(verts))
                verts.append(p)
            rings.append(ring)

        u0, v0, u1, v1 = uv_box
        du = u1 - u0
        dv = v1 - v0
        # Reserve tiny clean disjoint bands at bottom & top for the two end caps
        cap_frac = 0.06
        gap_frac = 0.015
        v_bot0 = v0 + 0.005 * dv
        v_bot1 = v0 + cap_frac * dv
        v_side0 = v0 + (cap_frac + gap_frac) * dv
        v_side1 = v1 - (cap_frac + gap_frac) * dv
        v_top0 = v1 - cap_frac * dv
        v_top1 = v1 - 0.005 * dv
        u_s0 = u0 + 0.02 * du
        u_s1 = u1 - 0.02 * du

        # Cumulative arc length for even V parameterization
        arc = [0.0]
        for i in range(1, m):
            arc.append(arc[-1] + (pts[i] - pts[i - 1]).length)
        total_len = max(arc[-1], 1e-8)
        v_ts = [a / total_len for a in arc]

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        # Side walls
        for i in range(m - 1):
            ra = rings[i]
            rb = rings[i + 1]
            va = v_side0 + v_ts[i] * (v_side1 - v_side0)
            vb = v_side0 + v_ts[i + 1] * (v_side1 - v_side0)
            for j in range(n_sides):
                jn = (j + 1) % n_sides
                ua = u_s0 + (j / n_sides) * (u_s1 - u_s0)
                ub = u_s0 + ((j + 1) / n_sides) * (u_s1 - u_s0)
                i00, i10, i11, i01 = ra[j], ra[jn], rb[jn], rb[j]
                faces.append((i00, i10, i11))
                face_uvs.append([(ua, va), (ub, va), (ub, vb)])
                faces.append((i00, i11, i01))
                face_uvs.append([(ua, va), (ub, vb), (ua, vb)])

        # Bottom cap (polygon fan mapped to strictly convex regular n-gon inside [u_s0..u_s1] x [v_bot0..v_bot1])
        uc = 0.5 * (u_s0 + u_s1)
        vc_b = 0.5 * (v_bot0 + v_bot1)
        ru_c = 0.44 * (u_s1 - u_s0)
        rv_c = 0.42 * (v_bot1 - v_bot0)
        cap_uvs_b = [
            (uc + ru_c * math.cos(2.0 * math.pi * j / n_sides),
             vc_b + rv_c * math.sin(2.0 * math.pi * j / n_sides))
            for j in range(n_sides)
        ]
        r0 = rings[0]
        for j in range(1, n_sides - 1):
            faces.append((r0[0], r0[j + 1], r0[j]))
            face_uvs.append([cap_uvs_b[0], cap_uvs_b[j + 1], cap_uvs_b[j]])

        # Top cap
        vc_t = 0.5 * (v_top0 + v_top1)
        rv_t = 0.42 * (v_top1 - v_top0)
        cap_uvs_t = [
            (uc + ru_c * math.cos(2.0 * math.pi * j / n_sides),
             vc_t + rv_t * math.sin(2.0 * math.pi * j / n_sides))
            for j in range(n_sides)
        ]
        rm = rings[-1]
        for j in range(1, n_sides - 1):
            faces.append((rm[0], rm[j], rm[j + 1]))
            face_uvs.append([cap_uvs_t[0], cap_uvs_t[j], cap_uvs_t[j + 1]])

        self._add_shell(name, verts, faces, face_uvs)

    def add_bramble_leaf(
        self,
        name: str,
        root: Vector,
        direction: Vector,
        up_hint: Vector,
        length: float,
        width: float,
        thickness: float,
        curl: float = 0.025,
    ):
        """
        Builds a watertight closed 3D faceted angular serrated bramble leaf wedge
        with raised central midrib ridge, jagged 2-notch bramble leaf profile,
        and strictly disjoint top/bottom UV halves inside its allocated leaf UV cell!
        """
        uv_box = self.packers["leaves"].alloc(0.072, 0.068)
        self.painted_boxes["leaves"].append({"box": uv_box, "name": name})

        fwd = direction.normalized()
        up = (up_hint - fwd * up_hint.dot(fwd))
        if up.length < 1e-6:
            up = Vector((0.0, 0.0, 1.0)).cross(fwd)
        up.normalize()
        side = fwd.cross(up).normalized()

        # 6 stations along leaf spine (t from 0 root -> 1 sharp serrated tip)
        # Profile widths w(t) create an iconic jagged serrated gothic bramble leaf!
        t_vals = [0.0, 0.22, 0.42, 0.62, 0.80, 1.0]
        w_vals = [0.16, 0.88, 0.64, 1.00, 0.52, 0.0]  # crisp serrated notches!
        th_vals = [0.75, 1.00, 0.92, 0.78, 0.48, 0.0]

        def spine_pos(t: float) -> Vector:
            # Gentle graceful outward curl
            return root + fwd * (t * length) + up * (curl * (t * t) * length)

        # Vertices:
        #   0: root_tip (at t=0, center)
        #   For each interior station k=1..4:
        #     left_edge, top_midrib, right_edge, bot_midrib
        #   last: leaf_tip (at t=1, center)
        verts: list[Vector] = []
        idx_root = 0
        verts.append(spine_pos(0.0))

        # Keep clean 2D local coordinates (sx in [-1, 1], st in [0, 1]) for injective UV mapping
        local_2d: list[tuple[float, float]] = [(0.0, 0.0)]

        stations = []
        for k in range(1, 5):
            t = t_vals[k]
            w = w_vals[k] * 0.5 * width
            th = th_vals[k] * 0.5 * thickness
            sp = spine_pos(t)
            # Slight V-cupping upward on outer edges for sculpted botanical realism!
            cup = 0.14 * w
            p_l = sp - side * w + up * cup
            p_t = sp + up * th
            p_r = sp + side * w + up * cup
            p_b = sp - up * th
            il = len(verts); verts.append(p_l); local_2d.append((-w_vals[k], t))
            it = len(verts); verts.append(p_t); local_2d.append((0.0, t))
            ir = len(verts); verts.append(p_r); local_2d.append((+w_vals[k], t))
            ib = len(verts); verts.append(p_b); local_2d.append((0.0, t))
            stations.append((il, it, ir, ib))

        idx_tip = len(verts)
        verts.append(spine_pos(1.0))
        local_2d.append((0.0, 1.0))

        # Split uv_box cleanly into Left half (TOP surface) and Right half (BOTTOM surface)
        u0, v0, u1, v1 = uv_box
        um = 0.5 * (u0 + u1)
        pad_u = 0.025 * (u1 - u0)
        pad_v = 0.030 * (v1 - v0)

        def map_uv(vi: int, is_top: bool) -> tuple[float, float]:
            sx, st = local_2d[vi]
            tx = 0.5 + 0.48 * sx  # in [0.02, 0.98]
            if is_top:
                ua, ub = u0 + pad_u, um - pad_u
            else:
                ua, ub = um + pad_u, u1 - pad_u
            return (ua + tx * (ub - ua), (v0 + pad_v) + st * ((v1 - v0) - 2.0 * pad_v))

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        def add_f(a: int, b: int, c: int, is_top: bool):
            faces.append((a, b, c))
            face_uvs.append([map_uv(a, is_top), map_uv(b, is_top), map_uv(c, is_top)])

        # Root fans (station 0 -> station 1)
        l1, t1, r1, b1 = stations[0]
        # Top surface (+up normal)
        add_f(idx_root, r1, t1, True)
        add_f(idx_root, t1, l1, True)
        # Bottom surface (-up normal)
        add_f(idx_root, b1, r1, False)
        add_f(idx_root, l1, b1, False)

        # Interior strips (stations k -> k+1)
        for k in range(3):
            la, ta, ra, ba = stations[k]
            lb, tb, rb, bb = stations[k + 1]
            # Top right quad (ta, ra, rb, tb)
            add_f(ta, ra, rb, True)
            add_f(ta, rb, tb, True)
            # Top left quad (la, ta, tb, lb)
            add_f(la, ta, tb, True)
            add_f(la, tb, lb, True)
            # Bottom right quad (ba, rb, ra, bb) -> outward (-up)
            add_f(ba, rb, ra, False)
            add_f(ba, bb, rb, False)
            # Bottom left quad (la, lb, bb, ba)
            add_f(la, lb, bb, False)
            add_f(la, bb, ba, False)

        # Tip fans (station 4 -> idx_tip)
        l4, t4, r4, b4 = stations[-1]
        add_f(t4, r4, idx_tip, True)
        add_f(l4, t4, idx_tip, True)
        add_f(b4, idx_tip, r4, False)
        add_f(l4, idx_tip, b4, False)

        self._add_shell(name, verts, faces, face_uvs)

    def add_spiral_tendril(
        self,
        name: str,
        anchor: Vector,
        plane_x: Vector,
        plane_y: Vector,
        r_start: float,
        turns: float,
        radius_tube: float,
        ccw: bool = True,
        depth_drift: float = 0.0,
        n_steps: int = 13,
    ):
        """
        Sweeps a clean, non-self-intersecting curling Archimedean bramble spiral tendril.
        Starts anchored deeply at `anchor`, curves cleanly into a coil whose radius
        shrinks monotonically so successive coils NEVER touch or self-intersect.
        """
        px = plane_x.normalized()
        py = (plane_y - px * plane_y.dot(px)).normalized()
        pz = px.cross(py).normalized()

        # Stem lead-in from anchor to outer spiral start, then clean inward coil
        # Center of spiral sits at anchor + py * r_start (tangent to stem!)
        sgn = 1.0 if ccw else -1.0
        center = anchor + px * (r_start * 0.55) + py * (r_start * 1.15)
        # Start angle pointing from center back toward the lead-in point
        p_entry = anchor + py * (r_start * 0.45)
        pts = [anchor, p_entry]

        d0 = p_entry - center
        a0 = math.atan2(d0.dot(py), d0.dot(px))
        r0 = d0.length
        r_end = max(r0 * 0.16, radius_tube * 1.45)

        total_ang = sgn * turns * 2.0 * math.pi
        for i in range(1, n_steps + 1):
            t = i / n_steps
            ang = a0 + total_ang * t
            rad = r0 * (1.0 - t) + r_end * t
            z_off = depth_drift * t
            p = center + px * (rad * math.cos(ang)) + py * (rad * math.sin(ang)) + pz * z_off
            pts.append(p)

        radii = []
        n_pts = len(pts)
        for i in range(n_pts):
            t = i / max(1, n_pts - 1)
            r = radius_tube * (1.15 - 0.65 * t)
            radii.append((r, r * 0.82))

        uv_box = self.packers["bramble"].alloc(0.036, 0.052)
        self.painted_boxes["bramble"].append({"box": uv_box, "name": name})
        self.add_swept_tube(
            name=name,
            pts=pts,
            radii=radii,
            n_sides=4,
            uv_box=uv_box,
            hint_up=pz,
        )

    def add_faceted_box(
        self,
        name: str,
        center: Vector,
        rot_mat: Matrix,
        hx: float,
        hy: float,
        hz: float,
        uv_box: tuple[float, float, float, float],
        bevel: float = 0.16,
    ):
        """
        Builds a chamfered chunky low-poly boxy block (for clenched fists/knuckles/ankles)
        as a 3-ring closed swept tube along local Z with strictly disjoint UVs.
        """
        pts = [
            center + rot_mat @ Vector((0.0, 0.0, -hz)),
            center + rot_mat @ Vector((0.0, 0.0, -hz * (1.0 - bevel))),
            center + rot_mat @ Vector((0.0, 0.0, +hz * (1.0 - bevel))),
            center + rot_mat @ Vector((0.0, 0.0, +hz)),
        ]
        s_end = 1.0 - bevel * 0.85
        radii = [
            (hx * s_end, hy * s_end),
            (hx, hy),
            (hx, hy),
            (hx * s_end, hy * s_end),
        ]
        hint_up = (rot_mat @ Vector((1.0, 0.0, 0.0))).normalized()
        self.add_swept_tube(
            name=name,
            pts=pts,
            radii=radii,
            n_sides=8,
            uv_box=uv_box,
            hint_up=hint_up,
            angle_offset=math.pi / 8.0,
        )

    def add_screaming_mask_head(self):
        """
        Builds the hero sculpted Screaming Pale Stitched Mask head shell (`nu=20, nv=12`):
          - Real 3D recessed oval screaming mouth cavity
          - Subtle recessed hollow eye sockets & worried brow ridge
          - Clean hemisphere UV split along u = +-pi/2 so EVERY front face maps
            injectively to `mask_front` and EVERY back face maps injectively to `mask_back`
            with mathematically ZERO UV overlap!
        """
        head_center = Vector((-0.012, -0.024, 0.674))
        # Facing -Y, tilted UP (+16 deg pitch), rolled RIGHT (+10 deg around +Y so top leans +X!),
        # and turned slightly RIGHT (+18 deg yaw toward +X,-Y) matching thornwail.jpg!
        head_rot = Euler((math.radians(16.0), math.radians(+10.0), math.radians(18.0)), "XYZ").to_matrix()

        rx, ry, rz = 0.118, 0.104, 0.128
        nu = 20  # Divisible by 4 so u = +-pi/2 lands cleanly on exact meridians!
        nv = 12  # Polar segments (11 interior rings + 2 poles)

        # Build vertices in local head space first
        local_pts: list[Vector] = []
        # idx 0 = north pole (v = 0), idx last = south pole (v = pi)
        local_pts.append(Vector((0.0, 0.0, rz)))

        ring_indices: list[list[int]] = []
        for iv in range(1, nv):
            v = math.pi * iv / nv
            sv = math.sin(v)
            cv = math.cos(v)
            ring = []
            for iu in range(nu):
                # u = 0 is dead-center FRONT (-Y_local)
                u = 2.0 * math.pi * iu / nu
                su = math.sin(u)
                cu = math.cos(u)
                x = rx * sv * su
                y = -ry * sv * cu
                z = rz * cv

                # Sculpt expressive 3D mask features strictly along local depth (+Y_local)
                # on the front hemisphere (cu > 0) so (x, z) orthographic projection stays 100% injective!
                if cu > 0.02:
                    fx = x / rx
                    fz = z / rz
                    front_fade = smoothstep(0.02, 0.28, cu)

                    # Subtle flattish gothic porcelain-mask face plane + slight cheek contour
                    y += 0.010 * front_fade * (1.0 - min(1.0, fx * fx + fz * fz))

                    # Deeply recessed screaming oval mouth cavity!
                    mx, mz, mcz = 0.30, 0.43, -0.34
                    rm = math.hypot(fx / mx, (fz - mcz) / mz)
                    mouth_depth = 0.048 * smoothstep(1.12, 0.28, rm) * front_fade
                    y += mouth_depth

                    # Subtle raised lip rim right around the screaming oval
                    lip_ring = math.exp(-((rm - 1.06) / 0.18) ** 2)
                    y -= 0.0055 * lip_ring * front_fade

                    # Concave hollow eye sockets
                    for ex_sign in (-1.0, 1.0):
                        re = math.hypot((fx - ex_sign * 0.42) / 0.25, (fz - 0.17) / 0.22)
                        y += 0.015 * smoothstep(1.05, 0.15, re) * front_fade

                    # Subtle worried tragic brow ridge sloping up toward center
                    brow_z = 0.40 - 0.14 * abs(fx)
                    rbrow = math.hypot((abs(fx) - 0.36) / 0.28, (fz - brow_z) / 0.11)
                    y -= 0.006 * smoothstep(1.0, 0.1, rbrow) * front_fade

                ring.append(len(local_pts))
                local_pts.append(Vector((x, y, z)))
            ring_indices.append(ring)

        idx_south = len(local_pts)
        local_pts.append(Vector((0.0, 0.0, -rz)))

        # Transform to world space
        world_verts = [head_center + head_rot @ p for p in local_pts]

        # Exact hemisphere UV projection:
        # Front hemisphere meridians: iu in {15,16,17,18,19, 0,1,2,3,4} -> sector midpoint has cos(u) > 0
        # Back hemisphere meridians:  iu in {5,6,7,8,9, 10,11,12,13,14} -> sector midpoint has cos(u) < 0
        mf = UV_BOXES["mask_front"]
        mb = UV_BOXES["mask_back"]

        def uv_hemi(vi: int, is_front: bool) -> tuple[float, float]:
            p = local_pts[vi]
            # Normalize local (x, z) into [-1, 1]
            nx = max(-1.0, min(1.0, p.x / rx))
            nz = max(-1.0, min(1.0, p.z / rz))
            u0, v0, u1, v1 = mf if is_front else mb
            pad = 0.03
            tx = 0.5 + (0.5 - pad) * (nx if is_front else -nx)
            ty = 0.5 + (0.5 - pad) * nz
            return (u0 + tx * (u1 - u0), v0 + ty * (v1 - v0))

        faces: list[tuple[int, int, int]] = []
        face_uvs: list[list[tuple[float, float]]] = []

        def is_front_sector(iu: int) -> bool:
            u_mid = 2.0 * math.pi * (iu + 0.5) / nu
            return math.cos(u_mid) > 0.0

        # North pole cap
        r_top = ring_indices[0]
        for iu in range(nu):
            iun = (iu + 1) % nu
            front = is_front_sector(iu)
            a, b, c = 0, r_top[iun], r_top[iu]
            faces.append((a, b, c))
            face_uvs.append([uv_hemi(a, front), uv_hemi(b, front), uv_hemi(c, front)])

        # Interior bands
        for iv in range(len(ring_indices) - 1):
            ra = ring_indices[iv]
            rb = ring_indices[iv + 1]
            for iu in range(nu):
                iun = (iu + 1) % nu
                front = is_front_sector(iu)
                a, b, c, d = ra[iu], ra[iun], rb[iun], rb[iu]
                faces.append((a, b, c))
                face_uvs.append([uv_hemi(a, front), uv_hemi(b, front), uv_hemi(c, front)])
                faces.append((a, c, d))
                face_uvs.append([uv_hemi(a, front), uv_hemi(c, front), uv_hemi(d, front)])

        # South pole cap
        r_bot = ring_indices[-1]
        for iu in range(nu):
            iun = (iu + 1) % nu
            front = is_front_sector(iu)
            a, b, c = idx_south, r_bot[iu], r_bot[iun]
            faces.append((a, b, c))
            face_uvs.append([uv_hemi(a, front), uv_hemi(b, front), uv_hemi(c, front)])

        self._add_shell("mask_head", world_verts, faces, face_uvs)

        # Add 4 sculpted tiny sharp white upper fangs peeking down into the screaming mouth!
        fang_specs = [
            (-0.019, -0.068, +0.003, 0.013),
            (-0.006, -0.072, +0.009, 0.011),
            (+0.006, -0.072, +0.009, 0.011),
            (+0.019, -0.068, +0.003, 0.013),
        ]
        for k, (fx_l, fy_l, fz_l, flen) in enumerate(fang_specs):
            # Root deeply inside head behind upper lip (y=-0.044), sharp tip peeking inside upper mouth (y=-0.088)
            p_base = head_center + head_rot @ Vector((fx_l, -0.044, fz_l + 0.018))
            p_tip = head_center + head_rot @ Vector((fx_l * 0.94, -0.088, fz_l - flen))
            uv_f = self.packers["ribs"].alloc(0.026, 0.032)
            self.painted_boxes["fangs"].append({"box": uv_f, "name": f"fang_{k}"})
            self.add_swept_tube(
                name=f"upper_fang_{k}",
                pts=[p_base, p_tip],
                radii=[(0.0038, 0.0036), (0.0007, 0.0007)],
                n_sides=4,
                uv_box=uv_f,
                hint_up=head_rot @ Vector((0.0, -1.0, 0.0)),
            )

        return head_center, head_rot

    def add_torso_ribs_and_sternum(self):
        """
        Builds:
          - Sculpted upright egg inner torso core (deep crimson-plum shredded interior)
          - 8 physical 3D curved pale parchment rib bars (4 left, 4 right)
          - 1 physical 3D vertical pale X-stitched sternum strip down the chest front
        """
        t_center = Vector((0.010, -0.016, 0.422))
        t_rot = Euler((math.radians(4.0), math.radians(-3.0), math.radians(10.0)), "XYZ").to_matrix()
        rx, ry, rz = 0.106, 0.088, 0.146

        # Inner torso core (nu=16, nv=10 -> 16*8*2 + 32 = 288 tris)
        nu, nv = 16, 10
        local_pts = [Vector((0.0, 0.0, rz))]
        rings = []
        for iv in range(1, nv):
            v = math.pi * iv / nv
            sv, cv = math.sin(v), math.cos(v)
            # Taper slightly narrower at waist (cv < 0), fuller at upper chest
            taper = 1.0 + 0.12 * cv
            ring = []
            for iu in range(nu):
                u = 2.0 * math.pi * iu / nu
                x = rx * taper * sv * math.sin(u)
                y = -ry * taper * sv * math.cos(u)
                z = rz * cv
                ring.append(len(local_pts))
                local_pts.append(Vector((x, y, z)))
            rings.append(ring)
        idx_s = len(local_pts)
        local_pts.append(Vector((0.0, 0.0, -rz)))

        world_verts = [t_center + t_rot @ p for p in local_pts]
        tf = UV_BOXES["torso_front"]
        tb = UV_BOXES["torso_back"]

        def uv_t(vi: int, is_front: bool) -> tuple[float, float]:
            p = local_pts[vi]
            nx = max(-1.0, min(1.0, p.x / (rx * 1.15)))
            nz = max(-1.0, min(1.0, p.z / rz))
            u0, v0, u1, v1 = tf if is_front else tb
            pad = 0.03
            tx = 0.5 + (0.5 - pad) * (nx if is_front else -nx)
            ty = 0.5 + (0.5 - pad) * nz
            return (u0 + tx * (u1 - u0), v0 + ty * (v1 - v0))

        faces = []
        face_uvs = []
        r_top = rings[0]
        for iu in range(nu):
            iun = (iu + 1) % nu
            front = math.cos(2.0 * math.pi * (iu + 0.5) / nu) > 0.0
            a, b, c = 0, r_top[iun], r_top[iu]
            faces.append((a, b, c))
            face_uvs.append([uv_t(a, front), uv_t(b, front), uv_t(c, front)])

        for iv in range(len(rings) - 1):
            ra, rb = rings[iv], rings[iv + 1]
            for iu in range(nu):
                iun = (iu + 1) % nu
                front = math.cos(2.0 * math.pi * (iu + 0.5) / nu) > 0.0
                a, b, c, d = ra[iu], ra[iun], rb[iun], rb[iu]
                faces.append((a, b, c))
                face_uvs.append([uv_t(a, front), uv_t(b, front), uv_t(c, front)])
                faces.append((a, c, d))
                face_uvs.append([uv_t(a, front), uv_t(c, front), uv_t(d, front)])

        r_bot = rings[-1]
        for iu in range(nu):
            iun = (iu + 1) % nu
            front = math.cos(2.0 * math.pi * (iu + 0.5) / nu) > 0.0
            a, b, c = idx_s, r_bot[iu], r_bot[iun]
            faces.append((a, b, c))
            face_uvs.append([uv_t(a, front), uv_t(b, front), uv_t(c, front)])

        self._add_shell("torso_core", world_verts, faces, face_uvs)

        # 8 physical 3D pale parchment curved rib bars (4 left, 4 right)
        rib_zs = [0.068, 0.022, -0.024, -0.068]
        rib_w_scale = [1.02, 1.06, 0.96, 0.80]
        for r_i, (zl, ws) in enumerate(zip(rib_zs, rib_w_scale)):
            for side_s, tag in ((-1.0, "L"), (+1.0, "R")):
                # Sweep curved arch from back-side of torso around front into sternum!
                pts = []
                for k in range(5):
                    t = k / 4.0
                    # Angle from side-back (side_s * 105 deg) around to front center (side_s * 6 deg)
                    ang = side_s * math.radians(105.0 * (1.0 - t) + 5.0 * t)
                    # Anchor ends deeply inside torso core, proud across front!
                    r_boost = 0.86 if (k == 0 or k == 4) else 1.06
                    xl = rx * ws * r_boost * math.sin(ang)
                    yl = -ry * ws * r_boost * math.cos(ang)
                    z_drop = zl - 0.012 * math.sin(math.pi * t)
                    pts.append(t_center + t_rot @ Vector((xl, yl, z_drop)))
                radii = [(0.0085, 0.0115) for _ in pts]
                uv_r = self.packers["ribs"].alloc(0.038, 0.048)
                self.painted_boxes["ribs"].append({"box": uv_r, "name": f"rib_{tag}_{r_i}"})
                self.add_swept_tube(
                    name=f"rib_{tag}_{r_i}",
                    pts=pts,
                    radii=radii,
                    n_sides=4,
                    uv_box=uv_r,
                    hint_up=t_rot @ Vector((0.0, 0.0, 1.0)),
                )

        # Central Vertical X-Stitched Pale Sternum Strip (runs down chest front!)
        st_pts = []
        for k in range(6):
            t = k / 5.0
            zl = -0.105 + 0.210 * t
            # Follow torso curvature cleanly, anchored at top & bottom
            z_norm = zl / rz
            front_r = math.sqrt(max(0.15, 1.0 - z_norm * z_norm))
            taper = 1.0 + 0.12 * z_norm
            yl = -ry * taper * front_r * (0.90 if k in (0, 5) else 1.08)
            st_pts.append(t_center + t_rot @ Vector((0.0, yl, zl)))
        st_radii = [
            (0.012, 0.008),
            (0.016, 0.010),
            (0.019, 0.011),
            (0.020, 0.011),
            (0.018, 0.010),
            (0.012, 0.008),
        ]
        self.add_swept_tube(
            name="sternum_stitched",
            pts=st_pts,
            radii=st_radii,
            n_sides=4,
            uv_box=UV_BOXES["sternum"],
            hint_up=t_rot @ Vector((1.0, 0.0, 0.0)),
            angle_offset=math.pi / 4.0,
        )

        return t_center, t_rot

    def add_high_red_thorn_crest(self, head_center: Vector, torso_center: Vector):
        """
        Builds 13 MASSIVE, broad, arched scythe-blade dark-charcoal -> vivid crimson-red thorns:
          - 9 bold blade-like primary sweeping fan thorns behind the head/shoulders
            sweeping high above the crown and wide back-left matching thornwail.jpg!
          - 4 secondary mid-back dorsal thorns for rich side & back silhouette!
        """
        # Each spec: (name, root_xyz, ctrl_xyz, tip_xyz, r_broad, r_thick)
        crest_specs = [
            # Primary sweeping dramatic scythe-blade fan (broad & bold like thornwail.jpg!)
            ("crest_0_peak",     (-0.036,  0.025, 0.725), (-0.125,  0.095, 0.875), (-0.215,  0.145, 0.945), 0.056, 0.028),
            ("crest_1_crown",    ( 0.008,  0.032, 0.735), (-0.035,  0.092, 0.865), (-0.088,  0.128, 0.928), 0.050, 0.025),
            ("crest_2_hi_l",     (-0.062,  0.020, 0.695), (-0.205,  0.082, 0.822), (-0.345,  0.125, 0.878), 0.056, 0.028),
            ("crest_3_midhi_l",  (-0.078,  0.018, 0.656), (-0.245,  0.070, 0.742), (-0.405,  0.105, 0.782), 0.054, 0.027),
            ("crest_4_mid_l",    (-0.082,  0.018, 0.614), (-0.252,  0.058, 0.662), (-0.418,  0.082, 0.680), 0.050, 0.025),
            ("crest_5_lowhi_l",  (-0.080,  0.018, 0.574), (-0.232,  0.050, 0.592), (-0.372,  0.062, 0.590), 0.044, 0.022),
            ("crest_6_low_l",    (-0.074,  0.022, 0.535), (-0.192,  0.046, 0.530), (-0.302,  0.050, 0.508), 0.036, 0.019),
            ("crest_7_crown_r",  ( 0.048,  0.038, 0.722), ( 0.062,  0.110, 0.832), ( 0.078,  0.155, 0.888), 0.044, 0.022),
            ("crest_8_hi_r",     ( 0.074,  0.042, 0.686), ( 0.132,  0.118, 0.764), ( 0.186,  0.165, 0.808), 0.038, 0.020),

            # Secondary dorsal ridge thorns along upper/mid back (rich pure side profile!)
            ("dorsal_0_back",    (-0.028,  0.042, 0.644), (-0.078,  0.165, 0.735), (-0.128,  0.258, 0.790), 0.044, 0.024),
            ("dorsal_1_mid",     (-0.014,  0.044, 0.574), (-0.052,  0.162, 0.638), (-0.095,  0.252, 0.670), 0.040, 0.022),
            ("dorsal_2_low",     (-0.004,  0.044, 0.502), (-0.032,  0.145, 0.538), (-0.068,  0.222, 0.550), 0.034, 0.019),
            ("dorsal_3_rback",   ( 0.052,  0.042, 0.605), ( 0.096,  0.152, 0.666), ( 0.142,  0.228, 0.698), 0.034, 0.019),
        ]

        for name, p0, p1, p2, r_broad, r_thick in crest_specs:
            v0, v1, v2 = Vector(p0), Vector(p1), Vector(p2)
            d_in = (v1 - v0).normalized()
            v0_anchor = v0 - d_in * 0.028
            pts = [bezier_quad(v0_anchor, v1, v2, k / 4.0) for k in range(5)]
            # Stay broad through the mid-blade then slice cleanly to a razor crimson tip!
            t_r = [1.00, 0.94, 0.76, 0.44, 0.04]
            radii = [(max(0.0014, r_thick * s), max(0.0016, r_broad * s)) for s in t_r]
            uv_box = self.packers["thorns"].alloc(0.056, 0.074)
            self.painted_boxes["thorns"].append({"box": uv_box, "name": name, "red_start": 0.42})
            self.add_swept_tube(
                name=name,
                pts=pts,
                radii=radii,
                n_sides=4,
                uv_box=uv_box,
                hint_up=Vector((0.0, -1.0, 0.0)),
                angle_offset=0.0,
            )

    def add_deeply_shaded_bramble_leaves(self, head_center: Vector, head_rot: Matrix):
        """
        Sculpts 12 thick closed faceted angular serrated DEEPLY SHADED dark bramble leaves
        tucked organically as a tight gothic wreath along the bramble collar, mask bezel
        shadow border, and red thorn crest roots — angled naturally backward/outward so
        they frame the screaming pale mask & red thorns without looking like a starburst!
        """
        # (name, root_xyz, dir_xyz, up_hint_xyz, length, width, thickness, curl)
        leaf_specs = [
            # Upper-left & crown collar wreath (hugging tightly along the thorn roots & mask hood!)
            ("leaf_crown_top_l",  (-0.052,  0.015, 0.768), (-0.56,  0.55,  0.62), ( 0.0, -1.0,  0.2), 0.105, 0.050, 0.010, -0.08),
            ("leaf_crown_top_r",  ( 0.042,  0.018, 0.762), ( 0.48,  0.58,  0.65), ( 0.0, -1.0,  0.2), 0.098, 0.046, 0.010, -0.08),
            ("leaf_temple_ul",    (-0.105,  0.012, 0.722), (-0.72,  0.52,  0.46), ( 0.0, -1.0,  0.2), 0.112, 0.052, 0.010, -0.06),
            ("leaf_temple_ml",    (-0.115,  0.014, 0.658), (-0.76,  0.58,  0.14), ( 0.0, -1.0,  0.3), 0.110, 0.050, 0.010, -0.06),
            ("leaf_cheek_ll",     (-0.108,  0.006, 0.592), (-0.74,  0.50, -0.30), ( 0.0, -1.0,  0.2), 0.106, 0.048, 0.010, -0.06),

            # Right temple & right collar (subtle asymmetric gothic wreath hugging mask edge!)
            ("leaf_temple_ur",    ( 0.086,  0.018, 0.726), ( 0.68,  0.58,  0.44), ( 0.0, -1.0,  0.2), 0.096, 0.046, 0.010, -0.07),
            ("leaf_temple_mr",    ( 0.095,  0.020, 0.662), ( 0.74,  0.62,  0.08), ( 0.0, -1.0,  0.3), 0.094, 0.046, 0.010, -0.07),
            ("leaf_collar_lr",    ( 0.092,  0.012, 0.586), ( 0.72,  0.54, -0.32), ( 0.0, -1.0,  0.2), 0.098, 0.046, 0.010, -0.06),

            # Lower collar & shoulder bramble foliage accents (tucked cleanly beside neck/chest cage!)
            ("leaf_shldr_l",      (-0.098, -0.008, 0.542), (-0.68, -0.15, -0.56), ( 0.0, -1.0,  0.2), 0.098, 0.048, 0.010,  0.05),
            ("leaf_shldr_r",      ( 0.094,  0.002, 0.544), ( 0.68,  0.16, -0.52), ( 0.0, -1.0,  0.2), 0.092, 0.044, 0.010,  0.05),
            ("leaf_crest_back_u", (-0.028,  0.048, 0.708), (-0.34,  0.86,  0.38), ( 0.0,  0.2,  1.0), 0.120, 0.054, 0.011, -0.05),
            ("leaf_crest_back_m", ( 0.022,  0.055, 0.622), ( 0.30,  0.88,  0.12), ( 0.0,  0.2,  1.0), 0.114, 0.050, 0.011, -0.05),
        ]

        for name, root, direc, up_h, ln, wd, th, curl in leaf_specs:
            d = Vector(direc).normalized()
            r_anchor = Vector(root) - d * 0.022
            self.add_bramble_leaf(
                name=name,
                root=r_anchor,
                direction=d,
                up_hint=Vector(up_h),
                length=ln + 0.022,
                width=wd,
                thickness=th,
                curl=curl,
            )

    def add_bramble_cage_and_spirals(self, head_center: Vector, head_rot: Matrix, t_center: Vector, t_rot: Matrix):
        """
        Builds:
          - Chunky tangled angular dark charcoal-wood bramble vine bars tightly ringing
            the mask border and criss-crossing around the torso ribcage & waist (leaving big
            open windows so the screaming mask, pale ribs, sternum & crimson interior pop!)
          - 6 sculpted bold curling spiral vine tendrils around the crown, temples, shoulder & hips!
        """
        def add_vine_bar(name: str, pts: list[Vector], r_thick: float = 0.0125):
            radii = [(r_thick, r_thick * 0.86) for _ in pts]
            uv_b = self.packers["bramble"].alloc(0.034, 0.042)
            self.painted_boxes["bramble"].append({"box": uv_b, "name": name})
            self.add_swept_tube(
                name=name,
                pts=pts,
                radii=radii,
                n_sides=4,
                uv_box=uv_b,
                angle_offset=math.pi / 4.0,
            )

        # 1. Mask Oval Bramble Hood / Bezel (8 chunky interlocking tangled vine segments!)
        n_ring = 8
        rx_m, rz_m = 0.122, 0.133
        for i in range(n_ring):
            a0 = 2.0 * math.pi * (i - 0.18) / n_ring
            a1 = 2.0 * math.pi * (i + 1.18) / n_ring
            am = 0.5 * (a0 + a1)
            y_off = -0.026 + 0.018 * math.sin(i * 2.1)
            r_bump = 1.05 + 0.06 * math.cos(i * 1.7)
            p0 = head_center + head_rot @ Vector((rx_m * 0.93 * math.sin(a0), y_off + 0.016, rz_m * 0.93 * math.cos(a0)))
            pm = head_center + head_rot @ Vector((rx_m * r_bump * math.sin(am), y_off - 0.010, rz_m * r_bump * math.cos(am)))
            p1 = head_center + head_rot @ Vector((rx_m * 0.93 * math.sin(a1), y_off + 0.016, rz_m * 0.93 * math.cos(a1)))
            add_vine_bar(f"mask_vine_{i}", [p0, pm, p1], r_thick=0.0132)

        # 2. Outer Jagged Tangled Mask Halo Bars (5 criss-crossing outer hood twigs!)
        halo_specs = [
            ("mask_halo_top",   (-0.115, -0.008, 0.745), (-0.018, -0.042, 0.812), ( 0.095,  0.002, 0.762)),
            ("mask_halo_l",     (-0.105,  0.012, 0.765), (-0.155, -0.018, 0.672), (-0.112, -0.010, 0.558)),
            ("mask_halo_l2",    (-0.072, -0.004, 0.785), (-0.145, -0.032, 0.715), (-0.120, -0.022, 0.598)),
            ("mask_halo_r",     ( 0.082,  0.010, 0.762), ( 0.122,  0.008, 0.668), ( 0.092,  0.008, 0.558)),
            ("mask_chin_bar",   (-0.105, -0.032, 0.560), (-0.012, -0.095, 0.532), ( 0.102, -0.022, 0.558)),
        ]
        for name, a, b, c in halo_specs:
            add_vine_bar(name, [Vector(a), Vector(b), Vector(c)], r_thick=0.0118)

        # 3. Torso Bramble Ribcage Basket (12 chunky diagonal & collar/waist bars!)
        def tpt(xl, yl, zl):
            return t_center + t_rot @ Vector((xl, yl, zl))

        cage_specs = [
            # Collar & shoulder bramble cross-straps
            ("cage_collar_f",  tpt(-0.118, -0.020,  0.125), tpt( 0.000, -0.105,  0.115), tpt( 0.118, -0.015,  0.125)),
            ("cage_collar_b",  tpt(-0.115,  0.015,  0.120), tpt( 0.000,  0.098,  0.115), tpt( 0.115,  0.015,  0.120)),
            # Front-left & front-right framing diagonals (tangled gothic cage framing pale ribs!)
            ("cage_diag_fl1",  tpt(-0.110, -0.045,  0.120), tpt(-0.084, -0.110,  0.025), tpt(-0.025, -0.098, -0.126)),
            ("cage_diag_fl2",  tpt(-0.018, -0.100,  0.120), tpt(-0.110, -0.088,  0.010), tpt(-0.084, -0.040, -0.122)),
            ("cage_diag_fr1",  tpt( 0.110, -0.040,  0.120), tpt( 0.090, -0.106,  0.020), tpt( 0.025, -0.098, -0.126)),
            ("cage_diag_fr2",  tpt( 0.025, -0.100,  0.118), tpt( 0.112, -0.082,  0.005), tpt( 0.086, -0.035, -0.120)),
            # Side flank vertical cage pillars
            ("cage_side_l",    tpt(-0.115, -0.010,  0.112), tpt(-0.136,  0.000, -0.005), tpt(-0.092,  0.005, -0.125)),
            ("cage_side_r",    tpt( 0.115, -0.005,  0.112), tpt( 0.134,  0.005, -0.005), tpt( 0.092,  0.005, -0.125)),
            # Waist bramble belt (front & back)
            ("cage_waist_f",   tpt(-0.098, -0.025, -0.115), tpt( 0.000, -0.102, -0.138), tpt( 0.098, -0.020, -0.115)),
            ("cage_waist_b",   tpt(-0.094,  0.015, -0.115), tpt( 0.000,  0.094, -0.132), tpt( 0.094,  0.015, -0.115)),
            # Back dorsal cross-lattice
            ("cage_back_x1",   tpt(-0.100,  0.045,  0.115), tpt( 0.000,  0.106,  0.000), tpt( 0.092,  0.040, -0.118)),
            ("cage_back_x2",   tpt( 0.100,  0.045,  0.115), tpt( 0.000,  0.106, -0.005), tpt(-0.092,  0.040, -0.118)),
        ]
        for name, a, b, c in cage_specs:
            add_vine_bar(name, [a, b, c], r_thick=0.0122)

        # 4. 6 Bold Iconic Sculpted Curling Spiral Vine Tendrils (matching thornwail.jpg!)
        self.add_spiral_tendril(
            name="spiral_crown_top",
            anchor=head_center + head_rot @ Vector((-0.012, -0.012, 0.118)),
            plane_x=head_rot @ Vector((1.0, 0.0, 0.0)),
            plane_y=head_rot @ Vector((0.0, 0.0, 1.0)),
            r_start=0.048,
            turns=1.40,
            radius_tube=0.0080,
            ccw=False,
            depth_drift=-0.006,
        )
        self.add_spiral_tendril(
            name="spiral_temple_l",
            anchor=head_center + head_rot @ Vector((-0.098, -0.005, 0.070)),
            plane_x=head_rot @ Vector((-0.85, 0.25, 0.45)),
            plane_y=head_rot @ Vector((-0.45, 0.10, -0.88)),
            r_start=0.036,
            turns=1.30,
            radius_tube=0.0068,
            ccw=True,
            depth_drift=0.004,
        )
        self.add_spiral_tendril(
            name="spiral_cheek_r",
            anchor=head_center + head_rot @ Vector((0.098, -0.010, -0.018)),
            plane_x=head_rot @ Vector((0.92, 0.20, -0.30)),
            plane_y=head_rot @ Vector((0.30, 0.05, 0.95)),
            r_start=0.038,
            turns=1.35,
            radius_tube=0.0070,
            ccw=False,
            depth_drift=0.004,
        )
        self.add_spiral_tendril(
            name="spiral_shldr_l",
            anchor=Vector((-0.086, 0.002, 0.530)),
            plane_x=Vector((-0.90, 0.20, -0.35)),
            plane_y=Vector((-0.35, 0.10, 0.93)),
            r_start=0.038,
            turns=1.30,
            radius_tube=0.0068,
            ccw=True,
            depth_drift=-0.004,
        )
        self.add_spiral_tendril(
            name="spiral_hip_l",
            anchor=tpt(-0.088, -0.015, -0.065),
            plane_x=Vector((-0.94, -0.15, 0.28)),
            plane_y=Vector((0.28, 0.05, 0.96)),
            r_start=0.042,
            turns=1.40,
            radius_tube=0.0072,
            ccw=True,
            depth_drift=-0.004,
        )
        self.add_spiral_tendril(
            name="spiral_hip_r",
            anchor=tpt(0.086, 0.005, -0.085),
            plane_x=Vector((0.92, 0.18, 0.30)),
            plane_y=Vector((-0.30, 0.05, 0.95)),
            r_start=0.036,
            turns=1.30,
            radius_tube=0.0066,
            ccw=False,
            depth_drift=0.004,
        )

    def add_striped_arms_and_spiked_fists(self):
        """
        Builds:
          - Left & Right thin angular cream-&-purple horizontal-striped rag arms
            matching /tmp/thornwail_original.blend asymmetric raised-fists pose!
          - 2 sharp red-tipped spikes poking down from the right elbow/forearm
          - Massive boxy bramble-wrapped clenched spiked fists (Left at X=-0.50,
            Right raised high at X=+0.50), each with chunky palm/knuckles, curled thumb,
            4 angular bramble wrap bands, and 6 vivid red-tipped thorns!
        """
        # --- LEFT ARM (-X, lower-forward fist) ---
        l_sh = Vector((-0.090, -0.018, 0.518))
        l_el = Vector((-0.232, -0.082, 0.432))
        l_wr = Vector((-0.380, -0.145, 0.495))
        l_arm_pts = [
            l_sh,
            l_sh.lerp(l_el, 0.50),
            l_el,
            l_el.lerp(l_wr, 0.50),
            l_wr,
        ]
        l_arm_r = [
            (0.028, 0.026),
            (0.023, 0.022),
            (0.025, 0.024),
            (0.022, 0.021),
            (0.026, 0.025),
        ]
        self.add_swept_tube(
            name="arm_L",
            pts=l_arm_pts,
            radii=l_arm_r,
            n_sides=6,
            uv_box=UV_BOXES["arm_L"],
            hint_up=Vector((0.0, 0.0, 1.0)),
        )

        # --- RIGHT ARM (+X, raised high fist!) ---
        r_sh = Vector((0.092, 0.004, 0.525))
        r_el = Vector((0.230, 0.072, 0.512))
        r_wr = Vector((0.365, 0.155, 0.715))
        r_arm_pts = [
            r_sh,
            r_sh.lerp(r_el, 0.50),
            r_el,
            r_el.lerp(r_wr, 0.50),
            r_wr,
        ]
        r_arm_r = [
            (0.028, 0.026),
            (0.023, 0.022),
            (0.025, 0.024),
            (0.022, 0.021),
            (0.026, 0.025),
        ]
        self.add_swept_tube(
            name="arm_R",
            pts=r_arm_pts,
            radii=r_arm_r,
            n_sides=6,
            uv_box=UV_BOXES["arm_R"],
            hint_up=Vector((0.0, 0.0, 1.0)),
        )

        # 2 small sharp red-tipped spikes poking downward from right elbow (matching thornwail.jpg!)
        for k, (root_p, tip_p) in enumerate([
            (Vector((0.205, 0.052, 0.515)), Vector((0.200, 0.042, 0.456))),
            (Vector((0.246, 0.072, 0.528)), Vector((0.276, 0.078, 0.478))),
        ]):
            uv_sp = self.packers["thorns"].alloc(0.036, 0.052)
            self.painted_boxes["thorns"].append({"box": uv_sp, "name": f"elbow_spike_{k}", "red_start": 0.42})
            self.add_swept_tube(
                name=f"r_elbow_spike_{k}",
                pts=[root_p, root_p.lerp(tip_p, 0.55), tip_p],
                radii=[(0.011, 0.010), (0.0055, 0.005), (0.0012, 0.0012)],
                n_sides=4,
                uv_box=uv_sp,
            )

        # Helper to build a MASSIVE boxy bramble-wrapped clenched spiked fist!
        def build_spiked_fist(tag: str, center: Vector, rot_eul: tuple[float, float, float], side_sign: float):
            rot = Euler(tuple(math.radians(a) for a in rot_eul), "XYZ").to_matrix()

            # 1. Chunky chamfered boxy clenched palm + knuckles block
            uv_palm = self.packers["fists_feet"].alloc(0.072, 0.070)
            self.painted_boxes["fists"].append({"box": uv_palm, "name": f"fist_palm_{tag}"})
            self.add_faceted_box(
                name=f"fist_palm_{tag}",
                center=center,
                rot_mat=rot,
                hx=0.074,
                hy=0.068,
                hz=0.078,
                uv_box=uv_palm,
                bevel=0.20,
            )

            # 2. Chunky curled thumb block tucked across front-inner face of clenched fist
            thumb_c = center + rot @ Vector((-side_sign * 0.036, -0.052, 0.024))
            uv_th = self.packers["fists_feet"].alloc(0.046, 0.046)
            self.painted_boxes["fists"].append({"box": uv_th, "name": f"fist_thumb_{tag}"})
            self.add_faceted_box(
                name=f"fist_thumb_{tag}",
                center=thumb_c,
                rot_mat=rot @ Euler((math.radians(18), math.radians(-side_sign * 20), 0), "XYZ").to_matrix(),
                hx=0.040,
                hy=0.038,
                hz=0.046,
                uv_box=uv_th,
                bevel=0.22,
            )

            # 3. 4 chunky angular bramble vine strap bands criss-crossing tightly around the fist!
            band_specs = [
                (Vector((side_sign * 0.02, -0.066, -0.068)), Vector((side_sign * 0.082, -0.020, 0.000)), Vector((side_sign * 0.02, -0.060, 0.070))),
                (Vector((-side_sign * 0.02, 0.066, -0.066)), Vector((side_sign * 0.080, 0.030, 0.005)), Vector((-side_sign * 0.02, 0.062, 0.066))),
                (Vector((-side_sign * 0.058, -0.038, 0.052)), Vector((side_sign * 0.022, -0.078, 0.046)), Vector((side_sign * 0.072, 0.015, 0.042))),
                (Vector((-side_sign * 0.062, -0.032, -0.048)), Vector((side_sign * 0.020, -0.076, -0.050)), Vector((side_sign * 0.072, 0.012, -0.042))),
            ]
            for bi, (a, b, c) in enumerate(band_specs):
                uv_b = self.packers["bramble"].alloc(0.030, 0.038)
                self.painted_boxes["bramble"].append({"box": uv_b, "name": f"fist_band_{tag}_{bi}"})
                self.add_swept_tube(
                    name=f"fist_band_{tag}_{bi}",
                    pts=[center + rot @ a, center + rot @ b, center + rot @ c],
                    radii=[(0.0125, 0.0105), (0.0135, 0.0115), (0.0125, 0.0105)],
                    n_sides=4,
                    uv_box=uv_b,
                    angle_offset=math.pi / 4.0,
                )

            # 4. 6 bold vivid crimson-red-tipped thorns jutting dramatically from the fist!
            spike_dirs = [
                (Vector((side_sign * 0.058, -0.015,  0.008)), Vector((side_sign * 0.136, -0.038,  0.020)), 0.020),
                (Vector((side_sign * 0.044, -0.012,  0.056)), Vector((side_sign * 0.102, -0.032,  0.134)), 0.019),
                (Vector((side_sign * 0.005,  0.015,  0.062)), Vector((side_sign * 0.020,  0.040,  0.142)), 0.019),
                (Vector((side_sign * 0.046, -0.018, -0.052)), Vector((side_sign * 0.112, -0.050, -0.128)), 0.019),
                (Vector((side_sign * 0.005, -0.056, -0.048)), Vector((side_sign * 0.022, -0.118, -0.110)), 0.018),
                (Vector((side_sign * 0.016, -0.056,  0.038)), Vector((side_sign * 0.042, -0.122,  0.080)), 0.018),
            ]
            for si, (p_r, p_t, r_s) in enumerate(spike_dirs):
                w_r = center + rot @ (p_r * 0.70)
                w_m = center + rot @ p_r.lerp(p_t, 0.50)
                w_t = center + rot @ p_t
                uv_sp = self.packers["thorns"].alloc(0.038, 0.054)
                self.painted_boxes["thorns"].append({"box": uv_sp, "name": f"fist_spike_{tag}_{si}", "red_start": 0.40})
                self.add_swept_tube(
                    name=f"fist_spike_{tag}_{si}",
                    pts=[w_r, w_m, w_t],
                    radii=[(r_s, r_s * 0.85), (r_s * 0.52, r_s * 0.45), (0.0014, 0.0014)],
                    n_sides=4,
                    uv_box=uv_sp,
                    angle_offset=math.pi / 4.0,
                )

        # Left Fist (-X, lowered forward-left matching thornwail.jpg & original blend!)
        build_spiked_fist("L", Vector((-0.398, -0.152, 0.506)), (12.0, -14.0, 22.0), side_sign=-1.0)
        # Right Fist (+X, raised high matching thornwail.jpg & original blend!)
        build_spiked_fist("R", Vector((+0.386, +0.168, 0.738)), (-14.0, +16.0, -24.0), side_sign=+1.0)

    def add_striped_legs_and_clawed_feet(self):
        """
        Builds:
          - Left & Right thin angular cream-&-purple horizontal-striped bent rag legs
            matching /tmp/thornwail_original.blend crouched wide stance!
          - Left & Right 3-toed dark plum-charcoal clawed feet + rear heel spur,
            strictly flat-planted on Z = 0.0!
        """
        # --- LEFT LEG (-X) ---
        l_hip = Vector((-0.068, -0.025, 0.300))
        l_kn  = Vector((-0.142, -0.142, 0.188))
        l_ank = Vector((-0.168, -0.106, 0.028))
        self.add_swept_tube(
            name="leg_L",
            pts=[l_hip, l_hip.lerp(l_kn, 0.50), l_kn, l_kn.lerp(l_ank, 0.50), l_ank],
            radii=[(0.027, 0.025), (0.021, 0.020), (0.023, 0.022), (0.018, 0.017), (0.021, 0.020)],
            n_sides=6,
            uv_box=UV_BOXES["leg_L"],
            hint_up=Vector((1.0, 0.0, 0.0)),
        )

        # --- RIGHT LEG (+X, wider bent knee!) ---
        r_hip = Vector((0.078, -0.018, 0.300))
        r_kn  = Vector((0.232, -0.072, 0.212))
        r_ank = Vector((0.188, -0.080, 0.028))
        self.add_swept_tube(
            name="leg_R",
            pts=[r_hip, r_hip.lerp(r_kn, 0.50), r_kn, r_kn.lerp(r_ank, 0.50), r_ank],
            radii=[(0.027, 0.025), (0.021, 0.020), (0.023, 0.022), (0.018, 0.017), (0.021, 0.020)],
            n_sides=6,
            uv_box=UV_BOXES["leg_R"],
            hint_up=Vector((1.0, 0.0, 0.0)),
        )

        # Helper for 3-toed dark plum-charcoal clawed foot planted FLAT on Z = 0.0!
        def build_clawed_foot(tag: str, ankle_xy: tuple[float, float], yaw_deg: float):
            ax, ay = ankle_xy
            rot_z = Matrix.Rotation(math.radians(yaw_deg), 3, "Z")

            uv_instep = self.packers["fists_feet"].alloc(0.054, 0.050)
            self.painted_boxes["feet"].append({"box": uv_instep, "name": f"foot_instep_{tag}"})
            self.add_faceted_box(
                name=f"foot_instep_{tag}",
                center=Vector((ax, ay, 0.023)),
                rot_mat=rot_z,
                hx=0.028,
                hy=0.032,
                hz=0.021,
                uv_box=uv_instep,
                bevel=0.18,
            )

            toe_specs = [
                ("inner",  +36.0, 0.112, 0.016),
                ("mid",     +2.0, 0.130, 0.017),
                ("outer",  -34.0, 0.114, 0.016),
                ("heel",  +178.0, 0.068, 0.013),
            ]
            for tsuf, t_yaw, t_len, r0 in toe_specs:
                d_loc = Matrix.Rotation(math.radians(t_yaw), 3, "Z") @ Vector((0.0, -1.0, 0.0))
                d_w = (rot_z @ d_loc).normalized()
                p0 = Vector((ax, ay, 0.022)) - d_w * 0.008
                p1 = Vector((ax, ay, 0.014)) + d_w * (t_len * 0.52)
                p2 = Vector((ax, ay, 0.0022)) + d_w * t_len
                uv_c = self.packers["fists_feet"].alloc(0.034, 0.044)
                self.painted_boxes["claws"].append({"box": uv_c, "name": f"claw_{tag}_{tsuf}"})
                self.add_swept_tube(
                    name=f"claw_{tag}_{tsuf}",
                    pts=[p0, p1, p2],
                    radii=[(r0, r0 * 0.84), (r0 * 0.54, r0 * 0.45), (0.0018, 0.0018)],
                    n_sides=4,
                    uv_box=uv_c,
                    hint_up=Vector((0.0, 0.0, 1.0)),
                    angle_offset=math.pi / 4.0,
                )

        build_clawed_foot("L", (-0.172, -0.112), yaw_deg=-16.0)
        build_clawed_foot("R", (+0.194, -0.086), yaw_deg=+22.0)

    def build_blender_object(self):
        """Assembles all shells into a normalized, sharp-edge-split Blender Mesh Object named `thornwail`."""
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")

        shell_metadata = []
        for sh in self.shells:
            bm_verts = [bm.verts.new(v) for v in sh["verts"]]
            for (i0, i1, i2), uvs in zip(sh["faces"], sh["face_uvs"]):
                f = bm.faces.new((bm_verts[i0], bm_verts[i1], bm_verts[i2]))
                for loop, uv in zip(f.loops, uvs):
                    loop[uv_layer].uv = uv
            shell_metadata.append({"name": sh["name"], "tris": len(sh["faces"])})

        bm.verts.ensure_lookup_table()
        bm.faces.ensure_lookup_table()

        # Normalize: origin (0,0,0), X/Y centered, Z_min == 0.0, max_extent == 1.0 (X = 1.0)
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

        # Crisp gothic low-poly sharp-edge split (> 48 deg) -> 0 opposing normals!
        sharp_rad = math.radians(48.0)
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

        # MANDATORY ENGINE ROOT NODE NAME: "thornwail"
        obj = bpy.data.objects.new(MODEL_ID, me)
        bpy.context.scene.collection.objects.link(obj)
        obj.location = (0.0, 0.0, 0.0)
        obj["model"] = MODEL_ID
        obj["study"] = STUDY_ID

        return obj, shell_metadata


# ---------------------------------------------------------------------------
# Procedural Painterly 1K PBR Texture Generator (albedo, ORM, normal)
# ---------------------------------------------------------------------------
def _uv_px_slice(box: tuple[float, float, float, float], pad_px: int = 2):
    """
    Converts Blender UV rect (u0, v0, u1, v1) with V=0 bottom into numpy pixel slice
    (row 0 = top = V=1) plus local normalized coordinates lx in [0,1], ly in [0,1] (bottom->top).
    """
    u0, v0, u1, v1 = box
    px0 = max(0, int(math.floor(u0 * TEX_SIZE)) - pad_px)
    px1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + pad_px)
    py0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - pad_px)
    py1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + pad_px)
    xs = (np.arange(px0, px1, dtype=np.float32) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(py0, py1, dtype=np.float32) + 0.5) / TEX_SIZE
    xx, yy = np.meshgrid(xs, ys)
    lx = (xx - u0) / max(u1 - u0, 1e-6)
    ly = (yy - v0) / max(v1 - v0, 1e-6)
    return px0, px1, py0, py1, lx, ly


def _value_noise(h: int, w: int, scale: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gh = max(2, h // scale + 2)
    gw = max(2, w // scale + 2)
    grid = rng.random((gh, gw), dtype=np.float32)
    im = Image.fromarray((grid * 255.0).astype(np.uint8)).resize((w, h), Image.Resampling.BILINEAR)
    return np.asarray(im, dtype=np.float32) / 255.0


def _fbm(h: int, w: int, seed: int = 42) -> np.ndarray:
    n = (
        0.52 * _value_noise(h, w, 32, seed)
        + 0.30 * _value_noise(h, w, 12, seed + 17)
        + 0.18 * _value_noise(h, w, 4, seed + 31)
    )
    return n


def _dist_seg(px: np.ndarray, py: np.ndarray, ax: float, ay: float, bx: float, by: float) -> np.ndarray:
    abx, aby = bx - ax, by - ay
    ab2 = max(abx * abx + aby * aby, 1e-9)
    t = np.clip(((px - ax) * abx + (py - ay) * aby) / ab2, 0.0, 1.0)
    return np.hypot(px - (ax + t * abx), py - (ay + t * aby))


def paint_pbr_textures(painted_boxes: dict[str, list[dict]]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    # Neutral dark gothic bark background (prevents bleed artifacts at any UV edge)
    albedo = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    albedo[..., 0] = 0.16
    albedo[..., 1] = 0.11
    albedo[..., 2] = 0.16

    # ORM: R=Occlusion, G=Roughness, B=Metallic (non-metallic organic gothic toy)
    orm = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    orm[..., 0] = 0.88  # AO
    orm[..., 1] = 0.82  # Roughness
    orm[..., 2] = 0.02  # Metallic

    height = np.full((TEX_SIZE, TEX_SIZE), 0.50, dtype=np.float32)

    fbm_all = _fbm(TEX_SIZE, TEX_SIZE, seed=101)
    fine_all = _value_noise(TEX_SIZE, TEX_SIZE, 3, seed=202)

    # =========================================================================
    # 1. HERO SCREAMING PALE STITCHED MASK (`mask_front`, 420x430 px!)
    # =========================================================================
    px0, px1, py0, py1, lx, ly = _uv_px_slice(UV_BOXES["mask_front"], pad_px=4)
    pad_uv = 0.03
    fx = (lx - 0.5) / (0.5 - pad_uv)
    fz = (ly - 0.5) / (0.5 - pad_uv)
    r_face = np.hypot(fx, fz)

    n_tex = fbm_all[py0:py1, px0:px1]
    n_fine = fine_all[py0:py1, px0:px1]

    # Distressed weathered gothic parchment ivory (#DFD7C8 center -> deeply shaded rim #7C7068!)
    vign = np.clip((r_face - 0.50) / 0.48, 0.0, 1.0)
    grunge = (n_tex - 0.5) * 0.13 + (n_fine - 0.5) * 0.05
    col = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
    col[..., 0] = 0.87 - 0.36 * (vign ** 1.35) + grunge
    col[..., 1] = 0.83 - 0.37 * (vign ** 1.35) + grunge * 0.96
    col[..., 2] = 0.77 - 0.34 * (vign ** 1.35) + grunge * 0.90

    ao_m = 0.94 - 0.46 * (vign ** 1.45)
    rgh_m = np.full_like(ao_m, 0.86)
    h_m = 0.56 + (n_tex - 0.5) * 0.08 + (n_fine - 0.5) * 0.03

    # Subtle distressed brow creases & temple aging lines
    crease1 = np.exp(-((np.abs(fz - (0.48 - 0.12 * np.abs(fx))) / 0.025) ** 2)) * np.clip(1.0 - np.abs(fx) / 0.54, 0.0, 1.0)
    col *= (1.0 - 0.25 * crease1[..., None])
    h_m -= 0.06 * crease1

    # --- DARK PLUM-VIOLET WEEPING TEAR STREAKS (below both eyes!) ---
    for ex_s, drip_len, extra_drop in ((-1.0, 0.72, True), (+1.0, 0.64, False)):
        cx_tear = ex_s * 0.41 + 0.04 * ex_s * np.sin((fz + 0.15) * 5.0)
        dx_t = np.abs(fx - cx_tear)
        in_y = np.clip((0.12 - fz) / 0.10, 0.0, 1.0) * np.clip((fz + drip_len) / 0.18, 0.0, 1.0)
        w_t = 0.068 * (1.0 - 0.42 * np.clip((0.05 - fz) / 0.60, 0.0, 1.0))
        tear_main = np.clip((w_t - dx_t) / 0.032, 0.0, 1.0) * in_y
        cx_t2 = ex_s * 0.53
        tear_sub = np.clip((0.036 - np.abs(fx - cx_t2)) / 0.020, 0.0, 1.0) * np.clip((0.08 - fz) / 0.08, 0.0, 1.0) * np.clip((fz + 0.46) / 0.16, 0.0, 1.0)
        tear = np.clip(tear_main + 0.78 * tear_sub, 0.0, 1.0)

        # Bruised gothic plum-charcoal tear stain (muted & painterly matching thornwail.jpg!)
        tear_rgb = np.array([0.20, 0.12, 0.25], dtype=np.float32)
        col = col * (1.0 - 0.80 * tear[..., None]) + tear_rgb * (0.80 * tear[..., None])
        rgh_m = rgh_m * (1.0 - 0.45 * tear) + 0.36 * (0.45 * tear)
        h_m += 0.03 * tear

        # Crisp glistening lavender-gray teardrop bead on left cheek!
        if extra_drop:
            r_drop = np.hypot((fx - (-0.34)) / 0.052, (fz - (-0.58)) / 0.082)
            drop_mask = np.clip((1.0 - r_drop) / 0.22, 0.0, 1.0)
            drop_hi = np.clip((0.55 - np.hypot((fx - (-0.355)) / 0.038, (fz - (-0.56)) / 0.052)) / 0.25, 0.0, 1.0)
            col = col * (1.0 - 0.82 * drop_mask[..., None]) + np.array([0.44, 0.40, 0.54]) * (0.82 * drop_mask[..., None])
            col = col * (1.0 - 0.62 * drop_hi[..., None]) + np.array([0.78, 0.76, 0.86]) * (0.62 * drop_hi[..., None])
            rgh_m = np.where(drop_mask > 0.3, 0.25, rgh_m)

    # --- LARGE HOLLOW DARK-RINGED HAUNTING EYES WITH PALE STARING PUPILS ---
    for ex_s in (-1.0, +1.0):
        ex, ez = ex_s * 0.42, 0.18
        # Tilted tragic gothic eyes (outer corners drooping slightly downward!)
        ang_e = math.radians(-18.0 * ex_s)
        dx = fx - ex
        dz = fz - ez
        rx_e = dx * math.cos(ang_e) - dz * math.sin(ang_e)
        rz_e = dx * math.sin(ang_e) + dz * math.cos(ang_e)

        # Wide smudged charcoal-plum outer socket shadow
        r_halo = np.hypot(rx_e / 0.31, rz_e / 0.27)
        halo_m = np.clip((1.12 - r_halo) / 0.36, 0.0, 1.0)
        col = col * (1.0 - 0.68 * halo_m[..., None]) + np.array([0.14, 0.09, 0.16]) * (0.68 * halo_m[..., None])
        ao_m = np.minimum(ao_m, 1.0 - 0.50 * halo_m)

        # Deep hollow black-charcoal socket ring (#0C090F)
        r_ring = np.hypot(rx_e / 0.235, rz_e / 0.205)
        ring_m = np.clip((1.05 - r_ring) / 0.12, 0.0, 1.0)
        col = col * (1.0 - ring_m[..., None]) + np.array([0.055, 0.042, 0.062]) * ring_m[..., None]
        ao_m = np.minimum(ao_m, 1.0 - 0.68 * ring_m)
        h_m -= 0.16 * ring_m

        # Pale aged-ivory staring eyeball (slightly smaller & haunted!)
        r_iris = np.hypot(rx_e / 0.132, rz_e / 0.118)
        iris_m = np.clip((1.03 - r_iris) / 0.14, 0.0, 1.0)
        iris_col = np.array([0.86, 0.82, 0.76], dtype=np.float32)
        col = col * (1.0 - iris_m[..., None]) + iris_col * iris_m[..., None]
        ao_m = np.where(iris_m > 0.5, 0.90, ao_m)
        rgh_m = np.where(iris_m > 0.5, 0.44, rgh_m)
        h_m += 0.12 * iris_m

        # Crisp haunting dark pinpoint-medium staring pupil (#08050A)
        r_pup = np.hypot((rx_e - ex_s * 0.010) / 0.044, (rz_e - 0.006) / 0.044)
        pup_m = np.clip((1.04 - r_pup) / 0.20, 0.0, 1.0)
        col = col * (1.0 - pup_m[..., None]) + np.array([0.035, 0.025, 0.045]) * pup_m[..., None]

    # --- WORRIED / TRAGIC ARCHED EYEBROWS (sloping UP toward forehead center!) ---
    for ex_s in (-1.0, +1.0):
        d_brow = _dist_seg(fx, fz, ex_s * 0.15, 0.465, ex_s * 0.60, 0.280)
        brow_m = np.clip((0.040 - d_brow) / 0.018, 0.0, 1.0)
        col = col * (1.0 - 0.88 * brow_m[..., None]) + np.array([0.08, 0.06, 0.09]) * (0.88 * brow_m[..., None])
        h_m += 0.08 * brow_m

    # --- TINY INVERTED-V NOSTRIL NOTCH ---
    d_n1 = _dist_seg(fx, fz, 0.0, 0.135, -0.042, 0.085)
    d_n2 = _dist_seg(fx, fz, 0.0, 0.135, +0.042, 0.085)
    nose_m = np.clip((0.018 - np.minimum(d_n1, d_n2)) / 0.009, 0.0, 1.0)
    col = col * (1.0 - 0.88 * nose_m[..., None]) + np.array([0.07, 0.05, 0.07]) * (0.88 * nose_m[..., None])

    # --- CRISP BLACK STITCHED-SCAR CROSS-MARKS (forehead & left cheek!) ---
    stitch_d = np.full_like(fx, 10.0)
    stitch_d = np.minimum(stitch_d, _dist_seg(fx, fz, -0.34, 0.65, 0.26, 0.67))
    for sx in (-0.26, -0.14, -0.02, 0.10, 0.20):
        stitch_d = np.minimum(stitch_d, _dist_seg(fx, fz, sx - 0.014, 0.72, sx + 0.014, 0.60))
    stitch_d = np.minimum(stitch_d, _dist_seg(fx, fz, -0.66, -0.44, -0.38, -0.70))
    for k in range(4):
        t = (k + 0.5) / 4.0
        cx_s = -0.66 + 0.28 * t
        cz_s = -0.44 - 0.26 * t
        stitch_d = np.minimum(stitch_d, _dist_seg(fx, fz, cx_s - 0.042, cz_s - 0.042, cx_s + 0.042, cz_s + 0.042))
    stitch_m = np.clip((0.014 - stitch_d) / 0.007, 0.0, 1.0)
    col = col * (1.0 - 0.90 * stitch_m[..., None]) + np.array([0.05, 0.04, 0.06]) * (0.90 * stitch_m[..., None])
    h_m -= 0.10 * stitch_m

    # --- TALL, WIDE, DEEPLY RECESSED SCREAMING OVAL MOUTH (no neon lipstick ring!) ---
    mx, mz, mcz = 0.305, 0.435, -0.34
    rm = np.hypot(fx / mx, (fz - mcz) / mz)

    # Subtle weathered shadow rim right around the screaming mouth edge
    rim_m = np.clip((1.08 - rm) / 0.10, 0.0, 1.0) * np.clip((rm - 0.88) / 0.14, 0.0, 1.0)
    col = col * (1.0 - 0.45 * rim_m[..., None]) + np.array([0.32, 0.16, 0.18]) * (0.45 * rim_m[..., None])

    # Deep screaming mouth interior: rich blood-crimson vertical striated lower throat -> pitch-black abyss!
    in_mouth = np.clip((0.98 - rm) / 0.05, 0.0, 1.0)
    striation = 0.5 + 0.5 * np.sin(fx * 54.0 + (n_tex - 0.5) * 4.0)
    lower_glow = np.clip(((-0.18) - fz) / 0.58, 0.0, 1.0)
    edge_glow = np.clip((rm - 0.25) / 0.65, 0.0, 1.0)
    crimson_amt = np.clip(0.35 * edge_glow + 0.72 * lower_glow, 0.0, 1.0)
    m_r = 0.07 + 0.50 * crimson_amt * (0.68 + 0.32 * striation)
    m_g = 0.015 + 0.045 * crimson_amt * (0.60 + 0.40 * striation)
    m_b = 0.025 + 0.065 * crimson_amt * (0.60 + 0.40 * striation)
    mouth_rgb = np.stack([m_r, m_g, m_b], axis=-1)
    col = col * (1.0 - in_mouth[..., None]) + mouth_rgb * in_mouth[..., None]
    ao_m = np.where(in_mouth > 0.3, 0.18 + 0.36 * crimson_amt, ao_m)
    rgh_m = np.where(in_mouth > 0.3, 0.52, rgh_m)
    h_m = np.where(in_mouth > 0.3, 0.18 + 0.12 * crimson_amt + 0.03 * striation, h_m)

    # Crisp subtle painted upper tooth ticks right along the upper mouth rim
    for tx_f in (-0.15, -0.05, +0.05, +0.15):
        d_tooth = np.hypot((fx - tx_f) / 0.030, (fz - 0.035) / 0.055)
        t_m = np.clip((1.0 - d_tooth) / 0.25, 0.0, 1.0) * np.clip((0.065 - fz) / 0.02, 0.0, 1.0) * in_mouth
        col = col * (1.0 - t_m[..., None]) + np.array([0.92, 0.89, 0.84]) * t_m[..., None]
        ao_m = np.where(t_m > 0.4, 0.92, ao_m)

    albedo[py0:py1, px0:px1] = np.clip(col, 0.0, 1.0)
    orm[py0:py1, px0:px1, 0] = np.clip(ao_m, 0.15, 1.0)
    orm[py0:py1, px0:px1, 1] = np.clip(rgh_m, 0.22, 0.96)
    height[py0:py1, px0:px1] = np.clip(h_m, 0.0, 1.0)

    # =========================================================================
    # 2. BACK OF HEAD (`mask_back`) — deeply shaded dark charcoal-bark
    # =========================================================================
    px0, px1, py0, py1, lx, ly = _uv_px_slice(UV_BOXES["mask_back"], pad_px=4)
    nt = fbm_all[py0:py1, px0:px1]
    albedo[py0:py1, px0:px1, 0] = 0.13 + 0.06 * nt
    albedo[py0:py1, px0:px1, 1] = 0.10 + 0.05 * nt
    albedo[py0:py1, px0:px1, 2] = 0.12 + 0.06 * nt
    orm[py0:py1, px0:px1, 0] = 0.54 + 0.22 * nt
    orm[py0:py1, px0:px1, 1] = 0.88
    height[py0:py1, px0:px1] = 0.45 + 0.12 * nt

    # =========================================================================
    # 3. SHREDDED DRIED-BLOOD MAROON INNER TORSO (`torso_front` & `torso_back`)
    # =========================================================================
    for key, bright in (("torso_front", 1.0), ("torso_back", 0.50)):
        px0, px1, py0, py1, lx, ly = _uv_px_slice(UV_BOXES[key], pad_px=4)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]
        fibers = 0.5 + 0.5 * np.sin((lx * 22.0 + nt * 3.8) * math.pi)
        dark_crev = np.clip(fibers, 0.0, 1.0) ** 0.9
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = (0.12 + 0.34 * dark_crev + 0.04 * nf) * bright
        c[..., 1] = (0.03 + 0.05 * dark_crev + 0.015 * nf) * bright
        c[..., 2] = (0.05 + 0.08 * dark_crev + 0.02 * nf) * bright
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.38 + 0.40 * dark_crev
        orm[py0:py1, px0:px1, 1] = 0.80 - 0.12 * dark_crev
        height[py0:py1, px0:px1] = 0.35 + 0.30 * dark_crev

    # =========================================================================
    # 4. STITCHED VERTICAL PALE STERNUM (`sternum`) with crisp X-STITCHES!
    # =========================================================================
    px0, px1, py0, py1, lx, ly = _uv_px_slice(UV_BOXES["sternum"], pad_px=4)
    nt = fbm_all[py0:py1, px0:px1]
    edge_dark = np.clip(np.abs(lx - 0.5) * 2.0, 0.0, 1.0) ** 1.6
    c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
    c[..., 0] = 0.80 - 0.28 * edge_dark + (nt - 0.5) * 0.10
    c[..., 1] = 0.75 - 0.28 * edge_dark + (nt - 0.5) * 0.10
    c[..., 2] = 0.68 - 0.25 * edge_dark + (nt - 0.5) * 0.09

    sd = np.abs(lx - 0.50) * 1.4
    for k in range(5):
        cy_x = 0.16 + 0.17 * k
        sd = np.minimum(sd, _dist_seg(lx, ly, 0.26, cy_x - 0.045, 0.74, cy_x + 0.045))
        sd = np.minimum(sd, _dist_seg(lx, ly, 0.26, cy_x + 0.045, 0.74, cy_x - 0.045))
    xm = np.clip((0.046 - sd) / 0.018, 0.0, 1.0)
    c = c * (1.0 - 0.92 * xm[..., None]) + np.array([0.06, 0.045, 0.065]) * (0.92 * xm[..., None])
    albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
    orm[py0:py1, px0:px1, 0] = 0.86 - 0.34 * edge_dark
    orm[py0:py1, px0:px1, 1] = 0.86
    height[py0:py1, px0:px1] = 0.62 - 0.18 * xm

    # =========================================================================
    # 5. STRIPED RAG ARMS & LEGS (`arm_L`, `arm_R`, `leg_L`, `leg_R`)
    #    Weathered bone-cream & muted dusky charcoal-plum horizontal stripes + X-stitch cuff!
    # =========================================================================
    for key, n_stripes in (("arm_L", 9.0), ("arm_R", 9.0), ("leg_L", 10.0), ("leg_R", 10.0)):
        px0, px1, py0, py1, lx, ly = _uv_px_slice(UV_BOXES[key], pad_px=4)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]
        wave = np.sin(ly * n_stripes * math.pi)
        is_cream = np.clip(wave * 5.0 + 0.5, 0.0, 1.0)

        # Grounded weathered cloth colors matching thornwail.jpg!
        cream_rgb = np.array([0.74, 0.69, 0.62], dtype=np.float32)
        purp_rgb = np.array([0.20, 0.14, 0.24], dtype=np.float32)
        c = purp_rgb * (1.0 - is_cream[..., None]) + cream_rgb * is_cream[..., None]
        c += (nt[..., None] - 0.5) * 0.11 + (nf[..., None] - 0.5) * 0.04

        # Subtle dirty rag darkening near root & distal wrist/ankle
        end_grime = np.clip(np.abs(ly - 0.5) * 2.0 - 0.55, 0.0, 1.0)
        c *= (1.0 - 0.28 * end_grime[..., None])

        # Black stitched-cuff seam band around forearm / lower shin (ly ~ 0.72)
        d_cuff = np.abs(ly - 0.72)
        for sx in (0.15, 0.38, 0.62, 0.85):
            d_cuff = np.minimum(d_cuff, _dist_seg(lx, ly, sx - 0.06, 0.68, sx + 0.06, 0.76))
            d_cuff = np.minimum(d_cuff, _dist_seg(lx, ly, sx - 0.06, 0.76, sx + 0.06, 0.68))
        cm = np.clip((0.022 - d_cuff) / 0.008, 0.0, 1.0)
        c = c * (1.0 - 0.90 * cm[..., None]) + np.array([0.05, 0.035, 0.055]) * (0.90 * cm[..., None])

        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.76 + 0.14 * is_cream - 0.18 * end_grime
        orm[py0:py1, px0:px1, 1] = 0.88
        height[py0:py1, px0:px1] = 0.50 + 0.05 * is_cream - 0.12 * cm + 0.05 * (nf - 0.5)

    # =========================================================================
    # 6. HIGH RED-TIPPED CREST THORNS & FIST/ELBOW SPIKES (`thorns`)
    #    Dark charred umber-plum woody root -> rich blood transition -> vivid crimson-red tip!
    # =========================================================================
    for item in painted_boxes["thorns"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]
        rs = item.get("red_start", 0.44)

        t_len = np.clip((ly - 0.07) / 0.86, 0.0, 1.0)
        grooves = 0.5 + 0.5 * np.sin((lx * 14.0 + nt * 1.4) * math.pi)

        t_red = np.clip((t_len - rs) / max(1.0 - rs, 0.15), 0.0, 1.0)
        t_tip = np.clip((t_len - (rs + 0.22)) / max(1.0 - (rs + 0.22), 0.15), 0.0, 1.0)

        dark_bark = np.stack([
            0.12 + 0.06 * grooves + 0.04 * nt,
            0.08 + 0.04 * grooves + 0.02 * nt,
            0.11 + 0.05 * grooves + 0.03 * nt,
        ], axis=-1)
        mid_blood = np.array([0.54, 0.05, 0.08], dtype=np.float32)
        tip_red = np.array([0.92, 0.10, 0.13], dtype=np.float32)

        c = dark_bark * (1.0 - t_red[..., None]) + mid_blood * t_red[..., None]
        c = c * (1.0 - t_tip[..., None]) + tip_red * t_tip[..., None]
        c += (nf[..., None] - 0.5) * 0.03

        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.48 + 0.48 * t_len
        orm[py0:py1, px0:px1, 1] = 0.80 - 0.38 * t_tip
        height[py0:py1, px0:px1] = 0.45 + 0.18 * grooves * (1.0 - 0.5 * t_tip)

    # =========================================================================
    # 7. DEEPLY SHADED DARK BRAMBLE LEAVES (`leaves`)
    #    Deep gothic charcoal-forest / bruised dark olive-plum serrated blades!
    # =========================================================================
    for item in painted_boxes["leaves"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]

        is_bot = lx >= 0.5
        sub_u = np.where(is_bot, (lx - 0.5) * 2.0, lx * 2.0)
        dist_mid = np.abs(sub_u - 0.5) * 2.0
        t_tip = np.clip(ly, 0.0, 1.0)

        midrib = np.clip((0.11 - dist_mid) / 0.06, 0.0, 1.0)
        vein_phase = (t_tip - 0.42 * dist_mid) * 7.5
        pinnate = np.clip((0.16 - np.abs(vein_phase - np.round(vein_phase))) / 0.08, 0.0, 1.0) * (1.0 - 0.25 * t_tip)
        vein_m = np.maximum(midrib, 0.78 * pinnate)

        # Deeply shaded dark charcoal-pine-olive (low value & muted saturation so it reads
        # as authentic deeply shaded gothic bramble foliage, NEVER bright cartoon green!)
        shade_root = 0.30 + 0.70 * (t_tip ** 0.85)
        edge_hi = np.clip((dist_mid - 0.52) / 0.48, 0.0, 1.0) * t_tip
        bot_dim = np.where(is_bot, 0.70, 1.0)

        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = (0.075 + 0.065 * shade_root + 0.055 * edge_hi + 0.03 * (nt - 0.5)) * bot_dim
        c[..., 1] = (0.105 + 0.095 * shade_root + 0.072 * edge_hi + 0.035 * (nt - 0.5)) * bot_dim
        c[..., 2] = (0.085 + 0.060 * shade_root + 0.040 * edge_hi + 0.03 * (nt - 0.5)) * bot_dim

        # Deeply etched dark veins for crisp relief in both Color & Rec.709 Grayscale!
        c *= (1.0 - 0.52 * vein_m[..., None])
        c += (nf[..., None] - 0.5) * 0.02

        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = np.clip((0.28 + 0.62 * shade_root) * (1.0 - 0.28 * vein_m), 0.18, 0.92)
        orm[py0:py1, px0:px1, 1] = 0.78 - 0.10 * edge_hi
        height[py0:py1, px0:px1] = 0.52 + 0.18 * midrib - 0.16 * pinnate + 0.06 * (nt - 0.5)

    # =========================================================================
    # 8. TANGLED BRAMBLE VINE BARS, FIST BANDS & SPIRALS (`bramble`)
    #    Grounded weathered dark charcoal-umber gnarled woody bark!
    # =========================================================================
    for item in painted_boxes["bramble"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]
        bark = 0.5 + 0.5 * np.sin((lx * 14.0 + nt * 3.6) * math.pi)
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = 0.11 + 0.07 * bark + 0.04 * (nt - 0.5)
        c[..., 1] = 0.08 + 0.05 * bark + 0.03 * (nt - 0.5)
        c[..., 2] = 0.10 + 0.06 * bark + 0.03 * (nt - 0.5)
        c += (nf[..., None] - 0.5) * 0.025
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.50 + 0.36 * bark
        orm[py0:py1, px0:px1, 1] = 0.88
        height[py0:py1, px0:px1] = 0.42 + 0.24 * bark + 0.06 * (nf - 0.5)

    # =========================================================================
    # 9. PALE PARCHMENT CURVED RIB BARS & SHARP WHITE UPPER FANGS (`ribs`, `fangs`)
    # =========================================================================
    for item in painted_boxes["ribs"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = 0.80 + (nt - 0.5) * 0.11
        c[..., 1] = 0.75 + (nt - 0.5) * 0.11
        c[..., 2] = 0.69 + (nt - 0.5) * 0.10
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.84
        orm[py0:py1, px0:px1, 1] = 0.84
        height[py0:py1, px0:px1] = 0.60 + 0.08 * (nt - 0.5)

    for item in painted_boxes["fangs"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        albedo[py0:py1, px0:px1] = np.array([0.92, 0.89, 0.84], dtype=np.float32)
        orm[py0:py1, px0:px1, 0] = 0.92
        orm[py0:py1, px0:px1, 1] = 0.44
        height[py0:py1, px0:px1] = 0.72

    # =========================================================================
    # 10. BOXY CLENCHED FISTS & 3-TOED DARK CHARCOAL-PLUM CLAWED FEET (`fists_feet`)
    # =========================================================================
    for item in painted_boxes["fists"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        nf = fine_all[py0:py1, px0:px1]
        # Organic weathered gnarled dark wood/bark (NO horizontal radiator stripes!)
        grain = 0.5 + 0.5 * np.sin((lx * 9.0 + nt * 4.5) * math.pi)
        plank = 0.55 * nt + 0.45 * grain
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = 0.12 + 0.10 * plank + 0.03 * (nf - 0.5)
        c[..., 1] = 0.085 + 0.07 * plank + 0.02 * (nf - 0.5)
        c[..., 2] = 0.115 + 0.09 * plank + 0.03 * (nf - 0.5)
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.48 + 0.36 * plank
        orm[py0:py1, px0:px1, 1] = 0.86
        height[py0:py1, px0:px1] = 0.42 + 0.22 * plank + 0.07 * (nf - 0.5)

    for item in painted_boxes["feet"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = 0.18 + 0.08 * nt
        c[..., 1] = 0.10 + 0.04 * nt
        c[..., 2] = 0.13 + 0.06 * nt
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.62 + 0.22 * nt
        orm[py0:py1, px0:px1, 1] = 0.84
        height[py0:py1, px0:px1] = 0.48 + 0.12 * nt

    for item in painted_boxes["claws"]:
        px0, px1, py0, py1, lx, ly = _uv_px_slice(item["box"], pad_px=2)
        nt = fbm_all[py0:py1, px0:px1]
        t_tip = np.clip((ly - 0.10) / 0.80, 0.0, 1.0)
        # Grounded dark charcoal-plum-brown claws with subtle dried-blood tip tint!
        c = np.zeros((py1 - py0, px1 - px0, 3), dtype=np.float32)
        c[..., 0] = 0.18 + 0.10 * t_tip + 0.04 * (nt - 0.5)
        c[..., 1] = 0.09 + 0.02 * (1.0 - t_tip) + 0.02 * (nt - 0.5)
        c[..., 2] = 0.12 - 0.03 * t_tip + 0.03 * (nt - 0.5)
        albedo[py0:py1, px0:px1] = np.clip(c, 0.0, 1.0)
        orm[py0:py1, px0:px1, 0] = 0.58 + 0.28 * t_tip
        orm[py0:py1, px0:px1, 1] = 0.80 - 0.18 * t_tip
        height[py0:py1, px0:px1] = 0.48 + 0.12 * (nt - 0.5)

    # =========================================================================
    # Compute Crisp Tangent-Space Sobel Normal Map from Height Field!
    # =========================================================================
    h_pad = np.pad(height, 1, mode="edge")
    gx = (
        (h_pad[0:-2, 2:] + 2.0 * h_pad[1:-1, 2:] + h_pad[2:, 2:])
        - (h_pad[0:-2, 0:-2] + 2.0 * h_pad[1:-1, 0:-2] + h_pad[2:, 0:-2])
    )
    gy = (
        (h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:])
        - (h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:])
    )
    strength = 2.8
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

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(albedo_path)
    Image.fromarray((np.clip(orm, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8)).save(normal_path)

    return albedo_path, orm_path, normal_path


# ---------------------------------------------------------------------------
# OPAQUE PBR Material (`M_Thornwail_B4`, 3 x 1K PNGs: albedo, orm, normal)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path):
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
    tex_alb.location = (-420, 300)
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
    gltf_node.location = (200, -320)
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
        "opposing_mean_vn": opposing_mean,
        "opposing_any_corner": opposing_any_corner,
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


def _coplanar_tris_overlap(v0, v1, v2, u0, u1, u2):
    n1 = np.cross(v1 - v0, v2 - v0)
    n1_len = float(np.linalg.norm(n1))
    if n1_len < 1e-12:
        return False
    n1_u = n1 / n1_len
    # Check if u0, u1, u2 all lie in plane of (v0, v1, v2)
    if (
        abs(float(np.dot(u0 - v0, n1_u))) > 1e-7
        or abs(float(np.dot(u1 - v0, n1_u))) > 1e-7
        or abs(float(np.dot(u2 - v0, n1_u))) > 1e-7
    ):
        return False
    # Project onto dominant 2D axes and run exact Sutherland-Hodgman overlap area check
    ax = int(np.argmax(np.abs(n1_u)))
    c1, c2 = [i for i in range(3) if i != ax]
    t1 = _ensure_ccw_2d([(float(v0[c1]), float(v0[c2])), (float(v1[c1]), float(v1[c2])), (float(v2[c1]), float(v2[c2]))])
    t2 = _ensure_ccw_2d([(float(u0[c1]), float(u0[c2])), (float(u1[c1]), float(u1[c2])), (float(u2[c1]), float(u2[c2]))])
    clipped = _sutherland_hodgman_clip(t1, t2)
    return _poly_area_2d(clipped) > 1e-10


def _tri_tri_intersect_non_adj(v0, v1, v2, u0, u1, u2):
    for p, q in ((v0, v1), (v1, v2), (v2, v0)):
        if _seg_tri_strict_intersect(p, q, u0, u1, u2):
            return True
    for p, q in ((u0, u1), (u1, u2), (u2, u0)):
        if _seg_tri_strict_intersect(p, q, v0, v1, v2):
            return True
    return _coplanar_tris_overlap(v0, v1, v2, u0, u1, u2)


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


def audit_welded_si_and_connectivity(bm_weld):
    """
    Uses BVH + exact Moller-Trumbore + coplanar check on every welded shell to verify:
      - same_shell_non_adj == 0
      - same_shell_shared1v == 0
      - shell_contact_components == 1
      - max_shell_gap_m == 0.0
    """
    from mathutils.bvhtree import BVHTree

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

    # 1. Exact BVH + Moller-Trumbore + coplanar same-shell self-intersection check!
    same_shell_non_adj = 0
    same_shell_shared1v = 0
    bad_shells = []
    for si, sfaces in enumerate(shell_faces):
        local_tris = [tuple(wfaces[fi]) for fi in sfaces]
        # Build BVHTree for this shell
        bvh = BVHTree.FromPolygons([Vector(p) for p in wpos], local_tris, epsilon=1e-6)
        pairs = bvh.overlap(bvh)
        tested = set()
        sh_na = 0
        sh_s1 = 0
        for ii, jj in pairs:
            if ii >= jj:
                continue
            if (ii, jj) in tested:
                continue
            tested.add((ii, jj))
            fi = sfaces[ii]
            fj = sfaces[jj]
            vi = wfaces[fi]
            vj = wfaces[fj]
            common = set(vi) & set(vj)
            if len(common) >= 2:
                continue
            if len(common) == 0:
                if _tri_tri_intersect_non_adj(wpos[vi[0]], wpos[vi[1]], wpos[vi[2]], wpos[vj[0]], wpos[vj[1]], wpos[vj[2]]):
                    same_shell_non_adj += 1
                    sh_na += 1
            elif len(common) == 1:
                cv = next(iter(common))
                a_o = [v for v in vi if v != cv]
                b_o = [v for v in vj if v != cv]
                if (
                    _seg_tri_strict_intersect(wpos[a_o[0]], wpos[a_o[1]], wpos[cv], wpos[b_o[0]], wpos[b_o[1]])
                    or _seg_tri_strict_intersect(wpos[b_o[0]], wpos[b_o[1]], wpos[cv], wpos[a_o[0]], wpos[a_o[1]])
                    or _coplanar_tris_overlap(wpos[vi[0]], wpos[vi[1]], wpos[vi[2]], wpos[vj[0]], wpos[vj[1]], wpos[vj[2]])
                ):
                    same_shell_shared1v += 1
                    sh_s1 += 1
        if sh_na or sh_s1:
            bad_shells.append((si, len(sfaces), sh_na, sh_s1))

    # 2. Exact inter-shell contact graph & MST max_shell_gap_m
    n_sh = len(shell_faces)
    sh_tris = [wpos[wfaces[sf]] for sf in shell_faces]
    sh_bmin = [t.min(axis=(0, 1)) for t in sh_tris]
    sh_bmax = [t.max(axis=(0, 1)) for t in sh_tris]
    sh_bvhs = [
        BVHTree.FromPolygons([Vector(p) for p in wpos], [tuple(wfaces[fi]) for fi in sf], epsilon=1e-6)
        for sf in shell_faces
    ]

    parent = list(range(n_sh))
    def uf_find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    def uf_union(a, b):
        ra, rb = uf_find(a), uf_find(b)
        if ra != rb:
            parent[ra] = rb

    dist_mat = np.full((n_sh, n_sh), np.inf, dtype=np.float64)
    for i in range(n_sh):
        dist_mat[i, i] = 0.0
    # Pass A: exact BVH overlap + exact tri-tri intersection (fast O(pairs with overlapping AABB))
    for i in range(n_sh):
        for j in range(i + 1, n_sh):
            gap_vec = np.maximum(0.0, np.maximum(sh_bmin[i] - sh_bmax[j], sh_bmin[j] - sh_bmax[i]))
            lb = float(np.linalg.norm(gap_vec))
            if lb > 1e-6:
                continue
            ov = sh_bvhs[i].overlap(sh_bvhs[j])
            hit = False
            for a, b in ov:
                if _tri_tri_intersect_non_adj(*sh_tris[i][a], *sh_tris[j][b]):
                    hit = True
                    break
            if hit:
                dist_mat[i, j] = dist_mat[j, i] = 0.0
                uf_union(i, j)

    # Pass B: only if >1 components remain, compute exact inter-component triangle-triangle distances!
    roots = {uf_find(i) for i in range(n_sh)}
    if len(roots) > 1:
        for i in range(n_sh):
            for j in range(i + 1, n_sh):
                if uf_find(i) == uf_find(j):
                    continue
                gap_vec = np.maximum(0.0, np.maximum(sh_bmin[i] - sh_bmax[j], sh_bmin[j] - sh_bmax[i]))
                lb = float(np.linalg.norm(gap_vec))
                if lb > 0.08:
                    dist_mat[i, j] = dist_mat[j, i] = lb
                    continue
                ti, tj = sh_tris[i], sh_tris[j]
                imin, imax = ti.min(axis=1), ti.max(axis=1)
                jmin, jmax = tj.min(axis=1), tj.max(axis=1)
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
                if best <= 1e-6:
                    uf_union(i, j)

    comp_map: dict[int, list[int]] = {}
    for i in range(n_sh):
        comp_map.setdefault(uf_find(i), []).append(i)
    comps = list(comp_map.values())

    # Exact MST max_shell_gap_m across all components (0.0 if single contact component!)
    if len(comps) == 1:
        max_gap = 0.0
    else:
        n_c = len(comps)
        in_tree = {0}
        max_gap = 0.0
        while len(in_tree) < n_c:
            best_e = np.inf; best_n = -1
            for ci in in_tree:
                for cj in range(n_c):
                    if cj not in in_tree:
                        d_ij = min(float(dist_mat[u, v]) for u in comps[ci] for v in comps[cj])
                        if d_ij < best_e:
                            best_e = d_ij; best_n = cj
            in_tree.add(best_n)
            max_gap = max(max_gap, float(best_e))

    return {
        "same_shell_non_adj": same_shell_non_adj,
        "same_shell_shared1v": same_shell_shared1v,
        "bad_shells": bad_shells,
        "shell_contact_components": len(comps),
        "max_shell_gap_m": round(max_gap, 6),
        "floating_components_detail": [
            {
                "shell_count": len(c),
                "tris": sum(len(shell_faces[s]) for s in c),
                "centroid": [round(float(x), 4) for x in np.concatenate([sh_tris[s].reshape(-1, 3) for s in c]).mean(axis=0)],
            }
            for c in comps
        ] if len(comps) > 1 else [],
    }


# ---------------------------------------------------------------------------
# Fresh GLB Re-Import Audit + Mandatory 4x2 Color & Rec.709 Grayscale Preview Sheet
# ---------------------------------------------------------------------------
def to_rec709_gray(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1))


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
    si_audit = audit_welded_si_and_connectivity(bm_weld)

    bm_raw.free()
    bm_weld.free()

    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    root_node_name = glb_doc.get("nodes", [{}])[0].get("name") if glb_doc.get("nodes") else None
    mat_list = glb_doc.get("materials", [])
    mat_names = [m.get("name") for m in mat_list]
    alpha_modes = [m.get("alphaMode", "OPAQUE") for m in mat_list]
    embedded_images = len(glb_doc.get("images", []))

    tri_delta_pct = round((raw_tris - ORIG_RAW_TRIS) / ORIG_RAW_TRIS * 100.0, 2)

    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "root_node_name": root_node_name,
        "triangles": raw_tris,
        "raw_gltf_vertices": raw_verts,
        "raw_gltf_connected_shells": raw_shells,
        "welded_1e5_vertices": welded_verts,
        "welded_1e5_triangles": welded_tris,
        "welded_1e5_connected_shells": welded_shells,
        "materials": len(mat_names),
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
        "opposing_mean_vn": raw_nrm["opposing_mean_vn"],
        "opposing_any_corner": raw_nrm["opposing_any_corner"],
        "min_dot_mean_vn_gn": raw_nrm["min_dot_mean_vn_gn"],
        "min_dot_corner_vn_gn": raw_nrm["min_dot_corner_vn_gn"],
        "check_sculpt_mjs": check_sculpt_out,
        "comparison_vs_original": {
            "source_pack": "attic.glb (/tmp/thornwail_original.blend)",
            "original_triangles": ORIG_RAW_TRIS,
            "new_triangles": raw_tris,
            "triangle_delta_pct": tri_delta_pct,
            "original_strict_crossings_approx": ORIG_STRICT_CROSSINGS,
            "new_same_shell_non_adj": si_audit["same_shell_non_adj"],
            "new_same_shell_shared1v": si_audit["same_shell_shared1v"],
            "original_bbox_size_blender_xyz": ORIG_BBOX_SIZE,
            "new_bbox_size_blender_xyz": [round(x, 5) for x in dims],
        },
    }

    # STRICT MANDATORY ZERO-DEFECT TECHNICAL GATES
    assert root_node_name == MODEL_ID, f"Expected root_node_name == {MODEL_ID!r}, got {root_node_name!r}"
    assert 3200 <= raw_tris <= 4600, f"Triangle count {raw_tris} outside 3200..4600 target!"
    assert raw_nrm["opposing_mean_vn"] == 0, f"OPPOSING MEAN VN: {raw_nrm}"
    assert raw_nrm["opposing_any_corner"] == 0, f"OPPOSING ANY CORNER: {raw_nrm}"
    assert uv_audit["exact_uv_intersections"] == 0, f"UV OVERLAPS: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"ZERO AREA UV TRIS: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVS: {uv_audit}"
    assert nm_edges == 0, f"Non-manifold welded edges: {nm_edges}"
    assert bnd_edges == 0, f"Boundary welded edges: {bnd_edges}"
    assert wire_edges == 0, f"Wire welded edges: {wire_edges}"
    assert degen_faces == 0, f"Degenerate faces: {degen_faces}"
    assert loose_verts == 0, f"Loose verts: {loose_verts}"
    assert inward_shells == 0, f"Inward shells: {inward_shells}"
    assert si_audit["same_shell_non_adj"] == 0, f"SAME-SHELL NON-ADJ SI: {si_audit}"
    assert si_audit["same_shell_shared1v"] == 0, f"SAME-SHELL SHARED-1V SI: {si_audit}"
    assert si_audit["shell_contact_components"] == 1, f"FLOATING SHELLS: {si_audit}"
    assert si_audit["max_shell_gap_m"] == 0.0, f"SHELL GAP > 0: {si_audit}"
    assert len(mat_names) == 1 and mat_names[0] == MATERIAL_NAME, f"Unexpected materials: {mat_names}"
    assert alpha_modes == ["OPAQUE"], f"Expected OPAQUE material, got {alpha_modes}"
    assert embedded_images == 3, f"Expected 3 embedded PNGs (albedo/orm/normal), got {embedded_images}"
    assert any(ex.get("model") == MODEL_ID and ex.get("study") == STUDY_ID for ex in node_extras), f"Missing extras: {node_extras}"

    # -------------------------------------------------------------------------
    # Mandatory 4x2 Cycles CPU Khronos PBR Neutral Preview Sheet (`preview_side_3q.png`)
    #   Col 1: Gallery Ref `thornwail.jpg`
    #   Col 2: Matched Full-Toy 3/4 Portrait
    #   Col 3: Pure Side Profile (+90 deg)
    #   Col 4: Front Close-Up (Screaming Mask, High Red Thorns & Shaded Bramble Leaves)
    #   Top Row: Color  |  Bottom Row: Rec.709 Grayscale
    # -------------------------------------------------------------------------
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
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        # Neutral mid-gray backdrop matching thornwail.jpg (~#727272)
        bg.inputs["Color"].default_value = (0.20, 0.20, 0.21, 1.0)
        bg.inputs["Strength"].default_value = 0.95

    def add_light(name, loc, rot_deg, energy, size=1.2, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type="AREA")
        ld.energy = energy
        ld.color = color
        ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lo)

    add_light("Key",  ( 1.25, -1.65, 1.55), (52, 0,  36), 125.0, size=1.2, color=(1.00, 0.98, 0.96))
    add_light("Fill", (-1.50, -1.15, 0.95), (65, 0, -52),  60.0, size=1.6, color=(0.90, 0.93, 1.00))
    add_light("Rim",  (-0.55,  1.65, 1.40), (122, 0, 162), 95.0, size=1.1, color=(1.00, 0.95, 0.92))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=50.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    r_cam = 1.44
    yaw_ref = math.radians(30.0)
    views = [
        ("2. b4 Matched 3/4 Portrait",
         (r_cam * math.sin(yaw_ref), -r_cam * math.cos(yaw_ref), 0.54), (-0.01, 0.00, 0.45), 46.0),
        ("3. b4 Pure Side Profile (+90 deg)",
         (1.52, 0.00, 0.47), (0.00, 0.00, 0.45), 46.0),
        ("4. b4 Front Close-Up (Mask, Thorns & Leaves)",
         (0.32, -0.88, 0.72), (-0.06, 0.01, 0.68), 50.0),
    ]

    color_panels = []
    # Panel 0: Reference plate
    ref_im = Image.open(REF_IMG_PATH).convert("RGB").resize((512, 512), Image.Resampling.LANCZOS)
    color_panels.append(("1. Ref Plate: thornwail.jpg", ref_im))

    for i, (label, loc, tgt, lens) in enumerate(views):
        tmp_path = OUT_DIR / f"_tmp_view_{i}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        im = Image.open(tmp_path).convert("RGB")
        color_panels.append((label, im))
        tmp_path.unlink(missing_ok=True)

    # Compose 4x2 sheet (2048 x 1072): header bar (24px) + 512px image per row!
    hdr_h = 24
    cell_w, cell_h = 512, 512 + hdr_h
    sheet = Image.new("RGB", (cell_w * 4, cell_h * 2), (26, 28, 32))
    draw = ImageDraw.Draw(sheet)

    for col_i, (label, im) in enumerate(color_panels):
        x0 = col_i * cell_w
        # Top row: Color
        draw.rectangle([x0, 0, x0 + cell_w, hdr_h], fill=(22, 24, 28))
        draw.text((x0 + 8, 6), label, fill=(235, 232, 224))
        sheet.paste(im, (x0, hdr_h))

        # Bottom row: Rec.709 Grayscale
        y0 = cell_h
        draw.rectangle([x0, y0, x0 + cell_w, y0 + hdr_h], fill=(22, 24, 28))
        draw.text((x0 + 8, y0 + 6), f"{label} [Rec.709 Gray]", fill=(210, 212, 216))
        sheet.paste(to_rec709_gray(im), (x0, y0 + hdr_h))

    sheet.save(out_png_path)
    return metrics


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Building clean low-poly opaque Thornwail (thornwail_b4) mesh...")
    builder = ThornwailBuilder()
    head_c, head_r = builder.add_screaming_mask_head()
    torso_c, torso_r = builder.add_torso_ribs_and_sternum()
    builder.add_high_red_thorn_crest(head_c, torso_c)
    builder.add_deeply_shaded_bramble_leaves(head_c, head_r)
    builder.add_bramble_cage_and_spirals(head_c, head_r, torso_c, torso_r)
    builder.add_striped_arms_and_spiked_fists()
    builder.add_striped_legs_and_clawed_feet()

    obj, shell_meta = builder.build_blender_object()
    print(f"      Built {len(shell_meta)} sub-shells ({sum(s['tris'] for s in shell_meta)} pre-audit tris)")

    print("[2/5] Painting 3 x 1024x1024 OPAQUE PBR textures (albedo, ORM, normal)...")
    albedo_path, orm_path, normal_path = paint_pbr_textures(builder.painted_boxes)
    build_pbr_material(obj, albedo_path, orm_path, normal_path)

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

    print("[5/5] Fresh GLB re-import zero-defect audit + 4x2 Cycles Khronos PBR Neutral preview...")
    preview_path = OUT_DIR / "preview_side_3q.png"
    metrics = audit_and_render_from_reimported_glb(glb_path, preview_path, check_sculpt_out)

    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))
    print("Done! Preview saved to:", preview_path)


if __name__ == "__main__":
    main()
