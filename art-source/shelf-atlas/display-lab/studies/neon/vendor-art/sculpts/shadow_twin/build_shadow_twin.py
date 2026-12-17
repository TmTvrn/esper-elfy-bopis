#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Antecedent (shadow_twin, Gallery #71, Marionettes)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for shadow_twin:
  - Target budget: ~2,400-3,800 tris (vs 5,557 attic.glb packed tris = ~48% reduction!)
  - 1 OPAQUE PBR material (M_ShadowTwin), 4 x 1024x1024 PNGs with clean 6px UV gutter dilation
    and >=16px inter-material spacing (zero cross-material seam bleed!)
  - Exact engine root node name: "shadow_twin"
  - Extras: {"model": "shadow_twin", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures shadow_twin.jpg iconic silhouette & attic.glb footprint (~0.29 x 0.31 x 1.00):
      1. Foreground Figure (-Y front, slightly -X, Z=0.00..0.82):
         - Pale ash-stone sculpted alien-marionette head with smooth swept teardrop/flame cranium
           crest curving right (+X), serene almond amber-hazel eyes, and subtle upturned smile
         - Casual brushed charcoal-grey velour tunic jacket (center placket, diagonal hip pockets)
           and tapered trousers, standing relaxed with both hands tucked into pockets and a crisp
           white cuff wristband on viewer's right wrist (+X)
         - Split-toe Tabi leather boots with crisp white sole trim grounded cleanly on Z=0
      2. Towering Shadow Twin (+Y behind, slightly +X, Z=0.00..1.00):
         - Ultra-matte pitch-black obsidian silhouette towering a full head taller behind
         - Matching swept flame-teardrop head silhouette with 2 razor-crisp glowing pure-white
           pinpoint eyes (via emissive map!) staring straight forward (-Y)
         - Long slender shadowy arms reaching forward to rest both dark hands & fingers cleanly
           on top of the foreground figure's shoulders (bridging both figures into 1 connected
           grounded contact assembly on Z=0!)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shadow_twin"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/shadow_twin.jpg"
ATTIC_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/attic.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "shadow_twin"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ShadowTwin"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
UV_DILATION_PX = 6
ORIG_TRIS = 5557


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
# Watertight Manifold Mesh Primitive Builders (0 Opposing Normals, 0 UV Overlaps)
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
                  segs: int, rect: AtlasRect, rot_euler=(0.0, 0.0, 0.0), smooth_caps: bool = True):
        """Smooth watertight surface of revolution around local Z with smooth dome end-caps."""
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.012, 0.30 * min(rx_t, ry_t))
        h_cap_b = min(0.012, 0.30 * min(rx_b, ry_b))

        full_prof = [
            (z_top + h_cap_t * 0.65, rx_t * 0.62, ry_t * 0.62),
            *profile_zr,
            (z_bot - h_cap_b * 0.65, rx_b * 0.62, ry_b * 0.62),
        ]
        verts = [xform(0.0, 0.0, z_top + h_cap_t), xform(0.0, 0.0, z_bot - h_cap_b)]

        ring_ids = []
        for (zp, rx, ry) in full_prof:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(rx * math.cos(theta), ry * math.sin(theta), zp))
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

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect,
                  rot_euler=(0.0, 0.0, 0.0), scale_xyz=(1.0, 1.0, 1.0)):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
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
                 segs: int, rect: AtlasRect, closed_loop: bool = False,
                 squash_n: float = 1.0, squash_b: float = 1.0, ref_vec=None):
        """Smooth parallel-transport tube with rounded dome end-caps."""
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
        if ref_vec is not None:
            ref = Vector(ref_vec).normalized()
        else:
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
# Build Antecedent (shadow_twin) Sculpted Geometry & 6px-Gutter UV Atlas
# ---------------------------------------------------------------------------
def build_shadow_twin_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === UV ATLAS LAYOUT (1024x1024, >=16px inter-material gutters for 6px dilation safety!) ===
    # Zone 1 [0.014..0.436, 0.545..0.986]: Foreground Hero Face, Neck & Crisp White Wristband
    r_fg_head     = reg(AtlasRect("fg_head",       "fg_face",    0.014, 0.662, 0.436, 0.986))
    r_fg_neck     = reg(AtlasRect("fg_neck",       "fg_skin",    0.014, 0.545, 0.220, 0.646))
    r_fg_wrist    = reg(AtlasRect("fg_wrist_band", "white_cuff", 0.236, 0.545, 0.436, 0.646))

    # Zone 2 [0.458..0.986, 0.545..0.986]: Charcoal Velour Tunic, Sleeves/Trousers & Tabi Boots
    r_fg_tunic    = reg(AtlasRect("fg_tunic",      "velour_tunic", 0.458, 0.750, 0.742, 0.986))
    fg_limb_rects = build_grid_rects("fg_limb",    "velour_cloth", 4, cols=2, rows=2, u0=0.754, v0=0.750, u1=0.986, v1=0.986, pad=0.004)
    fg_boot_rects = build_grid_rects("fg_boot",    "tabi_boot",    6, cols=3, rows=2, u0=0.458, v0=0.545, u1=0.986, v1=0.734, pad=0.004)
    atlas.extend(fg_limb_rects)
    atlas.extend(fg_boot_rects)

    # Zone 3 [0.014..0.738, 0.014..0.522]: Towering Pitch-Black Ultra-Matte Shadow Twin
    r_sh_head     = reg(AtlasRect("sh_head", "shadow_black", 0.014, 0.276, 0.242, 0.522))
    sh_rects_a    = build_grid_rects("sh_a", "shadow_black", 4,  cols=2, rows=2, u0=0.014, v0=0.014, u1=0.242, v1=0.264, pad=0.004)
    sh_rects_b    = build_grid_rects("sh_b", "shadow_black", 20, cols=5, rows=4, u0=0.252, v0=0.014, u1=0.738, v1=0.522, pad=0.004)
    sh_rects      = sh_rects_a + sh_rects_b  # 24 slots total
    atlas.extend(sh_rects)

    # Zone 4 [0.758..0.986, 0.014..0.522]: Shadow Twin Glowing Pure-White Pinpoint Eyes
    sh_eye_rects  = build_grid_rects("sh_eye", "shadow_eye", 2, cols=1, rows=2, u0=0.758, v0=0.100, u1=0.986, v1=0.490, pad=0.006)
    atlas.extend(sh_eye_rects)

    # =========================================================================
    # Shared Sculptural Flame-Teardrop Head Deformer (matches shadow_twin.jpg!)
    # =========================================================================
    def make_flame_head_deform(crest_h: float = 0.026, crest_x: float = 0.056, chin_taper: float = 0.34):
        def deform(q: Vector, p_unit: Vector) -> Vector:
            # Smooth lower jaw taper into slender serene marionette chin
            if p_unit.z < 0.0:
                t = -p_unit.z
                q.x *= (1.0 - chin_taper * (t ** 1.25))
                q.y *= (1.0 - 0.18 * (t ** 1.25))
                q.z -= 0.010 * (t ** 1.5)
            # Swept crescent-flame cranium crest curving smoothly to viewer's right (+X)!
            if p_unit.z > 0.18:
                t = (p_unit.z - 0.18) / 0.82
                pinch = 1.0 - 0.76 * (t ** 1.45)
                q.x = q.x * pinch + crest_x * (t ** 2.05)
                q.y = q.y * (0.38 + 0.62 * pinch) + 0.012 * (t ** 1.8)
                q.z += crest_h * (t ** 1.40) - 0.010 * (t ** 3.0)
            return q
        return deform

    # =========================================================================
    # 1. FOREGROUND FIGURE (-Y front, slightly -X, Z = 0.00 .. 0.82)
    # =========================================================================
    fg_x = -0.022
    fg_y = -0.056

    # Sculpted Ash-Stone Flame-Crest Head (tilted gently left, looking serenely forward!)
    fg_head_ctr = Vector((fg_x - 0.008, fg_y - 0.004, 0.742))
    mb.add_sphere(
        "fg_head", "fg_face", fg_head_ctr, 0.056,
        segs=16, rings=10, rect=r_fg_head,
        scale_xyz=(0.94, 1.00, 1.08), rot_euler=(0.04, -0.09, -0.06),
        deform_fn=make_flame_head_deform(crest_h=0.022, crest_x=0.052, chin_taper=0.36),
    )

    # Long slender ash-stone neck connecting head cleanly into tunic collar
    mb.add_lathe(
        "fg_neck", "fg_skin", (fg_x - 0.002, fg_y + 0.002, 0.658),
        [
            (+0.048, 0.017, 0.018),
            (+0.010, 0.016, 0.017),
            (-0.036, 0.026, 0.024),
        ],
        segs=8, rect=r_fg_neck, rot_euler=(0.04, -0.06, 0.0),
    )

    # Brushed Charcoal-Grey Velour Tunic Jacket (relaxed drape over hips, Z=0.35..0.645)
    mb.add_lathe(
        "fg_tunic", "velour_tunic", (fg_x, fg_y, 0.495),
        [
            (+0.146, 0.062, 0.048),  # shoulder line where shadow hands rest!
            (+0.105, 0.072, 0.056),  # upper chest
            (+0.032, 0.068, 0.054),  # relaxed waist
            (-0.048, 0.078, 0.060),  # hip pocket flare!
            (-0.138, 0.082, 0.062),  # soft jacket hem
        ],
        segs=12, rect=r_fg_tunic, rot_euler=(0.02, -0.02, 0.0),
    )

    # Relaxed Arms with Hands Tucked Casually into Front Hip Pockets!
    mb.add_tube(
        "fg_arm_left", "velour_cloth",
        [
            (fg_x - 0.060, fg_y + 0.002, 0.620),
            (fg_x - 0.092, fg_y + 0.004, 0.530),
            (fg_x - 0.098, fg_y - 0.008, 0.478),  # bent elbow
            (fg_x - 0.062, fg_y - 0.038, 0.422),  # wrist tucking into left front pocket!
        ],
        [0.024, 0.023, 0.021, 0.017],
        segs=7, rect=fg_limb_rects[0],
    )
    mb.add_tube(
        "fg_arm_right", "velour_cloth",
        [
            (fg_x + 0.060, fg_y + 0.002, 0.620),
            (fg_x + 0.094, fg_y + 0.004, 0.528),
            (fg_x + 0.100, fg_y - 0.008, 0.474),  # bent elbow
            (fg_x + 0.056, fg_y - 0.042, 0.418),  # wrist tucking into right front pocket!
        ],
        [0.024, 0.023, 0.021, 0.017],
        segs=7, rect=fg_limb_rects[1],
    )

    # Crisp White Cuff Wristband on viewer's right wrist (+X) matching shadow_twin.jpg!
    mb.add_torus(
        "fg_wrist_band", "white_cuff", (fg_x + 0.068, fg_y - 0.034, 0.432),
        major_r=0.0185, minor_r=0.0052, segs_u=8, segs_v=4,
        rect=r_fg_wrist, rot_euler=(0.55, 0.65, 0.15),
    )

    # Tapered Velour Trousers (relaxed slightly pigeon-toed stance, Z=0.06..0.38)
    mb.add_tube(
        "fg_leg_left", "velour_cloth",
        [
            (fg_x - 0.034, fg_y + 0.000, 0.375),
            (fg_x - 0.030, fg_y - 0.006, 0.245),
            (fg_x - 0.024, fg_y + 0.002, 0.135),
            (fg_x - 0.024, fg_y + 0.002, 0.066),
        ],
        [0.040, 0.034, 0.027, 0.023],
        segs=8, rect=fg_limb_rects[2],
    )
    mb.add_tube(
        "fg_leg_right", "velour_cloth",
        [
            (fg_x + 0.034, fg_y + 0.000, 0.375),
            (fg_x + 0.030, fg_y - 0.010, 0.245),
            (fg_x + 0.026, fg_y - 0.006, 0.135),
            (fg_x + 0.028, fg_y - 0.008, 0.066),
        ],
        [0.040, 0.034, 0.027, 0.023],
        segs=8, rect=fg_limb_rects[3],
    )

    # Split-Toe Tabi Leather Boots w/ Crisp White Sole Trim (grounded cleanly on Z=0!)
    def add_tabi_boot(prefix: str, ankle_xy, yaw_rad: float, role: str, rects_3: list[AtlasRect]):
        ax, ay = ankle_xy
        cs, sn = math.cos(yaw_rad), math.sin(yaw_rad)
        fwd = Vector((sn, -cs, 0.0))
        right = Vector((cs, sn, 0.0))

        # Heel & ankle arch base grounded on Z = 0.00..0.068
        heel_c = Vector((ax, ay, 0.036)) + fwd * 0.014
        mb.add_lathe(
            f"{prefix}_arch", role, heel_c,
            [
                (+0.030, 0.024, 0.028),
                (-0.004, 0.030, 0.044),
                (-0.024, 0.029, 0.042),
            ],
            segs=7, rect=rects_3[0], rot_euler=(0.0, 0.0, yaw_rad),
        )
        # Iconic Split-Toe Tabi twin rounded toe lobes (inner big toe + outer toe lobe)!
        for ti, (lat_off, toe_len, toe_r) in enumerate([(-0.013, 0.072, 0.0155), (+0.013, 0.068, 0.0160)]):
            p0 = Vector((ax, ay, 0.024)) + fwd * 0.028 + right * (lat_off * 0.7)
            p1 = Vector((ax, ay, 0.020)) + fwd * toe_len + right * lat_off
            mb.add_tube(f"{prefix}_toe_{ti}", role, [p0, p1], [toe_r, toe_r * 0.90], segs=6, rect=rects_3[1 + ti], squash_b=0.78)

    add_tabi_boot("fg_boot_l", (fg_x - 0.026, fg_y + 0.002), -0.34, "tabi_boot", fg_boot_rects[0:3])
    add_tabi_boot("fg_boot_r", (fg_x + 0.028, fg_y - 0.008), +0.18, "tabi_boot", fg_boot_rects[3:6])

    # =========================================================================
    # 2. TOWERING PITCH-BLACK SHADOW TWIN (+Y behind, slightly +X, Z = 0.00 .. 1.00)
    # =========================================================================
    si = 0
    sh_x = +0.028
    sh_y = +0.068

    # Matching Taller Swept Crescent-Flame Shadow Head (Z = 0.84 .. 1.00)!
    sh_head_ctr = Vector((sh_x - 0.002, sh_y - 0.004, 0.918))
    mb.add_sphere(
        "sh_head", "shadow_black", sh_head_ctr, 0.056,
        segs=12, rings=8, rect=r_sh_head,
        scale_xyz=(0.94, 0.94, 1.08), rot_euler=(0.02, -0.05, 0.0),
        deform_fn=make_flame_head_deform(crest_h=0.026, crest_x=0.060, chin_taper=0.38),
    )

    # TWO RAZOR-CRISP GLOWING PURE-WHITE PINPOINT EYES staring straight forward (-Y)!
    # Embedded cleanly in the pitch-black shadow head face!
    mb.add_sphere("sh_eye_l", "shadow_eye", (sh_head_ctr.x - 0.017, sh_head_ctr.y - 0.049, sh_head_ctr.z - 0.002), 0.0058, segs=6, rings=4, rect=sh_eye_rects[0])
    mb.add_sphere("sh_eye_r", "shadow_eye", (sh_head_ctr.x + 0.013, sh_head_ctr.y - 0.049, sh_head_ctr.z - 0.005), 0.0058, segs=6, rings=4, rect=sh_eye_rects[1])

    # Tall slender pitch-black shadow neck
    mb.add_lathe(
        "sh_neck", "shadow_black", (sh_x, sh_y, 0.822),
        [
            (+0.044, 0.018, 0.018),
            (+0.000, 0.018, 0.018),
            (-0.046, 0.028, 0.024),
        ],
        segs=7, rect=sh_rects[si],
    ); si += 1

    # Tall slender shadow torso standing close behind the foreground figure
    mb.add_lathe(
        "sh_torso", "shadow_black", (sh_x, sh_y, 0.620),
        [
            (+0.165, 0.068, 0.044),  # wide eerie dark shoulders
            (+0.100, 0.064, 0.042),
            (+0.000, 0.052, 0.038),  # slender waist
            (-0.095, 0.056, 0.042),  # hips
            (-0.155, 0.054, 0.040),
        ],
        segs=10, rect=sh_rects[si],
    ); si += 1

    # Long Slender Shadow Arms reaching forward around foreground figure to grip BOTH shoulders!
    # (This forms a rock-solid physical 3D contact bridge -> 1 connected contact assembly!)
    mb.add_tube(
        "sh_arm_left", "shadow_black",
        [
            (sh_x - 0.064, sh_y + 0.000, 0.768),
            (sh_x - 0.096, sh_y - 0.006, 0.688),
            (sh_x - 0.098, sh_y - 0.048, 0.635),
            (fg_x - 0.058, fg_y + 0.006, 0.636),  # wrist resting right on foreground left shoulder!
        ],
        [0.021, 0.018, 0.017, 0.016],
        segs=7, rect=sh_rects[si],
    ); si += 1
    mb.add_tube(
        "sh_arm_right", "shadow_black",
        [
            (sh_x + 0.064, sh_y + 0.000, 0.768),
            (sh_x + 0.106, sh_y - 0.006, 0.682),
            (sh_x + 0.118, sh_y - 0.042, 0.618),  # visible expressive outer dark elbow matching ref!
            (fg_x + 0.056, fg_y + 0.006, 0.634),  # wrist resting right on foreground right shoulder!
        ],
        [0.021, 0.018, 0.017, 0.016],
        segs=7, rect=sh_rects[si],
    ); si += 1

    # Two Dark Shadowy Hands + 3 Distinct Long Fingers draping over the front of BOTH foreground shoulders!
    for side_s, sh_hand_c in [(-1.0, Vector((fg_x - 0.056, fg_y - 0.002, 0.634))),
                              (+1.0, Vector((fg_x + 0.054, fg_y - 0.002, 0.632)))]:
        mb.add_sphere(
            f"sh_hand_{'l' if side_s < 0 else 'r'}", "shadow_black",
            sh_hand_c, 0.020, segs=7, rings=5, rect=sh_rects[si],
            scale_xyz=(1.15, 1.25, 0.72),
        ); si += 1
        for fk, x_off in enumerate([-0.012, 0.0, +0.012]):
            p0 = sh_hand_c + Vector((x_off, -0.012, +0.002))
            p1 = sh_hand_c + Vector((x_off * 1.15 - side_s * 0.004, -0.044, -0.028 - 0.005 * (fk == 1)))
            mb.add_tube(
                f"sh_finger_{'l' if side_s < 0 else 'r'}_{fk}", "shadow_black",
                [p0, p1], [0.0075, 0.0055], segs=5, rect=sh_rects[si],
            ); si += 1

    # Tall Slender Shadow Legs grounded cleanly on Z = 0 behind the foreground figure!
    mb.add_tube(
        "sh_leg_left", "shadow_black",
        [
            (sh_x - 0.028, sh_y + 0.000, 0.485),
            (sh_x - 0.030, sh_y - 0.006, 0.300),
            (sh_x - 0.024, sh_y - 0.004, 0.145),
            (sh_x - 0.022, sh_y - 0.004, 0.058),
        ],
        [0.034, 0.028, 0.022, 0.019],
        segs=7, rect=sh_rects[si],
    ); si += 1
    mb.add_tube(
        "sh_leg_right", "shadow_black",
        [
            (sh_x + 0.028, sh_y + 0.000, 0.485),
            (sh_x + 0.032, sh_y - 0.008, 0.300),
            (sh_x + 0.028, sh_y - 0.006, 0.145),
            (sh_x + 0.030, sh_y - 0.006, 0.058),
        ],
        [0.034, 0.028, 0.022, 0.019],
        segs=7, rect=sh_rects[si],
    ); si += 1

    # Split-Toe Shadow Feet grounded cleanly on Z = 0!
    add_tabi_boot("sh_foot_l", (sh_x - 0.022, sh_y - 0.004), -0.10, "shadow_black", sh_rects[si:si + 3]); si += 3
    add_tabi_boot("sh_foot_r", (sh_x + 0.030, sh_y - 0.006), +0.26, "shadow_black", sh_rects[si:si + 3]); si += 3

    assert si <= len(sh_rects), f"Used {si} shadow rects, only allocated {len(sh_rects)}"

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
# Procedural 4 x 1024x1024 PBR Texture Painter (6px Gutter Dilation, Zero Bleed!)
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
    orm[:, :, 1] = 0.72
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=UV_DILATION_PX)

        if rect.role == "fg_face":
            # Pale ash-stone mottled alien-marionette skin matching shadow_twin.jpg!
            mottle = _smooth_noise_2d(lu, lv, seed=710, freq_u=12.0, freq_v=12.0)
            pore   = _smooth_noise_2d(lu, lv, seed=711, freq_u=28.0, freq_v=28.0)

            c_lt = np.array([0.74, 0.69, 0.66], dtype=np.float32)
            c_dk = np.array([0.46, 0.41, 0.39], dtype=np.float32)
            shade = np.clip(0.35 + 0.40 * mottle + 0.25 * lv, 0.0, 1.0)
            col = c_dk[None, None, :] * (1.0 - shade[:, :, None]) + c_lt[None, None, :] * shade[:, :, None]
            col *= (0.94 + 0.10 * pore[:, :, None])

            # True spherical aspect-corrected front coords (u=0.5 faces -Y front, 1.0 = 180 deg)
            sx = (lu - 0.50) * 2.0
            sy = (lv - 0.50)

            # Soft shadowed eye sockets & subtle bridge contour
            for side_s in (-1.0, +1.0):
                ex = sx - side_s * 0.145
                ey = sy - 0.012
                # Gentle almond tilt upward on outer corners matching shadow_twin.jpg!
                ang = side_s * 0.18
                rx = ex * math.cos(ang) + ey * math.sin(ang)
                ry = -ex * math.sin(ang) + ey * math.cos(ang)

                # Soft dusky socket shading
                sock = np.exp(-(((rx) / 0.125) ** 2 + ((ry) / 0.072) ** 2))
                col = col * (1.0 - 0.42 * sock[:, :, None]) + np.array([0.28, 0.24, 0.23]) * (0.42 * sock[:, :, None])

                # Almond eye opening (warm pale amber-hazel iris + dark upper lid + catchlight!)
                eye_d = np.sqrt((rx / 0.088) ** 2 + (ry / 0.038) ** 2)
                sclera = np.clip((1.0 - eye_d) / 0.14, 0.0, 1.0)
                col = col * (1.0 - 0.90 * sclera[:, :, None]) + np.array([0.82, 0.77, 0.70]) * (0.90 * sclera[:, :, None])

                iris_d = np.sqrt((rx / 0.036) ** 2 + ((ry + 0.002) / 0.030) ** 2)
                iris = np.clip((1.0 - iris_d) / 0.16, 0.0, 1.0) * sclera
                col = col * (1.0 - 0.92 * iris[:, :, None]) + np.array([0.52, 0.36, 0.22]) * (0.92 * iris[:, :, None])

                pupil_d = np.sqrt((rx / 0.017) ** 2 + ((ry + 0.002) / 0.016) ** 2)
                pupil = np.clip((1.0 - pupil_d) / 0.18, 0.0, 1.0) * iris
                col = col * (1.0 - 0.95 * pupil[:, :, None]) + np.array([0.05, 0.03, 0.02]) * (0.95 * pupil[:, :, None])

                # Dark upper eyelid crease
                lid = np.exp(-(((rx) / 0.095) ** 2 + ((ry - 0.034) / 0.012) ** 2))
                col = col * (1.0 - 0.78 * lid[:, :, None]) + np.array([0.14, 0.10, 0.09]) * (0.78 * lid[:, :, None])

                # Tiny glossy catchlight dot
                glint = np.exp(-(((rx + 0.014) / 0.011) ** 2 + ((ry - 0.012) / 0.010) ** 2)) * sclera
                col = col * (1.0 - 0.90 * glint[:, :, None]) + np.array([1.0, 0.98, 0.95]) * (0.90 * glint[:, :, None])

            # Serene upturned gentle half-smile curve!
            sm_y = -0.155 + 0.22 * (sx ** 2)
            sm_mask = np.exp(-(((sy - sm_y) / 0.011) ** 2)) * np.clip((0.145 - np.abs(sx)) / 0.025, 0.0, 1.0)
            col = col * (1.0 - 0.65 * sm_mask[:, :, None]) + np.array([0.22, 0.18, 0.17]) * (0.65 * sm_mask[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.88 + 0.12 * mottle, 0.80, 1.0)
            orm[y0:y1, x0:x1, 1] = 0.66  # Matte stone-parchment skin!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * mottle + 0.45 * pore - 0.35 * sm_mask, strength=2.2)

        elif rect.role == "fg_skin":
            # Matching pale ash-stone neck skin
            mottle = _smooth_noise_2d(lu, lv, seed=715, freq_u=10.0, freq_v=10.0)
            c_lt = np.array([0.66, 0.61, 0.58], dtype=np.float32)
            c_dk = np.array([0.42, 0.38, 0.36], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - mottle[:, :, None]) + c_lt[None, None, :] * mottle[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.68
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(mottle, strength=1.8)

        elif rect.role == "white_cuff":
            # Crisp bright white wristband cuff on viewer's right wrist (+X)
            alb[y0:y1, x0:x1] = np.array([0.94, 0.93, 0.90], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.74
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "velour_tunic":
            # Soft brushed charcoal-grey velour tunic jacket with center placket & diagonal hip pockets!
            # u=0.5 faces front (-Y)
            plush = _smooth_noise_2d(lu, lv, seed=720, freq_u=14.0, freq_v=12.0)
            drape = _smooth_noise_2d(lu, lv, seed=721, freq_u=5.0, freq_v=7.0)
            c_dk = np.array([0.14, 0.138, 0.135], dtype=np.float32)
            c_lt = np.array([0.36, 0.35, 0.34], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - (0.35 + 0.65 * drape)[:, :, None]) + c_lt[None, None, :] * (0.35 + 0.65 * drape)[:, :, None]
            col *= (0.90 + 0.18 * plush[:, :, None])

            # Center front vertical placket seam (u ~ 0.50)
            placket = np.exp(-(((lu - 0.50) / 0.008) ** 2)) * np.clip((lv - 0.12) / 0.05, 0.0, 1.0) * np.clip((0.88 - lv) / 0.05, 0.0, 1.0)
            # Subtle V-neck collar edge near top
            collar = np.exp(-(((lv - 0.86) / 0.018) ** 2))
            # Diagonal hip pocket slits on front left & right!
            pock_l = np.exp(-((((lu - 0.38) * 1.1 + (lv - 0.30) * 0.7) / 0.016) ** 2)) * np.clip((0.065 - np.abs(lv - 0.30)) / 0.015, 0.0, 1.0)
            pock_r = np.exp(-((((lu - 0.62) * 1.1 - (lv - 0.30) * 0.7) / 0.016) ** 2)) * np.clip((0.065 - np.abs(lv - 0.30)) / 0.015, 0.0, 1.0)
            seams = np.clip(placket + 0.7 * collar + 0.9 * pock_l + 0.9 * pock_r, 0.0, 1.0)

            col = col * (1.0 - 0.65 * seams[:, :, None]) + np.array([0.07, 0.068, 0.068]) * (0.65 * seams[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.84 + 0.16 * drape - 0.35 * seams, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 - 0.12 * plush, 0.50, 0.76)  # Brushed velour velvet sheen!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * drape + 0.35 * plush - 0.70 * seams, strength=3.2)

        elif rect.role == "velour_cloth":
            # Matching brushed charcoal-grey velour sleeves & tapered trousers!
            plush = _smooth_noise_2d(lu, lv, seed=730 + idx * 7, freq_u=12.0, freq_v=10.0)
            drape = _smooth_noise_2d(lu, lv, seed=735 + idx * 7, freq_u=6.0, freq_v=6.0)
            c_dk = np.array([0.135, 0.132, 0.130], dtype=np.float32)
            c_lt = np.array([0.35, 0.34, 0.33], dtype=np.float32)
            col = c_dk[None, None, :] * (1.0 - drape[:, :, None]) + c_lt[None, None, :] * drape[:, :, None]
            col *= (0.90 + 0.18 * plush[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.82 + 0.18 * drape, 0.74, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.66 - 0.10 * plush, 0.52, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.60 * drape + 0.40 * plush, strength=2.6)

        elif rect.role == "tabi_boot":
            # Smooth stone-grey leather Tabi boots with CRISP WHITE SOLE TRIM along bottom edge!
            grain = _smooth_noise_2d(lu, lv, seed=760 + idx * 5, freq_u=10.0, freq_v=10.0)
            c_leather = np.array([0.36, 0.34, 0.32], dtype=np.float32) * (0.88 + 0.20 * grain[:, :, None])
            # Index 0 & 3 are lathe arches (bottom sole lv < 0.24); 1,2,4,5 are horizontal toe tubes (-Z bottom is lv ~ 0.50!)
            if rect.meta.get("index") in (0, 3):
                sole = np.clip((0.26 - lv) / 0.04, 0.0, 1.0) * np.clip((lv - 0.04) / 0.04, 0.0, 1.0)
            else:
                sole = np.exp(-(((lv - 0.50) / 0.09) ** 2))
            col = c_leather * (1.0 - 0.92 * sole[:, :, None]) + np.array([0.92, 0.91, 0.88]) * (0.92 * sole[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = np.clip(0.46 + 0.24 * sole, 0.40, 0.75)  # Smooth leather vs matte rubber sole!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(grain, strength=1.5)

        elif rect.role == "shadow_black":
            # ULTRA-MATTE PITCH-BLACK LIVING SHADOW SILHOUETTE (absorbs light like vantablack!)
            # Crisp tonal contrast against the pale ash-stone foreground figure!
            wisp = _smooth_noise_2d(lu, lv, seed=800 + idx, freq_u=6.0, freq_v=6.0)
            col = np.array([0.012, 0.012, 0.015], dtype=np.float32)[None, None, :] * (0.85 + 0.30 * wisp[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.78  # Deep AO absorbs bounce light
            orm[y0:y1, x0:x1, 1] = 0.96  # Ultra-matte velvet-void shadow!
            orm[y0:y1, x0:x1, 2] = 0.0

        elif rect.role == "shadow_eye":
            # RAZOR-CRISP GLOWING PURE-WHITE PINPOINT EYES staring out of the pitch-black shadow head!
            alb[y0:y1, x0:x1] = np.array([1.0, 1.0, 1.0], dtype=np.float32)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.array([1.0, 1.0, 1.0], dtype=np.float32)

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
# Single OPAQUE PBR Material (M_ShadowTwin)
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
    bsdf.inputs["Emission Strength"].default_value = 1.0  # Pure crisp glowing white pinpoint eyes!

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

    world = bpy.data.worlds.new("ShadowTwin_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.45, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.62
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
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 155.0, 1.4, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t,  98.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.6, (0.96, 0.98, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (1.0, 0.97, 0.94))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="shadow_twin_proof_"))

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

    # Matched Portrait 3/4 (gentle left-front angle showing towering shadow behind right!)
    im_3q = render_view("portrait_3q", (-0.36, -1.78, 0.54), (0.0, 0.0, 0.50), lens=50.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.82, 0.50), (0.0, 0.0, 0.50), lens=50.0)
    # Turned Side / Back 3/4 (shows pitch-black twin gripping foreground shoulders from behind!)
    im_back_3q = render_view("side_back", (1.28, 1.24, 0.58), (0.0, 0.0, 0.50), lens=50.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original attic.glb (5,557t) | RIGHT = New Low-Poly shadow_twin
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(ATTIC_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.name == "shadow_twin":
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

    CART_DECK_Z = 0.65
    HERO_SCALE = 0.575  # Exact attic.glb max shelf scale!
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
        ("Gallery Reference (shadow_twin.jpg)", ref_im, to_rec709_luma(ref_im)),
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
    draw.text((16, 10), f"Antecedent (shadow_twin, Gallery #71, Marionettes) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (52, 48, 62), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Antecedent (shadow_twin) mesh...")
    obj, atlas, shells_info = build_shadow_twin_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print(f"[2/6] Painting 4 x 1024x1024 bespoke PBR textures ({UV_DILATION_PX}px gutter dilation, zero cross-material bleed)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 shadow_twin.glb...")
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
        "display_name": "Antecedent",
        "gallery_source": 71,
        "shelf_zone": "Marionettes / scenery/attic.glb",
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
            "original_dims_blender_xyz": [0.2892, 0.3138, 1.0],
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
