#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Grinlump (grin_sack, Gallery #27, Replay)
Jaunty folk-art carved papier-mache carnival sack creature with a huge wide-open
laughing mouth of chunky coral-pink teeth and rosy lips, bulbous coral clown nose,
yellow half-moon cartoon eyes under sculpted brow ridges, painted cobalt-blue cheek
circles and spiral motifs, mustard-gold wavy ribbons on a ruffled bell-skirt base,
outstretched starfish hands, and chunky magenta-pink skipping clown shoes.

Builds a clean, faithful, low-poly OPAQUE GLB replacement for grin_sack:
  - Target budget: ~2,400-3,200 tris (vs 7,200 raw / 6,525 packed tris = ~58-63% reduction!)
  - 1 OPAQUE PBR material (M_GrinSack), 4 x 1024x1024 PNGs with verified 6px UV gutter dilation
  - Exact engine root node name: "grin_sack"
  - Extras: {"model": "grin_sack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/grin_sack"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/grin_sack.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "grin_sack"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_GrinSack"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 7200
ORIGINAL_LOOP_TRIS = 6525
ORIGINAL_DIMS_BLENDER = [0.8897, 0.5843, 1.0000]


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.008) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.010 and rv1 > rv0 + 0.010, f"Grid cell too small for {prefix}_{i}"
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
        # Verify positive signed volume AND consistent manifold cap/wall winding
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
                f"Shell {name} has inconsistent/non-manifold cap or wall winding on edge {(u_e, v_e)}"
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

        def xform(px, py, pz, theta=0.0, phi=0.0):
            rm = bump_fn(theta, phi) if bump_fn is not None else 1.0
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

    def add_lathe(self, name: str, role: str, profile: list[tuple[float, float, float, float, float]],
                  segs: int, rect: AtlasRect, center=(0.0, 0.0, 0.0), rot_euler=(0.0, 0.0, 0.0),
                  fold_fn=None, cap_scale: float = 0.28):
        """Watertight closed lathe along Z with outward-verified rounded pole caps."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        n = len(profile)
        assert n >= 3

        z_bot, rx_b, ry_b, xs_b, ys_b = profile[0]
        z_top, rx_t, ry_t, xs_t, ys_t = profile[-1]
        z_span = max(1e-4, z_top - z_bot)

        verts = [
            c + (R @ Vector((xs_b, ys_b, z_bot - min(0.025, cap_scale * min(rx_b, ry_b))))),
            c + (R @ Vector((xs_t, ys_t, z_top + min(0.025, cap_scale * min(rx_t, ry_t))))),
        ]
        ring_ids = []
        for i, (z, rx, ry, xs, ys) in enumerate(profile):
            t = (z - z_bot) / z_span
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                if fold_fn is not None:
                    res = fold_fn(theta, t)
                    if isinstance(res, tuple):
                        rm, dz = res
                    else:
                        rm, dz = res, 0.0
                else:
                    rm, dz = 1.0, 0.0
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

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, scale_ab=(1.0, 1.0), rib_amp: float = 0.0,
                 rib_cycles: float = 0.0, cap_scale: float = 0.55, ref_up=None,
                 closed_loop: bool = False):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
        assert len(rads) == n_pts

        tangents = []
        for i in range(n_pts):
            if closed_loop:
                t = pts[(i + 1) % n_pts] - pts[(i - 1) % n_pts]
            elif i == 0:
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

        if not closed_loop:
            t_s, n_s, b_s = frames[0]
            r_s = rads[0]
            apex_start = len(verts)
            verts.append(pts[0] - t_s * (r_s * cap_scale * 0.90))
            rings_idx.append(eval_ring(pts[0] - t_s * (r_s * cap_scale * 0.46), n_s, b_s, r_s, 0.72))

            for i in range(n_pts):
                t_along = i / max(1, n_pts - 1)
                rib = 1.0 + rib_amp * math.sin(2.0 * math.pi * rib_cycles * t_along) if rib_cycles > 0 else 1.0
                ti, ni, bi = frames[i]
                rings_idx.append(eval_ring(pts[i], ni, bi, rads[i] * rib, 1.0))

            t_e, n_e, b_e = frames[-1]
            r_e = rads[-1]
            rings_idx.append(eval_ring(pts[-1] + t_e * (r_e * cap_scale * 0.46), n_e, b_e, r_e, 0.72))
            apex_end = len(verts)
            verts.append(pts[-1] + t_e * (r_e * cap_scale * 0.90))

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
        else:
            # Closed loop with explicit twist removal so start/end ring aligns seamlessly!
            n_end = frames[-1][1]
            t_start = frames[0][0]
            n_proj = (n_end - t_start * n_end.dot(t_start)).normalized()
            twist_ang = math.atan2(t_start.cross(frames[0][1]).dot(n_proj), frames[0][1].dot(n_proj))
            for i in range(n_pts):
                ti, ni, bi = frames[i]
                corr = -twist_ang * (i / n_pts)
                cc, ss = math.cos(corr), math.sin(corr)
                ni_c = ni * cc + bi * ss
                bi_c = -ni * ss + bi * cc
                rings_idx.append(eval_ring(pts[i], ni_c, bi_c, rads[i], 1.0))
            tris, uvs = [], []
            for i in range(n_pts):
                inext = (i + 1) % n_pts
                va, vb = i / n_pts, (i + 1) / n_pts
                ra, rb = rings_idx[i], rings_idx[inext]
                for j in range(segs):
                    jn = (j + 1) % segs
                    u0, u1 = j / segs, (j + 1) / segs
                    a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                    tris.append((a0, a1, b1)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                    tris.append((a0, b1, b0)); uvs.append(((u0, va), (u1, vb), (u0, vb)))
            self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Grinlump (grin_sack) Sculpt + 6px-Gutter Verified UV Atlas
# ---------------------------------------------------------------------------
def build_grin_sack_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Guaranteed >= 16px separation -> ZERO 6px gutter bleed!)
    #   TOP-LEFT  u:[0.00, 0.50] v:[0.50, 1.00] — Massive 488x488 Hero Sack-Lump Body & Folk-Art Motifs
    #   TOP-RIGHT u:[0.50, 1.00] v:[0.50, 1.00] — Giant Lips, Upper/Lower Coral Teeth, Bulbous Nose, Eyes & Brows
    #   BOT-LEFT  u:[0.00, 0.50] v:[0.00, 0.50] — Arms (w/ Magenta Cuffs), Legs, Palms & Chunky Magenta Shoes
    #   BOT-RIGHT u:[0.50, 1.00] v:[0.00, 0.50] — 8 Chunky Yellow Starfish Fingers (w/ Rosy Tips)
    # =========================================================================

    # --- TOP-LEFT ---
    r_sack = reg(AtlasRect("sack_body", "sack_body", 0.012, 0.512, 0.488, 0.988))

    # --- TOP-RIGHT ---
    r_lips = reg(AtlasRect("lip_ring", "rosy_lips", 0.512, 0.840, 0.742, 0.988))
    r_nose = reg(AtlasRect("clown_nose", "clown_nose", 0.758, 0.840, 0.988, 0.988))
    r_teeth_u = reg(AtlasRect("teeth_upper", "coral_teeth", 0.512, 0.676, 0.742, 0.824))
    r_teeth_l = reg(AtlasRect("teeth_lower", "coral_teeth", 0.758, 0.676, 0.988, 0.824))
    face_acc = build_grid_rects("face_acc", "yellow_eye", 4, cols=4, rows=1,
                                u0=0.504, v0=0.504, u1=0.996, v1=0.660, pad=0.008)
    face_acc[2].role = "stone_brow"
    face_acc[3].role = "stone_brow"
    for r in face_acc:
        atlas.append(r)

    # --- BOT-LEFT ---
    limb_rects = build_grid_rects("limb", "sack_arm", 4, cols=2, rows=2,
                                  u0=0.004, v0=0.256, u1=0.496, v1=0.496, pad=0.008)
    limb_rects[2].role = "sack_leg"
    limb_rects[3].role = "sack_leg"
    shoe_palm_rects = build_grid_rects("shoe_palm", "magenta_shoe", 4, cols=2, rows=2,
                                       u0=0.004, v0=0.004, u1=0.496, v1=0.244, pad=0.008)
    shoe_palm_rects[2].role = "yellow_hand"
    shoe_palm_rects[3].role = "yellow_hand"
    for r in limb_rects + shoe_palm_rects:
        atlas.append(r)

    # --- BOT-RIGHT ---
    finger_rects = build_grid_rects("finger", "yellow_hand", 8, cols=4, rows=2,
                                    u0=0.504, v0=0.004, u1=0.996, v1=0.496, pad=0.008)
    for r in finger_rects:
        atlas.append(r)

    verify_atlas_gutters(atlas, bleed_px=6)

    # =========================================================================
    # 1. JAUNTY LEANING CARNIVAL SACK-LUMP BODY w/ RUFFLED BELL SKIRT
    # =========================================================================
    # S-curve playful bounce: skirt sways right (+X), upper face leans playfully left (-X)!
    # Closed smoothly at bottom Z = 0.145 (legs emerge cleanly below!) and top crown Z = 0.99
    sack_profile = [
        (0.165, 0.145, 0.128,  0.048,  0.005),   # closed skirt underside
        (0.205, 0.282, 0.244,  0.055,  0.005),   # flared ruffled skirt hem!
        (0.288, 0.268, 0.230,  0.046,  0.008),   # lower skirt billow
        (0.378, 0.214, 0.194,  0.032,  0.010),   # pinched waist fold
        (0.478, 0.196, 0.184,  0.008,  0.012),   # mid belly
        (0.588, 0.208, 0.194, -0.022,  0.012),   # lower jaw/cheeks
        (0.698, 0.220, 0.202, -0.052,  0.010),   # wide laughing cheeks!
        (0.808, 0.210, 0.196, -0.078,  0.006),   # eye brow zone
        (0.905, 0.174, 0.166, -0.098,  0.004),   # forehead crown
        (0.968, 0.106, 0.102, -0.112,  0.004),   # rounded sack top
    ]

    def sack_ruffle_fn(theta, t):
        # 7 bold sculptural skirt pleats near the bottom (t < 0.40), gentle hand-carved lumpiness above!
        skirt_w = max(0.0, 1.0 - t / 0.40) ** 1.25
        ruffle_r = 0.17 * math.sin(7.0 * theta + 0.5) * skirt_w
        ruffle_z = 0.028 * math.cos(7.0 * theta + 0.5) * skirt_w * (1.0 - max(0.0, 0.15 - t) * 5.0)
        lump_r = 0.032 * math.sin(5.0 * theta + 4.0 * t) * (1.0 - skirt_w)
        return (1.0 + ruffle_r + lump_r, ruffle_z)

    mb.add_lathe("sack_body", "sack_body", sack_profile, segs=22, rect=r_sack,
                 fold_fn=sack_ruffle_fn, cap_scale=0.22)

    # =========================================================================
    # 2. ICONIC 3D CARNIVAL FACE: GIANT LAUGHING LIPS, CORAL TEETH, NOSE, EYES & BROWS
    # =========================================================================
    face_c = Vector((-0.036, -0.178, 0.675))
    R_face = Euler((0.06, -0.34, 0.10), "XYZ").to_matrix()

    # A. Giant Sculpted Weathered Rose-Crimson Oval Lip Ring wrapping the wide-open laughing maw!
    lip_pts = []
    lip_rads = []
    n_lip = 18
    for i in range(n_lip):
        ang = 2.0 * math.pi * i / n_lip
        rx = 0.132 + 0.016 * max(0.0, math.sin(ang))
        rz = 0.138
        lx = math.cos(ang) * rx
        lz = math.sin(ang) * rz
        ly = -0.022 + 0.055 * (lx / 0.14) ** 2 + 0.022 * (lz / 0.14) ** 2
        lip_pts.append(face_c + (R_face @ Vector((lx, ly, lz))))
        lip_rads.append(0.020 + 0.004 * abs(math.sin(ang)))
    mb.add_tube("lip_ring", "rosy_lips", lip_pts, lip_rads, segs=7, rect=r_lips,
                scale_ab=(1.05, 0.85), closed_loop=True)

    # B. Prominent Blocky Sculpted Upper & Lower Coral-Pink Tooth Arches!
    upper_t_pts = []
    lower_t_pts = []
    for k in range(7):
        tk = (k / 6.0) * 2.0 - 1.0
        lx = tk * 0.108
        lz_u = 0.072 + 0.028 * (tk ** 2)
        ly_u = -0.022 + 0.044 * (tk ** 2)
        upper_t_pts.append(face_c + (R_face @ Vector((lx, ly_u, lz_u))))
        lz_l = -0.076 + 0.030 * (tk ** 2)
        ly_l = -0.020 + 0.044 * (tk ** 2)
        lower_t_pts.append(face_c + (R_face @ Vector((lx, ly_l, lz_l))))

    mb.add_tube("teeth_upper", "coral_teeth", upper_t_pts, [0.024, 0.031, 0.036, 0.038, 0.036, 0.031, 0.024],
                segs=6, rect=r_teeth_u, scale_ab=(0.74, 1.32), rib_amp=0.07, rib_cycles=6.0)
    mb.add_tube("teeth_lower", "coral_teeth", lower_t_pts, [0.022, 0.028, 0.033, 0.035, 0.033, 0.028, 0.022],
                segs=6, rect=r_teeth_l, scale_ab=(0.74, 1.28), rib_amp=0.07, rib_cycles=6.0)

    # C. Big Bulbous Coral-Red/Magenta Clown Nose right above the huge grin!
    def nose_bump(theta, phi):
        return 1.0 + 0.06 * math.sin(3.0 * theta) * math.sin(2.0 * phi)

    nose_w = face_c + (R_face @ Vector((0.002, -0.048, 0.156)))
    mb.add_sphere("clown_nose", "clown_nose", nose_w, radius=0.068, segs=12, rings=7,
                  rect=r_nose, scale_xyz=(1.15, 0.92, 0.90), rot_euler=(0.06, -0.34, 0.10),
                  bump_fn=nose_bump)

    # D. Two Expressive Yellow Half-Moon Cartoon Eyes + Heavy Carved Stone Brow Ridges!
    eye_r_w = face_c + (R_face @ Vector((-0.072, -0.012, 0.212)))
    eye_l_w = face_c + (R_face @ Vector(( 0.068, -0.006, 0.208)))
    mb.add_sphere("eye_r", "yellow_eye", eye_r_w, radius=0.048, segs=10, rings=5,
                  rect=face_acc[0], scale_xyz=(1.12, 0.62, 0.82), rot_euler=(0.06, -0.34, 0.18))
    mb.add_sphere("eye_l", "yellow_eye", eye_l_w, radius=0.044, segs=10, rings=5,
                  rect=face_acc[1], scale_xyz=(1.12, 0.62, 0.82), rot_euler=(0.06, -0.34, -0.06))

    # Chunky arched stone brow ridges crowning each yellow eye
    brow_r_pts = [
        face_c + (R_face @ Vector((-0.128, 0.020, 0.218))),
        face_c + (R_face @ Vector((-0.094, -0.010, 0.256))),
        face_c + (R_face @ Vector((-0.052, -0.022, 0.264))),
        face_c + (R_face @ Vector((-0.020, -0.012, 0.238))),
    ]
    brow_l_pts = [
        face_c + (R_face @ Vector(( 0.020, -0.012, 0.236))),
        face_c + (R_face @ Vector(( 0.054, -0.020, 0.260))),
        face_c + (R_face @ Vector(( 0.094, -0.006, 0.248))),
        face_c + (R_face @ Vector(( 0.122,  0.024, 0.210))),
    ]
    mb.add_tube("brow_r", "stone_brow", brow_r_pts, [0.016, 0.020, 0.020, 0.015], segs=6, rect=face_acc[2])
    mb.add_tube("brow_l", "stone_brow", brow_l_pts, [0.015, 0.019, 0.019, 0.015], segs=6, rect=face_acc[3])

    # =========================================================================
    # 3. OUTSTRETCHED ARMS (w/ Magenta Wrist Bands) & CHUNKY YELLOW 4-FINGERED HANDS
    # =========================================================================
    # Left Arm (-X, stretched joyfully outward-left)
    arm_l_pts = [
        (-0.185, -0.010, 0.600),
        (-0.262, -0.018, 0.608),
        (-0.335, -0.024, 0.625),
    ]
    mb.add_tube("arm_l", "sack_arm", arm_l_pts, [0.044, 0.032, 0.028], segs=7, rect=limb_rects[0])
    pl_c = Vector((-0.348, -0.025, 0.628))
    mb.add_sphere("palm_l", "yellow_hand", pl_c, radius=0.038, segs=7, rings=4,
                  rect=shoe_palm_rects[2], scale_xyz=(1.05, 0.70, 1.05))
    l_fingers = [
        ((-0.010, -0.004,  0.018), (-0.018, -0.006,  0.055), (-0.022, -0.008,  0.088)),  # thumb up
        ((-0.022, -0.002,  0.010), (-0.062, -0.004,  0.026), (-0.095, -0.006,  0.038)),  # index left-up
        ((-0.024,  0.000, -0.006), (-0.064, -0.002, -0.016), (-0.096, -0.004, -0.026)),  # middle left
        ((-0.010,  0.002, -0.018), (-0.024,  0.000, -0.052), (-0.034, -0.002, -0.080)),  # pinky down
    ]
    for fi, (o0, o1, o2) in enumerate(l_fingers):
        mb.add_tube(f"finger_l_{fi}", "yellow_hand",
                    [pl_c + Vector(o0), pl_c + Vector(o1), pl_c + Vector(o2)],
                    [0.015, 0.014, 0.012], segs=5, rect=finger_rects[fi], cap_scale=0.60)

    # Right Arm (+X, stretched joyfully up-right!)
    arm_r_pts = [
        (0.135,  0.005, 0.685),
        (0.205, -0.005, 0.742),
        (0.268, -0.018, 0.796),
    ]
    mb.add_tube("arm_r", "sack_arm", arm_r_pts, [0.042, 0.031, 0.027], segs=7, rect=limb_rects[1])
    pr_c = Vector((0.280, -0.020, 0.808))
    mb.add_sphere("palm_r", "yellow_hand", pr_c, radius=0.036, segs=7, rings=4,
                  rect=shoe_palm_rects[3], scale_xyz=(1.05, 0.70, 1.05))
    r_fingers = [
        ((-0.008, -0.004,  0.020), (-0.018, -0.006,  0.056), (-0.022, -0.008,  0.088)),  # thumb up
        (( 0.012, -0.002,  0.016), ( 0.038, -0.004,  0.048), ( 0.062, -0.006,  0.076)),  # index up-right
        (( 0.022,  0.000,  0.002), ( 0.058, -0.002,  0.008), ( 0.090, -0.004,  0.012)),  # middle right
        (( 0.016,  0.002, -0.014), ( 0.046,  0.000, -0.036), ( 0.072, -0.002, -0.054)),  # pinky right-down
    ]
    for fi, (o0, o1, o2) in enumerate(r_fingers):
        mb.add_tube(f"finger_r_{fi}", "yellow_hand",
                    [pr_c + Vector(o0), pr_c + Vector(o1), pr_c + Vector(o2)],
                    [0.0145, 0.0135, 0.0115], segs=5, rect=finger_rects[4 + fi], cap_scale=0.60)

    # =========================================================================
    # 4. STUBBY SKIPPING LEGS & CHUNKY MAGENTA CLOWN SHOES (100% Connected, Z_min=0!)
    # =========================================================================
    # Left Skipping Leg (-X, slightly raised playful hop!)
    leg_l_pts = [
        (-0.082,  0.010, 0.215),
        (-0.125, -0.005, 0.145),
        (-0.150, -0.018, 0.092),
    ]
    mb.add_tube("leg_l", "sack_leg", leg_l_pts, [0.052, 0.044, 0.040], segs=7, rect=limb_rects[2])
    mb.add_tube("shoe_l", "magenta_shoe",
                [(-0.156,  0.016, 0.072), (-0.156, -0.028, 0.068), (-0.158, -0.076, 0.070)],
                [0.044, 0.046, 0.040], segs=7, rect=shoe_palm_rects[0], scale_ab=(1.12, 0.80))

    # Right Planted Leg (+X, grounded firmly at Z = 0.00!)
    leg_r_pts = [
        (0.145,  0.005, 0.215),
        (0.185, -0.018, 0.130),
        (0.212, -0.040, 0.060),
    ]
    mb.add_tube("leg_r", "sack_leg", leg_r_pts, [0.054, 0.046, 0.042], segs=7, rect=limb_rects[3])
    mb.add_tube("shoe_r", "magenta_shoe",
                [(0.205,  0.002, 0.042), (0.228, -0.050, 0.036), (0.252, -0.105, 0.038)],
                [0.046, 0.048, 0.042], segs=7, rect=shoe_palm_rects[1], scale_ab=(1.14, 0.80))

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
# Procedural 1024x1024 Bespoke Folk-Art PBR Textures (Verified 6px Gutter!)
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


def fbm_2d(h, w, freqs=((6, 6), (16, 16), (38, 38)), weights=(0.50, 0.32, 0.18), seed=42):
    out = np.zeros((h, w), dtype=np.float32)
    wsum = 0.0
    for idx, ((fy, fx), wt) in enumerate(zip(freqs, weights)):
        out += wt * value_noise_2d(h, w, fy, fx, seed=seed + idx * 19)
        wsum += wt
    return out / max(1e-6, wsum)


def spiral_mask(u, v, cu, cv, r_max=0.075, turns=1.8, width=0.011):
    """Draw a clean hand-painted folk-art Archimedean spiral mask (0..1)."""
    du = u - cu
    dv = v - cv
    r = np.sqrt(du * du + dv * dv)
    ang = (np.arctan2(dv, du) + math.pi) / (2.0 * math.pi)  # 0..1
    phase = (r / (r_max / turns) - ang) % 1.0
    d_arm = np.minimum(phase, 1.0 - phase) * (r_max / turns)
    return (1.0 - smoothstep(width * 0.6, width * 1.2, d_arm)) * (1.0 - smoothstep(r_max * 0.85, r_max * 1.05, r)) * smoothstep(0.004, 0.012, r)


def paint_pbr_textures(atlas: list[AtlasRect]):
    H = W = TEX_SIZE
    albedo = np.full((H, W, 3), 0.35, dtype=np.float32)
    ao = np.ones((H, W), dtype=np.float32)
    rough = np.full((H, W), 0.78, dtype=np.float32)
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

    for idx, r in enumerate(atlas):
        y0, y1, x0, x1, u, v = rect_slice(r)
        sh, sw = y1 - y0, x1 - x0
        n_fine = fbm_2d(sh, sw, ((8, 8), (22, 22), (52, 52)), (0.48, 0.32, 0.20), seed=500 + idx * 17)
        # Hand-carved papier-mache / wood-chisel facet texture
        chisel = value_noise_2d(sh, sw, 18, 18, seed=620 + idx)

        if r.role == "sack_body":
            # Rich weathered carved papier-mache stone-taupe base with earthy folk-art carnival paint!
            stone_hi = np.array([0.52, 0.46, 0.37], dtype=np.float32)
            stone_lo = np.array([0.20, 0.17, 0.13], dtype=np.float32)
            cobalt = np.array([0.14, 0.21, 0.64], dtype=np.float32)
            cobalt_dark = np.array([0.04, 0.05, 0.16], dtype=np.float32)
            mustard = np.array([0.68, 0.48, 0.10], dtype=np.float32)
            magenta = np.array([0.64, 0.19, 0.32], dtype=np.float32)
            maw_dark = np.array([0.08, 0.02, 0.04], dtype=np.float32)

            # Bold hand-carved chiseled papier-mache surface grit & horizontal neck/belly wrinkles!
            carve_grid = value_noise_2d(sh, sw, 24, 24, seed=655)
            wrinkles = 0.5 + 0.5 * np.sin(v * math.pi * 18.0 + n_fine * 3.5)
            t_st = np.clip(0.24 + 0.44 * n_fine + 0.26 * carve_grid + 0.10 * (wrinkles - 0.5), 0.0, 1.0)
            col = stone_lo * (1.0 - t_st[..., None]) + stone_hi * t_st[..., None]

            # Strong dark fold crevices in the 7-lobe ruffled bell skirt (v in 0.08..0.44)
            pleat_v = 0.5 + 0.5 * np.sin(u * math.pi * 2.0 * 7.0 + 0.5)
            skirt_zone = smoothstep(0.06, 0.15, v) * (1.0 - smoothstep(0.36, 0.50, v))
            col *= (1.0 - 0.36 * skirt_zone[..., None] * (1.0 - pleat_v[..., None]))

            # --- Mustard-gold wavy carnival ribbons, skirt pleats & back folk-art stripes ---
            skirt_gold = smoothstep(0.09, 0.17, v) * (1.0 - smoothstep(0.27, 0.36, v + 0.06 * np.sin(u * math.pi * 14.0)))
            ribbon_l = (1.0 - smoothstep(0.028, 0.058, np.abs(u - (0.33 + 0.03 * np.sin(v * 14.0))))) * smoothstep(0.16, 0.26, v) * (1.0 - smoothstep(0.88, 0.96, v))
            ribbon_r = (1.0 - smoothstep(0.028, 0.058, np.abs(u - (0.68 - 0.03 * np.sin(v * 14.0))))) * smoothstep(0.16, 0.26, v) * (1.0 - smoothstep(0.86, 0.94, v))
            back_gold = (1.0 - smoothstep(0.035, 0.075, np.abs(u - (0.14 + 0.04 * np.sin(v * 10.0))))) * smoothstep(0.16, 0.26, v) * (1.0 - smoothstep(0.86, 0.94, v))
            back_gold2 = (1.0 - smoothstep(0.035, 0.075, np.abs(u - (0.86 - 0.04 * np.sin(v * 10.0))))) * smoothstep(0.16, 0.26, v) * (1.0 - smoothstep(0.86, 0.94, v))
            crown_gold = (1.0 - smoothstep(0.022, 0.046, np.abs(np.sin((u * 3.0 + v * 2.0) * math.pi)))) * smoothstep(0.76, 0.88, v)
            gold_mask = np.clip(skirt_gold + 0.85 * ribbon_l + 0.85 * ribbon_r + 0.80 * back_gold + 0.80 * back_gold2 + 0.78 * crown_gold, 0.0, 1.0)
            col = col * (1.0 - 0.78 * gold_mask[..., None]) + mustard * (0.76 + 0.36 * n_fine[..., None]) * (0.78 * gold_mask[..., None])

            # --- Weathered crimson-magenta folk-art ribbons on skirt, crown & sides ---
            skirt_pink = smoothstep(0.15, 0.21, v + 0.03 * np.sin(u * math.pi * 14.0)) * (1.0 - smoothstep(0.24, 0.30, v + 0.03 * np.sin(u * math.pi * 14.0))) * (0.35 + 0.65 * np.sin(u * math.pi * 7.0) ** 2)
            crown_pink = (1.0 - smoothstep(0.018, 0.038, np.abs(v - (0.86 + 0.03 * np.sin(u * math.pi * 6.0))))) * smoothstep(0.78, 0.86, v)
            side_pink = ((1.0 - smoothstep(0.020, 0.042, np.abs(u - 0.27))) + (1.0 - smoothstep(0.020, 0.042, np.abs(u - 0.74)))) * smoothstep(0.18, 0.36, v) * (1.0 - smoothstep(0.78, 0.88, v))
            pink_mask = np.clip(skirt_pink + 0.72 * side_pink + 0.68 * crown_pink, 0.0, 1.0)
            col = col * (1.0 - 0.75 * pink_mask[..., None]) + magenta * (0.80 + 0.30 * n_fine[..., None]) * (0.75 * pink_mask[..., None])

            # --- ICONIC COBALT-BLUE CHEEK BULLSEYES + BELLY & BACK FOLK-ART SPIRALS! ---
            d_cl = np.sqrt(((u - 0.382) / 0.054) ** 2 + ((v - 0.715) / 0.064) ** 2)
            d_cr = np.sqrt(((u - 0.622) / 0.050) ** 2 + ((v - 0.700) / 0.060) ** 2)
            cheek_blue = np.clip((1.0 - smoothstep(0.70, 1.08, d_cl)) + (1.0 - smoothstep(0.70, 1.08, d_cr)), 0.0, 1.0)
            cheek_dimple = np.clip((1.0 - smoothstep(0.30, 0.56, d_cl)) + (1.0 - smoothstep(0.30, 0.56, d_cr)), 0.0, 1.0)

            sp1 = spiral_mask(u, v, 0.435, 0.395, r_max=0.072, turns=1.75, width=0.012)
            sp2 = spiral_mask(u, v, 0.515, 0.315, r_max=0.076, turns=1.80, width=0.012)
            stream_l = (1.0 - smoothstep(0.011, 0.023, np.abs(u - (0.395 + 0.022 * np.sin(v * 24.0))))) * smoothstep(0.38, 0.44, v) * (1.0 - smoothstep(0.66, 0.72, v))
            # Back folk-art cobalt spirals so Turned Side/Back 3/4 is richly decorated too!
            sp_bk1 = spiral_mask(u, v, 0.06, 0.48, r_max=0.088, turns=1.7, width=0.014)
            sp_bk2 = spiral_mask(u, v, 0.94, 0.56, r_max=0.082, turns=1.6, width=0.014)
            blue_all = np.clip(cheek_blue + sp1 + sp2 + stream_l + sp_bk1 + sp_bk2, 0.0, 1.0)
            col = col * (1.0 - 0.86 * blue_all[..., None]) + cobalt * (0.76 + 0.34 * n_fine[..., None]) * (0.86 * blue_all[..., None])
            col = col * (1.0 - 0.84 * cheek_dimple[..., None]) + cobalt_dark * (0.84 * cheek_dimple[..., None])

            # --- DEEP DARK-MAROON LAUGHING MAW CAVITY BEHIND THE 3D LIPS & TEETH! ---
            d_maw = np.sqrt(((u - 0.502) / 0.122) ** 2 + ((v - 0.625) / 0.150) ** 2)
            in_maw = 1.0 - smoothstep(0.75, 1.02, d_maw)
            col = col * (1.0 - in_maw[..., None]) + maw_dark * in_maw[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.10 * n_fine - 0.15 * in_maw
            ao[y0:y1, x0:x1] = np.clip(0.82 - 0.38 * cheek_dimple - 0.58 * in_maw - 0.24 * skirt_zone * (1.0 - pleat_v), 0.20, 1.0)
            height[y0:y1, x0:x1] = np.clip(0.48 + 0.22 * carve_grid + 0.10 * wrinkles - 0.26 * cheek_dimple - 0.25 * in_maw, 0.0, 1.0)

        elif r.role == "rosy_lips":
            # Weathered earthy carnival rose-crimson lips framing the giant laugh!
            lip_hi = np.array([0.72, 0.25, 0.34], dtype=np.float32)
            lip_lo = np.array([0.36, 0.10, 0.16], dtype=np.float32)
            wrinkles = 0.5 + 0.5 * np.sin(v * math.pi * 2.0 * 24.0 + n_fine * 2.0)
            t_l = np.clip(0.28 + 0.38 * wrinkles + 0.32 * n_fine, 0.0, 1.0)
            col = lip_lo * (1.0 - t_l[..., None]) + lip_hi * t_l[..., None]
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.64 + 0.14 * n_fine
            ao[y0:y1, x0:x1] = 0.78 + 0.22 * wrinkles
            height[y0:y1, x0:x1] = 0.48 + 0.16 * wrinkles + 0.12 * chisel

        elif r.role == "coral_teeth":
            # Iconic blocky warm coral-pink carnival teeth with crisp dark vertical tooth dividers!
            tooth_hi = np.array([0.84, 0.44, 0.50], dtype=np.float32)
            tooth_lo = np.array([0.48, 0.19, 0.26], dtype=np.float32)
            crack_col = np.array([0.16, 0.04, 0.07], dtype=np.float32)
            t_phase = v * 7.0
            d_sep = np.abs(t_phase - np.round(t_phase))
            sep_line = 1.0 - smoothstep(0.045, 0.12, d_sep)
            col = tooth_lo * (1.0 - (0.38 + 0.56 * n_fine[..., None])) + tooth_hi * (0.38 + 0.56 * n_fine[..., None])
            col = col * (1.0 - 0.88 * sep_line[..., None]) + crack_col * (0.88 * sep_line[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.50 + 0.16 * n_fine + 0.28 * sep_line
            ao[y0:y1, x0:x1] = 0.90 - 0.54 * sep_line
            height[y0:y1, x0:x1] = 0.54 + 0.10 * chisel - 0.36 * sep_line

        elif r.role == "clown_nose":
            # Big bulbous weathered coral-crimson clown nose with carved papier-mache texture!
            n_hi = np.array([0.74, 0.24, 0.32], dtype=np.float32)
            n_lo = np.array([0.38, 0.10, 0.16], dtype=np.float32)
            col = n_lo * (1.0 - (0.32 + 0.62 * n_fine[..., None])) + n_hi * (0.32 + 0.62 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.64 + 0.14 * n_fine
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * n_fine
            height[y0:y1, x0:x1] = 0.48 + 0.18 * chisel + 0.10 * n_fine

        elif r.role == "yellow_eye":
            # Expressive warm-yellow carnival eyes with tiny pinpoint black pupils & rosy lower lid rim!
            yel = np.array([0.86, 0.74, 0.36], dtype=np.float32)
            lid_pink = np.array([0.52, 0.20, 0.28], dtype=np.float32)
            dark_rim = np.array([0.12, 0.05, 0.07], dtype=np.float32)

            d_pup = np.sqrt(((u - 0.50) / 0.044) ** 2 + ((v - 0.52) / 0.064) ** 2)
            pup = 1.0 - smoothstep(0.70, 1.05, d_pup)
            lower_lid = 1.0 - smoothstep(0.32, 0.40, v)
            lid_line = 1.0 - smoothstep(0.012, 0.036, np.abs(v - 0.38))
            col = yel * (0.86 + 0.16 * n_fine[..., None])
            col = col * (1.0 - lower_lid[..., None]) + lid_pink * lower_lid[..., None]
            col = col * (1.0 - 0.82 * lid_line[..., None]) + dark_rim * (0.82 * lid_line[..., None])
            col = col * (1.0 - pup[..., None]) + np.array([0.02, 0.02, 0.025], dtype=np.float32) * pup[..., None]

            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.28 * (1.0 - lower_lid) + 0.68 * lower_lid
            ao[y0:y1, x0:x1] = 0.92 - 0.32 * lid_line
            height[y0:y1, x0:x1] = 0.50 + 0.08 * lower_lid - 0.12 * lid_line

        elif r.role == "stone_brow":
            # Carved stone-taupe heavy brow ridges framing the yellow eyes
            b_hi = np.array([0.52, 0.45, 0.35], dtype=np.float32)
            b_lo = np.array([0.24, 0.20, 0.15], dtype=np.float32)
            col = b_lo * (1.0 - n_fine[..., None]) + b_hi * (0.32 + 0.68 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.84 + 0.08 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * n_fine
            height[y0:y1, x0:x1] = 0.50 + 0.18 * chisel

        elif r.role == "sack_arm":
            # Stone-taupe puppet arm with a bold weathered crimson wrist band near the hand (v > 0.55)!
            stone = np.array([0.46, 0.40, 0.31], dtype=np.float32)
            magenta = np.array([0.68, 0.20, 0.34], dtype=np.float32)
            band = smoothstep(0.50, 0.62, v) * (1.0 - smoothstep(0.84, 0.94, v))
            col = stone * (1.0 - band[..., None]) + magenta * band[..., None]
            col *= (0.74 + 0.34 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.82 + 0.10 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * n_fine
            height[y0:y1, x0:x1] = 0.48 + 0.18 * chisel

        elif r.role == "yellow_hand":
            # Antique mustard-ochre chunky starfish puppet hands & fingers with weathered rosy-pink fingertips!
            yel_hi = np.array([0.70, 0.52, 0.14], dtype=np.float32)
            yel_lo = np.array([0.36, 0.25, 0.06], dtype=np.float32)
            pink_tip = np.array([0.68, 0.22, 0.34], dtype=np.float32)
            col = yel_lo * (1.0 - n_fine[..., None]) + yel_hi * (0.32 + 0.68 * n_fine[..., None])
            if "finger" in r.name:
                tip = smoothstep(0.72, 0.92, v)
                col = col * (1.0 - 0.55 * tip[..., None]) + pink_tip * (0.55 * tip[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.80 + 0.10 * n_fine
            ao[y0:y1, x0:x1] = 0.84 + 0.16 * n_fine
            height[y0:y1, x0:x1] = 0.50 + 0.18 * chisel

        elif r.role == "sack_leg":
            # Weathered stone-taupe & antique mustard legs under the ruffled skirt
            stone = np.array([0.42, 0.36, 0.28], dtype=np.float32)
            mustard = np.array([0.60, 0.43, 0.10], dtype=np.float32)
            stripe = smoothstep(0.35, 0.65, 0.5 + 0.5 * np.sin(v * math.pi * 6.0))
            col = stone * (1.0 - 0.55 * stripe[..., None]) + mustard * (0.55 * stripe[..., None])
            col *= (0.74 + 0.34 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.82 + 0.10 * n_fine
            ao[y0:y1, x0:x1] = 0.80 + 0.20 * n_fine
            height[y0:y1, x0:x1] = 0.48 + 0.18 * chisel

        elif r.role == "magenta_shoe":
            # Chunky carved weathered crimson-rose carnival clown shoes!
            m_hi = np.array([0.68, 0.22, 0.34], dtype=np.float32)
            m_lo = np.array([0.34, 0.09, 0.16], dtype=np.float32)
            col = m_lo * (1.0 - n_fine[..., None]) + m_hi * (0.32 + 0.68 * n_fine[..., None])
            albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            rough[y0:y1, x0:x1] = 0.66 + 0.16 * n_fine
            ao[y0:y1, x0:x1] = 0.82 + 0.18 * n_fine
            height[y0:y1, x0:x1] = 0.50 + 0.20 * chisel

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
# Build Single OPAQUE PBR Material (M_GrinSack)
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
    bsdf.inputs["Emission Strength"].default_value = 1.0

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

    world = bpy.data.worlds.new("GrinSack_Studio")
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
    bg_env.inputs["Color"].default_value = (0.50, 0.48, 0.46, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.5, (1.0, 0.98, 0.94))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 110.0, 1.9, (0.95, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.7, (0.98, 0.95, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.97, 0.92))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="grin_sack_proof_"))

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

    im_3q = render_view("matched_3q", (-0.38, -1.84, 0.58), (0.0, 0.0, 0.50), lens=50.0)
    im_front = render_view("front", (0.0, -1.86, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    im_back_3q = render_view("side_back", (1.35, 1.35, 0.60), (0.0, 0.0, 0.50), lens=50.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original loop.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original grin_sack in loop.glb"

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
    orig_obj.name = "grin_sack_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.52
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.17), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.19), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.95))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.95), vfov_deg=75.0)
    fp_cart = tmp_dir / "bopis_cart.png"
    bpy.context.scene.render.filepath = str(fp_cart)
    bpy.ops.render.render(write_still=True)
    with Image.open(fp_cart) as im:
        im_cart = im.convert("RGB").copy()

    def annotate_cart(img, left_lbl, right_lbl):
        out = img.copy()
        draw = ImageDraw.Draw(out)
        w, h = out.size
        f = load_font(12, bold=True)
        for txt, cx_p in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0_p, y0_p = cx_p - tw // 2 - 7, h - th - 18
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(32, 20, 28), outline=(228, 174, 58))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 246, 236), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_LOOP_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (grin_sack.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 18, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(38, 24, 34))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(228, 174, 58), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    draw.text((16, 10),
              f"Grinlump (grin_sack, Gallery #27, Replay) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% vs 7.2K · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 238), font=f_title)
    draw.text((16, 41),
              "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m",
              fill=(224, 198, 184), font=f_sub)

    row_meta = [
        ("COLOR", (142, 46, 82), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 62), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 244, 240, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 30, 40))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 238), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(148, 108, 114), width=1)

    sheet.save(out_path, format="PNG")
    for f in tmp_dir.iterdir():
        f.unlink()
    tmp_dir.rmdir()


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TEX_DIR.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/6] Building clean low-poly Grinlump (grin_sack) mesh...")
    obj, atlas, shells_info = build_grin_sack_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands (6px gutter verified)")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 grin_sack.glb...")
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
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

    print("[4/6] Running neon_preflight.py (all 12 zero-defect gates)...")
    proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
         "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)],
        capture_output=True, text=True, check=False,
    )
    if proc.stderr.strip():
        print("STDERR:", proc.stderr.strip())
    raw_out = proc.stdout
    json_start = raw_out.find("{")
    assert json_start >= 0, f"No JSON in neon_preflight output: {raw_out}"
    preflight_json = json.loads(raw_out[json_start:])
    preflight_path = OUT_DIR / "preflight.json"
    preflight_path.write_text(json.dumps(preflight_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {preflight_json['all_passed']}")
    for k, v in preflight_json["checks"].items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Grinlump",
        "gallery_source": 27,
        "category": "Replay",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": preflight_json["extras"],
        "bbox_min_blender_xyz": preflight_json["bbox_min_blender"],
        "bbox_max_blender_xyz": preflight_json["bbox_max_blender"],
        "dimensions_blender_xyz": preflight_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": preflight_json["welded_topology"],
        "normals": preflight_json["normals"],
        "self_intersections": preflight_json["self_intersections"],
        "assemblies": preflight_json["assemblies"],
        "uvs": preflight_json["uvs"],
        "preflight_all_passed": preflight_json["all_passed"],
        "preflight_checks": preflight_json["checks"],
        "file_size_bytes": preflight_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [ln for ln in cs_proc.stdout.splitlines() if ln.strip()],
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "original_loop_packed_triangles": ORIGINAL_LOOP_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_vs_raw_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_RAW_TRIS)) * 100.0, 2),
            "triangle_reduction_vs_packed_pct": round((1.0 - preflight_json["triangles"] / float(ORIGINAL_LOOP_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
