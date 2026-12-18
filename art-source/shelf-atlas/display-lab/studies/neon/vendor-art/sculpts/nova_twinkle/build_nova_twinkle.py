#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Nova Twinkle (nova_twinkle, Gallery #685, charms)
Playful cosmic retro-pop space-pixie figurine with sapphire-periwinkle blue skin dusted with
gold star freckles, huge glowing neon-magenta starry eyes, pointed elf ears, two curved blue
antennae tipped with 3D metallic gold 5-point stars, billowing platinum-white-to-golden-blonde
windswept hair waves, a tailored pearlescent-white cropped jacket with vivid hot-pink flared
pop-collar and gold zipper over a white tank, hot-pink gloves (right palm cradling a tilted
golden orbit ring with three cratered mini-moons; left hand raised in a wave), bubblegum-pink
high-waisted shorts encircled by a golden stardust halo ring, iridescent pearl-lavender tights,
and knee-high white leather go-go boots with polished metallic gold toe caps.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for nova_twinkle:
  - Target budget: ~1,800–2,800 tris (vs 7,222 raw tris in attic.glb = ~65–70% reduction!)
  - 1 OPAQUE PBR material (M_NovaTwinkle), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "nova_twinkle"
  - Extras: {"model": "nova_twinkle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Turned Side/Back | BOPIS Cart 2.0m
"""

import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/nova_twinkle"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/nova_twinkle.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "nova_twinkle"
DISPLAY_NAME = "Nova Twinkle"
GALLERY_NUM = 685
CATEGORY = "charms"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_NovaTwinkle"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_ATTIC_TRIS = 7222
ORIGINAL_MAX_M = 1.006
ORIGINAL_DIMS_BLENDER = [0.7989, 0.4751, 1.0000]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (Guaranteed >= 6px Gutter)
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


def build_grid_rects(prefix: str, role: str, count: int, cols: int, rows: int,
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.007) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.008 and rv1 > rv0 + 0.008, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], bleed_px: int = 6):
    """Verify every pair of UV islands has zero overlap even after bleed_px gutter dilation."""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - bleed_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + bleed_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - bleed_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + bleed_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        n1, a0, b0, a1, b1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, c0, d0, c1, d1 = boxes[j]
            if a0 < c1 and c0 < a1 and b0 < d1 and d0 < b1:
                raise AssertionError(f"6px gutter overlap between {n1} {(a0,b0,a1,b1)} and {n2} {(c0,d0,c1,d1)}")


# ---------------------------------------------------------------------------
# Watertight, Manifold, Outward-Normal, Zero-Crossing Mesh Builders
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        vol = 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        if vol < 0.0:
            local_tris = [(a, c, b) for (a, b, c) in local_tris]
            local_uvs = [(ua, uc, ub) for (ua, ub, uc) in local_uvs]
            vol = -vol
        assert vol > 1e-12, f"Shell {name} has zero or degenerate volume ({vol})!"

        edge_counts: dict[tuple[int, int], int] = {}
        for a, b, c in local_tris:
            for u_e, v_e in ((a, b), (b, c), (c, a)):
                edge_counts[(u_e, v_e)] = edge_counts.get((u_e, v_e), 0) + 1
        for (u_e, v_e), cnt in edge_counts.items():
            assert cnt == 1 and edge_counts.get((v_e, u_e), 0) == 1, (
                f"Shell {name} has inconsistent/non-manifold winding on edge {(u_e, v_e)}"
            )

        base = len(self.verts)
        self.verts.extend(local_verts)
        smooth_list = [smooth_flags] * len(local_tris) if isinstance(smooth_flags, bool) else smooth_flags

        for (a, b, c), (ua, ub, uc), sm in zip(local_tris, local_uvs, smooth_list):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                rect.map_uv(ua[0], ua[1]),
                rect.map_uv(ub[0], ub[1]),
                rect.map_uv(uc[0], uc[1]),
            ))
            self.face_smooth.append(sm)

        self.shells_info.append({
            "name": name,
            "role": role,
            "verts": len(local_verts),
            "tris": len(local_tris),
            "vol": round(vol, 7),
            "rect": [round(rect.u0, 4), round(rect.v0, 4), round(rect.u1, 4), round(rect.v1, 4)],
        })

    def add_sphere(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   bump_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(px, py, pz, th=0.0, ph=0.0):
            rm = bump_fn(th, ph) if bump_fn is not None else 1.0
            return c + (R @ Vector((px * radius * sx * rm, py * radius * sy * rm, pz * radius * sz * rm)))

        verts = [xform(0.0, 0.0, 1.0, 0.0, 0.0), xform(0.0, 0.0, -1.0, 0.0, math.pi)]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(sp * math.cos(theta), sp * math.sin(theta), cp, theta, phi))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / rings, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_star5(self, name: str, role: str, center, outer_r: float, inner_r: float,
                  half_thick: float, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0)):
        """Faceted 3D 5-point metallic star (20 watertight flat-shaded triangles)."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts = [
            c + (R @ Vector((0.0, -half_thick, 0.0))),  # 0: front apex (-Y)
            c + (R @ Vector((0.0, +half_thick, 0.0))),  # 1: back apex (+Y)
        ]
        ring = []
        for i in range(10):
            ang = math.pi * 0.5 + 2.0 * math.pi * (i / 10.0)
            rr = outer_r if (i % 2 == 0) else inner_r
            ring.append(len(verts))
            verts.append(c + (R @ Vector((rr * math.cos(ang), 0.0, rr * math.sin(ang)))))

        tris, uvs = [], []
        # Map front half to u in [0.05, 0.45], back half to u in [0.55, 0.95] -> zero UV overlap!
        for i in range(10):
            inext = (i + 1) % 10
            a0 = 2.0 * math.pi * (i / 10.0)
            a1 = 2.0 * math.pi * (inext / 10.0)
            r0 = 0.20 if (i % 2 == 0) else 0.09
            r1 = 0.20 if (inext % 2 == 0) else 0.09
            # Front star face
            tris.append((0, ring[i], ring[inext]))
            uvs.append((
                (0.26, 0.50),
                (0.26 + r0 * math.cos(a0), 0.50 + r0 * math.sin(a0)),
                (0.26 + r1 * math.cos(a1), 0.50 + r1 * math.sin(a1)),
            ))
            # Back star face
            tris.append((1, ring[inext], ring[i]))
            uvs.append((
                (0.74, 0.50),
                (0.74 + r1 * math.cos(a1), 0.50 + r1 * math.sin(a1)),
                (0.74 + r0 * math.cos(a0), 0.50 + r0 * math.sin(a0)),
            ))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, z_wave_fn=None, cap_scale: float = 0.30):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3
        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - min(0.015, cap_scale * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, ys_t, z_top + min(0.015, cap_scale * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rm = fold_fn(theta, t) if fold_fn is not None else 1.0
                dz = z_wave_fn(theta, t) if z_wave_fn is not None else 0.0
                px = xs + math.cos(theta) * rx * rm
                py = ys + math.sin(theta) * ry * rm
                row.append(len(verts))
                verts.append(c + (R @ Vector((px, py, z + dz))))
            ring_ids.append(row)

        total_steps = n + 1
        tris, uvs = [], []
        v_r0 = 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][sn], ring_ids[0][s]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(n - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = n / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], last_row[sn], 1))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        verts, grid = [], []
        for i in range(segs_u):
            th = 2.0 * math.pi * i / segs_u
            ct, st = math.cos(th), math.sin(th)
            row = []
            for j in range(segs_v):
                ph = 2.0 * math.pi * j / segs_v
                cp, sp = math.cos(ph), math.sin(ph)
                rr = major_r + minor_r * cp
                p = Vector((rr * ct * sx, rr * st * sy, minor_r * sp * sz))
                row.append(len(verts))
                verts.append(c + (R @ p))
            grid.append(row)
        tris, uvs = [], []
        for i in range(segs_u):
            inext = (i + 1) % segs_u
            u0, u1 = i / segs_u, (i + 1) / segs_u
            for j in range(segs_v):
                jnext = (j + 1) % segs_v
                v0, v1 = j / segs_v, (j + 1) / segs_v
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), cap_scale: float = 0.50,
                 ref_up=None, end_tip_sharp: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = pts[i + 1] - pts[i - 1]
            tangents.append(t.normalized())

        t0 = tangents[0]
        if ref_up is not None:
            ref = Vector(ref_up).normalized()
            if abs(ref.dot(t0)) > 0.95:
                ref = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        else:
            ref = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.85 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, _ = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        sa, sb = scale_ab
        verts, rings_idx = [], []

        def eval_ring(center_pt, ni, bi, r_base, cap_mult=1.0):
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                rm = r_base * cap_mult
                p = center_pt + ni * (math.cos(th) * rm * sa) + bi * (math.sin(th) * rm * sb)
                row.append(len(verts))
                verts.append(p)
            return row

        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * cap_scale * 0.82))
        rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.40), n_s, b_s, r_s, 0.72))

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings_idx.append(eval_ring(pts[i], ni, bi, rads[i], 1.0))

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        if end_tip_sharp:
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * 1.45))
        else:
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.40), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.82))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        v_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((um, 0.0), (u1, v_r0), (u0, v_r0)))

        for r in range(total_rings - 1):
            va = (r + 1) / total_steps
            vb = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                u0, u1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        v_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            u0, u1, um = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u0, v_last), (u1, v_last), (um, 1.0)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Nova Twinkle Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_nova_twinkle_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 14px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Head (face+freckles), Eyes, Ears, Antennae, Gold Stars
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Hair Cap + 5 Sweeping Hair Waves (white->gold!) + 3 Moons + Moon Ring
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Torso/Tank, Jacket Collar & Sides, Pink Shorts, Waist Ring + Beads
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 2 Arms, 2 Pink Gloved Hands/Fingers, 2 Thighs, 2 Go-Go Boots (white+gold tips)
    # =========================================================================
    # --- TOP-LEFT ---
    r_head = reg(AtlasRect("head", "blue_face", 0.010, 0.690, 0.285, 0.990))
    tl_grid = build_grid_rects("tl", "pink_eye", 8, cols=2, rows=4,
                               u0=0.300, v0=0.504, u1=0.496, v1=0.996, pad=0.007)
    tl_grid[0].name = "eye_l";   tl_grid[0].role = "pink_eye"
    tl_grid[1].name = "eye_r";   tl_grid[1].role = "pink_eye"
    tl_grid[2].name = "ear_l";   tl_grid[2].role = "blue_skin"
    tl_grid[3].name = "ear_r";   tl_grid[3].role = "blue_skin"
    tl_grid[4].name = "ant_l";   tl_grid[4].role = "blue_skin"
    tl_grid[5].name = "ant_r";   tl_grid[5].role = "blue_skin"
    tl_grid[6].name = "star_l";  tl_grid[6].role = "gold_metal"
    tl_grid[7].name = "star_r";  tl_grid[7].role = "gold_metal"
    for r in tl_grid:
        atlas.append(r)

    r_moons_grid = build_grid_rects("moon", "crater_moon", 4, cols=2, rows=2,
                                    u0=0.004, v0=0.504, u1=0.292, v1=0.678, pad=0.007)
    r_moons_grid[3].name = "moon_ring"; r_moons_grid[3].role = "gold_metal"
    for r in r_moons_grid:
        atlas.append(r)

    # --- TOP-RIGHT (Hair Cap + 6 Hair Waves + Pop-Collar) ---
    r_hair_cap = reg(AtlasRect("hair_cap", "hair_white_root", 0.510, 0.760, 0.742, 0.990))
    hair_wave_rects = build_grid_rects("hair_w", "hair_wave_grad", 6, cols=2, rows=3,
                                       u0=0.754, v0=0.504, u1=0.996, v1=0.996, pad=0.007)
    for r in hair_wave_rects:
        atlas.append(r)
    r_jacket_collar = reg(AtlasRect("collar", "jacket_collar", 0.510, 0.510, 0.742, 0.742))

    # --- BOT-LEFT (Torso/Tank, Jacket Bodice & Twin Lapels, Pink Shorts, Waist Ring + 4 Stardust Beads) ---
    r_torso = reg(AtlasRect("torso", "torso_tank", 0.010, 0.258, 0.244, 0.490))
    r_jacket = reg(AtlasRect("jacket", "jacket_white", 0.258, 0.258, 0.490, 0.490))
    r_shorts = reg(AtlasRect("shorts", "pink_shorts", 0.010, 0.010, 0.244, 0.242))
    bl_ring_bits = build_grid_rects("wring", "gold_metal", 8, cols=4, rows=2,
                                    u0=0.254, v0=0.004, u1=0.496, v1=0.246, pad=0.007)
    bl_ring_bits[0].name = "waist_ring"
    bl_ring_bits[1].name = "bead_0"
    bl_ring_bits[2].name = "bead_1"
    bl_ring_bits[3].name = "bead_2"
    bl_ring_bits[4].name = "bead_3"
    bl_ring_bits[5].name = "jacket_l_flap"; bl_ring_bits[5].role = "jacket_lapel"
    bl_ring_bits[6].name = "jacket_r_flap"; bl_ring_bits[6].role = "jacket_lapel"
    bl_ring_bits[7].name = "finger_r2";     bl_ring_bits[7].role = "pink_glove"
    for r in bl_ring_bits:
        atlas.append(r)

    # --- BOT-RIGHT (Arms, Gloves, Fingers, Thighs, Boots) ---
    br_limbs = build_grid_rects("limb", "jacket_sleeve", 13, cols=4, rows=4,
                                u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.007)
    br_limbs[0].name = "arm_r";     br_limbs[0].role = "jacket_sleeve"
    br_limbs[1].name = "arm_l";     br_limbs[1].role = "jacket_sleeve"
    br_limbs[2].name = "glove_r";   br_limbs[2].role = "pink_glove"
    br_limbs[3].name = "glove_l";   br_limbs[3].role = "pink_glove"
    br_limbs[4].name = "finger_r0"; br_limbs[4].role = "pink_glove"
    br_limbs[5].name = "finger_r1"; br_limbs[5].role = "pink_glove"
    br_limbs[6].name = "finger_l0"; br_limbs[6].role = "pink_glove"
    br_limbs[7].name = "finger_l1"; br_limbs[7].role = "pink_glove"
    br_limbs[8].name = "thigh_r";   br_limbs[8].role = "pearl_tights"
    br_limbs[9].name = "thigh_l";   br_limbs[9].role = "pearl_tights"
    br_limbs[10].name = "boot_r";   br_limbs[10].role = "white_boot"
    br_limbs[11].name = "boot_l";   br_limbs[11].role = "white_boot"
    br_limbs[12].name = "finger_l2"; br_limbs[12].role = "pink_glove"
    for r in br_limbs:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. COSMIC SAPPHIRE-BLUE PIXIE HEAD, EYES, POINTED EARS & STAR ANTENNAE
    # =========================================================================
    # Cute heart-shaped pixie head tilted playfully!
    head_prof = [
        (-0.072, 0.030, 0.032, 0.000, -0.008),  # dainty pointed chin
        (-0.042, 0.056, 0.055, 0.000, -0.004),  # lower jaw / smile cheeks
        (-0.006, 0.073, 0.070, 0.000,  0.000),  # rounded cheekbones
        ( 0.034, 0.073, 0.071, 0.000,  0.002),  # brow / temples
        ( 0.068, 0.058, 0.058, 0.000,  0.004),  # forehead crown
    ]
    mb.add_lathe("head", "blue_face", head_prof, segs=14, rect=r_head,
                 center=(0.008, -0.010, 0.818), rot_euler=(0.05, -0.10, 0.12), cap_scale=0.34)

    # Huge dazzling neon-magenta starry cat-eye pixie eyes nestled cleanly into front face (-Y)!
    mb.add_sphere("eye_l", "pink_eye", (-0.022, -0.068, 0.822), radius=0.026,
                  segs=8, rings=4, rect=tl_grid[0], scale_xyz=(1.15, 0.48, 0.82), rot_euler=(0.05, -0.18, 0.24))
    mb.add_sphere("eye_r", "pink_eye", ( 0.036, -0.072, 0.816), radius=0.027,
                  segs=8, rings=4, rect=tl_grid[1], scale_xyz=(1.18, 0.48, 0.82), rot_euler=(0.05,  0.06, -0.04))

    # Pointed pixie elf ears sweeping outward from temples!
    mb.add_tube("ear_l", "blue_skin",
                [(-0.054, -0.002, 0.814), (-0.094, 0.008, 0.818), (-0.124, 0.016, 0.825)],
                [0.014, 0.010, 0.004], segs=4, rect=tl_grid[2], scale_ab=(1.2, 0.55), end_tip_sharp=True)
    mb.add_tube("ear_r", "blue_skin",
                [( 0.072, -0.004, 0.804), ( 0.118, 0.006, 0.810), ( 0.148, 0.014, 0.818)],
                [0.014, 0.010, 0.004], segs=4, rect=tl_grid[3], scale_ab=(1.2, 0.55), end_tip_sharp=True)

    # Two playful curved sapphire-blue forehead antennae + 3D metallic gold 5-point stars!
    mb.add_tube("ant_l", "blue_skin",
                [(-0.016, -0.058, 0.864), (-0.030, -0.056, 0.918), (-0.060, -0.046, 0.955)],
                [0.007, 0.006, 0.005], segs=4, rect=tl_grid[4])
    mb.add_tube("ant_r", "blue_skin",
                [( 0.048, -0.052, 0.860), ( 0.066, -0.050, 0.922), ( 0.056, -0.044, 0.968)],
                [0.007, 0.006, 0.005], segs=4, rect=tl_grid[5])

    mb.add_star5("star_l", "gold_metal", (-0.066, -0.046, 0.962),
                 outer_r=0.025, inner_r=0.0105, half_thick=0.007,
                 rect=tl_grid[6], rot_euler=(0.06, -0.22, 0.12))
    mb.add_star5("star_r", "gold_metal", ( 0.052, -0.044, 0.976),
                 outer_r=0.026, inner_r=0.0110, half_thick=0.007,
                 rect=tl_grid[7], rot_euler=(0.06,  0.14, 0.08))

    # =========================================================================
    # 2. BILLOWING PLATINUM-WHITE TO GOLDEN-BLONDE WINDSWEPT HAIR WAVES
    # =========================================================================
    # Voluminous platinum-white crown cleanly framing the forehead (never obscuring her face!)
    mb.add_sphere("hair_cap", "hair_white_root", (0.022, 0.028, 0.862), radius=0.098,
                  segs=10, rings=5, rect=r_hair_cap, scale_xyz=(1.18, 0.96, 0.92),
                  rot_euler=(0.04, -0.10, 0.06),
                  bump_fn=lambda th, ph: 1.0 + 0.052 * math.sin(6.0 * th + 2.0 * ph) * math.sin(ph))

    # Left temple billowing flicked platinum-white wave curl (-X)!
    mb.add_tube("hair_w_0", "hair_wave_grad",
                [(-0.024, 0.004, 0.892), (-0.074, 0.006, 0.872), (-0.108, 0.010, 0.842), (-0.128, 0.016, 0.854)],
                [0.040, 0.034, 0.022, 0.011], segs=5, rect=hair_wave_rects[0], scale_ab=(1.15, 0.85), end_tip_sharp=False)

    # Five dramatic layered billowing S-wave platinum->gold curl plumes sweeping up & right (+X)!
    hair_waves = [
        # Uppermost flame crest curling up & back!
        ([(0.042, 0.020, 0.908), (0.135, 0.028, 0.952), (0.235, 0.032, 0.958), (0.315, 0.028, 0.985), (0.355, 0.022, 0.962)],
         [0.054, 0.062, 0.050, 0.030, 0.011]),
        # Main lush upper-mid golden plume curling smoothly upward!
        ([(0.058, 0.026, 0.886), (0.165, 0.030, 0.916), (0.285, 0.024, 0.928), (0.382, 0.018, 0.960), (0.422, 0.012, 0.924)],
         [0.058, 0.066, 0.056, 0.036, 0.013]),
        # Mid-body sweeping S-wave cresting up-right!
        ([(0.066, 0.032, 0.852), (0.172, 0.036, 0.862), (0.278, 0.030, 0.884), (0.375, 0.024, 0.900), (0.415, 0.018, 0.865)],
         [0.056, 0.062, 0.050, 0.032, 0.012]),
        # Lower swirling golden wave curling up cleanly at tip!
        ([(0.062, 0.038, 0.818), (0.155, 0.042, 0.816), (0.248, 0.036, 0.838), (0.328, 0.028, 0.842), (0.358, 0.022, 0.818)],
         [0.048, 0.052, 0.042, 0.028, 0.011]),
        # Underneath neck-framing white-to-gold curl!
        ([(0.046, 0.046, 0.790), (0.118, 0.048, 0.778), (0.188, 0.042, 0.785), (0.238, 0.036, 0.800)],
         [0.040, 0.038, 0.026, 0.011]),
    ]
    for idx_w, (w_pts, w_rads) in enumerate(hair_waves, start=1):
        mb.add_tube(f"hair_w_{idx_w}", "hair_wave_grad", w_pts, w_rads,
                    segs=5, rect=hair_wave_rects[idx_w], scale_ab=(1.25, 0.72), end_tip_sharp=True)

    # =========================================================================
    # 3. NECK, WHITE TANK TOP, CROPPED WHITE JACKET & FLARED HOT-PINK COLLAR
    # =========================================================================
    # Slender blue neck -> freckled upper chest -> fitted white scoop-neck tank -> tapered waist!
    torso_prof = [
        (0.550, 0.054, 0.044, -0.008,  0.000),  # cinched waist tucked into high-waisted shorts
        (0.592, 0.056, 0.046, -0.004, -0.004),  # lower ribcage (white tank)
        (0.642, 0.072, 0.066,  0.002, -0.020),  # stylized bust contour (white scoop tank!)
        (0.688, 0.066, 0.052,  0.004, -0.008),  # upper blue chest with golden star freckles
        (0.728, 0.034, 0.032,  0.006, -0.006),  # slender blue neck
        (0.772, 0.030, 0.030,  0.007, -0.008),  # neck embedded cleanly into head base!
    ]
    mb.add_lathe("torso", "torso_tank", torso_prof, segs=12, rect=r_torso, cap_scale=0.25)

    # Fitted cropped white jacket wrapping back & sides (open front shows white tank cleanly!)
    jacket_prof = [
        (0.564, 0.078, 0.056, -0.005,  0.020),  # cropped hem right above pink shorts
        (0.618, 0.084, 0.062,  0.000,  0.020),  # jacket mid-back & open side panels
        (0.684, 0.086, 0.060,  0.004,  0.016),  # tailored shoulders
        (0.718, 0.062, 0.048,  0.005,  0.014),  # collar base
    ]
    mb.add_lathe("jacket", "jacket_white", jacket_prof, segs=12, rect=r_jacket, cap_scale=0.20)

    # Twin tailored white cropped jacket front panels framing the white tank (with gold zipper & pink inner edge!)
    mb.add_tube("jacket_l_flap", "jacket_lapel",
                [(-0.072, -0.010, 0.692), (-0.062, -0.036, 0.635), (-0.048, -0.040, 0.568)],
                [0.028, 0.034, 0.032], segs=5, rect=bl_ring_bits[5], scale_ab=(1.25, 0.48))
    mb.add_tube("jacket_r_flap", "jacket_lapel",
                [( 0.076, -0.008, 0.686), ( 0.074, -0.032, 0.630), ( 0.062, -0.036, 0.566)],
                [0.026, 0.030, 0.028], segs=5, rect=bl_ring_bits[6], scale_ab=(1.25, 0.48))

    # Iconic Dramatic High Flared Pop-Collar (Crisp White Exterior / Vivid Hot-Pink Front Interior!)
    collar_pts = [
        (-0.104, -0.018, 0.786),  # sharp high left flared collar wing (-X)
        (-0.068,  0.008, 0.742),
        (-0.028,  0.042, 0.736),  # high back collar framing neck
        ( 0.032,  0.044, 0.736),
        ( 0.074,  0.014, 0.744),
        ( 0.112, -0.014, 0.778),  # sharp high right flared collar wing (+X)
    ]
    mb.add_tube("collar", "jacket_collar", collar_pts,
                [0.018, 0.038, 0.048, 0.048, 0.038, 0.018],
                segs=6, rect=r_jacket_collar, scale_ab=(0.45, 1.35), ref_up=(0.0, 0.0, 1.0), end_tip_sharp=True)

    # =========================================================================
    # 4. TWO TAILORED JACKET ARMS + HOT-PINK GLOVES & GRACEFUL SPLAYED HANDS
    # =========================================================================
    # Character's Right Arm (viewer's LEFT -X): bent dynamically holding up the golden moon-orbit ring!
    mb.add_tube("arm_r", "jacket_sleeve",
                [(-0.075, 0.008, 0.688), (-0.145, -0.008, 0.628), (-0.188, -0.020, 0.618),
                 (-0.220, -0.028, 0.668), (-0.236, -0.030, 0.708)],
                [0.032, 0.027, 0.025, 0.022, 0.018], segs=6, rect=br_limbs[0])
    # Upturned hot-pink gloved right palm cradling the moon ring!
    mb.add_tube("glove_r", "pink_glove",
                [(-0.232, -0.030, 0.700), (-0.244, -0.032, 0.738), (-0.282, -0.036, 0.758)],
                [0.020, 0.022, 0.016], segs=5, rect=br_limbs[2], scale_ab=(1.35, 0.62))
    # Graceful upturned pink fingers (3 slender fingers touching & cradling the golden moon ring!)
    mb.add_tube("finger_r0", "pink_glove",
                [(-0.274, -0.034, 0.754), (-0.314, -0.042, 0.768), (-0.344, -0.044, 0.778)],
                [0.008, 0.0065, 0.004], segs=4, rect=br_limbs[4], end_tip_sharp=True)
    mb.add_tube("finger_r1", "pink_glove",
                [(-0.264, -0.038, 0.754), (-0.296, -0.046, 0.774), (-0.318, -0.048, 0.788)],
                [0.008, 0.0065, 0.004], segs=4, rect=br_limbs[5], end_tip_sharp=True)
    mb.add_tube("finger_r2", "pink_glove",
                [(-0.252, -0.034, 0.748), (-0.272, -0.042, 0.776), (-0.284, -0.042, 0.794)],
                [0.008, 0.0065, 0.004], segs=4, rect=bl_ring_bits[7], end_tip_sharp=True)

    # Character's Left Arm (viewer's RIGHT +X): angled out-right waving cheerfully!
    mb.add_tube("arm_l", "jacket_sleeve",
                [( 0.080, 0.008, 0.678), ( 0.135, 0.002, 0.612), ( 0.172, -0.008, 0.592),
                 ( 0.218, -0.018, 0.622), ( 0.248, -0.024, 0.652)],
                [0.030, 0.025, 0.023, 0.021, 0.017], segs=6, rect=br_limbs[1])
    # Waving hot-pink gloved left palm!
    mb.add_tube("glove_l", "pink_glove",
                [( 0.242, -0.024, 0.646), ( 0.272, -0.028, 0.678), ( 0.298, -0.030, 0.706)],
                [0.019, 0.022, 0.018], segs=5, rect=br_limbs[3], scale_ab=(1.40, 0.55))
    # Playful waving pink fingers (thumb + index/middle + ring/pinky fanned cleanly!)
    mb.add_tube("finger_l0", "pink_glove",
                [( 0.298, -0.030, 0.700), ( 0.332, -0.032, 0.728), ( 0.354, -0.034, 0.744)],
                [0.008, 0.0065, 0.004], segs=4, rect=br_limbs[6], end_tip_sharp=True)
    mb.add_tube("finger_l1", "pink_glove",
                [( 0.290, -0.032, 0.706), ( 0.314, -0.036, 0.744), ( 0.328, -0.038, 0.768)],
                [0.008, 0.0065, 0.004], segs=4, rect=br_limbs[7], end_tip_sharp=True)
    mb.add_tube("finger_l2", "pink_glove",
                [( 0.276, -0.032, 0.694), ( 0.282, -0.038, 0.730), ( 0.282, -0.038, 0.752)],
                [0.008, 0.0065, 0.004], segs=4, rect=br_limbs[12], end_tip_sharp=True)

    # =========================================================================
    # 5. BUBBLEGUM-PINK HIGH-WAISTED SHORTS + GOLDEN STARDUST WAIST RING
    # =========================================================================
    shorts_prof = [
        (0.415, 0.098, 0.088, -0.038,  0.008),  # shorts lower hem hugging hips/thighs
        (0.462, 0.106, 0.094, -0.044,  0.012),  # curvy hip fullness!
        (0.516, 0.086, 0.074, -0.028,  0.006),  # tapered upper hip
        (0.562, 0.064, 0.052, -0.012,  0.002),  # high-waisted pink waistband with gold button!
    ]
    mb.add_lathe("shorts", "pink_shorts", shorts_prof, segs=12, rect=r_shorts, cap_scale=0.22)

    # Golden Stardust Orbit Ring encircling her pink shorts (gently kisses rear hip seam so contact_components == 1!)
    w_cen = Vector((-0.022, -0.056, 0.494))
    w_rot_e = (0.14, 0.16, 0.0)
    mb.add_torus("waist_ring", "gold_metal", w_cen,
                 major_r=0.146, minor_r=0.0052, segs_u=14, segs_v=4,
                 rect=bl_ring_bits[0], rot_euler=w_rot_e, scale_xyz=(1.10, 0.80, 1.0))

    # Four gleaming golden stardust sparkle beads mounted directly along the waist orbit ring!
    w_rot = Euler(w_rot_e, "XYZ").to_matrix()
    for bi, ang_deg in enumerate((-155.0, -95.0, -35.0, 25.0)):
        th = math.radians(ang_deg)
        bp = w_cen + (w_rot @ Vector((0.146 * 1.10 * math.cos(th), 0.146 * 0.80 * math.sin(th), 0.0)))
        mb.add_sphere(f"bead_{bi}", "gold_metal", bp, radius=0.0090, segs=6, rings=3, rect=bl_ring_bits[1 + bi])

    # =========================================================================
    # 6. PEARL-LAVENDER TIGHTS & KNEE-HIGH WHITE GO-GO BOOTS WITH GOLD TOES
    # =========================================================================
    # Character's Right Leg (front/viewer's left side of hip -> bent knee right -> boot sweeping down-left!)
    mb.add_tube("thigh_r", "pearl_tights",
                [(-0.062, -0.012, 0.448), ( 0.022, -0.058, 0.392), ( 0.088, -0.072, 0.348)],
                [0.056, 0.050, 0.042], segs=7, rect=br_limbs[8])
    mb.add_tube("boot_r", "white_boot",
                [( 0.085, -0.070, 0.352), ( 0.042, -0.042, 0.275), (-0.022, -0.012, 0.195),
                 (-0.072,  0.002, 0.142), (-0.118, -0.012, 0.098), (-0.140, -0.032, 0.064)],
                [0.044, 0.035, 0.027, 0.028, 0.027, 0.017], segs=7, rect=br_limbs[10])

    # Character's Left Leg (slightly behind & lower -> grounded at Z = 0.0 with polished gold boot toe!)
    mb.add_tube("thigh_l", "pearl_tights",
                [(-0.002,  0.020, 0.442), ( 0.082, -0.018, 0.388), ( 0.142, -0.028, 0.338)],
                [0.055, 0.049, 0.041], segs=7, rect=br_limbs[9])
    mb.add_tube("boot_l", "white_boot",
                [( 0.138, -0.026, 0.340), ( 0.088, -0.006, 0.258), ( 0.018,  0.012, 0.172),
                 (-0.044,  0.018, 0.100), (-0.098,  0.004, 0.040), (-0.126, -0.016, 0.012)],
                [0.043, 0.034, 0.026, 0.027, 0.026, 0.017], segs=7, rect=br_limbs[11])

    # =========================================================================
    # 7. GOLDEN ORBIT RING + THREE CRATERED MINI-MOONS ABOVE RIGHT HAND (-X)
    # =========================================================================
    # Tilted golden orbit ring touching her upturned pink fingertips cleanly (contact_components == 1!)
    m_cen = Vector((-0.278, -0.038, 0.838))
    m_rot_e = (math.radians(52.0), math.radians(-18.0), math.radians(-10.0))
    m_rot = Euler(m_rot_e, "XYZ").to_matrix()
    mb.add_torus("moon_ring", "gold_metal", m_cen, major_r=0.088, minor_r=0.0055,
                 segs_u=14, segs_v=4, rect=r_moons_grid[3], rot_euler=m_rot_e, scale_xyz=(1.12, 0.96, 1.0))

    # Three pearl-grey cratered mini-moons threaded right onto the golden orbit ring!
    moon_angles = [math.radians(-145.0), math.radians(95.0), math.radians(-10.0)]
    moon_radii = [0.031, 0.030, 0.029]
    for mi, (ang, mr) in enumerate(zip(moon_angles, moon_radii)):
        mp = m_cen + (m_rot @ Vector((0.088 * 1.12 * math.cos(ang), 0.088 * 0.96 * math.sin(ang), 0.0)))
        mb.add_sphere(f"moon_{mi}", "crater_moon", mp, radius=mr, segs=8, rings=4, rect=r_moons_grid[mi],
                      bump_fn=lambda th, ph, k=mi: 1.0 - 0.032 * (math.sin(3.0 * th + k) * math.cos(3.0 * ph)) ** 2)

    # =========================================================================
    # Normalize: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y
    # =========================================================================
    bmin = Vector((min(v.x for v in mb.verts), min(v.y for v in mb.verts), min(v.z for v in mb.verts)))
    bmax = Vector((max(v.x for v in mb.verts), max(v.y for v in mb.verts), max(v.z for v in mb.verts)))
    ext = bmax - bmin
    scale = 1.0 / max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    norm_verts = [Vector(((v.x - cx) * scale, (v.y - cy) * scale, (v.z - bmin.z) * scale)) for v in mb.verts]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in norm_verts], [], mb.faces)
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for fi, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[fi]
        fuv = mb.face_uvs[fi]
        for li, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = fuv[li]
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural 1024x1024 Bespoke PBR Textures (Cosmic Pixie, Gold, Hair, Moons)
# ---------------------------------------------------------------------------
def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / np.maximum(1e-6, edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def value_noise_2d(h, w, scale_y, scale_x, seed=0):
    rng = np.random.default_rng(seed)
    gh, gw = max(2, int(scale_y) + 2), max(2, int(scale_x) + 2)
    grid = rng.random((gh, gw), dtype=np.float32)
    ys = np.linspace(0, gh - 2, h, dtype=np.float32)
    xs = np.linspace(0, gw - 2, w, dtype=np.float32)
    yi = ys.astype(np.int32)
    xi = xs.astype(np.int32)
    fy = ys - yi
    fx = xs - xi
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    v00 = grid[yi[:, None], xi[None, :]]
    v01 = grid[yi[:, None], xi[None, :] + 1]
    v10 = grid[yi[:, None] + 1, xi[None, :]]
    v11 = grid[yi[:, None] + 1, xi[None, :] + 1]
    top = v00 * (1.0 - fx[None, :]) + v01 * fx[None, :]
    bot = v10 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return top * (1.0 - fy[:, None]) + bot * fy[:, None]


def fbm_2d(h, w, freqs=((5, 5), (14, 14), (28, 28)), weights=(0.54, 0.30, 0.16), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.72, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.55, dtype=np.float32)
    metal = np.zeros((H, W), dtype=np.float32)
    height = np.full((H, W), 0.5, dtype=np.float32)
    emissive = np.zeros((H, W, 3), dtype=np.float32)

    bleed = 6

    def rect_slice(r: AtlasRect):
        x0 = max(0, int(math.floor(r.u0 * W)) - bleed)
        x1 = min(W, int(math.ceil(r.u1 * W)) + bleed)
        y0 = max(0, int(math.floor((1.0 - r.v1) * H)) - bleed)
        y1 = min(H, int(math.ceil((1.0 - r.v0) * H)) + bleed)
        xs = np.linspace((x0 + 0.5) / W, (x1 - 0.5) / W, x1 - x0, dtype=np.float32)
        ys = np.linspace(1.0 - (y0 + 0.5) / H, 1.0 - (y1 - 0.5) / H, y1 - y0, dtype=np.float32)
        u = np.clip((xs[None, :] - r.u0) / max(1e-6, r.u1 - r.u0), 0.0, 1.0)
        v = np.clip((ys[:, None] - r.v0) / max(1e-6, r.v1 - r.v0), 0.0, 1.0)
        u = np.broadcast_to(u, (y1 - y0, x1 - x0)).copy()
        v = np.broadcast_to(v, (y1 - y0, x1 - x0)).copy()
        return y0, y1, x0, x1, u, v

    # Signature Nova Twinkle palette (matched closely to nova_twinkle.jpg in both Color & Rec.709 Luma!)
    blue_hi = np.array([0.34, 0.48, 0.90], dtype=np.float32)      # Periwinkle-sapphire pixie skin
    blue_lo = np.array([0.16, 0.25, 0.60], dtype=np.float32)      # Deep cobalt cheek/shadow tint
    hair_w = np.array([0.94, 0.93, 0.92], dtype=np.float32)       # Platinum-silver white roots
    hair_g_hi = np.array([0.98, 0.78, 0.22], dtype=np.float32)    # Gleaming golden-blonde waves
    hair_g_lo = np.array([0.70, 0.42, 0.05], dtype=np.float32)    # Rich honey-gold wave shadow
    white_hi = np.array([0.92, 0.91, 0.94], dtype=np.float32)     # Crisp pearlescent white jacket/boots
    white_lo = np.array([0.62, 0.61, 0.67], dtype=np.float32)     # Soft cool leather crease shadow
    hot_pink = np.array([0.94, 0.26, 0.62], dtype=np.float32)     # Vivid hot-pink collar lining & gloves
    pink_lo = np.array([0.62, 0.10, 0.36], dtype=np.float32)
    soft_pink = np.array([0.90, 0.50, 0.69], dtype=np.float32)    # Bubblegum-pink denim shorts
    soft_pink_lo = np.array([0.64, 0.26, 0.44], dtype=np.float32)
    pearl_hi = np.array([0.68, 0.66, 0.78], dtype=np.float32)     # Shimmery pearl-silver-lavender tights (distinct value!)
    pearl_lo = np.array([0.40, 0.38, 0.50], dtype=np.float32)
    gold_hi = np.array([0.98, 0.78, 0.26], dtype=np.float32)      # Polished metallic gold
    gold_lo = np.array([0.66, 0.44, 0.09], dtype=np.float32)
    moon_hi = np.array([0.84, 0.82, 0.80], dtype=np.float32)      # Pearl-grey lunar regolith
    moon_lo = np.array([0.40, 0.38, 0.39], dtype=np.float32)      # Deep crater shadow

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_org = fbm_2d(sh, sw, ((5, 5), (14, 14), (26, 26)), (0.55, 0.30, 0.15), seed=510 + idx * 19)

        if r.role == "blue_face":
            # Smooth cosmic periwinkle-blue skin + subtle blush + golden star freckles + lashes + happy grin!
            col = blue_lo * (1.0 - (0.55 + 0.45 * n_org)[..., None]) + blue_hi * (0.55 + 0.45 * n_org)[..., None]

            # Cheek violet-pink blush
            blush_l = np.exp(-(((u - 0.42) / 0.055) ** 2 + ((v - 0.43) / 0.060) ** 2))
            blush_r = np.exp(-(((u - 0.58) / 0.055) ** 2 + ((v - 0.43) / 0.060) ** 2))
            blush = np.clip(blush_l + blush_r, 0.0, 1.0)
            col = col * (1.0 - 0.24 * blush[..., None]) + np.array([0.62, 0.34, 0.82], dtype=np.float32) * (0.24 * blush[..., None])

            # Bold dark winged eyeliner, socket shading & sculpted eyebrows framing the huge magenta eyes!
            lash_l = np.exp(-(((u - 0.430) / 0.062) ** 2 + ((v - 0.590) / 0.032) ** 2))
            lash_r = np.exp(-(((u - 0.570) / 0.062) ** 2 + ((v - 0.590) / 0.032) ** 2))
            brow_l = np.exp(-(((u - 0.435) / 0.048) ** 2 + ((v - 0.700) / 0.015) ** 2))
            brow_r = np.exp(-(((u - 0.565) / 0.048) ** 2 + ((v - 0.700) / 0.015) ** 2))
            dark_feat = np.clip(lash_l + lash_r + 0.85 * (brow_l + brow_r), 0.0, 1.0)
            col = col * (1.0 - 0.92 * dark_feat[..., None]) + np.array([0.03, 0.03, 0.07], dtype=np.float32) * (0.92 * dark_feat[..., None])

            # Playful open smiling mouth (plum interior + bright white smile teeth + glossy pink lips!)
            m_d = np.sqrt(((u - 0.50) / 0.060) ** 2 + ((v - 0.325) / 0.048) ** 2)
            mouth_open = (1.0 - smoothstep(0.65, 0.92, m_d)) * smoothstep(0.28, 0.36, v + 0.05)
            lip_ring = (1.0 - smoothstep(0.85, 1.18, m_d)) * (1.0 - mouth_open)
            teeth = mouth_open * smoothstep(0.325, 0.345, v)
            col = col * (1.0 - lip_ring[..., None]) + np.array([0.56, 0.20, 0.66], dtype=np.float32) * lip_ring[..., None]
            col = col * (1.0 - mouth_open[..., None]) + np.array([0.22, 0.05, 0.24], dtype=np.float32) * mouth_open[..., None]
            col = col * (1.0 - teeth[..., None]) + np.array([0.96, 0.95, 0.98], dtype=np.float32) * teeth[..., None]

            # Golden star freckles sprinkled across nose bridge & cheeks!
            rng = np.random.default_rng(77)
            freck = np.zeros_like(u)
            for _ in range(28):
                fu = 0.39 + rng.random() * 0.22
                fv = 0.41 + rng.random() * 0.08
                fr = 0.0045 + rng.random() * 0.003
                freck = np.maximum(freck, np.exp(-(((u - fu) / fr) ** 2 + ((v - fv) / fr) ** 2)))
            col = col * (1.0 - 0.90 * freck[..., None]) + gold_hi * (0.90 * freck[..., None])
            emissive[y0:y1, x0:x1] = np.clip(gold_hi * (0.42 * freck[..., None]), 0.0, 1.0)

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.42 - 0.16 * lip_ring
            ao[y0:y1, x0:x1] = 0.92 + 0.08 * n_org
            height[y0:y1, x0:x1] = 0.50 + 0.04 * n_org

        elif r.role == "blue_skin":
            col = blue_lo * (1.0 - (0.55 + 0.45 * n_org)[..., None]) + blue_hi * (0.55 + 0.45 * n_org)[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.44
            ao[y0:y1, x0:x1] = 0.92 + 0.08 * n_org
            height[y0:y1, x0:x1] = 0.50

        elif r.role == "pink_eye":
            # Vivid glowing neon-magenta cosmic iris with BOLD black eyeliner rim & bright white 4-point star sparkle!
            du = (u - 0.50) / 0.25
            dv = (v - 0.50) / 0.28
            d_c = np.sqrt(du * du + dv * dv)
            # Bold black cat-eye eyeliner ring around outer iris (makes huge eyes pop immediately!)
            iris = 1.0 - smoothstep(0.56, 0.72, d_c)
            pupil = 1.0 - smoothstep(0.18, 0.34, d_c)
            star4 = np.exp(-((np.abs(du) / 0.075) ** 2 + (np.abs(dv) / 0.36) ** 2)) + np.exp(-((np.abs(du) / 0.36) ** 2 + (np.abs(dv) / 0.075) ** 2))
            star4 = np.clip(star4, 0.0, 1.0)

            col = np.array([0.03, 0.02, 0.05], dtype=np.float32) * (1.0 - iris[..., None])
            col += np.array([1.00, 0.22, 0.70], dtype=np.float32) * iris[..., None]
            col = col * (1.0 - 0.50 * pupil[..., None]) + np.array([0.36, 0.04, 0.26], dtype=np.float32) * (0.50 * pupil[..., None])
            col = col * (1.0 - star4[..., None]) + np.array([1.0, 0.99, 1.0], dtype=np.float32) * star4[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.08
            ao[y0:y1, x0:x1] = 1.0
            height[y0:y1, x0:x1] = 0.56
            emissive[y0:y1, x0:x1] = np.clip(
                np.array([1.0, 0.20, 0.68], dtype=np.float32) * (0.52 * iris[..., None])
                + np.array([1.0, 0.96, 1.0], dtype=np.float32) * (0.58 * star4[..., None]),
                0.0, 1.0,
            )

        elif r.role == "hair_white_root":
            # Glossy platinum-white hair crown with fine flowing silk strands!
            strands = 0.5 + 0.5 * np.sin((u * 38.0 + v * 10.0) * math.pi + n_org * 2.5)
            gold_t = smoothstep(0.72, 0.98, u) * 0.30
            base = hair_w * (1.0 - gold_t[..., None]) + hair_g_hi * gold_t[..., None]
            col = base * (0.82 + 0.18 * strands[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.28 + 0.16 * (1.0 - strands)
            ao[y0:y1, x0:x1] = 0.78 + 0.22 * strands
            height[y0:y1, x0:x1] = 0.42 + 0.26 * strands

        elif r.role == "hair_wave_grad":
            # Signature platinum-white front half (v < 0.34) -> gleaming golden-blonde flame tips (v > 0.66)!
            strands = 0.5 + 0.5 * np.sin(u * 18.0 * math.pi + n_org * 2.0)
            is_left_curl = (r.meta.get("index", 1) == 0)
            if is_left_curl:
                g_t = smoothstep(0.70, 1.0, v) * 0.20
            else:
                g_t = smoothstep(0.30, 0.66, v)
            gold_col = hair_g_lo * (1.0 - strands[..., None]) + hair_g_hi * (0.35 + 0.65 * strands[..., None])
            white_col = hair_w * (0.84 + 0.16 * strands[..., None])
            col = white_col * (1.0 - g_t[..., None]) + gold_col * g_t[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.24 + 0.16 * (1.0 - strands)
            ao[y0:y1, x0:x1] = 0.72 + 0.28 * strands
            height[y0:y1, x0:x1] = 0.36 + 0.34 * strands

        elif r.role == "torso_tank":
            # Lower 62% (v < 0.62): crisp fitted white scoop-neck crop tank; Upper 38%: blue skin with gold freckles!
            scoop = 0.61 - 0.10 * np.exp(-((u - 0.50) / 0.18) ** 2)
            is_skin = smoothstep(scoop - 0.025, scoop + 0.025, v)
            skin_c = blue_lo * (1.0 - (0.55 + 0.45 * n_org)[..., None]) + blue_hi * (0.55 + 0.45 * n_org)[..., None]
            rng = np.random.default_rng(109)
            freck = np.zeros_like(u)
            for _ in range(26):
                fu = 0.36 + rng.random() * 0.28
                fv = 0.55 + rng.random() * 0.22
                freck = np.maximum(freck, np.exp(-(((u - fu) / 0.006) ** 2 + ((v - fv) / 0.008) ** 2)))
            skin_c = skin_c * (1.0 - 0.85 * freck[..., None]) + gold_hi * (0.85 * freck[..., None])
            tank_c = white_lo * (0.24 + 0.10 * (1.0 - n_org[..., None])) + white_hi * (0.74 + 0.14 * n_org[..., None])
            col = tank_c * (1.0 - is_skin[..., None]) + skin_c * is_skin[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.64 * (1.0 - is_skin) + 0.42 * is_skin
            ao[y0:y1, x0:x1] = 0.88 + 0.12 * n_org
            height[y0:y1, x0:x1] = 0.48 + 0.06 * (1.0 - is_skin)

        elif r.role == "jacket_white":
            # Crisp pearlescent-white faux-leather cropped jacket body with subtle seam shadows!
            creases = 0.5 + 0.5 * np.sin(v * 18.0 + n_org * 3.0)
            col = white_lo * (0.28 * (1.0 - creases[..., None])) + white_hi * (0.76 + 0.20 * creases[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.36
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * creases
            height[y0:y1, x0:x1] = 0.48 + 0.12 * creases

        elif r.role == "jacket_lapel":
            # Tailored white cropped jacket front panel with crisp gold zipper edge & hot-pink inner trim!
            creases = 0.5 + 0.5 * np.sin(v * 16.0 + n_org * 2.4)
            col = white_lo * (0.26 * (1.0 - creases[..., None])) + white_hi * (0.76 + 0.20 * creases[..., None])
            # Gold zipper line along the inner vertical border (u near 0.22 on left/right lapel)
            zip_m = np.exp(-((u - 0.18) / 0.032) ** 2)
            # Subtle hot-pink inner lining edge right next to zipper
            pink_edge = np.exp(-((u - 0.08) / 0.045) ** 2)
            col = col * (1.0 - pink_edge[..., None]) + hot_pink * pink_edge[..., None]
            col = col * (1.0 - zip_m[..., None]) + gold_hi * zip_m[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.36 * (1.0 - zip_m) + 0.16 * zip_m
            metal[y0:y1, x0:x1] = 0.90 * zip_m
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * creases
            height[y0:y1, x0:x1] = 0.48 + 0.10 * creases + 0.14 * zip_m

        elif r.role == "jacket_collar":
            # Dramatic flared pop-collar: vivid HOT-PINK front/inner face, CRISP WHITE outer/back face!
            is_inner = smoothstep(0.18, 0.30, u) * (1.0 - smoothstep(0.70, 0.82, u))
            p_col = pink_lo * (0.20 + 0.15 * (1.0 - n_org[..., None])) + hot_pink * (0.75 + 0.22 * n_org[..., None])
            w_col = white_lo * (0.20 * (1.0 - n_org[..., None])) + white_hi * (0.84 + 0.16 * n_org[..., None])
            col = w_col * (1.0 - is_inner[..., None]) + p_col * is_inner[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.38
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * n_org
            height[y0:y1, x0:x1] = 0.50 + 0.08 * n_org

        elif r.role == "jacket_sleeve":
            # White leather jacket sleeve (v < 0.84) -> crisp cuff seam -> sapphire-blue bare wrist (v >= 0.84)!
            is_wrist = smoothstep(0.82, 0.86, v)
            wrinkles = 0.5 + 0.5 * np.sin(v * 34.0 + n_org * 2.5)
            s_col = white_lo * (0.26 * (1.0 - wrinkles[..., None])) + white_hi * (0.76 + 0.20 * wrinkles[..., None])
            b_col = blue_lo * 0.35 + blue_hi * 0.65
            col = s_col * (1.0 - is_wrist[..., None]) + b_col * is_wrist[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.36 * (1.0 - is_wrist) + 0.42 * is_wrist
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * wrinkles
            height[y0:y1, x0:x1] = 0.48 + 0.12 * wrinkles

        elif r.role == "pink_glove":
            # Sleek satin hot-pink opera-short gloves!
            col = pink_lo * (0.22 * (1.0 - n_org[..., None])) + hot_pink * (0.80 + 0.18 * n_org[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.34 + 0.10 * n_org
            ao[y0:y1, x0:x1] = 0.88 + 0.12 * n_org
            height[y0:y1, x0:x1] = 0.50 + 0.05 * n_org

        elif r.role == "pink_shorts":
            # High-waisted bubblegum-pink denim/satin shorts with topstitch seams & gleaming gold waist button!
            weave = 0.5 + 0.5 * np.sin(u * 120.0) * np.sin(v * 120.0)
            folds = 0.5 + 0.5 * np.sin(v * 20.0 + n_org * 2.2)
            col = soft_pink_lo * (0.28 * (1.0 - folds[..., None])) + soft_pink * (0.76 + 0.20 * folds[..., None])
            seam = np.exp(-((v - 0.78) / 0.022) ** 2)
            col *= (1.0 - 0.25 * seam[..., None])
            btn = 1.0 - smoothstep(0.028, 0.044, np.sqrt((u - 0.50) ** 2 + (v - 0.85) ** 2))
            col = col * (1.0 - btn[..., None]) + gold_hi * btn[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = (0.58 + 0.10 * (1.0 - weave)) * (1.0 - btn) + 0.16 * btn
            metal[y0:y1, x0:x1] = 0.90 * btn
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * folds - 0.22 * seam
            height[y0:y1, x0:x1] = 0.48 + 0.10 * folds + 0.18 * btn

        elif r.role == "pearl_tights":
            # Shimmery iridescent pearl-silver-lavender tights (distinct mid-silver value separating shorts & white boots!)
            shimmer = 0.5 + 0.5 * np.sin(u * 80.0 + v * 80.0)
            col = pearl_lo * (0.30 * (1.0 - n_org[..., None])) + pearl_hi * (0.74 + 0.20 * n_org[..., None])
            col += np.array([0.05, 0.04, 0.08], dtype=np.float32) * shimmer[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.24 + 0.08 * (1.0 - shimmer)
            metal[y0:y1, x0:x1] = 0.18
            ao[y0:y1, x0:x1] = 0.88 + 0.12 * n_org
            height[y0:y1, x0:x1] = 0.50 + 0.03 * shimmer

        elif r.role == "white_boot":
            # Knee-high crisp white leather go-go boots (v < 0.77) + bold polished METALLIC GOLD TOE CAP (v >= 0.77)!
            is_gold_toe = smoothstep(0.74, 0.78, v)
            wrinkles = 0.5 + 0.5 * np.sin(v * 26.0 + n_org * 2.2)
            cuff_shadow = np.exp(-((v - 0.06) / 0.035) ** 2)
            zip_pull = np.exp(-((u - 0.25) / 0.040) ** 2) * smoothstep(0.10, 0.14, v) * (1.0 - smoothstep(0.30, 0.36, v))
            w_col = white_lo * (0.24 * (1.0 - wrinkles[..., None])) + white_hi * (0.78 + 0.20 * wrinkles[..., None])
            w_col *= (1.0 - 0.22 * cuff_shadow[..., None])
            g_col = gold_lo * 0.15 + gold_hi * (0.82 + 0.18 * n_org[..., None])
            is_metal = np.clip(is_gold_toe + zip_pull, 0.0, 1.0)
            col = w_col * (1.0 - is_metal[..., None]) + g_col * is_metal[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.32 * (1.0 - is_metal) + 0.14 * is_metal
            metal[y0:y1, x0:x1] = 0.92 * is_metal
            ao[y0:y1, x0:x1] = 0.86 + 0.14 * wrinkles - 0.20 * cuff_shadow
            height[y0:y1, x0:x1] = 0.48 + 0.10 * wrinkles + 0.08 * is_metal

        elif r.role == "gold_metal":
            # Polished metallic celestial gold (stars, moon orbit ring, waist orbit ring & beads!)
            col = gold_lo * (0.22 * (1.0 - n_org[..., None])) + gold_hi * (0.80 + 0.20 * n_org[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.16 + 0.08 * n_org
            metal[y0:y1, x0:x1] = 0.94
            ao[y0:y1, x0:x1] = 0.92 + 0.08 * n_org
            height[y0:y1, x0:x1] = 0.52 + 0.06 * n_org
            emissive[y0:y1, x0:x1] = gold_hi * 0.16

        elif r.role == "crater_moon":
            # Sculpted pearl-grey mini-moon with crisp round lunar impact craters & raised crater rims!
            rng = np.random.default_rng(900 + idx * 31)
            crater_h = np.zeros_like(u)
            crater_dark = np.zeros_like(u)
            for _ in range(14):
                cu = 0.12 + rng.random() * 0.76
                cv = 0.14 + rng.random() * 0.72
                cr = 0.055 + rng.random() * 0.075
                d = np.sqrt((u - cu) ** 2 + (v - cv) ** 2) / cr
                bowl = np.clip(1.0 - d * d, 0.0, 1.0)
                rim = np.exp(-((d - 1.05) / 0.24) ** 2) * 0.45
                crater_h += rim - 0.75 * bowl
                crater_dark = np.maximum(crater_dark, bowl * 0.65)
            t_m = np.clip(0.55 + 0.35 * n_org - 0.55 * crater_dark, 0.0, 1.0)
            col = moon_lo * (1.0 - t_m[..., None]) + moon_hi * t_m[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.10 * crater_dark
            ao[y0:y1, x0:x1] = np.clip(0.92 - 0.52 * crater_dark, 0.32, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.52 + 0.14 * (n_org - 0.5) + 0.26 * crater_h, 0.0, 1.0)

    # Derive crisp tangent-space normal map from height buffer
    gy, gx = np.gradient(height)
    strength = 2.6
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
    normal_rgb = np.stack([
        (nx * inv_len) * 0.5 + 0.5,
        (ny * inv_len) * 0.5 + 0.5,
        (nz * inv_len) * 0.5 + 0.5,
    ], axis=-1)

    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)

    def save_png(arr, path):
        img = Image.fromarray(np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8), mode="RGB")
        img.save(path, format="PNG", optimize=True)

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    save_png(albedo, albedo_path)
    save_png(orm_rgb, orm_path)
    save_png(normal_rgb, normal_path)
    save_png(emissive, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Build Single OPAQUE PBR Material (M_NovaTwinkle)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    def load_img(path: Path, colorspace: str):
        im = bpy.data.images.load(str(path), check_existing=True)
        im.colorspace_settings.name = colorspace
        im.pack()
        return im

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = load_img(albedo_path, "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(orm_path, "Non-Color")
    sep_orm = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep_orm.inputs["Color"])
    nt.links.new(sep_orm.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep_orm.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_grp = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    nt.links.new(sep_orm.outputs["Red"], grp_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = load_img(normal_path, "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(emissive_path, "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.15

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof-Sheet Studio Rendering (Fast Cycles CPU · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(im: Image.Image) -> Image.Image:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    srgb = np.where(y <= 0.0031308, 12.92 * y, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    g = np.clip(srgb * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([g, g, g], axis=-1), mode="RGB")


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(w: int, h: int, samples: int = 24):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0

    world = bpy.data.worlds.new("Nova_Studio")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputWorld")
    mix_n = nt.nodes.new("ShaderNodeMixShader")
    lp_n = nt.nodes.new("ShaderNodeLightPath")
    bg_cam = nt.nodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = (0.21586, 0.21586, 0.21586, 1.0)
    bg_cam.inputs["Strength"].default_value = 1.0
    bg_env = nt.nodes.new("ShaderNodeBackground")
    bg_env.inputs["Color"].default_value = (0.50, 0.49, 0.52, 1.0)
    bg_env.inputs["Strength"].default_value = 0.72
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.95, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.98, 0.96, 0.92))


def make_camera(loc, target, lens=50.0, vfov_deg=None):
    cd = bpy.data.cameras.new("Proof_Cam")
    cd.type = "PERSP"
    if vfov_deg is not None:
        cd.sensor_fit = "VERTICAL"
        cd.angle = math.radians(vfov_deg)
    else:
        cd.sensor_fit = "AUTO"
        cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 100.0
    co = bpy.data.objects.new("Proof_Cam", cd)
    bpy.context.collection.objects.link(co)
    co.location = Vector(loc)
    point_at(co, target)
    bpy.context.scene.camera = co
    return co


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.17, 0.21), roughness=0.82):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = dims
    mat = bpy.data.materials.new(name + "_Mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    obj.data.materials.append(mat)
    return obj


def render_proof_sheet(glb_path: Path, out_path: Path, tri_count: int):
    PANEL = 512
    tmp_dir = Path(tempfile.mkdtemp(prefix="nova_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.50))

    def render_view(name, loc, tgt, lens=50.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    im_3q = render_view("matched_3q", (-0.30, -1.85, 0.56), (0.0, 0.0, 0.50), lens=50.0)
    im_front = render_view("front", (0.0, -1.92, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.62), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original attic.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, f"Could not find original {MODEL_ID} in attic.glb"

    bpy.context.view_layer.update()
    pts = [orig_obj.matrix_world @ v.co for v in orig_obj.data.vertices]
    bmin = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    bmax = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = bmax - bmin
    s_orig = 1.0 / max(ext.x, ext.y, ext.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    orig_obj.parent = None
    orig_obj.matrix_world = Matrix.Identity(4)
    for v, p in zip(orig_obj.data.vertices, pts):
        v.co = Vector(((p.x - cx) * s_orig, (p.y - cy) * s_orig, (p.z - bmin.z) * s_orig))
    orig_obj.data.update()
    orig_obj.name = f"{MODEL_ID}_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.46
    X_SEP = 0.54
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    add_area_light("Shelf_Key",  (-0.5, -1.7, 1.65), (0.0, 0.0, 0.95), 145.0, 1.4, (1.0, 0.98, 0.96))
    add_area_light("Shelf_Fill", ( 1.4, -1.5, 1.35), (0.0, 0.0, 0.95),  90.0, 1.5, (0.94, 0.96, 1.0))
    add_area_light("Shelf_Top",  ( 0.0, -0.3, 1.72), (0.0, 0.0, 0.90),  75.0, 1.6, (1.0, 0.97, 0.94))

    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    # 3. Compose 2x5 Proof Sheet (Color Top Row, Rec.709 Luma Bottom Row)
    PAD = 12
    HEADER_H = 74
    LABEL_H = 30
    SIDE_W = 36
    cols = 5
    W_ALL = SIDE_W + cols * PANEL + (cols + 1) * PAD
    H_ALL = HEADER_H + 2 * (LABEL_H + PANEL + PAD) + PAD

    sheet = Image.new("RGB", (W_ALL, H_ALL), (24, 22, 32))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(26, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_pill = load_font(14, bold=True)

    red_pct = 100.0 * (1.0 - tri_count / ORIGINAL_ATTIC_TRIS)
    draw.rectangle([0, 0, W_ALL, HEADER_H], fill=(32, 26, 44))
    draw.line([(0, HEADER_H - 2), (W_ALL, HEADER_H - 2)], fill=(244, 114, 182), width=3)
    draw.text((22, 12),
              f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt "
              f"({tri_count:,} tris · -{red_pct:.1f}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 240, 252), font=f_title)
    draw.text((22, 46),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(206, 192, 224), font=f_sub)

    top_panels = [
        (f"Gallery Reference ({MODEL_ID}.jpg)", ref_im),
        ("New Sculpt — Matched 3/4", im_3q),
        ("New Sculpt — Front (-Y)", im_front),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart),
    ]

    for row_idx, is_luma in enumerate((False, True)):
        y_top = HEADER_H + PAD + row_idx * (LABEL_H + PANEL + PAD)
        bar_col = (186, 58, 128) if not is_luma else (92, 92, 102)
        draw.rectangle([6, y_top, SIDE_W - 6, y_top + LABEL_H + PANEL], fill=bar_col)
        row_tag = "GRAYSCALE (Rec.709)" if is_luma else "COLOR"
        tmp_txt = Image.new("RGBA", (220, 24), (0, 0, 0, 0))
        ImageDraw.Draw(tmp_txt).text((4, 2), row_tag, fill=(250, 244, 252, 255), font=f_pill)
        rot_txt = tmp_txt.rotate(90, expand=True)
        sheet.paste(rot_txt, (9, y_top + (LABEL_H + PANEL - rot_txt.height) // 2), rot_txt)

        for col_idx, (lbl, im) in enumerate(top_panels):
            x_left = SIDE_W + PAD + col_idx * (PANEL + PAD)
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H], fill=(44, 36, 58))
            tag = f"{lbl} [Luma]" if is_luma else lbl
            draw.text((x_left + 10, y_top + 6), tag, fill=(242, 232, 248), font=f_lbl)
            panel_im = to_rec709_luma(im) if is_luma else im
            sheet.paste(panel_im, (x_left, y_top + LABEL_H))
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + LABEL_H + PANEL], outline=(90, 74, 114), width=1)

            if col_idx == 4:
                py = y_top + LABEL_H + PANEL - 30
                for px_off, txt in [
                    (18, f"LEFT: Original ({ORIGINAL_ATTIC_TRIS:,}t)" if not is_luma else "LEFT: Original (Luma)"),
                    (PANEL - 210, f"RIGHT: New ({tri_count:,}t)" if not is_luma else "RIGHT: New (Luma)"),
                ]:
                    tw = int(draw.textlength(txt, font=f_pill))
                    draw.rectangle([x_left + px_off - 6, py - 3, x_left + px_off + tw + 6, py + 20],
                                   fill=(22, 18, 30), outline=(244, 114, 182), width=1)
                    draw.text((x_left + px_off, py), txt, fill=(252, 244, 255), font=f_pill)

    sheet.save(out_path, format="PNG", optimize=True)


# ---------------------------------------------------------------------------
# Main Build, Export, Validate & Proof Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_nova_twinkle_mesh()
    albedo_p, orm_p, normal_p, emissive_p = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_p, orm_p, normal_p, emissive_p)

    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_tangents=False,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_lights=False,
        export_cameras=False,
    )
    print(f"Exported GLB: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    # Run all 3 mandatory validators
    cs = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True)
    print("=== check-sculpt.mjs ===")
    print(cs.stdout.strip())
    if cs.returncode != 0:
        print(cs.stderr, file=sys.stderr)
        sys.exit(cs.returncode)

    cv = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True)
    print("=== check-vendor-mesh.mjs ===")
    print(cv.stdout.strip())
    if cv.returncode != 0:
        print(cv.stderr, file=sys.stderr)
        sys.exit(cv.returncode)

    pf = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True,
    )
    print("=== neon_preflight.py ===")
    print(pf.stdout.strip())
    if pf.stderr.strip():
        print(pf.stderr.strip(), file=sys.stderr)
    raw_json = pf.stdout[pf.stdout.index("{"):]
    preflight_data = json.loads(raw_json)
    (OUT_DIR / "preflight.json").write_text(json.dumps(preflight_data, indent=2) + "\n")

    # Write metrics.json from re-imported GLB metrics
    tri_count = preflight_data["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": preflight_data["raw_vertices"],
        "welded_1e5_vertices": preflight_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_data["welded_topology"]["welded_shells"],
        "materials": preflight_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_data["extras"],
        "bbox_min_blender_xyz": preflight_data["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_data["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "shelf_max_m": ORIGINAL_MAX_M,
        "welded_topology": preflight_data["welded_topology"],
        "normals": preflight_data["normals"],
        "self_intersections": preflight_data["self_intersections"],
        "assemblies": preflight_data["assemblies"],
        "uvs": preflight_data["uvs"],
        "preflight_all_passed": preflight_data["all_passed"],
        "preflight_checks": preflight_data["checks"],
        "file_size_bytes": glb_path.stat().st_size,
        "check_sculpt_mjs": {
            "exit_code": cs.returncode,
            "stdout": [line for line in cs.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cv.returncode,
            "stdout": [line for line in cv.stdout.strip().splitlines() if line.strip()],
        },
        "comparison_vs_original": {
            "original_attic_triangles": ORIGINAL_ATTIC_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round(100.0 * (1.0 - tri_count / ORIGINAL_ATTIC_TRIS), 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_data.get("all_passed", False):
        print("ERROR: neon_preflight.py failed one or more checks!", file=sys.stderr)
        sys.exit(2)

    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
