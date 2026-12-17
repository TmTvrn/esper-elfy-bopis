#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 4 — Jellykeep (jellykeep, Gallery #88, Gloop Lab Island)

Builds a clean, faithful, low-poly OPAQUE PBR GLB replacement for jellykeep
(replacing both jellykeep + jellykeep_shell = 3,814 combined packed tris in collectibles.glb):
  - Target budget: ~2,000-3,400 tris (aiming ~2,950 tris vs 3,814 combined tris = ~23% reduction)
  - 1 OPAQUE PBR material (M_Jellykeep), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "jellykeep"
  - Exact extras: {"model": "jellykeep", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to jellykeep.jpg & collectibles.glb footprint (~0.97 x 0.97 x 1.00):
      1. 10-fluted glossy sunny lime-yellow Jell-O mold body with rounded scalloped crown dimple,
         flared scalloped skirt grounded cleanly at Z_min == 0.0, subsurface-feel chartreuse-to-emerald
         shading, suspended internal bubbles, wet gelatin gloss (roughness 0.06-0.12), & lime emissive
      2. Smoothly recessed dark-emerald happy wobbly smiling mouth framed by glossy upper & lower jelly lips
      3. Two goofy asymmetric bloodshot bulging eyeballs (huge left eye, smaller lower right eye)
         with veined cream sclera, olive-green irises, black pupils, & crisp catchlights
      4. Suspended dungeon treasure nestled cleanly into the gelatin surface (1 connected assembly):
         - Old brown buckled leather boot (cuff, toe, sole, & gleaming gold square buckle) on lower-left (-X)
         - Ornate trefoil-bow gold dungeon key on upper-right (+X) clear of the right eye
         - 3 gleaming embossed thick gold coins tumbled along the lower-front skirt
         - 8 physical shimmering gelatin air bubbles
  - Passes tools/check-sculpt.mjs AND all 12 neon_preflight.py zero-defect gates
  - Renders 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jellykeep"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/jellykeep.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "jellykeep"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Jellykeep"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIG_COMBINED_TRIS = 3814
ORIG_INNER_TRIS = 2361
ORIG_SHELL_TRIS = 1453
ORIG_COMBINED_DIMS = [1.0, 1.0, 0.968]


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocator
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.003) -> list[AtlasRect]:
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


def _sub_rect_uvs(col: int, row: int, cols: int, rows: int, pad: float = 0.04):
    cw, ch = 1.0 / cols, 1.0 / rows
    return (col * cw + pad * cw, 1.0 - (row + 1) * ch + pad * ch,
            (col + 1) * cw - pad * cw, 1.0 - row * ch - pad * ch)


# ---------------------------------------------------------------------------
# Wobbly Smiling Mouth Contour Helper
# ---------------------------------------------------------------------------
def mouth_bounds_z(x_rel: float) -> tuple[float, float, float]:
    ax = abs(x_rel)
    if ax >= 1.15:
        return (0.43, 0.43, 0.0)
    z_up = 0.448 + 0.046 * (x_rel ** 2) - 0.014 * math.cos(x_rel * math.pi * 2.0)
    z_lo = 0.298 + 0.156 * (x_rel ** 2) + 0.018 * math.cos(x_rel * math.pi * 2.0)
    t_x = max(0.0, 1.0 - (x_rel ** 2))
    z_mid = 0.5 * (z_up + z_lo)
    half_h = max(0.0, 0.5 * (z_up - z_lo)) * (t_x ** 0.45)
    return (z_mid + half_h, z_mid - half_h, t_x)


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Primitives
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

    def add_fluted_jelly(self, name: str, role: str, profile_rz: list[tuple[float, float, float]],
                         segs: int, n_flutes: int, rect: AtlasRect):
        """
        Watertight 10-fluted rounded Jell-O mold solid with smooth recessed mouth cavity
        (flute waves smoothly damped inside the smiling mouth so the cavity is crisp and clean!).
        """
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        verts = [Vector((0.0, 0.0, profile_rz[0][1])), Vector((0.0, 0.0, profile_rz[-1][1]))]
        mid_pts = profile_rz[1:-1]
        n_rings = len(mid_pts)
        ring_ids = []

        for rad, zl, f_amp in mid_pts:
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                flute_wave = math.cos(n_flutes * (theta + math.pi * 0.5) + math.pi)

                # Smoothly damp flutes right inside the smiling front mouth zone so cavity is clean & open!
                px_base = rad * math.cos(theta)
                py_base = rad * math.sin(theta)
                mouth_depth = 0.0
                flute_damp = 1.0
                if py_base < -0.15 and 0.25 < zl < 0.54:
                    x_rel = px_base / 0.220
                    if abs(x_rel) < 1.05:
                        z_up, z_lo, tx = mouth_bounds_z(min(0.999, max(-0.999, x_rel)))
                        if z_lo < zl < z_up and (z_up - z_lo) > 1e-4:
                            v_norm = 2.0 * (zl - z_lo) / (z_up - z_lo) - 1.0
                            m_fac = max(0.0, 1.0 - v_norm * v_norm) * (tx ** 0.65)
                            mouth_depth = 0.068 * (m_fac ** 0.85)
                            flute_damp = 1.0 - 0.92 * m_fac

                r_cur = rad * (1.0 + f_amp * flute_damp * flute_wave)
                px = r_cur * math.cos(theta)
                py = r_cur * math.sin(theta) + mouth_depth
                row.append(len(verts))
                verts.append(Vector((px, py, zl)))
            ring_ids.append(row)

        total_steps = n_rings + 1
        tris, uvs = [], []

        v_top, v_r1 = 1.0, 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(n_rings - 1):
            va, vb = 1.0 - (r + 1) / total_steps, 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / total_steps, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, center, profile_rz: list[tuple[float, float]],
                  segs: int, rect: AtlasRect, scale_xy=(1.0, 1.0), rot_euler=(0.0, 0.0, 0.0),
                  smooth: bool = True):
        assert len(profile_rz) >= 4
        assert profile_rz[0][0] == 0.0 and profile_rz[-1][0] == 0.0
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy = scale_xy

        def xform(x, y, z) -> Vector:
            return c + (R @ Vector((x * sx, y * sy, z)))

        verts = [xform(0.0, 0.0, profile_rz[0][1]), xform(0.0, 0.0, profile_rz[-1][1])]
        mid_pts = profile_rz[1:-1]
        n_rings = len(mid_pts)
        ring_ids = []
        for rad, zl in mid_pts:
            assert rad > 1e-5
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(rad * math.cos(theta), rad * math.sin(theta), zl))
            ring_ids.append(row)

        total_steps = n_rings + 1
        tris, uvs = [], []

        v_top, v_r1 = 1.0, 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(n_rings - 1):
            va, vb = 1.0 - (r + 1) / total_steps, 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = ra[s], ra[sn], rb[s], rb[sn]
                tris.append((a0, b0, b1)); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((a0, b1, a1)); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 1.0 / total_steps, 0.0
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_sphere(self, name: str, role: str, center, radius, segs: int, rings: int,
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_euler=(0.0, 0.0, 0.0)):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        sx, sy, sz = scale_xyz

        def xform(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

        verts = [xform(Vector((0.0, 0.0, 1.0))), xform(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xform(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 1.0, 1.0 - 1.0 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            row_a, row_b = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                a0, a1, b0, b1 = row_a[s], row_a[sn], row_b[s], row_b[sn]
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
                 segs: int, rect: AtlasRect):
        """Smooth open-ended dome-capped parallel-transport tube (zero kinks, zero opposing normals!)."""
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rads = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]

        tangents = []
        for i in range(n_pts):
            t = pts[1] - pts[0] if i == 0 else (pts[-1] - pts[-2] if i == n_pts - 1 else pts[i + 1] - pts[i - 1])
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
            frames.append((ti, ni, ti.cross(ni).normalized()))

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]; r_s = rads[0]
        apex_s = len(verts); verts.append(pts[0] - t_s * (r_s * 0.90))
        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_s.append(len(verts))
            verts.append(pts[0] - t_s * (r_s * 0.50) + (n_s * math.cos(th) + b_s * math.sin(th)) * (r_s * 0.72))
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]; ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                row.append(len(verts))
                verts.append(pts[i] + (ni * math.cos(th) + bi * math.sin(th)) * ri)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]; r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            mid_e.append(len(verts))
            verts.append(pts[-1] + t_e * (r_e * 0.50) + (n_e * math.cos(th) + b_e * math.sin(th)) * (r_e * 0.72))
        rings_idx.append(mid_e)
        apex_e = len(verts); verts.append(pts[-1] + t_e * (r_e * 0.90))

        total_rings = len(rings_idx); total_steps = total_rings + 1
        tris, uvs = [], []
        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs; v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_s, rings_idx[0][jn], rings_idx[0][j])); uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))
        for r in range(total_rings - 1):
            ua, ub = (r + 1) / total_steps, (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs; v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0)))
        u_last = total_rings / total_steps; lr = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs; v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((lr[j], lr[jn], apex_e)); uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_box_xform(self, name: str, role: str, center, size_xyz, rot_euler, rect: AtlasRect):
        c = Vector(center)
        R = Euler(rot_euler, 'XYZ').to_matrix()
        hx, hy, hz = size_xyz[0] * 0.5, size_xyz[1] * 0.5, size_xyz[2] * 0.5
        raw = [
            Vector((-hx, -hy, -hz)), Vector((+hx, -hy, -hz)), Vector((+hx, +hy, -hz)), Vector((-hx, +hy, -hz)),
            Vector((-hx, -hy, +hz)), Vector((+hx, -hy, +hz)), Vector((+hx, +hy, +hz)), Vector((-hx, +hy, +hz)),
        ]
        verts = [c + (R @ p) for p in raw]
        quads = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)]
        tris, uvs = [], []
        for qi, (a, b, cc, d) in enumerate(quads):
            u0, v0, u1, v1 = _sub_rect_uvs(qi % 3, qi // 3, 3, 2, pad=0.05)
            tris.append((a, b, cc)); uvs.append(((u0, v0), (u1, v0), (u1, v1)))
            tris.append((a, cc, d)); uvs.append(((u0, v0), (u1, v1), (u0, v1)))
        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Jellykeep Geometry + Deterministic UV Atlas
# ---------------------------------------------------------------------------
def build_jellykeep_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # =========================================================================
    # UV ATLAS LAYOUT (Strictly Non-Overlapping Zones!)
    # =========================================================================
    r_jelly = reg(AtlasRect("jelly_body", "jelly_body", 0.010, 0.435, 0.575, 0.990))
    r_lip_up = reg(AtlasRect("mouth_lip_up", "jelly_lip", 0.010, 0.358, 0.575, 0.424))
    r_lip_lo = reg(AtlasRect("mouth_lip_lo", "jelly_lip", 0.010, 0.282, 0.575, 0.348))

    r_eye_l = reg(AtlasRect("eye_left", "eye_bloodshot", 0.590, 0.720, 0.990, 0.990))
    r_eye_r = reg(AtlasRect("eye_right", "eye_bloodshot", 0.590, 0.435, 0.990, 0.705))

    boot_rects = build_grid_rects("boot_leather", "leather_boot", 3, cols=3, rows=1,
                                  u0=0.010, v0=0.015, u1=0.450, v1=0.270, pad=0.004)
    atlas.extend(boot_rects)
    r_boot_buckle = reg(AtlasRect("boot_buckle", "gold", 0.460, 0.145, 0.575, 0.270))

    key_rects = build_grid_rects("gold_key", "gold", 6, cols=3, rows=2,
                                 u0=0.590, v0=0.215, u1=0.990, v1=0.422, pad=0.004)
    atlas.extend(key_rects)
    coin_rects = build_grid_rects("gold_coin", "gold_coin", 3, cols=3, rows=1,
                                  u0=0.590, v0=0.015, u1=0.990, v1=0.205, pad=0.005)
    atlas.extend(coin_rects)
    bub_rects = build_grid_rects("jelly_bub", "jelly_bubble", 8, cols=4, rows=2,
                                 u0=0.460, v0=0.015, u1=0.575, v1=0.135, pad=0.0025)
    atlas.extend(bub_rects)

    # =========================================================================
    # 1. HERO 10-FLUTED ROUNDED LIME-GREEN JELL-O MOLD BODY (Z = 0.00 to 0.985!)
    # =========================================================================
    # Rounded pudding-dome crown & proud 0.96x0.96x1.00 proportions matching jellykeep.jpg!
    jelly_profile = [
        (0.000, 0.925, 0.000),   # top bundt center dimple pole
        (0.095, 0.962, 0.050),   # rounded crown inner ridge
        (0.205, 0.985, 0.085),   # highest glossy scalloped Jell-O crown!
        (0.295, 0.920, 0.102),   # smoothly curved dome shoulder
        (0.338, 0.805, 0.108),
        (0.362, 0.680, 0.108),
        (0.386, 0.555, 0.108),
        (0.410, 0.430, 0.108),
        (0.438, 0.305, 0.112),
        (0.470, 0.180, 0.120),   # flared scalloped Jell-O skirt!
        (0.478, 0.082, 0.118),   # plump scalloped base rim
        (0.432, 0.018, 0.090),   # beveled contact underside
        (0.300, 0.000, 0.038),   # flat grounded base ring at Z = 0.00
        (0.000, 0.000, 0.000),   # bottom pole at Z = 0.00
    ]
    mb.add_fluted_jelly("jelly_body", "jelly_body", jelly_profile, segs=40, n_flutes=10, rect=r_jelly)

    # Exact radial surface evaluator for reliable contact anchoring!
    def surface_pt(theta: float, z: float, radial_offset: float = 0.0) -> Vector:
        r_b, f_a = 0.40, 0.108
        for i in range(len(jelly_profile) - 1):
            r0, z0, fa0 = jelly_profile[i]
            r1, z1, fa1 = jelly_profile[i + 1]
            if (z0 >= z >= z1) or (z1 >= z >= z0):
                t = (z - z0) / (z1 - z0) if abs(z1 - z0) > 1e-6 else 0.0
                r_b = r0 + t * (r1 - r0)
                f_a = fa0 + t * (fa1 - fa0)
                break
        flute = math.cos(10.0 * (theta + math.pi * 0.5) + math.pi)
        r_eff = r_b * (1.0 + f_a * flute) + radial_offset
        return Vector((r_eff * math.cos(theta), r_eff * math.sin(theta), z))

    def front_surface_y(x: float, z: float) -> float:
        r_b = 0.40
        for i in range(len(jelly_profile) - 1):
            r0, z0, _ = jelly_profile[i]
            r1, z1, _ = jelly_profile[i + 1]
            if (z0 >= z >= z1) or (z1 >= z >= z0):
                t = (z - z0) / (z1 - z0) if abs(z1 - z0) > 1e-6 else 0.0
                r_b = r0 + t * (r1 - r0)
                break
        return -math.sqrt(max(0.01, r_b * r_b - x * x))

    # =========================================================================
    # 2. GLOSSY WAVY HAPPY SMILE LIPS (2 Clean Open Tubes -> Zero Corner Pinches!)
    # =========================================================================
    up_pts, lo_pts = [], []
    n_lip = 9
    for i in range(n_lip):
        xr = -0.96 + 1.92 * (i / (n_lip - 1))
        z_up, z_lo, _ = mouth_bounds_z(xr)
        px = xr * 0.218
        py_u = front_surface_y(px, z_up) + 0.008
        py_l = front_surface_y(px, z_lo) + 0.004
        up_pts.append(Vector((px, py_u, z_up)))
        lo_pts.append(Vector((px, py_l, z_lo)))

    mb.add_tube("mouth_lip_up", "jelly_lip", up_pts, 0.020, segs=6, rect=r_lip_up)
    mb.add_tube("mouth_lip_lo", "jelly_lip", lo_pts, 0.020, segs=6, rect=r_lip_lo)

    # =========================================================================
    # 3. TWO GOOFY ASYMMETRIC BLOODSHOT BULGING EYEBALLS (Matches jellykeep.jpg!)
    # =========================================================================
    eye_l_pos = Vector((-0.094, -0.348, 0.640))
    mb.add_sphere("eye_left", "eye_bloodshot", eye_l_pos, 0.112, segs=16, rings=10,
                  rect=r_eye_l, rot_euler=(math.radians(-4.0), 0.0, math.radians(-10.0)))

    eye_r_pos = Vector((+0.114, -0.362, 0.548))
    mb.add_sphere("eye_right", "eye_bloodshot", eye_r_pos, 0.068, segs=14, rings=8,
                  rect=r_eye_r, rot_euler=(math.radians(-3.0), 0.0, math.radians(+10.0)))

    # =========================================================================
    # 4. OLD BUCKLED BROWN LEATHER BOOT (Clearly Visible on Lower-Left Flank -X!)
    # =========================================================================
    boot_rot = (math.radians(8.0), math.radians(-28.0), math.radians(18.0))
    R_boot = Euler(boot_rot, 'XYZ').to_matrix()
    boot_origin = Vector((-0.275, -0.398, 0.268))

    def boot_pt(local_xyz) -> Vector:
        return boot_origin + (R_boot @ Vector(local_xyz))

    shaft_profile = [
        (0.000, +0.122),
        (0.044, +0.125),
        (0.068, +0.146),
        (0.080, +0.142),
        (0.072, +0.065),
        (0.066, -0.025),
        (0.055, -0.065),
        (0.000, -0.075),
    ]
    mb.add_lathe("boot_shaft", "leather_boot", boot_origin, shaft_profile,
                 segs=12, rect=boot_rects[0], scale_xy=(0.95, 0.90), rot_euler=boot_rot)

    mb.add_sphere("boot_foot", "leather_boot", boot_pt((0.068, -0.015, -0.046)), 0.070,
                  segs=10, rings=6, rect=boot_rects[1], scale_xyz=(1.42, 0.90, 0.72), rot_euler=boot_rot)

    mb.add_box_xform("boot_sole", "leather_boot", boot_pt((0.046, -0.015, -0.092)),
                     (0.212, 0.124, 0.036), boot_rot, boot_rects[2])

    buckle_q = Euler(boot_rot, 'XYZ').to_quaternion() @ Euler((math.radians(84.0), 0.0, 0.0), 'XYZ').to_quaternion()
    mb.add_torus("boot_buckle", "gold", boot_pt((0.046, -0.070, -0.010)),
                 major_r=0.033, minor_r=0.0115, segs_u=8, segs_v=4,
                 rect=r_boot_buckle, rot_euler=buckle_q.to_euler(), scale_xyz=(1.12, 0.96, 1.0))

    # =========================================================================
    # 5. ORNATE TREFOIL-BOW GOLD DUNGEON KEY (Upper-Right Flank +X, Facing Front!)
    # =========================================================================
    # Oriented neatly parallel to the front-right Jell-O brow so trefoil bow & bit teeth gleam front-on!
    key_rot = (math.radians(-14.0), math.radians(32.0), math.radians(-16.0))
    R_key = Euler(key_rot, 'XYZ').to_matrix()
    key_origin = Vector((+0.215, -0.320, 0.715))

    def key_pt(lx, ly, lz) -> Vector:
        return key_origin + (R_key @ Vector((lx, ly, lz)))

    bow_q = Euler(key_rot, 'XYZ').to_quaternion() @ Euler((math.radians(90.0), 0.0, 0.0), 'XYZ').to_quaternion()
    bow_euler = bow_q.to_euler()
    lobe_offsets = [(0.000, 0.0, +0.088), (-0.030, 0.002, +0.054), (+0.030, -0.002, +0.054)]
    for li, (lx, ly, lz) in enumerate(lobe_offsets):
        mb.add_torus(f"key_bow_{li}", "gold", key_pt(lx, ly, lz),
                     major_r=0.034, minor_r=0.0115, segs_u=8, segs_v=4,
                     rect=key_rects[li], rot_euler=bow_euler)

    mb.add_tube("key_shaft", "gold", [key_pt(0.0, 0.0, +0.044), key_pt(0.0, 0.0, -0.145)],
                [0.0155, 0.0145], segs=6, rect=key_rects[3])

    mb.add_box_xform("key_tooth_0", "gold", key_pt(0.028, 0.0, -0.102), (0.044, 0.020, 0.020), key_rot, key_rects[4])
    mb.add_box_xform("key_tooth_1", "gold", key_pt(0.032, 0.0, -0.132), (0.052, 0.020, 0.022), key_rot, key_rects[5])

    # =========================================================================
    # 6. THREE GLEAMING EMBOSSED THICK GOLD COINS ALONG LOWER-FRONT SKIRT!
    # =========================================================================
    coin_profile = [
        (0.000, +0.017),
        (0.046, +0.017),
        (0.060, +0.021),
        (0.068, +0.010),
        (0.068, -0.010),
        (0.060, -0.021),
        (0.046, -0.017),
        (0.000, -0.017),
    ]
    coin_specs = [
        (Vector((-0.040, -0.468, 0.128)), (math.radians(66.0), math.radians(-14.0), math.radians(8.0))),
        (Vector((+0.125, -0.442, 0.168)), (math.radians(72.0), math.radians(16.0),  math.radians(-18.0))),
        (Vector((+0.275, -0.390, 0.232)), (math.radians(62.0), math.radians(-20.0), math.radians(-30.0))),
    ]
    for ci, (c_pos, c_rot) in enumerate(coin_specs):
        mb.add_lathe(f"gold_coin_{ci}", "gold_coin", c_pos, coin_profile,
                     segs=14, rect=coin_rects[ci], rot_euler=c_rot)

    # =========================================================================
    # 7. EIGHT PHYSICAL SHIMMERING GELATIN AIR BUBBLES (Anchored Directly on Surface!)
    # =========================================================================
    bubble_angles = [
        # (theta_deg where -90=front, z, radius) — placed with -0.006 inward offset for 100% guaranteed contact!
        (-128.0, 0.560, 0.026),
        (-136.0, 0.675, 0.019),
        (-118.0, 0.755, 0.021),
        ( -96.0, 0.225, 0.018),
        ( -84.0, 0.268, 0.015),
        ( -42.0, 0.458, 0.022),
        ( +56.0, 0.520, 0.024),
        (+124.0, 0.420, 0.023),
    ]
    for bi, (th_deg, bz, brad) in enumerate(bubble_angles):
        bp = surface_pt(math.radians(th_deg), bz, radial_offset=-0.005)
        mb.add_sphere(f"jelly_bubble_{bi}", "jelly_bubble", bp, brad,
                      segs=6, rings=4, rect=bub_rects[bi])

    # =========================================================================
    # NORMALIZE: origin (0,0,0), X/Y centered, Z_min == 0.0, max_extent == 1.0
    # =========================================================================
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
# Procedural 4 x 1024x1024 PBR Texture Painter
# ---------------------------------------------------------------------------
def _smooth_noise_2d(u, v, seed=0, freq_u=6.0, freq_v=6.0):
    rng = np.random.default_rng(seed)
    out = np.zeros_like(u, dtype=np.float32)
    amp = 1.0
    tot = 0.0
    for oct_i in range(4):
        fu = freq_u * (2 ** oct_i)
        fv = freq_v * (2 ** oct_i)
        p1, p2, p3, p4 = rng.uniform(0, 2 * math.pi, 4)
        out += amp * (
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
        )
        tot += amp
        amp *= 0.52
    return (out / tot) * 0.5 + 0.5


def _rect_to_px(rect: AtlasRect, pad_px: int = 2):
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


def _sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20.0, 20.0)))


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.52, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.12
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role == "jelly_body":
            theta = (lu - 0.5) * 2.0 * math.pi
            flute_wave = np.cos(10.0 * (theta + math.pi * 0.5) + math.pi)
            crest = np.clip(flute_wave * 0.5 + 0.5, 0.0, 1.0)
            n1 = _smooth_noise_2d(lu, lv, seed=8801, freq_u=6.0, freq_v=5.0)
            n2 = _smooth_noise_2d(lu, lv, seed=8802, freq_u=14.0, freq_v=12.0)

            # Warm sunny translucent lime-yellow Jell-O palette matching jellykeep.jpg!
            lime_hi   = np.array([0.84, 0.99, 0.10], dtype=np.float32)
            lime_mid  = np.array([0.52, 0.84, 0.05], dtype=np.float32)
            lime_deep = np.array([0.22, 0.50, 0.02], dtype=np.float32)

            col = lime_deep[None, None, :] * (1.0 - crest[:, :, None] ** 0.85) + lime_mid[None, None, :] * (crest[:, :, None] ** 0.85)
            crown_glow = np.exp(-(((lv - 0.82) / 0.11) ** 2)) * (0.45 + 0.55 * crest)
            skirt_glow = np.exp(-(((lv - 0.24) / 0.13) ** 2)) * (0.45 + 0.55 * crest)
            ridge_glow = (crest ** 2.3) * np.clip(1.0 - np.abs(lv - 0.52) * 1.4, 0.2, 1.0)
            subsurf = np.clip(0.55 * ridge_glow + 0.72 * crown_glow + 0.65 * skirt_glow, 0.0, 1.0)
            col = col * (1.0 - 0.62 * subsurf[:, :, None]) + lime_hi[None, None, :] * (0.62 * subsurf[:, :, None])

            dapple = np.clip(0.55 * n1 + 0.45 * n2, 0.0, 1.0)
            col = np.clip(col * (0.88 + 0.22 * dapple[:, :, None]), 0.0, 1.0)

            # Smooth deep emerald shading inside the recessed smiling mouth cavity
            mouth_dark = np.zeros_like(lu)
            front_m = np.abs(theta) < 0.75
            if np.any(front_m):
                x_approx = 0.410 * np.sin(theta)
                z_approx = 0.430 + (lv - 0.462) * 1.65
                xr = x_approx / 0.215
                tx = np.clip(1.0 - xr * xr, 0.0, 1.0)
                z_up = 0.448 + 0.046 * (xr ** 2) - 0.014 * np.cos(xr * math.pi * 2.0)
                z_lo = 0.298 + 0.156 * (xr ** 2) + 0.018 * np.cos(xr * math.pi * 2.0)
                zm = 0.5 * (z_up + z_lo)
                hh = np.maximum(0.001, 0.5 * (z_up - z_lo) * (tx ** 0.45))
                in_m = np.clip(1.0 - ((z_approx - zm) / hh) ** 2, 0.0, 1.0) * (tx ** 0.5) * front_m.astype(np.float32)
                mouth_dark = in_m

            mouth_cav_col = np.array([0.09, 0.26, 0.02], dtype=np.float32)
            col = col * (1.0 - 0.88 * mouth_dark[:, :, None]) + mouth_cav_col[None, None, :] * (0.88 * mouth_dark[:, :, None])

            # 72 Delicate suspended internal gelatin bubbles
            rng = np.random.default_rng(88088)
            bub_hi = np.zeros_like(lu)
            bub_ring = np.zeros_like(lu)
            bub_h = np.zeros_like(lu)
            for bi in range(72):
                bu = rng.uniform(0.02, 0.98)
                bv = rng.uniform(0.16, 0.84)
                br = rng.uniform(0.008, 0.018) if bi < 18 else rng.uniform(0.004, 0.009)
                du = np.minimum(np.abs(lu - bu), 1.0 - np.abs(lu - bu))
                dv = (lv - bv) * 0.72
                dist = np.sqrt(du * du + dv * dv) / br
                in_b = np.clip(1.0 - dist * dist, 0.0, 1.0)
                ring_b = np.exp(-(((dist - 0.86) / 0.16) ** 2))
                du_s = lu - bu + br * 0.25
                du_s = np.where(du_s > 0.5, du_s - 1.0, np.where(du_s < -0.5, du_s + 1.0, du_s))
                dv_s = (lv - bv - br * 0.30) * 0.72
                spec_b = np.clip(1.0 - (np.sqrt(du_s * du_s + dv_s * dv_s) / (br * 0.34)) ** 2, 0.0, 1.0)
                np.maximum(bub_ring, ring_b * 0.60, out=bub_ring)
                np.maximum(bub_hi, spec_b * 0.92, out=bub_hi)
                np.maximum(bub_h, in_b * 0.32, out=bub_h)

            bub_mask = 1.0 - 0.88 * mouth_dark
            col = np.clip(
                col
                + (bub_ring * bub_mask)[:, :, None] * np.array([0.28, 0.42, 0.05], dtype=np.float32)
                + (bub_hi * bub_mask)[:, :, None] * np.array([0.74, 0.88, 0.52], dtype=np.float32),
                0.0, 1.0,
            )

            crown_spec = np.exp(-(((lv - 0.84) / 0.038) ** 2)) * (crest ** 4.0)
            side_spec = np.exp(-(((lv - 0.56) / 0.20) ** 2)) * (crest ** 6.0) * 0.42
            spec_gel = np.clip(crown_spec * 0.92 + side_spec, 0.0, 1.0)
            col = col * (1.0 - spec_gel[:, :, None] * 0.82) + np.array([0.99, 1.00, 0.94], dtype=np.float32) * (spec_gel[:, :, None] * 0.82)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.92 - 0.34 * mouth_dark + 0.08 * crest, 0.54, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.11 - 0.04 * spec_gel - 0.02 * crest + 0.06 * mouth_dark, 0.06, 0.18)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 + 0.08 * bub_h + 0.04 * n1, strength=0.55)

            emi_gel = (
                (col * (0.14 + 0.32 * subsurf[:, :, None]) + (bub_hi * bub_mask)[:, :, None] * 0.26 + spec_gel[:, :, None] * 0.22)
                * (1.0 - 0.94 * mouth_dark[:, :, None])
            )
            emi[y0:y1, x0:x1] = np.clip(emi_gel, 0.0, 0.72)

        elif rect.role == "jelly_lip":
            n1 = _smooth_noise_2d(lu, lv, seed=8810 + idx, freq_u=12.0, freq_v=4.0)
            c_hi = np.array([0.80, 0.99, 0.12], dtype=np.float32)
            c_lo = np.array([0.40, 0.74, 0.04], dtype=np.float32)
            col = c_lo[None, None, :] * (1.0 - 0.65 * n1[:, :, None]) + c_hi[None, None, :] * (0.65 * n1[:, :, None])
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.94
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * 0.30, 0.0, 0.48)

        elif rect.role == "jelly_bubble":
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)
            rim = np.clip(1.0 - np.abs(sy), 0.0, 1.0) ** 1.5
            glint = np.exp(-(((sx + 0.32) / 0.24) ** 2 + ((sz - 0.34) / 0.24) ** 2 + ((sy + 0.76) / 0.36) ** 2))
            base = np.array([0.60, 0.90, 0.22], dtype=np.float32)
            hi = np.array([0.96, 1.00, 0.86], dtype=np.float32)
            col = base[None, None, :] * (1.0 - 0.55 * rim[:, :, None]) + hi[None, None, :] * (0.55 * rim[:, :, None])
            col = col * (1.0 - 0.85 * glint[:, :, None]) + np.array([1.0, 1.0, 1.0]) * (0.85 * glint[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.04
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(col * (0.28 + 0.50 * glint[:, :, None]), 0.0, 0.82)

        elif rect.role == "eye_bloodshot":
            phi = (1.0 - lv) * math.pi
            theta = (lu - 0.5) * 2.0 * math.pi
            sx = np.sin(phi) * np.sin(theta)
            sy = -np.sin(phi) * np.cos(theta)
            sz = np.cos(phi)

            front = np.clip(-sy, 0.0, 1.0)
            r_gaze = np.sqrt(sx * sx + sz * sz)
            ang = np.arctan2(sz, sx)

            sclera = np.array([0.93, 0.90, 0.78], dtype=np.float32)
            sclera_tint = np.array([0.74, 0.76, 0.44], dtype=np.float32)
            edge_t = np.clip((r_gaze - 0.62) / 0.36, 0.0, 1.0)
            col = sclera[None, None, :] * (1.0 - 0.55 * edge_t[:, :, None]) + sclera_tint[None, None, :] * (0.55 * edge_t[:, :, None])

            v_wave = np.sin(ang * 7.0 + 1.8 * np.sin(r_gaze * 16.0 + idx * 1.3))
            v_wave2 = np.sin(ang * 13.0 - 2.2 * np.cos(r_gaze * 19.0 + idx))
            veins = (np.exp(-((v_wave / 0.09) ** 2)) + 0.65 * np.exp(-((v_wave2 / 0.07) ** 2)))
            vein_zone = _sigmoid((r_gaze - 0.42) * 14.0) * _sigmoid((0.92 - r_gaze) * 10.0)
            vein_m = np.clip(veins * vein_zone * 0.78, 0.0, 0.85)
            vein_col = np.array([0.76, 0.16, 0.10], dtype=np.float32)
            col = col * (1.0 - vein_m[:, :, None]) + vein_col[None, None, :] * vein_m[:, :, None]

            iris_mask = _sigmoid((0.40 - r_gaze) * 32.0) * (front > 0.1).astype(np.float32)
            limbal = np.exp(-(((r_gaze - 0.38) / 0.038) ** 2)) * iris_mask
            fibers = 0.5 + 0.5 * np.sin(ang * 22.0 + 2.5 * np.sin(ang * 6.0))
            iris_lo = np.array([0.24, 0.44, 0.08], dtype=np.float32)
            iris_hi = np.array([0.52, 0.72, 0.14], dtype=np.float32)
            iris_col = iris_lo[None, None, :] * (1.0 - fibers[:, :, None]) + iris_hi[None, None, :] * fibers[:, :, None]
            iris_col = iris_col * (1.0 - 0.72 * limbal[:, :, None]) + np.array([0.06, 0.12, 0.03]) * (0.72 * limbal[:, :, None])
            col = col * (1.0 - iris_mask[:, :, None]) + iris_col * iris_mask[:, :, None]

            pupil_mask = _sigmoid((0.19 - r_gaze) * 42.0) * (front > 0.1).astype(np.float32)
            col = col * (1.0 - pupil_mask[:, :, None]) + np.array([0.015, 0.02, 0.015]) * pupil_mask[:, :, None]

            glint = np.exp(-(((sx + 0.11) / 0.085) ** 2 + ((sz - 0.13) / 0.085) ** 2)) * (front > 0.3)
            glint_s = np.clip((glint * 1.25 - 0.25) / 0.45, 0.0, 1.0)
            col = col * (1.0 - glint_s[:, :, None]) + np.array([1.0, 1.0, 1.0]) * glint_s[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.06
            orm[y0:y1, x0:x1, 2] = 0.03
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            emi[y0:y1, x0:x1] = np.clip(glint_s[:, :, None] * 0.65 + iris_col * (0.08 * iris_mask[:, :, None]), 0.0, 0.72)

        elif rect.role == "leather_boot":
            n1 = _smooth_noise_2d(lu, lv, seed=8900 + idx * 7, freq_u=7.0, freq_v=7.0)
            n2 = _smooth_noise_2d(lu, lv, seed=8950 + idx * 5, freq_u=18.0, freq_v=14.0)
            h_b = np.clip(0.60 * n1 + 0.40 * n2, 0.0, 1.0)

            l_hi = np.array([0.56, 0.38, 0.17], dtype=np.float32)
            l_mid = np.array([0.36, 0.23, 0.10], dtype=np.float32)
            l_lo = np.array([0.14, 0.09, 0.03], dtype=np.float32)
            col = l_mid[None, None, :] * (1.0 - 0.55 * h_b[:, :, None]) + l_hi[None, None, :] * (0.55 * h_b[:, :, None])

            if rect.name == "boot_leather_0":
                inner_dark = _sigmoid((lv - 0.76) * 24.0)
                col = col * (1.0 - 0.80 * inner_dark[:, :, None]) + l_lo[None, None, :] * (0.80 * inner_dark[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.76 + 0.24 * h_b, 0.70, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.64 - 0.14 * h_b, 0.46, 0.72)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_b, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("gold", "gold_coin"):
            n1 = _smooth_noise_2d(lu, lv, seed=9100 + idx * 9, freq_u=8.0, freq_v=8.0)
            h_g = np.clip(0.65 * n1 + 0.35 * _smooth_noise_2d(lu, lv, seed=9150 + idx, freq_u=16.0, freq_v=16.0), 0.0, 1.0)

            gold_hi = np.array([1.00, 0.86, 0.22], dtype=np.float32)
            gold_mid = np.array([0.88, 0.68, 0.14], dtype=np.float32)
            gold_lo = np.array([0.52, 0.36, 0.06], dtype=np.float32)
            col = gold_mid[None, None, :] * (1.0 - 0.58 * h_g[:, :, None]) + gold_hi[None, None, :] * (0.58 * h_g[:, :, None])

            if rect.role == "gold_coin":
                rim_ring = np.exp(-(((lv - 0.22) / 0.05) ** 2)) + np.exp(-(((lv - 0.78) / 0.05) ** 2))
                col = col * (1.0 - 0.32 * np.clip(rim_ring, 0.0, 1.0)[:, :, None]) + gold_lo[None, None, :] * (0.32 * np.clip(rim_ring, 0.0, 1.0)[:, :, None])
                h_g = np.clip(h_g + 0.30 * rim_ring, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = np.clip(0.24 - 0.06 * h_g, 0.16, 0.30)
            orm[y0:y1, x0:x1, 2] = 0.92
            nrm[y0:y1, x0:x1] = _height_to_normal(h_g, strength=1.6)
            emi[y0:y1, x0:x1] = np.clip(col * 0.07, 0.0, 0.11)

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
# Single OPAQUE PBR Material (M_Jellykeep)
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
    nrm_node.inputs["Strength"].default_value = 0.80
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.68

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Color + Rec.709 Grayscale 2x5)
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

    world = bpy.data.worlds.new("Jellykeep_Studio")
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
    bg_env.inputs["Color"].default_value = (0.44, 0.46, 0.42, 1.0)
    bg_env.inputs["Strength"].default_value = 0.65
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.15, 2.25), t, 160.0, 1.3, (1.0, 1.0, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.55), t,  92.0, 1.8, (0.95, 0.99, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.30, 1.95), t, 130.0, 1.6, (0.98, 1.00, 0.92))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  90.0, 1.6, (0.96, 1.00, 0.94))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="jellykeep_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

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

    im_3q = render_view("portrait_3q", (-0.52, -1.85, 0.88), (0.0, 0.0, 0.46), lens=48.0)
    im_front = render_view("front", (0.0, -1.98, 0.54), (0.0, 0.0, 0.47), lens=48.0)
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.88), (0.0, 0.0, 0.46), lens=48.0)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_objs = []
    for o in list(bpy.data.objects):
        if o.type == "MESH" and o.name in ("jellykeep", "jellykeep_shell"):
            orig_objs.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert len(orig_objs) >= 1, "Could not find jellykeep in collectibles.glb"

    all_vs = [Vector(v.co) for o in orig_objs for v in o.data.vertices]
    bmin = Vector((min(v.x for v in all_vs), min(v.y for v in all_vs), min(v.z for v in all_vs)))
    bmax = Vector((max(v.x for v in all_vs), max(v.y for v in all_vs), max(v.z for v in all_vs)))
    sc = max(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z)
    cx, cy = 0.5 * (bmin.x + bmax.x), 0.5 * (bmin.y + bmax.y)
    for o in orig_objs:
        for v in o.data.vertices:
            v.co = Vector(((v.co.x - cx) / sc, (v.co.y - cy) / sc, (v.co.z - bmin.z) / sc))
        o.data.update()
        o.name = "orig_" + o.name

    existing = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.data.objects if o not in existing and o.type == "MESH"]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.58
    for o in orig_objs:
        o.location = (-X_SEP, 0.0, CART_DECK_Z)
        o.rotation_euler = (0.0, 0.0, 0.0)
        o.scale = (1.0, 1.0, 1.0)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, 0.0)
    new_obj.scale = (1.0, 1.0, 1.0)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.95, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.92))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.90), vfov_deg=75.0)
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
        for txt, cx_i in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx_i - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(20, 28, 16), outline=(144, 210, 68))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 255, 232), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_COMBINED_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (jellykeep.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched Portrait 3/4", im_3q, to_rec709_luma(im_3q)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 26, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(28, 42, 18))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(144, 214, 62), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIG_COMBINED_TRIS) * 100.0
    draw.text(
        (16, 10),
        f"Jellykeep (jellykeep, Gallery #88, Gloop Lab Island) — {tri_count:,} tris (-{red_pct:.1f}%) · 1 OPAQUE PBR · 4×1K",
        fill=(246, 255, 232), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(196, 224, 166), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 106, 28), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 58), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(246, 255, 232, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 48, 24))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(240, 252, 226), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(102, 138, 62), width=1)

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

    print("[1/6] Building clean low-poly Jellykeep mesh...")
    obj, atlas, shells_info = build_jellykeep_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 GLB...")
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
        "display_name": "Jellykeep",
        "gallery_source": "#88",
        "department": "Gloop Lab Island",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "replaces_transparent_shell": True,
        "replaces_shell_id": "jellykeep_shell",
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
        "comparison_vs_collectibles_glb": {
            "original_combined_triangles": ORIG_COMBINED_TRIS,
            "original_inner_triangles": ORIG_INNER_TRIS,
            "original_shell_triangles": ORIG_SHELL_TRIS,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct": round((1.0 - preflight_json["triangles"] / float(ORIG_COMBINED_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIG_COMBINED_DIMS,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, preflight_json["triangles"])
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"] or cs_proc.returncode != 0:
        print("WARNING: Preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
