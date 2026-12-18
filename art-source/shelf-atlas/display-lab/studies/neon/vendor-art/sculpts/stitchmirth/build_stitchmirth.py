#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Stitchmirth (`stitchmirth`, Gallery #198, Front20)

Hunched vintage stitched harlequin/clown doll with a tilted split-sewn face (soiled linen
cream with heavy-lidded sleepy eye on viewer's left vs dried-blood crimson with wide staring
eye and jagged grin on viewer's right, joined by bold X-stitches), huge 3D accordion-pleated
crimson-piped neck ruff, dark patched hunched vest, ballooning crimson-and-cream striped
bloomers, pleated ankle ruffs, curled-toe dark jester boots, and long spindly stitched arms
holding huge 5-fingered paddle hands poised mid-clap!

Builds a clean, faithful, single-draw-call OPAQUE PBR GLB replacement for `stitchmirth`:
  - Target budget: ~1,500–2,000 tris (cleaner & lighter than 2,057 raw tris in `scenery/loop.glb`!)
  - 1 OPAQUE PBR material (`M_Stitchmirth`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with clean 6px UV gutter dilation and >=15px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "stitchmirth"
  - Extras: {"model": "stitchmirth", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE mandatory validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (exit 0 — 0 inconsistent edges!)
      3. neon_preflight.py (12/12 PASS)
  - Renders mandatory 2x5 `proof_sheet.png` (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0m (Orig vs New)
"""

from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/stitchmirth"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/stitchmirth.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "stitchmirth"
ASSET_NAME = "stitchmirth"
DISPLAY_NAME = "Stitchmirth"
GALLERY_ID = 198
COLLECTION = "Front20"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Stitchmirth"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 2057
ORIG_MAX_M = 0.611
# Un-rotated-to-front dimensions of original loop.glb node (raw rotated bbox was [0.7247, 0.5855, 1.0])
ORIG_DIMS_BLENDER = [0.471, 0.788, 1.0]
TEX_SIZE = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Rectangle (Zero Overlaps, >=15px Gutters for 6px Dilation)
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
        uu = min(1.0, max(0.0, u))
        vv = min(1.0, max(0.0, v))
        return (self.u0 + uu * (self.u1 - self.u0), self.v0 + vv * (self.v1 - self.v0))


# ---------------------------------------------------------------------------
# Watertight Manifold Mesh Builder (Verified Outward Winding & Zero Inconsistent Edges)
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

    def _add_shell(
        self,
        name: str,
        role: str,
        local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect,
        smooth_flags: list[bool] | bool = True,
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

    def add_sphere(
        self,
        name: str,
        role: str,
        center,
        radius: float,
        segs: int,
        rings: int,
        rect: AtlasRect,
        scale_xyz=(1.0, 1.0, 1.0),
        rot_euler=(0.0, 0.0, 0.0),
        smooth: bool = True,
    ):
        """
        Watertight UV sphere with equator (lu=0.50, lv=0.50) facing straight -Y!
        lu < 0.50 -> -X (viewer's left), lu > 0.50 -> +X (viewer's right).
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        def xf(p: Vector) -> Vector:
            return c + (R @ Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz)))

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

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_pleated_ruff(
        self,
        name: str,
        role: str,
        center,
        r_in: float,
        r_out: float,
        thickness: float,
        n_pleats: int,
        wave_amp: float,
        scallop_amp: float,
        rect: AtlasRect,
        rot_euler=(0.0, 0.0, 0.0),
        scale_xyz=(1.0, 1.0, 1.0),
        cone_drop: float = 0.0,
        smooth: bool = False,
    ):
        """
        True 3D watertight accordion-pleated clown ruff built as a closed periodic 4-ring
        corrugated collar (topologically a torus -> 0 boundary edges, 0 self-intersections!).
        UV mapping:
          lu = 0..1 around the pleats (each 1/n_pleats cycle = ridge -> valley!)
          lv = 0.02..0.98 around the 4 cross-section vertices:
               j=0 outer_top (lv≈0.02) -> j=1 inner_top (lv≈0.34) -> j=2 inner_bot (lv≈0.66) -> j=3 outer_bot (lv≈0.98)
               -> outer scalloped rim sits cleanly at lv < 0.14 and lv > 0.86 for crisp crimson piping!
        """
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz
        N = 2 * n_pleats

        verts, grid = [], []
        for i in range(N):
            th = 2.0 * math.pi * i / N
            ct, st = math.cos(th), math.sin(th)
            sign = 1.0 if (i % 2 == 0) else -1.0
            ro = r_out + sign * scallop_amp
            zo = sign * wave_amp - cone_drop
            zi = sign * wave_amp * 0.18

            # 4 cross-section points (outer_top, inner_top, inner_bot, outer_bot)
            pts_sec = [
                Vector((ro * ct, ro * st, zo + 0.5 * thickness)),
                Vector((r_in * ct, r_in * st, zi + 0.5 * thickness)),
                Vector((r_in * ct, r_in * st, zi - 0.5 * thickness)),
                Vector((ro * ct, ro * st, zo - 0.5 * thickness)),
            ]
            row = []
            for p in pts_sec:
                ps = Vector((p.x * sx, p.y * sy, p.z * sz))
                row.append(len(verts))
                verts.append(c + (R @ ps))
            grid.append(row)

        tris, uvs = [], []
        v_vals = [0.02, 0.34, 0.66, 0.98, 0.98]
        # Map 4 closed cross-section quads cleanly without wrapping UV back over itself!
        # Use 4 bands in lv: [0.02..0.26] (top face), [0.26..0.50] (inner rim), [0.50..0.74] (bot face), [0.74..0.98] (outer edge)
        v_band = [0.02, 0.26, 0.50, 0.74, 0.98]
        for i in range(N):
            inext = (i + 1) % N
            u0 = 0.02 + 0.96 * (i / N)
            u1 = 0.02 + 0.96 * ((i + 1) / N)
            for j in range(4):
                jnext = (j + 1) % 4
                va = v_band[j]
                vb = v_band[j + 1]
                a, b, cc, d = grid[i][j], grid[inext][j], grid[inext][jnext], grid[i][jnext]
                tris.append((a, b, cc)); uvs.append(((u0, va), (u1, va), (u1, vb)))
                tris.append((a, cc, d)); uvs.append(((u0, va), (u1, vb), (u0, vb)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=smooth)

    def add_loft_limb(
        self,
        name: str,
        role: str,
        points: list[tuple[float, float, float]],
        radii_xy: list[tuple[float, float] | float],
        segs: int,
        rect: AtlasRect,
        up_hint=(0.0, -1.0, 0.0),
        smooth: bool = False,
        cap_len_frac: float = 0.45,
        power: float = 0.85,
    ):
        """
        Watertight parallel-transport Bishop loft along any 3D polyline (torso, bloomers,
        spindly bent arms, palms, fingers, ankles). Guaranteed consistent outward manifold winding!
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii_xy]
        assert len(rxy) == n_pts

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = (pts[1] - pts[0]).normalized()
            elif i == n_pts - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t1 = (pts[i] - pts[i - 1]).normalized()
                t2 = (pts[i + 1] - pts[i]).normalized()
                t = t1 + t2
                t = t2 if t.length < 1e-5 else t.normalized()
            tangents.append(t)

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.94:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 0.0, 1.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        # Ensure right-handed frame (n x b = t)
        if n0.cross(b0).dot(t0) < 0.0:
            n0 = -n0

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

        rm_s = 0.5 * (rxy[0][0] + rxy[0][1])
        rm_e = 0.5 * (rxy[-1][0] + rxy[-1][1])
        verts = [
            pts[0] - frames[0][0] * (rm_s * cap_len_frac),     # start cap pole (idx 0)
            pts[-1] + frames[-1][0] * (rm_e * cap_len_frac),   # end cap pole (idx 1)
        ]

        rings_idx = []
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rxi, ryi = rxy[i]
            row = []
            for s in range(segs):
                th = 2.0 * math.pi * (s / segs)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** power, ct) * rxi
                py = math.copysign(abs(st) ** power, st) * ryi
                row.append(len(verts))
                verts.append(pts[i] + ni * px + bi * py)
            rings_idx.append(row)

        tris, uvs, sm = [], [], []
        # Start cap (outward along -t0)
        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        # Side walls
        for ri in range(n_pts - 1):
            va = 0.08 + 0.84 * (ri / (n_pts - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_pts - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        # End cap (outward along +t_end)
        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_jester_shoe(
        self,
        name: str,
        role: str,
        stations: list[tuple[float, float, float, float, float]],
        heel_cap_pt: tuple[float, float, float],
        toe_tip_pt: tuple[float, float, float],
        rect: AtlasRect,
        smooth: bool = False,
    ):
        """
        Chunky low-poly curled-toe jester boot with flat horizontal sole resting on Z = 0.000
        and a crisp upturned pointed elf/jester toe curl!
        stations: list of (cx, y, z_bot, z_top, hx) ordered heel (+Y) -> curled toe (-Y)!
        6-vertex cross-section per station: flat bottom sole, angular side walls, chamfered vamp top.
        """
        verts = [Vector(heel_cap_pt), Vector(toe_tip_pt)]
        rings_idx = []
        for cx, y, zb, zt, hx in stations:
            zm = 0.46 * zb + 0.54 * zt
            # 6 points ordered CCW looking from -Y toward +Y (around -Y travel axis!)
            sec = [
                Vector((cx - hx * 0.82, y, zb)),  # bottom-left sole
                Vector((cx + hx * 0.82, y, zb)),  # bottom-right sole
                Vector((cx + hx * 1.00, y, zm)),  # mid-right wall
                Vector((cx + hx * 0.68, y, zt)),  # top-right vamp
                Vector((cx - hx * 0.68, y, zt)),  # top-left vamp
                Vector((cx - hx * 1.00, y, zm)),  # mid-left wall
            ]
            row = []
            for p in sec:
                row.append(len(verts))
                verts.append(p)
            rings_idx.append(row)

        segs = 6
        n_st = len(rings_idx)
        tris, uvs, sm = [], [], []

        r0 = rings_idx[0]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((0, r0[sn], r0[s]))
            uvs.append(((0.5 * (u0 + u1), 0.02), (u1, 0.08), (u0, 0.08)))
            sm.append(False)

        for ri in range(n_st - 1):
            va = 0.08 + 0.84 * (ri / (n_st - 1))
            vb = 0.08 + 0.84 * ((ri + 1) / (n_st - 1))
            ra, rb = rings_idx[ri], rings_idx[ri + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0 = 0.02 + 0.96 * (s / segs)
                u1 = 0.02 + 0.96 * ((s + 1) / segs)
                tris.append((ra[s], ra[sn], rb[sn])); uvs.append(((u0, va), (u1, va), (u1, vb))); sm.append(smooth)
                tris.append((ra[s], rb[sn], rb[s])); uvs.append(((u0, va), (u1, vb), (u0, vb))); sm.append(smooth)

        rl = rings_idx[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0 = 0.02 + 0.96 * (s / segs)
            u1 = 0.02 + 0.96 * ((s + 1) / segs)
            tris.append((1, rl[s], rl[sn]))
            uvs.append(((0.5 * (u0 + u1), 0.98), (u0, 0.92), (u1, 0.92)))
            sm.append(False)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)


# ---------------------------------------------------------------------------
# Build Stitchmirth Geometry + Deterministic 25-Island Disjoint UV Atlas (>=15px Gutters!)
# ---------------------------------------------------------------------------
def build_stitchmirth_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (25 Disjoint Islands, >=15.5px Gutters for 6px Dilation!) ===
    # Top row (v: 0.620..0.988): Hero split-stitched mask head, 12-pleat neck ruff, patched hunched vest
    r_head      = reg(AtlasRect("head",      "split_head",  0.012, 0.620, 0.450, 0.988))
    r_neck_ruff = reg(AtlasRect("neck_ruff", "pleated_ruff", 0.466, 0.620, 0.770, 0.988, {"pleats": 12}))
    r_torso     = reg(AtlasRect("torso",     "dark_vest",   0.786, 0.620, 0.988, 0.988))

    # Middle row (v: 0.310..0.604): Striped harlequin bloomers, stitched arms, asymmetric eyes
    r_bloom_l   = reg(AtlasRect("bloomer_l", "striped_bloomer", 0.012, 0.310, 0.250, 0.604, {"side": -1}))
    r_bloom_r   = reg(AtlasRect("bloomer_r", "striped_bloomer", 0.266, 0.310, 0.504, 0.604, {"side":  1}))
    r_arm_l     = reg(AtlasRect("arm_l",     "stitched_arm",    0.520, 0.310, 0.640, 0.604, {"side": -1}))
    r_arm_r     = reg(AtlasRect("arm_r",     "stitched_arm",    0.656, 0.310, 0.776, 0.604, {"side":  1}))
    r_eye_slp   = reg(AtlasRect("eye_sleepy", "eye_sleepy",     0.792, 0.465, 0.988, 0.604))
    r_eye_wide  = reg(AtlasRect("eye_wide",   "eye_wide",       0.792, 0.310, 0.988, 0.449))

    # Lower-mid row (v: 0.145..0.294): 6 slots (ankle ruffs, jester boots, large palms)
    lm_names = [
        ("ankle_ruff_l", "pleated_ruff", {"pleats": 6}),
        ("ankle_ruff_r", "pleated_ruff", {"pleats": 6}),
        ("shoe_l",       "jester_boot",  {"side": -1}),
        ("shoe_r",       "jester_boot",  {"side":  1}),
        ("palm_l",       "clapping_hand", {"side": -1}),
        ("palm_r",       "clapping_hand", {"side":  1}),
    ]
    lm_gap = 0.016
    lm_w = (0.988 - 0.012 - 5 * lm_gap) / 6.0  # 0.14933 (~153px each)
    r_lm = {}
    for i, (nm, rl, mt) in enumerate(lm_names):
        u0 = 0.012 + i * (lm_w + lm_gap)
        r_lm[nm] = reg(AtlasRect(nm, rl, u0, 0.145, u0 + lm_w, 0.294, mt))

    # Bottom row (v: 0.012..0.129): 12 slots (2 ankles + 10 sculpted clapping fingers!)
    bot_specs = [
        ("ankle_l", "jester_boot", {"side": -1}),
        ("ankle_r", "jester_boot", {"side":  1}),
    ]
    for s_lbl, side in (("l", -1), ("r", 1)):
        for fi in range(5):
            bot_specs.append((f"finger_{s_lbl}{fi}", "clapping_hand", {"side": side, "finger": fi}))
    bot_gap = 0.0152  # 15.56 px > 12px required for 6px dilation!
    bot_w = (0.988 - 0.012 - 11 * bot_gap) / 12.0  # 0.0674 (~69px each)
    r_bot = {}
    for i, (nm, rl, mt) in enumerate(bot_specs):
        u0 = 0.012 + i * (bot_w + bot_gap)
        r_bot[nm] = reg(AtlasRect(nm, rl, u0, 0.012, u0 + bot_w, 0.129, mt))

    # -----------------------------------------------------------------------
    # 1. TILTED SPLIT-STITCHED DOLL HEAD & ASYMMETRIC SCULPTED EYES
    # -----------------------------------------------------------------------
    head_ctr = Vector((0.0, -0.172, 0.858))
    # Positive X rotation pitches head slightly forward (-Y/down); Y rotation gives creepy jester cock!
    head_rot = Euler((math.radians(8.0), math.radians(-10.0), 0.0), "XYZ")
    head_R = head_rot.to_matrix()

    mb.add_sphere(
        "head",
        "split_head",
        head_ctr,
        radius=1.0,
        segs=14,
        rings=8,
        rect=r_head,
        scale_xyz=(0.130, 0.136, 0.144),
        rot_euler=tuple(head_rot),
        smooth=False,  # crisp vintage low-poly faceted ragdoll planes matching stitchmirth.jpg!
    )

    # Viewer's Left (-X, cream side): Heavy-lidded sleepy droopy eye tucked into socket!
    eye_slp_pos = head_ctr + (head_R @ Vector((-0.054, -0.112, 0.002)))
    mb.add_sphere(
        "eye_sleepy",
        "eye_sleepy",
        eye_slp_pos,
        radius=1.0,
        segs=8,
        rings=4,
        rect=r_eye_slp,
        scale_xyz=(0.036, 0.024, 0.033),
        rot_euler=tuple(head_rot),
        smooth=True,
    )

    # Viewer's Right (+X, crimson side): Wide-open manic staring pale button eyeball!
    eye_wide_pos = head_ctr + (head_R @ Vector((+0.054, -0.112, 0.012)))
    mb.add_sphere(
        "eye_wide",
        "eye_wide",
        eye_wide_pos,
        radius=1.0,
        segs=8,
        rings=4,
        rect=r_eye_wide,
        scale_xyz=(0.029, 0.026, 0.030),
        rot_euler=tuple(head_rot),
        smooth=True,
    )

    # -----------------------------------------------------------------------
    # 2. HUGE 12-PLEAT ACCORDION CLOWN NECK RUFF (TILTS FORWARD AROUND FACE!)
    # -----------------------------------------------------------------------
    # Positive X rotation (+52 deg) tilts the ruff's +Z axis FORWARD toward -Y so the huge
    # crimson-piped accordion fan rises behind the crown and drapes down over the chest under the chin!
    mb.add_pleated_ruff(
        "neck_ruff",
        "pleated_ruff",
        center=(0.0, -0.072, 0.752),
        r_in=0.056,
        r_out=0.228,
        thickness=0.019,
        n_pleats=12,
        wave_amp=0.026,
        scallop_amp=0.016,
        rect=r_neck_ruff,
        rot_euler=(math.radians(+52.0), math.radians(-7.0), 0.0),
        scale_xyz=(1.04, 1.00, 1.00),
        cone_drop=0.026,
        smooth=False,
    )

    # -----------------------------------------------------------------------
    # 3. HUNCHED DARK PATCHED JESTER VEST / TORSO (z = 0.44 .. 0.82)
    # -----------------------------------------------------------------------
    torso_pts = [
        (0.0,  0.158, 0.455),  # pelvis/waist tucked cleanly between both puffed bloomers!
        (0.0,  0.145, 0.530),  # lower hunched back
        (0.0,  0.102, 0.625),  # hunched mid-spine (crimson stitched patch sits here!)
        (0.0,  0.025, 0.705),  # upper hunched shoulders
        (0.0, -0.068, 0.755),  # neck collar anchor embedded inside neck_ruff
        (0.0, -0.132, 0.805),  # neck top anchored deeply inside head!
    ]
    torso_rad = [
        (0.112, 0.095),
        (0.096, 0.088),
        (0.104, 0.096),
        (0.114, 0.096),
        (0.070, 0.070),
        (0.058, 0.058),
    ]
    mb.add_loft_limb("torso", "dark_vest", torso_pts, torso_rad, segs=10, rect=r_torso, up_hint=(0.0, -1.0, 0.0), smooth=False, power=0.68)

    # -----------------------------------------------------------------------
    # 4. TWIN BALLOONING CRIMSON-AND-CREAM STRIPED BLOOMERS (z = 0.19 .. 0.55)
    # -----------------------------------------------------------------------
    for side, s_lbl, rect_b in ((-1, "l", r_bloom_l), (1, "r", r_bloom_r)):
        y_off = -0.022 if side < 0 else +0.022
        bloom_pts = [
            (side * 0.122, 0.072 + y_off, 0.195),  # gathered ankle cuff (embedded in ankle ruff & ankle!)
            (side * 0.138, 0.088 + y_off, 0.272),  # lower puff swell
            (side * 0.148, 0.118 + y_off, 0.365),  # widest ballooning harlequin thigh!
            (side * 0.126, 0.145 + y_off, 0.460),  # upper hip puff meeting snugly at pelvis!
            (side * 0.064, 0.156 + y_off, 0.525),  # hip anchored deeply into torso pelvis!
        ]
        bloom_rad = [
            (0.042, 0.042),
            (0.096, 0.100),
            (0.120, 0.128),
            (0.110, 0.116),
            (0.080, 0.084),
        ]
        mb.add_loft_limb(f"bloomer_{s_lbl}", "striped_bloomer", bloom_pts, bloom_rad, segs=10, rect=rect_b, up_hint=(0.0, -1.0, 0.0), smooth=False, power=0.82)

    # -----------------------------------------------------------------------
    # 5. TWIN PLEATED ANKLE RUFFS, ANKLE STALKS & CURLED-TOE JESTER BOOTS (Z_min == 0.0!)
    # -----------------------------------------------------------------------
    for side, s_lbl in ((-1, "l"), (1, "r")):
        y_off = -0.022 if side < 0 else +0.022
        ax = side * 0.122
        ay = 0.072 + y_off

        # Miniature 6-pleat crimson-edged ankle ruffle!
        mb.add_pleated_ruff(
            f"ankle_ruff_{s_lbl}",
            "pleated_ruff",
            center=(ax, ay, 0.190),
            r_in=0.024,
            r_out=0.080,
            thickness=0.012,
            n_pleats=6,
            wave_amp=0.012,
            scallop_amp=0.008,
            rect=r_lm[f"ankle_ruff_{s_lbl}"],
            rot_euler=(math.radians(6.0), 0.0, 0.0),
            cone_drop=0.012,
            smooth=False,
        )

        # Dark charcoal ankle stalk connecting bloomer cuff cleanly into jester boot!
        ankle_pts = [
            (ax, ay - 0.004, 0.045),
            (ax, ay - 0.002, 0.110),
            (ax, ay,         0.175),
            (ax, ay + 0.004, 0.228),
        ]
        ankle_rad = [(0.030, 0.032), (0.025, 0.027), (0.026, 0.028), (0.034, 0.034)]
        mb.add_loft_limb(f"ankle_{s_lbl}", "jester_boot", ankle_pts, ankle_rad, segs=6, rect=r_bot[f"ankle_{s_lbl}"], up_hint=(0.0, -1.0, 0.0), smooth=False, power=0.72)

        # Chunky dark charcoal curled-toe jester boot resting 100% FLAT on Z = 0.000!
        sx_toe = ax + side * 0.016
        shoe_st = [
            (ax,                        ay + 0.056,   0.006, 0.068, 0.038),  # heel back
            (ax,                        ay + 0.032,   0.000, 0.076, 0.045),  # heel sole (Z=0.000!)
            (ax + side * 0.006,         ay - 0.042,   0.000, 0.064, 0.046),  # mid sole (Z=0.000!)
            (ax + side * 0.012,         ay - 0.102,   0.000, 0.050, 0.043),  # ball sole (Z=0.000!)
            (sx_toe,                    ay - 0.148,   0.020, 0.052, 0.028),  # upturned elf-toe curve!
            (sx_toe + side * 0.004,     ay - 0.176,   0.066, 0.084, 0.012),  # sharp upturned jester tip!
        ]
        mb.add_jester_shoe(
            f"shoe_{s_lbl}",
            "jester_boot",
            shoe_st,
            heel_cap_pt=(ax, ay + 0.068, 0.036),
            toe_tip_pt=(sx_toe + side * 0.006, ay - 0.186, 0.100),
            rect=r_lm[f"shoe_{s_lbl}"],
            smooth=False,
        )

    # -----------------------------------------------------------------------
    # 6. LONG SPINDLY STITCHED ARMS + HUGE 5-FINGERED CLAPPING HANDS!
    # -----------------------------------------------------------------------
    for side, s_lbl, rect_a in ((-1, "l", r_arm_l), (1, "r", r_arm_r)):
        # Natural clapping pose: hands poised eagerly just apart in front of chin/chest!
        hand_x_shift = -0.008 if side < 0 else +0.010
        hand_y_shift = -0.016 if side < 0 else +0.016

        # Long bony spindly arm: shoulder -> straight drop to sharp low elbow -> forward-up forearm to wrist!
        arm_pts = [
            (side * 0.088,  0.022, 0.692),  # shoulder deeply embedded inside hunched torso!
            (side * 0.136,  0.002, 0.648),  # outer shoulder cap
            (side * 0.142, -0.025, 0.498),  # mid slender upper arm
            (side * 0.140, -0.052, 0.358),  # sharp low bony elbow joint!
            (side * 0.108, -0.168, 0.422),  # mid slender forearm
            (side * 0.072 + hand_x_shift, -0.278 + hand_y_shift, 0.492),  # wrist entering palm!
        ]
        arm_rad = [0.032, 0.023, 0.019, 0.021, 0.018, 0.020]
        mb.add_loft_limb(f"arm_{s_lbl}", "stitched_arm", arm_pts, arm_rad, segs=6, rect=rect_a, up_hint=(0.0, 0.0, 1.0), smooth=False, power=0.72)

        wrist = Vector(arm_pts[-1])
        fwd = Vector((-side * 0.15, -0.74, 0.65)).normalized()
        out_n = Vector((side * 0.94, -0.26, -0.08)).normalized()
        out_n = (out_n - fwd * out_n.dot(fwd)).normalized()
        up_w = out_n.cross(fwd).normalized()
        if up_w.z < 0.0:
            up_w = -up_w

        # HUGE FLAT PADDLE PALM
        palm_pts = [
            tuple(wrist - fwd * 0.012),
            tuple(wrist + fwd * 0.032),
            tuple(wrist + fwd * 0.084),
            tuple(wrist + fwd * 0.120),
        ]
        palm_rad = [
            (0.023, 0.015),
            (0.038, 0.014),
            (0.049, 0.013),
            (0.047, 0.012),
        ]
        mb.add_loft_limb(
            f"palm_{s_lbl}",
            "clapping_hand",
            palm_pts,
            palm_rad,
            segs=6,
            rect=r_lm[f"palm_{s_lbl}"],
            up_hint=tuple(out_n),
            smooth=False,
            cap_len_frac=0.32,
            power=0.45,
        )

        # FIVE SCULPTED EERIE LONG CLAPPING FINGERS (Thumb + 4 Slender Fingers!)
        knuckle_base = wrist + fwd * 0.106
        finger_specs = [
            (0, +0.039, -0.038, 0.095, +28.0, 0.0110, 0.0072),  # Thumb
            (1, +0.033,  0.000, 0.132,  +4.0, 0.0086, 0.0062),  # Index
            (2, +0.011,  0.004, 0.144,  +0.5, 0.0088, 0.0064),  # Middle
            (3, -0.012,  0.001, 0.134,  -2.5, 0.0084, 0.0060),  # Ring
            (4, -0.034, -0.008, 0.110,  -6.5, 0.0078, 0.0056),  # Pinky
        ]
        for fi, w_off, f_off, flen, ang_deg, r_base, r_tip in finger_specs:
            rad_a = math.radians(ang_deg)
            f_dir = (fwd * math.cos(rad_a) + up_w * math.sin(rad_a)).normalized()
            f_start = knuckle_base + up_w * w_off + fwd * f_off
            f_mid = f_start + f_dir * (flen * 0.55) - out_n * 0.004
            f_end = f_start + f_dir * flen - out_n * 0.009
            mb.add_loft_limb(
                f"finger_{s_lbl}{fi}",
                "clapping_hand",
                [tuple(f_start), tuple(f_mid), tuple(f_end)],
                [r_base, 0.5 * (r_base + r_tip), r_tip],
                segs=5,
                rect=r_bot[f"finger_{s_lbl}{fi}"],
                up_hint=tuple(out_n),
                smooth=False,
                cap_len_frac=0.55,
                power=0.80,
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
# Procedural 4 x 1024x1024 Vintage Stitched Harlequin Ragdoll PBR Painter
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


def _dist_seg(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    c1 = wx * vx + wy * vy
    c2 = vx * vx + vy * vy + 1e-12
    t = np.clip(c1 / c2, 0.0, 1.0)
    dx = px - (ax + t * vx)
    dy = py - (ay + t * vy)
    return np.sqrt(dx * dx + dy * dy)


def _rect_to_px(rect: AtlasRect, pad_px: int = BLEED_PX):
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

    # Faithful vintage circus-horror ragdoll palette matching stitchmirth.jpg!
    CREAM_HI   = np.array([0.66, 0.59, 0.49], dtype=np.float32)  # soiled antique linen parchment
    CREAM_LO   = np.array([0.40, 0.33, 0.27], dtype=np.float32)  # grimy weathered cloth shadow
    CRIMSON_HI = np.array([0.46, 0.11, 0.11], dtype=np.float32)  # vintage dried-blood circus crimson
    CRIMSON_LO = np.array([0.22, 0.04, 0.045], dtype=np.float32) # deep bruised maroon cloth
    CHARCOAL   = np.array([0.11, 0.09, 0.085], dtype=np.float32) # dark soot-brown vest / hood / boots
    CHAR_HI    = np.array([0.22, 0.18, 0.16], dtype=np.float32)  # worn charcoal felt highlights
    STITCH_DK  = np.array([0.07, 0.045, 0.04], dtype=np.float32) # dark coarse thread shadow
    STITCH_LT  = np.array([0.56, 0.48, 0.39], dtype=np.float32)  # coarse twine X-stitch highlight
    MOUTH_BLK  = np.array([0.035, 0.015, 0.018], dtype=np.float32)
    TOOTH_IVY  = np.array([0.74, 0.68, 0.56], dtype=np.float32)

    alb = np.full((H, W, 3), CREAM_LO, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.00
    orm[:, :, 1] = 0.78
    orm[:, :, 2] = 0.00
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=BLEED_PX)

        if rect.role == "split_head":
            # === ICONIC SPLIT-STITCHED JESTER MASK FACE (lu=0.50 -> STRAIGHT -Y CENTER SEAM!) ===
            n_grime = _smooth_noise_2d(lu, lv, seed=11, freq_u=7.0, freq_v=7.0, octaves=4)
            n_weave = _smooth_noise_2d(lu, lv, seed=23, freq_u=28.0, freq_v=28.0, octaves=2)
            # Subtle woven burlap crosshatch texture
            weave = 0.5 + 0.25 * np.sin(lu * 240.0) + 0.25 * np.sin(lv * 200.0)
            cloth_h = np.clip(0.55 * n_grime + 0.25 * n_weave + 0.20 * weave, 0.0, 1.0)

            cream_side = CREAM_LO[None, None, :] * (1.0 - cloth_h[:, :, None]) + CREAM_HI[None, None, :] * cloth_h[:, :, None]
            crim_side  = CRIMSON_LO[None, None, :] * (1.0 - cloth_h[:, :, None]) + CRIMSON_HI[None, None, :] * cloth_h[:, :, None]
            hood_col   = CHARCOAL[None, None, :] * (1.0 - 0.65 * cloth_h[:, :, None]) + CHAR_HI[None, None, :] * (0.65 * cloth_h[:, :, None])

            # Split mask cleanly along lu = 0.50 (viewer's left < 0.50 = cream; viewer's right >= 0.50 = crimson!)
            is_crim = np.clip((lu - 0.498) / 0.005, 0.0, 1.0)
            col = cream_side * (1.0 - is_crim[:, :, None]) + crim_side * is_crim[:, :, None]

            # Back & top charcoal skullcap hood (wraps cleanly around back & crown without peeking!)
            d_face = np.abs(lu - 0.50)
            hood_m = np.maximum(
                np.clip((d_face - 0.205) / 0.012, 0.0, 1.0),
                np.clip((lv - 0.825) / 0.025, 0.0, 1.0) * np.clip((d_face - 0.02) / 0.12, 0.45, 1.0),
            )
            col = col * (1.0 - hood_m[:, :, None]) + hood_col * hood_m[:, :, None]

            # Dark bruised sockets behind both sculpted 3D eyes!
            d_slp = np.sqrt(((lu - 0.412) * 2.0) ** 2 + ((lv - 0.505) * 1.1) ** 2)
            sock_slp = np.clip((0.135 - d_slp) / 0.055, 0.0, 1.0)
            col = col * (1.0 - 0.72 * sock_slp[:, :, None]) + CHARCOAL[None, None, :] * (0.72 * sock_slp[:, :, None])

            d_wid = np.sqrt(((lu - 0.588) * 2.0) ** 2 + ((lv - 0.530) * 1.1) ** 2)
            sock_wid = np.clip((0.125 - d_wid) / 0.045, 0.0, 1.0)
            col = col * (1.0 - 0.78 * sock_wid[:, :, None]) + MOUTH_BLK[None, None, :] * (0.78 * sock_wid[:, :, None])

            # === CROOKED MENACING STITCHED GRIN WITH TINY JAGGED TEETH ON CRIMSON SIDE! ===
            smile_v = 0.315 + 1.95 * ((lu - 0.490) ** 2) + 0.045 * np.clip((lu - 0.50) / 0.14, 0.0, 1.0)
            in_mouth_u = np.clip((0.155 - np.abs(lu - 0.505)) / 0.012, 0.0, 1.0)
            mouth_half_h = 0.012 + 0.026 * np.clip((lu - 0.495) / 0.09, 0.0, 1.0) * np.clip((0.660 - lu) / 0.04, 0.0, 1.0)
            d_mouth = np.abs(lv - smile_v)
            mouth_m = np.clip((mouth_half_h - d_mouth) / 0.004, 0.0, 1.0) * in_mouth_u
            col = col * (1.0 - mouth_m[:, :, None]) + MOUTH_BLK[None, None, :] * mouth_m[:, :, None]

            tooth_wave = np.abs(((lu - 0.50) * 44.0) % 1.0 - 0.5) * 2.0
            teeth_u = np.clip((lu - 0.505) / 0.01, 0.0, 1.0) * np.clip((0.640 - lu) / 0.01, 0.0, 1.0)
            upper_tooth = (lv > smile_v + 0.002 - 0.014 * (1.0 - tooth_wave)) & (lv < smile_v + mouth_half_h - 0.002)
            lower_tooth = (lv < smile_v - 0.004 + 0.012 * tooth_wave) & (lv > smile_v - mouth_half_h + 0.002)
            teeth_m = (upper_tooth | lower_tooth).astype(np.float32) * mouth_m * teeth_u
            col = col * (1.0 - teeth_m[:, :, None]) + TOOTH_IVY[None, None, :] * teeth_m[:, :, None]

            # === BOLD VERTICAL CENTER SEAM & 6 COARSE DARK-OUTLINED X-STITCHES (✕ ✕ ✕ ✕ ✕ ✕) ===
            seam_m = np.clip((0.0052 - np.abs(lu - 0.500)) / 0.002, 0.0, 1.0) * np.clip((lv - 0.16) / 0.03, 0.0, 1.0) * np.clip((0.84 - lv) / 0.03, 0.0, 1.0)
            col = col * (1.0 - 0.90 * seam_m[:, :, None]) + STITCH_DK[None, None, :] * (0.90 * seam_m[:, :, None])

            x_mask = np.zeros_like(lu)
            x_shadow = np.zeros_like(lu)
            for sv in [0.22, 0.34, 0.45, 0.56, 0.67, 0.78]:
                d1 = _dist_seg(lu, lv, 0.480, sv - 0.024, 0.520, sv + 0.024)
                d2 = _dist_seg(lu, lv, 0.480, sv + 0.024, 0.520, sv - 0.024)
                dm = np.minimum(d1, d2)
                x_mask = np.maximum(x_mask, np.clip((0.0048 - dm) / 0.0018, 0.0, 1.0))
                x_shadow = np.maximum(x_shadow, np.clip((0.0105 - dm) / 0.0030, 0.0, 1.0))
            # Dark coarse stitched thread shadow + weathered twine core (matching stitchmirth.jpg!)
            col = col * (1.0 - 0.85 * x_shadow[:, :, None]) + STITCH_DK[None, None, :] * (0.85 * x_shadow[:, :, None])
            col = col * (1.0 - 0.78 * x_mask[:, :, None]) + STITCH_LT[None, None, :] * (0.78 * x_mask[:, :, None])

            h_face = np.clip(0.55 * cloth_h + 0.40 * x_mask - 0.35 * seam_m - 0.30 * mouth_m, 0.0, 1.0)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * cloth_h - 0.25 * sock_slp - 0.25 * sock_wid, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.12 * cloth_h - 0.20 * teeth_m, 0.55, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_face, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "eye_sleepy":
            # === HEAVY-LIDDED SLEEPY HALF-CLOSED EYE (lu=0.50, lv=0.50 -> STRAIGHT -Y!) ===
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            rad = np.sqrt(dx * dx + dy * dy)
            n_e = _smooth_noise_2d(lu, lv, seed=31, freq_u=10.0, freq_v=10.0, octaves=3)

            # Pale aged ivory sclera in the narrow half-open lower crescent slit
            col = np.full(lu.shape + (3,), np.array([0.74, 0.68, 0.58], dtype=np.float32), dtype=np.float32) * (0.90 + 0.10 * n_e[:, :, None])
            # Sly dark pupil peeking right under the heavy drooping eyelid!
            pupil_d = np.sqrt((dx - 0.02) ** 2 + (dy + 0.03) ** 2)
            pupil_m = np.clip((0.105 - pupil_d) / 0.018, 0.0, 1.0)
            col = col * (1.0 - pupil_m[:, :, None]) + MOUTH_BLK[None, None, :] * pupil_m[:, :, None]

            # Heavy drooping parchment-cloth upper eyelid covering top half (dy > -0.02 + slight tilt)!
            lid_line = -0.025 + 0.14 * dx + 0.18 * (dx ** 2)
            upper_lid = np.clip((dy - lid_line) / 0.022, 0.0, 1.0)
            lower_bag = np.clip((-0.155 - dy + 0.25 * (dx ** 2)) / 0.028, 0.0, 1.0)
            lid_col = CREAM_LO[None, None, :] * (1.0 - n_e[:, :, None]) + CREAM_HI[None, None, :] * n_e[:, :, None]
            # Dark lash crease right along the drooping eyelid edge!
            lash = np.exp(-(((dy - lid_line) / 0.026) ** 2)) * np.clip((0.36 - np.abs(dx)) / 0.08, 0.0, 1.0)

            col = col * (1.0 - upper_lid[:, :, None]) + lid_col * upper_lid[:, :, None]
            col = col * (1.0 - lower_bag[:, :, None]) + (lid_col * 0.78) * lower_bag[:, :, None]
            col = col * (1.0 - 0.88 * lash[:, :, None]) + CHARCOAL[None, None, :] * (0.88 * lash[:, :, None])

            is_sclera = (1.0 - np.maximum(upper_lid, lower_bag))
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 - 0.58 * is_sclera, 0.18, 0.84)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.5 * upper_lid + 0.3 * n_e, strength=1.8)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "eye_wide":
            # === MANIC WIDE-OPEN STARING PALE BUTTON/DOLL EYE (lu=0.50, lv=0.50 -> STRAIGHT -Y!) ===
            dx = (lu - 0.50) * 2.0
            dy = (lv - 0.50) * 1.0
            rad = np.sqrt(dx * dx + dy * dy)
            n_e = _smooth_noise_2d(lu, lv, seed=41, freq_u=10.0, freq_v=10.0, octaves=3)

            sclera = np.array([0.82, 0.77, 0.68], dtype=np.float32)[None, None, :] * (0.90 + 0.10 * n_e[:, :, None])
            # Bruised crimson-brown rim shadowing around outer socket edges
            rim_d = np.clip((rad - 0.28) / 0.18, 0.0, 1.0)
            col = sclera * (1.0 - 0.85 * rim_d[:, :, None]) + CRIMSON_LO[None, None, :] * (0.85 * rim_d[:, :, None])

            # Tiny manic staring pinprick black pupil dead center!
            pupil_m = np.clip((0.072 - rad) / 0.014, 0.0, 1.0)
            col = col * (1.0 - pupil_m[:, :, None]) + MOUTH_BLK[None, None, :] * pupil_m[:, :, None]
            # Crisp glossy catchlight dot
            glint = np.exp(-(((dx + 0.045) / 0.025) ** 2 + ((dy - 0.040) / 0.025) ** 2))
            col = np.clip(col + glint[:, :, None] * 0.55, 0.0, 1.0)

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.92
            orm[y0:y1, x0:x1, 1] = 0.16  # glossy porcelain/glass button doll eye!
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = np.array([0.5, 0.5, 1.0], dtype=np.float32)
            # Subtle eerie readability lift so the manic eye catches attention from BOPIS cart distance!
            emi[y0:y1, x0:x1] = np.clip(col * (0.10 * (1.0 - rim_d)[:, :, None]), 0.0, 0.12)

        elif rect.role == "pleated_ruff":
            # === ACCORDION-PLEATED ANTIQUE CREAM RUFF WITH CRISP CRIMSON OUTER PIPING ===
            n_pl = rect.meta.get("pleats", 12)
            n_r = _smooth_noise_2d(lu, lv, seed=51 + idx, freq_u=10.0, freq_v=10.0, octaves=4)
            # Pleat valley shading synchronized with the 3D accordion folds (n_pl full cycles along lu!)
            pleat_shade = 0.5 + 0.5 * np.cos(2.0 * math.pi * n_pl * lu)
            h_r = np.clip(0.55 * pleat_shade + 0.45 * n_r, 0.0, 1.0)
            col = CREAM_LO[None, None, :] * (1.0 - h_r[:, :, None]) + CREAM_HI[None, None, :] * h_r[:, :, None]

            # Inner neck grime darkening (lv near 0.26..0.50)
            inner_sh = np.exp(-(((lv - 0.38) / 0.14) ** 2)) * 0.42
            col = col * (1.0 - inner_sh[:, :, None]) + CHARCOAL[None, None, :] * inner_sh[:, :, None]

            # Iconic vintage CRIMSON-RED PIPING along the outer scalloped rim!
            # Outer rim sits at lv < 0.09 (outer_top edge) AND lv > 0.70 (outer_bot + outer edge band!)
            trim_m = np.maximum(
                np.clip((0.085 - lv) / 0.025, 0.0, 1.0),
                np.clip((lv - 0.705) / 0.030, 0.0, 1.0),
            )
            trim_col = CRIMSON_LO[None, None, :] * (1.0 - 0.65 * h_r[:, :, None]) + CRIMSON_HI[None, None, :] * (0.65 * h_r[:, :, None])
            col = col * (1.0 - trim_m[:, :, None]) + trim_col * trim_m[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.38 * pleat_shade - 0.22 * inner_sh, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.10 * n_r, 0.70, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * pleat_shade + 0.35 * n_r, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "dark_vest":
            # === HUNCHED CHARCOAL-BROWN JESTER VEST WITH STITCHED CRIMSON BACK PATCH ===
            n_v = _smooth_noise_2d(lu, lv, seed=61, freq_u=8.0, freq_v=8.0, octaves=4)
            col = CHARCOAL[None, None, :] * (1.0 - n_v[:, :, None]) + CHAR_HI[None, None, :] * n_v[:, :, None]

            # Crisp vintage stitched crimson square patch on the lower hunched back (matching stitchmirth.jpg!)
            p_u = np.abs(lu - 0.72)
            p_v = np.abs(lv - 0.36)
            in_patch = np.clip((0.092 - p_u) / 0.012, 0.0, 1.0) * np.clip((0.115 - p_v) / 0.012, 0.0, 1.0)
            patch_col = CRIMSON_LO[None, None, :] * (1.0 - n_v[:, :, None]) + CRIMSON_HI[None, None, :] * n_v[:, :, None]
            col = col * (1.0 - in_patch[:, :, None]) + patch_col * in_patch[:, :, None]

            # Pale twine perimeter stitches around the crimson patch!
            on_edge = np.clip((0.014 - np.abs(np.maximum(p_u / 0.092, p_v / 0.115) - 1.0) * 0.092) / 0.005, 0.0, 1.0)
            dash = (np.sin((lu + lv) * 105.0) > 0.25).astype(np.float32)
            st_m = on_edge * dash
            col = col * (1.0 - 0.85 * st_m[:, :, None]) + STITCH_LT[None, None, :] * (0.85 * st_m[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.58 + 0.36 * n_v, 0.48, 0.96)
            orm[y0:y1, x0:x1, 1] = np.clip(0.86 - 0.10 * n_v, 0.72, 0.92)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.65 * n_v + 0.35 * st_m, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "striped_bloomer":
            # === BALLOONING CRIMSON-AND-CREAM VERTICAL CIRCUS STRIPED BLOOMERS! ===
            n_b = _smooth_noise_2d(lu, lv, seed=71 + idx, freq_u=9.0, freq_v=9.0, octaves=4)
            n_f = _smooth_noise_2d(lu, lv, seed=83 + idx, freq_u=24.0, freq_v=24.0, octaves=2)
            # 6 bold crisp vertical alternating vintage-crimson & antique-cream circus stripes!
            stripe_w = np.sin(2.0 * math.pi * 6.0 * (lu + 0.012 * (n_b - 0.5)))
            is_red = np.clip(stripe_w * 5.0 + 0.5, 0.0, 1.0)

            tex_h = np.clip(0.60 * n_b + 0.40 * n_f, 0.0, 1.0)
            c_cream = CREAM_LO[None, None, :] * (1.0 - tex_h[:, :, None]) + CREAM_HI[None, None, :] * tex_h[:, :, None]
            c_red   = CRIMSON_LO[None, None, :] * (1.0 - tex_h[:, :, None]) + CRIMSON_HI[None, None, :] * tex_h[:, :, None]
            col = c_cream * (1.0 - is_red[:, :, None]) + c_red * is_red[:, :, None]

            # Gathered fabric crease darkening near waist (lv > 0.84) & ankle cuff (lv < 0.18)
            gather_sh = (
                0.52 * np.clip((0.20 - lv) / 0.16, 0.0, 1.0)
                + 0.48 * np.clip((lv - 0.82) / 0.16, 0.0, 1.0)
            )
            col = col * (1.0 - gather_sh[:, :, None]) + CHARCOAL[None, None, :] * gather_sh[:, :, None]

            # Subtle vertical cloth puff folds in normal map
            folds = 0.5 + 0.5 * np.cos(2.0 * math.pi * 12.0 * lu)
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.60 + 0.38 * tex_h - 0.25 * gather_sh, 0.40, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.84 - 0.10 * tex_h, 0.70, 0.90)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * folds + 0.55 * tex_h, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "stitched_arm":
            # === SPINDLY SOILED-CREAM STITCHED DOLL ARMS WITH CRIMSON JOINT BANDS ===
            n_a = _smooth_noise_2d(lu, lv, seed=91 + idx, freq_u=8.0, freq_v=14.0, octaves=4)
            col = CREAM_LO[None, None, :] * (1.0 - n_a[:, :, None]) + CREAM_HI[None, None, :] * n_a[:, :, None]

            # Crimson bruised joint seams + coarse dark cross-stitches at shoulder, elbow, & forearm!
            seam_mask = np.zeros_like(lv)
            for jv in (0.24, 0.50, 0.72):
                band = np.exp(-(((lv - jv) / 0.025) ** 2))
                seam_mask = np.maximum(seam_mask, band)
                # Subtle crimson stain leaking slightly from joint stitches
                stain = np.exp(-(((lv - jv) / 0.060) ** 2)) * (0.40 + 0.60 * n_a)
                col = col * (1.0 - 0.55 * stain[:, :, None]) + CRIMSON_HI[None, None, :] * (0.55 * stain[:, :, None])
            # Cross-hatch thread ticks across each joint seam
            ticks = seam_mask * (np.sin(lu * 54.0) > 0.35).astype(np.float32)
            col = col * (1.0 - 0.82 * ticks[:, :, None]) + STITCH_DK[None, None, :] * (0.82 * ticks[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.64 + 0.34 * n_a - 0.18 * seam_mask, 0.48, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.82 - 0.10 * n_a, 0.68, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.55 * n_a + 0.45 * ticks, strength=2.4)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "clapping_hand":
            # === HUGE WEATHERED LINEN-CREAM DOLL HANDS WITH CRIMSON-STAINED FINGERTIPS ===
            n_h = _smooth_noise_2d(lu, lv, seed=111 + idx, freq_u=9.0, freq_v=11.0, octaves=4)
            col = CREAM_LO[None, None, :] * (1.0 - n_h[:, :, None]) + CREAM_HI[None, None, :] * n_h[:, :, None]

            # Subtle dark-crimson weathered staining at fingertips (lv > 0.72) & knuckle creases!
            is_finger = "finger" in rect.meta
            if is_finger:
                tip_stain = np.clip((lv - 0.68) / 0.26, 0.0, 1.0) * (0.60 + 0.40 * n_h)
                knuckle = np.exp(-(((lv - 0.48) / 0.06) ** 2)) * 0.45
                col = col * (1.0 - 0.72 * tip_stain[:, :, None]) + CRIMSON_HI[None, None, :] * (0.72 * tip_stain[:, :, None])
                col = col * (1.0 - knuckle[:, :, None]) + CHARCOAL[None, None, :] * knuckle[:, :, None]
            else:
                # Subtle palm crease shading
                palm_cr = np.exp(-(((lv - 0.56) / 0.08) ** 2)) * 0.35
                col = col * (1.0 - palm_cr[:, :, None]) + CHARCOAL[None, None, :] * palm_cr[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * n_h, 0.54, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.80 - 0.12 * n_h, 0.64, 0.86)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_h, strength=2.0)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "jester_boot":
            # === DARK WEATHERED CHARCOAL-BROWN LEATHER/FELT CURLED-TOE JESTER BOOTS ===
            n_s = _smooth_noise_2d(lu, lv, seed=131 + idx, freq_u=8.0, freq_v=10.0, octaves=4)
            col = CHARCOAL[None, None, :] * (1.0 - n_s[:, :, None]) + CHAR_HI[None, None, :] * n_s[:, :, None]
            # Subtle warm worn leather scuffing near curled toe tip (lv > 0.72)
            scuff = np.clip((lv - 0.70) / 0.25, 0.0, 1.0) * 0.35 * n_s
            col = col * (1.0 - scuff[:, :, None]) + CREAM_LO[None, None, :] * scuff[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.56 + 0.36 * n_s, 0.45, 0.94)
            orm[y0:y1, x0:x1, 1] = np.clip(0.68 - 0.16 * n_s, 0.46, 0.76)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_s, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_Stitchmirth)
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
    nrm_node.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.60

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
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    lin = np.where(arr <= 0.04045, arr / 12.92, ((arr + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * lin[:, :, 0] + 0.7152 * lin[:, :, 1] + 0.0722 * lin[:, :, 2]
    srgb = np.where(y <= 0.0031308, y * 12.92, 1.055 * (np.clip(y, 0.0, 1.0) ** (1.0 / 2.4)) - 0.055)
    u8 = np.clip(np.round(srgb * 255.0), 0, 255).astype(np.uint8)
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

    world = bpy.data.worlds.new("Stitchmirth_Studio")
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
    bg_env.inputs["Color"].default_value = (0.45, 0.44, 0.42, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.50)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.60, -2.30, 2.00), t, 155.0, 1.5, (1.0, 0.98, 0.95))
    add_area_light("Fill_FR", ( 1.85, -2.05, 1.35), t, 118.0, 1.8, (0.98, 0.96, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (1.0, 0.96, 0.94))
    add_area_light("Rim_BR",  ( 1.80,  1.65, 1.35), t,  95.0, 1.5, (0.96, 0.98, 1.0))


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


def add_shelf_box(name, loc, dims, color_rgb=(0.24, 0.23, 0.22), roughness=0.78):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="stitchmirth_proof_"))
    try:
        ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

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

        # Matched 3/4 matching stitchmirth.jpg (front-left 3/4 showcasing hunched profile, split face, ruff & clapping hands!)
        im_3q = render_view("matched_3q", (-1.30, -1.25, 0.66), (0.0, -0.02, 0.49), lens=50.0)
        # Front (-Y) straight-on view into split stitched face, 12-pleat ruff & clapping hands!
        im_front = render_view("front", (0.0, -1.85, 0.55), (0.0, 0.0, 0.50), lens=50.0)
        # Side/Back 3/4 showcasing patched hunched vest, ballooning striped bloomers & curled-toe jester boots!
        im_back_3q = render_view("side_back", (1.28, 1.28, 0.68), (0.0, 0.0, 0.49), lens=50.0)

        # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 2,057t | RIGHT: New) at max_m = 0.611m
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
        orig_obj = None
        for o in list(bpy.data.objects):
            if o.name == MODEL_ID:
                orig_obj = o
                orig_obj.name = f"orig_{MODEL_ID}"
            else:
                bpy.data.objects.remove(o, do_unlink=True)
        assert orig_obj is not None

        before = {o.name for o in bpy.context.scene.objects}
        bpy.ops.import_scene.gltf(filepath=str(glb_path))
        new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
        assert len(new_objs) == 1
        new_obj = new_objs[0]

        SHELF_Z = 0.62
        SHELF_SCALE = ORIG_MAX_M  # exact 0.611m world scale!
        X_SEP = 0.36
        orig_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        orig_obj.location = (-X_SEP, 0.0, SHELF_Z)
        new_obj.scale = (SHELF_SCALE, SHELF_SCALE, SHELF_SCALE)
        new_obj.location = (+X_SEP, 0.0, SHELF_Z)

        add_shelf_box("Shelf_Deck",   (0.0, 0.05, SHELF_Z - 0.03), (2.4, 0.80, 0.06), color_rgb=(0.24, 0.23, 0.22), roughness=0.78)
        add_shelf_box("Shelf_Canopy", (0.0, 0.05, SHELF_Z + 0.82), (2.4, 0.80, 0.06), color_rgb=(0.15, 0.14, 0.14), roughness=0.80)
        add_shelf_box("Shelf_Back",   (0.0, 0.46, SHELF_Z + 0.40), (2.4, 0.05, 0.88), color_rgb=(0.18, 0.17, 0.17), roughness=0.86)

        configure_cycles(PANEL, PANEL, samples=24)
        setup_studio_lights((0.0, 0.0, SHELF_Z + 0.30))
        make_camera((0.0, -2.0, 0.95), (0.0, 0.0, SHELF_Z + 0.30), vfov_deg=75.0)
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
            for txt, cx in [(left_lbl, int(w * 0.28)), (right_lbl, int(w * 0.72))]:
                bb = draw.textbbox((0, 0), txt, font=f)
                tw, th = bb[2] - bb[0], bb[3] - bb[1]
                x0, y0 = cx - tw // 2 - 7, h - th - 18
                draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(32, 20, 18), outline=(188, 52, 48))
                draw.text((x0 + 7, y0 + 3), txt, fill=(252, 244, 236), font=f)
            return out

        im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
        im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

        cols = [
            ("Gallery Ref (stitchmirth.jpg)", ref_im, to_rec709_luma(ref_im)),
            ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
            ("New — Front (-Y Clapping)", im_front, to_rec709_luma(im_front)),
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

        sheet = Image.new("RGB", (W_out, H_out), (22, 18, 16))
        draw = ImageDraw.Draw(sheet)

        draw.rectangle([0, 0, W_out, title_h], fill=(40, 24, 22))
        draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(184, 48, 44), width=2)
        f_title = load_font(22, bold=True)
        f_sub = load_font(13, bold=False)
        f_lbl = load_font(13, bold=True)
        f_badge = load_font(13, bold=True)

        draw.text(
            (16, 10),
            f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
            fill=(252, 246, 238),
            font=f_title,
        )
        draw.text(
            (16, 41),
            f"Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: max_m={ORIG_MAX_M}m, Z=0.95m, 75° vFOV, 2.0m",
            fill=(224, 210, 198),
            font=f_sub,
        )

        row_meta = [
            ("COLOR", (134, 34, 34), 1),
            ("GRAYSCALE (Rec.709)", (62, 58, 56), 2),
        ]

        for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
            y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
            draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
            b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
            bd = ImageDraw.Draw(b_im)
            bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(252, 246, 238, 255), font=f_badge)
            b_rot = b_im.rotate(90, expand=True)
            sheet.paste(b_rot, (4, y_top), b_rot)

            for c_idx, item in enumerate(cols):
                x_left = badge_w + pad + c_idx * (PANEL + pad)
                lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
                draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(44, 32, 28))
                draw.text((x_left + 8, y_top + 6), lbl, fill=(248, 242, 234), font=f_lbl)
                sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
                draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(146, 68, 62), width=1)

        sheet.save(out_path, format="PNG")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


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

    print(f"[1/6] Building {MODEL_ID} hunched stitched harlequin doll mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_stitchmirth_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print(f"[2/6] Painting 4 x {TEX_SIZE}x{TEX_SIZE} PBR textures ({BLEED_PX}px UV gutter dilation)...")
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
    cs_res = subprocess.run(
        ["node", str(CHECK_SCULPT), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-sculpt.mjs exit:", cs_res.returncode)
    for line in cs_res.stdout.strip().splitlines():
        print("       ", line)
    if cs_res.stderr.strip():
        print("      stderr:", cs_res.stderr.strip())

    vm_res = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH), str(glb_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
    print("      check-vendor-mesh.mjs exit:", vm_res.returncode)
    for line in vm_res.stdout.strip().splitlines():
        print("       ", line)
    if vm_res.stderr.strip():
        print("      stderr:", vm_res.stderr.strip())

    pf_res = subprocess.run(
        [
            sys.executable,
            str(PREFLIGHT_SCRIPT),
            str(glb_path),
            "--model",
            MODEL_ID,
            "--expected-assemblies",
            str(EXPECTED_ASSEMBLIES),
        ],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
    )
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
    metrics = {
        "asset": ASSET_NAME,
        "display_name": DISPLAY_NAME,
        "model": MODEL_ID,
        "gallery_id": GALLERY_ID,
        "collection": COLLECTION,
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
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "max_m_shelf": ORIG_MAX_M,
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
            "original_pack": "scenery/loop.glb",
            "original_raw_triangles": ORIG_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_delta": tri_count - ORIG_RAW_TRIS,
            "reduction_vs_raw_pct": red_raw,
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
