#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Festival Herald (festival_herald, Gallery #305, Prize-Acts, `scenery/loop.glb`)

Joyful folk-festival masquerade sprite topped by an oversized tilted papier-mache / painted-wood smiling
mask disc with TRUE 3D through-cutout eyes and wide D-shaped grin (rimmed in a warm golden-amber glow and
decorated with hand-painted mulberry-plum radial petal starbursts and scalloped border ticks over antique
parchment cream). Arms fling joyfully upward into iconic 3-blade flaring fan-paddle hands, torso drapes
in a scalloped shoulder capelet and 2-tier pleated festival skirt fringed with 28 beaded wooden tassels,
waist is encircled by a braided sash bearing 8 ribbed glowing fiery-orange festival lantern gourds, and
banded legs strike a prancing one-footed dance pose in sharp angular wedge jester shoes grounded on Z = 0.0.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `festival_herald`:
  - Target budget: 1,600–2,400 tris (~57–70% reduction from 5,508 raw tris!)
  - 1 OPAQUE PBR material (`M_FestivalHerald`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "festival_herald"
  - Extras: {"model": "festival_herald", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

import json
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.geometry import tessellate_polygon
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/festival_herald"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/festival_herald.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "festival_herald"
DISPLAY_NAME = "Festival Herald"
GALLERY_ID = 305
COLLECTION = "Prize-Acts"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_FestivalHerald"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5508
ORIG_PACKED_TRIS = 5508
ORIG_MAX_M = 0.619
ORIG_DIMS_BLENDER = [1.0, 0.63601, 0.95401]
TEX_SIZE = 1024

# Exact 2D cutout parameters shared between geometry and UV starburst painter!
DISC_RX = 0.340
DISC_RY = 0.268
DISC_THICK = 0.038
EYE_R_C = (-0.098, 0.068)
EYE_L_C = ( 0.096, 0.072)
EYE_RX, EYE_RY = 0.052, 0.044
SMILE_CX, SMILE_TOP_Y, SMILE_BOT_Y, SMILE_HW = 0.000, 0.004, -0.126, 0.104


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >= 14px Gutters for 6px Dilation)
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
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0072,
    meta_fn=None,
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
        meta = {"index": i}
        if meta_fn is not None:
            meta.update(meta_fn(i))
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], pad_px: int = 6):
    """Mathematically assert ZERO pixel overlap between any pair of UV islands even AFTER 6px dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - pad_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - pad_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + pad_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        ni, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            nj, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and bx0 < ax1 and ay0 < by1 and by0 < ay1:
                raise AssertionError(
                    f"Dilated UV gutter overlap ({pad_px}px) between {ni} {(ax0,ay0,ax1,ay1)} and {nj} {(bx0,by0,bx1,by1)}"
                )


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Outward-Wound, Zero Repeated Edges)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(
        self, name: str, role: str, local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect | None, smooth_flags: list[bool] | bool = True,
    ):
        self._verify_consistent_manifold(name, local_tris)

        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has degenerate/zero volume ({vol})!"

        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            if abs(va.z) < 1e-6 and abs(vb.z) < 1e-6 and abs(vc.z) < 1e-6:
                n = (vb - va).cross(vc - va)
                assert n.z < -1e-12, f"Shell {name} has inward flat-sole cap (nz={n.z})!"

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            if rect is not None:
                self.face_uvs.append((
                    rect.map_uv(ua[0], ua[1]),
                    rect.map_uv(ub[0], ub[1]),
                    rect.map_uv(uc[0], uc[1]),
                ))
            else:
                self.face_uvs.append((ua, ub, uc))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": (
                [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)]
                if rect is not None else "multi_rect"
            ),
        })

    def add_cutout_disc(
        self,
        name: str,
        role: str,
        center,
        rot_euler,
        thickness: float,
        outer_2d: list[tuple[float, float]],
        holes_2d: list[list[tuple[float, float]]],
        r_front: AtlasRect,
        r_back: AtlasRect,
        r_outer_rim: AtlasRect,
        r_hole_glow: AtlasRect,
        rx_norm: float,
        ry_norm: float,
    ):
        """
        Builds a 100% watertight, genus-K, outward-wound 3D disc with real through-cutout holes!
        Front, back, outer rim, and glowing inner cutout walls map to 4 disjoint verified AtlasRects.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        ht = 0.5 * thickness

        loops_v = [[Vector((x, y, 0.0)) for (x, y) in outer_2d]]
        for h in holes_2d:
            loops_v.append([Vector((x, y, 0.0)) for (x, y) in h])

        tris_2d = tessellate_polygon(loops_v)
        all_2d = [p for lp in loops_v for p in lp]
        n = len(all_2d)

        # Normalize front/back orientation strictly CCW (+Z normal)
        ccw_tris = []
        for a, b, cc in tris_2d:
            va, vb, vc = all_2d[a], all_2d[b], all_2d[cc]
            area = (vb.x - va.x) * (vc.y - va.y) - (vb.y - va.y) * (vc.x - va.x)
            if area < 0.0:
                ccw_tris.append((a, cc, b))
            else:
                ccw_tris.append((a, b, cc))

        verts = []
        # 0..n-1: front (+ht), n..2n-1: back (-ht)
        for p in all_2d:
            verts.append(c + (R @ Vector((p.x, p.y,  ht))))
        for p in all_2d:
            verts.append(c + (R @ Vector((p.x, p.y, -ht))))

        def uv_face(rect: AtlasRect, p: Vector, flip_x: bool = False):
            ux = 0.5 + ((-p.x if flip_x else p.x) / (2.0 * rx_norm)) * 0.92
            vy = 0.5 + (p.y / (2.0 * ry_norm)) * 0.92
            return rect.map_uv(ux, vy)

        tris, uvs = [], []
        # Front cap (+Z)
        for a, b, cc in ccw_tris:
            tris.append((a, b, cc))
            uvs.append((
                uv_face(r_front, all_2d[a], False),
                uv_face(r_front, all_2d[b], False),
                uv_face(r_front, all_2d[cc], False),
            ))
        # Back cap (-Z)
        for a, b, cc in ccw_tris:
            tris.append((n + a, n + cc, n + b))
            uvs.append((
                uv_face(r_back, all_2d[a], True),
                uv_face(r_back, all_2d[cc], True),
                uv_face(r_back, all_2d[b], True),
            ))

        # Side walls: loop 0 = outer rim, loops 1..K = inner cutout glow walls
        offset = 0
        n_holes = max(1, len(holes_2d))
        for li, lp in enumerate(loops_v):
            m = len(lp)
            is_outer = (li == 0)
            w_rect = r_outer_rim if is_outer else r_hole_glow
            for i in range(m):
                u_idx = offset + i
                v_idx = offset + ((i + 1) % m)
                if is_outer:
                    su0 = 0.02 + 0.96 * (i / m)
                    su1 = 0.02 + 0.96 * ((i + 1) / m)
                    sv0, sv1 = 0.06, 0.94
                else:
                    # Disjoint horizontal band per hole inside r_hole_glow so zero UV overlap!
                    h_idx = li - 1
                    band_h = 0.94 / n_holes
                    sv0 = 0.03 + h_idx * band_h + 0.02
                    sv1 = 0.03 + (h_idx + 1) * band_h - 0.02
                    su0 = 0.02 + 0.96 * (i / m)
                    su1 = 0.02 + 0.96 * ((i + 1) / m)

                # Front face uses directed edge u_idx -> v_idx, so wall uses v_idx -> u_idx
                tris.append((v_idx, u_idx, n + u_idx))
                uvs.append((
                    w_rect.map_uv(su1, sv1),
                    w_rect.map_uv(su0, sv1),
                    w_rect.map_uv(su0, sv0),
                ))
                tris.append((v_idx, n + u_idx, n + v_idx))
                uvs.append((
                    w_rect.map_uv(su1, sv1),
                    w_rect.map_uv(su0, sv0),
                    w_rect.map_uv(su1, sv0),
                ))
            offset += m

        self._add_shell(name, role, verts, tris, uvs, rect=None, smooth_flags=False)

    def add_ring_stack(
        self, name: str, role: str, rings: list[list[Vector]],
        start_cap: Vector, end_cap: Vector, rect: AtlasRect,
        side_smooth: bool = True, cap_smooth: bool = False, uv_along_u: bool = True,
    ):
        n_rings = len(rings)
        n_seg = len(rings[0])
        verts = [Vector(start_cap)]
        ring_ids = []
        for ring in rings:
            row = []
            for p in ring:
                row.append(len(verts))
                verts.append(Vector(p))
            ring_ids.append(row)
        end_idx = len(verts)
        verts.append(Vector(end_cap))

        tris, uvs, sm = [], [], []

        def map_st(s_val, t_val):
            return (s_val, t_val) if uv_along_u else (t_val, s_val)

        r0 = ring_ids[0]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((0, r0[jn], r0[j]))
            uvs.append((map_st(0.02, 0.5 * (t0 + t1)), map_st(0.08, t1), map_st(0.08, t0)))
            sm.append(cap_smooth)

        for ri in range(n_rings - 1):
            sa = 0.08 + 0.84 * (ri / (n_rings - 1))
            sb = 0.08 + 0.84 * ((ri + 1) / (n_rings - 1))
            ra, rb = ring_ids[ri], ring_ids[ri + 1]
            for j in range(n_seg):
                jn = (j + 1) % n_seg
                t0 = 0.02 + 0.96 * (j / n_seg)
                t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append((map_st(sa, t0), map_st(sa, t1), map_st(sb, t1)))
                sm.append(side_smooth)
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append((map_st(sa, t0), map_st(sb, t1), map_st(sb, t0)))
                sm.append(side_smooth)

        rl = ring_ids[-1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((end_idx, rl[j], rl[jn]))
            uvs.append((map_st(0.98, 0.5 * (t0 + t1)), map_st(0.92, t0), map_st(0.92, t1)))
            sm.append(cap_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_sphere(
        self, name: str, role: str, center, radius: float, segs: int, rings: int,
        rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        ring_list = []
        for r in range(1, rings):
            phi = math.pi * (1.0 - r / rings)
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_list.append(row)

        start_cap = xf(Vector((0.0, 0.0, -1.0)))
        end_cap   = xf(Vector((0.0, 0.0,  1.0)))
        self.add_ring_stack(
            name, role, ring_list, start_cap, end_cap, rect,
            side_smooth=smooth, cap_smooth=smooth, uv_along_u=False,
        )

    def add_torus(
        self, name: str, role: str, center, major_r: float, minor_r: float,
        segs_u: int, segs_v: int, rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0),
        smooth: bool = True, minor_scale_z: float = 1.0,
    ):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = math.pi * 0.5 + 2.0 * math.pi * (i / segs_u)
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * (j / segs_v) + math.pi / segs_v
                rr = major_r + minor_r * math.cos(ph)
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * minor_scale_z * math.sin(ph) * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)

        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0 = 0.02 + 0.96 * (i / segs_u)
            u1 = 0.02 + 0.96 * ((i + 1) / segs_u)
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0 = 0.02 + 0.96 * (j / segs_v)
                v1 = 0.02 + 0.96 * ((j + 1) / segs_v)
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_tube(
        self, name: str, role: str, points: list, radii: list,
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = True, cap_scale: float = 0.72, super_power: float = 0.92,
        flat_bottom_z: float = None, uv_along_u: bool = True,
    ):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()
                if t.length < 1e-6:
                    t = pts[i + 1] - pts[i]
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.92:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, npv, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ npv).normalized()
            else:
                ni = npv.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        def ring_at(pt, ni, bi, rx, ry, sc=1.0):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg) + math.pi / n_seg
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx * sc
                py = math.copysign(abs(st) ** super_power, st) * ry * sc
                v = pt + ni * px + bi * py
                if flat_bottom_z is not None and v.z < flat_bottom_z:
                    v = Vector((v.x, v.y, flat_bottom_z))
                row.append(v)
            return row

        rings = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rx, ry = rxy[i]
            rings.append(ring_at(pts[i], ni, bi, rx, ry, 1.0))

        t_s, _, _ = frames[0]
        t_e, _, _ = frames[-1]
        start_cap = pts[0] - t_s * (min(rxy[0]) * cap_scale)
        end_cap   = pts[-1] + t_e * (min(rxy[-1]) * cap_scale)
        if flat_bottom_z is not None:
            start_cap = Vector((start_cap.x, start_cap.y, max(flat_bottom_z, start_cap.z)))
            end_cap   = Vector((end_cap.x, end_cap.y, max(flat_bottom_z, end_cap.z)))

        self.add_ring_stack(
            name, role, rings, start_cap, end_cap, rect,
            side_smooth=side_smooth, cap_smooth=False, uv_along_u=uv_along_u,
        )


# ---------------------------------------------------------------------------
# Build Festival Herald Geometry (~1,950 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_festival_herald_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.61 -> 0.99): Cutout Smiling Mask Disc (Front Starburst, Back Folk Sunburst, Outer Rim, Glowing Inner Walls)
    r_disc_front = AtlasRect("disc_front", "disc_front", 0.012, 0.622, 0.455, 0.986)
    r_disc_back  = AtlasRect("disc_back",  "disc_back",  0.474, 0.622, 0.808, 0.986)
    r_disc_rim   = AtlasRect("disc_rim",   "disc_rim",   0.826, 0.812, 0.988, 0.986)
    r_disc_glow  = AtlasRect("disc_glow",  "disc_glow",  0.826, 0.622, 0.988, 0.794)
    atlas.extend([r_disc_front, r_disc_back, r_disc_rim, r_disc_glow])

    # Row 2 (v: 0.36 -> 0.60): Capelet, Upper Skirt, Lower Skirt, Torso, Neck, Waistband
    r_capelet = AtlasRect("capelet",     "pleated_garment", 0.012, 0.486, 0.280, 0.600)
    r_skirt_u = AtlasRect("skirt_upper", "pleated_garment", 0.298, 0.486, 0.640, 0.600)
    r_skirt_l = AtlasRect("skirt_lower", "pleated_garment", 0.658, 0.486, 0.988, 0.600)

    r_torso   = AtlasRect("torso",       "pleated_garment", 0.012, 0.365, 0.215, 0.468)
    r_neck    = AtlasRect("neck",        "banded_limb",     0.233, 0.365, 0.380, 0.468)
    r_waist   = AtlasRect("waist_band",  "waist_sash",      0.398, 0.365, 0.620, 0.468)
    limb_rects = build_grid_rects("limb", "banded_limb", 6, 3, 2, 0.634, 0.358, 0.992, 0.474, pad=0.0072)
    # limb_rects: 0=arm_r, 1=arm_l, 2=leg_r, 3=leg_l, 4=shoe_r, 5=shoe_l
    limb_rects[4].role = "jester_shoe"
    limb_rects[5].role = "jester_shoe"
    atlas.extend([r_capelet, r_skirt_u, r_skirt_l, r_torso, r_neck, r_waist] + limb_rects)

    # Row 3 (v: 0.18 -> 0.345): 8 Glowing Orange Lantern Gourds + 6 Fan-Paddle Blades + 2 Wrist Hubs
    lantern_rects = build_grid_rects("lantern", "orange_lantern", 8, 4, 2, 0.005, 0.178, 0.515, 0.348, pad=0.0072)
    fan_rects     = build_grid_rects("fan",     "fan_paddle",     8, 4, 2, 0.528, 0.178, 0.995, 0.348, pad=0.0072)
    # fan_rects[0..5] = 6 splayed fan-paddle blades, fan_rects[6..7] = 2 wrist hubs
    fan_rects[6].role = "banded_limb"
    fan_rects[7].role = "banded_limb"
    atlas.extend(lantern_rects + fan_rects)

    # Row 4 (v: 0.004 -> 0.168): 28 Hanging Beaded Fringe Tassels (14 cols x 2 rows!)
    tassel_rects = build_grid_rects("tassel", "beaded_tassel", 28, 14, 2, 0.004, 0.004, 0.996, 0.168, pad=0.0072)
    atlas.extend(tassel_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. OVERSIZED TILTED CUTOUT SMILING MASK DISC (TRUE 3D EYE + SMILE HOLES!)
    # -----------------------------------------------------------------------
    def make_oval(cx, cy, rx, ry, n, ccw=True):
        pts = []
        for i in range(n):
            a = 2.0 * math.pi * (i / n)
            if not ccw:
                a = -a
            pts.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
        return pts

    outer_2d = make_oval(0.0, 0.0, DISC_RX, DISC_RY, 14, ccw=True)
    eye_r_2d = make_oval(EYE_R_C[0], EYE_R_C[1], EYE_RX, EYE_RY, 8, ccw=False)
    eye_l_2d = make_oval(EYE_L_C[0], EYE_L_C[1], EYE_RX, EYE_RY, 8, ccw=False)

    # Wide joyful D-shaped smile cutout (CW in 2D): flat gently smiling top edge + deep rounded U bottom!
    smile_2d = [
        (-SMILE_HW,        SMILE_TOP_Y + 0.010),  # right corner (-X)
        (-SMILE_HW * 0.45, SMILE_TOP_Y + 0.001),
        ( 0.0,             SMILE_TOP_Y - 0.002),  # center upper lip
        ( SMILE_HW * 0.45, SMILE_TOP_Y + 0.001),
        ( SMILE_HW,        SMILE_TOP_Y + 0.010),  # left corner (+X)
        ( SMILE_HW * 0.86, SMILE_BOT_Y * 0.46),
        ( SMILE_HW * 0.50, SMILE_BOT_Y * 0.86),
        ( 0.0,             SMILE_BOT_Y),          # bottom chin-smile apex
        (-SMILE_HW * 0.50, SMILE_BOT_Y * 0.86),
        (-SMILE_HW * 0.86, SMILE_BOT_Y * 0.46),
    ]

    # Tilt disc +46 deg around X so face normal points forward (-Y) & up (+Z), + subtle playful -4 deg Y roll!
    disc_tilt_x = math.radians(46.0)
    disc_roll_y = math.radians(-4.0)
    # Place disc so solid lower chin margin (local y_d = -0.188, well below smile bottom -0.126!) sits directly on neck top!
    disc_rot = Euler((disc_tilt_x, disc_roll_y, 0.0), "XYZ").to_matrix()
    neck_anchor_world = Vector((0.0, -0.008, 0.728))
    disc_center = neck_anchor_world - (disc_rot @ Vector((0.0, -0.188, 0.0)))

    mb.add_cutout_disc(
        "head_disc", "disc_front",
        center=disc_center,
        rot_euler=(disc_tilt_x, disc_roll_y, 0.0),
        thickness=DISC_THICK,
        outer_2d=outer_2d,
        holes_2d=[eye_r_2d, eye_l_2d, smile_2d],
        r_front=r_disc_front,
        r_back=r_disc_back,
        r_outer_rim=r_disc_rim,
        r_hole_glow=r_disc_glow,
        rx_norm=DISC_RX,
        ry_norm=DISC_RY,
    )

    # -----------------------------------------------------------------------
    # 2. NECK, SCALLOPED SHOULDER CAPELET, TORSO, WAISTBAND & 2-TIER PLEATED SKIRT
    # -----------------------------------------------------------------------
    def add_pleated_cone(name, role, z_bot, z_top, r_bot, r_top, n_seg, rect, wave_amp=0.007, thick_lip=0.011):
        """Crisp faceted festival garment tier with subtle scalloped hem wave and thick solid lip."""
        st = [
            (z_bot + thick_lip, r_bot * 0.72, 0.0),       # tucked underside recess
            (z_bot,             r_bot,        wave_amp),   # flared scalloped outer hem
            (0.5 * (z_bot + z_top), 0.52 * r_bot + 0.48 * r_top, wave_amp * 0.45),
            (z_top,             r_top,        0.0),        # upper collar/waist
        ]
        rings = []
        for zi, ri, wa in st:
            row = []
            for s in range(n_seg):
                th = math.pi * 0.5 + 2.0 * math.pi * (s / n_seg)
                scallop = 1.0 + (wa / max(ri, 0.01)) * (1.0 if (s % 2 == 0) else -0.6)
                row.append(Vector((math.cos(th) * ri * scallop, math.sin(th) * ri * scallop, zi)))
            rings.append(row)
        mb.add_ring_stack(
            name, role, rings,
            start_cap=Vector((0.0, 0.0, z_bot + thick_lip + 0.006)),
            end_cap=Vector((0.0, 0.0, z_top + 0.012)),
            rect=rect, side_smooth=False, cap_smooth=False, uv_along_u=False,
        )

    # Slender neck anchored cleanly into solid chin margin of head_disc!
    neck_pts = [
        Vector((0.0,  0.000, 0.625)),
        Vector((0.0, -0.004, 0.680)),
        Vector((0.0, -0.008, 0.730)),
    ]
    mb.add_loft_tube(
        "neck", "banded_limb", neck_pts, [0.038, 0.027, 0.032], n_seg=8,
        rect=r_neck, up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.86,
    )

    # Shoulder Capelet
    add_pleated_cone("capelet", "pleated_garment", z_bot=0.576, z_top=0.654, r_bot=0.132, r_top=0.044, n_seg=10, rect=r_capelet, wave_amp=0.008)

    # Slim Tapered Torso Bodice connecting capelet down into waist & skirts
    torso_st = [
        (0.422, 0.092),
        (0.482, 0.070),
        (0.548, 0.060),
        (0.614, 0.056),
    ]
    t_rings = []
    for tz, tr in torso_st:
        t_rings.append([
            Vector((math.cos(math.pi * 0.5 + 2.0 * math.pi * (s / 8)) * tr,
                    math.sin(math.pi * 0.5 + 2.0 * math.pi * (s / 8)) * tr, tz))
            for s in range(8)
        ])
    mb.add_ring_stack(
        "torso", "pleated_garment", t_rings,
        start_cap=Vector((0.0, 0.0, 0.405)),
        end_cap=Vector((0.0, 0.0, 0.630)),
        rect=r_torso, side_smooth=False, cap_smooth=False, uv_along_u=False,
    )

    # Braided Waist Sash Torus
    mb.add_torus(
        "waist_band", "waist_sash", (0.0, 0.0, 0.464), major_r=0.100, minor_r=0.019,
        segs_u=12, segs_v=4, rect=r_waist, scale_xyz=(1.02, 1.02, 1.15), smooth=False,
    )

    # Upper & Lower Flared Pleated Skirt Tiers (leaving generous leg room below!)
    add_pleated_cone("skirt_upper", "pleated_garment", z_bot=0.330, z_top=0.448, r_bot=0.184, r_top=0.098, n_seg=10, rect=r_skirt_u, wave_amp=0.010)
    add_pleated_cone("skirt_lower", "pleated_garment", z_bot=0.242, z_top=0.365, r_bot=0.224, r_top=0.130, n_seg=10, rect=r_skirt_l, wave_amp=0.012)

    # -----------------------------------------------------------------------
    # 3. EIGHT BIG CHUNKY RIBBED GLOWING FIERY-ORANGE FESTIVAL LANTERN GOURDS!
    # -----------------------------------------------------------------------
    for li in range(8):
        # li=0 dead-center front (-Y), li=1,7 flanking at +/-45 deg, li=2,6 at +/-90 deg
        ang = -math.pi * 0.5 + 2.0 * math.pi * (li / 8.0)
        gx = math.cos(ang) * 0.118
        gy = math.sin(ang) * 0.118
        gz = 0.422
        mb.add_sphere(
            f"lantern_{li}", "orange_lantern", (gx, gy, gz), radius=0.056, segs=8, rings=4,
            rect=lantern_rects[li], scale_xyz=(0.98, 0.98, 0.90),
            rot_euler=(0.0, 0.0, ang + math.pi * 0.5), smooth=False,
        )

    # -----------------------------------------------------------------------
    # 4. TWENTY-EIGHT BEADED WOODEN FRINGE TASSELS (8 CAPELET + 10 UPPER + 10 LOWER)
    # -----------------------------------------------------------------------
    t_idx = 0
    tassel_tiers = [
        ("cape", 8,  0.118, 0.582, 0.072, 0.014),
        ("sku",  10, 0.172, 0.338, 0.074, 0.024),
        ("skl",  10, 0.210, 0.250, 0.076, 0.028),
    ]
    for tier_lbl, count, rad, z_root, length, splay in tassel_tiers:
        for ti in range(count):
            ang = -math.pi * 0.5 + 2.0 * math.pi * ((ti + 0.5) / count)
            ca, sa = math.cos(ang), math.sin(ang)
            st_specs = [
                (0.0,  0.0065),  # anchored inside hem
                (0.44, 0.0128),  # upper wooden bead bulge
                (0.86, 0.0138),  # lower wooden bead drop
            ]
            t_rings_i = []
            for frac, br in st_specs:
                cx_t = ca * (rad + splay * frac)
                cy_t = sa * (rad + splay * frac)
                cz_t = z_root - length * frac
                row = []
                for s in range(4):
                    th = ang + 2.0 * math.pi * (s / 4.0) + math.pi * 0.25
                    row.append(Vector((cx_t + math.cos(th) * br, cy_t + math.sin(th) * br, cz_t)))
                t_rings_i.append(row)
            mb.add_ring_stack(
                f"tassel_{tier_lbl}_{ti}", "beaded_tassel", t_rings_i,
                start_cap=Vector((ca * (rad - 0.004), sa * (rad - 0.004), z_root + 0.016)),
                end_cap=Vector((ca * (rad + splay * 1.05), sa * (rad + splay * 1.05), z_root - length * 1.00)),
                rect=tassel_rects[t_idx], side_smooth=False, cap_smooth=False, uv_along_u=False,
            )
            t_idx += 1

    # -----------------------------------------------------------------------
    # 5. JOYFUL RAISED ARMS & ICONIC CHUNKY 3-BLADE FLARING FAN-PADDLE HANDS!
    # -----------------------------------------------------------------------
    arm_configs = [
        ("r", -1, [
            Vector((-0.056,  0.000, 0.618)),
            Vector((-0.258, -0.012, 0.608)),  # crisp angular elbow
            Vector((-0.348, -0.022, 0.718)),
            Vector((-0.422, -0.030, 0.808)),  # wrist
        ], limb_rects[0], fan_rects[6], fan_rects[0:3], math.radians(132.0)),
        ("l",  1, [
            Vector(( 0.056,  0.000, 0.618)),
            Vector(( 0.258, -0.010, 0.630)),  # crisp angular elbow
            Vector(( 0.345, -0.018, 0.755)),
            Vector(( 0.415, -0.024, 0.862)),  # wrist (slightly higher joyful cheer!)
        ], limb_rects[1], fan_rects[7], fan_rects[3:6], math.radians(50.0)),
    ]
    for s_lbl, side, a_pts, r_arm, r_hub, f_rects, base_ang in arm_configs:
        mb.add_loft_tube(
            f"arm_{s_lbl}", "banded_limb", a_pts, [0.025, 0.021, 0.019, 0.022], n_seg=6,
            rect=r_arm, up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.58, super_power=0.82,
        )
        wrist = a_pts[-1]
        mb.add_sphere(
            f"palm_{s_lbl}", "banded_limb", wrist, 0.028, segs=6, rings=3,
            rect=r_hub, scale_xyz=(1.05, 0.78, 1.05), smooth=False,
        )
        # THREE Bold Chunky Flaring Rectangular Fan-Paddle Blades matching festival_herald.jpg!
        for bi, delta_deg in enumerate((-26.0, 0.0, 26.0)):
            ang = base_ang + math.radians(delta_deg)
            dir_v = Vector((math.cos(ang), -0.06, math.sin(ang))).normalized()
            p0 = wrist - dir_v * 0.008
            p1 = wrist + dir_v * 0.106
            mb.add_loft_tube(
                f"fan_{s_lbl}_{bi}", "fan_paddle", [p0, p1],
                [(0.012, 0.016), (0.013, 0.042)], n_seg=4,
                rect=f_rects[bi], up_hint=(0.0, -1.0, 0.0),
                side_smooth=False, cap_scale=0.14, super_power=0.24, uv_along_u=True,
            )

    # -----------------------------------------------------------------------
    # 6. TALL PRANCING DANCING LEGS & BOLD ANGULAR WEDGE JESTER SHOES (LEFT FOOT ON Z = 0.000!)
    # -----------------------------------------------------------------------
    # Standing Left Leg (+X side) -> Long graceful diagonal stride down to Z = 0.000!
    leg_l_pts = [
        Vector((0.052,  0.000, 0.300)),
        Vector((0.118, -0.010, 0.165)),
        Vector((0.175, -0.018, 0.044)),
    ]
    mb.add_loft_tube(
        "leg_l", "banded_limb", leg_l_pts, [0.025, 0.020, 0.017], n_seg=6,
        rect=limb_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.82,
    )
    # Grounded Left Angular Wedge Jester Shoe with explicit flat sole on Z == 0.000!
    sl_r0 = [
        Vector((0.154, -0.038, 0.000)),
        Vector((0.206, -0.038, 0.000)),
        Vector((0.206,  0.004, 0.000)),
        Vector((0.154,  0.004, 0.000)),
    ]
    sl_r1 = [
        Vector((0.154, -0.044, 0.052)),
        Vector((0.224, -0.044, 0.060)),
        Vector((0.224,  0.008, 0.060)),
        Vector((0.154,  0.008, 0.052)),
    ]
    sl_r2 = [
        Vector((0.252, -0.036, 0.102)),
        Vector((0.284, -0.036, 0.114)),
        Vector((0.284, -0.004, 0.114)),
        Vector((0.252, -0.004, 0.102)),
    ]
    mb.add_ring_stack(
        "shoe_l", "jester_shoe", [sl_r0, sl_r1, sl_r2],
        start_cap=Vector((0.180, -0.017, 0.000)),
        end_cap=Vector((0.312, -0.020, 0.140)),
        rect=limb_rects[5], side_smooth=False, cap_smooth=False, uv_along_u=True,
    )

    # Kicked-Up Right Dancing Leg (-X side) + Crisp Pointed Jester Shoe!
    leg_r_pts = [
        Vector((-0.065,  0.000, 0.300)),
        Vector((-0.180, -0.008, 0.152)),  # deep joyful kicked knee
        Vector((-0.285, -0.016, 0.276)),  # raised ankle
    ]
    mb.add_loft_tube(
        "leg_r", "banded_limb", leg_r_pts, [0.025, 0.020, 0.018], n_seg=6,
        rect=limb_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.55, super_power=0.82,
    )
    shoe_r_pts = [
        Vector((-0.278, -0.016, 0.284)),
        Vector((-0.318, -0.019, 0.228)),
        Vector((-0.354, -0.022, 0.156)),
    ]
    mb.add_loft_tube(
        "shoe_r", "jester_shoe", shoe_r_pts,
        [(0.022, 0.028), (0.024, 0.036), (0.008, 0.010)], n_seg=4,
        rect=limb_rects[4], up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.65, super_power=0.35, uv_along_u=True,
    )

    # -----------------------------------------------------------------------
    # Normalize to exact GLB contract: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y!
    # -----------------------------------------------------------------------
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
# Procedural 4 x 1024x1024 Vintage Folk Parchment, Mulberry Paint & Glowing Lantern PBR Painter
# (Clean 6px UV gutter dilation — ZERO seam bleed!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0, octaves=4):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(octaves):
        fu = freq_u * (2 ** oct_i)
        fv = freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2.0 * math.pi * fu * u + p1) * np.cos(2.0 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2.0 * math.pi * (fu * u + fv * v) + p3) * np.sin(2.0 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = 6):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact festival_herald.jpg Vintage Painted Papier-Mache / Folk Festival Palette!
    PARCH_SHADE = np.array([0.555, 0.445, 0.340], dtype=np.float32)
    PARCH_MID   = np.array([0.745, 0.630, 0.485], dtype=np.float32)
    PARCH_HI    = np.array([0.875, 0.775, 0.615], dtype=np.float32)

    PLUM_DEEP   = np.array([0.305, 0.165, 0.225], dtype=np.float32)
    PLUM_MID    = np.array([0.465, 0.260, 0.335], dtype=np.float32)
    PLUM_SOFT   = np.array([0.595, 0.360, 0.425], dtype=np.float32)

    GLOW_GOLD   = np.array([1.000, 0.875, 0.585], dtype=np.float32)
    GLOW_AMBER  = np.array([1.000, 0.700, 0.310], dtype=np.float32)

    GOURD_RIB   = np.array([0.465, 0.135, 0.030], dtype=np.float32)
    GOURD_MID   = np.array([0.925, 0.385, 0.055], dtype=np.float32)
    GOURD_HI    = np.array([1.000, 0.680, 0.145], dtype=np.float32)

    alb = np.full((H, W, 3), PARCH_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.74
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("disc_front", "disc_back"):
            # Recover exact local 2D disc coords (px, py) matching add_cutout_disc!
            px = ((lu - 0.5) / 0.92) * (2.0 * DISC_RX)
            py = ((lv - 0.5) / 0.92) * (2.0 * DISC_RY)
            rn = np.sqrt((px / DISC_RX) ** 2 + (py / DISC_RY) ** 2)
            ang = np.arctan2(py / DISC_RY, px / DISC_RX)

            # Warm hand-painted papier-mache parchment base with tactile mottled brush grain
            n_big = _smooth_noise_2d(lu, lv, seed=17 + idx * 11, freq_u=7.0, freq_v=7.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=37 + idx * 11, freq_u=18.0, freq_v=18.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=61 + idx * 11, freq_u=42.0, freq_v=42.0, octaves=3)
            grain = 0.44 * n_big + 0.36 * n_med + 0.20 * n_fin

            col = PARCH_SHADE[None, None, :] * (1.0 - grain[:, :, None]) + PARCH_MID[None, None, :] * grain[:, :, None]
            hi_p = np.clip((grain - 0.48) / 0.52, 0.0, 1.0)
            col = col * (1.0 - 0.50 * hi_p[:, :, None]) + PARCH_HI[None, None, :] * (0.50 * hi_p[:, :, None])

            # Delicate scalloped mulberry-plum folk border ring + inward ticks right along outer rim!
            border_outer = np.clip((rn - 0.915) / 0.032, 0.0, 1.0)
            ticks = (0.5 + 0.5 * np.cos(ang * 26.0)) ** 2.4
            tick_ring = np.clip((rn - (0.875 - 0.042 * ticks)) / 0.025, 0.0, 1.0) * (rn < 0.94)
            plum_mask = np.clip(border_outer * 0.85 + 0.72 * tick_ring, 0.0, 1.0)

            if rect.role == "disc_front":
                # Iconic painted mulberry-plum radial teardrop starburst petals around eyes & smile!
                petals = [
                    # Right cheek (-X) fanning starburst petals
                    (-0.215,  0.072, 0.068, 0.022,  0.22),
                    (-0.222, -0.008, 0.070, 0.024, -0.14),
                    (-0.184, -0.082, 0.064, 0.023, -0.58),
                    (-0.125, -0.142, 0.056, 0.020, -1.04),
                    # Left cheek (+X) fanning starburst petals
                    ( 0.215,  0.072, 0.068, 0.022, -0.22),
                    ( 0.222, -0.008, 0.070, 0.024,  0.14),
                    ( 0.184, -0.082, 0.064, 0.023,  0.58),
                    ( 0.125, -0.142, 0.056, 0.020,  1.04),
                    # Forehead teardrop diamond right between the two eyes!
                    ( 0.000,  0.106, 0.024, 0.052,  0.00),
                    # Soft decorative brow teardrops above the eyes
                    (-0.115,  0.175, 0.046, 0.018,  0.28),
                    ( 0.115,  0.175, 0.046, 0.018, -0.28),
                ]
                for cx_p, cy_p, rx_p, ry_p, rot_p in petals:
                    dx = px - cx_p
                    dy = py - cy_p
                    ca, sa = math.cos(rot_p), math.sin(rot_p)
                    rx_l = dx * ca + dy * sa
                    ry_l = -dx * sa + dy * ca
                    d2 = (rx_l / rx_p) ** 2 + (ry_l / ry_p) ** 2
                    pm = np.clip((1.0 - d2) * 1.9, 0.0, 1.0)
                    plum_mask = np.maximum(plum_mask, pm * 0.78)

                # Soft painterly mottled watercolor edge breakup on plum motif
                plum_mask = np.clip(plum_mask * (0.68 + 0.38 * n_med), 0.0, 1.0)
                plum_col = PLUM_MID[None, None, :] * (1.0 - grain[:, :, None]) + PLUM_SOFT[None, None, :] * grain[:, :, None]
                col = col * (1.0 - plum_mask[:, :, None]) + plum_col * plum_mask[:, :, None]

                # Warm sunlit golden-amber glowing halo hugging BOTH eyes and the wide smile cutout!
                d_er = np.sqrt(((px - EYE_R_C[0]) / EYE_RX) ** 2 + ((py - EYE_R_C[1]) / EYE_RY) ** 2)
                d_el = np.sqrt(((px - EYE_L_C[0]) / EYE_RX) ** 2 + ((py - EYE_L_C[1]) / EYE_RY) ** 2)
                s_cy = 0.5 * (SMILE_TOP_Y + SMILE_BOT_Y)
                s_ry = 0.5 * (SMILE_TOP_Y - SMILE_BOT_Y)
                d_sm = np.sqrt(((px - SMILE_CX) / SMILE_HW) ** 2 + ((py - s_cy) / s_ry) ** 2)
                h_er = np.exp(-((np.maximum(0.0, d_er - 0.94) / 0.48) ** 2))
                h_el = np.exp(-((np.maximum(0.0, d_el - 0.94) / 0.48) ** 2))
                h_sm = np.exp(-((np.maximum(0.0, d_sm - 0.92) / 0.40) ** 2))
                halo = np.clip(np.maximum(np.maximum(h_er, h_el), h_sm), 0.0, 1.0)

                col = col * (1.0 - 0.78 * halo[:, :, None]) + GLOW_GOLD[None, None, :] * (0.78 * halo[:, :, None])
                emi_f = GLOW_AMBER[None, None, :] * (0.42 * (halo ** 1.5)[:, :, None])
            else:
                # Back of the mask disc: vintage folk concentric mulberry sunburst spokes!
                spokes = (0.5 + 0.5 * np.cos(ang * 12.0)) ** 1.6
                spoke_m = spokes * np.clip((rn - 0.20) / 0.15, 0.0, 1.0) * (rn < 0.84)
                center_dot = np.clip((0.20 - rn) / 0.04, 0.0, 1.0)
                plum_mask = np.clip(np.maximum(plum_mask, np.maximum(spoke_m * 0.72, center_dot * 0.82)), 0.0, 1.0)
                plum_col = PLUM_DEEP[None, None, :] * (1.0 - grain[:, :, None]) + PLUM_MID[None, None, :] * grain[:, :, None]
                col = col * (1.0 - plum_mask[:, :, None]) + plum_col * plum_mask[:, :, None]
                emi_f = np.zeros_like(col)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 + 0.14 * grain - 0.12 * plum_mask, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 - 0.10 * hi_p, 0.62, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_med + 0.45 * n_fin - 0.22 * plum_mask, strength=2.2)
            emi[y0:y1, x0:x1] = np.clip(emi_f, 0.0, 1.0)

        elif rect.role == "disc_rim":
            n_r = _smooth_noise_2d(lu, lv, seed=79, freq_u=16.0, freq_v=8.0, octaves=3)
            edge_hi = np.exp(-(((lv - 0.90) / 0.15) ** 2)) * 0.42
            col = PLUM_DEEP[None, None, :] * (1.0 - n_r[:, :, None]) + PLUM_MID[None, None, :] * n_r[:, :, None]
            col = col * (1.0 - edge_hi[:, :, None]) + PARCH_MID[None, None, :] * edge_hi[:, :, None]
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.85
            orm[y0:y1, x0:x1, 1] = 0.80
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * n_r, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "disc_glow":
            # Warm luminous golden-cream inner cutout bevel walls around both eyes & smile!
            n_g = _smooth_noise_2d(lu, lv, seed=91, freq_u=12.0, freq_v=12.0, octaves=3)
            col = GLOW_AMBER[None, None, :] * (0.24 * (1.0 - n_g[:, :, None])) + GLOW_GOLD[None, None, :] * (0.76 + 0.24 * n_g[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.55
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(GLOW_GOLD[None, None, :] * (0.64 + 0.16 * n_g[:, :, None]), 0.0, 1.0)

        elif rect.role == "pleated_garment":
            # === VINTAGE FESTIVAL PLEATED MULBERRY-PLUM & ANTIQUE-PARCHMENT MOTTLED SKIRTS/CAPELET ===
            n_big = _smooth_noise_2d(lu, lv, seed=103 + idx * 7, freq_u=8.0, freq_v=8.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=127 + idx * 7, freq_u=28.0, freq_v=28.0, octaves=3)
            n_stripes = 10.0 if rect.name != "torso" else 8.0
            stripe_w = 0.5 + 0.5 * np.cos(2.0 * math.pi * lu * n_stripes)
            # Rich deeper mulberry-plum body with glowing antique-parchment scalloped bottom hem!
            hem_glow = np.clip((0.36 - lv) / 0.36, 0.0, 1.0)
            plum_w = np.clip(0.56 + 0.38 * stripe_w - 0.50 * hem_glow + 0.24 * (n_big - 0.5), 0.0, 1.0)
            parch_col = PARCH_SHADE[None, None, :] * (1.0 - n_big[:, :, None]) + PARCH_HI[None, None, :] * n_big[:, :, None]
            plum_col  = PLUM_DEEP[None, None, :] * (1.0 - n_fin[:, :, None]) + PLUM_MID[None, None, :] * n_fin[:, :, None]
            col = parch_col * (1.0 - plum_w[:, :, None]) + plum_col * plum_w[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * (1.0 - plum_w), 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.82
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.40 * stripe_w + 0.60 * n_fin, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "waist_sash":
            n_w = _smooth_noise_2d(lu, lv, seed=149, freq_u=16.0, freq_v=8.0, octaves=3)
            braid = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 14.0 + lv * 2.0))
            col = PLUM_DEEP[None, None, :] * (1.0 - braid[:, :, None]) + PARCH_MID[None, None, :] * (0.58 * braid[:, :, None]) + PLUM_MID[None, None, :] * (0.42 * braid[:, :, None])
            col *= (0.86 + 0.24 * n_w[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.82
            orm[y0:y1, x0:x1, 1] = 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * braid + 0.35 * n_w, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "orange_lantern":
            # === RIBBED GLOWING FIERY-ORANGE FESTIVAL PAPER/GOURD LANTERNS! ===
            n_g = _smooth_noise_2d(lu, lv, seed=167 + idx * 5, freq_u=12.0, freq_v=10.0, octaves=3)
            rib_groove = (0.5 - 0.5 * np.cos(2.0 * math.pi * lu * 8.0)) ** 3.0
            horiz = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 5.0)
            equator = np.exp(-(((lv - 0.50) / 0.36) ** 2))
            cap_plum = np.clip((lv - 0.82) / 0.08, 0.0, 1.0) + np.clip((0.14 - lv) / 0.06, 0.0, 1.0)
            cap_plum = np.clip(cap_plum, 0.0, 1.0)

            col = GOURD_MID[None, None, :] * (1.0 - 0.62 * equator[:, :, None]) + GOURD_HI[None, None, :] * (0.62 * equator[:, :, None])
            col = col * (0.90 + 0.18 * horiz[:, :, None]) * (0.92 + 0.16 * n_g[:, :, None])
            col = col * (1.0 - 0.78 * rib_groove[:, :, None]) + GOURD_RIB[None, None, :] * (0.78 * rib_groove[:, :, None])
            col = col * (1.0 - 0.85 * cap_plum[:, :, None]) + PLUM_DEEP[None, None, :] * (0.85 * cap_plum[:, :, None])

            glow_w = np.clip(equator * (1.0 - 0.82 * rib_groove) * (1.0 - cap_plum), 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.35 * rib_groove, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.40
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * horiz + 0.25 * n_g - 0.80 * rib_groove, strength=3.0)
            emi[y0:y1, x0:x1] = np.clip(np.array([1.00, 0.44, 0.05], dtype=np.float32)[None, None, :] * (0.48 * glow_w[:, :, None]), 0.0, 1.0)

        elif rect.role == "fan_paddle":
            # === ICONIC CHUNKY 3-BLADE FAN PADDLES: DEEP MULBERRY WRIST -> WARM PARCHMENT SQUARE TIP! ===
            n_f = _smooth_noise_2d(lu, lv, seed=199 + idx * 3, freq_u=10.0, freq_v=14.0, octaves=3)
            tip_grad = np.clip((lu - 0.34) / 0.55, 0.0, 1.0)
            pleat = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 5.0)
            col = PLUM_MID[None, None, :] * (1.0 - tip_grad[:, :, None]) + PARCH_HI[None, None, :] * tip_grad[:, :, None]
            col *= (0.84 + 0.24 * n_f[:, :, None] + 0.08 * pleat[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * tip_grad, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * pleat + 0.55 * n_f, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("banded_limb", "jester_shoe"):
            # === ORGANIC DAPPLED MULBERRY & ANTIQUE PARCHMENT ARMS, LEGS, NECK & JESTER SHOES ===
            n_big = _smooth_noise_2d(lu, lv, seed=223 + idx * 5, freq_u=5.0, freq_v=4.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=241 + idx * 5, freq_u=14.0, freq_v=12.0, octaves=3)
            if rect.role == "jester_shoe":
                # Dark mulberry heel fading smoothly to warm antique parchment pointed toe!
                toe_w = np.clip((lu - 0.30) / 0.54, 0.0, 1.0)
                col = PLUM_DEEP[None, None, :] * (1.0 - toe_w[:, :, None]) + PARCH_HI[None, None, :] * toe_w[:, :, None]
            else:
                # Painterly dappled warm plum with soft parchment mottling (matches festival_herald.jpg!)
                mottle = np.clip(0.32 + 0.55 * n_big + 0.25 * (n_med - 0.5), 0.0, 1.0)
                col = PLUM_DEEP[None, None, :] * (1.0 - mottle[:, :, None]) + PARCH_MID[None, None, :] * (0.68 * mottle[:, :, None]) + PLUM_SOFT[None, None, :] * (0.32 * mottle[:, :, None])
            col *= (0.86 + 0.24 * n_med[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.85
            orm[y0:y1, x0:x1, 1] = 0.78
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_big + 0.45 * n_med, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "beaded_tassel":
            # === WOODEN BEADED FRINGE TASSELS (WARM PARCHMENT-DUSTY PLUM BEADS!) ===
            n_t = _smooth_noise_2d(lu, lv, seed=251 + idx * 3, freq_u=10.0, freq_v=14.0, octaves=2)
            beads = (0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 3.0 - 0.6)) ** 1.3
            col = PLUM_DEEP[None, None, :] * (1.0 - beads[:, :, None]) + PARCH_MID[None, None, :] * beads[:, :, None]
            col *= (0.88 + 0.22 * n_t[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * beads, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.72
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * beads + 0.25 * n_t, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

    def save_rgb(arr_f, path):
        img = Image.fromarray(np.clip(arr_f * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
        img.save(path, format="PNG")

    paths = {
        "albedo":   TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm":      TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal":   TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }
    save_rgb(alb, paths["albedo"])
    save_rgb(orm, paths["orm"])
    save_rgb(nrm, paths["normal"])
    save_rgb(emi, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Single OPAQUE glTF 2.0 PBR Material Setup
# ---------------------------------------------------------------------------
def build_opaque_pbr_material(obj, tex_paths: dict[str, Path]):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (260, 0)
    bsdf.inputs["Alpha"].default_value = 1.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def load_tex(key: str, colorspace: str, loc):
        img = bpy.data.images.load(str(tex_paths[key]), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.location = loc
        return node

    t_alb = load_tex("albedo", "sRGB", (-360, 320))
    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])

    t_orm = load_tex("orm", "Non-Color", (-360, 40))
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-80, 40)
    nt.links.new(t_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    ao_node = nt.nodes.new("ShaderNodeGroup")
    ao_node.node_tree = gltf_grp
    ao_node.location = (260, 260)
    nt.links.new(sep.outputs["Red"], ao_node.inputs["Occlusion"])

    t_nrm = load_tex("normal", "Non-Color", (-360, -240))
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-40, -240)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(t_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    t_emi = load_tex("emissive", "sRGB", (-360, -520))
    nt.links.new(t_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.15

    mat.blend_method = "OPAQUE" if hasattr(mat, "blend_method") else "OPAQUE"
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def export_glb(obj, out_glb: Path):
    for o in bpy.data.objects:
        o.select_set(o == obj)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(out_glb),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
    )


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Cycles CPU · Khronos PBR Neutral · #808080 Studio + BOPIS Cart)
# ---------------------------------------------------------------------------
def _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    mix = nt.nodes.new("ShaderNodeMixShader")
    lp = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.48, 0.48, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.52
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(bg_env.outputs["Background"], mix.inputs[1])
    nt.links.new(bg_cam.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])


def _add_area_light(scene, name, loc, target, energy, size, color=(1.0, 1.0, 1.0)):
    ld = bpy.data.lights.new(name=name, type="AREA")
    ld.energy = energy
    ld.size = size
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(lo)
    lo.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return lo


def _add_camera(scene, name, loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new(name=name)
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.sensor_height = 24.0
        cd.angle_y = math.radians(vfov_deg)
    else:
        cd.lens = lens
    co = bpy.data.objects.new(name, cd)
    scene.collection.objects.link(co)
    co.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.camera = co
    return co


def _render_studio_views(glb_path: Path, tmp_dir: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    tgt = (0.0, 0.0, 0.50)
    _add_area_light(scene, "Key",  ( 1.55, -2.05, 2.35), tgt, 155.0, 1.7, (1.00, 0.98, 0.95))
    _add_area_light(scene, "Fill", (-1.90, -1.50, 1.35), tgt,  78.0, 2.0, (0.96, 0.96, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.85), tgt, 105.0, 1.4, (0.98, 0.97, 1.00))

    views = {
        "matched_3q": ((-0.26, -1.68, 0.96), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -1.85, 0.56), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.32,  1.38, 0.68), (0.0, 0.0, 0.50), 50.0),
    }
    out_paths = {}
    for k, (loc, t, lens) in views.items():
        _add_camera(scene, f"Cam_{k}", loc, t, lens=lens)
        fp = tmp_dir / f"{k}.png"
        scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        out_paths[k] = fp
    return out_paths


def _render_bopis_cart_comparison(new_glb: Path, tmp_dir: Path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    _setup_cycles_studio(scene, res_x=640, res_y=640, samples=32)

    def build_box(name, loc, scale_xyz, col_rgb):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
        o = bpy.context.active_object
        o.name = name
        o.scale = scale_xyz
        mat = bpy.data.materials.new(f"M_{name}")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = (*col_rgb, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.85
        o.data.materials.append(mat)

    build_box("ShelfFloor", (0.0, 0.0, 0.93), (2.4, 0.9, 0.04), (0.36, 0.36, 0.36))
    build_box("ShelfTop",   (0.0, 0.0, 1.92), (2.4, 0.9, 0.04), (0.30, 0.30, 0.30))
    build_box("ShelfBack",  (0.0, 0.44, 1.42), (2.4, 0.04, 1.04), (0.28, 0.28, 0.28))

    # Import original `festival_herald` from scenery/loop.glb on LEFT (-X)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    imported = [o for o in bpy.data.objects if o not in before]
    orig_obj = next((o for o in imported if o.name == MODEL_ID and o.type == "MESH"), None)
    for o in imported:
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    if orig_obj is not None:
        orig_obj.parent = None
        orig_obj.matrix_world.identity()
        verts = [Vector(v.co) for v in orig_obj.data.vertices]
        bmin = Vector((min(v.x for v in verts), min(v.y for v in verts), min(v.z for v in verts)))
        bmax = Vector((max(v.x for v in verts), max(v.y for v in verts), max(v.z for v in verts)))
        dims = bmax - bmin
        sc = ORIG_MAX_M / max(dims.x, dims.y, dims.z)
        cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
        orig_obj.scale = (sc, sc, sc)
        orig_obj.location = (-0.42 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.42, 0.0, 0.95)

    tgt = (0.0, 0.0, 1.25)
    _add_area_light(scene, "ShelfKey",  (0.6, -1.6, 1.85), tgt, 74.0, 1.6, (1.0, 0.98, 0.95))
    _add_area_light(scene, "ShelfFill", (-0.9, -1.5, 1.45), tgt, 42.0, 1.8, (0.95, 0.97, 1.0))

    _add_camera(scene, "BopisCam", (0.0, -2.0, 1.25), (0.0, 0.0, 1.25), vfov_deg=75.0)
    fp = tmp_dir / "bopis_cart.png"
    scene.render.filepath = str(fp)
    bpy.ops.render.render(write_still=True)
    return fp


def _to_rec709_gray(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    g = np.clip(luma + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def _fit_square(img: Image.Image, size: int, bg=(128, 128, 128)) -> Image.Image:
    canvas = Image.new("RGB", (size, size), bg)
    w, h = img.size
    sc = min(size / w, size / h)
    nw, nh = max(1, int(round(w * sc))), max(1, int(round(h * sc)))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2))
    return canvas


def compose_proof_sheet(studio_imgs: dict[str, Path], bopis_img: Path, tri_count: int, out_png: Path):
    TILE = 460
    PAD = 14
    HDR_H = 66
    LBL_H = 28
    RAIL_W = 36

    cols = 5
    rows = 2
    W = RAIL_W + PAD + cols * (TILE + PAD)
    H = HDR_H + PAD + rows * (LBL_H + TILE + PAD)

    sheet = Image.new("RGB", (W, H), (28, 28, 32))
    draw = ImageDraw.Draw(sheet)

    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        font_sub   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
        font_lbl   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_rail  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 13)
    except Exception:
        font_title = font_sub = font_lbl = font_rail = ImageFont.load_default()

    draw.rectangle([0, 0, W, HDR_H], fill=(48, 28, 36))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(238, 138, 42))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(238, 212, 185), font=font_sub,
    )

    ref_im = _fit_square(Image.open(REF_JPG).convert("RGB"), TILE)
    m3q_im = _fit_square(Image.open(studio_imgs["matched_3q"]).convert("RGB"), TILE)
    frt_im = _fit_square(Image.open(studio_imgs["front"]).convert("RGB"), TILE)
    sbk_im = _fit_square(Image.open(studio_imgs["side_back"]).convert("RGB"), TILE)
    bop_im = _fit_square(Image.open(bopis_img).convert("RGB"), TILE)

    bop_col = bop_im.copy()
    bd = ImageDraw.Draw(bop_col)
    bd.rectangle([8, TILE - 32, 210, TILE - 6], fill=(24, 24, 28))
    bd.text((16, TILE - 27), f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", fill=(235, 235, 240), font=font_lbl)
    bd.rectangle([TILE - 196, TILE - 32, TILE - 8, TILE - 6], fill=(24, 24, 28))
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(252, 188, 92), font=font_lbl)

    bop_gry = _to_rec709_gray(bop_im)
    gd = ImageDraw.Draw(bop_gry)
    gd.rectangle([8, TILE - 32, 198, TILE - 6], fill=(24, 24, 28))
    gd.text((16, TILE - 27), "LEFT: Original (Luma)", fill=(235, 235, 240), font=font_lbl)
    gd.rectangle([TILE - 178, TILE - 32, TILE - 8, TILE - 6], fill=(24, 24, 28))
    gd.text((TILE - 170, TILE - 27), "RIGHT: New (Luma)", fill=(235, 235, 240), font=font_lbl)

    row0 = [
        (f"Gallery Ref ({MODEL_ID}.jpg)", ref_im),
        ("New — Matched 3/4", m3q_im),
        ("New — Front (-Y)", frt_im),
        ("New — Side/Back 3/4", sbk_im),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", bop_col),
    ]
    row1 = [
        (f"Gallery Ref ({MODEL_ID}.jpg) [Luma]", _to_rec709_gray(ref_im)),
        ("New — Matched 3/4 [Luma]", _to_rec709_gray(m3q_im)),
        ("New — Front (-Y) [Luma]", _to_rec709_gray(frt_im)),
        ("New — Side/Back 3/4 [Luma]", _to_rec709_gray(sbk_im)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m) [Luma]", bop_gry),
    ]

    for r_idx, (rail_lbl, row_items, rail_col) in enumerate([
        ("COLOR", row0, (195, 98, 42)),
        ("GRAYSCALE (Rec.709)", row1, (105, 108, 118)),
    ]):
        ry = HDR_H + PAD + r_idx * (LBL_H + TILE + PAD)
        draw.rectangle([6, ry, RAIL_W - 4, ry + LBL_H + TILE], fill=rail_col)
        rt = Image.new("RGBA", (LBL_H + TILE, RAIL_W - 10), (0, 0, 0, 0))
        rtd = ImageDraw.Draw(rt)
        rtd.text((14, 6), rail_lbl, fill=(245, 245, 248, 255), font=font_rail)
        rt = rt.rotate(90, expand=True)
        sheet.paste(rt, (6, ry), rt)

        for c_idx, (lbl, im) in enumerate(row_items):
            cx = RAIL_W + PAD + c_idx * (TILE + PAD)
            draw.rectangle([cx - 2, ry - 2, cx + TILE + 2, ry + LBL_H + TILE + 2], fill=(46, 46, 54))
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(58, 38, 44))
            draw.text((cx + 10, ry + 6), lbl, fill=(240, 240, 245), font=font_lbl)
            sheet.paste(im, (cx, ry + LBL_H))

    sheet.save(out_png, format="PNG")


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    print(f"[1/6] Building watertight low-poly {DISPLAY_NAME} ({MODEL_ID}) geometry...")
    obj, atlas, shells_info = build_festival_herald_mesh()
    tri_count = len(obj.data.polygons)
    print(f"      Built {len(shells_info)} outward watertight shells, {tri_count:,} tris, {len(obj.data.vertices):,} verts.")

    print("[2/6] Painting 4 x 1024x1024 OPAQUE PBR textures (6px UV gutter dilation)...")
    tex_paths = paint_pbr_textures(atlas)
    build_opaque_pbr_material(obj, tex_paths)

    out_glb = OUT_DIR / f"{MODEL_ID}.glb"
    print(f"[3/6] Exporting single-draw-call OPAQUE GLB -> {out_glb}...")
    export_glb(obj, out_glb)
    file_size = out_glb.stat().st_size
    print(f"      Exported {file_size:,} bytes ({file_size / (1024 * 1024):.2f} MiB).")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(out_glb)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for ln in cs_res.stdout.strip().splitlines():
        print("       ", ln)

    cvm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(out_glb)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    print("      check-vendor-mesh.mjs exit:", cvm_res.returncode)
    for ln in (cvm_res.stdout.strip() + "\n" + cvm_res.stderr.strip()).strip().splitlines():
        print("       ", ln)

    pf_res = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(out_glb), "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, cwd=str(REPO_ROOT),
    )
    pf_out = pf_res.stdout
    preflight = json.loads(pf_out[pf_out.find("{"):pf_out.rfind("}") + 1])
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight, indent=2) + "\n")
    passed_cnt = sum(1 for v in preflight["checks"].values() if v)
    total_cnt = len(preflight["checks"])
    print(f"      neon_preflight.py: {passed_cnt}/{total_cnt} checks passed (all_passed={preflight['all_passed']})")
    if not preflight["all_passed"]:
        for k, v in preflight["checks"].items():
            if not v:
                print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "model": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight["triangles"],
        "raw_gltf_vertices": preflight["raw_vertices"],
        "welded_1e5_vertices": preflight["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight["welded_topology"]["welded_shells"],
        "materials": preflight["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight["extras"],
        "bbox_min_blender_xyz": preflight["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight["bbox_max_blender"],
        "dimensions_blender_xyz": preflight["dims_blender"],
        "shelf_max_m": ORIG_MAX_M,
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight["welded_topology"],
        "normals": preflight["normals"],
        "self_intersections": preflight["self_intersections"],
        "assemblies": preflight["assemblies"],
        "uvs": preflight["uvs"],
        "preflight_all_passed": preflight["all_passed"],
        "preflight_checks": preflight["checks"],
        "file_size_bytes": file_size,
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_res.returncode,
            "stdout": cvm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": preflight["triangles"],
            "reduction_vs_raw_pct": round(100.0 * (1.0 - preflight["triangles"] / ORIG_RAW_TRIS), 2),
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    with tempfile.TemporaryDirectory(prefix=f"{MODEL_ID}_proof_") as td:
        tmp_dir = Path(td)
        studio_imgs = _render_studio_views(out_glb, tmp_dir)
        bopis_img = _render_bopis_cart_comparison(out_glb, tmp_dir)
        compose_proof_sheet(studio_imgs, bopis_img, preflight["triangles"], OUT_DIR / "proof_sheet.png")

    print(f"Done! Proof sheet saved to: {OUT_DIR / 'proof_sheet.png'}")
    if cs_res.returncode != 0 or cvm_res.returncode != 0 or not preflight["all_passed"]:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
