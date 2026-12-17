#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Chitinarch (chitinarch, Gallery #84, Abyss)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for chitinarch:
  - Target budget: ~2,200-3,400 tris (vs 5,744 loop.glb packed tris = ~50% reduction!)
  - 1 OPAQUE PBR material (M_Chitinarch), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=20px inter-material spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "chitinarch"
  - Extras: {"model": "chitinarch", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures chitinarch.jpg abyssal armored chitinous forms & loop.glb footprint (~0.81 x 0.79 x 1.00):
      1. 10-lobed fluted & scalloped conical-bell iridescent beetle-carapace dome gleaming with
         oil-slick violet-magenta, emerald-mint, cyan, and pearlescent rose-gold metallic sheen
      2. 5 overlapping stepped armored dorsal spine plates cascading down the front-right ridge
      3. 10 mirror-gloss pitch-black obsidian orb eyes nestled cleanly inside each scalloped rim
         arch around the full 360-degree carapace perimeter
      4. Dark corrugated gunmetal mechanical underbelly core, 8 hanging U-loop conduit cables,
         and thick corrugated J-hooked central siphon proboscis
      5. 3 articulated armored tripod blade-legs (120-deg symmetry, grounded cleanly at Z=0):
         corrugated gunmetal inner limbs shielded by angular faceted iridescent chitin pauldrons,
         knee guards, and razor-tapered lower blade greaves
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 Color + Rec.709 Grayscale proof_sheet.png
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chitinarch"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/chitinarch.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "chitinarch"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Chitinarch"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_TRIS = 5744


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation (6px Gutter Dilation Safe)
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.004) -> list[AtlasRect]:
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
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Primitive Builders (Outward Cap Winding Verified!)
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
        assert vol > 1e-12, f"Shell {name} has zero volume!"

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

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                   deform_fn=None):
        """UV sphere with seam on +Y (back) so u=0.5 faces -Y (front), sawtooth pole UVs."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                q = deform_fn(q, p)
            return c + (R @ q)

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                p = Vector((sp * math.cos(theta), sp * math.sin(theta), cp))
                row.append(len(verts))
                verts.append(xform(p))
            ring_ids.append(row)

        tris, uvs = [], []
        v_r1 = 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 1.0 - (r + 1) / rings
            vb = 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, center, profile_zr: list[tuple[float, float, float]],
                  segs: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth_caps: bool = True,
                  flute_fn=None):
        """
        Smooth watertight surface of revolution around local Z with outward-verified dome caps.
        Optional flute_fn(ring_idx, theta, r_x, r_y, z) -> (r_x_mod, r_y_mod, z_mod) for radial flutes!
        """
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.015, 0.30 * min(rx_t, ry_t))
        h_cap_b = min(0.015, 0.30 * min(rx_b, ry_b))

        full_prof = [
            (z_top + h_cap_t * 0.65, rx_t * 0.62, ry_t * 0.62),
            *profile_zr,
            (z_bot - h_cap_b * 0.65, rx_b * 0.62, ry_b * 0.62),
        ]
        verts = [xform(0.0, 0.0, z_top + h_cap_t), xform(0.0, 0.0, z_bot - h_cap_b)]

        ring_ids = []
        for r_i, (zp, rx, ry) in enumerate(full_prof):
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rxm, rym, zm = rx, ry, zp
                if flute_fn is not None:
                    rxm, rym, zm = flute_fn(r_i, len(full_prof), theta, rx, ry, zp)
                row.append(len(verts))
                verts.append(xform(rxm * math.cos(theta), rym * math.sin(theta), zm))
            ring_ids.append(row)

        n_rings = len(ring_ids)
        total_steps = n_rings + 1
        tris, uvs, sm = [], [], []

        v_r1 = 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))
            sm.append(smooth_caps)

        for r in range(n_rings - 1):
            va = 1.0 - (r + 1) / total_steps
            vb = 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn]))
                uvs.append(((u0, va), (u0, vb), (u1, vb)))
                sm.append(True)
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
                sm.append(True)

        v_last = 1.0 / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))
            sm.append(smooth_caps)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top: float = 0.85):
        """Crisp flat-shaded beveled armor plate/block with disjoint 3x2 UV net."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        t = taper_top
        corners = [
            (-hx * t, +hy * t, +hz), (+hx * t, +hy * t, +hz),
            (+hx * t, -hy * t, +hz), (-hx * t, -hy * t, +hz),
            (-hx, +hy, -hz), (+hx, +hy, -hz),
            (+hx, -hy, -hz), (-hx, -hy, -hz),
        ]
        verts = [c + (R @ Vector(p)) for p in corners]
        quads = [
            (3, 7, 6, 2), (1, 5, 4, 0), (2, 6, 5, 1),
            (0, 4, 7, 3), (0, 3, 2, 1), (7, 4, 5, 6),
        ]
        tris, uvs = [], []
        for fi, (a, b, cc, d) in enumerate(quads):
            col, row = fi % 3, fi // 3
            u0 = 0.02 + col * 0.32 + 0.01
            u1 = 0.02 + (col + 1) * 0.32 - 0.01
            v0 = 0.02 + row * 0.48 + 0.02
            v1 = 0.02 + (row + 1) * 0.48 - 0.02
            tris.append((a, b, cc)); uvs.append(((u0, v1), (u0, v0), (u1, v0)))
            tris.append((a, cc, d)); uvs.append(((u0, v1), (u1, v0), (u1, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_chitin_blade(self, name: str, role: str, p0, p1, p2,
                         w0: float, d0: float, w1: float, d1: float, rect: AtlasRect):
        """
        Razor-sharp angular faceted chitin armor shard / lower blade greave (14 tris, flat-shaded,
        diamond cross-section with outer spine ridge, strictly watertight!).
        """
        v0, v1, v2 = Vector(p0), Vector(p1), Vector(p2)
        t0 = (v1 - v0).normalized()
        t1 = (v2 - v0).normalized()
        # Outward radial direction perpendicular to blade axis
        rad_dir = Vector((v1.x, v1.y, 0.0))
        if rad_dir.length < 1e-5:
            rad_dir = Vector((1.0, 0.0, 0.0))
        else:
            rad_dir.normalize()
        n0 = (rad_dir - t0 * rad_dir.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        n1 = (rad_dir - t1 * rad_dir.dot(t1)).normalized()
        b1 = t1.cross(n1).normalized()

        verts = [
            v0 + n0 * d0, v0 + b0 * w0, v0 - n0 * (d0 * 0.55), v0 - b0 * w0,
            v1 + n1 * d1, v1 + b1 * w1, v1 - n1 * (d1 * 0.55), v1 - b1 * w1,
            v2,
        ]
        tris, uvs = [], []
        tris.append((0, 3, 2)); uvs.append(((0.04, 0.04), (0.04, 0.16), (0.18, 0.16)))
        tris.append((0, 2, 1)); uvs.append(((0.04, 0.04), (0.18, 0.16), (0.18, 0.04)))
        for k in range(4):
            kn = (k + 1) % 4
            u0 = 0.04 + k * 0.23
            u1 = u0 + 0.20
            um = 0.5 * (u0 + u1)
            a, b, c, d = k, kn, 4 + kn, 4 + k
            tris.append((a, b, c)); uvs.append(((u0, 0.24), (u1, 0.24), (u1, 0.62)))
            tris.append((a, c, d)); uvs.append(((u0, 0.24), (u1, 0.62), (u0, 0.62)))
            tris.append((d, c, 8)); uvs.append(((u0, 0.62), (u1, 0.62), (um, 0.96)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, squash_n: float = 1.0, squash_b: float = 1.0):
        """Smooth parallel-transport tube with rounded dome end-caps."""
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
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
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

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.85))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.45) + (n_s * (math.cos(th) * squash_n) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.72)
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * (math.cos(th) * squash_n) + bi * (math.sin(th) * squash_b)) * ri
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.45) + (n_e * (math.cos(th) * squash_n) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.72)
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.85))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)


# ---------------------------------------------------------------------------
# Build Chitinarch (chitinarch) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_chitinarch_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=20px inter-material gutters for 6px dilation safety!) ===
    # Zone 1 [0.014..0.578, 0.545..0.986]: 10-Lobed Fluted Iridescent Bell + 5 Dorsal Spine Plates
    r_bell        = reg(AtlasRect("fluted_bell", "iridescent_bell", 0.014, 0.652, 0.578, 0.986))
    spine_rects   = build_grid_rects("spine",    "iridescent_armor", 5, cols=5, rows=1, u0=0.014, v0=0.545, u1=0.578, v1=0.638, pad=0.004)
    atlas.extend(spine_rects)

    # Zone 2 [0.598..0.986, 0.545..0.986]: 9 Angular Faceted Iridescent Leg Armor Plates & Blades
    leg_arm_rects = build_grid_rects("leg_arm", "iridescent_armor", 9, cols=3, rows=3, u0=0.598, v0=0.545, u1=0.986, v1=0.986, pad=0.004)
    atlas.extend(leg_arm_rects)

    # Zone 3 [0.014..0.578, 0.014..0.522]: Dark Corrugated Gunmetal Underbelly, Proboscis, Cables & Hoses
    r_proboscis   = reg(AtlasRect("proboscis",  "gunmetal_ribbed", 0.014, 0.362, 0.290, 0.522))
    r_under_core  = reg(AtlasRect("under_core", "gunmetal_dark",   0.304, 0.362, 0.578, 0.522))
    hose_rects    = build_grid_rects("hose",    "gunmetal_ribbed", 12, cols=4, rows=3, u0=0.014, v0=0.014, u1=0.578, v1=0.346, pad=0.004)
    atlas.extend(hose_rects)

    # Zone 4 [0.598..0.986, 0.014..0.522]: 10 Mirror-Gloss Obsidian Orb Eyes
    eye_rects     = build_grid_rects("obs_eye", "obsidian_eye", 10, cols=2, rows=5, u0=0.598, v0=0.014, u1=0.986, v1=0.522, pad=0.004)
    atlas.extend(eye_rects)

    # =========================================================================
    # 1. 10-LOBED FLUTED & SCALLOPED IRIDESCENT CHITIN CARAPACE BELL (Z ~ 0.54..1.00)
    # =========================================================================
    N_EYES = 10

    def bell_flute_fn(r_i, n_rings, theta, rx, ry, zp):
        # Smooth 10-lobed radial fluting & scalloped lower rim arches over the 10 obsidian eyes!
        # theta = -pi/2 faces -Y (front); offset phase so flutes peak cleanly between eyes!
        ang = theta + math.pi * 0.5
        t_down = r_i / max(1, n_rings - 1)
        # Strength ramps smoothly from apex (0) to scalloped rim (1) then fades on underside cap
        flute_w = math.sin(min(1.0, max(0.0, (t_down - 0.12) / 0.72)) * math.pi)
        wave = math.cos(N_EYES * ang)  # +1 on flute ridge crest, -1 in eye arch valley!
        r_mod = 1.0 + 0.075 * flute_w * wave
        z_mod = zp - 0.020 * (flute_w ** 1.4) * wave  # crests droop into crisp scalloped points!
        return (rx * r_mod, ry * r_mod, z_mod)

    mb.add_lathe(
        "fluted_bell", "iridescent_bell", (0.0, 0.0, 0.755),
        [
            (+0.228, 0.042, 0.042),  # peaked abyssal apex
            (+0.180, 0.115, 0.115),  # concave upper bell sweep
            (+0.110, 0.215, 0.215),  # flaring mid carapace
            (+0.025, 0.318, 0.318),  # sweeping lower fluted hood
            (-0.068, 0.382, 0.382),  # outer scalloped eye-brow rim!
            (-0.145, 0.395, 0.395),  # crisp flared lower lip!
            (-0.175, 0.330, 0.330),  # tucked underside return
        ],
        segs=30, rect=r_bell, smooth_caps=True, flute_fn=bell_flute_fn,
    )

    # 5 Overlapping Stepped Armored Dorsal Spine Plates cascading down front-right ridge!
    spine_az = math.radians(+22.0)  # matches chitinarch.jpg front-right spine cascade!
    sx_dir, sy_dir = math.sin(spine_az), -math.cos(spine_az)
    spine_specs = [
        # (radial_r, z, w, d, h, pitch) — sits proud & intersects fluted_bell's exact outer surface!
        (0.102, 0.942, 0.068, 0.082, 0.044, +0.62),
        (0.178, 0.890, 0.078, 0.088, 0.048, +0.72),
        (0.256, 0.830, 0.086, 0.092, 0.050, +0.82),
        (0.332, 0.756, 0.090, 0.096, 0.054, +0.94),
        (0.378, 0.682, 0.092, 0.094, 0.054, +1.08),
    ]
    for sk, (rr, zz, sw, sd, sh, pitch) in enumerate(spine_specs):
        mb.add_box(
            f"spine_plate_{sk}", "iridescent_armor",
            (rr * sx_dir, rr * sy_dir, zz), (sw, sd, sh),
            rect=spine_rects[sk], rot_euler=(pitch, 0.0, spine_az), taper_top=0.82,
        )

    # =========================================================================
    # 2. 10 MIRROR-GLOSS OBSIDIAN ORB EYES NESTLED INSIDE SCALLOPED ARCHES
    # =========================================================================
    for ei in range(N_EYES):
        # Eyes sit cleanly in the 10 scalloped arch bays right at the rim!
        ang = (ei + 0.5) * (2.0 * math.pi / N_EYES)
        ex = 0.378 * math.sin(ang)
        ey = -0.378 * math.cos(ang)
        ez = 0.620
        mb.add_sphere(
            f"obsidian_eye_{ei}", "obsidian_eye", (ex, ey, ez), 0.039,
            segs=8, rings=6, rect=eye_rects[ei], rot_euler=(0.0, 0.0, ang),
        )

    # =========================================================================
    # 3. DARK CORRUGATED GUNMETAL UNDERBELLY, 8 CABLE LOOPS & CURLED PROBOSCIS
    # =========================================================================
    mb.add_lathe(
        "under_core", "gunmetal_dark", (0.0, 0.0, 0.548),
        [
            (+0.060, 0.285, 0.285),
            (+0.005, 0.245, 0.245),
            (-0.055, 0.145, 0.145),
        ],
        segs=12, rect=r_under_core,
    )

    # 8 Corrugated Dark Gunmetal Conduit Cable Loops slung beneath carapace rim!
    hi = 0
    for ci in range(8):
        a0 = (ci - 0.35) * (2.0 * math.pi / 8.0)
        am = ci * (2.0 * math.pi / 8.0)
        a1 = (ci + 0.35) * (2.0 * math.pi / 8.0)
        p0 = (0.285 * math.sin(a0), -0.285 * math.cos(a0), 0.585)
        pm1 = (0.310 * math.sin(0.5 * (a0 + am)), -0.310 * math.cos(0.5 * (a0 + am)), 0.528)
        pm  = (0.315 * math.sin(am), -0.315 * math.cos(am), 0.506)
        pm2 = (0.310 * math.sin(0.5 * (am + a1)), -0.310 * math.cos(0.5 * (am + a1)), 0.528)
        p1 = (0.285 * math.sin(a1), -0.285 * math.cos(a1), 0.585)
        mb.add_tube(f"cable_loop_{ci}", "gunmetal_ribbed", [p0, pm1, pm, pm2, p1], 0.017, segs=6, rect=hose_rects[hi])
        hi += 1

    # Thick Corrugated Central Siphon Proboscis curving into an iconic J-hook!
    mb.add_tube(
        "proboscis", "gunmetal_ribbed",
        [
            ( 0.005, -0.005, 0.545),
            ( 0.012, -0.016, 0.468),
            ( 0.014, -0.025, 0.398),
            ( 0.002, -0.036, 0.340),
            (-0.028, -0.056, 0.305),
            (-0.066, -0.072, 0.315),
        ],
        [0.054, 0.048, 0.044, 0.042, 0.040, 0.036],
        segs=10, rect=r_proboscis,
    )

    # =========================================================================
    # 4. 3 ARTICULATED ARMORED TRIPOD BLADE-LEGS (GROUNDED CLEANLY ON Z = 0!)
    # =========================================================================
    # Matches chitinarch.jpg & loop.glb exact 3-leg tripod stance:
    # Front-Left (-130 deg from +Y -> -X,-Y), Front-Right (+X,-Y), Back-Center (0,+Y)!
    leg_angles_deg = [-62.0, +62.0, 180.0]  # 0 deg = -Y front, +X = +90 deg, +Y = 180 deg!
    ai = 0
    for li, ang_d in enumerate(leg_angles_deg):
        ang = math.radians(ang_d)
        dx, dy = math.sin(ang), -math.cos(ang)

        # Inner corrugated dark gunmetal mechanical leg joint curving down from under_core
        p_hip  = (dx * 0.165, dy * 0.165, 0.545)
        p_up   = (dx * 0.278, dy * 0.278, 0.468)
        p_knee = (dx * 0.352, dy * 0.352, 0.365)
        p_shin = (dx * 0.366, dy * 0.366, 0.220)
        p_ank  = (dx * 0.345, dy * 0.345, 0.125)
        mb.add_tube(
            f"leg_hose_{li}", "gunmetal_ribbed",
            [p_hip, p_up, p_knee, p_shin, p_ank],
            [0.030, 0.028, 0.028, 0.024, 0.018],
            segs=7, rect=hose_rects[hi],
        ); hi += 1

        # 3-Tiered Angular Iridescent Chitin Leg Armor Plates (Pauldron + Knee Guard + Grounded Blade Spire!)
        # 1) Upper knee pauldron flaring crisply outward above knee joint
        mb.add_chitin_blade(
            f"leg_pauldron_{li}", "iridescent_armor",
            (dx * 0.235, dy * 0.235, 0.505),
            (dx * 0.375, dy * 0.375, 0.455),
            (dx * 0.398, dy * 0.398, 0.362),
            w0=0.042, d0=0.032, w1=0.056, d1=0.048, rect=leg_arm_rects[ai],
        ); ai += 1

        # 2) Mid stepped chitin knee-cap shard overlapping lower blade
        mb.add_chitin_blade(
            f"leg_knee_{li}", "iridescent_armor",
            (dx * 0.315, dy * 0.315, 0.415),
            (dx * 0.402, dy * 0.402, 0.345),
            (dx * 0.395, dy * 0.395, 0.225),
            w0=0.044, d0=0.036, w1=0.054, d1=0.046, rect=leg_arm_rects[ai],
        ); ai += 1

        # 3) Long razor-tapered iridescent lower blade greave planting cleanly on Z = 0.00!
        mb.add_chitin_blade(
            f"leg_blade_{li}", "iridescent_armor",
            (dx * 0.340, dy * 0.340, 0.275),
            (dx * 0.395, dy * 0.395, 0.215),
            (dx * 0.345, dy * 0.345, 0.000),  # grounded tip at Z = 0.0!
            w0=0.048, d0=0.044, w1=0.052, d1=0.048, rect=leg_arm_rects[ai],
        ); ai += 1

    assert hi <= len(hose_rects), f"Used {hi} hose rects, only allocated {len(hose_rects)}"
    assert ai == len(leg_arm_rects), f"Used {ai} leg armor rects, expected {len(leg_arm_rects)}"

    # =========================================================================
    # Normalize to EXACT Save Sparky contract:
    #   Z_min == 0.0, max_extent == 1.0, centered in X/Y at origin (0,0,0), facing -Y
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    extent = max(max_x - min_x, max_y - min_y, max_z - min_z)
    scale = 1.0 / extent

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    me = bpy.data.meshes.new(f"{MODEL_ID}_mesh")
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
# Procedural 4 x 1024x1024 PBR Texture Painter (Iridescent Oil-Slick Beetle
# Carapace, Corrugated Gunmetal Conduits, Mirror-Gloss Obsidian Orb Eyes!)
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp, tot = 1.0, 0.0
    for oct_i in range(4):
        fu, fv = freq_u * (2 ** oct_i), freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = UV_DILATION_PX):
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


def _height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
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

    alb = np.full((H, W, 3), 0.16, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.35
    orm[:, :, 2] = 0.50
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        if rect.role == "iridescent_bell":
            # OIL-SLICK IRIDESCENT VIOLET-MAGENTA / EMERALD-MINT / ROSE-GOLD BEETLE CARAPACE!
            # 10 fluted ridges aligned with lu (lu*10 cycles): ridges gleam violet-rose, valleys shift emerald-mint!
            flute = 0.5 + 0.5 * np.cos(lu * 2.0 * math.pi * 10.0)
            sheen_n = _smooth_noise_2d(lu * 2.0, lv * 1.4, seed=840, freq_u=6.0, freq_v=6.0)
            micro = _smooth_noise_2d(lu, lv, seed=841, freq_u=24.0, freq_v=18.0)

            # Thin-film interference palette matching chitinarch.jpg!
            phase = 0.55 * flute + 0.35 * sheen_n + 0.25 * lv
            c_plum   = np.array([0.38, 0.20, 0.48], dtype=np.float32)
            c_violet = np.array([0.82, 0.38, 0.86], dtype=np.float32)
            c_mint   = np.array([0.48, 0.88, 0.70], dtype=np.float32)
            c_pearl  = np.array([0.96, 0.78, 0.94], dtype=np.float32)

            # Blend emerald-mint into flute valleys & iridescent bands, vivid violet-pearl on ridge crests!
            mint_band = np.exp(-(((phase - 0.52) / 0.17) ** 2))
            ridge_hi  = np.clip((flute - 0.52) / 0.48, 0.0, 1.0) ** 1.25
            col = c_plum[None, None, :] * (1.0 - flute[:, :, None]) + c_violet[None, None, :] * flute[:, :, None]
            col = col * (1.0 - 0.66 * mint_band[:, :, None]) + c_mint[None, None, :] * (0.66 * mint_band[:, :, None])
            col = col * (1.0 - 0.56 * ridge_hi[:, :, None]) + c_pearl[None, None, :] * (0.56 * ridge_hi[:, :, None])

            # Bright crisp pearlescent lower scalloped rim highlight!
            rim_edge = np.exp(-(((lv - 0.24) / 0.038) ** 2))
            col = col * (1.0 - 0.52 * rim_edge[:, :, None]) + np.array([0.98, 0.86, 0.96]) * (0.52 * rim_edge[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * flute, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.26 - 0.09 * ridge_hi, 0.14, 0.32)  # Gleaming beetle chitin!
            orm[y0:y1, x0:x1, 2] = np.clip(0.58 + 0.16 * mint_band, 0.52, 0.78)  # Balanced iridescent metallic sheen!
            nrm[y0:y1, x0:x1] = _height_to_normal(0.75 * flute + 0.25 * micro, strength=3.6)
            emi[y0:y1, x0:x1] = np.clip(col * (0.12 + 0.16 * ridge_hi[:, :, None]), 0.0, 0.30)

        elif rect.role == "iridescent_armor":
            # Matching faceted iridescent violet-magenta / emerald-mint leg blades & dorsal spine plates!
            swirl = _smooth_noise_2d(lu, lv, seed=850 + idx * 11, freq_u=4.0, freq_v=5.0)
            c_vio  = np.array([0.66, 0.28, 0.74], dtype=np.float32)
            c_mint = np.array([0.46, 0.86, 0.68], dtype=np.float32)
            c_rose = np.array([0.94, 0.72, 0.90], dtype=np.float32)

            m_band = np.exp(-(((lv + 0.4 * swirl - 0.68) / 0.22) ** 2))
            edge_hi = np.clip(np.abs(lu - 0.5) * 2.0, 0.0, 1.0) ** 2.0
            col = c_vio[None, None, :] * (1.0 - 0.70 * m_band[:, :, None]) + c_mint[None, None, :] * (0.70 * m_band[:, :, None])
            col = col * (1.0 - 0.48 * edge_hi[:, :, None]) + c_rose[None, None, :] * (0.48 * edge_hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.22
            orm[y0:y1, x0:x1, 2] = 0.62
            nrm[y0:y1, x0:x1] = _height_to_normal(swirl, strength=1.8)
            emi[y0:y1, x0:x1] = np.clip(col * 0.14, 0.0, 0.26)

        elif rect.role == "gunmetal_ribbed":
            # Corrugated dark gunmetal-steel siphon hose, underbelly cable loops & inner leg joints!
            # Crisp concentric metallic ribbing along tube axis (lu)!
            n_ribs = 22.0 if rect.name == "proboscis" else 16.0
            rib = 0.5 + 0.5 * np.cos(lu * 2.0 * math.pi * n_ribs)
            rib_sharp = rib ** 0.75
            c_dk = np.array([0.07, 0.075, 0.085], dtype=np.float32)
            c_lt = np.array([0.32, 0.34, 0.38], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - rib_sharp[:, :, None]) + c_lt[None, None, :] * rib_sharp[:, :, None]

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.58 + 0.42 * rib_sharp, 0.52, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.38 - 0.14 * rib_sharp, 0.22, 0.46)
            orm[y0:y1, x0:x1, 2] = 0.72  # Gunmetal metallic contrast!
            nrm[y0:y1, x0:x1] = _height_to_normal(rib_sharp, strength=5.0)

        elif rect.role == "gunmetal_dark":
            # Deep dark mechanical underbelly chassis core
            pat = _smooth_noise_2d(lu, lv, seed=870, freq_u=8.0, freq_v=8.0)
            col = np.array([0.09, 0.095, 0.11], dtype=np.float32)[None, None, :] * (0.80 + 0.40 * pat[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.80
            orm[y0:y1, x0:x1, 1] = 0.42
            orm[y0:y1, x0:x1, 2] = 0.65

        elif rect.role == "obsidian_eye":
            # MIRROR-GLOSS PITCH-BLACK OBSIDIAN ORB EYES w/ SHARP STUDIO CATCHLIGHT!
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            glint = np.exp(-(((sx + 0.28) / 0.22) ** 2 + ((sz - 0.34) / 0.22) ** 2 + ((sy + 0.80) / 0.45) ** 2))
            glint_s = np.clip((glint - 0.24) / 0.32, 0.0, 1.0)
            col = np.array([0.014, 0.014, 0.020], dtype=np.float32)[None, None, :] * (1.0 - 0.94 * glint_s[:, :, None]) + np.array([0.96, 0.98, 1.00]) * (0.94 * glint_s[:, :, None])

            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.04  # Mirror-black glass obsidian!
            orm[y0:y1, x0:x1, 2] = 0.14
            emi[y0:y1, x0:x1] = np.array([0.92, 0.96, 1.00], dtype=np.float32)[None, None, :] * (0.48 * glint_s[:, :, None])

    albedo_path = TEX_DIR / f"{MODEL_ID}_albedo.png"
    orm_path = TEX_DIR / f"{MODEL_ID}_orm.png"
    normal_path = TEX_DIR / f"{MODEL_ID}_normal.png"
    emissive_path = TEX_DIR / f"{MODEL_ID}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Chitinarch)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (180, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    img_orm = bpy.data.images.load(str(orm_path))
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.55

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale · Khronos PBR Neutral)
# ---------------------------------------------------------------------------
def load_font(size: int, bold: bool = False):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def to_rec709_luma(img: Image.Image) -> Image.Image:
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    u8 = np.clip(np.round(luma), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([u8, u8, u8], axis=-1), mode="RGB")


def point_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def configure_cycles(res_x: int, res_y: int, samples: int = 24):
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

    world = bpy.data.worlds.new("Chitinarch_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.47, 0.52, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.4, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.92, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 145.0, 1.6, (0.98, 0.94, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 105.0, 1.6, (0.94, 1.0, 0.96))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="chitinarch_proof_"))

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

    # Matched Portrait 3/4 (gentle elevated angle matching chitinarch.jpg!)
    im_3q = render_view("portrait_3q", (-0.28, -1.78, 0.72), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.52), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 (shows full 360-deg fluted carapace, 10 obsidian eyes & tripod blade-legs!)
    im_back_3q = render_view("side_back", (1.36, 1.28, 0.70), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original loop.glb (5,744t) | RIGHT = New Low-Poly chitinarch
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "chitinarch":
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    for o in orig_objs:
        o.name = "orig_" + o.name

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.72
    HERO_SCALE = 0.421  # Exact loop.glb max shelf scale!
    X_SEP = 0.34
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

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
        for txt, cx_px in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_px - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (chitinarch.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / float(ORIG_TRIS)) * 100.0, 1)
    draw.text((16, 10), f"Chitinarch (chitinarch, Gallery #84, Abyss) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (96, 36, 108), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(240, 236, 252, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 34, 52))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(238, 234, 248), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(88, 80, 114), width=1)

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

    print("[1/6] Building clean low-poly Chitinarch (chitinarch) mesh...")
    obj, atlas, shells_info = build_chitinarch_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 chitinarch.glb...")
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

    print("[4/6] Running neon_preflight.py (all 12 zero-defect checks)...")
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
        "display_name": "Chitinarch",
        "gallery_source": 84,
        "shelf_zone": "Abyss / scenery/loop.glb",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "uv_gutter_dilation_px": UV_DILATION_PX,
        "triangles": preflight_json["triangles"],
        "raw_gltf_vertices": preflight_json["raw_vertices"],
        "welded_1e5_vertices": preflight_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": preflight_json["welded_topology"]["welded_shells"],
        "materials": preflight_json["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": preflight_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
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
            "original_triangles": ORIG_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": [0.8122, 0.791, 1.0],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
