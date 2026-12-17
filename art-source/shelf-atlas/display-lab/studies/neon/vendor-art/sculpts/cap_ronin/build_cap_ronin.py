#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Capblade (cap_ronin, Gallery #35, Thimble / Attic)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for cap_ronin:
  - Target budget: ~2,000-2,700 tris (clean reduction vs 3,018 raw / 2,910 attic.glb tris!)
  - 1 OPAQUE PBR material (M_CapRonin), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=18px inter-material zone spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "cap_ronin"
  - Extras: {"model": "cap_ronin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures cap_ronin.jpg & attic.glb crouched fungal-ronin silhouette (~0.976 x 0.709 x 1.000):
      1. Wide tilted low-conical crimson-red mushroom kasa hat with pale bone-cream fibrous streaks,
         organically notched faceted rim, and warm tan radiating gill underside
      2. Shadowed gill-recess face with 3 glowing acid-lime-yellow slit eyes above a pointed pale-tan
         fluted gill-chin beak
      3. Dramatic windswept tattered fungal mantle/cape billowing up-left from the upper back with
         jagged torn lower teeth, warm parchment interior, and crimson-stained margins
      4. Woven weathered tan ronin diagonal chest sash, wrapped waist obi belt, and ragged hanging
         loincloth tabard
      5. 6 overlapping curved forearm blade-fins (3 per forearm) transitioning from crimson-maroon
         roots through pale tan ridges to glowing chartreuse/acid-lime cutting edges
      6. Grounded dynamic tripod crouch: planted right 3-clawed hand (-X, -Y), high-bent left front
         leg with bony knee plate & shin spurs (+X, -Y), crouched right back leg (-X, +Y), and poised
         raised left claw arm (+X)
  - Passes tools/check-sculpt.mjs, check-vendor-mesh.mjs, AND all 12 neon_preflight.py gates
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/cap_ronin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/cap_ronin.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "cap_ronin"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_CapRonin"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_TRIS_RAW = 3018
ORIG_TRIS_PACKED = 2910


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
# Watertight Manifold Mesh Primitive Builders (Outward Winding Verified!)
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
                   smooth: bool = True):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_lathe(self, name: str, role: str, center, profile_zr: list[tuple[float, float, float]],
                  segs: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0),
                  smooth_body: bool = True, smooth_caps: bool = True, deform_fn=None):
        """Watertight surface of revolution around local Z with outward-verified dome caps."""
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.012, 0.25 * min(rx_t, ry_t))
        h_cap_b = min(0.012, 0.25 * min(rx_b, ry_b))

        full_prof = [
            (z_top + h_cap_t * 0.60, rx_t * 0.60, ry_t * 0.60),
            *profile_zr,
            (z_bot - h_cap_b * 0.60, rx_b * 0.60, ry_b * 0.60),
        ]
        verts = [xform(0.0, 0.0, z_top + h_cap_t), xform(0.0, 0.0, z_bot - h_cap_b)]

        ring_ids = []
        for r_i, (zp, rx, ry) in enumerate(full_prof):
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                rxm, rym, zm = rx, ry, zp
                if deform_fn is not None:
                    rxm, rym, zm = deform_fn(r_i, len(full_prof), theta, rx, ry, zp)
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
                sm.append(smooth_body)
                tris.append((ra[s], rb[sn], ra[sn]))
                uvs.append(((u0, va), (u1, vb), (u1, va)))
                sm.append(smooth_body)

        v_last = 1.0 / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))
            sm.append(smooth_caps)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_torus(self, name: str, role: str, center, major_rx: float, major_ry: float,
                  minor_r: float, major_segs: int, minor_segs: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), minor_squash_z: float = 1.35):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        verts = []
        rings = []
        for i in range(major_segs):
            th = math.pi * 0.5 + 2.0 * math.pi * (i / major_segs)
            ct, st = math.cos(th), math.sin(th)
            cx, cy = major_rx * ct, major_ry * st
            # Outward radial unit
            rn = Vector((ct / max(1e-5, major_rx), st / max(1e-5, major_ry), 0.0)).normalized()
            row = []
            for j in range(minor_segs):
                ph = 2.0 * math.pi * (j / minor_segs)
                p = Vector((cx, cy, 0.0)) + rn * (minor_r * math.cos(ph)) + Vector((0.0, 0.0, minor_r * minor_squash_z * math.sin(ph)))
                row.append(len(verts))
                verts.append(c + (R @ p))
            rings.append(row)

        tris, uvs = [], []
        for i in range(major_segs):
            inext = (i + 1) % major_segs
            u0, u1 = i / major_segs, (i + 1) / major_segs
            ra, rb = rings[i], rings[inext]
            for j in range(minor_segs):
                jnext = (j + 1) % minor_segs
                v0, v1 = j / minor_segs, (j + 1) / minor_segs
                tris.append((ra[j], rb[j], rb[jnext])); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                tris.append((ra[j], rb[jnext], ra[jnext])); uvs.append(((u0, v0), (u1, v1), (u0, v1)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_box(self, name: str, role: str, center, size_xyz, rect: AtlasRect,
                rot_euler=(0.0, 0.0, 0.0), taper_top: float = 0.85, smooth: bool = False):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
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
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_fang(self, name: str, role: str, base_pos, tip_pos, base_r: float, rect: AtlasRect):
        """4-sided faceted watertight spur/spike (6 tris)."""
        b = Vector(base_pos)
        t = Vector(tip_pos)
        axis = (t - b).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(axis.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        u_vec = (ref - axis * ref.dot(axis)).normalized()
        v_vec = axis.cross(u_vec).normalized()
        verts = [
            b + u_vec * base_r,
            b + v_vec * base_r,
            b - u_vec * base_r,
            b - v_vec * base_r,
            t,
        ]
        tris = [
            (0, 3, 2), (0, 2, 1),
            (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4),
        ]
        uvs = [
            ((0.04, 0.04), (0.04, 0.24), (0.24, 0.24)),
            ((0.04, 0.04), (0.24, 0.24), (0.24, 0.04)),
            ((0.04, 0.30), (0.25, 0.30), (0.145, 0.96)),
            ((0.28, 0.30), (0.49, 0.30), (0.385, 0.96)),
            ((0.52, 0.30), (0.73, 0.30), (0.625, 0.96)),
            ((0.76, 0.30), (0.97, 0.30), (0.865, 0.96)),
        ]
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_claw(self, name: str, role: str, p0, p1, p2, r0: float, r1: float, rect: AtlasRect):
        """2-segment angular low-poly bony claw (14 tris, watertight, flat-shaded)."""
        v0, v1, v2 = Vector(p0), Vector(p1), Vector(p2)
        t0 = (v1 - v0).normalized()
        t1 = (v2 - v0).normalized()
        ref = Vector((0.0, 0.0, 1.0)) if abs(t0.z) < 0.9 else Vector((1.0, 0.0, 0.0))
        n0 = (ref - t0 * ref.dot(t0)).normalized()
        b0 = t0.cross(n0).normalized()
        n1 = (n0 - t1 * n0.dot(t1)).normalized()
        b1 = t1.cross(n1).normalized()

        verts = [
            v0 + n0 * r0, v0 + b0 * r0, v0 - n0 * r0, v0 - b0 * r0,
            v1 + n1 * r1, v1 + b1 * r1, v1 - n1 * r1, v1 - b1 * r1,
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
            tris.append((a, b, c)); uvs.append(((u0, 0.22), (u1, 0.22), (u1, 0.60)))
            tris.append((a, c, d)); uvs.append(((u0, 0.22), (u1, 0.60), (u0, 0.60)))
            tris.append((d, c, 8)); uvs.append(((u0, 0.60), (u1, 0.60), (um, 0.96)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_fin_blade(self, name: str, role: str, root_c, tip_c, chord_dir, normal_dir,
                      root_half_w: float, mid_half_w: float, tip_half_w: float,
                      thick_root: float, thick_mid: float, thick_tip: float, rect: AtlasRect):
        """
        Broad faceted fungal forearm blade-fin (20 tris, watertight, flat-shaded!).
        UV v=0.04 is the crimson root embedded in the forearm; UV v=0.96 is the glowing
        chartreuse acid-lime cutting edge along the outer tip!
        """
        r_c = Vector(root_c)
        t_c = Vector(tip_c)
        span = t_c - r_c
        span_u = span.normalized()
        ch = Vector(chord_dir)
        ch = (ch - span_u * ch.dot(span_u)).normalized()
        nm = Vector(normal_dir)
        nm = (nm - span_u * nm.dot(span_u) - ch * nm.dot(ch)).normalized()

        m_c = r_c + span * 0.60 + nm * (thick_root * 0.35)  # subtle organic cambered sweep!

        # 3 cross-section rings (root=0..3, mid=4..7, tip=8..11) + closed root & tip end caps
        def ring_pts(center_p, hw, th):
            return [
                center_p - ch * hw,           # trailing/proximal edge
                center_p + nm * th,           # upper/front ridge
                center_p + ch * hw,           # leading/distal edge
                center_p - nm * (th * 0.85),  # underside ridge
            ]

        verts = (
            ring_pts(r_c, root_half_w, thick_root)
            + ring_pts(m_c, mid_half_w, thick_mid)
            + ring_pts(t_c, tip_half_w, thick_tip)
        )
        tris, uvs = [], []

        # Root end-cap (0..3) at v ~ 0.04..0.14 (deep crimson)
        tris.append((0, 3, 2)); uvs.append(((0.04, 0.04), (0.04, 0.14), (0.20, 0.14)))
        tris.append((0, 2, 1)); uvs.append(((0.04, 0.04), (0.20, 0.14), (0.20, 0.04)))

        # Side walls: root -> mid (v: 0.18..0.58) and mid -> tip (v: 0.58..0.88)
        for k in range(4):
            kn = (k + 1) % 4
            u0 = 0.04 + k * 0.23
            u1 = u0 + 0.20
            # root -> mid
            a, b, c, d = k, kn, 4 + kn, 4 + k
            tris.append((a, b, c)); uvs.append(((u0, 0.18), (u1, 0.18), (u1, 0.58)))
            tris.append((a, c, d)); uvs.append(((u0, 0.18), (u1, 0.58), (u0, 0.58)))
            # mid -> tip (transitions to glowing lime edge!)
            a2, b2, c2, d2 = 4 + k, 4 + kn, 8 + kn, 8 + k
            tris.append((a2, b2, c2)); uvs.append(((u0, 0.58), (u1, 0.58), (u1, 0.88)))
            tris.append((a2, c2, d2)); uvs.append(((u0, 0.58), (u1, 0.88), (u0, 0.88)))

        # Tip cutting-edge bevel cap (8..11) at v ~ 0.90..0.98 (PURE GLOWING ACID-LIME!)
        tris.append((8, 9, 10));  uvs.append(((0.28, 0.90), (0.72, 0.90), (0.72, 0.98)))
        tris.append((8, 10, 11)); uvs.append(((0.28, 0.90), (0.72, 0.98), (0.28, 0.98)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)

    def add_tube(self, name: str, role: str, points: list, radii: list | float,
                 segs: int, rect: AtlasRect, squash_n: float = 1.0, squash_b: float = 1.0,
                 smooth: bool = True):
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
        verts.append(pts[0] - t_s * (r_s * 0.78))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.42) + (n_s * (math.cos(th) * squash_n) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.70)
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
            p = pts[-1] + t_e * (r_e * 0.42) + (n_e * (math.cos(th) * squash_n) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.70)
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (r_e * 0.78))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_thick_sheet(self, name: str, role: str, grid_mid: list[list[Vector]],
                        grid_norm: list[list[Vector]], thickness: float, rect: AtlasRect,
                        smooth_faces: bool = False):
        """Watertight closed thick curved cloth/cape panel with flat rim strips & opposite half-edges."""
        nz = len(grid_mid) - 1
        nx = len(grid_mid[0]) - 1
        verts = []
        front_grid, back_grid = [], []
        ht = thickness * 0.5

        for iz in range(nz + 1):
            rf, rb = [], []
            for ix in range(nx + 1):
                m = grid_mid[iz][ix]
                n = grid_norm[iz][ix].normalized()
                rf.append(len(verts)); verts.append(m + n * ht)
                rb.append(len(verts)); verts.append(m - n * ht)
            front_grid.append(rf)
            back_grid.append(rb)

        tris, uvs, smooth = [], [], []
        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.02 + (ix / nx) * 0.44
                ub = 0.02 + ((ix + 1) / nx) * 0.44
                a, b, c, d = front_grid[iz][ix], front_grid[iz][ix + 1], front_grid[iz + 1][ix + 1], front_grid[iz + 1][ix]
                tris.append((a, d, c)); uvs.append(((ua, va), (ua, vb), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); smooth.append(smooth_faces)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            for ix in range(nx):
                ua = 0.52 + (ix / nx) * 0.44
                ub = 0.52 + ((ix + 1) / nx) * 0.44
                a, b, c, d = back_grid[iz][ix], back_grid[iz][ix + 1], back_grid[iz + 1][ix + 1], back_grid[iz + 1][ix]
                tris.append((a, b, c)); uvs.append(((ua, va), (ub, va), (ub, vb))); smooth.append(smooth_faces)
                tris.append((a, c, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); smooth.append(smooth_faces)

        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[0][ix], front_grid[0][ix + 1], back_grid[0][ix], back_grid[0][ix + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.96), (ub, 0.96), (ub, 0.99))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.96), (ub, 0.99), (ua, 0.99))); smooth.append(False)

        for ix in range(nx):
            ua, ub = 0.02 + (ix / nx) * 0.44, 0.02 + ((ix + 1) / nx) * 0.44
            f0, f1, b0, b1 = front_grid[nz][ix], front_grid[nz][ix + 1], back_grid[nz][ix], back_grid[nz][ix + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.04), (ub, 0.01), (ub, 0.04))); smooth.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.04), (ua, 0.01), (ub, 0.01))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][0], front_grid[iz + 1][0], back_grid[iz][0], back_grid[iz + 1][0]
            tris.append((f0, b0, b1)); uvs.append(((0.475, va), (0.505, va), (0.505, vb))); smooth.append(False)
            tris.append((f0, b1, f1)); uvs.append(((0.475, va), (0.505, vb), (0.475, vb))); smooth.append(False)

        for iz in range(nz):
            va = 0.94 - (iz / nz) * 0.88
            vb = 0.94 - ((iz + 1) / nz) * 0.88
            f0, f1, b0, b1 = front_grid[iz][nx], front_grid[iz + 1][nx], back_grid[iz][nx], back_grid[iz + 1][nx]
            tris.append((f0, f1, b1)); uvs.append(((0.97, va), (0.97, vb), (0.995, vb))); smooth.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.97, va), (0.995, vb), (0.995, va))); smooth.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)


# ---------------------------------------------------------------------------
# Build Capblade (cap_ronin) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_cap_ronin_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=18px inter-material zone gaps for 6px dilation safety!) ===
    # Zone 1 [0.014..0.540, 0.540..0.986]: Mushroom Cap Kasa Hat + Fluted Gill Head/Chin
    r_cap_hat   = reg(AtlasRect("cap_hat",    "mushroom_cap",  0.014, 0.655, 0.540, 0.986))
    r_head_gill = reg(AtlasRect("head_gill",  "gill_head",     0.014, 0.540, 0.540, 0.640))

    # Zone 2 [0.560..0.986, 0.540..0.986]: Tattered Fungal Cape + Woven Monk Sash, Belt & Loincloth
    r_cape      = reg(AtlasRect("cape_main",  "fungal_cape",   0.560, 0.720, 0.986, 0.986))
    r_sash      = reg(AtlasRect("sash_diag",  "woven_cloth",   0.560, 0.540, 0.700, 0.702))
    r_belt      = reg(AtlasRect("waist_belt", "woven_cloth",   0.710, 0.540, 0.845, 0.702))
    r_loincloth = reg(AtlasRect("loincloth",  "woven_cloth",   0.855, 0.540, 0.986, 0.702))

    # Zone 3 [0.014..0.540, 0.014..0.520]: Crimson-Red & Bone-Striated Fungal Body, Limbs, Knees & Claws
    r_torso     = reg(AtlasRect("torso",      "fungal_body",   0.014, 0.365, 0.275, 0.520))
    r_pelvis    = reg(AtlasRect("pelvis",     "fungal_body",   0.285, 0.365, 0.540, 0.520))
    limb_rects  = build_grid_rects("limb",    "fungal_body",   8, cols=4, rows=2, u0=0.014, v0=0.195, u1=0.540, v1=0.352, pad=0.004)
    atlas.extend(limb_rects)
    bone_rects  = build_grid_rects("bone",    "bone_claw",    24, cols=6, rows=4, u0=0.014, v0=0.014, u1=0.540, v1=0.180, pad=0.003)
    atlas.extend(bone_rects)

    # Zone 4 [0.560..0.986, 0.215..0.520]: 6 Overlapping Forearm Blade-Fins (Crimson -> Tan -> Glowing Lime!)
    blade_rects = build_grid_rects("blade",   "lime_blade",    6, cols=3, rows=2, u0=0.560, v0=0.215, u1=0.986, v1=0.520, pad=0.005)
    atlas.extend(blade_rects)

    # Zone 5 [0.560..0.986, 0.014..0.195]: 3 Glowing Acid-Lime Eye Slits
    eye_rects   = build_grid_rects("eye",     "lime_eye",      3, cols=3, rows=1, u0=0.560, v0=0.014, u1=0.986, v1=0.195, pad=0.006)
    atlas.extend(eye_rects)

    # =========================================================================
    # 1. WIDE TILTED MUSHROOM-CAP RONIN HAT (KASA) & GILL-BEAK HEAD (Z ~ 0.65..0.99)
    # =========================================================================
    # +X rotation pitches the front brim (-Y) DOWN over the eyes like a samurai kasa!
    # -Y rotation tilts viewer-left (-X) down and viewer-right (+X) up cleanly matching cap_ronin.jpg!
    hat_center = Vector((0.055, -0.028, 0.822))
    hat_rot = (+0.16, -0.26, 0.05)

    def cap_rim_deform(r_i, n_rings, theta, rx, ry, zp):
        ang = theta + math.pi * 0.5
        rim_w = 1.0 if r_i in (4, 5) else (0.5 if r_i in (3, 6) else 0.15)
        notch = 0.048 * math.cos(5.0 * ang + 0.4) - 0.032 * math.sin(7.0 * ang - 0.2)
        z_wave = 0.011 * math.sin(4.0 * ang + 0.5) * rim_w
        return (rx * (1.0 + notch * rim_w), ry * (1.0 + notch * rim_w), zp + z_wave)

    mb.add_lathe(
        "cap_hat", "mushroom_cap", hat_center,
        [
            (+0.162, 0.040, 0.036),  # crisp conical mushroom apex
            (+0.124, 0.148, 0.132),  # upper conical slope
            (+0.072, 0.268, 0.238),  # wide mid kasa slope
            (+0.020, 0.376, 0.332),  # broad outer crimson brim
            (-0.008, 0.382, 0.336),  # chiseled rim lip
            (-0.026, 0.340, 0.300),  # gill underside outer return
            (-0.044, 0.158, 0.142),  # gill underside inner funnel
        ],
        segs=14, rect=r_cap_hat, rot_euler=hat_rot,
        smooth_body=False, smooth_caps=False, deform_fn=cap_rim_deform,
    )

    # Pointed fluted gill-chin head tucked beneath the kasa hat
    head_center = Vector((0.046, -0.058, 0.728))
    head_rot = (+0.08, -0.16, 0.05)
    mb.add_lathe(
        "head_gill", "gill_head", head_center,
        [
            (+0.074, 0.108, 0.098),  # dark upper eye-recess crown embedded solidly into hat underside!
            (+0.024, 0.105, 0.094),  # dark recessed face eye band
            (-0.026, 0.076, 0.070),  # flared gill cheeks
            (-0.082, 0.022, 0.022),  # razor-pointed pale fluted gill chin beak!
        ],
        segs=10, rect=r_head_gill, rot_euler=head_rot,
        smooth_body=False, smooth_caps=False,
    )

    # 3 Glowing Acid-Lime Slit Eyes nestled cleanly across the dark upper face recess
    R_head = Euler(head_rot, "XYZ").to_matrix()
    eye_specs = [
        (-0.048, -0.092, 0.032, (0.036, 0.032, 0.015), +0.32),
        ( 0.000, -0.098, 0.034, (0.038, 0.034, 0.016),  0.00),
        (+0.048, -0.092, 0.032, (0.036, 0.032, 0.015), -0.32),
    ]
    for ei, (lx, ly, lz, esz, lrz) in enumerate(eye_specs):
        epos = head_center + (R_head @ Vector((lx, ly, lz)))
        erot = (head_rot[0] - 0.08, head_rot[1], head_rot[2] + lrz)
        mb.add_box(f"eye_slit_{ei}", "lime_eye", epos, esz, eye_rects[ei], rot_euler=erot, taper_top=0.72)

    # =========================================================================
    # 2. LEAN MUSCULAR CRIMSON FUNGAL TORSO, NECK & PELVIS
    # =========================================================================
    mb.add_tube(
        "torso", "fungal_body",
        [
            (0.032, -0.034, 0.735),  # rooted inside head/gill base
            (0.022, -0.026, 0.660),  # upper chest / collar
            (0.010, -0.016, 0.568),  # tapered ribcage
            (-0.004, +0.012, 0.468), # narrow ronin waist
            (-0.010, +0.032, 0.402), # pelvis socket
        ],
        [0.072, 0.114, 0.092, 0.068, 0.076],
        segs=8, rect=r_torso, squash_n=0.84, squash_b=1.18, smooth=False,
    )

    mb.add_sphere(
        "pelvis", "fungal_body", (-0.010, +0.035, 0.405), 0.092,
        segs=8, rings=5, rect=r_pelvis, scale_xyz=(1.15, 0.92, 0.86), smooth=False,
    )

    # =========================================================================
    # 3. WINDSWEPT TATTERED FUNGAL MANTLE / CAPE (Billowing Up-Left, Viewer's Left!)
    # =========================================================================
    nx_c, nz_c = 6, 4
    cape_grid = []
    cape_norms = []
    jagged_z = [0.44, 0.54, 0.40, 0.58, 0.43, 0.63, 0.49]
    top_pts = [
        Vector((+0.025, +0.035, 0.710)),  # rooted deep into upper center-back!
        Vector((-0.058, +0.048, 0.732)),  # across right shoulder blade
        Vector((-0.150, +0.078, 0.772)),  # sweeping outward past shoulder
        Vector((-0.248, +0.118, 0.828)),  # rising bat-wing ridge
        Vector((-0.342, +0.158, 0.892)),  # high wind-whipped crest
        Vector((-0.422, +0.194, 0.948)),  # soaring ragged corner
        Vector((-0.476, +0.222, 0.978)),  # dramatic upper-left peak tip!
    ]
    bot_pts = [
        Vector((-0.020, +0.095, jagged_z[0])),
        Vector((-0.108, +0.130, jagged_z[1])),
        Vector((-0.200, +0.165, jagged_z[2])),
        Vector((-0.282, +0.195, jagged_z[3])),
        Vector((-0.358, +0.225, jagged_z[4])),
        Vector((-0.412, +0.245, jagged_z[5])),
        Vector((-0.456, +0.258, jagged_z[6])),
    ]
    for iz in range(nz_c + 1):
        tz = iz / nz_c
        row_p, row_n = [], []
        for ix in range(nx_c + 1):
            tx = ix / nx_c
            p = top_pts[ix].lerp(bot_pts[ix], tz)
            billow = 0.042 * math.sin(tz * math.pi) * math.sin(tx * math.pi * 1.15)
            rib_fold = 0.013 * math.cos(ix * math.pi) * math.sin(tz * math.pi * 0.85)
            p = p + Vector((0.0, billow + rib_fold, 0.015 * math.sin(tz * math.pi)))
            row_p.append(p)
            row_n.append(Vector((-0.24, -0.94, 0.22)).normalized())
        cape_grid.append(row_p)
        cape_norms.append(row_n)

    mb.add_thick_sheet("cape_main", "fungal_cape", cape_grid, cape_norms, thickness=0.014, rect=r_cape, smooth_faces=False)

    # =========================================================================
    # 4. WOVEN TAN RONIN MONK SASH, WAIST BELT & HANGING TATTERED LOINCLOTH
    # =========================================================================
    sash_grid, sash_norms = [], []
    sash_centerline = [
        (Vector((-0.102, +0.054, 0.692)), Vector((0.0, 0.90, 0.44))),
        (Vector((-0.110, -0.025, 0.720)), Vector((-0.25, -0.45, 0.86))),
        (Vector((-0.070, -0.100, 0.644)), Vector((-0.22, -0.95, 0.22))),
        (Vector((-0.010, -0.100, 0.562)), Vector((-0.08, -0.98, 0.14))),
        (Vector((+0.038, -0.075, 0.484)), Vector((+0.25, -0.95, 0.10))),
    ]
    sash_hw = 0.045  # broader iconic ronin shoulder sash!
    for iz, (cp, nm) in enumerate(sash_centerline):
        nm_u = nm.normalized()
        if iz == 0:
            tg = (sash_centerline[1][0] - cp).normalized()
        elif iz == len(sash_centerline) - 1:
            tg = (cp - sash_centerline[iz - 1][0]).normalized()
        else:
            tg = (sash_centerline[iz + 1][0] - sash_centerline[iz - 1][0]).normalized()
        side = tg.cross(nm_u).normalized()
        row_p = [cp - side * sash_hw, cp, cp + side * sash_hw]
        row_n = [nm_u, nm_u, nm_u]
        sash_grid.append(row_p)
        sash_norms.append(row_n)

    mb.add_thick_sheet("sash_diag", "woven_cloth", sash_grid, sash_norms, thickness=0.016, rect=r_sash, smooth_faces=False)

    mb.add_torus(
        "waist_belt", "woven_cloth", (-0.004, +0.008, 0.468),
        major_rx=0.090, major_ry=0.080, minor_r=0.025,
        major_segs=10, minor_segs=6, rect=r_belt,
        rot_euler=(0.14, -0.10, 0.0), minor_squash_z=1.32,
    )

    lc_grid, lc_norms = [], []
    lc_jagged = [0.220, 0.172, 0.242, 0.190]
    for iz in range(4):
        tz = iz / 3.0
        row_p, row_n = [], []
        for ix in range(4):
            tx = (ix / 3.0) - 0.5
            width = 0.096 + 0.038 * tz
            x = -0.022 + tx * width - 0.030 * tz
            y = -0.082 - 0.026 * math.sin(tz * math.pi * 0.75) + 0.010 * abs(tx)
            z = 0.468 * (1.0 - tz) + lc_jagged[ix] * tz
            row_p.append(Vector((x, y, z)))
            row_n.append(Vector((-0.10, -0.98, 0.15)).normalized())
        lc_grid.append(row_p)
        lc_norms.append(row_n)

    mb.add_thick_sheet("loincloth", "woven_cloth", lc_grid, lc_norms, thickness=0.014, rect=r_loincloth, smooth_faces=False)

    # =========================================================================
    # 5. RIGHT ARM (PLANTED ON GROUND, Viewer's Left -X) & 3 LIME-EDGED BLADE-FINS
    # =========================================================================
    r_shldr = Vector((-0.118, -0.016, 0.658))
    r_elbow = Vector((-0.208, -0.075, 0.495))
    r_wrist = Vector((-0.348, -0.175, 0.125))
    r_palm  = Vector((-0.368, -0.192, 0.068))

    mb.add_box("shldr_r", "bone_claw", r_shldr + Vector((-0.010, -0.008, 0.014)),
               (0.092, 0.078, 0.070), bone_rects[0], rot_euler=(0.15, -0.45, 0.20), taper_top=0.72)

    mb.add_tube(
        "arm_r_up", "fungal_body",
        [r_shldr + Vector((0.035, 0.010, 0.015)), r_shldr, r_elbow],
        [0.060, 0.056, 0.048], segs=7, rect=limb_rects[0], smooth=False,
    )
    mb.add_tube(
        "arm_r_lo", "fungal_body",
        [r_elbow + Vector((0.018, 0.010, 0.025)), r_elbow.lerp(r_wrist, 0.50), r_wrist],
        [0.054, 0.060, 0.040], segs=7, rect=limb_rects[1], smooth=False,
    )

    # 3 Overlapping Sleek Swept Fungal Blade-Fins flaring cleanly along the planted Right Forearm!
    r_arm_dir = (r_wrist - r_elbow).normalized()
    r_out_dir = Vector((-0.90, -0.26, 0.34)).normalized()
    r_nrm_dir = r_arm_dir.cross(r_out_dir).normalized()
    r_fin_specs = [
        (0.14, 0.148, 0.054, 0.066, 0.028),
        (0.44, 0.164, 0.058, 0.070, 0.030),
        (0.74, 0.154, 0.052, 0.062, 0.026),
    ]
    for fi, (tf, slen, rhw, mhw, thw) in enumerate(r_fin_specs):
        rc = r_elbow.lerp(r_wrist, tf) + Vector((0.016, 0.006, 0.0))
        fin_dir = (r_out_dir * 0.72 + r_arm_dir * 0.69).normalized()
        tc = rc + fin_dir * slen
        mb.add_fin_blade(
            f"blade_r_{fi}", "lime_blade", rc, tc,
            chord_dir=r_arm_dir, normal_dir=r_nrm_dir,
            root_half_w=rhw, mid_half_w=mhw, tip_half_w=thw,
            thick_root=0.018, thick_mid=0.013, thick_tip=0.006,
            rect=blade_rects[fi],
        )

    mb.add_sphere("palm_r", "fungal_body", r_palm, 0.050, segs=6, rings=4, rect=bone_rects[2], scale_xyz=(1.1, 1.0, 0.82), smooth=False)
    r_hand_claws = [
        (r_palm + Vector((-0.022, -0.012, -0.005)), r_palm + Vector((-0.068, -0.032, -0.028)), Vector((-0.460, -0.228, 0.002))),
        (r_palm + Vector(( 0.000, -0.024, -0.005)), r_palm + Vector((-0.012, -0.072, -0.028)), Vector((-0.385, -0.295, 0.002))),
        (r_palm + Vector((+0.022, -0.014, -0.005)), r_palm + Vector((+0.052, -0.048, -0.026)), Vector((-0.285, -0.258, 0.002))),
    ]
    for ci, (p0, p1, p2) in enumerate(r_hand_claws):
        mb.add_claw(f"claw_rh_{ci}", "bone_claw", p0, p1, p2, r0=0.022, r1=0.015, rect=bone_rects[4 + ci])

    # =========================================================================
    # 6. LEFT ARM (POISED STRIKING ARC, Viewer's Right +X) & 3 LIME-EDGED BLADE-FINS
    # =========================================================================
    l_shldr = Vector((+0.128, -0.018, 0.665))
    l_elbow = Vector((+0.288, -0.058, 0.642))
    l_wrist = Vector((+0.402, -0.142, 0.502))
    l_palm  = Vector((+0.418, -0.165, 0.472))

    mb.add_box("shldr_l", "bone_claw", l_shldr + Vector((+0.010, -0.008, 0.012)),
               (0.088, 0.074, 0.066), bone_rects[1], rot_euler=(0.12, +0.35, -0.15), taper_top=0.72)

    mb.add_tube(
        "arm_l_up", "fungal_body",
        [l_shldr + Vector((-0.040, 0.010, 0.005)), l_shldr, l_elbow],
        [0.056, 0.052, 0.044], segs=7, rect=limb_rects[2], smooth=False,
    )
    mb.add_tube(
        "arm_l_lo", "fungal_body",
        [l_elbow + Vector((-0.022, 0.008, 0.006)), l_elbow.lerp(l_wrist, 0.50), l_wrist],
        [0.046, 0.050, 0.036], segs=7, rect=limb_rects[3], smooth=False,
    )

    l_arm_dir = (l_wrist - l_elbow).normalized()
    l_out_dir = Vector((+0.86, -0.14, +0.49)).normalized()
    l_nrm_dir = l_arm_dir.cross(l_out_dir).normalized()
    l_fin_specs = [
        (0.06, 0.142, 0.046, 0.056, 0.024),
        (0.40, 0.152, 0.048, 0.060, 0.026),
        (0.76, 0.142, 0.044, 0.052, 0.022),
    ]
    for fi, (tf, slen, rhw, mhw, thw) in enumerate(l_fin_specs):
        rc = l_elbow.lerp(l_wrist, tf) + Vector((-0.016, 0.004, -0.005))
        fin_dir = (l_out_dir * 0.72 + l_arm_dir * 0.69).normalized()
        tc = rc + fin_dir * slen
        mb.add_fin_blade(
            f"blade_l_{fi}", "lime_blade", rc, tc,
            chord_dir=l_arm_dir, normal_dir=l_nrm_dir,
            root_half_w=rhw, mid_half_w=mhw, tip_half_w=thw,
            thick_root=0.016, thick_mid=0.011, thick_tip=0.006,
            rect=blade_rects[3 + fi],
        )

    mb.add_sphere("palm_l", "fungal_body", l_palm, 0.040, segs=6, rings=4, rect=bone_rects[3], scale_xyz=(1.0, 1.0, 0.85), smooth=False)
    l_hand_claws = [
        (l_palm + Vector((-0.018, -0.010, -0.008)), l_palm + Vector((-0.042, -0.024, -0.042)), l_palm + Vector((-0.038, -0.008, -0.078))),
        (l_palm + Vector((+0.004, -0.018, -0.008)), l_palm + Vector((+0.008, -0.046, -0.050)), l_palm + Vector((-0.006, -0.034, -0.095))),
        (l_palm + Vector((+0.020, -0.008, -0.008)), l_palm + Vector((+0.042, -0.024, -0.046)), l_palm + Vector((+0.028, -0.016, -0.088))),
    ]
    for ci, (p0, p1, p2) in enumerate(l_hand_claws):
        mb.add_claw(f"claw_lh_{ci}", "bone_claw", p0, p1, p2, r0=0.017, r1=0.011, rect=bone_rects[7 + ci])

    # =========================================================================
    # 7. LEFT FRONT CROUCHING LEG (+X, -Y) — High Angular Knee, Shin Spurs & Grounded Foot
    # =========================================================================
    l_hip   = Vector((+0.055, +0.022, 0.405))
    l_knee  = Vector((+0.258, -0.125, 0.442))
    l_ankle = Vector((+0.268, -0.105, 0.082))
    l_foot  = Vector((+0.278, -0.122, 0.045))

    mb.add_tube(
        "leg_l_thigh", "fungal_body",
        [l_hip + Vector((-0.035, 0.010, 0.005)), l_hip.lerp(l_knee, 0.50), l_knee],
        [0.068, 0.064, 0.054], segs=7, rect=limb_rects[4], smooth=False,
    )
    mb.add_tube(
        "leg_l_shin", "fungal_body",
        [l_knee + Vector((-0.010, 0.012, 0.015)), l_knee.lerp(l_ankle, 0.50), l_ankle],
        [0.052, 0.045, 0.038], segs=7, rect=limb_rects[5], smooth=False,
    )

    mb.add_box("knee_l", "bone_claw", l_knee + Vector((+0.018, -0.028, +0.010)),
               (0.092, 0.082, 0.086), bone_rects[10], rot_euler=(0.35, 0.25, -0.42), taper_top=0.72)

    for si, ts in enumerate([0.28, 0.52, 0.74]):
        sb = l_knee.lerp(l_ankle, ts) + Vector((0.010, -0.012, 0.0))
        st = sb + Vector((+0.038, -0.034, -0.018))
        mb.add_fang(f"shin_spur_l_{si}", "bone_claw", sb, st, base_r=0.017, rect=bone_rects[12 + si])

    mb.add_sphere("foot_l", "fungal_body", l_foot, 0.048, segs=6, rings=4, rect=bone_rects[16], scale_xyz=(1.08, 1.18, 0.74), smooth=False)
    l_foot_claws = [
        (l_foot + Vector((-0.018, -0.015, -0.004)), l_foot + Vector((-0.042, -0.062, -0.020)), Vector((+0.215, -0.232, 0.002))),
        (l_foot + Vector((+0.004, -0.022, -0.004)), l_foot + Vector((+0.022, -0.072, -0.020)), Vector((+0.312, -0.248, 0.002))),
        (l_foot + Vector((+0.022, -0.010, -0.004)), l_foot + Vector((+0.068, -0.048, -0.020)), Vector((+0.392, -0.205, 0.002))),
    ]
    for ci, (p0, p1, p2) in enumerate(l_foot_claws):
        mb.add_claw(f"claw_lf_{ci}", "bone_claw", p0, p1, p2, r0=0.022, r1=0.015, rect=bone_rects[18 + ci])

    # =========================================================================
    # 8. RIGHT BACK CROUCHING LEG (-X, +Y) — Deep Crouched Counterbalance Foot
    # =========================================================================
    r_hip   = Vector((-0.065, +0.038, 0.402))
    r_knee  = Vector((-0.248, +0.062, 0.342))
    r_ankle = Vector((-0.188, +0.165, 0.082))
    r_foot  = Vector((-0.195, +0.155, 0.044))

    mb.add_tube(
        "leg_r_thigh", "fungal_body",
        [r_hip + Vector((0.035, -0.005, 0.005)), r_hip.lerp(r_knee, 0.50), r_knee],
        [0.066, 0.060, 0.050], segs=7, rect=limb_rects[6], smooth=False,
    )
    mb.add_tube(
        "leg_r_shin", "fungal_body",
        [r_knee + Vector((0.012, -0.010, 0.014)), r_knee.lerp(r_ankle, 0.50), r_ankle],
        [0.048, 0.042, 0.036], segs=7, rect=limb_rects[7], smooth=False,
    )

    mb.add_box("knee_r", "bone_claw", r_knee + Vector((-0.016, -0.022, +0.008)),
               (0.082, 0.072, 0.076), bone_rects[11], rot_euler=(0.28, -0.30, 0.45), taper_top=0.72)

    mb.add_fang("shin_spur_r_0", "bone_claw",
                r_knee.lerp(r_ankle, 0.48) + Vector((-0.008, -0.010, 0.0)),
                r_knee.lerp(r_ankle, 0.48) + Vector((-0.042, -0.036, -0.012)),
                base_r=0.016, rect=bone_rects[15])

    mb.add_sphere("foot_r", "fungal_body", r_foot, 0.046, segs=6, rings=4, rect=bone_rects[17], scale_xyz=(1.08, 1.15, 0.74), smooth=False)
    r_foot_claws = [
        (r_foot + Vector((-0.022, -0.012, -0.004)), r_foot + Vector((-0.068, -0.042, -0.020)), Vector((-0.302, +0.088, 0.002))),
        (r_foot + Vector((-0.004, -0.020, -0.004)), r_foot + Vector((-0.026, -0.068, -0.020)), Vector((-0.242, +0.035, 0.002))),
        (r_foot + Vector((+0.016, -0.014, -0.004)), r_foot + Vector((+0.032, -0.056, -0.020)), Vector((-0.145, +0.058, 0.002))),
    ]
    for ci, (p0, p1, p2) in enumerate(r_foot_claws):
        mb.add_claw(f"claw_rf_{ci}", "bone_claw", p0, p1, p2, r0=0.020, r1=0.014, rect=bone_rects[21 + ci])

    # =========================================================================
    # Normalize exact bounding box: Z_min == 0.0, X/Y centered, max_extent == 1.0
    # =========================================================================
    xs = [v.x for v in mb.verts]
    ys = [v.y for v in mb.verts]
    zs = [v.z for v in mb.verts]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    min_z, max_z = min(zs), max(zs)
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    max_ext = max(max_x - min_x, max_y - min_y, max_z - min_z)
    scale = 1.0 / max_ext

    norm_verts = [
        ((v.x - cx) * scale, (v.y - cy) * scale, (v.z - min_z) * scale)
        for v in mb.verts
    ]

    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata(norm_verts, [], mb.faces)
    mesh.update()

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly_idx, poly in enumerate(mesh.polygons):
        poly.use_smooth = mb.face_smooth[poly_idx]
        uv3 = mb.face_uvs[poly_idx]
        for k, loop_idx in enumerate(poly.loop_indices):
            uv_layer.data[loop_idx].uv = uv3[k]

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj["model"] = MODEL_ID
    obj["study"] = STUDY_ID
    obj["expected_assemblies"] = EXPECTED_ASSEMBLIES

    return obj, atlas, mb.shells_info


# ---------------------------------------------------------------------------
# Procedural Value Noise & 6px UV Gutter Dilation (Zero Cross-Material Bleed)
# ---------------------------------------------------------------------------
def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    gu = max(2, int(round(freq_u)))
    gv = max(2, int(round(freq_v)))
    grid = rng.random((gv + 1, gu + 1), dtype=np.float32)
    grid[:, -1] = grid[:, 0]
    x = (u * gu) % gu
    y = (v * gv) % gv
    ix = np.floor(x).astype(np.int32)
    iy = np.floor(y).astype(np.int32)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = grid[iy, ix]
    n10 = grid[iy, (ix + 1) % gu]
    n01 = grid[(iy + 1) % gv, ix]
    n11 = grid[(iy + 1) % gv, (ix + 1) % gu]
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def dilate_atlas_maps(mask: np.ndarray, maps: list[np.ndarray], iterations: int = 6):
    cur_mask = mask.copy()
    for _ in range(iterations):
        unfilled = ~cur_mask
        if not np.any(unfilled):
            break
        H, W = cur_mask.shape
        acc_count = np.zeros((H, W), dtype=np.float32)
        accs = [np.zeros_like(m, dtype=np.float32) for m in maps]
        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            w = 1.0 if (dy == 0 or dx == 0) else 0.7071
            sy_src = slice(max(0, -dy), H - max(0, dy))
            sx_src = slice(max(0, -dx), W - max(0, dx))
            sy_dst = slice(max(0, dy), H - max(0, -dy))
            sx_dst = slice(max(0, dx), W - max(0, -dx))
            nbr = cur_mask[sy_src, sx_src] & unfilled[sy_dst, sx_dst]
            if not np.any(nbr):
                continue
            wf = nbr.astype(np.float32) * w
            acc_count[sy_dst, sx_dst] += wf
            for k, m in enumerate(maps):
                if m.ndim == 3:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf[:, :, None]
                else:
                    accs[k][sy_dst, sx_dst] += m[sy_src, sx_src] * wf
        newly = unfilled & (acc_count > 0.0)
        if not np.any(newly):
            break
        inv = 1.0 / np.maximum(acc_count[newly], 1e-6)
        for k, m in enumerate(maps):
            if m.ndim == 3:
                m[newly] = accs[k][newly] * inv[:, None]
            else:
                m[newly] = accs[k][newly] * inv
        cur_mask |= newly


def height_to_normal(h_map: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gy, gx = np.gradient(h_map.astype(np.float32))
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(h_map, dtype=np.float32)
    inv_l = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_l, ny * inv_l, nz * inv_l], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Bespoke 4 x 1024x1024 PBR Painting (Exact cap_ronin.jpg Mood & Value Contrast!)
# ---------------------------------------------------------------------------
def paint_pbr_textures(atlas: list[AtlasRect]) -> tuple[Path, Path, Path, Path]:
    S = TEX_SIZE
    albedo   = np.full((S, S, 3), [0.22, 0.05, 0.055], dtype=np.float32)
    orm      = np.full((S, S, 3), [0.90, 0.78, 0.02], dtype=np.float32)  # R=AO, G=Rough, B=Metal
    height   = np.full((S, S), 0.5, dtype=np.float32)
    emissive = np.zeros((S, S, 3), dtype=np.float32)
    painted  = np.zeros((S, S), dtype=bool)

    # Moodier dried-burgundy / mushroom-bark / earthy burlap palette matching cap_ronin.jpg Color & Luma!
    C_CRIMSON_DARK = np.array([0.135, 0.028, 0.032], dtype=np.float32)
    C_CRIMSON_MID  = np.array([0.305, 0.068, 0.068], dtype=np.float32)
    C_CRIMSON_HI   = np.array([0.420, 0.115, 0.100], dtype=np.float32)
    C_BONE_TAN     = np.array([0.480, 0.365, 0.265], dtype=np.float32)
    C_BONE_PALE    = np.array([0.620, 0.500, 0.375], dtype=np.float32)
    C_WOVEN_DARK   = np.array([0.285, 0.210, 0.145], dtype=np.float32)
    C_WOVEN_TAN    = np.array([0.455, 0.355, 0.245], dtype=np.float32)
    C_PARCHMENT    = np.array([0.530, 0.420, 0.305], dtype=np.float32)
    C_GILL_DARK    = np.array([0.045, 0.020, 0.018], dtype=np.float32)
    C_LIME_NEON    = np.array([0.660, 0.940, 0.070], dtype=np.float32)
    C_LIME_GLOW    = np.array([0.780, 1.000, 0.120], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0 = max(0, int(math.floor(rect.u0 * S)))
        x1 = min(S, int(math.ceil(rect.u1 * S)))
        y0 = max(0, int(math.floor((1.0 - rect.v1) * S)))
        y1 = min(S, int(math.ceil((1.0 - rect.v0) * S)))
        w = max(1, x1 - x0)
        h = max(1, y1 - y0)

        uu = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h, dtype=np.float32)[:, None]  # v=1 top, v=0 bottom
        U = np.broadcast_to(uu, (h, w))
        V = np.broadcast_to(vv, (h, w))

        n_coarse = value_noise_2d(U, V, 7, 7, 710 + idx * 13)
        n_fine   = value_noise_2d(U, V, 26, 26, 910 + idx * 17)
        n_fiber  = value_noise_2d(U, V, 34, 8, 1110 + idx * 19)

        role = rect.role
        alb = np.zeros((h, w, 3), dtype=np.float32)
        ao  = np.full((h, w), 0.90, dtype=np.float32)
        rgh = np.full((h, w), 0.78, dtype=np.float32)
        met = np.full((h, w), 0.02, dtype=np.float32)
        hgt = np.full((h, w), 0.50, dtype=np.float32)
        emi = np.zeros((h, w, 3), dtype=np.float32)

        if role == "mushroom_cap":
            # Lathe v=1.0 is top apex; v > 0.34 is dark weathered burgundy kasa dome with fine radial pale bark streaks;
            # v <= 0.34 is earthy tan radiating gill underside!
            is_top = np.clip((V - 0.32) / 0.06, 0.0, 1.0)
            radial_fiber = value_noise_2d(U, V, 44, 5, 301) * 0.65 + n_fine * 0.35
            pale_streak = np.clip((radial_fiber - 0.67) / 0.22, 0.0, 1.0) * (0.25 + 0.55 * np.clip((1.0 - V) * 1.3, 0.0, 1.0))
            rim_wear = np.clip((0.06 - np.abs(V - 0.42)) / 0.06, 0.0, 1.0) * 0.55 * (n_fine > 0.35)
            base_top = C_CRIMSON_DARK * (1.0 - n_coarse * 0.55)[:, :, None] + C_CRIMSON_MID * (n_coarse * 0.55 + 0.35)[:, :, None]
            base_top = base_top * (0.84 + 0.24 * V)[:, :, None] + C_CRIMSON_HI * (0.14 * n_fine)[:, :, None]
            p_w = np.clip(pale_streak * 0.65 + rim_wear, 0.0, 0.72)[:, :, None]
            top_col = base_top * (1.0 - p_w) + C_BONE_TAN * p_w

            gill_rib = 0.5 + 0.5 * np.sin(U * 2.0 * math.pi * 30.0)
            gill_col = C_WOVEN_DARK * (1.0 - gill_rib * 0.68)[:, :, None] + C_BONE_PALE * (gill_rib * 0.68)[:, :, None]
            inner_sh = np.clip(V / 0.24, 0.22, 1.0)
            gill_col *= inner_sh[:, :, None]

            alb = top_col * is_top[:, :, None] + gill_col * (1.0 - is_top)[:, :, None]
            rgh = 0.72 * is_top + 0.88 * (1.0 - is_top) + 0.08 * n_fine
            ao  = (0.82 + 0.14 * V) * is_top + (0.42 + 0.44 * inner_sh) * (1.0 - is_top)
            hgt = (0.50 + 0.18 * radial_fiber) * is_top + (0.40 + 0.28 * gill_rib) * (1.0 - is_top)

        elif role == "gill_head":
            is_chin = np.clip((0.56 - V) / 0.12, 0.0, 1.0)
            flutes = 0.5 + 0.5 * np.sin(U * 2.0 * math.pi * 16.0)
            chin_col = C_WOVEN_DARK * (1.0 - flutes * 0.72)[:, :, None] + C_BONE_PALE * (flutes * 0.72)[:, :, None]
            recess_col = C_GILL_DARK * (0.75 + 0.35 * n_fine)[:, :, None]
            alb = recess_col * (1.0 - is_chin)[:, :, None] + chin_col * is_chin[:, :, None]
            rgh = 0.90 - 0.10 * is_chin
            ao  = 0.35 * (1.0 - is_chin) + (0.72 + 0.20 * flutes) * is_chin
            hgt = 0.35 * (1.0 - is_chin) + (0.44 + 0.30 * flutes) * is_chin

        elif role == "fungal_cape":
            # Weathered earthy parchment cape with dramatic dark crimson-burgundy torn top & jagged hem stains!
            vein = np.abs(np.sin((U * 14.0 + 0.45 * n_coarse) * math.pi))
            vein_dark = np.clip((0.24 - vein) / 0.24, 0.0, 1.0) * 0.72
            edge_stain = np.clip((V - 0.68) / 0.28, 0.0, 1.0) * 0.85 + np.clip((0.36 - V) / 0.30, 0.0, 1.0) * 0.78
            edge_stain = np.clip(edge_stain * (0.55 + 0.85 * n_coarse), 0.0, 0.94)
            base_c = C_PARCHMENT * (0.82 + 0.28 * n_fine)[:, :, None]
            alb = base_c * (1.0 - edge_stain)[:, :, None] + C_CRIMSON_MID * edge_stain[:, :, None]
            alb = alb * (1.0 - vein_dark * 0.55)[:, :, None] + C_CRIMSON_DARK * (vein_dark * 0.55)[:, :, None]
            rgh = 0.84 + 0.10 * n_fine
            ao  = 0.80 + 0.14 * n_coarse - 0.16 * vein_dark
            hgt = 0.50 + 0.18 * n_fiber - 0.20 * vein_dark

        elif role == "woven_cloth":
            # Earthy weathered dark-burlap monk weave + tattered crimson spore stains on loincloth hem!
            warp = 0.5 + 0.5 * np.sin(U * 2.0 * math.pi * 28.0)
            weft = 0.5 + 0.5 * np.sin(V * 2.0 * math.pi * 28.0)
            weave = 0.5 * warp + 0.5 * weft
            alb = C_WOVEN_DARK * (1.0 - weave * 0.55)[:, :, None] + C_WOVEN_TAN * (weave * 0.55 + 0.25)[:, :, None]
            alb = alb * (0.82 + 0.28 * n_coarse)[:, :, None]
            if rect.name == "loincloth":
                hem_stain = np.clip((0.36 - V) / 0.30, 0.0, 1.0) * (0.50 + 0.70 * n_coarse)
                alb = alb * (1.0 - hem_stain * 0.80)[:, :, None] + C_CRIMSON_DARK * (hem_stain * 0.80)[:, :, None]
            rgh = 0.88 + 0.08 * (1.0 - weave)
            ao  = 0.76 + 0.18 * weave
            hgt = 0.44 + 0.24 * weave + 0.08 * n_fine

        elif role == "fungal_body":
            # Deep dried-burgundy fibrous musculature with crisp weathered mushroom-tan bone striations!
            striation = value_noise_2d(U, V, 20, 6, 520 + idx * 11) * 0.65 + n_fine * 0.35
            bone_streak = np.clip((striation - 0.60) / 0.22, 0.0, 1.0) * 0.72
            joint_hi = np.clip((0.18 - U) / 0.18, 0.0, 1.0) + np.clip((U - 0.82) / 0.18, 0.0, 1.0)
            bone_w = np.clip(bone_streak + 0.28 * joint_hi * n_coarse, 0.0, 0.80)
            base_f = C_CRIMSON_DARK * (1.0 - n_coarse * 0.60)[:, :, None] + C_CRIMSON_MID * (n_coarse * 0.60 + 0.30)[:, :, None]
            alb = base_f * (1.0 - bone_w)[:, :, None] + C_BONE_TAN * bone_w[:, :, None]
            rgh = 0.74 + 0.12 * bone_w + 0.08 * n_fine
            ao  = 0.74 + 0.20 * striation
            hgt = 0.44 + 0.26 * striation

        elif role == "bone_claw":
            # Weathered earthy tan-bone claws, knees & shoulders rooted in dark burgundy flesh!
            root_crim = np.clip((0.40 - V) / 0.34, 0.0, 1.0) * 0.78
            bone_base = C_BONE_TAN * (1.0 - V * 0.55)[:, :, None] + C_BONE_PALE * (V * 0.55)[:, :, None]
            bone_base = bone_base * (0.84 + 0.22 * n_fine)[:, :, None]
            alb = bone_base * (1.0 - root_crim)[:, :, None] + C_CRIMSON_MID * root_crim[:, :, None]
            rgh = 0.66 + 0.16 * (1.0 - V) + 0.08 * n_fine
            ao  = 0.78 + 0.18 * V
            hgt = 0.48 + 0.20 * n_fiber

        elif role == "lime_blade":
            # Deep burgundy root -> weathered tan ridge -> razor-sharp GLOWING ACID-LIME bevel edge!
            t_tan  = np.clip((V - 0.46) / 0.24, 0.0, 1.0)
            t_lime = np.clip((V - 0.76) / 0.12, 0.0, 1.0)
            fiber = value_noise_2d(U, V, 22, 6, 801 + idx)
            crim_c = C_CRIMSON_DARK * (0.65 + 0.45 * fiber)[:, :, None] + C_CRIMSON_MID * 0.40
            tan_c  = C_BONE_TAN * (0.82 + 0.24 * fiber)[:, :, None]
            mid_c  = crim_c * (1.0 - t_tan)[:, :, None] + tan_c * t_tan[:, :, None]
            alb    = mid_c * (1.0 - t_lime)[:, :, None] + C_LIME_NEON * t_lime[:, :, None]
            emi    = C_LIME_GLOW * (t_lime ** 1.35)[:, :, None] * 0.88
            rgh    = 0.70 * (1.0 - t_lime) + 0.26 * t_lime
            ao     = 0.78 + 0.20 * t_lime
            hgt    = 0.46 + 0.22 * fiber + 0.14 * t_lime

        elif role == "lime_eye":
            # Intense glowing chartreuse-yellow-green slit eyes!
            cx_e = np.abs(U - 0.5) * 2.0
            cy_e = np.abs(V - 0.5) * 2.0
            core = np.clip(1.0 - 0.35 * (cx_e * cx_e + cy_e * cy_e), 0.55, 1.0)
            alb  = C_LIME_GLOW * core[:, :, None]
            emi  = C_LIME_GLOW * (core * 1.0)[:, :, None]
            rgh  = np.full((h, w), 0.18, dtype=np.float32)
            ao   = np.ones((h, w), dtype=np.float32)
            hgt  = np.full((h, w), 0.65, dtype=np.float32)

        albedo[y0:y1, x0:x1] = np.clip(alb, 0.0, 1.0)
        orm[y0:y1, x0:x1, 0] = np.clip(ao, 0.0, 1.0)
        orm[y0:y1, x0:x1, 1] = np.clip(rgh, 0.04, 1.0)
        orm[y0:y1, x0:x1, 2] = np.clip(met, 0.0, 1.0)
        height[y0:y1, x0:x1] = np.clip(hgt, 0.0, 1.0)
        emissive[y0:y1, x0:x1] = np.clip(emi, 0.0, 1.0)
        painted[y0:y1, x0:x1] = True

    # 6px UV gutter dilation — zero cross-material bleed (inter-zone gaps >= 18px!)
    dilate_atlas_maps(painted, [albedo, orm, height, emissive], iterations=UV_DILATION_PX)
    normal = height_to_normal(height, strength=2.2)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    p_alb = TEX_DIR / f"{MODEL_ID}_albedo.png"
    p_orm = TEX_DIR / f"{MODEL_ID}_orm.png"
    p_nrm = TEX_DIR / f"{MODEL_ID}_normal.png"
    p_emi = TEX_DIR / f"{MODEL_ID}_emissive.png"

    Image.fromarray((np.clip(albedo, 0, 1) * 255).astype(np.uint8), "RGB").save(p_alb)
    Image.fromarray((np.clip(orm, 0, 1) * 255).astype(np.uint8), "RGB").save(p_orm)
    Image.fromarray((np.clip(normal, 0, 1) * 255).astype(np.uint8), "RGB").save(p_nrm)
    Image.fromarray((np.clip(emissive, 0, 1) * 255).astype(np.uint8), "RGB").save(p_emi)
    return p_alb, p_orm, p_nrm, p_emi


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material + glTF ORM Occlusion Node Group
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE"
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (620, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 0)
    bsdf.inputs["Emission Strength"].default_value = 1.65
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    def add_img(path: Path, colorspace: str, loc):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.location = loc
        img = bpy.data.images.load(str(path), check_existing=True)
        img.colorspace_settings.name = colorspace
        img.pack()
        n.image = img
        return n

    n_alb = add_img(albedo_path, "sRGB", (-420, 260))
    n_orm = add_img(orm_path, "Non-Color", (-420, 0))
    n_nrm = add_img(normal_path, "Non-Color", (-420, -260))
    n_emi = add_img(emissive_path, "sRGB", (-420, -520))

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.location = (-120, 0)
    nt.links.new(n_orm.outputs["Color"], sep.inputs["Color"])

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-80, -260)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(n_nrm.outputs["Color"], nrm_map.inputs["Color"])

    # Standard glTF Material Output node group so glTF exporter packs R=AO cleanly
    gltf_grp_name = "glTF Material Output"
    gltf_grp = bpy.data.node_groups.get(gltf_grp_name)
    if gltf_grp is None:
        gltf_grp = bpy.data.node_groups.new(gltf_grp_name, "ShaderNodeTree")
        gltf_grp.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    grp_node = nt.nodes.new("ShaderNodeGroup")
    grp_node.node_tree = gltf_grp
    grp_node.location = (220, -240)
    nt.links.new(sep.outputs["Red"], grp_node.inputs["Occlusion"])

    nt.links.new(n_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(n_emi.outputs["Color"], bsdf.inputs["Emission Color"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Cycles CPU · Khronos PBR Neutral · #808080 Studio)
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

    world = bpy.data.worlds.new("CapRonin_Studio")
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
    bg_env.inputs["Color"].default_value = (0.48, 0.46, 0.44, 1.0)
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 175.0, 1.4, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.40), t, 110.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 145.0, 1.6, (1.0, 0.95, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t, 100.0, 1.6, (0.96, 1.0, 0.94))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="cap_ronin_proof_"))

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

    # Matched Portrait 3/4 (matching cap_ronin.jpg slight right-of-front angle!)
    im_3q = render_view("portrait_3q", (0.36, -1.86, 0.64), (0.0, 0.0, 0.49), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.54), (0.0, 0.0, 0.49), lens=50.0)
    # Turned Back / Side 3/4 (shows full 3D depth of mushroom kasa, billowing cape, blade-fins & crouched legs!)
    im_back_3q = render_view("side_back", (-1.18, 1.56, 0.72), (0.0, 0.0, 0.49), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original attic.glb (2,910t / 3,018 raw) | RIGHT = New Low-Poly cap_ronin
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "cap_ronin":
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
    HERO_SCALE = 0.399  # Exact attic.glb max shelf scale!
    X_SEP = 0.34
    for o in orig_objs:
        o.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.24), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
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
        for txt, cx_px in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_px - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 18, 20), outline=(168, 124, 114))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_TRIS_RAW:,}t raw)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (cap_ronin.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Back/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad, title_h, lbl_h, badge_w = 10, 68, 28, 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (24, 18, 20))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, W_out, title_h], fill=(38, 24, 28))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(156, 102, 92), width=2)
    f_title = load_font(20, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / float(ORIG_TRIS_RAW)) * 100.0, 1)
    draw.text((16, 10), f"Capblade (cap_ronin, Gallery #35, Thimble) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 246, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(206, 188, 180), font=f_sub)

    row_meta = [("COLOR", (118, 34, 38), 1), ("GRAYSCALE (Rec.709)", (58, 60, 66), 2)]
    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 240, 236, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 30, 34))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(244, 236, 232), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(110, 78, 76), width=1)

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

    print("[1/6] Building clean low-poly Capblade (cap_ronin) mesh...")
    obj, atlas, shells_info = build_cap_ronin_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 cap_ronin.glb...")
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

    print("[4/6] Running all 3 zero-defect validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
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

    cv_proc = subprocess.run(["node", str(CHECK_VENDOR), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-vendor-mesh.mjs exit = {cv_proc.returncode} | {cv_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Capblade",
        "gallery_source": 35,
        "shelf_zone": "Thimble / scenery/attic.glb",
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
        "check_vendor_mesh_mjs": {
            "exit_code": cv_proc.returncode,
            "stdout": cv_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_TRIS_RAW,
            "original_packed_triangles": ORIG_TRIS_PACKED,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_vs_raw_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS_RAW)) * 100.0, 2),
            "triangle_reduction_vs_packed_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_TRIS_PACKED)) * 100.0, 2),
            "original_dims_blender_xyz": [0.976, 0.7094, 1.0],
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0 or cv_proc.returncode != 0:
        print("WARNING: One or more validators failed — inspect output & preflight.json!")
        sys.exit(1)

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
