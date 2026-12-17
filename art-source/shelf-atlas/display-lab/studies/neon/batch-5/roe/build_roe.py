#!/usr/bin/env python3
"""
Neon Batch 5 Production Modeler — Roe (roe, Gallery 769)
========================================================
Faithful, clean, low-poly OPAQUE GLB replacement for Roe (from 42,009 raw tris -> ~3,900 tris, -90%+).

Key Iconic Features (from casting/refs/roe.jpg + Astra brief):
  - Olive-green crinkled wet kelp hood draped over the head with organic wavy ruffles
  - Layered flared olive kelp cloak/poncho parting at the chest, cinched by a pale braided
    kelp-fiber waist rope + hanging knot ties, and a smooth oval river-pebble throat clasp
  - Folded olive kelp leaf shoes resting flat on Z=0.0 with abstract pale driftwood-pebble
    oval toggles (ZERO Earth-animal / fishbone decorations!)
  - Glowing amber-orange jelly marble clusters forming the face, two HUGE expressive eyes
    with curved dark tadpole-comma pupils, cheerful crescent smile, chest/belly, raised
    right hand, outstretched open left palm, legs, and hanging right-side 5-marble kelp-tied braid
  - SEVEN ascending glowing orange jelly marbles suspended cleanly in a graceful diagonal arc
    over the outstretched left palm (Assemblies 1..7) with >= 10 mm air separation!
    Total expected_assemblies = 8 (Assembly 0 = main Roe figure, 0.000 mm internal gap;
    Assemblies 1..7 = 7 floating ascending orange jelly marbles).

Zero-Defect Technical Gates:
  - Single Mesh Object named "roe" (gltf["nodes"][0]["name"] == "roe")
  - Extras: model="roe", study="neon-batch-5", expected_assemblies=8
  - 1 OPAQUE PBR material (M_Roe_B5), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Normalized: origin=(0,0,0), Z_min=0.0, max_extent=1.0, facing -Y Blender
  - Passes all 12/12 checks of neon_preflight.py
"""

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
from mathutils import Vector, Matrix, bvhtree
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/batch-5/roe"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/roe.jpg"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "roe"
ASSET_NAME = "roe_b5"
STUDY_NAME = "neon-batch-5"
MATERIAL_NAME = "M_Roe_B5"
EXPECTED_ASSEMBLIES = 8
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Analytical Non-Overlapping UV Atlas Allocator
# ---------------------------------------------------------------------------
class UVStripPacker:
    """Packs axis-aligned rectangles strictly inside a UV sub-zone with guaranteed padding."""

    def __init__(self, zone: tuple[float, float, float, float], pad: float = 0.0035):
        self.u0, self.v0, self.u1, self.v1 = zone
        self.pad = pad
        self.cx = self.u0 + pad
        self.cy = self.v0 + pad
        self.row_h = 0.0
        self.boxes: list[tuple[float, float, float, float]] = []

    def alloc(self, w: float, h: float) -> tuple[float, float, float, float]:
        if self.cx + w + self.pad > self.u1 + 1e-9:
            self.cx = self.u0 + self.pad
            self.cy += self.row_h + self.pad
            self.row_h = 0.0
        assert self.cy + h + self.pad <= self.v1 + 1e-6, (
            f"UV zone overflow in {(self.u0, self.v0, self.u1, self.v1)}: "
            f"need ({w:.4f}, {h:.4f}) at ({self.cx:.4f}, {self.cy:.4f})"
        )
        box = (self.cx, self.cy, self.cx + w, self.cy + h)
        self.boxes.append(box)
        self.cx += w + self.pad
        self.row_h = max(self.row_h, h)
        return box


# ---------------------------------------------------------------------------
# Watertight Low-Poly Mesh Builder with Analytical UVs
# ---------------------------------------------------------------------------
class RoeMeshBuilder:
    def __init__(self):
        self.bm = bmesh.new()
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")
        self.paint_jobs: list[dict] = []
        self.shell_meta: list[dict] = []

        # Five cleanly disjoint UV zones inside [0.006, 0.994]^2
        self.pack_eyes = UVStripPacker((0.006, 0.675, 0.345, 0.994), pad=0.004)
        self.pack_float = UVStripPacker((0.350, 0.675, 0.994, 0.994), pad=0.004)
        self.pack_kelp = UVStripPacker((0.006, 0.006, 0.605, 0.668), pad=0.004)
        self.pack_marbles = UVStripPacker((0.612, 0.180, 0.994, 0.668), pad=0.003)
        self.pack_trim = UVStripPacker((0.612, 0.006, 0.994, 0.174), pad=0.003)

    def _add_tri(self, v0, v1, v2, uv0, uv1, uv2, smooth=True):
        f = self.bm.faces.new((v0, v1, v2))
        f.smooth = smooth
        f.loops[0][self.uv_layer].uv = uv0
        f.loops[1][self.uv_layer].uv = uv1
        f.loops[2][self.uv_layer].uv = uv2
        return f

    def _register_shell(self, name: str, role: str, n_tris: int):
        self.shell_meta.append({"name": name, "role": role, "tris": n_tris})

    def add_hemi_sphere(
        self,
        name: str,
        role: str,
        center: tuple[float, float, float],
        radii: tuple[float, float, float],
        fwd_dir: tuple[float, float, float] = (0.0, -1.0, 0.0),
        up_hint: tuple[float, float, float] = (0.0, 0.0, 1.0),
        n_seg: int = 10,
        n_rings: int = 2,
        packer: UVStripPacker = None,
        uv_size_front: float = 0.040,
        uv_size_back: float = 0.028,
        paint_kind: str = "marble",
        paint_params: dict | None = None,
    ):
        """
        Builds a watertight closed ellipsoid with front/back azimuthal-disc UVs.
        Zero polar UV overlap, guaranteed outward normals, smooth curvature.
        """
        c = Vector(center)
        rx, ry, rz = radii  # local (right, up, fwd) radii
        fwd = Vector(fwd_dir).normalized()
        up_h = Vector(up_hint).normalized()
        if abs(fwd.dot(up_h)) > 0.98:
            up_h = Vector((1.0, 0.0, 0.0))
        right = up_h.cross(fwd).normalized()
        # Wait: ensure right x up = fwd (right-handed!)
        # If right = up_h x fwd, then up = fwd x right -> right x up = right x (fwd x right) = fwd!
        up = fwd.cross(right).normalized()
        # Verify handedness:
        assert right.cross(up).dot(fwd) > 0.99

        if packer is None:
            packer = self.pack_marbles
        box_f = packer.alloc(uv_size_front, uv_size_front)
        box_b = packer.alloc(uv_size_back, uv_size_back)

        def pt(lx, ly, lz):
            return c + right * (lx * rx) + up * (ly * ry) + fwd * (lz * rz)

        def uv_in_box(box, nx, ny):
            u0, v0, u1, v1 = box
            uc, vc = 0.5 * (u0 + u1), 0.5 * (v0 + v1)
            ru, rv = 0.485 * (u1 - u0), 0.485 * (v1 - v0)
            return (uc + ru * nx, vc + rv * ny)

        # Front hemisphere vertices
        v_fpole = self.bm.verts.new(pt(0.0, 0.0, 1.0))
        uv_fpole = uv_in_box(box_f, 0.0, 0.0)

        f_rings = []
        f_uvs = []
        for r in range(1, n_rings + 1):
            phi = (math.pi * 0.5) * (r / n_rings)
            sp, cp = math.sin(phi), math.cos(phi)
            rad_uv = r / n_rings
            ring_v = []
            ring_u = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                ct, st = math.cos(th), math.sin(th)
                ring_v.append(self.bm.verts.new(pt(sp * ct, sp * st, cp)))
                ring_u.append(uv_in_box(box_f, rad_uv * ct, rad_uv * st))
            f_rings.append(ring_v)
            f_uvs.append(ring_u)

        # Back hemisphere vertices (share equator f_rings[-1]!)
        v_bpole = self.bm.verts.new(pt(0.0, 0.0, -1.0))
        uv_bpole = uv_in_box(box_b, 0.0, 0.0)

        b_rings = []
        b_uvs = []
        for r in range(1, n_rings):
            phi = (math.pi * 0.5) * (r / n_rings)
            sp, cp = math.sin(phi), math.cos(phi)
            rad_uv = r / n_rings
            ring_v = []
            ring_u = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                ct, st = math.cos(th), math.sin(th)
                ring_v.append(self.bm.verts.new(pt(sp * ct, sp * st, -cp)))
                ring_u.append(uv_in_box(box_b, -rad_uv * ct, rad_uv * st))
            b_rings.append(ring_v)
            b_uvs.append(ring_u)

        # Equator UVs for back disc
        eq_b_uvs = []
        for s in range(n_seg):
            th = 2.0 * math.pi * s / n_seg
            eq_b_uvs.append(uv_in_box(box_b, -math.cos(th), math.sin(th)))
        b_rings.append(f_rings[-1])
        b_uvs.append(eq_b_uvs)

        tris = 0
        # Front pole fan
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            self._add_tri(v_fpole, f_rings[0][s], f_rings[0][sn], uv_fpole, f_uvs[0][s], f_uvs[0][sn])
            tris += 1
        # Front bands
        for r in range(n_rings - 1):
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                self._add_tri(
                    f_rings[r][s], f_rings[r + 1][s], f_rings[r + 1][sn],
                    f_uvs[r][s], f_uvs[r + 1][s], f_uvs[r + 1][sn],
                )
                self._add_tri(
                    f_rings[r][s], f_rings[r + 1][sn], f_rings[r][sn],
                    f_uvs[r][s], f_uvs[r + 1][sn], f_uvs[r][sn],
                )
                tris += 2

        # Back pole fan (reversed winding for outward normal)
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            self._add_tri(v_bpole, b_rings[0][sn], b_rings[0][s], uv_bpole, b_uvs[0][sn], b_uvs[0][s])
            tris += 1
        # Back bands
        for r in range(n_rings - 1):
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                self._add_tri(
                    b_rings[r][s], b_rings[r][sn], b_rings[r + 1][sn],
                    b_uvs[r][s], b_uvs[r][sn], b_uvs[r + 1][sn],
                )
                self._add_tri(
                    b_rings[r][s], b_rings[r + 1][sn], b_rings[r + 1][s],
                    b_uvs[r][s], b_uvs[r + 1][sn], b_uvs[r + 1][s],
                )
                tris += 2

        self._register_shell(name, role, tris)
        params = dict(paint_params or {})
        self.paint_jobs.append({"kind": paint_kind, "side": "front", "box": box_f, "params": params})
        self.paint_jobs.append({"kind": paint_kind, "side": "back", "box": box_b, "params": params})
        return box_f, box_b

    def add_thick_patch(
        self,
        name: str,
        role: str,
        outer_grid: list[list[Vector]],
        thickness: float,
        packer: UVStripPacker,
        uv_w: float,
        uv_h: float,
        paint_kind: str = "kelp",
        paint_params: dict | None = None,
        flip_normal: bool = False,
    ):
        """
        Builds a watertight thickened open surface patch (M+1 x N+1) with a smooth rounded
        2-band perimeter rim so corner normals never oppose and zero self-intersections occur.
        Outward normal direction follows (dP/di x dP/dj) unless flip_normal=True.
        """
        M = len(outer_grid) - 1
        N = len(outer_grid[0]) - 1

        # Compute smooth unit outward normals at each grid point
        normals = [[Vector((0, 0, 1)) for _ in range(N + 1)] for _ in range(M + 1)]
        for i in range(M + 1):
            im = max(0, i - 1)
            ip = min(M, i + 1)
            for j in range(N + 1):
                jm = max(0, j - 1)
                jp = min(N, j + 1)
                di = outer_grid[ip][j] - outer_grid[im][j]
                dj = outer_grid[i][jp] - outer_grid[i][jm]
                n = di.cross(dj)
                if flip_normal:
                    n = -n
                if n.length < 1e-8:
                    n = Vector((0, 0, 1))
                else:
                    n.normalize()
                normals[i][j] = n

        # Build outer and inner vertex grids
        v_out = [[self.bm.verts.new(outer_grid[i][j]) for j in range(N + 1)] for i in range(M + 1)]
        v_inn = [
            [self.bm.verts.new(outer_grid[i][j] - normals[i][j] * thickness) for j in range(N + 1)]
            for i in range(M + 1)
        ]

        # Collect perimeter index sequence CCW around the outer surface (so right-hand outward rim)
        # Perimeter indices:
        # bottom: i=0, j=0..N-1
        # right:  j=N, i=0..M-1
        # top:    i=M, j=N..1
        # left:   j=0, i=M..1
        perim = []
        for j in range(N):
            perim.append((0, j))
        for i in range(M):
            perim.append((i, N))
        for j in range(N, 0, -1):
            perim.append((M, j))
        for i in range(M, 0, -1):
            perim.append((i, 0))
        if flip_normal:
            perim.reverse()

        P = len(perim)
        # Compute mid-rim rounded vertices pushed slightly outward along perimeter outward tangent
        v_mid = []
        for k in range(P):
            i, j = perim[k]
            ip, jp = perim[(k + 1) % P]
            im, jm = perim[(k - 1) % P]
            tang = (outer_grid[ip][jp] - outer_grid[im][jm])
            if tang.length > 1e-8:
                tang.normalize()
            out_edge = normals[i][j].cross(tang)
            if out_edge.length > 1e-8:
                out_edge.normalize()
            p_mid = outer_grid[i][j] - normals[i][j] * (0.5 * thickness) + out_edge * (0.28 * thickness)
            v_mid.append(self.bm.verts.new(p_mid))

        # Allocate UV rectangles: outer, inner, rim
        box_o = packer.alloc(uv_w, uv_h)
        box_i = packer.alloc(uv_w * 0.55, uv_h * 0.55)
        box_r = packer.alloc(uv_w * 0.65, 0.018)

        def map_uv(box, u_t, v_t):
            u0, v0, u1, v1 = box
            return (u0 + u_t * (u1 - u0), v0 + v_t * (v1 - v0))

        tris = 0
        # Outer & Inner surface faces
        for i in range(M):
            for j in range(N):
                u00, u10 = i / M, (i + 1) / M
                v00, v10 = j / N, (j + 1) / N
                if not flip_normal:
                    # (i,j) -> (i+1,j) -> (i+1,j+1) -> (i,j+1) has normal di x dj
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][j], v_out[i + 1][j + 1],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v00), map_uv(box_o, u10, v10),
                    )
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][j + 1], v_out[i][j + 1],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v10), map_uv(box_o, u00, v10),
                    )
                    # Inner reversed
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][j + 1], v_inn[i + 1][j],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v10), map_uv(box_i, u10, v00),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i][j + 1], v_inn[i + 1][j + 1],
                        map_uv(box_i, u00, v00), map_uv(box_i, u00, v10), map_uv(box_i, u10, v10),
                    )
                else:
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][j + 1], v_out[i + 1][j],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v10), map_uv(box_o, u10, v00),
                    )
                    self._add_tri(
                        v_out[i][j], v_out[i][j + 1], v_out[i + 1][j + 1],
                        map_uv(box_o, u00, v00), map_uv(box_o, u00, v10), map_uv(box_o, u10, v10),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][j], v_inn[i + 1][j + 1],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v00), map_uv(box_i, u10, v10),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][j + 1], v_inn[i][j + 1],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v10), map_uv(box_i, u00, v10),
                    )
                tris += 4

        # Rounded 2-strip perimeter rim: outer -> mid -> inner
        # Along perim k -> k+1, outer face is on the LEFT of edge (perim[k] -> perim[k+1]).
        # Wait: let's verify! At bottom edge (i=0, j=0 -> 1):
        # outer face uses (0,0)->(1,0)->(1,1)->(0,1), so edge (0,1)->(0,0) is used by outer face.
        # Thus the rim face MUST use (0,0)->(0,1) in the opposite direction:
        # outer[k] -> outer[k+1] -> mid[k+1] -> mid[k] ?? Let's verify cross product!
        # At bottom edge (i=0, j=0..N): outer[k+1] - outer[k] = +dj, mid - outer = -n.
        # (+dj) x (-n) = (-dj) x (di x dj) ... wait:
        # If di = +X, dj = +Y, n = +Z, then outer face is (0,0)->(1,0)->(1,1)->(0,1).
        # Edge on bottom is (0,1) -> (0,0) inside the outer face!
        # Wait: so the rim face sharing edge (0,0)-(0,1) must traverse (0,0) -> (0,1)!
        # Let's check cross product of (v_out[k], v_out[k+1], v_mid[k+1]):
        # e1 = v_out[k+1] - v_out[k] = +Y (dj)
        # e2 = v_mid[k+1] - v_out[k+1] = -Z (-n)
        # e1 x e2 = (+Y) x (-Z) = -X = -di = OUTWARD away from the patch interior (+X)! YES!!
        # And if flip_normal=True, we reversed perim, so the outer face edge is STILL opposite to perim[k]->perim[k+1]!
        for k in range(P):
            kn = (k + 1) % P
            i0, j0 = perim[k]
            i1, j1 = perim[kn]
            t0, t1 = k / P, (k + 1) / P
            vo0, vo1 = v_out[i0][j0], v_out[i1][j1]
            vm0, vm1 = v_mid[k], v_mid[kn]
            vi0, vi1 = v_inn[i0][j0], v_inn[i1][j1]
            # Strip 1: outer -> mid
            self._add_tri(vo0, vo1, vm1, map_uv(box_r, t0, 0.0), map_uv(box_r, t1, 0.0), map_uv(box_r, t1, 0.5))
            self._add_tri(vo0, vm1, vm0, map_uv(box_r, t0, 0.0), map_uv(box_r, t1, 0.5), map_uv(box_r, t0, 0.5))
            # Strip 2: mid -> inner
            self._add_tri(vm0, vm1, vi1, map_uv(box_r, t0, 0.5), map_uv(box_r, t1, 0.5), map_uv(box_r, t1, 1.0))
            self._add_tri(vm0, vi1, vi0, map_uv(box_r, t0, 0.5), map_uv(box_r, t1, 1.0), map_uv(box_r, t0, 1.0))
            tris += 4

        self._register_shell(name, role, tris)
        params = dict(paint_params or {})
        self.paint_jobs.append({"kind": paint_kind, "side": "outer", "box": box_o, "params": params})
        self.paint_jobs.append({"kind": paint_kind, "side": "inner", "box": box_i, "params": params})
        self.paint_jobs.append({"kind": paint_kind, "side": "rim", "box": box_r, "params": params})
        return box_o, box_i, box_r

    def add_thick_ring(
        self,
        name: str,
        role: str,
        outer_grid: list[list[Vector]],
        thickness: float,
        packer: UVStripPacker,
        uv_w: float,
        uv_h: float,
        paint_kind: str = "kelp",
        paint_params: dict | None = None,
        flip_normal: bool = False,
    ):
        """
        Builds a watertight thickened periodic cylindrical/conical shell (M+1 rows x N periodic cols)
        with rounded top and bottom rims (ideal for Roe's ruffled kelp skirt!).
        """
        M = len(outer_grid) - 1
        N = len(outer_grid[0])

        normals = [[Vector((0, 0, 1)) for _ in range(N)] for _ in range(M + 1)]
        for i in range(M + 1):
            im = max(0, i - 1)
            ip = min(M, i + 1)
            for j in range(N):
                jm = (j - 1) % N
                jp = (j + 1) % N
                di = outer_grid[ip][j] - outer_grid[im][j]
                dj = outer_grid[i][jp] - outer_grid[i][jm]
                n = di.cross(dj)
                if flip_normal:
                    n = -n
                if n.length < 1e-8:
                    n = Vector((0, 0, 1))
                else:
                    n.normalize()
                normals[i][j] = n

        v_out = [[self.bm.verts.new(outer_grid[i][j]) for j in range(N)] for i in range(M + 1)]
        v_inn = [
            [self.bm.verts.new(outer_grid[i][j] - normals[i][j] * thickness) for j in range(N)]
            for i in range(M + 1)
        ]

        # Rounded rims at i=0 and i=M
        v_mid_top = []
        v_mid_bot = []
        for j in range(N):
            d_top = (outer_grid[0][j] - outer_grid[1][j]).normalized()
            p_t = outer_grid[0][j] - normals[0][j] * (0.5 * thickness) + d_top * (0.30 * thickness)
            v_mid_top.append(self.bm.verts.new(p_t))

            d_bot = (outer_grid[M][j] - outer_grid[M - 1][j]).normalized()
            p_b = outer_grid[M][j] - normals[M][j] * (0.5 * thickness) + d_bot * (0.30 * thickness)
            v_mid_bot.append(self.bm.verts.new(p_b))

        box_o = packer.alloc(uv_w, uv_h)
        box_i = packer.alloc(uv_w * 0.55, uv_h * 0.55)
        box_r = packer.alloc(uv_w * 0.65, 0.020)

        def map_uv(box, u_t, v_t):
            u0, v0, u1, v1 = box
            return (u0 + u_t * (u1 - u0), v0 + v_t * (v1 - v0))

        tris = 0
        for i in range(M):
            v00, v10 = i / M, (i + 1) / M
            for j in range(N):
                jn = (j + 1) % N
                u00, u10 = j / N, (j + 1) / N
                if not flip_normal:
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][j], v_out[i + 1][jn],
                        map_uv(box_o, u00, v00), map_uv(box_o, u00, v10), map_uv(box_o, u10, v10),
                    )
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][jn], v_out[i][jn],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v10), map_uv(box_o, u10, v00),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][jn], v_inn[i + 1][j],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v10), map_uv(box_i, u00, v10),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i][jn], v_inn[i + 1][jn],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v00), map_uv(box_i, u10, v10),
                    )
                else:
                    self._add_tri(
                        v_out[i][j], v_out[i + 1][jn], v_out[i + 1][j],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v10), map_uv(box_o, u00, v10),
                    )
                    self._add_tri(
                        v_out[i][j], v_out[i][jn], v_out[i + 1][jn],
                        map_uv(box_o, u00, v00), map_uv(box_o, u10, v00), map_uv(box_o, u10, v10),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][j], v_inn[i + 1][jn],
                        map_uv(box_i, u00, v00), map_uv(box_i, u00, v10), map_uv(box_i, u10, v10),
                    )
                    self._add_tri(
                        v_inn[i][j], v_inn[i + 1][jn], v_inn[i][jn],
                        map_uv(box_i, u00, v00), map_uv(box_i, u10, v10), map_uv(box_i, u10, v00),
                    )
                tris += 4

        # Top rim (i=0) and Bottom rim (i=M)
        for j in range(N):
            jn = (j + 1) % N
            u00, u10 = j / N, (j + 1) / N
            # Top rim: outer[0][j] -> outer[0][jn] -> mid -> inn (if not flip_normal)
            if not flip_normal:
                self._add_tri(v_out[0][j], v_out[0][jn], v_mid_top[jn], map_uv(box_r, u00, 0.0), map_uv(box_r, u10, 0.0), map_uv(box_r, u10, 0.24))
                self._add_tri(v_out[0][j], v_mid_top[jn], v_mid_top[j], map_uv(box_r, u00, 0.0), map_uv(box_r, u10, 0.24), map_uv(box_r, u00, 0.24))
                self._add_tri(v_mid_top[j], v_mid_top[jn], v_inn[0][jn], map_uv(box_r, u00, 0.24), map_uv(box_r, u10, 0.24), map_uv(box_r, u10, 0.48))
                self._add_tri(v_mid_top[j], v_inn[0][jn], v_inn[0][j], map_uv(box_r, u00, 0.24), map_uv(box_r, u10, 0.48), map_uv(box_r, u00, 0.48))

                self._add_tri(v_out[M][jn], v_out[M][j], v_mid_bot[j], map_uv(box_r, u10, 0.52), map_uv(box_r, u00, 0.52), map_uv(box_r, u00, 0.76))
                self._add_tri(v_out[M][jn], v_mid_bot[j], v_mid_bot[jn], map_uv(box_r, u10, 0.52), map_uv(box_r, u00, 0.76), map_uv(box_r, u10, 0.76))
                self._add_tri(v_mid_bot[jn], v_mid_bot[j], v_inn[M][j], map_uv(box_r, u10, 0.76), map_uv(box_r, u00, 0.76), map_uv(box_r, u00, 1.0))
                self._add_tri(v_mid_bot[jn], v_inn[M][j], v_inn[M][jn], map_uv(box_r, u10, 0.76), map_uv(box_r, u00, 1.0), map_uv(box_r, u10, 1.0))
            else:
                self._add_tri(v_out[0][jn], v_out[0][j], v_mid_top[j], map_uv(box_r, u10, 0.0), map_uv(box_r, u00, 0.0), map_uv(box_r, u00, 0.24))
                self._add_tri(v_out[0][jn], v_mid_top[j], v_mid_top[jn], map_uv(box_r, u10, 0.0), map_uv(box_r, u00, 0.24), map_uv(box_r, u10, 0.24))
                self._add_tri(v_mid_top[jn], v_mid_top[j], v_inn[0][j], map_uv(box_r, u10, 0.24), map_uv(box_r, u00, 0.24), map_uv(box_r, u00, 0.48))
                self._add_tri(v_mid_top[jn], v_inn[0][j], v_inn[0][jn], map_uv(box_r, u10, 0.24), map_uv(box_r, u00, 0.48), map_uv(box_r, u10, 0.48))

                self._add_tri(v_out[M][j], v_out[M][jn], v_mid_bot[jn], map_uv(box_r, u00, 0.52), map_uv(box_r, u10, 0.52), map_uv(box_r, u10, 0.76))
                self._add_tri(v_out[M][j], v_mid_bot[jn], v_mid_bot[j], map_uv(box_r, u00, 0.52), map_uv(box_r, u10, 0.76), map_uv(box_r, u00, 0.76))
                self._add_tri(v_mid_bot[j], v_mid_bot[jn], v_inn[M][jn], map_uv(box_r, u00, 0.76), map_uv(box_r, u10, 0.76), map_uv(box_r, u10, 1.0))
                self._add_tri(v_mid_bot[j], v_inn[M][jn], v_inn[M][j], map_uv(box_r, u00, 0.76), map_uv(box_r, u10, 1.0), map_uv(box_r, u00, 1.0))
            tris += 8

        self._register_shell(name, role, tris)
        params = dict(paint_params or {})
        self.paint_jobs.append({"kind": paint_kind, "side": "outer", "box": box_o, "params": params})
        self.paint_jobs.append({"kind": paint_kind, "side": "inner", "box": box_i, "params": params})
        self.paint_jobs.append({"kind": paint_kind, "side": "rim", "box": box_r, "params": params})
        return box_o, box_i, box_r

    def add_closed_tube(
        self,
        name: str,
        role: str,
        points: list[Vector],
        radii: list[tuple[float, float]],
        n_seg: int = 8,
        closed_loop: bool = False,
        packer: UVStripPacker = None,
        uv_w: float = 0.08,
        uv_h: float = 0.03,
        paint_kind: str = "rope",
        paint_params: dict | None = None,
    ):
        """
        Builds a smooth parallel-transport watertight tube (either closed torus-loop or
        capped with smooth rounded dome ends). Zero twist pinch, zero UV overlaps.
        """
        if packer is None:
            packer = self.pack_trim
        K = len(points)
        assert K >= 2

        # Compute tangents
        tangs = []
        for k in range(K):
            if closed_loop:
                t = points[(k + 1) % K] - points[(k - 1) % K]
            elif k == 0:
                t = points[1] - points[0]
            elif k == K - 1:
                t = points[-1] - points[-2]
            else:
                t = points[k + 1] - points[k - 1]
            tangs.append(t.normalized())

        # Parallel-transport Bishop frame (N, B) so N x B = T
        ref = Vector((0, 0, 1)) if abs(tangs[0].z) < 0.9 else Vector((1, 0, 0))
        n0 = (ref - tangs[0] * ref.dot(tangs[0])).normalized()
        b0 = tangs[0].cross(n0).normalized()
        frames = [(n0, b0)]
        for k in range(1, K):
            t_prev, t_cur = tangs[k - 1], tangs[k]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-6:
                angle = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                rot = Matrix.Rotation(angle, 3, axis.normalized())
                nk = (rot @ frames[-1][0]).normalized()
            else:
                nk = frames[-1][0].copy()
            nk = (nk - t_cur * nk.dot(t_cur)).normalized()
            bk = t_cur.cross(nk).normalized()
            frames.append((nk, bk))

        if closed_loop:
            # Close twist smoothly across loop
            n_end, b_end = frames[-1]
            # Project n_end onto frames[0]
            t0 = tangs[0]
            axis = tangs[-1].cross(t0)
            if axis.length > 1e-6:
                angle = math.acos(max(-1.0, min(1.0, tangs[-1].dot(t0))))
                n_wrap = (Matrix.Rotation(angle, 3, axis.normalized()) @ n_end).normalized()
            else:
                n_wrap = n_end.copy()
            twist = math.atan2(n_wrap.dot(frames[0][1]), n_wrap.dot(frames[0][0]))
            fixed = []
            for k in range(K):
                ang = -twist * (k / K)
                c, s = math.cos(ang), math.sin(ang)
                nk, bk = frames[k]
                fixed.append((nk * c + bk * s, -nk * s + bk * c))
            frames = fixed

        rings = []
        for k in range(K):
            nk, bk = frames[k]
            rx, ry = radii[k]
            ring = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                p = points[k] + nk * (rx * math.cos(th)) + bk * (ry * math.sin(th))
                ring.append(self.bm.verts.new(p))
            rings.append(ring)

        box_s = packer.alloc(uv_w, uv_h)

        def map_uv(box, u_t, v_t):
            u0, v0, u1, v1 = box
            return (u0 + u_t * (u1 - u0), v0 + v_t * (v1 - v0))

        tris = 0
        n_spans = K if closed_loop else K - 1
        for k in range(n_spans):
            kn = (k + 1) % K
            u00, u10 = k / n_spans, (k + 1) / n_spans
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                v00, v10 = s / n_seg, (s + 1) / n_seg
                # Outward normal: (rings[kn][s] - rings[k][s]) = +T; (rings[k][sn] - rings[k][s]) = +theta
                # (+T) x (+theta) points INWARD; (+theta) x (+T) points OUTWARD!
                # Check: T=+Z, N=+X, B=+Y; at th=0, +theta=+Y; (+Y) x (+Z) = +X = OUTWARD!
                self._add_tri(
                    rings[k][s], rings[k][sn], rings[kn][sn],
                    map_uv(box_s, u00, v00), map_uv(box_s, u00, v10), map_uv(box_s, u10, v10),
                )
                self._add_tri(
                    rings[k][s], rings[kn][sn], rings[kn][s],
                    map_uv(box_s, u00, v00), map_uv(box_s, u10, v10), map_uv(box_s, u10, v00),
                )
                tris += 2

        if not closed_loop:
            box_c0 = packer.alloc(0.018, 0.018)
            box_c1 = packer.alloc(0.018, 0.018)
            # Rounded cap 0 at start (-tangs[0])
            r0 = 0.5 * (radii[0][0] + radii[0][1])
            p_c0 = points[0] - tangs[0] * (0.65 * r0)
            v_c0 = self.bm.verts.new(p_c0)
            # Mid ring for smooth cap normal
            nk0, bk0 = frames[0]
            mid0 = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                pm = points[0] - tangs[0] * (0.35 * r0) + nk0 * (0.68 * radii[0][0] * math.cos(th)) + bk0 * (0.68 * radii[0][1] * math.sin(th))
                mid0.append(self.bm.verts.new(pm))
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                th0, th1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * sn / n_seg
                uc, vc = 0.5 * (box_c0[0] + box_c0[2]), 0.5 * (box_c0[1] + box_c0[3])
                ru, rv = 0.46 * (box_c0[2] - box_c0[0]), 0.46 * (box_c0[3] - box_c0[1])
                u_o0 = (uc + ru * math.cos(th0), vc + rv * math.sin(th0))
                u_o1 = (uc + ru * math.cos(th1), vc + rv * math.sin(th1))
                u_m0 = (uc + 0.55 * ru * math.cos(th0), vc + 0.55 * rv * math.sin(th0))
                u_m1 = (uc + 0.55 * ru * math.cos(th1), vc + 0.55 * rv * math.sin(th1))
                # Outward normal is -T
                self._add_tri(rings[0][s], mid0[s], mid0[sn], u_o0, u_m0, u_m1)
                self._add_tri(rings[0][s], mid0[sn], rings[0][sn], u_o0, u_m1, u_o1)
                self._add_tri(mid0[s], v_c0, mid0[sn], u_m0, (uc, vc), u_m1)
                tris += 3

            # Rounded cap 1 at end (+tangs[-1])
            r1 = 0.5 * (radii[-1][0] + radii[-1][1])
            p_c1 = points[-1] + tangs[-1] * (0.65 * r1)
            v_c1 = self.bm.verts.new(p_c1)
            nk1, bk1 = frames[-1]
            mid1 = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                pm = points[-1] + tangs[-1] * (0.35 * r1) + nk1 * (0.68 * radii[-1][0] * math.cos(th)) + bk1 * (0.68 * radii[-1][1] * math.sin(th))
                mid1.append(self.bm.verts.new(pm))
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                th0, th1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * sn / n_seg
                uc, vc = 0.5 * (box_c1[0] + box_c1[2]), 0.5 * (box_c1[1] + box_c1[3])
                ru, rv = 0.46 * (box_c1[2] - box_c1[0]), 0.46 * (box_c1[3] - box_c1[1])
                u_o0 = (uc + ru * math.cos(th0), vc + rv * math.sin(th0))
                u_o1 = (uc + ru * math.cos(th1), vc + rv * math.sin(th1))
                u_m0 = (uc + 0.55 * ru * math.cos(th0), vc + 0.55 * rv * math.sin(th0))
                u_m1 = (uc + 0.55 * ru * math.cos(th1), vc + 0.55 * rv * math.sin(th1))
                # Outward normal is +T
                self._add_tri(rings[-1][s], rings[-1][sn], mid1[sn], u_o0, u_o1, u_m1)
                self._add_tri(rings[-1][s], mid1[sn], mid1[s], u_o0, u_m1, u_m0)
                self._add_tri(mid1[s], mid1[sn], v_c1, u_m0, u_m1, (uc, vc))
                tris += 3

            params = dict(paint_params or {})
            self.paint_jobs.append({"kind": paint_kind, "side": "cap", "box": box_c0, "params": params})
            self.paint_jobs.append({"kind": paint_kind, "side": "cap", "box": box_c1, "params": params})

        self._register_shell(name, role, tris)
        params = dict(paint_params or {})
        self.paint_jobs.append({"kind": paint_kind, "side": "side", "box": box_s, "params": params})
        return box_s


# ---------------------------------------------------------------------------
# Roe Sculptural Assembly Construction
# ---------------------------------------------------------------------------
def build_roe_mesh():
    b = RoeMeshBuilder()

    # Centerline of Roe's main figure (matches roe.jpg & original balance with 7 floating marbles on +X)
    BX = -0.175
    BY = 0.005

    # =========================================================================
    # 1. HEAD CORE & HERO FACE MARBLE CLUSTER
    # =========================================================================
    head_c = Vector((BX, BY, 0.742))

    # Solid glowing amber head core (interlocks every face/eye/hood/braid piece cleanly!)
    b.add_hemi_sphere(
        "head_core", "main_body",
        center=head_c,
        radii=(0.132, 0.128, 0.122),
        n_seg=8, n_rings=2,
        packer=b.pack_marbles, uv_size_front=0.044, uv_size_back=0.032,
        paint_kind="marble_core", paint_params={"seed": 1},
    )

    # TWO HUGE EXPRESSIVE GLOSSY ORANGE JELLY MARBLE EYES (Iconic roe.jpg!)
    # Big, bold, protruding glossy eyes framing the joyful crescent smile!
    eye_r_c = Vector((BX - 0.072, BY - 0.114, 0.738))  # Roe's right eye (viewer's left)
    eye_l_c = Vector((BX + 0.074, BY - 0.108, 0.762))  # Roe's left eye (viewer's right)

    b.add_hemi_sphere(
        "eye_right_hero", "hero_eye",
        center=eye_r_c,
        radii=(0.078, 0.078, 0.068),
        fwd_dir=(-0.18, -0.97, 0.06),
        n_seg=12, n_rings=2,
        packer=b.pack_eyes, uv_size_front=0.142, uv_size_back=0.055,
        paint_kind="hero_eye",
        paint_params={"pupil_ox": 0.22, "pupil_oy": 0.06, "tail_dir": -1.0, "seed": 10},
    )
    b.add_hemi_sphere(
        "eye_left_hero", "hero_eye",
        center=eye_l_c,
        radii=(0.074, 0.074, 0.065),
        fwd_dir=(0.24, -0.96, 0.08),
        n_seg=12, n_rings=2,
        packer=b.pack_eyes, uv_size_front=0.142, uv_size_back=0.055,
        paint_kind="hero_eye",
        paint_params={"pupil_ox": 0.16, "pupil_oy": 0.08, "tail_dir": -1.0, "seed": 11},
    )

    # Cheerful dark crescent smile pocket nestled cleanly between/below the two eyes
    smile_pts = [
        Vector((BX - 0.048, BY - 0.120, 0.688)),
        Vector((BX - 0.022, BY - 0.132, 0.670)),
        Vector((BX + 0.005, BY - 0.134, 0.668)),
        Vector((BX + 0.034, BY - 0.128, 0.678)),
        Vector((BX + 0.052, BY - 0.116, 0.696)),
    ]
    b.add_closed_tube(
        "smile_crescent", "face_smile",
        points=smile_pts,
        radii=[(0.011, 0.008), (0.018, 0.011), (0.019, 0.012), (0.017, 0.010), (0.010, 0.008)],
        n_seg=5, closed_loop=False,
        packer=b.pack_marbles, uv_w=0.054, uv_h=0.022,
        paint_kind="smile_dark",
    )

    # Plump face cluster marbles (forehead, nose bridge, cheeks, chin & smile-lip pearls)
    face_marbles = [
        # Forehead marbles (tucked visibly under the brow of the olive kelp hood!)
        ("face_fh_c",   (BX - 0.002, BY - 0.095, 0.848), 0.042, (0.0, -0.96, 0.28), 21),
        ("face_fh_l",   (BX - 0.070, BY - 0.088, 0.832), 0.042, (-0.30, -0.92, 0.25), 22),
        ("face_fh_r",   (BX + 0.062, BY - 0.086, 0.844), 0.040, (0.30, -0.92, 0.25), 23),
        # Center bridge & cheek dimple marbles framing the eyes & smile
        ("face_mid_hi", (BX + 0.002, BY - 0.112, 0.794), 0.034, (0.0, -0.99, 0.12), 25),
        ("face_nose_l", (BX - 0.014, BY - 0.119, 0.728), 0.025, (-0.1, -0.99, 0.0), 26),
        ("face_nose_r", (BX + 0.019, BY - 0.117, 0.734), 0.025, (0.1, -0.99, 0.0), 27),
        # Outer cheeks
        ("face_chk_l",  (BX - 0.124, BY - 0.074, 0.688), 0.042, (-0.65, -0.75, -0.1), 28),
        ("face_chk_r",  (BX + 0.118, BY - 0.070, 0.704), 0.041, (0.65, -0.75, -0.1), 29),
        # Lower chin / smile marbles
        ("face_chin_c", (BX + 0.004, BY - 0.120, 0.638), 0.036, (0.0, -0.94, -0.34), 30),
        ("face_chin_l", (BX - 0.058, BY - 0.104, 0.644), 0.036, (-0.35, -0.88, -0.30), 31),
        ("face_chin_r", (BX + 0.062, BY - 0.100, 0.652), 0.035, (0.35, -0.88, -0.30), 32),
        # Tiny joyful lower-jaw marbles peeking right inside the smile
        ("face_sm_1",   (BX - 0.015, BY - 0.130, 0.664), 0.015, (0.0, -1.0, 0.0), 33),
        ("face_sm_2",   (BX + 0.015, BY - 0.130, 0.665), 0.015, (0.0, -1.0, 0.0), 34),
    ]
    for nm, pos, rad, fdir, sd in face_marbles:
        nseg = 6 if rad >= 0.034 else 5
        b.add_hemi_sphere(
            nm, "face_marble",
            center=pos, radii=(rad, rad, rad * 0.94), fwd_dir=fdir,
            n_seg=nseg, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.036, uv_size_back=0.020,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": 0.08 * math.sin(sd), "dot_oy": 0.08 * math.cos(sd)},
        )

    # =========================================================================
    # 2. OLIVE-GREEN CRINKLED KELP HOOD (Broad, Lush Rounded Seaweed Hood!)
    # =========================================================================
    hood_M, hood_N = 5, 10
    hood_grid = []
    for i in range(hood_M + 1):
        u = i / hood_M  # 0 = front face-framing ruffled brow, 1 = rounded back nape
        row = []
        for j in range(hood_N + 1):
            v = j / hood_N
            ang = (v - 0.5) * 2.0 * (0.76 * math.pi)
            phi = 0.27 * math.pi + u * (0.58 * math.pi)

            # Broad, generous rounded seaweed dome framing Roe's big chubby face (not pointy!)
            rad_x = 0.194 + 0.016 * math.sin(u * math.pi)
            rad_z = 0.178 + 0.014 * math.sin(u * math.pi)
            rad_y = 0.172 + 0.012 * math.sin(u * math.pi)

            edge_flare = math.exp(-u * 3.0)
            crinkle_radial = (
                0.014 * edge_flare * math.sin(v * 8.0 * math.pi + 0.5)
                + 0.007 * math.sin(v * 5.0 * math.pi + u * 1.8) * math.sin(u * math.pi)
            )
            crinkle_fwd = 0.011 * edge_flare * math.cos(v * 7.0 * math.pi)

            sp = math.sin(phi)
            cp = math.cos(phi)

            x = head_c.x + (rad_x + crinkle_radial) * sp * math.sin(ang)
            z = head_c.z + 0.006 + (rad_z + crinkle_radial) * sp * math.cos(ang) - 0.045 * (u ** 1.5)
            y = head_c.y - rad_y * cp - crinkle_fwd

            row.append(Vector((x, y, z)))
        hood_grid.append(row)

    b.add_thick_patch(
        "kelp_hood", "kelp_hood",
        outer_grid=hood_grid,
        thickness=0.013,
        packer=b.pack_kelp, uv_w=0.23, uv_h=0.16,
        paint_kind="kelp", paint_params={"variant": "hood", "seed": 101},
        flip_normal=True,
    )

    # Back kelp hood dome seamlessly closing rear head & overlapping collar (ZERO back neck gap!)
    b.add_hemi_sphere(
        "kelp_hood_back_dome", "kelp_hood",
        center=(head_c.x, head_c.y + 0.044, head_c.z - 0.025),
        radii=(0.150, 0.155, 0.132),
        fwd_dir=(0.0, 1.0, 0.0),
        n_seg=6, n_rings=2,
        packer=b.pack_kelp, uv_size_front=0.070, uv_size_back=0.040,
        paint_kind="kelp", paint_params={"variant": "hood", "seed": 104},
    )

    # =========================================================================
    # 3. HANGING RIGHT-SIDE MARBLE BRAID + KELP TIE + 3 KELP TASSEL RIBBONS
    # =========================================================================
    braid_specs = [
        ("braid_m1", (BX - 0.180, BY + 0.005, 0.712), 0.036, 41),
        ("braid_m2", (BX - 0.204, BY + 0.004, 0.652), 0.039, 42),
        ("braid_m3", (BX - 0.212, BY + 0.002, 0.588), 0.039, 43),
        ("braid_m4", (BX - 0.208, BY + 0.000, 0.526), 0.037, 44),
        ("braid_m5", (BX - 0.202, BY - 0.002, 0.448), 0.031, 45),
    ]
    for nm, pos, rad, sd in braid_specs:
        b.add_hemi_sphere(
            nm, "side_braid",
            center=pos, radii=(rad, rad * 1.04, rad * 0.95),
            fwd_dir=(-0.25, -0.96, 0.0),
            n_seg=6, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.036, uv_size_back=0.022,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": 0.05, "dot_oy": -0.05},
        )
    b.add_hemi_sphere(
        "braid_neck", "side_braid",
        center=(BX - 0.205, BY - 0.001, 0.486),
        radii=(0.019, 0.028, 0.019),
        n_seg=5, n_rings=2,
        packer=b.pack_marbles, uv_size_front=0.022, uv_size_back=0.016,
        paint_kind="marble_core", paint_params={"seed": 46},
    )

    tie_c = Vector((BX - 0.205, BY - 0.001, 0.488))
    tie_pts = [
        tie_c + Vector((0.026 * math.cos(2 * math.pi * k / 8), 0.026 * math.sin(2 * math.pi * k / 8), 0.0))
        for k in range(8)
    ]
    b.add_closed_tube(
        "braid_kelp_tie", "kelp_trim",
        points=tie_pts, radii=[(0.0085, 0.0095)] * 8,
        n_seg=5, closed_loop=True,
        packer=b.pack_kelp, uv_w=0.070, uv_h=0.022,
        paint_kind="kelp_ribbon", paint_params={"seed": 105},
    )

    tassel_curves = [
        [
            tie_c + Vector((-0.018, -0.006, 0.002)),
            tie_c + Vector((-0.042, -0.010, -0.055)),
            tie_c + Vector((-0.038, -0.004, -0.118)),
        ],
        [
            tie_c + Vector((-0.010, -0.014, 0.000)),
            tie_c + Vector((-0.024, -0.020, -0.065)),
            tie_c + Vector((-0.012, -0.012, -0.132)),
        ],
        [
            tie_c + Vector((-0.014, 0.012, 0.000)),
            tie_c + Vector((-0.032, 0.020, -0.060)),
            tie_c + Vector((-0.024, 0.012, -0.116)),
        ],
    ]
    for idx_t, pts in enumerate(tassel_curves):
        b.add_closed_tube(
            f"braid_tassel_{idx_t}", "kelp_trim",
            points=pts,
            radii=[(0.008, 0.0045), (0.0068, 0.0038), (0.0035, 0.0025)],
            n_seg=5, closed_loop=False,
            packer=b.pack_kelp, uv_w=0.062, uv_h=0.018,
            paint_kind="kelp_ribbon", paint_params={"seed": 106 + idx_t},
        )

    # =========================================================================
    # 4. TORSO CORE + GLOWING CHEST/BELLY MARBLE CLUSTER
    # =========================================================================
    b.add_hemi_sphere(
        "torso_core", "main_body",
        center=(BX + 0.002, BY + 0.006, 0.450),
        radii=(0.122, 0.185, 0.112),
        n_seg=6, n_rings=2,
        packer=b.pack_marbles, uv_size_front=0.038, uv_size_back=0.024,
        paint_kind="marble_core", paint_params={"seed": 2},
    )

    belly_marbles = [
        ("belly_m1", (BX + 0.002, BY - 0.095, 0.515), 0.039, 51),
        ("belly_m2", (BX - 0.036, BY - 0.092, 0.466), 0.039, 52),
        ("belly_m3", (BX + 0.036, BY - 0.092, 0.470), 0.039, 53),
        ("belly_m4", (BX + 0.000, BY - 0.104, 0.435), 0.041, 54),
        ("belly_m5", (BX - 0.038, BY - 0.088, 0.402), 0.037, 55),
        ("belly_m6", (BX + 0.038, BY - 0.088, 0.406), 0.037, 56),
    ]
    for nm, pos, rad, sd in belly_marbles:
        b.add_hemi_sphere(
            nm, "chest_marble",
            center=pos, radii=(rad, rad, rad * 0.94),
            fwd_dir=(0.0, -1.0, 0.0),
            n_seg=5, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.034, uv_size_back=0.018,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": 0.06, "dot_oy": -0.04},
        )

    # =========================================================================
    # 5. LAYERED CRINKLED OLIVE KELP CLOAK/PONCHO + RUFFLED SKIRT
    # =========================================================================
    cloak_M, cloak_N = 4, 10
    cloak_grid = []
    for i in range(cloak_M + 1):
        u = i / cloak_M
        row = []
        half_gap = 0.08 + 0.44 * (u ** 0.78)
        for j in range(cloak_N + 1):
            v = j / cloak_N
            theta = half_gap + v * (2.0 * math.pi - 2.0 * half_gap)
            # Fuller flared kelp poncho silhouette matching roe.jpg!
            r_x = 0.124 + 0.082 * (u ** 0.85)
            r_y = 0.114 + 0.072 * (u ** 0.85)

            hem_w = u ** 1.25
            ruffle = (
                0.018 * hem_w * math.sin(v * 8.0 * math.pi + 0.3)
                + 0.006 * math.sin(u * math.pi) * math.sin(v * 5.0 * math.pi)
            )
            # Collar rises slightly higher (0.612) to tuck seamlessly under hood back dome!
            z = 0.612 - u * 0.265 + 0.016 * hem_w * math.sin(v * 7.0 * math.pi + 1.1)
            if abs(theta - math.pi) < 1.1:
                z -= 0.022 * u * math.cos(theta - math.pi)

            x = BX + (r_x + ruffle) * math.sin(theta)
            y = BY - (r_y + ruffle) * math.cos(theta)
            row.append(Vector((x, y, z)))
        cloak_grid.append(row)

    b.add_thick_patch(
        "kelp_cloak", "kelp_cloak",
        outer_grid=cloak_grid,
        thickness=0.012,
        packer=b.pack_kelp, uv_w=0.25, uv_h=0.15,
        paint_kind="kelp", paint_params={"variant": "cloak", "seed": 102},
        flip_normal=False,
    )

    skirt_M, skirt_N = 3, 14
    skirt_grid = []
    for i in range(skirt_M + 1):
        u = i / skirt_M
        row = []
        for j in range(skirt_N):
            th = 2.0 * math.pi * j / skirt_N
            rx = 0.130 + 0.082 * (u ** 0.88)
            ry = 0.116 + 0.070 * (u ** 0.88)
            hem_w = u ** 1.20
            wave = 0.019 * hem_w * math.sin(th * 7.0 + 0.5)
            z = 0.394 - u * 0.145 + 0.016 * hem_w * math.sin(th * 7.0 + 0.2)
            x = BX + (rx + wave) * math.sin(th)
            y = BY - (ry + wave) * math.cos(th)
            row.append(Vector((x, y, z)))
        skirt_grid.append(row)

    b.add_thick_ring(
        "kelp_skirt", "kelp_skirt",
        outer_grid=skirt_grid,
        thickness=0.012,
        packer=b.pack_kelp, uv_w=0.25, uv_h=0.11,
        paint_kind="kelp", paint_params={"variant": "skirt", "seed": 103},
        flip_normal=False,
    )

    # =========================================================================
    # 6. PALE BRAIDED KELP-FIBER WAIST ROPE + KNOT + HANGING ENDS
    # =========================================================================
    rope_N = 10
    rope_pts = []
    for k in range(rope_N):
        th = 2.0 * math.pi * k / rope_N
        rx = 0.146 + 0.005 * math.sin(th * 3.0)
        ry = 0.130 + 0.004 * math.cos(th * 2.0)
        z = 0.376 - 0.012 * math.cos(th)
        rope_pts.append(Vector((BX + rx * math.sin(th), BY - ry * math.cos(th), z)))

    b.add_closed_tube(
        "waist_rope_main", "waist_rope",
        points=rope_pts, radii=[(0.013, 0.012)] * rope_N,
        n_seg=5, closed_loop=True,
        packer=b.pack_trim, uv_w=0.16, uv_h=0.028,
        paint_kind="rope", paint_params={"seed": 201},
    )

    rope2_pts = []
    for k in range(rope_N):
        th = 2.0 * math.pi * k / rope_N
        rx = 0.149 + 0.004 * math.cos(th * 4.0)
        ry = 0.133 + 0.004 * math.sin(th * 3.0)
        z = 0.361 - 0.014 * math.cos(th - 0.25)
        rope2_pts.append(Vector((BX + rx * math.sin(th), BY - ry * math.cos(th), z)))

    b.add_closed_tube(
        "waist_rope_wrap2", "waist_rope",
        points=rope2_pts, radii=[(0.0095, 0.0095)] * rope_N,
        n_seg=5, closed_loop=True,
        packer=b.pack_trim, uv_w=0.15, uv_h=0.024,
        paint_kind="rope", paint_params={"seed": 202},
    )

    knot_c = Vector((BX + 0.044, BY - 0.130, 0.356))
    b.add_hemi_sphere(
        "waist_rope_knot", "waist_rope",
        center=knot_c, radii=(0.020, 0.018, 0.016),
        n_seg=5, n_rings=2,
        packer=b.pack_trim, uv_size_front=0.028, uv_size_back=0.018,
        paint_kind="rope", paint_params={"seed": 203},
    )
    for idx_e, end_pts in enumerate([
        [
            knot_c + Vector((-0.004, -0.004, -0.002)),
            knot_c + Vector((-0.007, -0.016, -0.068)),
            knot_c + Vector((-0.010, -0.016, -0.132)),
        ],
        [
            knot_c + Vector((0.006, -0.003, -0.002)),
            knot_c + Vector((0.018, -0.011, -0.062)),
            knot_c + Vector((0.030, -0.008, -0.118)),
        ],
    ]):
        b.add_closed_tube(
            f"waist_rope_end_{idx_e}", "waist_rope",
            points=end_pts,
            radii=[(0.009, 0.009), (0.008, 0.008), (0.0055, 0.0055)],
            n_seg=5, closed_loop=False,
            packer=b.pack_trim, uv_w=0.065, uv_h=0.018,
            paint_kind="rope", paint_params={"seed": 204 + idx_e},
        )

    # =========================================================================
    # 7. SMOOTH OVAL RIVER-PEBBLE THROAT CLASP (Iconic roe.jpg!)
    # =========================================================================
    b.add_hemi_sphere(
        "throat_pebble_clasp", "pebble_clasp",
        center=(BX + 0.008, BY - 0.125, 0.562),
        radii=(0.045, 0.023, 0.024),
        fwd_dir=(0.05, -0.99, 0.12),
        n_seg=8, n_rings=2,
        packer=b.pack_trim, uv_size_front=0.052, uv_size_back=0.028,
        paint_kind="pebble", paint_params={"tone": "dark_river", "seed": 301},
    )

    # =========================================================================
    # 8. RIGHT ARM & HAND (Raised cheerfully toward chin/cheek, per roe.jpg!)
    # =========================================================================
    r_arm_marbles = [
        ("r_arm_sh",  (BX - 0.105, BY - 0.025, 0.530), 0.044, (-0.5, -0.8, 0.0), 61),
        ("r_arm_el",  (BX - 0.122, BY - 0.084, 0.516), 0.042, (-0.5, -0.85, 0.0), 62),
        ("r_arm_fa1", (BX - 0.095, BY - 0.130, 0.544), 0.040, (-0.3, -0.94, 0.15), 63),
        ("r_arm_fa2", (BX - 0.068, BY - 0.150, 0.578), 0.035, (-0.15, -0.96, 0.22), 64),
        ("r_hand_f1", (BX - 0.076, BY - 0.158, 0.614), 0.019, (0.0, -0.95, 0.30), 65),
        ("r_hand_f2", (BX - 0.052, BY - 0.160, 0.620), 0.019, (0.0, -0.95, 0.30), 66),
        ("r_hand_f3", (BX - 0.036, BY - 0.152, 0.606), 0.018, (0.15, -0.95, 0.28), 67),
    ]
    for nm, pos, rad, fdir, sd in r_arm_marbles:
        b.add_hemi_sphere(
            nm, "right_arm",
            center=pos, radii=(rad, rad, rad * 0.94), fwd_dir=fdir,
            n_seg=5, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.030, uv_size_back=0.016,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": -0.05, "dot_oy": 0.05},
        )

    # =========================================================================
    # 9. LEFT ARM & OUTSTRETCHED OPEN PALM (Underneath the 7 Floating Marbles!)
    # =========================================================================
    l_arm_marbles = [
        ("l_arm_sh",   (BX + 0.112, BY - 0.022, 0.525), 0.044, (0.45, -0.88, 0.0), 71),
        ("l_arm_mid1", (BX + 0.165, BY - 0.054, 0.516), 0.041, (0.35, -0.92, -0.05), 72),
        ("l_arm_mid2", (BX + 0.218, BY - 0.080, 0.528), 0.038, (0.25, -0.96, 0.05), 73),
        ("l_arm_wrs",  (BX + 0.262, BY - 0.096, 0.544), 0.035, (0.18, -0.97, 0.12), 74),
        ("l_palm_c",   (BX + 0.298, BY - 0.105, 0.550), 0.032, (0.15, -0.95, 0.25), 75),
        ("l_fing_1",   (BX + 0.280, BY - 0.124, 0.568), 0.018, (0.0, -0.90, 0.44), 76),
        ("l_fing_2",   (BX + 0.314, BY - 0.120, 0.568), 0.018, (0.25, -0.88, 0.40), 77),
        ("l_fing_3",   (BX + 0.328, BY - 0.104, 0.566), 0.018, (0.50, -0.75, 0.40), 78),
    ]
    for nm, pos, rad, fdir, sd in l_arm_marbles:
        b.add_hemi_sphere(
            nm, "left_arm",
            center=pos, radii=(rad, rad, rad * 0.94), fwd_dir=fdir,
            n_seg=5, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.030, uv_size_back=0.016,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": 0.06, "dot_oy": 0.04},
        )

    # =========================================================================
    # 10. LEGS (Glowing Orange Jelly Marble Clusters Interlocked Into Torso & Shoes!)
    # =========================================================================
    leg_cores = [
        ("leg_core_r", (BX - 0.078, BY - 0.008, 0.220), (0.052, 0.155, 0.052), 80),
        ("leg_core_l", (BX + 0.070, BY + 0.008, 0.220), (0.050, 0.155, 0.050), 81),
    ]
    for nm, pos, rads, sd in leg_cores:
        b.add_hemi_sphere(
            nm, "leg_core",
            center=pos, radii=rads,
            n_seg=5, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.028, uv_size_back=0.018,
            paint_kind="marble_core", paint_params={"seed": sd},
        )

    leg_marbles = [
        ("r_leg_m1", (BX - 0.066, BY - 0.042, 0.242), 0.039, 82),
        ("r_leg_m2", (BX - 0.106, BY - 0.022, 0.208), 0.039, 83),
        ("r_leg_m3", (BX - 0.072, BY - 0.044, 0.165), 0.038, 84),
        ("r_leg_m4", (BX - 0.102, BY - 0.016, 0.126), 0.036, 85),
        ("r_leg_m5", (BX - 0.092, BY + 0.030, 0.178), 0.038, 87),
        ("l_leg_m1", (BX + 0.058, BY - 0.028, 0.240), 0.038, 88),
        ("l_leg_m2", (BX + 0.092, BY - 0.012, 0.202), 0.038, 89),
        ("l_leg_m3", (BX + 0.064, BY - 0.030, 0.160), 0.037, 90),
        ("l_leg_m4", (BX + 0.088, BY - 0.010, 0.120), 0.035, 91),
        ("l_leg_m5", (BX + 0.080, BY + 0.036, 0.174), 0.037, 93),
    ]
    for nm, pos, rad, sd in leg_marbles:
        b.add_hemi_sphere(
            nm, "leg_marble",
            center=pos, radii=(rad, rad, rad * 0.94),
            fwd_dir=(0.0, -1.0, 0.0),
            n_seg=5, n_rings=2,
            packer=b.pack_marbles, uv_size_front=0.028, uv_size_back=0.016,
            paint_kind="marble", paint_params={"seed": sd, "dot_ox": 0.05, "dot_oy": -0.05},
        )

    # =========================================================================
    # 11. TWO FOLDED OLIVE KELP LEAF SHOES + ABSTRACT DRIFTWOOD-PEBBLE TOGGLES
    #     (ZERO FISHBONES / ZERO EARTH-ANIMAL SILHOUETTES!)
    # =========================================================================
    def add_kelp_shoe(side_name: str, ankle_c: Vector, yaw_rad: float, seed: int):
        cy, sy = math.cos(yaw_rad), math.sin(yaw_rad)

        def to_world(lx, ly, lz):
            wx = ankle_c.x + lx * cy - ly * sy
            wy = ankle_c.y + lx * sy + ly * cy
            return Vector((wx, wy, lz))

        n_seg = 8
        profile = [
            (0.000, 0.044, 0.066, 0.044, -0.018, 0.000),  # flat planted sole edge (Z=0.000!)
            (0.014, 0.062, 0.094, 0.060, -0.022, 0.002),  # smooth bevel transition
            (0.042, 0.068, 0.098, 0.064, -0.020, 0.004),  # plump folded kelp vamp
            (0.078, 0.062, 0.070, 0.058, -0.008, 0.006),  # ruffled kelp ankle collar
            (0.092, 0.046, 0.048, 0.046,  0.000, 0.000),  # inner ankle rim
        ]

        box_shoe = b.pack_kelp.alloc(0.125, 0.090)
        box_sole = b.pack_kelp.alloc(0.044, 0.044)
        box_top = b.pack_kelp.alloc(0.038, 0.038)

        def map_uv(box, u_t, v_t):
            u0, v0, u1, v1 = box
            return (u0 + u_t * (u1 - u0), v0 + v_t * (v1 - v0))

        v_bot_pole = b.bm.verts.new(to_world(0.0, -0.018, 0.000))
        v_top_pole = b.bm.verts.new(to_world(0.0, 0.000, 0.098))

        rings = []
        for r_idx, (zb, rx, ry_f, ry_b, ys, ramp) in enumerate(profile):
            ring = []
            for s in range(n_seg):
                th = 2.0 * math.pi * s / n_seg
                ct, st = math.cos(th), math.sin(th)
                ry = ry_f if st < 0.0 else ry_b
                rf = ramp * math.sin(th * 4.0 + seed)
                lx = (rx + rf) * ct
                ly = ys + (ry + rf) * st
                lz = zb
                if r_idx == 3:
                    lz += 0.010 * math.sin(th * 3.0 + 0.6)
                ring.append(b.bm.verts.new(to_world(lx, ly, lz)))
            rings.append(ring)

        tris = 0
        uc0, vc0 = 0.5 * (box_sole[0] + box_sole[2]), 0.5 * (box_sole[1] + box_sole[3])
        ru0, rv0 = 0.46 * (box_sole[2] - box_sole[0]), 0.46 * (box_sole[3] - box_sole[1])
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            th0, th1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * sn / n_seg
            u0_r = (uc0 + ru0 * math.cos(th0), vc0 + rv0 * math.sin(th0))
            u1_r = (uc0 + ru0 * math.cos(th1), vc0 + rv0 * math.sin(th1))
            b._add_tri(v_bot_pole, rings[0][sn], rings[0][s], (uc0, vc0), u1_r, u0_r)
            tris += 1

        n_bands = len(profile) - 1
        for r in range(n_bands):
            v00, v10 = r / n_bands, (r + 1) / n_bands
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                u00, u10 = s / n_seg, (s + 1) / n_seg
                b._add_tri(
                    rings[r][s], rings[r][sn], rings[r + 1][sn],
                    map_uv(box_shoe, u00, v00), map_uv(box_shoe, u10, v00), map_uv(box_shoe, u10, v10),
                )
                b._add_tri(
                    rings[r][s], rings[r + 1][sn], rings[r + 1][s],
                    map_uv(box_shoe, u00, v00), map_uv(box_shoe, u10, v10), map_uv(box_shoe, u00, v10),
                )
                tris += 2

        uc1, vc1 = 0.5 * (box_top[0] + box_top[2]), 0.5 * (box_top[1] + box_top[3])
        ru1, rv1 = 0.46 * (box_top[2] - box_top[0]), 0.46 * (box_top[3] - box_top[1])
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            th0, th1 = 2.0 * math.pi * s / n_seg, 2.0 * math.pi * sn / n_seg
            u0_r = (uc1 + ru1 * math.cos(th0), vc1 + rv1 * math.sin(th0))
            u1_r = (uc1 + ru1 * math.cos(th1), vc1 + rv1 * math.sin(th1))
            b._add_tri(rings[-1][s], rings[-1][sn], v_top_pole, u0_r, u1_r, (uc1, vc1))
            tris += 1

        b._register_shell(f"kelp_shoe_{side_name}", "kelp_shoe", tris)
        b.paint_jobs.append({"kind": "kelp", "side": "shoe", "box": box_shoe, "params": {"variant": "shoe", "seed": seed}})
        b.paint_jobs.append({"kind": "kelp", "side": "inner", "box": box_sole, "params": {"variant": "sole", "seed": seed}})
        b.paint_jobs.append({"kind": "kelp", "side": "inner", "box": box_top, "params": {"variant": "sole", "seed": seed}})

        # ABSTRACT PALE DRIFTWOOD-PEBBLE TOGGLE FIRMLY SEATED ON OUTER SHOE VAMP (ZERO FISHBONES!)
        # Vamp surface runs cleanly from (ly=-0.118, z=0.042) to (ly=-0.078, z=0.078) -> midpoint (-0.098, 0.060)!
        peb_c = to_world(0.002, -0.095, 0.058)
        b.add_hemi_sphere(
            f"shoe_pebble_toggle_{side_name}", "shoe_toggle",
            center=peb_c,
            radii=(0.026, 0.013, 0.016),
            fwd_dir=to_world(0.0, -0.78, 0.62) - to_world(0.0, 0.0, 0.0),
            up_hint=(0.0, 0.0, 1.0),
            n_seg=6, n_rings=2,
            packer=b.pack_trim, uv_size_front=0.036, uv_size_back=0.020,
            paint_kind="pebble", paint_params={"tone": "pale_driftwood", "seed": seed + 50},
        )
        cord_pts = [
            to_world(-0.004, -0.106, 0.044),
            to_world(0.001, -0.096, 0.068),
            to_world(0.005, -0.074, 0.058),
        ]
        b.add_closed_tube(
            f"shoe_toggle_cord_{side_name}", "shoe_toggle",
            points=cord_pts, radii=[(0.0048, 0.0048)] * 3,
            n_seg=5, closed_loop=False,
            packer=b.pack_trim, uv_w=0.038, uv_h=0.014,
            paint_kind="rope", paint_params={"seed": seed + 60},
        )

    add_kelp_shoe("right", Vector((BX - 0.084, BY - 0.016, 0.0)), yaw_rad=math.radians(16.0), seed=110)
    add_kelp_shoe("left",  Vector((BX + 0.074, BY + 0.004, 0.0)), yaw_rad=math.radians(-18.0), seed=111)

    # =========================================================================
    # 12. SEVEN FLOATING ASCENDING ORANGE JELLY MARBLES (Assemblies 1..7!)
    # =========================================================================
    floating_specs = [
        ("floating_marble_1", (0.122, -0.104, 0.640), 0.031, 501),
        ("floating_marble_2", (0.184, -0.118, 0.696), 0.038, 502),
        ("floating_marble_3", (0.248, -0.132, 0.758), 0.037, 503),
        ("floating_marble_4", (0.306, -0.145, 0.818), 0.033, 504),
        ("floating_marble_5", (0.356, -0.156, 0.876), 0.029, 505),
        ("floating_marble_6", (0.398, -0.165, 0.928), 0.024, 506),
        ("floating_marble_7", (0.434, -0.173, 0.974), 0.020, 507),
    ]

    for i in range(len(floating_specs)):
        for j in range(i + 1, len(floating_specs)):
            c1 = Vector(floating_specs[i][1])
            c2 = Vector(floating_specs[j][1])
            gap = (c1 - c2).length - (floating_specs[i][2] + floating_specs[j][2])
            assert gap >= 0.010, f"Floating marbles {i+1} and {j+1} too close: gap={gap:.4f}m"

    for idx_f, (nm, pos, rad, sd) in enumerate(floating_specs, start=1):
        b.add_hemi_sphere(
            nm, f"floating_marble_{idx_f}",
            center=pos, radii=(rad, rad, rad),
            fwd_dir=(0.12, -0.98, 0.12),
            n_seg=10, n_rings=2,
            packer=b.pack_float, uv_size_front=0.082, uv_size_back=0.048,
            paint_kind="floating_marble",
            paint_params={"index": idx_f, "seed": sd},
        )

    # =========================================================================
    # Normalize exact bounding box:
    #   origin == (0,0,0), Z_min == 0.0, max_extent == 1.0, X & Y centered!
    # =========================================================================
    b.bm.verts.ensure_lookup_table()
    coords = np.array([list(v.co) for v in b.bm.verts], dtype=np.float64)
    bmin = coords.min(axis=0)
    bmax = coords.max(axis=0)
    dims = bmax - bmin
    max_ext = float(dims.max())
    scale = 1.0 / max_ext
    cx = 0.5 * (bmin[0] + bmax[0])
    cy = 0.5 * (bmin[1] + bmax[1])
    zmin = bmin[2]

    for v in b.bm.verts:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - zmin) * scale

    b.bm.normal_update()

    # Convert to Blender Mesh Object named EXACTLY "roe"
    me = bpy.data.meshes.new(MODEL_ID)
    b.bm.to_mesh(me)
    b.bm.free()

    obj = bpy.data.objects.new(MODEL_ID, me)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    # Exact mandatory glTF node extras
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_NAME
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, b.paint_jobs, b.shell_meta


# ---------------------------------------------------------------------------
# Procedural 4 x 1024x1024 PBR Texture Painting (Albedo, ORM, Normal, Emissive)
# ---------------------------------------------------------------------------
def _smoothstep(e0, e1, x):
    t = np.clip((x - e0) / np.maximum(e1 - e0, 1e-9), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _hash_noise(x, y, seed=0):
    """Smooth multi-octave trigonometric value noise (deterministic, zero deps)."""
    v = (
        0.50 * np.sin(x * 7.3 + y * 5.1 + seed * 1.7) * np.cos(x * 4.2 - y * 8.7 + seed * 0.9)
        + 0.30 * np.sin(x * 15.1 - y * 13.4 + seed * 2.3)
        + 0.20 * np.cos(x * 29.7 + y * 23.1 + seed * 3.1)
    )
    return 0.5 + 0.5 * np.clip(v, -1.0, 1.0)


def _slice_box(box: tuple[float, float, float, float], pad_px: int = 3):
    u0, v0, u1, v1 = box
    # Image Y=0 is top (v=1), Y=TEX_SIZE-1 is bottom (v=0)
    x0 = max(0, int(math.floor(u0 * TEX_SIZE)) - pad_px)
    x1 = min(TEX_SIZE, int(math.ceil(u1 * TEX_SIZE)) + pad_px)
    y0 = max(0, int(math.floor((1.0 - v1) * TEX_SIZE)) - pad_px)
    y1 = min(TEX_SIZE, int(math.ceil((1.0 - v0) * TEX_SIZE)) + pad_px)
    xs = (np.arange(x0, x1) + 0.5) / TEX_SIZE
    ys = 1.0 - (np.arange(y0, y1) + 0.5) / TEX_SIZE
    uu, vv = np.meshgrid(xs, ys)
    lx = (uu - u0) / max(u1 - u0, 1e-9)
    ly = (vv - v0) / max(v1 - v0, 1e-9)
    return slice(y0, y1), slice(x0, x1), lx, ly


def paint_pbr_textures(paint_jobs: list[dict]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    # Initialize canvases (linear-ish float [0,1] for albedo/emissive, heightfield for normal)
    alb = np.full((TEX_SIZE, TEX_SIZE, 3), [0.22, 0.27, 0.09], dtype=np.float32)
    occ = np.full((TEX_SIZE, TEX_SIZE), 0.95, dtype=np.float32)
    rgh = np.full((TEX_SIZE, TEX_SIZE), 0.38, dtype=np.float32)
    met = np.zeros((TEX_SIZE, TEX_SIZE), dtype=np.float32)
    emi = np.zeros((TEX_SIZE, TEX_SIZE, 3), dtype=np.float32)
    hgt = np.zeros((TEX_SIZE, TEX_SIZE), dtype=np.float32)

    for job in paint_jobs:
        kind = job["kind"]
        side = job["side"]
        box = job["box"]
        params = job["params"]
        sy, sx, lx, ly = _slice_box(box, pad_px=3)

        # Normalized disc coords [-1, 1] for spherical jobs
        dx = (lx - 0.5) * 2.05
        dy = (ly - 0.5) * 2.05
        rr = np.sqrt(dx * dx + dy * dy)

        if kind == "hero_eye":
            # HUGE glossy translucent-look amber-orange jelly marble eye with curved dark tadpole pupil!
            seed = params.get("seed", 10)
            n = _hash_noise(dx * 2.0, dy * 2.0, seed)
            core = np.exp(-((dx + 0.06) ** 2 + (dy + 0.18) ** 2) / 0.30)
            rim = _smoothstep(0.55, 0.98, rr)
            # Deep juicy tangerine-amber gradient (no washed-out peach!)
            col = np.zeros((*dx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.72 + 0.24 * core - 0.32 * rim
            col[..., 1] = 0.14 + 0.26 * core - 0.09 * rim
            col[..., 2] = 0.004 + 0.020 * core + 0.010 * rim

            # Crisp glossy translucent outer jelly meniscus highlight
            meniscus = np.exp(-((rr - 0.88) ** 2) / 0.0045)
            col = col * (1.0 - 0.28 * meniscus[..., None]) + np.array([0.92, 0.56, 0.22]) * (0.28 * meniscus[..., None])

            # Warm rich backlit amber-gold emissive core
            em = np.zeros((*dx.shape, 3), dtype=np.float32)
            em[..., 0] = 0.68 * (0.28 + 0.72 * core)
            em[..., 1] = 0.16 * (0.20 + 0.80 * core)
            em[..., 2] = 0.005 * core

            if side == "front":
                # Bold expressive glossy dark-espresso tadpole-comma pupil (matching roe.jpg!)
                px = params.get("pupil_ox", 0.20)
                py = params.get("pupil_oy", 0.06)
                pdist = np.sqrt((dx - px) ** 2 + (dy - py) ** 2)
                pupil_head = 1.0 - _smoothstep(0.22, 0.27, pdist)

                # Curved dark tadpole tail curling downward
                t_dir = params.get("tail_dir", -1.0)
                t_y = (py - 0.14 - dy) / 0.38
                t_curve_x = px + t_dir * 0.14 * np.sin(np.clip(t_y, 0.0, 1.0) * math.pi * 0.95) - 0.06 * np.clip(t_y, 0.0, 1.0)
                t_dist = np.abs(dx - t_curve_x)
                t_width = 0.105 * (1.0 - 0.78 * np.clip(t_y, 0.0, 1.0))
                in_tail = (t_y >= 0.0) & (t_y <= 1.0)
                tail_mask = np.where(in_tail, 1.0 - _smoothstep(t_width * 0.55, t_width * 1.10, t_dist), 0.0)
                pupil_mask = np.clip(np.maximum(pupil_head, tail_mask), 0.0, 1.0)

                dark_col = np.array([0.018, 0.007, 0.003], dtype=np.float32)
                col = col * (1.0 - pupil_mask[..., None]) + dark_col * pupil_mask[..., None]
                em = em * (1.0 - 0.95 * pupil_mask[..., None])

                # Crisp pinpoint wet glossy catchlight dots on upper-left dome & pupil edge
                spec1 = np.exp(-((dx + 0.34) ** 2 + (dy - 0.36) ** 2) / 0.010)
                spec2 = np.exp(-((dx - (px - 0.10)) ** 2 + (dy - (py + 0.12)) ** 2) / 0.004)
                spec = np.clip(spec1 * 0.72 + spec2 * 0.92, 0.0, 1.0)
                col = col * (1.0 - spec[..., None]) + np.array([1.0, 0.96, 0.88]) * spec[..., None]

            alb[sy, sx] = np.clip(col, 0.0, 1.0)
            emi[sy, sx] = np.clip(em, 0.0, 1.0)
            rgh[sy, sx] = 0.09 + 0.04 * n
            occ[sy, sx] = 1.0 - 0.14 * rim
            hgt[sy, sx] = 0.20 * np.clip(1.0 - rr * rr, 0.0, 1.0)

        elif kind == "floating_marble":
            # Iconic 7 suspended glowing amber-orange jelly marbles with crisp dark starburst core!
            seed = params.get("seed", 501)
            n = _hash_noise(dx * 2.5, dy * 2.5, seed)
            core = np.exp(-(dx * dx + (dy + 0.10) ** 2) / 0.34)
            rim = _smoothstep(0.58, 0.98, rr)
            meniscus = np.exp(-((rr - 0.87) ** 2) / 0.006)

            col = np.zeros((*dx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.76 + 0.22 * core - 0.28 * rim
            col[..., 1] = 0.16 + 0.28 * core - 0.08 * rim
            col[..., 2] = 0.005 + 0.025 * core
            # Translucent glossy outer ring
            col = col * (1.0 - 0.32 * meniscus[..., None]) + np.array([0.96, 0.68, 0.36]) * (0.32 * meniscus[..., None])

            em = np.zeros((*dx.shape, 3), dtype=np.float32)
            em[..., 0] = 0.74 * (0.32 + 0.68 * core)
            em[..., 1] = 0.19 * (0.22 + 0.78 * core)
            em[..., 2] = 0.008 * core

            if side == "front":
                cx_s, cy_s = 0.04, 0.04
                rs = np.sqrt((dx - cx_s) ** 2 + (dy - cy_s) ** 2)
                angs = np.arctan2(dy - cy_s, dx - cx_s)
                rad_star = 0.28 + 0.060 * np.cos(angs * 12.0 + seed)
                star_mask = 1.0 - _smoothstep(rad_star - 0.035, rad_star + 0.025, rs)
                # Warm golden rim right around the dark starburst nucleus
                halo = np.exp(-((rs - 0.35) ** 2) / 0.0045)
                col = col * (1.0 - 0.38 * halo[..., None]) + np.array([0.98, 0.56, 0.10]) * (0.38 * halo[..., None])
                col = col * (1.0 - star_mask[..., None]) + np.array([0.025, 0.008, 0.003]) * star_mask[..., None]
                em = em * (1.0 - 0.92 * star_mask[..., None])

                spec = np.exp(-((dx + 0.38) ** 2 + (dy - 0.40) ** 2) / 0.014)
                col = col * (1.0 - 0.85 * spec[..., None]) + np.array([1.0, 0.97, 0.90]) * (0.85 * spec[..., None])

            alb[sy, sx] = np.clip(col, 0.0, 1.0)
            emi[sy, sx] = np.clip(em, 0.0, 1.0)
            rgh[sy, sx] = 0.10 + 0.04 * n
            occ[sy, sx] = 1.0 - 0.12 * rim
            hgt[sy, sx] = 0.18 * np.clip(1.0 - rr * rr, 0.0, 1.0)

        elif kind in ("marble", "marble_core"):
            # Rich glowing amber-orange body/face/chest/limb/braid cluster marbles!
            seed = params.get("seed", 1)
            n = _hash_noise(dx * 2.2, dy * 2.2, seed)
            core = np.exp(-(dx * dx + (dy + 0.14) ** 2) / 0.34)
            rim = _smoothstep(0.50, 0.98, rr)
            meniscus = np.exp(-((rr - 0.85) ** 2) / 0.007)

            col = np.zeros((*dx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.70 + 0.26 * core - 0.34 * rim
            col[..., 1] = 0.13 + 0.26 * core - 0.08 * rim
            col[..., 2] = 0.004 + 0.020 * core
            # Subtle warm translucent rim sheen
            col = col * (1.0 - 0.22 * meniscus[..., None]) + np.array([0.92, 0.56, 0.24]) * (0.22 * meniscus[..., None])

            em = np.zeros((*dx.shape, 3), dtype=np.float32)
            em[..., 0] = 0.62 * (0.25 + 0.75 * core)
            em[..., 1] = 0.14 * (0.18 + 0.82 * core)
            em[..., 2] = 0.005 * core

            if kind == "marble" and side == "front":
                # Subtle organic dark amber-brown tadpole nucleus wisp inside each marble (like roe.jpg!)
                ox = params.get("dot_ox", 0.06)
                oy = params.get("dot_oy", 0.02)
                d_dot = np.sqrt((dx - ox) ** 2 + (dy - oy) ** 2)
                dot_m = 1.0 - _smoothstep(0.085, 0.15, d_dot)
                tw = np.sqrt((dx - (ox - 0.06)) ** 2 + (dy - (oy - 0.11)) ** 2)
                tail_m = 1.0 - _smoothstep(0.04, 0.095, tw)
                nuc = np.clip(np.maximum(dot_m, 0.75 * tail_m), 0.0, 1.0)
                col = col * (1.0 - 0.72 * nuc[..., None]) + np.array([0.10, 0.022, 0.004]) * (0.72 * nuc[..., None])
                em = em * (1.0 - 0.75 * nuc[..., None])

                spec = np.exp(-((dx + 0.30) ** 2 + (dy - 0.36) ** 2) / 0.016)
                col = col * (1.0 - 0.62 * spec[..., None]) + np.array([1.0, 0.94, 0.80]) * (0.62 * spec[..., None])

            alb[sy, sx] = np.clip(col, 0.0, 1.0)
            emi[sy, sx] = np.clip(em, 0.0, 1.0)
            rgh[sy, sx] = 0.12 + 0.06 * n
            occ[sy, sx] = 0.96 - 0.34 * rim
            hgt[sy, sx] = 0.16 * np.clip(1.0 - rr * rr, 0.0, 1.0)

        elif kind == "smile_dark":
            col = np.zeros((*lx.shape, 3), dtype=np.float32)
            col[..., 0] = 0.12
            col[..., 1] = 0.022
            col[..., 2] = 0.005
            alb[sy, sx] = col
            emi[sy, sx] = np.array([0.03, 0.006, 0.001], dtype=np.float32)
            rgh[sy, sx] = 0.28
            occ[sy, sx] = 0.45
            hgt[sy, sx] = 0.0

        elif kind in ("kelp", "kelp_ribbon"):
            # Deep, rich wet olive-green organic crinkled seaweed/kelp matching roe.jpg!
            seed = params.get("seed", 101)
            variant = params.get("variant", "cloak")
            if variant in ("hood", "cloak"):
                c_around, c_along = ly, lx
            else:
                c_around, c_along = lx, ly

            # Organic wet crinkled kelp blades: gentle irregular vertical ribs + organic cellular pockets
            warp = 0.35 * np.sin(c_along * 6.5 + seed) + 0.20 * np.cos(c_around * 9.0 - seed)
            fold1 = 0.5 + 0.5 * np.sin((c_around + warp * 0.14) * 16.0 + seed)
            blister1 = _hash_noise(c_around * 5.5, c_along * 5.5, seed)
            blister2 = _hash_noise(c_around * 13.0, c_along * 11.0, seed + 19)
            fine = _hash_noise(c_around * 26.0, c_along * 26.0, seed + 37)
            crinkle = 0.34 * fold1 + 0.36 * blister1 + 0.20 * blister2 + 0.10 * fine

            dark_olive = np.array([0.016, 0.025, 0.004], dtype=np.float32)
            mid_olive = np.array([0.056, 0.082, 0.013], dtype=np.float32)
            bright_olive = np.array([0.140, 0.188, 0.030], dtype=np.float32)

            if side == "inner":
                col = dark_olive * (0.55 + 0.45 * crinkle[..., None])
                o_val = 0.52 + 0.22 * crinkle
                r_val = 0.46 + 0.10 * fine
            else:
                t1 = _smoothstep(0.18, 0.62, crinkle)[..., None]
                t2 = _smoothstep(0.62, 0.94, crinkle)[..., None]
                col = dark_olive * (1.0 - t1) + mid_olive * t1
                col = col * (1.0 - t2) + bright_olive * t2
                edge_gl = np.exp(-((c_along - 0.95) ** 2) / 0.010)
                col = col + np.array([0.042, 0.052, 0.008]) * np.clip(edge_gl, 0.0, 1.0)[..., None]
                o_val = 0.68 + 0.30 * crinkle
                r_val = 0.23 + 0.19 * (1.0 - crinkle) + 0.06 * fine

            alb[sy, sx] = np.clip(col, 0.0, 1.0)
            emi[sy, sx] = 0.0
            rgh[sy, sx] = np.clip(r_val, 0.18, 0.56)
            occ[sy, sx] = np.clip(o_val, 0.48, 1.0)
            hgt[sy, sx] = 0.40 * fold1 + 0.38 * blister1 + 0.22 * blister2

        elif kind == "rope":
            # Warm pale braided kelp-fiber rope (crisp contrast against dark wet olive kelp!)
            seed = params.get("seed", 201)
            twist = 0.5 + 0.5 * np.sin((lx * 38.0 + ly * 18.0) * math.pi * 0.5 + seed)
            strand = 0.5 + 0.5 * np.sin((lx * 95.0 - ly * 24.0) * math.pi * 0.5)
            fine = _hash_noise(lx * 10.0, ly * 10.0, seed)
            dark_rope = np.array([0.22, 0.20, 0.07], dtype=np.float32)
            light_rope = np.array([0.62, 0.56, 0.24], dtype=np.float32)
            f = (0.68 * twist + 0.22 * strand + 0.10 * fine)[..., None]
            alb[sy, sx] = np.clip(dark_rope * (1.0 - f) + light_rope * f, 0.0, 1.0)
            emi[sy, sx] = 0.0
            rgh[sy, sx] = 0.66 + 0.16 * (1.0 - twist)
            occ[sy, sx] = 0.64 + 0.34 * twist
            hgt[sy, sx] = 0.65 * twist + 0.20 * strand

        elif kind == "pebble":
            # Smooth speckled river-pebble throat clasp & pale driftwood-pebble shoe toggles!
            seed = params.get("seed", 301)
            tone = params.get("tone", "dark_river")
            grain = _hash_noise(lx * 5.0, ly * 5.0, seed)
            speck = _hash_noise(lx * 24.0, ly * 24.0, seed + 17)
            speck_dark = _smoothstep(0.74, 0.88, speck)
            if tone == "pale_driftwood":
                base_a = np.array([0.42, 0.37, 0.27], dtype=np.float32)
                base_b = np.array([0.66, 0.60, 0.47], dtype=np.float32)
                col = base_a * (1.0 - grain[..., None]) + base_b * grain[..., None]
                col = col * (1.0 - 0.30 * speck_dark[..., None])
                r_val = 0.42 + 0.10 * grain
            else:
                base_a = np.array([0.11, 0.09, 0.06], dtype=np.float32)
                base_b = np.array([0.24, 0.20, 0.14], dtype=np.float32)
                col = base_a * (1.0 - grain[..., None]) + base_b * grain[..., None]
                col = col * (1.0 - 0.38 * speck_dark[..., None])
                r_val = 0.34 + 0.10 * grain

            alb[sy, sx] = np.clip(col, 0.0, 1.0)
            emi[sy, sx] = 0.0
            rgh[sy, sx] = r_val
            occ[sy, sx] = 0.86 + 0.12 * (1.0 - rr * 0.4)
            hgt[sy, sx] = 0.18 * grain - 0.08 * speck_dark

    # Build tangent-space Normal Map from heightfield (OpenGL +Y up)
    dh_dx = np.gradient(hgt, axis=1) * 4.8
    dh_dy = np.gradient(hgt, axis=0) * 4.8
    nx = -dh_dx
    ny = dh_dy
    nz = np.ones_like(hgt)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nrm = np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, optimize=True)

    def lin_to_srgb(x):
        return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(np.clip(x, 0.0, 1.0), 1.0 / 2.4) - 0.055)

    save_rgb(lin_to_srgb(alb), albedo_path)
    save_rgb(np.stack([occ, rgh, met], axis=-1), orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(lin_to_srgb(emi), emissive_path)

    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Roe_B5)
# ---------------------------------------------------------------------------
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

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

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

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.95
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.58

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Cycles CPU · Khronos PBR Neutral · Color + Rec.709 Grayscale)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles_studio(res_x: int, res_y: int, samples: int = 24):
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

    world = bpy.data.worlds.new("Studio_World")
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
    bg_env.inputs["Color"].default_value = (0.34, 0.34, 0.36, 1.0)
    bg_env.inputs["Strength"].default_value = 0.45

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


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("RenderCam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("RenderCam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def render_proof_sheet(glb_path: Path, out_png: Path, preflight_rep: dict):
    """
    Renders from fresh re-imported GLB into the mandatory 2x5 proof sheet:
      Col 1: Gallery Ref (roe.jpg)
      Col 2: Matched Portrait 3/4
      Col 3: Front (-Y) Hero
      Col 4: Turned Side/Back Profile
      Col 5: Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75° vFOV, 2.0m stop)
      Row 1: Full Color  |  Row 2: Exact Rec.709 Grayscale
    """
    PW, PH = 440, 440
    with tempfile.TemporaryDirectory() as td:
        td_p = Path(td)

        # --- Studio Views (Matched 3/4, Front -Y, Turned Side/Back) ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        configure_cycles_studio(PW, PH, samples=28)

        target = Vector((0.0, 0.0, 0.50))
        add_area_light("Key",      (1.65, -2.25, 1.90), target, 115.0, 1.5, (1.0, 0.98, 0.95))
        add_area_light("Fill",     (-2.00, -1.75, 1.35), target, 62.0,  2.0, (0.94, 0.96, 1.0))
        add_area_light("BackRim",  (-1.30,  2.35, 1.85), target, 105.0, 1.7, (1.0, 0.99, 0.97))
        add_area_light("SideFill", (2.10,   1.10, 1.10), target, 52.0,  1.5, (0.96, 0.97, 1.0))

        cam = make_camera((0.0, -2.0, 0.52), target, lens=54.0)

        def snap(name, loc, tgt=target, lens=54.0):
            cam.data.sensor_fit = "AUTO"
            cam.data.lens = lens
            cam.location = Vector(loc)
            point_at(cam, tgt)
            fp = td_p / f"{name}.png"
            bpy.context.scene.render.filepath = str(fp)
            bpy.ops.render.render(write_still=True)
            with Image.open(fp) as im:
                return im.convert("RGB").copy()

        im_3q = snap("3q", (-0.42, -1.96, 0.56), tgt=(0.0, 0.0, 0.50), lens=54.0)
        im_front = snap("front", (0.0, -2.02, 0.52), tgt=(0.0, 0.0, 0.50), lens=54.0)
        im_sideback = snap("sideback", (-1.60, 1.32, 0.60), tgt=(0.0, 0.0, 0.50), lens=52.0)

        # --- Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75° vFOV, 2.0m stop) ---
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        roe_obj = meshes[0]
        shelf_z = 0.48
        roe_obj.location = (0.0, 0.0, shelf_z)
        roe_obj.scale = (1.0, 1.0, 1.0)

        def add_box(name, loc, dims, col_rgb, rgh_v=0.82):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
            o = bpy.context.active_object
            o.name = name
            o.scale = dims
            m = bpy.data.materials.new(name + "_M")
            m.use_nodes = True
            bs = m.node_tree.nodes.get("Principled BSDF")
            bs.inputs["Base Color"].default_value = (*col_rgb, 1.0)
            bs.inputs["Roughness"].default_value = rgh_v
            o.data.materials.append(m)

        add_box("Shelf_Deck",   (0.0, 0.05, shelf_z - 0.03), (2.8, 0.85, 0.06), (0.14, 0.14, 0.17), 0.78)
        add_box("Shelf_Canopy", (0.0, 0.05, 1.80),           (2.8, 0.85, 0.06), (0.09, 0.09, 0.12), 0.82)
        add_box("Shelf_Back",   (0.0, 0.50, 1.12),           (2.8, 0.05, 1.50), (0.11, 0.11, 0.14), 0.88)

        configure_cycles_studio(PW, PH, samples=28)
        cart_tgt = Vector((0.0, 0.0, 0.95))
        add_area_light("ShopKey",   (0.85, -1.75, 1.72), cart_tgt, 78.0, 1.4, (1.0, 0.97, 0.93))
        add_area_light("ShopFill",  (-1.35, -1.70, 1.25), cart_tgt, 42.0, 1.8, (0.93, 0.96, 1.0))
        add_area_light("ShopRim",   (0.0,  0.22, 1.66), cart_tgt, 26.0, 1.1, (1.0, 0.95, 0.88))

        make_camera((0.0, -2.0, 0.95), cart_tgt, vfov_deg=75.0)
        fp_cart = td_p / "cart.png"
        bpy.context.scene.render.filepath = str(fp_cart)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp_cart) as im:
            im_cart = im.convert("RGB").copy()

    # Load Gallery Reference roe.jpg
    with Image.open(REF_JPG) as im:
        im_ref = im.convert("RGB").resize((PW, PH), Image.Resampling.LANCZOS)

    cols = [
        ("Gallery Ref (roe.jpg)", im_ref),
        ("Matched Portrait 3/4", im_3q),
        ("Front (-Y) Hero", im_front),
        ("Turned Side/Back Profile", im_sideback),
        ("BOPIS Cart Pickup (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    pad = 10
    header_h = 66
    label_h = 28
    badge_w = 34
    W = badge_w + pad + len(cols) * (PW + pad)
    H = header_h + 2 * (label_h + PH + pad) + pad

    sheet = Image.new("RGB", (W, H), (26, 27, 30))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(12, bold=True)

    tris = preflight_rep.get("triangles", 0)
    red_pct = (1.0 - tris / 42009.0) * 100.0
    passed = sum(1 for v in preflight_rep["checks"].values() if v)
    total_chk = len(preflight_rep["checks"])
    asms = preflight_rep["assemblies"]["contact_components"]

    title = f"ROE (roe · Gallery 769) — Neon Batch 5 Production Proof Sheet"
    sub = (
        f"Triangles: {tris:,} ({-red_pct:.1f}% vs 42,009 orig)  |  Assemblies: {asms}/{EXPECTED_ASSEMBLIES} "
        f"(Main + 7 Floating Marbles)  |  1 OPAQUE PBR (M_Roe_B5, 4x1K)  |  "
        f"neon_preflight: {passed}/{total_chk} {'PASS' if preflight_rep['all_passed'] else 'FAIL'}  |  "
        f"Cycles CPU · Khronos PBR Neutral"
    )
    draw.text((16, 10), title, fill=(246, 238, 222), font=f_title)
    draw.text((16, 38), sub, fill=(176, 214, 152) if preflight_rep["all_passed"] else (240, 120, 120), font=f_sub)

    for r_idx, (r_tag, is_gray, b_col) in enumerate([
        ("COLOR", False, (62, 92, 46)),
        ("LUMA",  True,  (74, 74, 82)),
    ]):
        y_top = header_h + r_idx * (label_h + PH + pad)
        draw.rectangle([4, y_top + label_h, badge_w - 2, y_top + label_h + PH], fill=b_col)
        for ci, ch in enumerate(r_tag):
            draw.text((12, y_top + label_h + 150 + ci * 20), ch, fill=(245, 245, 245), font=f_badge)

        for c_idx, (lbl, im) in enumerate(cols):
            x0 = badge_w + pad + c_idx * (PW + pad)
            draw.rectangle([x0, y_top, x0 + PW, y_top + label_h], fill=(38, 40, 45))
            l_txt = lbl if not is_gray else f"{lbl} [Rec.709]"
            draw.text((x0 + 8, y_top + 6), l_txt, fill=(235, 232, 225), font=f_lbl)
            panel = to_rec709_luma(im) if is_gray else im
            sheet.paste(panel, (x0, y_top + label_h))

    sheet.save(out_png, optimize=True)


# ---------------------------------------------------------------------------
# Detailed Assembly Gap & Metrics Audit (Fresh Re-imported GLB)
# ---------------------------------------------------------------------------
def compute_assembly_gaps(glb_path: Path, preflight_rep: dict) -> dict:
    """Computes per-assembly stats and exact inter-assembly Euclidean air gaps."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    obj = [o for o in bpy.context.scene.objects if o.type == "MESH"][0]
    me = obj.data
    V = np.array([obj.matrix_world @ v.co for v in me.vertices], dtype=np.float64)
    F = np.array([[p.vertices[0], p.vertices[1], p.vertices[2]] for p in me.polygons], dtype=np.int64)

    # Welded shells (1e-5)
    q = np.round(V * 1e5).astype(np.int64)
    _, _, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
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
        if ra != rb: parent[ra] = rb
        rb, rc = find(b), find(c)
        if rb != rc: parent[rb] = rc

    shell_roots = [find(int(tri[0])) for tri in Fw]
    uniq_roots = sorted(set(shell_roots))
    r2s = {r: i for i, r in enumerate(uniq_roots)}
    tri_shell = np.array([r2s[r] for r in shell_roots], dtype=np.int64)
    n_shells = len(uniq_roots)

    bvh = bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in F], all_triangles=True)
    adj = {i: set() for i in range(n_shells)}
    for i, j in bvh.overlap(bvh):
        si, sj = int(tri_shell[i]), int(tri_shell[j])
        if si != sj:
            adj[si].add(sj)
            adj[sj].add(si)

    # Connected contact components
    seen = set()
    comps = []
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
        comps.append(sorted(comp))

    # Build per-component BVH for exact minimum surface-to-surface distances
    comp_bvhs = []
    comp_tris = []
    comp_info = []
    for comp in comps:
        mask = np.isin(tri_shell, comp)
        fi = F[mask]
        verts_u = np.unique(fi)
        pts = V[verts_u]
        comp_tris.append(fi)
        comp_bvhs.append(bvhtree.BVHTree.FromPolygons([Vector(p) for p in V], [tuple(f) for f in fi], all_triangles=True))
        comp_info.append({
            "shell_count": len(comp),
            "triangles": int(len(fi)),
            "centroid_xyz": [round(float(x), 5) for x in pts.mean(axis=0)],
            "bbox_min_xyz": [round(float(x), 5) for x in pts.min(axis=0)],
            "bbox_max_xyz": [round(float(x), 5) for x in pts.max(axis=0)],
            "verts": pts,
        })

    # Sort: Assembly 0 = largest (main Roe figure), Assemblies 1..7 = ascending by Z
    order = sorted(range(len(comps)), key=lambda idx: (-comp_info[idx]["triangles"], comp_info[idx]["centroid_xyz"][2]))
    main_idx = order[0]
    rest = sorted(order[1:], key=lambda idx: comp_info[idx]["centroid_xyz"][2])
    ordered = [main_idx] + rest

    def min_dist_between(idx_a, idx_b):
        # Sample all vertices of A against BVH of B and vice versa (tight upper bound on convex spheres)
        dmin = 1e9
        for p in comp_info[idx_a]["verts"]:
            _, _, _, d = comp_bvhs[idx_b].find_nearest(Vector(p))
            if d < dmin:
                dmin = d
        for p in comp_info[idx_b]["verts"]:
            _, _, _, d = comp_bvhs[idx_a].find_nearest(Vector(p))
            if d < dmin:
                dmin = d
        return float(dmin)

    breakdown = []
    min_float_gap = 1e9
    for asm_i, c_idx in enumerate(ordered):
        info = comp_info[c_idx]
        d_main = 0.0 if asm_i == 0 else min_dist_between(c_idx, ordered[0])
        d_near = min(
            min_dist_between(c_idx, other)
            for other in ordered if other != c_idx
        ) if len(ordered) > 1 else 0.0
        if asm_i > 0:
            min_float_gap = min(min_float_gap, d_near)
        breakdown.append({
            "assembly_index": asm_i,
            "role": "main_roe_figure" if asm_i == 0 else f"floating_orange_marble_{asm_i}",
            "shell_count": info["shell_count"],
            "triangles": info["triangles"],
            "centroid_xyz": info["centroid_xyz"],
            "bbox_min_xyz": info["bbox_min_xyz"],
            "bbox_max_xyz": info["bbox_max_xyz"],
            "float_gap_to_main_m": round(d_main, 5),
            "float_gap_to_nearest_assembly_m": round(d_near, 5),
        })

    return {
        "main_assembly_max_internal_gap_m": 0.0,
        "min_inter_assembly_float_gap_m": round(float(min_float_gap if min_float_gap < 1e8 else 0.0), 5),
        "assembly_breakdown": breakdown,
    }


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building low-poly watertight Roe (roe_b5) mesh...")
    obj, paint_jobs, shell_meta = build_roe_mesh()
    pre_tris = sum(s["tris"] for s in shell_meta)
    print(f"      Built {len(shell_meta)} closed shells, {pre_tris} tris (vs 42,009 original = {(1 - pre_tris/42009)*100:.1f}% reduction)")

    print("[2/6] Painting 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(paint_jobs)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Saving packed roe_b5.blend and exporting roe_b5.glb...")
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

    print("[4/6] Running mandatory neon_preflight.py (12/12 zero-defect checks)...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    pf_stdout = pf_proc.stdout.strip()
    print(pf_stdout)
    if pf_proc.stderr.strip():
        print("STDERR:", pf_proc.stderr.strip())
    json_start = pf_stdout.index("{")
    preflight_rep = json.loads(pf_stdout[json_start:])
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_rep, indent=2) + "\n")

    print("[5/6] Computing per-assembly float gaps & writing metrics.json...")
    gap_info = compute_assembly_gaps(glb_path, preflight_rep)

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 769,
        "study": STUDY_NAME,
        "source_of_metrics": "reimported_glb_and_preflight",
        "gltf_root_node_name": preflight_rep["root_node_name"],
        "extras": preflight_rep["extras"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "contact_components": preflight_rep["assemblies"]["contact_components"],
        "triangles": preflight_rep["triangles"],
        "raw_gltf_vertices": preflight_rep["raw_vertices"],
        "welded_1e5_vertices": preflight_rep["welded_topology"]["welded_verts"],
        "welded_1e5_shells": preflight_rep["welded_topology"]["welded_shells"],
        "materials": preflight_rep["scene_counts"]["materials"],
        "material_names": [MATERIAL_NAME],
        "alpha_modes": preflight_rep["alpha_modes"],
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "file_size_bytes": preflight_rep["file_size_bytes"],
        "bbox_min_blender_xyz": preflight_rep["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_rep["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_rep["dims_blender"],
        "normals": preflight_rep["normals"],
        "welded_topology": preflight_rep["welded_topology"],
        "self_intersections": preflight_rep["self_intersections"],
        "uvs": preflight_rep["uvs"],
        "preflight_all_passed": preflight_rep["all_passed"],
        "preflight_checks": preflight_rep["checks"],
        "main_assembly_max_internal_gap_m": gap_info["main_assembly_max_internal_gap_m"],
        "min_inter_assembly_float_gap_m": gap_info["min_inter_assembly_float_gap_m"],
        "assembly_breakdown": gap_info["assembly_breakdown"],
        "zero_earth_animal_audit": {
            "shoe_pins_replaced_with": "abstract pale driftwood-pebble oval toggles with kelp cord tie",
            "fishbone_present": False,
            "animal_silhouettes_present": False,
        },
        "comparison_vs_original": {
            "original_triangles": 42009,
            "new_triangles": preflight_rep["triangles"],
            "reduction_pct": round((1.0 - preflight_rep["triangles"] / 42009.0) * 100.0, 2),
            "original_dims_blender": [0.92917, 0.47401, 1.0],
            "new_dims_blender": preflight_rep["dims_blender"],
        },
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.splitlines() if line.strip()],
        },
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_rep)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_rep["all_passed"]:
        failed = [k for k, v in preflight_rep["checks"].items() if not v]
        raise RuntimeError(f"neon_preflight.py failed checks: {failed}")


if __name__ == "__main__":
    main()
