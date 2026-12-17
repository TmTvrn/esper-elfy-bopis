#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Nebulurk (nebulurk, Gallery #148, Starline)
Whimsical cosmic manta-ghost creature with a smooth bulbous nebula-swirled dome head,
THREE luminous golden-cream upward-curved crescent-moon eyes, a wide mischievous glowing
crescent grin, two graceful 3-point scalloped cosmic bat/manta wings bearing swirling golden
spiral galaxies & glowing stardust rims, and a fluid S-curved cosmic ghost tail grounding
cleanly on Z=0.0!

Builds a clean, faithful, low-poly OPAQUE GLB replacement for nebulurk:
  - Target budget: ~2,000-2,700 tris (cleaner & ~28% lighter than 2,986 raw/packed tris!)
  - 1 OPAQUE PBR material (M_Nebulurk), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=16px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "nebulurk"
  - Extras: {"model": "nebulurk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — zero repeated edge directions / consistent winding!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/nebulurk"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/nebulurk.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "nebulurk"
ASSET_NAME = "nebulurk"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Nebulurk"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 2986
ORIG_PACKED_TRIS = 2986
ORIG_DIMS_BLENDER = [1.0, 0.594, 0.7911]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >=16px Gutters for 6px Dilation)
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


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Verified Outward Winding & Zero Repeated Edge Directions!)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        """Assert EVERY undirected edge has exactly 2 incident faces with OPPOSITE edge directions!"""
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, smooth_flags: list[bool] | bool = True):
        self._verify_consistent_manifold(name, local_tris)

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

    def add_cosmic_head(self, name: str, role: str, center, radius: float, segs: int, rings: int,
                        rect: AtlasRect, scale_xyz=(1.18, 1.00, 0.88), rot_euler=(0.0, 0.0, 0.0)):
        """
        Smooth plump cosmic ghost-manta head dome with subtle wide cheeky jaw taper!
        UV: (lu=0.50, lv=0.50) points STRAIGHT -Y (front face)!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            # Subtle plump cheek fullness around lower front & gentle domed crown (matching nebulurk.jpg!)
            cheek = 1.0 + 0.08 * math.exp(-((p.z + 0.12) / 0.36) ** 2) * max(0.0, -p.y)
            q = Vector((p.x * radius * sx * cheek, p.y * radius * sy * cheek, p.z * radius * sz))
            return c + (R @ q)

        verts = [xf(Vector((0.0, 0.0, 1.0))), xf(Vector((0.0, 0.0, -1.0)))]
        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                row.append(len(verts))
                verts.append(xf(Vector((sp * math.cos(theta), sp * math.sin(theta), cp))))
            ring_ids.append(row)

        tris, uvs = [], []
        v_top, v_r1 = 0.98, 0.98 - 0.96 / rings
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((0.5 * (u0 + u1), v_top), (u0, v_r1), (u1, v_r1)))

        for r in range(rings - 2):
            va = 0.98 - 0.96 * ((r + 1) / rings)
            vb = 0.98 - 0.96 * ((r + 2) / rings)
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last, v_bot = 0.02 + 0.96 / rings, 0.02
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (0.5 * (u0 + u1), v_bot), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_loft_tube(self, name: str, role: str, points: list, radii_xy: list,
                      segs: int, rect: AtlasRect, up_hint=(0.0, -1.0, 0.0),
                      smooth: bool = True, cap_scale: float = 0.68):
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                if t.length < 1e-6:
                    t = t2
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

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
        rx_s, ry_s = rxy[0]
        rm_s = 0.5 * (rx_s + ry_s)
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (rm_s * 0.65))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (rm_s * 0.34) + (n_s * (math.cos(th) * rx_s) + b_s * (math.sin(th) * ry_s)) * cap_scale
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + ni * (math.cos(th) * rxi) + bi * (math.sin(th) * ryi)
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        rx_e, ry_e = rxy[-1]
        rm_e = 0.5 * (rx_e + ry_e)
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (rm_e * 0.34) + (n_e * (math.cos(th) * rx_e) + b_e * (math.sin(th) * ry_e)) * cap_scale
            mid_e.append(len(verts)); verts.append(p)
        rings_idx.append(mid_e)

        apex_end = len(verts)
        verts.append(pts[-1] + t_e * (rm_e * 0.65))

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris, uvs = [], []

        u_r0 = 0.02 + 0.96 * (1.0 / total_steps)
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.02, 0.5 * (v0 + v1)), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua, ub = 0.02 + 0.96 * ((r + 1) / total_steps), 0.02 + 0.96 * ((r + 2) / total_steps)
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
                tris.append((ra[j], ra[jn], rb[jn])); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((ra[j], rb[jn], rb[j])); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = 0.02 + 0.96 * (total_rings / total_steps)
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1 = 0.02 + 0.96 * (j / segs), 0.02 + 0.96 * ((j + 1) / segs)
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (0.98, 0.5 * (v0 + v1))))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_cosmic_wing(self, name: str, side: int, rect: AtlasRect, nu: int = 16, nv: int = 6):
        """
        Graceful 3-point scalloped cosmic bat/manta wing with smooth 3D airfoil thickness,
        gentle billow camber, guaranteed outward manifold winding, and ZERO repeated edge directions!
        Built canonically on +X, mirrored to -X when side < 0 (volume flip handled by _add_shell).
        UV layout:
          Front face (-Y): lu in [0.02, 0.48], lv in [0.06, 0.94]
          Back  face (+Y): lu in [0.52, 0.98], lv in [0.06, 0.94]
          Perimeter rims mapped cleanly inside [0.01..0.05] & [0.95..0.99] so stardust rim-glow wraps cleanly!
        """
        # Smooth control curves along tu in [0..1] (0 = deeply embedded shoulder root, 1 = graceful wingtip!)
        tu_knots = np.array([0.00, 0.14, 0.28, 0.42, 0.54, 0.68, 0.82, 0.94, 1.00])
        # High arched bat-wing leading edge sweeping gracefully out & slightly down to pointed tip!
        z_top_k  = np.array([0.525, 0.548, 0.585, 0.598, 0.582, 0.548, 0.498, 0.436, 0.402])
        # Iconic 2-arch / 3-point scalloped trailing edge (inner lobe -> swooping middle point -> outer arch -> wingtip!)
        z_bot_k  = np.array([0.365, 0.340, 0.362, 0.312, 0.205, 0.308, 0.364, 0.382, 0.382])
        # Gentle horizontal sweep & outer flare (x from +0.065 inside body -> +0.505 wingtip!)
        x_k      = np.array([0.065, 0.145, 0.228, 0.302, 0.358, 0.412, 0.458, 0.490, 0.505])
        # Graceful backward & undulating billow sweep in Y!
        y_mid_k  = np.array([-0.015, 0.004, 0.032, 0.052, 0.042, 0.068, 0.102, 0.132, 0.146])

        verts = []
        front_grid, back_grid = [], []

        for iv in range(nv + 1):
            tv = iv / nv  # 0 = scalloped lower edge, 1 = arched upper leading edge
            row_f, row_b = [], []
            for iu in range(nu + 1):
                tu = iu / nu
                x = float(np.interp(tu, tu_knots, x_k))
                zt = float(np.interp(tu, tu_knots, z_top_k))
                zb = float(np.interp(tu, tu_knots, z_bot_k))
                ym = float(np.interp(tu, tu_knots, y_mid_k))

                # Subtle graceful wing camber (curved forward along upper leading ridge, trailing backward at scalloped tips!)
                z = zb + (zt - zb) * tv
                camber_y = -0.024 * math.sin(tv * math.pi) * (0.35 + 0.65 * math.sin(tu * math.pi))
                # Soft bat-wing lobe wave at mid-span for sculptural depth
                lobe_y = 0.018 * (1.0 - tv) * math.sin(tu * math.pi * 2.4)
                y_c = ym + camber_y + lobe_y

                # Smooth fleshy-cosmic airfoil half-thickness (thick at root 0.038 -> crisp glowing edge 0.0085, NEVER zero!)
                t_root = 1.0 - 0.72 * (tu ** 0.85)
                t_prof = 0.42 + 0.58 * math.sin(tv * math.pi)
                half_t = max(0.0085, 0.038 * t_root * t_prof)

                pf = Vector((side * x, y_c - half_t, z))
                pb = Vector((side * x, y_c + half_t, z))
                row_f.append(len(verts)); verts.append(pf)
                row_b.append(len(verts)); verts.append(pb)
            front_grid.append(row_f)
            back_grid.append(row_b)

        tris, uvs, sm = [], [], []

        # Front face (-Y outward normal for side=+1)
        for iv in range(nv):
            va = 0.06 + (iv / nv) * 0.88
            vb = 0.06 + ((iv + 1) / nv) * 0.88
            for iu in range(nu):
                ua = 0.02 + (iu / nu) * 0.45
                ub = 0.02 + ((iu + 1) / nu) * 0.45
                a, b, cc, d = front_grid[iv][iu], front_grid[iv][iu + 1], front_grid[iv + 1][iu + 1], front_grid[iv + 1][iu]
                tris.append((a, b, cc)); uvs.append(((ua, va), (ub, va), (ub, vb))); sm.append(True)
                tris.append((a, cc, d)); uvs.append(((ua, va), (ub, vb), (ua, vb))); sm.append(True)

        # Back face (+Y outward normal for side=+1)
        for iv in range(nv):
            va = 0.06 + (iv / nv) * 0.88
            vb = 0.06 + ((iv + 1) / nv) * 0.88
            for iu in range(nu):
                ua = 0.52 + (iu / nu) * 0.45
                ub = 0.52 + ((iu + 1) / nu) * 0.45
                a, b, cc, d = back_grid[iv][iu], back_grid[iv][iu + 1], back_grid[iv + 1][iu + 1], back_grid[iv + 1][iu]
                tris.append((a, cc, b)); uvs.append(((ua, va), (ub, vb), (ub, va))); sm.append(True)
                tris.append((a, d, cc)); uvs.append(((ua, va), (ua, vb), (ub, vb))); sm.append(True)

        # Top leading edge cap (tv=nv, +Z outward — flat shaded to prevent opposing corner normals on thin rim!)
        for iu in range(nu):
            ua = 0.02 + (iu / nu) * 0.45
            ub = 0.02 + ((iu + 1) / nu) * 0.45
            f0, f1 = front_grid[nv][iu], front_grid[nv][iu + 1]
            b0, b1 = back_grid[nv][iu], back_grid[nv][iu + 1]
            tris.append((f0, f1, b1)); uvs.append(((ua, 0.95), (ub, 0.95), (ub, 0.99))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((ua, 0.95), (ub, 0.99), (ua, 0.99))); sm.append(False)

        # Bottom scalloped trailing edge cap (tv=0, -Z outward — flat shaded crisp stardust rim!)
        for iu in range(nu):
            ua = 0.02 + (iu / nu) * 0.45
            ub = 0.02 + ((iu + 1) / nu) * 0.45
            f0, f1 = front_grid[0][iu], front_grid[0][iu + 1]
            b0, b1 = back_grid[0][iu], back_grid[0][iu + 1]
            tris.append((f0, b1, f1)); uvs.append(((ua, 0.05), (ub, 0.01), (ub, 0.05))); sm.append(False)
            tris.append((f0, b0, b1)); uvs.append(((ua, 0.05), (ua, 0.01), (ub, 0.01))); sm.append(False)

        # Root cap (tu=0, embedded deep inside body)
        for iv in range(nv):
            va = 0.06 + (iv / nv) * 0.88
            vb = 0.06 + ((iv + 1) / nv) * 0.88
            f0, f1 = front_grid[iv][0], front_grid[iv + 1][0]
            b0, b1 = back_grid[iv][0], back_grid[iv + 1][0]
            tris.append((f0, f1, b1)); uvs.append(((0.48, va), (0.48, vb), (0.51, vb))); sm.append(False)
            tris.append((f0, b1, b0)); uvs.append(((0.48, va), (0.51, vb), (0.51, va))); sm.append(False)

        # Outer wingtip cap (tu=nu, flat shaded crisp glowing tip!)
        for iv in range(nv):
            va = 0.06 + (iv / nv) * 0.88
            vb = 0.06 + ((iv + 1) / nv) * 0.88
            f0, f1 = front_grid[iv][nu], front_grid[iv + 1][nu]
            b0, b1 = back_grid[iv][nu], back_grid[iv + 1][nu]
            tris.append((f0, b1, f1)); uvs.append(((0.975, va), (0.995, vb), (0.975, vb))); sm.append(False)
            tris.append((f0, b0, b1)); uvs.append(((0.975, va), (0.995, va), (0.995, vb))); sm.append(False)

        self._add_shell(name, "cosmic_wing", verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Nebulurk (nebulurk) Geometry + High-Density 4-Island UV Atlas (>=16px Gutters!)
# ---------------------------------------------------------------------------
def build_nebulurk_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === ULTRA-HIGH-TEXEL-DENSITY 4-ISLAND COSMIC UV ATLAS (>=18px Gutters for 6px Dilation!) ===
    # Huge head island (~540 x 490 px) for razor-sharp 3 crescent eyes, wide grin & crown spiral galaxy!
    r_head   = reg(AtlasRect("head",      "cosmic_head", 0.014, 0.506, 0.556, 0.986))
    r_tail   = reg(AtlasRect("body_tail", "cosmic_tail", 0.576, 0.506, 0.986, 0.986))
    r_wing_l = reg(AtlasRect("wing_l",    "cosmic_wing", 0.014, 0.014, 0.490, 0.486, {"side": -1}))
    r_wing_r = reg(AtlasRect("wing_r",    "cosmic_wing", 0.510, 0.014, 0.986, 0.486, {"side":  1}))

    # -----------------------------------------------------------------------
    # 1. PLUMP ROUNDED COSMIC GHOST-MANTA HEAD (Facing -Y!)
    # -----------------------------------------------------------------------
    mb.add_cosmic_head("head", "cosmic_head",
                       center=(0.000, -0.055, 0.618), radius=0.192,
                       segs=26, rings=16, rect=r_head,
                       scale_xyz=(1.18, 1.00, 0.88),
                       rot_euler=(math.radians(-6.0), 0.0, 0.0))

    # -----------------------------------------------------------------------
    # 2. FLUID S-CURVED COSMIC GHOST TORSO & WISPY TAIL (Grounded cleanly on Z=0.0!)
    # -----------------------------------------------------------------------
    # Sweeps seamlessly out of lower head down through cosmic belly into graceful S-curve curl!
    tail_pts = [
        ( 0.000, -0.045, 0.585),  # deeply anchored inside head!
        ( 0.000, -0.028, 0.490),  # neck/chest transition
        (-0.012, -0.005, 0.405),  # plump cosmic chest/belly
        (-0.048,  0.022, 0.325),  # upper S-bend sweeping smoothly left
        (-0.105,  0.036, 0.258),  # sweeping mid-tail curve
        (-0.148,  0.025, 0.198),  # wide left S-loop
        (-0.145, -0.002, 0.138),  # curling gracefully back under
        (-0.105, -0.020, 0.085),  # lower whip curve
        (-0.068, -0.016, 0.042),  # tapering cosmic wisp
        (-0.072, -0.006, 0.012),  # grounded curly tail tip (touches Z=0.0 after normalization!)
    ]
    tail_rad = [
        (0.118, 0.108),
        (0.112, 0.100),
        (0.104, 0.092),
        (0.088, 0.078),
        (0.072, 0.064),
        (0.056, 0.048),
        (0.042, 0.036),
        (0.030, 0.026),
        (0.020, 0.018),
        (0.011, 0.011),
    ]
    mb.add_loft_tube("body_tail", "cosmic_tail", tail_pts, tail_rad,
                     segs=14, rect=r_tail, up_hint=(0.0, -1.0, 0.0), smooth=True, cap_scale=0.68)

    # -----------------------------------------------------------------------
    # 3. TWO GRACEFUL 3-POINT SCALLOPED COSMIC BAT/MANTA WINGS!
    # -----------------------------------------------------------------------
    mb.add_cosmic_wing("wing_l", side=-1, rect=r_wing_l, nu=16, nv=6)
    mb.add_cosmic_wing("wing_r", side=1,  rect=r_wing_r, nu=16, nv=6)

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
# Procedural 4 x 1024x1024 Deep-Space Spiral-Galaxy, Nebula & Crescent-Eye PBR Painter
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
            0.5 * np.sin(2 * math.pi * fu * u + p1) * np.cos(2 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2 * math.pi * (fu * u + fv * v) + p3) * np.sin(2 * math.pi * (fu * u - fv * v) + p4)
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


def _height_to_normal(height: np.ndarray, strength: float = 1.2) -> np.ndarray:
    gx = np.zeros_like(height)
    gy = np.zeros_like(height)
    gx[:, 1:-1] = (height[:, 2:] - height[:, :-2]) * 0.5
    gy[1:-1, :] = (height[2:, :] - height[:-2, :]) * 0.5
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def _add_spiral_galaxy(col, em_acc, u, v, cx, cy, rx, ry, ang_deg, spin=5.5,
                       core_rgb=(1.0, 0.90, 0.68), arm_rgb=(0.92, 0.52, 0.96), intensity=1.0):
    ang = math.radians(ang_deg)
    ca, sa = math.cos(ang), math.sin(ang)
    du = u - cx
    dv = v - cy
    gx = (du * ca + dv * sa) / max(1e-5, rx)
    gy = (-du * sa + dv * ca) / max(1e-5, ry)
    rad = np.sqrt(gx * gx + gy * gy)
    th = np.arctan2(gy, gx)

    # Blazing elliptical galactic nucleus + twin logarithmic spiral arms!
    core = np.exp(-((rad / 0.24) ** 2))
    disk = np.exp(-((rad / 0.85) ** 2))
    arms = (0.5 + 0.5 * np.cos(2.0 * th - spin * np.log(rad + 0.10))) ** 2.2
    arm_glow = disk * arms * np.clip(rad / 0.16, 0.0, 1.0)

    c_core = np.array(core_rgb, dtype=np.float32)[None, None, :]
    c_arm = np.array(arm_rgb, dtype=np.float32)[None, None, :]
    add_c = intensity * (0.95 * core[:, :, None] * c_core + 0.72 * arm_glow[:, :, None] * c_arm)
    col[:] = np.clip(col + add_c, 0.0, 1.0)
    em_acc[:] = np.clip(em_acc + add_c * 0.88, 0.0, 1.0)


def _add_starfield(col, em_acc, u, v, seed=0, n_stars=220, n_flares=6, scale_u=1.0):
    rng = np.random.default_rng(seed)
    # Pinpoint twinkling cosmic stars
    for _ in range(n_stars):
        su = float(rng.uniform(0.03, 0.97))
        sv = float(rng.uniform(0.03, 0.97))
        sr = float(rng.uniform(0.0022, 0.0055))
        br = float(rng.uniform(0.45, 1.0))
        tint_idx = int(rng.integers(0, 3))
        tint = [(1.0, 0.98, 0.92), (0.68, 0.86, 1.0), (1.0, 0.82, 0.96)][tint_idx]
        d2 = (((u - su) * scale_u) ** 2 + (v - sv) ** 2) / (sr * sr)
        st = br * np.exp(-d2)
        c_st = np.array(tint, dtype=np.float32)[None, None, :] * st[:, :, None]
        col[:] = np.clip(col + c_st, 0.0, 1.0)
        em_acc[:] = np.clip(em_acc + c_st * 0.90, 0.0, 1.0)

    # Luminous 4-point diffraction star-flares (iconic sapphire-cyan & gold flares from nebulurk.jpg!)
    for fi in range(n_flares):
        fu = float(rng.uniform(0.10, 0.90))
        fv = float(rng.uniform(0.12, 0.88))
        dx = np.abs(u - fu) * scale_u
        dy = np.abs(v - fv)
        core = np.exp(-((dx / 0.010) ** 2 + (dy / 0.010) ** 2))
        spike_h = np.exp(-(dx / 0.045) - (dy / 0.0045))
        spike_v = np.exp(-(dy / 0.045) - (dx / 0.0045))
        flare = np.clip(core + 0.72 * np.maximum(spike_h, spike_v), 0.0, 1.2)
        tint = (0.55, 0.82, 1.0) if fi % 2 == 0 else (1.0, 0.92, 0.72)
        c_fl = np.array(tint, dtype=np.float32)[None, None, :] * flare[:, :, None]
        col[:] = np.clip(col + c_fl * 0.95, 0.0, 1.0)
        em_acc[:] = np.clip(em_acc + c_fl * 0.92, 0.0, 1.0)


def _nebula_base(lu, lv, seed=0):
    """Rich deep cosmic indigo -> luminous violet-magenta -> electric sapphire nebula backdrop!"""
    n1 = _smooth_noise_2d(lu, lv, seed=seed + 1, freq_u=3.5, freq_v=3.5, octaves=4)
    n2 = _smooth_noise_2d(lu, lv, seed=seed + 17, freq_u=7.5, freq_v=7.5, octaves=4)
    n3 = _smooth_noise_2d(lu, lv, seed=seed + 33, freq_u=16.0, freq_v=16.0, octaves=3)

    INDIGO   = np.array([0.075, 0.055, 0.215], dtype=np.float32)
    VIOLET   = np.array([0.360, 0.145, 0.585], dtype=np.float32)
    MAGENTA  = np.array([0.720, 0.265, 0.740], dtype=np.float32)
    SAPPHIRE = np.array([0.185, 0.440, 0.900], dtype=np.float32)

    w_vio = np.clip((n1 - 0.20) / 0.55, 0.0, 1.0)
    w_mag = np.clip((n2 - 0.40) / 0.42, 0.0, 1.0) * w_vio
    w_sap = np.clip((0.54 - n1) / 0.34, 0.0, 1.0) * np.clip((n2 - 0.36) / 0.40, 0.0, 1.0)

    col = INDIGO[None, None, :] * (1.0 - w_vio[:, :, None]) + VIOLET[None, None, :] * w_vio[:, :, None]
    col = col * (1.0 - 0.70 * w_mag[:, :, None]) + MAGENTA[None, None, :] * (0.70 * w_mag[:, :, None])
    col = col * (1.0 - 0.68 * w_sap[:, :, None]) + SAPPHIRE[None, None, :] * (0.68 * w_sap[:, :, None])
    # Dreamy inner cosmic luminescence (matching nebulurk.jpg's glowing nebula glow!)
    em = col * (0.24 + 0.28 * w_mag[:, :, None] + 0.24 * w_sap[:, :, None])
    return col, em, 0.55 * n2 + 0.45 * n3


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), np.array([0.11, 0.06, 0.24], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.40
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    GOLD_STAR = np.array([1.00, 0.94, 0.78], dtype=np.float32)
    PEACH_RIM = np.array([1.00, 0.80, 0.62], dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "cosmic_head":
            # === PLUMP COSMIC NEBULA HEAD: CROWN SPIRAL GALAXY, 3 CRESCENT EYES & WIDE GLOWING GRIN! ===
            col, em, h_neb = _nebula_base(lu, lv, seed=10)

            # Deep velvety dark-indigo face mask right around eyes/grin so golden crescents POP with max contrast!
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            face_dark = np.exp(-((dx / 0.36) ** 2 + ((dy - 0.02) / 0.23) ** 2))
            col = col * (1.0 - 0.54 * face_dark[:, :, None]) + np.array([0.055, 0.040, 0.175], dtype=np.float32)[None, None, :] * (0.54 * face_dark[:, :, None])
            em = em * (1.0 - 0.52 * face_dark[:, :, None])

            # Hero swirling golden-white spiral galaxy clearly visible on upper forehead crown (cy=0.73)!
            _add_spiral_galaxy(col, em, lu, lv, cx=0.50, cy=0.73, rx=0.115, ry=0.095, ang_deg=-18.0,
                               spin=5.8, core_rgb=(1.0, 0.93, 0.70), arm_rgb=(0.98, 0.58, 0.90), intensity=1.18)
            # Secondary magenta-sapphire galaxy swirl on back/side of dome
            _add_spiral_galaxy(col, em, lu, lv, cx=0.16, cy=0.62, rx=0.10, ry=0.09, ang_deg=25.0,
                               spin=5.2, core_rgb=(0.95, 0.86, 1.0), arm_rgb=(0.50, 0.78, 1.0), intensity=0.90)
            _add_starfield(col, em, lu, lv, seed=101, n_stars=260, n_flares=6, scale_u=2.0)

            # Iconic sapphire-cyan star-flare perched right between crown galaxy and center crescent eye!
            fx, fy = dx - 0.02, dy - 0.195
            f_core = np.exp(-((fx / 0.016) ** 2 + (fy / 0.014) ** 2))
            f_cross = np.maximum(np.exp(-np.abs(fx) / 0.06 - np.abs(fy) / 0.007),
                                 np.exp(-np.abs(fy) / 0.06 - np.abs(fx) / 0.007))
            star_c = np.array([0.55, 0.86, 1.0], dtype=np.float32)[None, None, :] * np.clip(f_core + 0.75 * f_cross, 0.0, 1.2)[:, :, None]
            col = np.clip(col + star_c, 0.0, 1.0)
            em = np.clip(em + star_c * 0.95, 0.0, 1.0)

            # === THREE LUMINOUS GOLDEN-CREAM UPWARD-CURVED CRESCENT-MOON EYES (⋃) ===
            def crescent_sdf(cx_e, cy_e, r_out, cut_dx, cut_dy, r_in):
                d_out = np.sqrt((dx - cx_e) ** 2 + (dy - cy_e) ** 2) - r_out
                d_in = np.sqrt((dx - (cx_e + cut_dx)) ** 2 + (dy - (cy_e + cut_dy)) ** 2) - r_in
                sdf = np.maximum(d_out, -d_in)
                fill = np.clip((0.004 - sdf) / 0.010, 0.0, 1.0)
                halo = np.exp(-((np.maximum(0.0, sdf) / 0.022) ** 2)) * 0.40
                return fill, halo

            cres_specs = [
                ( 0.000, 0.112, 0.072,  0.000, 0.036, 0.055),  # Center forehead crescent moon!
                (-0.205, 0.040, 0.062,  0.012, 0.032, 0.048),  # Left cheek crescent moon!
                ( 0.205, 0.040, 0.062, -0.012, 0.032, 0.048),  # Right cheek crescent moon!
            ]
            eyes_fill = np.zeros_like(lu)
            eyes_halo = np.zeros_like(lu)
            for spec in cres_specs:
                ef, eh = crescent_sdf(*spec)
                eyes_fill = np.maximum(eyes_fill, ef)
                eyes_halo = np.maximum(eyes_halo, eh)

            # === SLEEK MISCHIEVOUS GLOWING GOLDEN-CREAM CRESCENT GRIN (◡) ===
            smile_w = 0.275
            t_x = np.clip(np.abs(dx) / smile_w, 0.0, 1.25)
            y_center = -0.100 + 0.076 * (t_x ** 2)
            half_h = 0.022 * np.clip(1.0 - t_x ** 2, 0.0, 1.0) ** 0.78
            d_smile = np.abs(dy - y_center) - half_h
            d_smile = np.where(t_x < 1.02, d_smile, np.sqrt((np.abs(dx) - smile_w) ** 2 + (dy - (-0.024)) ** 2))
            smile_fill = np.clip((0.003 - d_smile) / 0.008, 0.0, 1.0)
            smile_halo = np.exp(-((np.maximum(0.0, d_smile) / 0.020) ** 2)) * 0.42

            upper_lip = np.exp(-(((dy - (y_center + half_h + 0.012)) / 0.010) ** 2)) * np.clip(1.0 - t_x, 0.0, 1.0)
            col = col * (1.0 - 0.55 * upper_lip[:, :, None])

            tot_fill = np.maximum(eyes_fill, smile_fill)
            tot_halo = np.maximum(eyes_halo, smile_halo)
            col = np.clip(col + PEACH_RIM[None, None, :] * tot_halo[:, :, None] * 0.52, 0.0, 1.0)
            col = col * (1.0 - tot_fill[:, :, None]) + GOLD_STAR[None, None, :] * tot_fill[:, :, None]
            em = np.clip(em + PEACH_RIM[None, None, :] * tot_halo[:, :, None] * 0.40, 0.0, 1.0)
            em = em * (1.0 - tot_fill[:, :, None]) + GOLD_STAR[None, None, :] * tot_fill[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = np.clip(0.40 - 0.14 * tot_fill, 0.24, 0.46)  # velvety celestial satin!
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(0.30 * h_neb - 0.35 * upper_lip, strength=0.9)
            emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

        elif rect.role == "cosmic_wing":
            # === SCALLOPED BAT/MANTA COSMIC WINGS: CRISP GOLDEN SPIRAL GALAXIES & STARDUST RIMS! ===
            col, em, h_neb = _nebula_base(lu, lv, seed=40 + idx * 19)

            # Crisp compact golden-white spiral galaxy spinning right in the heart of EACH wing membrane!
            _add_spiral_galaxy(col, em, lu, lv, cx=0.25, cy=0.46, rx=0.088, ry=0.145, ang_deg=24.0,
                               spin=6.2, core_rgb=(1.0, 0.92, 0.68), arm_rgb=(0.98, 0.60, 0.92), intensity=1.18)
            _add_spiral_galaxy(col, em, lu, lv, cx=0.75, cy=0.46, rx=0.088, ry=0.145, ang_deg=-24.0,
                               spin=6.2, core_rgb=(1.0, 0.92, 0.68), arm_rgb=(0.98, 0.60, 0.92), intensity=1.12)
            _add_starfield(col, em, lu, lv, seed=210 + idx * 17, n_stars=220, n_flares=6, scale_u=1.0)

            # Radiant warm peach-gold stardust rim tracing the entire scalloped trailing edge & wingtips!
            bot_rim = np.clip((0.15 - lv) / 0.12, 0.0, 1.0) ** 1.4
            top_rim = np.clip((lv - 0.88) / 0.10, 0.0, 1.0) ** 1.6 * 0.50
            tip_rim = (np.clip((lu - 0.41) / 0.07, 0.0, 1.0) * np.clip((0.50 - lu) / 0.03, 0.0, 1.0)
                       + np.clip((lu - 0.91) / 0.07, 0.0, 1.0)) ** 1.3
            rim_glow = np.clip(bot_rim + top_rim + 0.85 * tip_rim, 0.0, 1.0)

            col = col * (1.0 - 0.76 * rim_glow[:, :, None]) + PEACH_RIM[None, None, :] * (0.76 * rim_glow[:, :, None])
            em = np.clip(em + PEACH_RIM[None, None, :] * (0.70 * rim_glow[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.10 * rim_glow, 0.30, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_neb, strength=0.8)
            emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

        elif rect.role == "cosmic_tail":
            # === S-CURVED COSMIC GHOST TORSO & WISPY STARDUST TAIL (lu=0 top -> lu=1 curling tip!) ===
            col, em, h_neb = _nebula_base(lu, lv, seed=80)

            _add_spiral_galaxy(col, em, lu, lv, cx=0.30, cy=0.50, rx=0.11, ry=0.13, ang_deg=-20.0,
                               spin=5.4, core_rgb=(0.82, 0.96, 1.0), arm_rgb=(0.45, 0.74, 1.0), intensity=1.10)
            _add_spiral_galaxy(col, em, lu, lv, cx=0.62, cy=0.48, rx=0.10, ry=0.12, ang_deg=18.0,
                               spin=5.2, core_rgb=(1.0, 0.90, 0.66), arm_rgb=(0.95, 0.52, 0.88), intensity=1.05)
            _add_starfield(col, em, lu, lv, seed=310, n_stars=200, n_flares=5, scale_u=1.0)

            tip_t = np.clip((lu - 0.82) / 0.16, 0.0, 1.0) ** 1.4
            col = col * (1.0 - 0.78 * tip_t[:, :, None]) + PEACH_RIM[None, None, :] * (0.78 * tip_t[:, :, None])
            em = np.clip(em + PEACH_RIM[None, None, :] * (0.72 * tip_t[:, :, None]), 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.96
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.10 * tip_t, 0.30, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.02
            nrm[y0:y1, x0:x1] = _height_to_normal(h_neb, strength=0.8)
            emi[y0:y1, x0:x1] = np.clip(em, 0.0, 1.0)

    albedo_path = TEX_DIR / f"{ASSET_NAME}_albedo.png"
    orm_path = TEX_DIR / f"{ASSET_NAME}_orm.png"
    normal_path = TEX_DIR / f"{ASSET_NAME}_normal.png"
    emissive_path = TEX_DIR / f"{ASSET_NAME}_emissive.png"

    def save_rgb(arr, path):
        u8 = np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, format="PNG")

    save_rgb(alb, albedo_path)
    save_rgb(orm, orm_path)
    save_rgb(nrm, normal_path)
    save_rgb(emi, emissive_path)
    return albedo_path, orm_path, normal_path, emissive_path


# ---------------------------------------------------------------------------
# Single OPAQUE PBR Material (M_Nebulurk)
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
    nrm_node.inputs["Strength"].default_value = 0.65
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.45

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (2x5 Color + Rec.709 Grayscale)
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

    world = bpy.data.worlds.new("Nebulurk_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.43, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.40)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.80, -2.20, 2.05), t, 155.0, 1.6, (1.0, 0.99, 0.98))
    add_area_light("Fill_FR", ( 1.95, -1.90, 1.45), t, 110.0, 1.9, (0.97, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 140.0, 1.7, (1.0, 0.96, 0.98))
    add_area_light("Rim_BR",  ( 1.90,  1.65, 1.40), t, 105.0, 1.6, (0.95, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.18, 0.19, 0.18), roughness=0.82):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="nebulurk_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.40))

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

    # Matched 3/4 matching nebulurk.jpg (slightly left-front 3/4 view showing crown galaxy, 3 crescent eyes, scalloped wings & S-tail!)
    im_3q = render_view("matched_3q", (-0.65, -1.62, 0.54), (0.0, 0.0, 0.40), lens=50.0)
    # Front (-Y) straight-on view showcasing full wingspan, 3 crescent eyes & wide grin!
    im_front = render_view("front", (0.0, -1.78, 0.46), (0.0, 0.0, 0.40), lens=50.0)
    # Side/Back 3/4 showcasing 3D wing camber, swirling back galaxies & S-curved ghost tail!
    im_back_3q = render_view("side_back", (1.22, 1.28, 0.58), (0.0, 0.0, 0.40), lens=50.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 2,986t | RIGHT: New)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "nebulurk":
            orig_obj = o
            orig_obj.name = "orig_nebulurk"
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    HERO_SCALE = 0.92
    X_SEP = 0.58
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.85, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (3.1, 0.85, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (3.1, 0.05, 1.50), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.88))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.88), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(24, 18, 42), outline=(186, 134, 245))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 248, 240), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (nebulurk.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Face)", im_front, to_rec709_luma(im_front)),
        ("New — Side/Back 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (18, 16, 28))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 24, 54))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(186, 132, 248), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text((16, 10), f"Nebulurk (nebulurk, Gallery #148, Starline) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
              fill=(252, 248, 240), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(220, 212, 240), font=f_sub)

    row_meta = [
        ("COLOR", (86, 48, 136), 1),
        ("GRAYSCALE (Rec.709)", (58, 56, 64), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(250, 246, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(38, 28, 58))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(246, 242, 255), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(126, 94, 174), width=1)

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
    glb_path = OUT_DIR / f"{ASSET_NAME}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} cosmic manta-ghost mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_nebulurk_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print("[2/6] Painting 4 x 1024x1024 cosmic spiral-galaxy PBR textures (6px UV gutter dilation)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)

    print(f"[3/6] Assigning single OPAQUE PBR material ({MAT_NAME}) & exporting GLB...")
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
    )
    print(f"      Exported: {glb_path} ({glb_path.stat().st_size:,} bytes)")

    print("[4/6] Running check-sculpt.mjs, check-vendor-mesh.mjs & neon_preflight.py...")
    cs_res = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(["node", str(CHECK_VENDOR_MESH), str(glb_path)],
                            cwd=str(REPO_ROOT), capture_output=True, text=True)
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run([
        sys.executable, str(PREFLIGHT_SCRIPT), str(glb_path),
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES)
    ], cwd=str(REPO_ROOT), capture_output=True, text=True)
    pf_stdout = pf_res.stdout
    pf_data = json.loads(pf_stdout[pf_stdout.find("{"):])
    preflight_path.write_text(json.dumps(pf_data, indent=2) + "\n")
    passed = sum(1 for v in pf_data["checks"].values() if v)
    total = len(pf_data["checks"])
    print(f"      neon_preflight.py: {passed}/{total} checks passed (all_passed={pf_data['all_passed']})")
    for k, v in pf_data["checks"].items():
        if not v:
            print(f"        FAIL: {k}")

    print("[5/6] Writing metrics.json...")
    tri_count = int(pf_data["triangles"])
    red_raw = round((1.0 - tri_count / ORIG_RAW_TRIS) * 100.0, 2)
    red_packed = round((1.0 - tri_count / ORIG_PACKED_TRIS) * 100.0, 2)
    metrics = {
        "asset": ASSET_NAME,
        "model": MODEL_ID,
        "gallery_id": 148,
        "collection": "Starline",
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_data["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_data["raw_vertices"],
        "welded_1e5_vertices": pf_data["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_data["welded_topology"]["welded_shells"],
        "materials": pf_data["scene_counts"]["materials"],
        "material_names": [MAT_NAME],
        "alpha_modes": pf_data["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_data["welded_topology"],
        "normals": pf_data["normals"],
        "self_intersections": pf_data["self_intersections"],
        "assemblies": pf_data["assemblies"],
        "uvs": pf_data["uvs"],
        "preflight_all_passed": pf_data["all_passed"],
        "preflight_checks": pf_data["checks"],
        "file_size_bytes": pf_data["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_res.returncode,
            "stdout": cs_res.stdout.strip().splitlines(),
        },
        "check_vendor_mesh_mjs": {
            "exit_code": vm_res.returncode,
            "stdout": vm_res.stdout.strip().splitlines(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIG_RAW_TRIS,
            "original_packed_triangles": ORIG_PACKED_TRIS,
            "new_triangles": tri_count,
            "reduction_vs_raw_pct": red_raw,
            "reduction_vs_packed_pct": red_packed,
            "original_dims_blender_xyz": ORIG_DIMS_BLENDER,
            "new_dims_blender_xyz": pf_data["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not pf_data["all_passed"] or cs_res.returncode != 0 or vm_res.returncode != 0:
        print("WARNING: Some validation checks failed — inspect preflight.json & validator output!")
        sys.exit(1)


if __name__ == "__main__":
    main()
