#!/usr/bin/env python3
"""
Neon Vendor-Art Low-Poly Sculpt — Gemini Rakk (tail_twins, Gallery #42, Two Player / Island-Gamepad)

Builds a clean, faithful, low-poly OPAQUE GLB replacement for tail_twins:
  - Target budget: ~2,600-3,900 tris (vs 13,431 packed tris in scenery/loop.glb = -74%+)
  - 1 OPAQUE PBR material (M_TailTwins), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "tail_twins"
  - Extras: {"model": "tail_twins", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithfully captures tail_twins.jpg iconic features & loop.glb footprint (~1.00 x 0.67 x 1.00):
      1. Two opposing agile alien twin warriors in bold Player-1 Crimson Red (-X) and
         Player-2 Vibrant Jade Green (+X) in mirror-lunging combat poses
      2. One continuous muscular scaled tail bridging both pelvises with a smooth
         crimson -> smoky-bronze -> jade-green gradient (1 single connected assembly!)
      3. Swept-back 4-blade head crest plumes, narrow pointed split-jaw masks,
         glowing golden-amber (Red) & electric-lime (Jade) eyes + forehead energy sigils
      4. Antique burnished-bronze harness straps, circular chest medallions, waist belts,
         wrist cuffs, and ankle rings with true metallic PBR contrast
      5. Dynamic clawed hands reaching outward and athletic digitigrade legs with angular
         knee armor fins and dark bronze-steel talons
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tail_twins"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/tail_twins.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "tail_twins"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_TailTwins"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Allocation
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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.0025,
                     meta_base=None) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.003 and rv1 > rv0 + 0.003, f"Grid cell too small for {prefix}_{i}"
        m = dict(meta_base or {})
        m["index"] = i
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, m))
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
                   rect: AtlasRect, scale_xyz=(1.0, 1.0, 1.0), rot_mat: Matrix = None,
                   deform_fn=None):
        c = Vector(center)
        R = rot_mat if rot_mat is not None else Matrix.Identity(3)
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
            va, vb = 1.0 - (r + 1) / rings, 1.0 - (r + 2) / rings
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / rings
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_lathe(self, name: str, role: str, center, profile_zr: list[tuple[float, float, float]],
                  segs: int, rect: AtlasRect, rot_mat: Matrix = None):
        c = Vector(center)
        R = rot_mat if rot_mat is not None else Matrix.Identity(3)

        def xform(x, y, z):
            return c + (R @ Vector((x, y, z)))

        z_top, rx_t, ry_t = profile_zr[0]
        z_bot, rx_b, ry_b = profile_zr[-1]
        h_cap_t = min(0.012, 0.35 * min(rx_t, ry_t))
        h_cap_b = min(0.012, 0.35 * min(rx_b, ry_b))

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
        tris, uvs = [], []

        v_r1 = 1.0 - 1.0 / total_steps
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((0, ring_ids[0][s], ring_ids[0][sn]))
            uvs.append(((um, 1.0), (u0, v_r1), (u1, v_r1)))

        for r in range(n_rings - 1):
            va, vb = 1.0 - (r + 1) / total_steps, 1.0 - (r + 2) / total_steps
            ra, rb = ring_ids[r], ring_ids[r + 1]
            for s in range(segs):
                sn = (s + 1) % segs
                u0, u1 = s / segs, (s + 1) / segs
                tris.append((ra[s], rb[s], rb[sn])); uvs.append(((u0, va), (u0, vb), (u1, vb)))
                tris.append((ra[s], rb[sn], ra[sn])); uvs.append(((u0, va), (u1, vb), (u1, va)))

        v_last = 1.0 / total_steps
        last_row = ring_ids[-1]
        for s in range(segs):
            sn = (s + 1) % segs
            u0, u1, um = s / segs, (s + 1) / segs, (s + 0.5) / segs
            tris.append((last_row[s], 1, last_row[sn]))
            uvs.append(((u0, v_last), (um, 0.0), (u1, v_last)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=True)

    def add_torus(self, name: str, role: str, center, major_r: float, minor_r: float,
                  segs_u: int, segs_v: int, rect: AtlasRect, rot_mat: Matrix = None,
                  scale_xyz=(1.0, 1.0, 1.0)):
        c = Vector(center)
        R = rot_mat if rot_mat is not None else Matrix.Identity(3)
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
                 segs: int, rect: AtlasRect, squash_b: float = 1.0):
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
            frames.append((ti, ni, ti.cross(ni).normalized()))

        verts, rings_idx = [], []
        t_s, n_s, b_s = frames[0]
        r_s = rads[0]
        apex_start = len(verts)
        verts.append(pts[0] - t_s * (r_s * 0.85))

        mid_s = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[0] - t_s * (r_s * 0.45) + (n_s * math.cos(th) + b_s * (math.sin(th) * squash_b)) * (r_s * 0.72)
            mid_s.append(len(verts)); verts.append(p)
        rings_idx.append(mid_s)

        for i in range(n_pts):
            ti, ni, bi = frames[i]
            ri = rads[i]
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                p = pts[i] + (ni * math.cos(th) + bi * (math.sin(th) * squash_b)) * ri
                row.append(len(verts)); verts.append(p)
            rings_idx.append(row)

        t_e, n_e, b_e = frames[-1]
        r_e = rads[-1]
        mid_e = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            p = pts[-1] + t_e * (r_e * 0.45) + (n_e * math.cos(th) + b_e * (math.sin(th) * squash_b)) * (r_e * 0.72)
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

    def add_claw_cone(self, name: str, role: str, base_pos, tip_pos, base_r: float, segs: int, rect: AtlasRect):
        """Sleek tapered sharp talon claw (rounded root cap, pointed tip)."""
        self.add_tube(name, role, [Vector(base_pos), Vector(tip_pos)], [base_r, base_r * 0.16], segs=segs, rect=rect)


# ---------------------------------------------------------------------------
# Build Gemini Rakk (tail_twins) Opposing Red & Jade Twin Warriors + Shared Tail
# ---------------------------------------------------------------------------
def build_tail_twins_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC UV ATLAS LAYOUT (1024x1024) ===
    # Left Half (u in [0.01..0.49]): RED TWIN (Player 1, Crimson + Gold Energy)
    # Right Half (u in [0.51..0.99]): JADE TWIN (Player 2, Jade Green + Neon Lime Energy)
    # Bottom Strip (v in [0.01..0.14]): SHARED GRADIENT TAIL + BRONZE HARNESS + TALONS
    # Wait: let's split cleanly into horizontal bands so ZERO rects overlap!
    #   Band 1 (v in [0.74..0.99]): Both Mask Heads (Red Left, Jade Right) + 4 Eyes + 8 Crest Plumes
    #   Band 2 (v in [0.46..0.73]): Both Torsos, Shoulders, Arms, Legs, Armor Plates
    #   Band 3 (v in [0.24..0.45]): Bronze Harnesses, Medallions, Belts, Wrist Cuffs, Ankle Rings
    #   Band 4 (v in [0.01..0.23]): Shared Crimson->Jade Scaled Tail + 24 Dark Steel-Bronze Talons

    r_shared_tail = reg(AtlasRect("shared_tail", "shared_tail", 0.010, 0.010, 0.420, 0.225))
    claw_rects = build_grid_rects("talon", "talon", 24, cols=6, rows=4, u0=0.435, v0=0.010, u1=0.990, v1=0.225, pad=0.0025)
    for r in claw_rects:
        atlas.append(r)
    claw_idx = 0

    def next_claw():
        nonlocal claw_idx
        r = claw_rects[claw_idx]
        claw_idx += 1
        return r

    bronze_rects = build_grid_rects("bronze", "bronze", 20, cols=5, rows=4, u0=0.010, v0=0.238, u1=0.990, v1=0.448, pad=0.003)
    for r in bronze_rects:
        atlas.append(r)
    brz_idx = 0

    def next_bronze():
        nonlocal brz_idx
        r = bronze_rects[brz_idx]
        brz_idx += 1
        return r

    def build_twin(prefix: str, team: str, root_origin: Vector, mirror_x: float,
                   yaw_rad: float, u_min: float, u_max: float):
        """
        Construct one complete twin warrior in local character frame, then transform to world!
        Local frame:
          - Front = -Y (character looks toward -Y in local coords!)
          - Up = +Z
          - Left/Right = ±X
        Then rotated by yaw_rad around Z so:
          - Red Twin (mirror_x = -1, yaw ~ -68 deg) faces outward-left-front (-X, -Y)
          - Jade Twin (mirror_x = +1, yaw ~ +68 deg) faces outward-right-front (+X, -Y)
        """
        R_twin = Matrix.Rotation(yaw_rad, 3, 'Z')

        def W(lx, ly, lz) -> Vector:
            return root_origin + (R_twin @ Vector((lx, ly, lz)))

        def W_pts(pts_local):
            return [W(*p) for p in pts_local]

        # Allocate UV slots cleanly inside [u_min, u_max]
        um = 0.5 * (u_min + u_max)
        r_head  = reg(AtlasRect(f"{prefix}_head", f"mask_{team}", u_min, 0.785, um - 0.004, 0.990, {"team": team}))
        eye_rs  = build_grid_rects(f"{prefix}_eye", f"eye_{team}", 2, 2, 1, u_min, 0.735, um - 0.004, 0.780, pad=0.002, meta_base={"team": team})
        crest_rs = build_grid_rects(f"{prefix}_crest", f"crest_{team}", 4, 2, 2, um + 0.004, 0.735, u_max, 0.990, pad=0.003, meta_base={"team": team})
        body_rs = build_grid_rects(f"{prefix}_body", f"body_{team}", 16, 4, 4, u_min, 0.460, u_max, 0.725, pad=0.0025, meta_base={"team": team})
        for r in eye_rs + crest_rs + body_rs:
            atlas.append(r)
        b_i = 0

        def next_body():
            nonlocal b_i
            r = body_rs[b_i]
            b_i += 1
            return r

        # 1. NARROW MASK-HEAD + POINTED SPLIT-JAW SNOUT + 2 GLOWING EYES + 4 SWEPT CREST BLADES
        head_c_loc = Vector((0.0, -0.075, 0.755))
        head_rot = R_twin @ Euler((0.20, 0.0, 0.0), 'XYZ').to_matrix()

        def alien_mask_deform(q: Vector, p_unit: Vector) -> Vector:
            # Elongate chin downward into pointed narrow mask-jaw + angular brow ridge!
            if p_unit.z < 0.0:
                t = -p_unit.z
                q.x *= (1.0 - 0.58 * (t ** 1.15))
                q.y *= (1.0 - 0.35 * (t ** 1.10))
                q.z *= (1.0 + 0.45 * (t ** 1.25))
            if p_unit.y < 0.0:
                # Forward mask beak ridge
                q.y *= 1.18
            return q

        mb.add_sphere(f"{prefix}_head", f"mask_{team}", W(*head_c_loc), 0.076, segs=8, rings=5,
                      rect=r_head, scale_xyz=(0.88, 1.08, 1.22), rot_mat=head_rot, deform_fn=alien_mask_deform)

        # 2 Glowing Alien Eyes embedded prominently in mask sockets!
        for ei, sx in enumerate([-1.0, +1.0]):
            ep = head_c_loc + Vector((sx * 0.032, -0.074, 0.008))
            mb.add_sphere(f"{prefix}_eye_{ei}", f"eye_{team}", W(*ep), 0.019, segs=6, rings=3, rect=eye_rs[ei])

        # 4 Broad Dramatic Swept-Back Curved Crest Plume Blades (iconic Gemini Rakk silhouette!)
        crest_defs = [
            ([(0.0, -0.068, 0.830), (0.0, 0.018, 0.920), (0.0, 0.165, 0.915)],
             [0.042, 0.036, 0.007]),
            ([(0.0, -0.048, 0.800), (0.0, 0.045, 0.862), (0.0, 0.195, 0.818)],
             [0.038, 0.032, 0.006]),
            ([(-0.036, -0.044, 0.785), (-0.052, 0.042, 0.825), (-0.038, 0.172, 0.752)],
             [0.030, 0.026, 0.006]),
            ([( 0.036, -0.044, 0.785), ( 0.052, 0.042, 0.825), ( 0.038, 0.172, 0.752)],
             [0.030, 0.026, 0.006]),
        ]
        for ci, (cpts, crads) in enumerate(crest_defs):
            mb.add_tube(f"{prefix}_crest_{ci}", f"crest_{team}", W_pts(cpts), crads, segs=5, rect=crest_rs[ci], squash_b=0.45)

        # 2. MUSCULAR NECK, ATHLETIC TORSO & SHOULDER DELTOIDS
        mb.add_tube(f"{prefix}_neck", f"body_{team}", W_pts([(0.0, -0.048, 0.720), (0.0, -0.014, 0.635)]),
                    [0.032, 0.040], segs=5, rect=next_body())

        torso_rot = R_twin @ Euler((0.22, 0.0, 0.0), 'XYZ').to_matrix()
        mb.add_lathe(
            f"{prefix}_torso", f"body_{team}", W(0.0, -0.010, 0.545),
            [
                (+0.112, 0.082, 0.064),
                (+0.052, 0.072, 0.058),
                (-0.015, 0.052, 0.048),
                (-0.082, 0.066, 0.056),
            ],
            segs=8, rect=next_body(), rot_mat=torso_rot,
        )

        mb.add_sphere(f"{prefix}_shldr_l", f"body_{team}", W(-0.086, -0.032, 0.628), 0.046, segs=6, rings=3,
                      rect=next_body(), scale_xyz=(1.12, 1.0, 1.18), rot_mat=R_twin)
        mb.add_sphere(f"{prefix}_shldr_r", f"body_{team}", W(+0.086, -0.032, 0.628), 0.046, segs=6, rings=3,
                      rect=next_body(), scale_xyz=(1.12, 1.0, 1.18), rot_mat=R_twin)

        # 3. ORNATE ANTIQUE BURNISHED-BRONZE HARNESS, CHEST MEDALLION & WAIST BELT
        mb.add_tube(f"{prefix}_strap_l", "bronze", W_pts([(-0.056, -0.064, 0.660), (0.0, -0.076, 0.580), (0.052, -0.052, 0.490)]),
                    0.014, segs=5, rect=next_bronze())
        mb.add_tube(f"{prefix}_strap_r", "bronze", W_pts([(0.056, -0.064, 0.660), (0.0, -0.076, 0.580), (-0.052, -0.052, 0.490)]),
                    0.014, segs=5, rect=next_bronze())
        mb.add_torus(f"{prefix}_chest_ring", "bronze", W(0.0, -0.076, 0.588), major_r=0.028, minor_r=0.009,
                     segs_u=8, segs_v=4, rect=next_bronze(), rot_mat=R_twin @ Euler((math.pi * 0.5, 0.0, 0.0), 'XYZ').to_matrix())
        mb.add_torus(f"{prefix}_waist_belt", "bronze", W(0.0, 0.002, 0.478), major_r=0.066, minor_r=0.015,
                     segs_u=8, segs_v=4, rect=next_bronze(), rot_mat=R_twin @ Euler((0.18, 0.0, 0.0), 'XYZ').to_matrix(),
                     scale_xyz=(1.05, 0.92, 1.0))

        # 4. TWO DYNAMIC BEEFIER CLAWED ARMS
        arm_configs = [
            ("arm_hi",
             [(-0.086, -0.032, 0.628), (-0.125, -0.102, 0.622), (-0.112, -0.182, 0.672), (-0.095, -0.228, 0.708)],
             (-0.098, -0.222, 0.704), (-0.088, -0.254, 0.720),
             [(-0.034, -0.064, +0.032), (0.002, -0.074, +0.008), (+0.030, -0.060, -0.030)]),
            ("arm_lo",
             [( 0.086, -0.032, 0.628), ( 0.124, -0.096, 0.562), ( 0.118, -0.182, 0.545), ( 0.098, -0.246, 0.578)],
             ( 0.100, -0.238, 0.575), ( 0.092, -0.272, 0.592),
             [(+0.034, -0.064, +0.034), (-0.002, -0.076, +0.006), (-0.030, -0.060, -0.030)]),
        ]
        for sfx, apts, cpos, ppos, tdirs in arm_configs:
            mb.add_tube(f"{prefix}_{sfx}", f"body_{team}", W_pts(apts), [0.036, 0.031, 0.028, 0.025], segs=5, rect=next_body())
            mb.add_torus(f"{prefix}_{sfx}_cuff", "bronze", W(*cpos), major_r=0.026, minor_r=0.009,
                         segs_u=7, segs_v=4, rect=next_bronze(), rot_mat=R_twin @ Euler((math.pi * 0.45, 0.0, 0.0), 'XYZ').to_matrix())
            mb.add_sphere(f"{prefix}_{sfx}_palm", f"body_{team}", W(*ppos), 0.030, segs=5, rings=3, rect=next_body(), rot_mat=R_twin)
            for ti, td in enumerate(tdirs):
                t_start = Vector(ppos) + Vector(td) * 0.22
                t_end = Vector(ppos) + Vector(td) * 1.24
                mb.add_claw_cone(f"{prefix}_{sfx}_claw_{ti}", "talon", W(*t_start), W(*t_end), base_r=0.012, segs=4, rect=next_claw())

        # 5. TWO ATHLETIC DIGITIGRADE LEGS WITH KNEE ARMOR + BRONZE ANKLE RINGS + 3-CLAWED FEET
        leg_configs = [
            ("leg_front",
             [( 0.048, -0.012, 0.458), ( 0.068, -0.148, 0.382), ( 0.058, -0.090, 0.208), ( 0.054, -0.118, 0.072)],
             ( 0.068, -0.162, 0.376),
             ( 0.054, -0.115, 0.090),
             ( 0.054, -0.136, 0.046),
             [(-0.034, -0.088, -0.024), (0.002, -0.104, -0.026), (+0.036, -0.086, -0.024)]),
            ("leg_rear",
             [(-0.048,  0.016, 0.458), (-0.072,  0.092, 0.365), (-0.066,  0.148, 0.236), (-0.072,  0.115, 0.152)],
             (-0.074,  0.098, 0.360),
             (-0.070,  0.118, 0.168),
             (-0.072,  0.100, 0.134),
             [(-0.030, -0.074, -0.024), (0.000, -0.088, -0.026), (+0.030, -0.074, -0.024)]),
        ]
        for sfx, lpts, kpos, apos, fpos, fdirs in leg_configs:
            mb.add_tube(f"{prefix}_{sfx}", f"body_{team}", W_pts(lpts), [0.052, 0.040, 0.031, 0.026], segs=5, rect=next_body())
            mb.add_sphere(f"{prefix}_{sfx}_knee", f"body_{team}", W(*kpos), 0.038, segs=5, rings=3,
                          rect=next_body(), scale_xyz=(0.88, 1.42, 1.22), rot_mat=R_twin)
            mb.add_torus(f"{prefix}_{sfx}_ank", "bronze", W(*apos), major_r=0.029, minor_r=0.010,
                         segs_u=7, segs_v=4, rect=next_bronze(), rot_mat=R_twin)
            mb.add_sphere(f"{prefix}_{sfx}_foot", f"body_{team}", W(*fpos), 0.032, segs=5, rings=3,
                          rect=next_body(), scale_xyz=(1.12, 1.42, 0.72), rot_mat=R_twin)
            for ti, td in enumerate(fdirs):
                t_start = Vector(fpos) + Vector(td) * 0.25
                t_end = Vector(fpos) + Vector(td) * 1.18
                mb.add_claw_cone(f"{prefix}_{sfx}_claw_{ti}", "talon", W(*t_start), W(*t_end), base_r=0.013, segs=4, rect=next_claw())

        mb.add_torus(f"{prefix}_thigh_ring", "bronze", W(0.056, -0.084, 0.422), major_r=0.048, minor_r=0.010,
                     segs_u=7, segs_v=4, rect=next_bronze(), rot_mat=R_twin @ Euler((0.65, 0.0, 0.0), 'XYZ').to_matrix())
        assert b_i <= 16, f"Used {b_i} body rects"

        return W(0.0, 0.038, 0.470)

    # Closer spacing + 56-deg front-angled dynamic stance -> matches loop.glb ~1.0 x 0.52 x 0.98 stature
    # AND reveals BOTH twins' alien masks, glowing eyes, forehead runes & bronze harnesses cleanly!
    red_root = Vector((-0.195, 0.052, 0.068))
    red_pelvis = build_twin("red", "red", red_root, mirror_x=-1.0, yaw_rad=math.radians(-56.0), u_min=0.010, u_max=0.492)

    jade_root = Vector((+0.185, -0.048, 0.000))
    jade_pelvis = build_twin("jade", "jade", jade_root, mirror_x=+1.0, yaw_rad=math.radians(+56.0), u_min=0.508, u_max=0.990)

    p_start = red_pelvis + Vector((-0.025, 0.0, 0.005))
    p_end = jade_pelvis + Vector((+0.025, 0.0, 0.005))
    tail_pts, tail_rads = [], []
    n_t = 6
    for i in range(n_t):
        t = i / (n_t - 1)
        p = p_start.lerp(p_end, t)
        sag = -0.064 * math.sin(math.pi * t)
        bow_y = 0.042 * math.sin(math.pi * t)
        tail_pts.append(p + Vector((0.0, bow_y, sag)))
        tail_rads.append(0.050 - 0.016 * math.sin(math.pi * t))
    mb.add_tube("shared_tail", "shared_tail", tail_pts, tail_rads, segs=7, rect=r_shared_tail)

    assert claw_idx == 24, f"Expected 24 talons, used {claw_idx}"
    assert brz_idx == 18 or brz_idx <= 20, f"Used {brz_idx} bronze rects"

    # -----------------------------------------------------------------------
    # Normalize all vertices: X_center = 0, Y_center = 0, Z_min = 0, max_extent = 1.0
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
# Procedural 4 x 1024x1024 PBR Texture Painter
# (Crimson Red vs Vibrant Jade Scales, Glowing Energy Sigils, Burnished Bronze, Talons)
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
    nx, ny, nz = -gx * strength, gy * strength, np.ones_like(height)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    return np.stack([(nx / ln) * 0.5 + 0.5, (ny / ln) * 0.5 + 0.5, (nz / ln) * 0.5 + 0.5], axis=-1)


def team_palette(team: str):
    if team == "red":
        return (
            np.array([0.36, 0.04, 0.07], dtype=np.float32),
            np.array([0.78, 0.13, 0.19], dtype=np.float32),
            np.array([0.97, 0.44, 0.38], dtype=np.float32),
            np.array([1.00, 0.78, 0.16], dtype=np.float32),
        )
    else:
        return (
            np.array([0.06, 0.27, 0.16], dtype=np.float32),
            np.array([0.16, 0.58, 0.34], dtype=np.float32),
            np.array([0.58, 0.90, 0.60], dtype=np.float32),
            np.array([0.72, 1.00, 0.18], dtype=np.float32),
        )


def paint_pbr_textures(atlas: list[AtlasRect]):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    alb = np.full((H, W, 3), 0.22, dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.45
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=2)

        if rect.role.startswith("mask_"):
            team = rect.meta["team"]
            c_lo, c_mid, c_hi, c_glow = team_palette(team)
            scales = _smooth_noise_2d(lu, lv, seed=100 + idx, freq_u=10.0, freq_v=8.0)
            ridge = np.clip(0.55 * scales + 0.45 * lv, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - ridge[:, :, None]) + c_mid[None, None, :] * ridge[:, :, None]

            # Front mask center (u=0.5, v=0.5)
            sx = (lu - 0.50) * 2.0
            sy = lv - 0.50

            # Iconic vertical dark serrated beak-slit mouth (below eyes, sy in [-0.42..0.02])
            slit_w = 0.048 * np.clip((sy + 0.42) / 0.44, 0.12, 1.0)
            slit_m = np.where((sy > -0.44) & (sy < 0.02), np.clip((slit_w - np.abs(sx)) / 0.012, 0.0, 1.0), 0.0)
            # Tiny gleaming white jagged teeth lining the narrow vertical jaw slit!
            teeth = np.where((sy > -0.38) & (sy < -0.02) & (np.abs(sx) < slit_w * 0.92) & (np.abs(sx) > slit_w * 0.35),
                             np.clip(np.sin(sy * 130.0) * 0.5 + 0.5, 0.0, 1.0), 0.0)
            col = col * (1.0 - slit_m[:, :, None]) + np.array([0.05, 0.04, 0.06]) * slit_m[:, :, None]
            col = col * (1.0 - 0.75 * teeth[:, :, None]) + np.array([0.92, 0.90, 0.86]) * (0.75 * teeth[:, :, None])

            # Dark eye socket recess shadows flanking bridge of mask
            sock_l = np.exp(-(((sx + 0.14) / 0.085) ** 2 + ((sy - 0.02) / 0.075) ** 2))
            sock_r = np.exp(-(((sx - 0.14) / 0.085) ** 2 + ((sy - 0.02) / 0.075) ** 2))
            sock = np.clip(sock_l + sock_r, 0.0, 1.0)
            col = col * (1.0 - 0.72 * sock[:, :, None]) + np.array([0.06, 0.04, 0.06]) * (0.72 * sock[:, :, None])

            # Iconic GLOWING FOREHEAD TEARDROP/DIAMOND RUNE SIGIL (sy in [+0.12..+0.42])!
            fy = (sy - 0.25) / 0.15
            fx = sx / (0.085 * np.clip(1.0 - 0.55 * np.abs(fy), 0.25, 1.0))
            rune_d = np.sqrt(fx * fx + fy * fy)
            rune_ring = np.clip((1.0 - np.abs(rune_d - 0.72) / 0.22), 0.0, 1.0) * (sy > 0.08)
            rune_dot = np.exp(-(((sx) / 0.025) ** 2 + ((sy - 0.23) / 0.032) ** 2))
            rune = np.clip(rune_ring + rune_dot * 0.9, 0.0, 1.0)
            col = col * (1.0 - rune[:, :, None]) + c_glow[None, None, :] * rune[:, :, None]

            # Highlight ridges framing brow
            brow_hi = np.clip(1.0 - np.abs(sy - 0.12 - 0.25 * np.abs(sx)) / 0.045, 0.0, 1.0) * (np.abs(sx) < 0.28)
            col = col * (1.0 - 0.45 * brow_hi[:, :, None]) + c_hi[None, None, :] * (0.45 * brow_hi[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.78 + 0.22 * ridge - 0.35 * sock, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.12 * brow_hi, 0.25, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.08
            nrm[y0:y1, x0:x1] = _height_to_normal(ridge + 0.3 * rune - 0.4 * slit_m, strength=2.6)
            emi[y0:y1, x0:x1] = np.clip(c_glow[None, None, :] * (rune[:, :, None] * 0.95), 0.0, 1.0)

        elif rect.role.startswith("eye_"):
            team = rect.meta["team"]
            _, _, _, c_glow = team_palette(team)
            # Intense blazing alien eye orb (bright white-hot center + saturated amber/lime corona!)
            r_c = np.sqrt(((lu - 0.50) * 2.0) ** 2 + ((lv - 0.50) * 2.0) ** 2)
            hot = np.exp(-(r_c / 0.45) ** 2)
            col = c_glow[None, None, :] * (1.0 - 0.55 * hot[:, :, None]) + np.array([1.0, 0.98, 0.85]) * (0.55 * hot[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 1.0
            orm[y0:y1, x0:x1, 1] = 0.08
            orm[y0:y1, x0:x1, 2] = 0.0
            emi[y0:y1, x0:x1] = np.clip(col * 0.98, 0.0, 1.0)

        elif rect.role.startswith("crest_"):
            team = rect.meta["team"]
            c_lo, c_mid, c_hi, c_glow = team_palette(team)
            # Swept armored crest blade with longitudinal ridges, pale tip highlight & glowing inner vein!
            rib = 0.5 + 0.35 * np.sin(2.0 * math.pi * lv * 6.0) + 0.15 * _smooth_noise_2d(lu, lv, seed=220 + idx, freq_u=6.0, freq_v=8.0)
            tip_grad = np.clip(lu, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - 0.65 * rib[:, :, None]) + c_mid[None, None, :] * (0.65 * rib[:, :, None])
            col = col * (1.0 - 0.42 * tip_grad[:, :, None]) + c_hi[None, None, :] * (0.42 * tip_grad[:, :, None])
            # Glowing spine streak along base-to-mid of crest
            vein = np.exp(-(((lv - 0.50) / 0.06) ** 2)) * np.clip(1.0 - lu * 1.15, 0.0, 1.0)
            col = col * (1.0 - 0.75 * vein[:, :, None]) + c_glow[None, None, :] * (0.75 * vein[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.75 + 0.25 * rib, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.36 - 0.10 * tip_grad, 0.22, 0.44)
            orm[y0:y1, x0:x1, 2] = 0.12
            nrm[y0:y1, x0:x1] = _height_to_normal(rib, strength=2.8)
            emi[y0:y1, x0:x1] = np.clip(c_glow[None, None, :] * (vein[:, :, None] * 0.72), 0.0, 0.85)

        elif rect.role.startswith("body_"):
            team = rect.meta["team"]
            c_lo, c_mid, c_hi, c_glow = team_palette(team)
            # Muscular alien chitin/scale texture + subtle glowing energy accent line!
            muscle = _smooth_noise_2d(lu, lv, seed=350 + idx * 13, freq_u=8.0, freq_v=10.0)
            scale_pat = 0.5 + 0.28 * np.sin(2.0 * math.pi * lu * 14.0) * np.cos(2.0 * math.pi * lv * 12.0)
            h_m = np.clip(0.62 * muscle + 0.38 * scale_pat, 0.0, 1.0)
            col = c_lo[None, None, :] * (1.0 - h_m[:, :, None]) + c_mid[None, None, :] * h_m[:, :, None]
            armor_hi = np.clip((h_m - 0.68) / 0.32, 0.0, 1.0)
            col = col * (1.0 - 0.42 * armor_hi[:, :, None]) + c_hi[None, None, :] * (0.42 * armor_hi[:, :, None])

            # Glowing energy rune stripe along limbs/knees/shoulders (signature of tail_twins.jpg!)
            rune_line = np.exp(-(((lv - 0.50) / 0.045) ** 2)) * np.exp(-(((lu - 0.50) / 0.28) ** 2))
            col = col * (1.0 - 0.80 * rune_line[:, :, None]) + c_glow[None, None, :] * (0.80 * rune_line[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_m, 0.65, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.44 - 0.14 * armor_hi, 0.26, 0.52)
            orm[y0:y1, x0:x1, 2] = 0.10
            nrm[y0:y1, x0:x1] = _height_to_normal(h_m, strength=3.0)
            emi[y0:y1, x0:x1] = np.clip(c_glow[None, None, :] * (rune_line[:, :, None] * 0.65), 0.0, 0.80)

        elif rect.role == "shared_tail":
            # ICONIC CONTINUOUS SCALED GRADIENT TAIL: Crimson Red (u=0) -> Warm Bronze-Olive -> Vibrant Jade Green (u=1)!
            r_lo, r_mid, r_hi, _ = team_palette("red")
            g_lo, g_mid, g_hi, _ = team_palette("jade")
            t_blend = np.clip((lu - 0.15) / 0.70, 0.0, 1.0)
            # Smooth S-curve transition
            t_s = t_blend * t_blend * (3.0 - 2.0 * t_blend)

            # Segmented reptilian/alien ridge plates along tail length (lu)
            segs_t = 0.5 + 0.42 * np.sin(2.0 * math.pi * lu * 24.0)
            scales_t = _smooth_noise_2d(lu, lv, seed=777, freq_u=16.0, freq_v=8.0)
            h_t = np.clip(0.68 * segs_t + 0.32 * scales_t, 0.0, 1.0)

            base_lo = r_lo[None, None, :] * (1.0 - t_s[:, :, None]) + g_lo[None, None, :] * t_s[:, :, None]
            base_mid = r_mid[None, None, :] * (1.0 - t_s[:, :, None]) + g_mid[None, None, :] * t_s[:, :, None]
            base_hi = r_hi[None, None, :] * (1.0 - t_s[:, :, None]) + g_hi[None, None, :] * t_s[:, :, None]
            col = base_lo * (1.0 - h_t[:, :, None]) + base_mid * h_t[:, :, None]
            ridge = np.clip((h_t - 0.72) / 0.28, 0.0, 1.0)
            col = col * (1.0 - 0.38 * ridge[:, :, None]) + base_hi * (0.38 * ridge[:, :, None])

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.74 + 0.26 * h_t, 0.68, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.42 - 0.12 * ridge, 0.26, 0.48)
            orm[y0:y1, x0:x1, 2] = 0.12
            nrm[y0:y1, x0:x1] = _height_to_normal(h_t, strength=3.6)

        elif rect.role == "bronze":
            # Ornate Antique Burnished-Bronze Harness, Medallions, Belts, Wrist Cuffs & Ankle Rings!
            hammer = _smooth_noise_2d(lu, lv, seed=900 + idx * 7, freq_u=10.0, freq_v=6.0)
            rivet = 0.5 + 0.35 * np.sin(2.0 * math.pi * lu * 8.0) * np.exp(-(((lv - 0.50) / 0.22) ** 2))
            h_br = np.clip(0.55 * hammer + 0.45 * rivet, 0.0, 1.0)
            b_lo = np.array([0.42, 0.31, 0.14], dtype=np.float32)
            b_hi = np.array([0.82, 0.68, 0.36], dtype=np.float32)
            col = b_lo[None, None, :] * (1.0 - h_br[:, :, None]) + b_hi[None, None, :] * h_br[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 + 0.20 * h_br, 0.75, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.36 - 0.12 * h_br, 0.22, 0.42)
            orm[y0:y1, x0:x1, 2] = 0.86  # rich authentic burnished bronze metal!
            nrm[y0:y1, x0:x1] = _height_to_normal(h_br, strength=2.4)

        elif rect.role == "talon":
            # Sharp dark tempered steel-bronze claws (darker base fading to polished bone/bronze tip!)
            tip = np.clip(lu, 0.0, 1.0)
            t_lo = np.array([0.16, 0.14, 0.12], dtype=np.float32)
            t_hi = np.array([0.52, 0.46, 0.38], dtype=np.float32)
            col = t_lo[None, None, :] * (1.0 - tip[:, :, None]) + t_hi[None, None, :] * tip[:, :, None]
            alb[y0:y1, x0:x1] = col
            orm[y0:y1, x0:x1, 0] = 0.90
            orm[y0:y1, x0:x1, 1] = 0.28
            orm[y0:y1, x0:x1, 2] = 0.45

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
# Single OPAQUE PBR Material (M_TailTwins)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path: Path, orm_path: Path, normal_path: Path, emissive_path: Path):
    mat = bpy.data.materials.new(name=MAT_NAME)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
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
    bsdf.inputs["Emission Strength"].default_value = 0.90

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

    world = bpy.data.worlds.new("TailTwins_Studio")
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


def setup_studio_lights(target=(0.0, 0.0, 0.46)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.05), t, 155.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 100.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.35, 1.90), t, 130.0, 1.6, (1.0, 0.96, 0.96))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (0.94, 1.0, 0.96))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="tail_twins_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB and render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.45))

    def render_view(name, loc, tgt, lens=46.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched Portrait 3/4 (slight front-right dynamic angle matching tail_twins.jpg!)
    im_3q = render_view("portrait_3q", (0.32, -1.78, 0.56), (0.0, 0.0, 0.45), lens=46.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.85, 0.46), (0.0, 0.0, 0.45), lens=46.0)
    # Turned Back/Side 3/4 Profile (shows continuous red->jade shared tail bridge & opposing crests!)
    im_back_3q = render_view("side_back", (-1.15, 1.52, 0.60), (0.0, 0.0, 0.45), lens=46.0)

    # 2. Exact BOPIS Cart-Height Shelf Pickup (Z=0.95m, 75 deg vFOV, 2.0m stop)
    # Side-by-side: LEFT = Original loop.glb (13,431t packed / 13,303t) | RIGHT = New Low-Poly tail_twins
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(LOOP_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == "tail_twins":
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None
    orig_obj.name = "orig_tail_twins"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    HERO_SCALE = 0.82  # ~0.818 m shelf size from inventory!
    X_SEP = 0.56
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.90, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.90, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.54, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.92))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.92), vfov_deg=75.0)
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

    im_cart_col = annotate_cart(im_cart, "LEFT: Original (13,431t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (tail_twins.jpg)", ref_im, to_rec709_luma(ref_im)),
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
    f_title = load_font(21, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    pct = round((1.0 - tri_count / 13431.0) * 100.0, 1)
    draw.text((16, 10), f"Gemini Rakk (tail_twins, Gallery #42, Two Player) — Neon Low-Poly Proof Sheet ({tri_count:,} tris · -{pct}% · 1 OPAQUE PBR · 4×1K)",
              fill=(248, 245, 255), font=f_title)
    draw.text((16, 41), "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
              fill=(192, 186, 212), font=f_sub)

    row_meta = [("COLOR", (64, 46, 102), 1), ("GRAYSCALE (Rec.709)", (58, 60, 68), 2)]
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

    print("[1/6] Building clean low-poly Gemini Rakk (tail_twins) mesh...")
    obj, atlas, shells_info = build_tail_twins_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Painting 4 x 1024x1024 bespoke PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(atlas)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 tail_twins.glb...")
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
        "display_name": "Gemini Rakk",
        "gallery_source": 42,
        "shelf_context": "Two Player / Island-Gamepad (scenery/loop.glb, up to 0.818 m)",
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
            "original_packed_inventory_triangles": 13431,
            "original_loop_glb_triangles": 13303,
            "new_triangles": preflight_json["triangles"],
            "triangle_reduction_pct_vs_packed": round((1.0 - preflight_json["triangles"] / 13431.0) * 100.0, 2),
            "original_dims_blender_xyz": [1.0, 0.6711, 0.9964],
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
