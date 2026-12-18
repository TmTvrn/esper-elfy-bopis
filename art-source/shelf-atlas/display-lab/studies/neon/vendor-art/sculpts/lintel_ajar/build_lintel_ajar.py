#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Lintel Ajar (lintel_ajar, Gallery #554, Starclock, `scenery/attic.glb`)

Jaunty tilted arched honey-oak wooden door-plank character with a single gleaming brass-rimmed convex glass
peephole eye, a cheerful carved crescent smile, a folded olive-green canvas headband with a tapered wooden
doorstop shim tucked at the temple, a stitched olive crossbody bandolier satchel holding 4 turned wooden
hinge pins/dowels in individual pockets, and striding stick legs with olive cloth ankle wraps planted squarely
on Z = 0.0 — right hand cocked on his hip while his left arm plunges directly into a floating oval honey-oak
door frame (complete with 2 antique-brass hinges) brimming with a glowing starry royal-violet cosmic portal.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `lintel_ajar`:
  - Target budget: 1,600–2,300 tris (~57–70% reduction from 5,242 raw tris!)
  - 1 OPAQUE PBR material (`M_LintelAjar`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "lintel_ajar"
  - Extras: {"model": "lintel_ajar", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lintel_ajar"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/lintel_ajar.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "lintel_ajar"
DISPLAY_NAME = "Lintel Ajar"
GALLERY_ID = 554
COLLECTION = "Starclock"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_LintelAjar"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 5242
ORIG_PACKED_TRIS = 5241
ORIG_MAX_M = 0.595
ORIG_DIMS_BLENDER = [0.94504, 0.35817, 1.0]
TEX_SIZE = 1024

# Shared geometry/texture alignment constants
PLANK_X_NORM = 0.165
PLANK_Z_MIN = -0.330
PLANK_Z_MAX =  0.405
PORTAL_RX = 0.162
PORTAL_RZ = 0.368
ARM_PORTAL_LX = 0.025
ARM_PORTAL_LZ = -0.028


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

    def add_beveled_xz_slab(
        self,
        name: str,
        role: str,
        center,
        rot_euler,
        outline_xz: list[tuple[float, float]],
        half_thick_y: float,
        r_front: AtlasRect,
        r_back: AtlasRect,
        r_side: AtlasRect,
        x_range: tuple[float, float],
        z_range: tuple[float, float],
        bevel_scale: float = 0.93,
        bevel_y_frac: float = 0.72,
        side_smooth: bool = True,
    ):
        """
        Builds a watertight beveled slab oriented in local XZ plane (front = -Y, back = +Y).
        outline_xz MUST be CCW in (X, Z) so front face normal points -Y!
        Uses 3 disjoint AtlasRects (front, back, side bevel/edge) for zero UV overlap.
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(outline_xz)

        # Centroid for inward bevel scaling
        cx_2d = sum(p[0] for p in outline_xz) / n
        cz_2d = sum(p[1] for p in outline_xz) / n

        def scaled_pt(p, sc):
            return (cx_2d + (p[0] - cx_2d) * sc, cz_2d + (p[1] - cz_2d) * sc)

        # Build 4 rings from front (-Y) to back (+Y) if beveled, else 2 rings
        use_bevel = bevel_scale < 0.999
        if use_bevel:
            ring_specs = [
                (bevel_scale, -half_thick_y),
                (1.0,         -half_thick_y * bevel_y_frac),
                (1.0,          half_thick_y * bevel_y_frac),
                (bevel_scale,  half_thick_y),
            ]
        else:
            ring_specs = [
                (1.0, -half_thick_y),
                (1.0,  half_thick_y),
            ]

        n_rings = len(ring_specs)
        verts = []
        ring_2d_list = []
        for sc, ly in ring_specs:
            r2d = [scaled_pt(p, sc) for p in outline_xz]
            ring_2d_list.append(r2d)
            for (px, pz) in r2d:
                verts.append(c + (R @ Vector((px, ly, pz))))

        # Triangulate front (ring 0) & back (ring n_rings-1) via Blender tessellate_polygon
        front_2d_v = [Vector((px, pz, 0.0)) for (px, pz) in ring_2d_list[0]]
        tris_2d = tessellate_polygon([front_2d_v])
        ccw_tris = []
        for a, b, cc in tris_2d:
            va, vb, vc = front_2d_v[a], front_2d_v[b], front_2d_v[cc]
            area = (vb.x - va.x) * (vc.y - va.y) - (vb.y - va.y) * (vc.x - va.x)
            if area < 0.0:
                ccw_tris.append((a, cc, b))
            else:
                ccw_tris.append((a, b, cc))

        x0, x1 = x_range
        z0, z1 = z_range

        def uv_xz(rect: AtlasRect, px: float, pz: float, flip_x: bool = False):
            u = ((x1 - px) if flip_x else (px - x0)) / max(1e-6, x1 - x0)
            v = (pz - z0) / max(1e-6, z1 - z0)
            u = 0.03 + 0.94 * min(1.0, max(0.0, u))
            v = 0.03 + 0.94 * min(1.0, max(0.0, v))
            return rect.map_uv(u, v)

        tris, uvs, sm = [], [], []
        # Note: in Blender (X, -Y, Z), a CCW triangle in (X, Z) has normal (e1 x e2) pointing +Y!
        # So for FRONT face (-Y outward normal), we wind (a, cc, b); for BACK face (+Y outward normal), (a, b, cc)!
        for a, b, cc in ccw_tris:
            tris.append((a, cc, b))
            uvs.append((
                uv_xz(r_front, ring_2d_list[0][a][0],  ring_2d_list[0][a][1], False),
                uv_xz(r_front, ring_2d_list[0][cc][0], ring_2d_list[0][cc][1], False),
                uv_xz(r_front, ring_2d_list[0][b][0],  ring_2d_list[0][b][1], False),
            ))
            sm.append(False)

        boff = (n_rings - 1) * n
        for a, b, cc in ccw_tris:
            tris.append((boff + a, boff + b, boff + cc))
            uvs.append((
                uv_xz(r_back, ring_2d_list[-1][a][0],  ring_2d_list[-1][a][1], True),
                uv_xz(r_back, ring_2d_list[-1][b][0],  ring_2d_list[-1][b][1], True),
                uv_xz(r_back, ring_2d_list[-1][cc][0], ring_2d_list[-1][cc][1], True),
            ))
            sm.append(False)

        # Side walls connecting ring ri -> ring ri+1 (front cap uses directed edge j+1 -> j, so wall uses j -> j+1!)
        for ri in range(n_rings - 1):
            v0 = 0.04 + 0.92 * (ri / (n_rings - 1))
            v1 = 0.04 + 0.92 * ((ri + 1) / (n_rings - 1))
            ra = ri * n
            rb = (ri + 1) * n
            for j in range(n):
                jn = (j + 1) % n
                u0 = 0.02 + 0.96 * (j / n)
                u1 = 0.02 + 0.96 * ((j + 1) / n)
                tris.append((ra + j, ra + jn, rb + jn))
                uvs.append((r_side.map_uv(u0, v0), r_side.map_uv(u1, v0), r_side.map_uv(u1, v1)))
                sm.append(side_smooth)
                tris.append((ra + j, rb + jn, rb + j))
                uvs.append((r_side.map_uv(u0, v0), r_side.map_uv(u1, v1), r_side.map_uv(u0, v1)))
                sm.append(side_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect=None, smooth_flags=sm)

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
# Build Lintel Ajar Geometry (~1,900 tris, 100% Watertight, 1 Assembly)
# ---------------------------------------------------------------------------
def build_lintel_ajar_mesh():
    atlas: list[AtlasRect] = []

    # Row 1 (v: 0.56 -> 0.99): Plank Front (with Carved Grin!), Plank Back, Starry Portal Front, Starry Portal Back
    r_plank_front  = AtlasRect("plank_front",  "plank_front",  0.012, 0.568, 0.258, 0.986)
    r_plank_back   = AtlasRect("plank_back",   "plank_wood",   0.276, 0.568, 0.468, 0.986)
    r_portal_front = AtlasRect("portal_front", "cosmic_portal", 0.486, 0.568, 0.742, 0.986, {"front": True})
    r_portal_back  = AtlasRect("portal_back",  "cosmic_portal", 0.760, 0.568, 0.988, 0.986, {"front": False})
    atlas.extend([r_plank_front, r_plank_back, r_portal_front, r_portal_back])

    # Row 2 (v: 0.34 -> 0.55): Portal Frame, Plank Edge, Portal Rim, Peephole Rim & Lens, Headband, Strap, Satchel Back
    r_portal_frame = AtlasRect("portal_frame", "oak_frame",     0.012, 0.348, 0.242, 0.548)
    r_plank_side   = AtlasRect("plank_side",   "plank_wood",    0.260, 0.456, 0.440, 0.548)
    r_portal_rim   = AtlasRect("portal_rim",   "portal_rim",    0.260, 0.348, 0.440, 0.438)
    r_peep_rim     = AtlasRect("peep_rim",     "antique_brass", 0.458, 0.456, 0.585, 0.548)
    r_peep_lens    = AtlasRect("peep_lens",    "peephole_lens", 0.458, 0.348, 0.585, 0.438)
    r_headband     = AtlasRect("headband",     "olive_cloth",   0.603, 0.456, 0.800, 0.548)
    r_strap        = AtlasRect("strap",        "olive_cloth",   0.603, 0.348, 0.800, 0.438)
    r_satchel_back = AtlasRect("satchel_back", "olive_cloth",   0.818, 0.456, 0.988, 0.548)
    r_shim         = AtlasRect("shim_wedge",   "oak_turned",    0.818, 0.348, 0.988, 0.438)
    atlas.extend([
        r_portal_frame, r_plank_side, r_portal_rim, r_peep_rim, r_peep_lens,
        r_headband, r_strap, r_satchel_back, r_shim,
    ])

    # Row 3 (v: 0.165 -> 0.332): 4 Olive Pockets + 4 Turned Wooden Hinge Pins + 4 Brass Hinge Parts
    pocket_rects = build_grid_rects("pocket", "olive_cloth",   4, 4, 1, 0.005, 0.172, 0.335, 0.328, pad=0.0072)
    peg_rects    = build_grid_rects("peg",    "oak_turned",    4, 4, 1, 0.348, 0.172, 0.678, 0.328, pad=0.0072)
    hinge_rects  = build_grid_rects("hinge",  "antique_brass", 4, 4, 1, 0.692, 0.172, 0.995, 0.328, pad=0.0072)
    atlas.extend(pocket_rects + peg_rects + hinge_rects)

    # Row 4 (v: 0.005 -> 0.158): Arms, Legs, Feet, Ankle Wraps, Palm + 4 Fingers (13 cells in 7x2 grid)
    limb_rects = build_grid_rects("limb", "oak_turned", 13, 7, 2, 0.005, 0.005, 0.995, 0.158, pad=0.0072)
    # 0=arm_r, 1=arm_l, 2=leg_r, 3=leg_l, 4=foot_r, 5=foot_l, 6=wrap_r, 7=wrap_l, 8=palm_r, 9..12=fingers
    limb_rects[6].role = "olive_cloth"
    limb_rects[7].role = "olive_cloth"
    atlas.extend(limb_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    mb = MeshBuilder()

    # -----------------------------------------------------------------------
    # 1. TILTED ARCHED HONEY-OAK WOODEN DOOR PLANK BODY
    # -----------------------------------------------------------------------
    PLANK_CENTER = Vector((-0.145, 0.000, 0.592))
    PLANK_TILT_Y = math.radians(-14.5)  # Leans playfully counter-clockwise (-X)!
    PLANK_ROT = Euler((0.0, PLANK_TILT_Y, 0.0), "XYZ").to_matrix()

    def plank_xf(lx: float, ly: float, lz: float) -> Vector:
        return PLANK_CENTER + (PLANK_ROT @ Vector((lx, ly, lz)))

    # CCW outline in local (X, Z): gently wider bottom (-0.158..+0.158) tapering to arched semicircular crown (+0.268..+0.398)
    plank_outline = [
        (-0.158, -0.325),
        ( 0.158, -0.325),
        ( 0.144, -0.050),
        ( 0.130,  0.245),
    ]
    arch_r = 0.130
    arch_cz = 0.268
    for i in range(1, 12):
        a = math.pi * (i / 12.0)
        plank_outline.append((math.cos(a) * arch_r, arch_cz + math.sin(a) * arch_r))
    plank_outline.extend([
        (-0.130,  0.245),
        (-0.144, -0.050),
    ])

    mb.add_beveled_xz_slab(
        "plank_body", "plank_front",
        center=PLANK_CENTER,
        rot_euler=(0.0, PLANK_TILT_Y, 0.0),
        outline_xz=plank_outline,
        half_thick_y=0.044,
        r_front=r_plank_front,
        r_back=r_plank_back,
        r_side=r_plank_side,
        x_range=(-PLANK_X_NORM, PLANK_X_NORM),
        z_range=(PLANK_Z_MIN, PLANK_Z_MAX),
        bevel_scale=0.92,
        bevel_y_frac=0.70,
        side_smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. SINGLE GLEAMING BRASS-RIMMED CONVEX GLASS PEEPHOLE EYE
    # -----------------------------------------------------------------------
    peep_center = plank_xf(0.010, -0.044, 0.140)
    peep_euler = (PLANK_ROT @ Euler((math.radians(90.0), 0.0, 0.0), "XYZ").to_matrix()).to_euler("XYZ")
    mb.add_torus(
        "peephole_rim", "antique_brass", peep_center, major_r=0.052, minor_r=0.014,
        segs_u=14, segs_v=5, rect=r_peep_rim, rot_euler=peep_euler, scale_xyz=(1.0, 1.0, 1.15), smooth=True,
    )
    mb.add_sphere(
        "peephole_lens", "peephole_lens", plank_xf(0.010, -0.043, 0.140), radius=0.049, segs=10, rings=5,
        rect=r_peep_lens, scale_xyz=(1.0, 0.56, 1.0), rot_euler=(0.0, PLANK_TILT_Y, 0.0), smooth=True,
    )

    # -----------------------------------------------------------------------
    # 3. SNUG PLANK-HUGGING OLIVE HEADBAND & TUCKED WOODEN DOORSTOP SHIM WEDGE!
    # -----------------------------------------------------------------------
    # Build custom uniform-cross-section cloth headband wrapping snugly around plank forehead (rx=0.134, ry=0.048)!
    hb_rot = Euler((0.0, PLANK_TILT_Y + math.radians(7.0), 0.0), "XYZ").to_matrix()
    hb_center = plank_xf(0.000, 0.000, 0.252)
    n_hu, n_hv = 16, 5
    hb_verts, hb_grid = [], []
    hrx, hry = 0.132, 0.046
    for i in range(n_hu):
        th = 2.0 * math.pi * (i / n_hu)
        ct, st = math.cos(th), math.sin(th)
        # Rounded-rectangle superellipse loop hugging the wooden plank tightly!
        bx = math.copysign(abs(ct) ** 0.55, ct) * hrx
        by = math.copysign(abs(st) ** 0.55, st) * hry
        nx = math.copysign(abs(ct) ** 0.65, ct)
        ny = math.copysign(abs(st) ** 0.65, st)
        ln = math.hypot(nx, ny) + 1e-8
        nx /= ln; ny /= ln
        row = []
        for j in range(n_hv):
            ph = 2.0 * math.pi * (j / n_hv) + math.pi / n_hv
            cp, sp = math.cos(ph), math.sin(ph)
            dr = cp * 0.014
            dz = sp * 0.032
            p_loc = Vector((bx + nx * dr, by + ny * dr, dz))
            row.append(len(hb_verts))
            hb_verts.append(hb_center + (hb_rot @ p_loc))
        hb_grid.append(row)
    hb_tris, hb_uvs = [], []
    for i in range(n_hu):
        inext = (i + 1) % n_hu
        u0 = 0.02 + 0.96 * (i / n_hu)
        u1 = 0.02 + 0.96 * ((i + 1) / n_hu)
        for j in range(n_hv):
            jnext = (j + 1) % n_hv
            v0 = 0.02 + 0.96 * (j / n_hv)
            v1 = 0.02 + 0.96 * ((j + 1) / n_hv)
            a, b, cc, d = hb_grid[i][j], hb_grid[inext][j], hb_grid[inext][jnext], hb_grid[i][jnext]
            hb_tris.append((a, b, cc)); hb_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            hb_tris.append((a, cc, d)); hb_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
    mb._add_shell("headband", "olive_cloth", hb_verts, hb_tris, hb_uvs, r_headband, smooth_flags=True)

    # Tapered Honey-Oak Wooden Doorstop Shim tucked boldly through the headband at right temple (-X)!
    shim_pts = [
        plank_xf(-0.082, -0.056, 0.168),  # sharp tapered lower tip peeking below headband
        plank_xf(-0.090, -0.060, 0.252),  # mid wedge gripped by headband
        plank_xf(-0.098, -0.055, 0.324),  # wide chunky flat top peeking proudly above headband
    ]
    mb.add_loft_tube(
        "shim_wedge", "oak_turned", shim_pts,
        [(0.005, 0.004), (0.015, 0.012), (0.026, 0.016)], n_seg=4,
        rect=r_shim, up_hint=(0.0, -1.0, 0.0), side_smooth=False, cap_scale=0.35, super_power=0.30,
    )

    # -----------------------------------------------------------------------
    # 4. OLIVE CROSSBODY BANDOLIER STRAP, 4-POCKET SATCHEL & 4 TURNED WOODEN HINGE PINS!
    # -----------------------------------------------------------------------
    # Open crossbody strap from front satchel edge -> over +X shoulder -> diagonally across back -> tucked into -X back corner!
    # Zero self-overlap (`same_shell_non_adj == 0` guaranteed!).
    strap_pts = [
        plank_xf(-0.040, -0.052, -0.145),
        plank_xf( 0.055, -0.052, -0.060),
        plank_xf( 0.134, -0.048,  0.042),
        plank_xf( 0.146,  0.000,  0.058),  # over +X plank shoulder edge
        plank_xf( 0.132,  0.048,  0.025),
        plank_xf(-0.008,  0.050, -0.092),  # diagonally across back
        plank_xf(-0.146,  0.048, -0.198),
        plank_xf(-0.156,  0.006, -0.205),  # wraps cleanly onto -X edge without touching start!
    ]
    mb.add_loft_tube(
        "satchel_strap", "olive_cloth", strap_pts,
        [(0.011, 0.021)] * len(strap_pts), n_seg=4,
        rect=r_strap, up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.30, super_power=0.35,
    )

    # Stitched Olive Satchel Backing Panel tilted ~18 deg up-right matching lintel_ajar.jpg!
    sat_angle = math.radians(17.5)
    sat_rot = Euler((0.0, PLANK_TILT_Y + sat_angle, 0.0), "XYZ").to_matrix()
    sat_origin = plank_xf(-0.012, -0.050, -0.168)

    def sat_xf(sx, sy, sz):
        return sat_origin + (sat_rot @ Vector((sx, sy, sz)))

    sat_back_pts = [
        sat_xf(-0.125, 0.000, 0.000),
        sat_xf(-0.042, -0.006, 0.000),
        sat_xf( 0.042, -0.006, 0.000),
        sat_xf( 0.125, 0.000, 0.000),
    ]
    mb.add_loft_tube(
        "satchel_back", "olive_cloth", sat_back_pts,
        [(0.015, 0.082), (0.017, 0.086), (0.017, 0.086), (0.015, 0.082)], n_seg=4,
        rect=r_satchel_back, up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.35, super_power=0.35,
    )

    # FOUR Individual Plump Olive Cloth Pockets + FOUR Tall Turned Honey-Oak Hinge Pins with Acorn Finials!
    for pi in range(4):
        px_off = -0.087 + pi * 0.058
        pk_pts = [
            sat_xf(px_off, -0.020, -0.076),
            sat_xf(px_off, -0.024, -0.032),
            sat_xf(px_off, -0.022,  0.012),
        ]
        mb.add_loft_tube(
            f"pocket_{pi}", "olive_cloth", pk_pts,
            [(0.022, 0.019), (0.025, 0.022), (0.023, 0.019)], n_seg=6,
            rect=pocket_rects[pi], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.72,
        )
        peg_st = [
            (-0.045, 0.009),  # seated deep inside pocket
            ( 0.016, 0.009),  # emerging shaft
            ( 0.062, 0.0075), # slender turned baluster neck
            ( 0.080, 0.018),  # cute rounded wooden acorn knob!
            ( 0.092, 0.013),
        ]
        p_rings = []
        for pz_l, pr_l in peg_st:
            row = []
            for s in range(6):
                th = 2.0 * math.pi * (s / 6.0)
                row.append(sat_xf(px_off + math.cos(th) * pr_l, -0.022 + math.sin(th) * pr_l, pz_l))
            p_rings.append(row)
        mb.add_ring_stack(
            f"peg_{pi}", "oak_turned", p_rings,
            start_cap=sat_xf(px_off, -0.022, -0.055),
            end_cap=sat_xf(px_off, -0.022,  0.098),
            rect=peg_rects[pi], side_smooth=True, cap_smooth=True, uv_along_u=False,
        )

    # -----------------------------------------------------------------------
    # 5. GRAND FLOATING OVAL HONEY-OAK STARLIGHT PORTAL DOOR & 2 ANTIQUE-BRASS HINGES!
    # -----------------------------------------------------------------------
    PORTAL_CENTER = Vector((0.288, 0.014, 0.625))
    PORTAL_YAW_Z = math.radians(-16.0)  # Gently angled open toward viewer (-Y)
    PORTAL_ROT = Euler((0.0, 0.0, PORTAL_YAW_Z), "XYZ").to_matrix()

    def portal_xf(lx: float, ly: float, lz: float) -> Vector:
        return PORTAL_CENTER + (PORTAL_ROT @ Vector((lx, ly, lz)))

    # Smooth Uniform-Cross-Section Beveled Oval Honey-Oak Door Frame!
    n_pu, n_pv = 22, 6
    pf_verts, pf_grid = [], []
    rx_m = PORTAL_RX + 0.018
    rz_m = PORTAL_RZ + 0.018
    for i in range(n_pu):
        th = 2.0 * math.pi * (i / n_pu)
        ct, st = math.cos(th), math.sin(th)
        nx_e = ct / rx_m
        nz_e = st / rz_m
        ln_e = math.hypot(nx_e, nz_e)
        nx_e /= ln_e
        nz_e /= ln_e
        row = []
        for j in range(n_pv):
            ph = 2.0 * math.pi * (j / n_pv) + math.pi / n_pv
            cp, sp = math.cos(ph), math.sin(ph)
            dr = math.copysign(abs(cp) ** 0.72, cp) * 0.029
            dy = math.copysign(abs(sp) ** 0.72, sp) * 0.038
            lx = rx_m * ct + nx_e * dr
            lz = rz_m * st + nz_e * dr
            row.append(len(pf_verts))
            pf_verts.append(portal_xf(lx, dy, lz))
        pf_grid.append(row)
    pf_tris, pf_uvs = [], []
    for i in range(n_pu):
        inext = (i + 1) % n_pu
        u0 = 0.02 + 0.96 * (i / n_pu)
        u1 = 0.02 + 0.96 * ((i + 1) / n_pu)
        for j in range(n_pv):
            jnext = (j + 1) % n_pv
            v0 = 0.02 + 0.96 * (j / n_pv)
            v1 = 0.02 + 0.96 * ((j + 1) / n_pv)
            a, b, cc, d = pf_grid[i][j], pf_grid[inext][j], pf_grid[inext][jnext], pf_grid[i][jnext]
            pf_tris.append((a, b, cc)); pf_uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            pf_tris.append((a, cc, d)); pf_uvs.append(((u0, v0), (u1, v1), (u0, v1)))
    mb._add_shell("portal_frame", "oak_frame", pf_verts, pf_tris, pf_uvs, r_portal_frame, smooth_flags=True)

    # Glowing Cosmic Starlight Portal Interior Slab (recessed cleanly inside the oval wooden frame!)
    portal_outline = [
        (math.cos(2.0 * math.pi * (i / 22)) * (PORTAL_RX + 0.010),
         math.sin(2.0 * math.pi * (i / 22)) * (PORTAL_RZ + 0.010))
        for i in range(22)
    ]
    mb.add_beveled_xz_slab(
        "portal_core", "cosmic_portal",
        center=PORTAL_CENTER,
        rot_euler=(0.0, 0.0, PORTAL_YAW_Z),
        outline_xz=portal_outline,
        half_thick_y=0.018,
        r_front=r_portal_front,
        r_back=r_portal_back,
        r_side=r_portal_rim,
        x_range=(-PORTAL_RX, PORTAL_RX),
        z_range=(-PORTAL_RZ, PORTAL_RZ),
        bevel_scale=1.0,
        side_smooth=False,
    )

    # TWO Antique-Brass Door Hinges mounted on the inner-left (-X) vertical edge of the oval frame!
    for hi, hz_l in enumerate((0.168, -0.155)):
        t_el = max(0.0, 1.0 - (hz_l / rz_m) ** 2)
        hx_l = -rx_m * math.sqrt(t_el) - 0.022
        mb.add_loft_tube(
            f"hinge_barrel_{hi}", "antique_brass",
            [portal_xf(hx_l - 0.008, -0.022, hz_l - 0.048), portal_xf(hx_l - 0.008, -0.022, hz_l + 0.048)],
            [0.014, 0.014], n_seg=8, rect=hinge_rects[hi * 2],
            up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.35, super_power=0.92,
        )
        mb.add_loft_tube(
            f"hinge_leaf_{hi}", "antique_brass",
            [portal_xf(hx_l - 0.005, -0.024, hz_l), portal_xf(hx_l + 0.038, -0.026, hz_l)],
            [(0.010, 0.042), (0.010, 0.042)], n_seg=4, rect=hinge_rects[hi * 2 + 1],
            up_hint=(0.0, 0.0, 1.0), side_smooth=False, cap_scale=0.25, super_power=0.25,
        )

    # -----------------------------------------------------------------------
    # 6. WOODEN STICK ARMS: RIGHT HAND ON HIP, LEFT ARM PLUNGING INTO COSMIC PORTAL!
    # -----------------------------------------------------------------------
    # Right Arm (-X side) bent cleanly to hip/satchel edge
    arm_r_pts = [
        plank_xf(-0.130, -0.006, 0.020),  # shoulder root inside plank
        Vector((-0.372, -0.015, 0.505)),  # crisp outward bent elbow
        Vector((-0.268, -0.056, 0.415)),  # wrist at hip/satchel edge
    ]
    mb.add_loft_tube(
        "arm_r", "oak_turned", arm_r_pts, [0.022, 0.019, 0.018], n_seg=6,
        rect=limb_rects[0], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.65, super_power=0.92,
    )
    palm_pos = Vector((-0.252, -0.064, 0.408))
    mb.add_sphere(
        "palm_r", "oak_turned", palm_pos, 0.024, segs=6, rings=3,
        rect=limb_rects[8], scale_xyz=(1.05, 0.72, 1.15), smooth=True,
    )
    # 4 Cute Curved Wooden Fingers resting on his hip & satchel corner!
    for fi, (dz_f, dx_f) in enumerate(((0.024, 0.042), (0.008, 0.052), (-0.008, 0.050), (-0.024, 0.042))):
        p0 = palm_pos + Vector((0.005, -0.004, dz_f * 0.6))
        p1 = palm_pos + Vector((dx_f * 0.55, -0.012, dz_f * 0.9))
        p2 = palm_pos + Vector((dx_f,        -0.002, dz_f))
        mb.add_loft_tube(
            f"finger_r_{fi}", "oak_turned", [p0, p1, p2], [0.0085, 0.0075, 0.0060], n_seg=4,
            rect=limb_rects[9 + fi], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.88,
        )

    # Left Arm (+X side) plunging straight from plank shoulder into center-right of cosmic portal!
    # Connects plank_body -> portal_core -> portal_frame -> hinges into 1 single unified assembly!
    arm_entry_world = portal_xf(ARM_PORTAL_LX, 0.000, ARM_PORTAL_LZ)
    arm_l_pts = [
        plank_xf(0.118, -0.004, 0.045),
        0.5 * (plank_xf(0.118, -0.004, 0.045) + arm_entry_world) + Vector((0.0, -0.015, 0.006)),
        arm_entry_world,  # terminates cleanly inside portal_core slab!
    ]
    mb.add_loft_tube(
        "arm_l", "oak_turned", arm_l_pts, [0.023, 0.019, 0.018], n_seg=6,
        rect=limb_rects[1], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.50, super_power=0.92,
    )

    # -----------------------------------------------------------------------
    # 7. STRIDING WOODEN LEGS, OLIVE ANKLE WRAPS & GROUNDED BARE WOODEN FEET (Z = 0.000!)
    # -----------------------------------------------------------------------
    # Right Leg (-X back-striding leg)
    leg_r_pts = [
        plank_xf(-0.075, 0.000, -0.295),  # hip root inside plank bottom
        Vector((-0.215, -0.012, 0.168)),  # bent knee
        Vector((-0.320,  0.008, 0.075)),  # ankle
        Vector((-0.335,  0.005, 0.024)),  # seated into heel
    ]
    mb.add_loft_tube(
        "leg_r", "oak_turned", leg_r_pts, [0.023, 0.020, 0.018, 0.018], n_seg=6,
        rect=limb_rects[2], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.92,
    )
    mb.add_torus(
        "wrap_r", "olive_cloth", (-0.305, 0.005, 0.095), major_r=0.022, minor_r=0.014,
        segs_u=10, segs_v=4, rect=limb_rects[6], rot_euler=(0.0, math.radians(38.0), 0.0),
        scale_xyz=(1.0, 1.0, 1.55), smooth=True,
    )
    # Right Grounded Wooden Foot pointing forward-left (-Y, slightly +X) with flat Z == 0.000 sole!
    fr_pts = [
        Vector((-0.340,  0.022, 0.022)),
        Vector((-0.332, -0.030, 0.018)),
        Vector((-0.315, -0.078, 0.016)),
    ]
    mb.add_loft_tube(
        "foot_r", "oak_turned", fr_pts,
        [(0.022, 0.022), (0.024, 0.020), (0.024, 0.017)], n_seg=8,
        rect=limb_rects[4], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.85,
        flat_bottom_z=0.0,
    )

    # Left Leg (+X forward-striding leg)
    leg_l_pts = [
        plank_xf(0.082, 0.000, -0.295),   # hip root inside plank bottom
        Vector((0.145, -0.018, 0.220)),   # forward bent knee
        Vector((0.105, -0.008, 0.075)),   # ankle
        Vector((0.100, -0.006, 0.024)),   # seated into heel
    ]
    mb.add_loft_tube(
        "leg_l", "oak_turned", leg_l_pts, [0.023, 0.020, 0.018, 0.018], n_seg=6,
        rect=limb_rects[3], up_hint=(0.0, -1.0, 0.0), side_smooth=True, cap_scale=0.55, super_power=0.92,
    )
    mb.add_torus(
        "wrap_l", "olive_cloth", (0.106, -0.008, 0.088), major_r=0.022, minor_r=0.014,
        segs_u=10, segs_v=4, rect=limb_rects[7], rot_euler=(0.0, math.radians(-10.0), 0.0),
        scale_xyz=(1.0, 1.0, 1.55), smooth=True,
    )
    # Left Grounded Wooden Foot pointing proudly right (+X, slightly -Y) with flat Z == 0.000 sole!
    fl_pts = [
        Vector((0.085, -0.005, 0.022)),
        Vector((0.140, -0.015, 0.018)),
        Vector((0.195, -0.024, 0.016)),
    ]
    mb.add_loft_tube(
        "foot_l", "oak_turned", fl_pts,
        [(0.022, 0.022), (0.024, 0.020), (0.024, 0.017)], n_seg=8,
        rect=limb_rects[5], up_hint=(0.0, 0.0, 1.0), side_smooth=True, cap_scale=0.65, super_power=0.85,
        flat_bottom_z=0.0,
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
# Procedural 4 x 1024x1024 Honey-Oak Woodgrain, Olive Canvas, Brass & Starlight Portal PBR Painter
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


def _honey_oak_grain(lu, lv, seed=11, vertical=True):
    """Rich natural cathedral honey-oak wood grain (exact match to lintel_ajar.jpg)."""
    a, b = (lu, lv) if vertical else (lv, lu)
    n_warp = _smooth_noise_2d(a, b, seed=seed, freq_u=3.0, freq_v=2.0, octaves=4)
    n_med  = _smooth_noise_2d(a, b, seed=seed + 19, freq_u=14.0, freq_v=4.0, octaves=3)
    n_fib  = _smooth_noise_2d(a, b, seed=seed + 37, freq_u=44.0, freq_v=8.0, octaves=2)
    # Cathedral wood growth rings
    ring_phase = (a * 7.5 + 1.85 * n_warp + 0.35 * np.sin(b * math.pi * 2.5)) * math.pi * 2.0
    rings = 0.5 + 0.5 * np.sin(ring_phase)
    grain = np.clip(0.50 * (rings ** 1.4) + 0.28 * n_med + 0.22 * n_fib, 0.0, 1.0)
    return grain, n_fib


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    # Exact lintel_ajar.jpg Color Palette (Sunlit Creamy Honey-Birch Oak, Olive Canvas, Brass & Deep Cosmic Violet)!
    OAK_DARK    = np.array([0.635, 0.480, 0.305], dtype=np.float32)
    OAK_MID     = np.array([0.825, 0.680, 0.485], dtype=np.float32)
    OAK_LIGHT   = np.array([0.935, 0.835, 0.665], dtype=np.float32)

    OLIVE_DARK  = np.array([0.115, 0.145, 0.088], dtype=np.float32)
    OLIVE_MID   = np.array([0.205, 0.245, 0.150], dtype=np.float32)
    OLIVE_HI    = np.array([0.305, 0.345, 0.225], dtype=np.float32)

    BRASS_DARK  = np.array([0.255, 0.195, 0.100], dtype=np.float32)
    BRASS_MID   = np.array([0.585, 0.460, 0.245], dtype=np.float32)
    BRASS_HI    = np.array([0.875, 0.755, 0.445], dtype=np.float32)

    PORTAL_VOID = np.array([0.042, 0.012, 0.128], dtype=np.float32)
    PORTAL_NEB1 = np.array([0.275, 0.060, 0.620], dtype=np.float32)
    PORTAL_NEB2 = np.array([0.610, 0.195, 0.960], dtype=np.float32)
    PORTAL_RIM  = np.array([0.895, 0.680, 1.000], dtype=np.float32)

    alb = np.full((H, W, 3), OAK_MID, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.58
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role in ("plank_front", "plank_wood", "oak_frame", "oak_turned"):
            vert_grain = rect.role in ("plank_front", "plank_wood")
            grain, fib = _honey_oak_grain(lu, lv, seed=11 + idx * 9, vertical=vert_grain)
            # Soft, silky, sunlit natural birch/oak wood grain (no harsh dark zebra stripes!)
            g_soft = np.clip(0.32 + 0.68 * grain, 0.0, 1.0)
            col = OAK_DARK[None, None, :] * (1.0 - g_soft[:, :, None]) + OAK_MID[None, None, :] * g_soft[:, :, None]
            hi = np.clip((g_soft - 0.50) / 0.50, 0.0, 1.0)
            col = col * (1.0 - 0.62 * hi[:, :, None]) + OAK_LIGHT[None, None, :] * (0.62 * hi[:, :, None])
            h_map = 0.45 * grain + 0.35 * fib
            ao_map = np.clip(0.88 + 0.12 * grain, 0.74, 1.0)

            if rect.role == "plank_front":
                # Recover exact plank-local (px, pz) coords!
                px = -PLANK_X_NORM + ((lu - 0.03) / 0.94) * (2.0 * PLANK_X_NORM)
                pz = PLANK_Z_MIN + ((lv - 0.03) / 0.94) * (PLANK_Z_MAX - PLANK_Z_MIN)

                # Cheerful carved asymmetric crescent grin right below the brass peephole!
                t_s = np.clip((px + 0.072) / 0.162, 0.0, 1.0)
                in_x = (px > -0.072) & (px < 0.090)
                z_mid = 0.010 - 0.016 * np.sin(t_s * math.pi) + 0.048 * (t_s ** 2.2)
                half_h = 0.017 * (np.sin(t_s * math.pi) ** 0.72)
                dist_mouth = np.abs(pz - z_mid)
                mouth_m = np.where(in_x, np.clip((half_h - dist_mouth) / 0.0045, 0.0, 1.0), 0.0)
                lower_lip_grad = np.clip((z_mid - pz) / np.maximum(half_h, 0.005), 0.0, 1.0)
                mouth_col = (
                    np.array([0.095, 0.038, 0.028], dtype=np.float32)[None, None, :] * (1.0 - lower_lip_grad[:, :, None])
                    + np.array([0.420, 0.200, 0.155], dtype=np.float32)[None, None, :] * lower_lip_grad[:, :, None]
                )
                dimple = np.exp(-(((px - 0.089) / 0.009) ** 2 + ((pz - 0.057) / 0.011) ** 2)) * 0.55
                col = col * (1.0 - mouth_m[:, :, None]) + mouth_col * mouth_m[:, :, None]
                col = col * (1.0 - dimple[:, :, None]) + OAK_DARK[None, None, :] * (0.45 * dimple[:, :, None])
                peep_ao = np.exp(-(((px - 0.010) / 0.072) ** 2 + ((pz - 0.140) / 0.072) ** 2)) * 0.28
                ao_map = np.clip(ao_map - 0.65 * mouth_m - peep_ao, 0.20, 1.0)
                h_map = h_map - 1.35 * mouth_m - 0.35 * dimple

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = ao_map
            orm[y0:y1, x0:x1, 1] = 0.54
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_map, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "olive_cloth":
            # === STITCHED HEAVY OLIVE-GREEN CANVAS / FELT HEADBAND, SATCHEL, POCKETS & ANKLE WRAPS ===
            n_big = _smooth_noise_2d(lu, lv, seed=71 + idx * 7, freq_u=7.0, freq_v=7.0, octaves=4)
            weave = 0.5 + 0.25 * np.sin(2.0 * math.pi * lu * 42.0) + 0.25 * np.sin(2.0 * math.pi * lv * 42.0)
            fold = 0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 3.0 + 1.8 * n_big)
            h_c = 0.45 * n_big + 0.35 * fold + 0.20 * weave
            col = OLIVE_DARK[None, None, :] * (1.0 - h_c[:, :, None]) + OLIVE_MID[None, None, :] * h_c[:, :, None]
            hi = np.clip((h_c - 0.52) / 0.48, 0.0, 1.0)
            col = col * (1.0 - 0.55 * hi[:, :, None]) + OLIVE_HI[None, None, :] * (0.55 * hi[:, :, None])
            stitch = (
                (np.exp(-(((lu - 0.10) / 0.018) ** 2)) + np.exp(-(((lu - 0.90) / 0.018) ** 2)))
                * (0.5 + 0.5 * np.sin(2.0 * math.pi * lv * 18.0))
            ) * 0.40
            col = col * (1.0 - stitch[:, :, None]) + OLIVE_HI[None, None, :] * stitch[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * h_c, 0.58, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.86
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * fold + 0.45 * weave + 0.35 * stitch, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "antique_brass":
            # === TURNED ANTIQUE-BRASS PEEPHOLE BEZEL & STACKED DOOR HINGES ===
            n_b = _smooth_noise_2d(lu, lv, seed=113 + idx * 5, freq_u=10.0, freq_v=10.0, octaves=3)
            groove = (0.5 - 0.5 * np.cos(2.0 * math.pi * lu * 4.0)) ** 4.0 if "hinge_0" in rect.name or "hinge_2" in rect.name else np.zeros_like(lu)
            col = BRASS_DARK[None, None, :] * (1.0 - n_b[:, :, None]) + BRASS_MID[None, None, :] * n_b[:, :, None]
            hi = np.clip((n_b - 0.42) / 0.58, 0.0, 1.0)
            col = col * (1.0 - 0.72 * hi[:, :, None]) + BRASS_HI[None, None, :] * (0.72 * hi[:, :, None])
            col = col * (1.0 - 0.65 * groove[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.86 - 0.40 * groove, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.30 - 0.10 * hi, 0.16, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.88
            nrm[y0:y1, x0:x1] = _height_to_normal(0.35 * n_b - 0.85 * groove, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "peephole_lens":
            # === BRIGHT GLOSSY CONVEX SILVER-GLASS PEEPHOLE LENS (MATCHES lintel_ajar.jpg!) ===
            dx = (lu - 0.50) * 4.4
            dy = (lv - 0.50) * 2.6
            r2 = dx * dx + dy * dy
            dark_upper = np.exp(-(((dx) / 0.55) ** 2 + ((dy - 0.25) / 0.48) ** 2))
            silver_lower = np.exp(-(((dx) / 0.72) ** 2 + ((dy + 0.40) / 0.36) ** 2))
            catch = np.exp(-(((dx + 0.14) / 0.16) ** 2 + ((dy - 0.28) / 0.16) ** 2))
            col = (
                np.array([0.34, 0.38, 0.42], dtype=np.float32)[None, None, :] * (1.0 - 0.72 * dark_upper[:, :, None])
                + np.array([0.58, 0.64, 0.70], dtype=np.float32)[None, None, :] * (0.85 * silver_lower[:, :, None])
            )
            col = col * (1.0 - 0.94 * catch[:, :, None]) + np.array([0.98, 0.99, 1.00], dtype=np.float32)[None, None, :] * (0.94 * catch[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.05
            orm[y0:y1, x0:x1, 2] = 0.28
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(np.array([0.55, 0.60, 0.65], dtype=np.float32)[None, None, :] * (0.55 * catch + 0.28 * silver_lower)[:, :, None], 0.0, 1.0)

        elif rect.role == "cosmic_portal":
            # === DEEP-SPACE ROYAL-VIOLET STARLIGHT PORTAL WITH LUMINOUS OVAL RIM & TIGHT ARM RIPPLE! ===
            is_front = rect.meta.get("front", True)
            px = -PORTAL_RX + ((lu - 0.03) / 0.94) * (2.0 * PORTAL_RX)
            if not is_front:
                px = -px
            pz = -PORTAL_RZ + ((lv - 0.03) / 0.94) * (2.0 * PORTAL_RZ)
            rn = np.sqrt((px / PORTAL_RX) ** 2 + (pz / PORTAL_RZ) ** 2)

            n1 = _smooth_noise_2d(lu, lv, seed=181 + idx * 13, freq_u=4.0, freq_v=6.0, octaves=5)
            n2 = _smooth_noise_2d(lu, lv, seed=211 + idx * 13, freq_u=9.0, freq_v=14.0, octaves=4)
            swirl = np.clip(0.55 * (n1 ** 1.6) + 0.45 * (n2 ** 2.0), 0.0, 1.0)

            col = PORTAL_VOID[None, None, :] * (1.0 - swirl[:, :, None]) + PORTAL_NEB1[None, None, :] * swirl[:, :, None]
            neb_hi = np.clip((swirl - 0.48) / 0.52, 0.0, 1.0) ** 1.4
            col = col * (1.0 - 0.85 * neb_hi[:, :, None]) + PORTAL_NEB2[None, None, :] * (0.85 * neb_hi[:, :, None])

            # Crisp twinkling starfield + delicate 4-point diamond starbursts!
            rng = np.random.default_rng(707 + idx)
            star_m = np.zeros_like(lu, dtype=np.float32)
            for _ in range(155):
                su = rng.uniform(0.08, 0.92)
                sv = rng.uniform(0.08, 0.92)
                sr = rng.uniform(0.0035, 0.0075)
                sb = rng.uniform(0.45, 1.0)
                star_m = np.maximum(star_m, sb * np.exp(-(((lu - su) / sr) ** 2 + ((lv - sv) / (sr * 0.65)) ** 2)))
            for _ in range(14):
                su = rng.uniform(0.14, 0.86)
                sv = rng.uniform(0.12, 0.88)
                sp_h = np.exp(-(((lu - su) / 0.018) ** 2 + ((lv - sv) / 0.0035) ** 2))
                sp_v = np.exp(-(((lu - su) / 0.0055) ** 2 + ((lv - sv) / 0.014) ** 2))
                star_m = np.maximum(star_m, np.clip(sp_h + sp_v, 0.0, 1.0))

            # Electric-lavender inner oval rim glow hugging the oak door frame!
            rim_glow = np.exp(-(((np.maximum(0.0, 0.975 - rn)) / 0.075) ** 2)) * (rn < 1.06)
            # Tight delicate luminous lavender ripple right around his wooden wrist entry!
            d_arm = np.sqrt(((px - ARM_PORTAL_LX) / 0.023) ** 2 + ((pz - ARM_PORTAL_LZ) / 0.023) ** 2)
            arm_ring = np.exp(-(((d_arm - 0.92) / 0.34) ** 2)) + 0.45 * np.exp(-(d_arm ** 2) * 2.2)
            arm_ring = np.clip(arm_ring, 0.0, 1.0)

            glow_sum = np.clip(np.maximum(np.maximum(rim_glow, arm_ring), star_m), 0.0, 1.0)
            col = col * (1.0 - 0.85 * glow_sum[:, :, None]) + PORTAL_RIM[None, None, :] * (0.85 * glow_sum[:, :, None])
            col = np.clip(col + np.array([1.0, 0.96, 1.0], dtype=np.float32)[None, None, :] * (0.78 * star_m + 0.45 * rim_glow * rim_glow)[:, :, None], 0.0, 1.0)

            emi_p = (
                PORTAL_NEB1[None, None, :] * (0.14 + 0.32 * neb_hi[:, :, None])
                + PORTAL_RIM[None, None, :] * (0.72 * rim_glow[:, :, None] + 0.78 * arm_ring[:, :, None])
                + np.array([1.0, 0.95, 1.0], dtype=np.float32)[None, None, :] * (0.95 * star_m[:, :, None])
            )

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.24
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(emi_p, 0.0, 1.0)

        elif rect.role == "portal_rim":
            alb[y0:y1, x0:x1] = PORTAL_RIM
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.35
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = PORTAL_RIM * 0.72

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
    bsdf.inputs["Emission Strength"].default_value = 1.35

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
    _add_area_light(scene, "Key",  ( 1.55, -2.05, 2.35), tgt, 150.0, 1.7, (1.00, 0.98, 0.95))
    _add_area_light(scene, "Fill", (-1.90, -1.50, 1.35), tgt,  75.0, 2.0, (0.96, 0.96, 1.00))
    _add_area_light(scene, "Rim",  ( 0.25,  2.25, 1.85), tgt, 100.0, 1.4, (0.98, 0.97, 1.00))

    views = {
        "matched_3q": ((-0.52, -1.80, 0.58), (0.0, 0.0, 0.50), 50.0),
        "front":      (( 0.00, -1.90, 0.52), (0.0, 0.0, 0.50), 50.0),
        "side_back":  (( 1.35,  1.40, 0.65), (0.0, 0.0, 0.50), 50.0),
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

    # Import original `lintel_ajar` from scenery/attic.glb on LEFT (-X)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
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
        orig_obj.location = (-0.40 - cx * sc, 0.0 - cy * sc, 0.95 - bmin.z * sc)

    # Import new replacement on RIGHT (+X)
    before2 = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(new_glb))
    new_objs = [o for o in bpy.data.objects if o not in before2 and o.type == "MESH"]
    for o in new_objs:
        o.scale = (ORIG_MAX_M, ORIG_MAX_M, ORIG_MAX_M)
        o.location = (0.40, 0.0, 0.95)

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

    draw.rectangle([0, 0, W, HDR_H], fill=(32, 26, 48))
    draw.rectangle([0, HDR_H - 3, W, HDR_H], fill=(156, 98, 232))
    draw.text(
        (20, 12),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 240), font=font_title,
    )
    draw.text(
        (20, 42),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(218, 206, 242), font=font_sub,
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
    bd.text((TILE - 188, TILE - 27), f"RIGHT: New ({tri_count:,}t)", fill=(212, 168, 252), font=font_lbl)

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
        ("COLOR", row0, (124, 72, 198)),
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
            draw.rectangle([cx, ry, cx + TILE, ry + LBL_H], fill=(44, 38, 56))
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
    obj, atlas, shells_info = build_lintel_ajar_mesh()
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
