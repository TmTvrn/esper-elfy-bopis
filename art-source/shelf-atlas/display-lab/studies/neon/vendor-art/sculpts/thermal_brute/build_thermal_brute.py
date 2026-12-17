#!/usr/bin/env python3
"""
Neon Vendor Art Sculpt Worker 5 — Embersight (thermal_brute, Gallery Source #11, Science / Heat Vision)
"The gradient from yellow chest to blue spines illustrates a thermal camera."

Builds a clean, faithful, low-poly OPAQUE GLB replacement for thermal_brute:
  - Target budget: ~2,400–3,900 tris (vs 4,597 raw tris in station.glb)
  - 1 OPAQUE PBR material (M_ThermalBrute), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
  - Exact engine root node name: "thermal_brute"
  - Exact node extras: {"model": "thermal_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Faithful to thermal_brute.jpg & station.glb shelf pose (~0.83 x 1.00 x 0.87):
      1. Hulking quadrupedal silhouette with arched blazing-yellow barrel chest & massive deltoid shoulders
      2. Seven curved swept-back shark-fin dorsal spines rising to Z~0.87 in rich deep cobalt/ultramarine blue
      3. Compact fierce crouched skull nestled between shoulders with heavy brow, tight triad of
         3 blazing white-yellow eyes, wide-open incandescent furnace maw, and 6 sharp fangs
      4. Massive flared forearms + wide-splayed 4-clawed grasping cobalt-blue front hands (dynamic prowling stride)
      5. Muscular tapered hindquarters + planted 3-clawed cobalt-blue hind paws
      6. Continuous 3D world-space FLIR Ironbow false-color thermal-camera gradient baked
         directly into 1024x1024 PBR textures: incandescent white-yellow chest/mouth/eyes ->
         fiery golden-orange musculature -> crisp crimson-magenta transition band ->
         deep electric cobalt/ultramarine blue dorsal spines & hooked claws!
  - Passes node tools/check-sculpt.mjs + all 12 neon_preflight.py zero-defect gates
  - Renders mandatory 2x5 proof_sheet.png (Color + Rec.709 Grayscale):
      Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back Profile | BOPIS Cart 2.0m (Orig vs New)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/thermal_brute"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/thermal_brute.jpg"
STATION_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/station.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"

MODEL_ID = "thermal_brute"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_ThermalBrute"
EXPECTED_ASSEMBLIES = 1
TEX_SIZE = 1024
ORIGINAL_RAW_TRIS = 4597
ORIGINAL_DIMS_BLENDER = [0.8334, 1.0, 0.87216]

# Semantic role IDs for 3D thermal baking
ROLE_IDS = {
    "torso": 1,
    "head": 2,
    "jaw": 3,
    "mouth": 4,
    "eye": 5,
    "fang": 6,
    "shoulder": 7,
    "forelimb": 8,
    "palm": 9,
    "claw": 10,
    "hind_leg": 11,
    "hind_foot": 12,
    "hind_claw": 13,
    "spine": 14,
}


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
                     u0: float, v0: float, u1: float, v1: float, pad: float = 0.005) -> list[AtlasRect]:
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
        assert ru1 > ru0 + 0.006 and rv1 > rv0 + 0.006, f"Grid cell too small for {prefix}_{i}"
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, {"index": i}))
    return rects


# ---------------------------------------------------------------------------
# Sculpted Organic Watertight MeshBuilder (Zero Defects, Outward Normals)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.vert_role: list[int] = []
        self.vert_param: list[float] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _add_shell(self, name: str, role: str, local_verts: list[Vector],
                   local_tris: list[tuple[int, int, int]],
                   local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
                   rect: AtlasRect, local_params: list[float] | None = None,
                   smooth_flags: list[bool] | bool = True):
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
        rid = ROLE_IDS[role]
        self.verts.extend(local_verts)
        self.vert_role.extend([rid] * len(local_verts))
        if local_params is None:
            self.vert_param.extend([0.5] * len(local_verts))
        else:
            assert len(local_params) == len(local_verts)
            self.vert_param.extend(local_params)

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
                   deform_fn=None, param_fn=None):
        c = Vector(center)
        R = Euler(rot_euler, "XYZ").to_matrix()
        sx, sy, sz = scale_xyz

        verts = []
        params = []

        def xform(p: Vector) -> tuple[Vector, float]:
            q = Vector((p.x * radius * sx, p.y * radius * sy, p.z * radius * sz))
            if deform_fn is not None:
                q = deform_fn(p, q)
            wp = c + (R @ q)
            pr = param_fn(p, wp) if param_fn is not None else 0.5
            return wp, pr

        v0, p0 = xform(Vector((0.0, 0.0, 1.0)))
        verts.append(v0); params.append(p0)
        v1, p1 = xform(Vector((0.0, 0.0, -1.0)))
        verts.append(v1); params.append(p1)

        ring_ids = []
        for r in range(1, rings):
            phi = math.pi * r / rings
            sp, cp = math.sin(phi), math.cos(phi)
            row = []
            for s in range(segs):
                theta = math.pi * 0.5 + 2.0 * math.pi * (s / segs)
                unit_p = Vector((sp * math.cos(theta), sp * math.sin(theta), cp))
                wp, pr = xform(unit_p)
                row.append(len(verts))
                verts.append(wp)
                params.append(pr)
            ring_ids.append(row)

        tris = []
        uvs = []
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

        self._add_shell(name, role, verts, tris, uvs, rect, local_params=params, smooth_flags=True)

    def add_sculpted_loft(self, name: str, role: str, stations: list[dict],
                          segs: int, rect: AtlasRect,
                          up_hint=Vector((0.0, 0.0, 1.0)),
                          cap_start_scale: float = 0.72, cap_end_scale: float = 0.72,
                          param_start: float = 0.0, param_end: float = 1.0):
        """
        Smooth watertight organic anatomical loft along centerline `stations`.
        Uses smooth 2-ring hemispherical dome caps at both ends -> zero 90-deg normal kinks!
        """
        pts = [Vector(st["pos"]) for st in stations]
        n_pts = len(pts)
        assert n_pts >= 2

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
        uh = up_hint.normalized()
        if abs(t0.dot(uh)) > 0.92:
            uh = Vector((0.0, 1.0, 0.0)) if abs(t0.y) < 0.9 else Vector((1.0, 0.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()
        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            t_prev, n_prev, b_prev = frames[-1]
            axis = t_prev.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, t_prev.dot(ti))))
                rot = Matrix.Rotation(ang, 3, axis.normalized())
                ni = (rot @ n_prev).normalized()
            else:
                ni = n_prev.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            if bi.dot(b_prev) < 0.0:
                bi = -bi
                ni = -ni
            frames.append((ti, ni, bi))

        def eval_ring_point(st, frame, th, rad_mul=1.0):
            _, ni, bi = frame
            ct, st_sin = math.cos(th), math.sin(th)
            rx = st["rx"] * rad_mul
            rz_top = st.get("rz_top", st["rx"]) * rad_mul
            rz_bot = st.get("rz_bot", rz_top) * rad_mul
            rz = rz_top if st_sin >= 0.0 else rz_bot

            ridge = st.get("ridge_top", 0.0)
            if ridge > 0.0 and st_sin > 0.0:
                rz *= 1.0 + ridge * (st_sin ** 3)
            flat_b = st.get("flat_bot", 0.0)
            if flat_b > 0.0 and st_sin < 0.0:
                rz *= 1.0 - flat_b * (abs(st_sin) ** 2.2)
            bulge_s = st.get("bulge_side", 0.0)
            if bulge_s != 0.0:
                rx *= 1.0 + bulge_s * (abs(ct) ** 2) * (0.5 + 0.5 * st_sin)

            return ni * (ct * rx) + bi * (st_sin * rz)

        verts = []
        params = []
        rings_idx = []

        # Start dome cap
        st_s = stations[0]
        fr_s = frames[0]
        rs_avg = 0.5 * (st_s["rx"] + st_s.get("rz_top", st_s["rx"]))
        pr_s = st_s.get("param", param_start)
        apex_start = len(verts)
        verts.append(pts[0] - fr_s[0] * (rs_avg * cap_start_scale * 0.92))
        params.append(pr_s)

        mid_s_row = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            off = eval_ring_point(st_s, fr_s, th, rad_mul=0.72)
            mid_s_row.append(len(verts))
            verts.append(pts[0] - fr_s[0] * (rs_avg * cap_start_scale * 0.48) + off)
            params.append(pr_s)
        rings_idx.append(mid_s_row)

        # Body rings
        for i in range(n_pts):
            st = stations[i]
            fr = frames[i]
            t_frac = i / max(1, n_pts - 1)
            pr_i = st.get("param", param_start + (param_end - param_start) * t_frac)
            row = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs
                off = eval_ring_point(st, fr, th, rad_mul=1.0)
                row.append(len(verts))
                verts.append(pts[i] + off)
                params.append(pr_i)
            rings_idx.append(row)

        # End dome cap
        st_e = stations[-1]
        fr_e = frames[-1]
        re_avg = 0.5 * (st_e["rx"] + st_e.get("rz_top", st_e["rx"]))
        pr_e = st_e.get("param", param_end)
        mid_e_row = []
        for j in range(segs):
            th = 2.0 * math.pi * j / segs
            off = eval_ring_point(st_e, fr_e, th, rad_mul=0.72)
            mid_e_row.append(len(verts))
            verts.append(pts[-1] + fr_e[0] * (re_avg * cap_end_scale * 0.48) + off)
            params.append(pr_e)
        rings_idx.append(mid_e_row)

        apex_end = len(verts)
        verts.append(pts[-1] + fr_e[0] * (re_avg * cap_end_scale * 0.92))
        params.append(pr_e)

        total_rings = len(rings_idx)
        total_steps = total_rings + 1
        tris = []
        uvs = []

        u_r0 = 1.0 / total_steps
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((apex_start, rings_idx[0][jn], rings_idx[0][j]))
            uvs.append(((0.0, vm), (u_r0, v1), (u_r0, v0)))

        for r in range(total_rings - 1):
            ua = (r + 1) / total_steps
            ub = (r + 2) / total_steps
            ra, rb = rings_idx[r], rings_idx[r + 1]
            for j in range(segs):
                jn = (j + 1) % segs
                v0, v1 = j / segs, (j + 1) / segs
                a0, a1, b0, b1 = ra[j], ra[jn], rb[j], rb[jn]
                tris.append((a0, a1, b1)); uvs.append(((ua, v0), (ua, v1), (ub, v1)))
                tris.append((a0, b1, b0)); uvs.append(((ua, v0), (ub, v1), (ub, v0)))

        u_last = total_rings / total_steps
        last_row = rings_idx[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            v0, v1, vm = j / segs, (j + 1) / segs, (j + 0.5) / segs
            tris.append((last_row[j], last_row[jn], apex_end))
            uvs.append(((u_last, v0), (u_last, v1), (1.0, vm)))

        self._add_shell(name, role, verts, tris, uvs, rect, local_params=params, smooth_flags=True)

    def add_dorsal_spine(self, name: str, base_pos, height: float, lean_back: float,
                         rx_base: float, ry_base: float, rect: AtlasRect,
                         segs: int = 6, embed_depth: float = 0.055):
        """
        Boldly curved swept-back shark-fin / crescent-horn dorsal spine matching thermal_brute.jpg!
        Broad front-to-back chord sweeping strongly backward (+Y) with graceful hooked tip.
        """
        bp = Vector(base_pos)
        stations = []
        fracs = [-0.14, 0.05, 0.30, 0.58, 0.82, 0.96]
        for f in fracs:
            if f < 0.0:
                pos = Vector((bp.x, bp.y - 0.010, bp.z - embed_depth))
                t_val = 0.0
                scale_x = 1.05
                scale_y = 1.06
            else:
                # Dramatic crescent shark-fin sweep curving strongly backward (+Y)
                z_off = height * (f ** 0.86)
                y_off = lean_back * (f ** 1.72)
                pos = Vector((bp.x, bp.y + y_off, bp.z + z_off))
                t_val = min(1.0, f)
                scale_x = max(0.14, (1.0 - f * 0.88) ** 0.80)
                scale_y = max(0.12, (1.0 - f * 0.89) ** 0.78)
            stations.append({
                "pos": pos,
                "rx": rx_base * scale_x,
                "rz_top": ry_base * scale_y,
                "rz_bot": ry_base * scale_y * 0.88,
                "param": t_val,
            })
        self.add_sculpted_loft(
            name, "spine", stations, segs=segs, rect=rect,
            up_hint=Vector((0.0, 1.0, 0.0)),
            cap_start_scale=0.35, cap_end_scale=1.10,
            param_start=0.0, param_end=1.0,
        )

    def add_curved_claw(self, name: str, role: str, root_pos, knuckle_pos, tip_pos,
                        r_root: float, r_mid: float, r_tip: float, rect: AtlasRect,
                        segs: int = 5):
        """
        Watertight wide-arching curved grasping claw/finger along quadratic Bezier from palm
        arching up over knuckle and hooking down cleanly to ground tip.
        """
        p0, p1, p2 = Vector(root_pos), Vector(knuckle_pos), Vector(tip_pos)
        stations = []
        ts = [0.0, 0.34, 0.68, 0.95]
        for t in ts:
            mt = 1.0 - t
            pos = (mt * mt) * p0 + (2.0 * mt * t) * p1 + (t * t) * p2
            if t < 0.5:
                r = r_root + (r_mid - r_root) * (t / 0.5)
            else:
                r = r_mid + (r_tip - r_mid) * ((t - 0.5) / 0.5)
            stations.append({
                "pos": pos,
                "rx": r * 0.94,
                "rz_top": r * 1.08,
                "rz_bot": r * 0.96,
                "param": t,
            })
        self.add_sculpted_loft(
            name, role, stations, segs=segs, rect=rect,
            up_hint=Vector((0.0, 0.0, 1.0)),
            cap_start_scale=0.42, cap_end_scale=0.90,
            param_start=0.0, param_end=1.0,
        )

    def add_fang(self, name: str, root_pos, tip_pos, r_root: float, r_tip: float, rect: AtlasRect):
        p0, p1 = Vector(root_pos), Vector(tip_pos)
        mid = p0.lerp(p1, 0.55) + Vector((0.0, 0.003, 0.0))
        stations = [
            {"pos": p0, "rx": r_root, "rz_top": r_root, "rz_bot": r_root, "param": 0.0},
            {"pos": mid, "rx": r_root * 0.66, "rz_top": r_root * 0.70, "rz_bot": r_root * 0.66, "param": 0.55},
            {"pos": p1, "rx": r_tip, "rz_top": r_tip, "rz_bot": r_tip, "param": 1.0},
        ]
        self.add_sculpted_loft(
            name, "fang", stations, segs=4, rect=rect,
            up_hint=Vector((0.0, -1.0, 0.0)),
            cap_start_scale=0.45, cap_end_scale=1.15,
            param_start=0.0, param_end=1.0,
        )


# ---------------------------------------------------------------------------
# Build Thermal Brute ("Embersight") Geometry + Deterministic Non-Overlapping Atlas
# ---------------------------------------------------------------------------
def build_thermal_brute_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === DETERMINISTIC NON-OVERLAPPING UV ATLAS LAYOUT ([0,1]^2) ===
    # Row 1 (v in [0.68, 0.99]): Hero Torso + Forelimbs
    r_torso     = reg(AtlasRect("torso_core", "torso",    0.008, 0.685, 0.440, 0.992))
    r_fore_r    = reg(AtlasRect("forelimb_r", "forelimb", 0.450, 0.685, 0.720, 0.992))
    r_fore_l    = reg(AtlasRect("forelimb_l", "forelimb", 0.730, 0.685, 0.992, 0.992))

    # Row 2 (v in [0.42, 0.675]): Head, Jaw, Shoulders, Hind Legs
    r_head      = reg(AtlasRect("head_cranium", "head",     0.008, 0.425, 0.220, 0.672))
    r_jaw       = reg(AtlasRect("jaw_lower",    "jaw",      0.230, 0.425, 0.375, 0.672))
    r_sh_r      = reg(AtlasRect("shoulder_r",   "shoulder", 0.385, 0.425, 0.535, 0.672))
    r_sh_l      = reg(AtlasRect("shoulder_l",   "shoulder", 0.545, 0.425, 0.695, 0.672))
    r_hind_r    = reg(AtlasRect("hind_leg_r",   "hind_leg", 0.705, 0.425, 0.845, 0.672))
    r_hind_l    = reg(AtlasRect("hind_leg_l",   "hind_leg", 0.855, 0.425, 0.992, 0.672))

    # Row 3 (v in [0.22, 0.415]): 7 Dorsal Spines + Palms + Hind Feet + Mouth Core
    spine_rects = build_grid_rects("spine", "spine", 7, cols=7, rows=1,
                                   u0=0.006, v0=0.225, u1=0.630, v1=0.412, pad=0.005)
    atlas.extend(spine_rects)
    r_palm_r    = reg(AtlasRect("palm_r",     "palm",      0.640, 0.225, 0.730, 0.412))
    r_palm_l    = reg(AtlasRect("palm_l",     "palm",      0.740, 0.225, 0.830, 0.412))
    r_hfoot_r   = reg(AtlasRect("hind_foot_r","hind_foot", 0.840, 0.320, 0.912, 0.412))
    r_hfoot_l   = reg(AtlasRect("hind_foot_l","hind_foot", 0.920, 0.320, 0.992, 0.412))
    r_mouth     = reg(AtlasRect("mouth_core", "mouth",     0.840, 0.225, 0.992, 0.312))

    # Row 4 (v in [0.008, 0.215]): 8 Front Claws + 6 Hind Claws + 2 Cheeks + 3 Eyes + 6 Fangs
    fclaw_rects = build_grid_rects("fclaw", "claw", 8, cols=8, rows=1,
                                   u0=0.006, v0=0.112, u1=0.640, v1=0.212, pad=0.004)
    atlas.extend(fclaw_rects)
    hclaw_rects = build_grid_rects("hclaw", "hind_claw", 6, cols=6, rows=1,
                                   u0=0.006, v0=0.008, u1=0.486, v1=0.104, pad=0.004)
    atlas.extend(hclaw_rects)
    r_cheek_r   = reg(AtlasRect("cheek_r", "jaw", 0.496, 0.008, 0.566, 0.104))
    r_cheek_l   = reg(AtlasRect("cheek_l", "jaw", 0.574, 0.008, 0.644, 0.104))
    eye_rects   = build_grid_rects("eye", "eye", 3, cols=3, rows=1,
                                   u0=0.652, v0=0.112, u1=0.992, v1=0.212, pad=0.005)
    atlas.extend(eye_rects)
    fang_rects  = build_grid_rects("fang", "fang", 6, cols=6, rows=1,
                                   u0=0.652, v0=0.008, u1=0.992, v1=0.104, pad=0.004)
    atlas.extend(fang_rects)

    # -----------------------------------------------------------------------
    # 1. MASSIVE HUNCHED MUSCULAR TORSO (blazing yellow barrel chest -> lean rump)
    # -----------------------------------------------------------------------
    torso_stations = [
        {"pos": (0.0, -0.315, 0.400), "rx": 0.132, "rz_top": 0.112, "rz_bot": 0.136, "ridge_top": 0.06, "flat_bot": 0.06, "param": 0.08},
        {"pos": (0.0, -0.210, 0.442), "rx": 0.194, "rz_top": 0.168, "rz_bot": 0.184, "ridge_top": 0.10, "flat_bot": 0.05, "bulge_side": 0.06, "param": 0.22},
        {"pos": (0.0, -0.085, 0.466), "rx": 0.186, "rz_top": 0.178, "rz_bot": 0.168, "ridge_top": 0.12, "bulge_side": 0.04, "param": 0.38},
        {"pos": (0.0,  0.040, 0.442), "rx": 0.156, "rz_top": 0.152, "rz_bot": 0.134, "ridge_top": 0.11, "param": 0.54},
        {"pos": (0.0,  0.155, 0.396), "rx": 0.132, "rz_top": 0.126, "rz_bot": 0.104, "ridge_top": 0.10, "param": 0.70},
        {"pos": (0.0,  0.265, 0.352), "rx": 0.134, "rz_top": 0.114, "rz_bot": 0.096, "ridge_top": 0.08, "param": 0.84},
        {"pos": (0.0,  0.348, 0.324), "rx": 0.084, "rz_top": 0.078, "rz_bot": 0.070, "ridge_top": 0.06, "param": 0.96},
    ]
    mb.add_sculpted_loft("torso_core", "torso", torso_stations, segs=14, rect=r_torso,
                         up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.52, cap_end_scale=0.62)

    # -----------------------------------------------------------------------
    # 2. COMPACT FIERCE ROARING SKULL, WIDE-OPEN JAW, FURNACE MOUTH, 3 TIGHT EYES & 6 FANGS
    #    Matches thermal_brute.jpg: crouched skull tucked cleanly between huge shoulders!
    # -----------------------------------------------------------------------
    head_stations = [
        {"pos": (0.0, -0.285, 0.432), "rx": 0.096, "rz_top": 0.082, "rz_bot": 0.062, "param": 0.10},
        {"pos": (0.0, -0.352, 0.438), "rx": 0.092, "rz_top": 0.078, "rz_bot": 0.048, "ridge_top": 0.08, "param": 0.38},
        {"pos": (0.0, -0.408, 0.428), "rx": 0.078, "rz_top": 0.060, "rz_bot": 0.032, "flat_bot": 0.22, "bulge_side": 0.08, "param": 0.72},
        {"pos": (0.0, -0.448, 0.406), "rx": 0.056, "rz_top": 0.036, "rz_bot": 0.016, "flat_bot": 0.26, "param": 1.00},
    ]
    mb.add_sculpted_loft("head_cranium", "head", head_stations, segs=10, rect=r_head,
                         up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.50, cap_end_scale=0.52)

    # Wide-open roaring lower jaw (mandible) dropping steeply below upper snout!
    jaw_stations = [
        {"pos": (0.0, -0.328, 0.346), "rx": 0.072, "rz_top": 0.036, "rz_bot": 0.046, "param": 0.15},
        {"pos": (0.0, -0.382, 0.304), "rx": 0.062, "rz_top": 0.024, "rz_bot": 0.038, "flat_bot": 0.12, "param": 0.50},
        {"pos": (0.0, -0.432, 0.278), "rx": 0.048, "rz_top": 0.016, "rz_bot": 0.028, "param": 0.85},
        {"pos": (0.0, -0.456, 0.284), "rx": 0.036, "rz_top": 0.013, "rz_bot": 0.020, "param": 1.00},
    ]
    mb.add_sculpted_loft("jaw_lower", "jaw", jaw_stations, segs=8, rect=r_jaw,
                         up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.52, cap_end_scale=0.58)

    # Muscular jaw-hinge cheeks framing left & right sides of open mouth
    for side, name, rect in [(-1, "cheek_r", r_cheek_r), (+1, "cheek_l", r_cheek_l)]:
        cheek_st = [
            {"pos": (side * 0.058, -0.376, 0.410), "rx": 0.024, "rz_top": 0.030, "rz_bot": 0.026, "param": 0.25},
            {"pos": (side * 0.054, -0.390, 0.355), "rx": 0.020, "rz_top": 0.026, "rz_bot": 0.024, "param": 0.55},
            {"pos": (side * 0.046, -0.398, 0.304), "rx": 0.020, "rz_top": 0.024, "rz_bot": 0.022, "param": 0.80},
        ]
        mb.add_sculpted_loft(name, "jaw", cheek_st, segs=6, rect=rect,
                             up_hint=Vector((0.0, -1.0, 0.0)), cap_start_scale=0.52, cap_end_scale=0.52)

    # Blazing white-hot incandescent mouth/throat cavity!
    mb.add_sphere("mouth_core", "mouth", center=(0.0, -0.396, 0.346), radius=0.058,
                  segs=8, rings=5, rect=r_mouth, scale_xyz=(0.82, 1.12, 0.96))

    # THREE iconic glowing white-hot eyes in a TIGHT, UNMISTAKABLE FRONT-FACING TRIAD!
    # Positioned on the forward brow face so ALL 3 eyes clearly shine in Matched 3/4, Front, and BOPIS Cart!
    eye_specs = [
        ("eye_r",      (-0.028, -0.456, 0.422), 0.0125),
        ("eye_l",      ( 0.028, -0.456, 0.422), 0.0125),
        ("eye_center", ( 0.000, -0.459, 0.441), 0.0130),
    ]
    for i, (ename, epos, erad) in enumerate(eye_specs):
        mb.add_sphere(ename, "eye", center=epos, radius=erad, segs=6, rings=4,
                      rect=eye_rects[i], scale_xyz=(1.05, 0.85, 0.98))

    # SIX sharp fangs silhouetted crisply across the blazing furnace mouth!
    fang_specs = [
        ("fang_u_r",  (-0.030, -0.448, 0.394), (-0.028, -0.452, 0.358), 0.0090, 0.0024),
        ("fang_u_l",  ( 0.030, -0.448, 0.394), ( 0.028, -0.452, 0.358), 0.0090, 0.0024),
        ("fang_u_cr", (-0.011, -0.456, 0.393), (-0.010, -0.459, 0.371), 0.0066, 0.0020),
        ("fang_u_cl", ( 0.011, -0.456, 0.393), ( 0.010, -0.459, 0.371), 0.0066, 0.0020),
        ("fang_l_r",  (-0.025, -0.445, 0.289), (-0.023, -0.450, 0.321), 0.0082, 0.0022),
        ("fang_l_l",  ( 0.025, -0.445, 0.289), ( 0.023, -0.450, 0.321), 0.0082, 0.0022),
    ]
    for i, (fname, rpos, tpos, r0, r1) in enumerate(fang_specs):
        mb.add_fang(fname, rpos, tpos, r0, r1, rect=fang_rects[i])

    # -----------------------------------------------------------------------
    # 3. MASSIVE HULKING FORELIMBS + WIDE-SPLAYED 4-CLAWED GRASPING HANDS
    #    Smooth elbow curve with extra elbow transition station -> ZERO corner normal kinks!
    # -----------------------------------------------------------------------
    fclaw_idx = 0
    for side, sfx, sh_rect, arm_rect, palm_rect, dy_stride in [
        (-1, "r", r_sh_r, r_fore_r, r_palm_r,  0.024),  # Beast's right arm (-X, foreground in 3/4!)
        (+1, "l", r_sh_l, r_fore_l, r_palm_l, -0.022),  # Beast's left arm (+X, stepped forward)
    ]:
        sh_ctr = Vector((side * 0.214, -0.175 + dy_stride * 0.40, 0.456))
        mb.add_sphere(
            f"shoulder_{sfx}", "shoulder", center=sh_ctr, radius=0.124,
            segs=10, rings=6, rect=sh_rect,
            scale_xyz=(1.05, 1.18, 1.14),
            rot_euler=(math.radians(8.0), math.radians(-side * 12.0), 0.0),
        )

        # Smooth anatomical arm loft (gentle elbow curvature so all corner normals dot > +0.25!)
        arm_stations = [
            {"pos": (side * 0.214, -0.172 + dy_stride * 0.40, 0.444), "rx": 0.086, "rz_top": 0.090, "rz_bot": 0.086, "param": 0.04},
            {"pos": (side * 0.272, -0.145 + dy_stride * 0.55, 0.362), "rx": 0.084, "rz_top": 0.088, "rz_bot": 0.084, "param": 0.20},
            {"pos": (side * 0.294, -0.135 + dy_stride * 0.65, 0.288), "rx": 0.080, "rz_top": 0.082, "rz_bot": 0.080, "param": 0.36},
            {"pos": (side * 0.304, -0.185 + dy_stride * 0.78, 0.232), "rx": 0.092, "rz_top": 0.098, "rz_bot": 0.088, "bulge_side": 0.05, "param": 0.52},
            {"pos": (side * 0.306, -0.255 + dy_stride * 0.88, 0.172), "rx": 0.090, "rz_top": 0.094, "rz_bot": 0.084, "bulge_side": 0.04, "param": 0.68},
            {"pos": (side * 0.300, -0.320 + dy_stride * 0.96, 0.118), "rx": 0.074, "rz_top": 0.074, "rz_bot": 0.068, "param": 0.84},
            {"pos": (side * 0.296, -0.365 + dy_stride * 1.00, 0.076), "rx": 0.062, "rz_top": 0.058, "rz_bot": 0.054, "param": 0.98},
        ]
        mb.add_sculpted_loft(
            f"forelimb_{sfx}", "forelimb", arm_stations, segs=9, rect=arm_rect,
            up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.50, cap_end_scale=0.50,
        )

        # Broad muscular hand/palm
        palm_ctr = Vector((side * 0.298, -0.396 + dy_stride, 0.066))
        mb.add_sphere(
            f"palm_{sfx}", "palm", center=palm_ctr, radius=0.066,
            segs=8, rings=5, rect=palm_rect,
            scale_xyz=(1.26, 1.12, 0.72),
        )

        # 4 WIDE-SPLAYED DRAMATICALLY HOOKED GRASPING CLAWS matching thermal_brute.jpg!
        # Radial fan with bold arching knuckles and inward-hooked gripping fingertips resting on Z=0!
        claw_offsets = [
            # (root_dx, root_dy, knuck_dx, knuck_dy, knuck_z, tip_dx, tip_dy, r_root, r_mid, r_tip)
            (-side * 0.050, -0.012, -side * 0.104, -0.046, 0.068, -side * 0.092, -0.068, 0.022, 0.018, 0.013),  # Wide opposable thumb-claw
            (-side * 0.018, -0.042, -side * 0.036, -0.108, 0.088, -side * 0.024, -0.116, 0.024, 0.019, 0.013),  # Index claw
            ( side * 0.024, -0.042,  side * 0.048, -0.108, 0.088,  side * 0.038, -0.114, 0.024, 0.019, 0.013),  # Middle claw
            ( side * 0.054, -0.016,  side * 0.104, -0.054, 0.072,  side * 0.090, -0.070, 0.021, 0.017, 0.012),  # Wide splayed outer claw
        ]
        for ci, (rdx, rdy, kdx, kdy, kz, tdx, tdy, rr, rm, rt) in enumerate(claw_offsets):
            root_p = Vector((palm_ctr.x + rdx, palm_ctr.y + rdy, 0.065))
            knuck_p = Vector((palm_ctr.x + kdx, palm_ctr.y + kdy, kz))
            tip_p = Vector((palm_ctr.x + tdx, palm_ctr.y + tdy, rt * 1.05))
            mb.add_curved_claw(
                f"fclaw_{sfx}_{ci}", "claw", root_p, knuck_p, tip_p,
                rr, rm, rt, rect=fclaw_rects[fclaw_idx], segs=5,
            )
            fclaw_idx += 1

    assert fclaw_idx == 8

    # -----------------------------------------------------------------------
    # 4. MUSCULAR HIND LEGS & PLANTED 3-CLAWED HIND PAWS
    # -----------------------------------------------------------------------
    hclaw_idx = 0
    for side, sfx, leg_rect, foot_rect, dy_hind in [
        (-1, "r", r_hind_r, r_hfoot_r, -0.018),
        (+1, "l", r_hind_l, r_hfoot_l,  0.020),
    ]:
        hind_stations = [
            {"pos": (side * 0.115, 0.242 + dy_hind, 0.342), "rx": 0.076, "rz_top": 0.080, "rz_bot": 0.074, "param": 0.05},
            {"pos": (side * 0.222, 0.305 + dy_hind, 0.318), "rx": 0.074, "rz_top": 0.078, "rz_bot": 0.070, "param": 0.26},
            {"pos": (side * 0.266, 0.402 + dy_hind, 0.222), "rx": 0.058, "rz_top": 0.062, "rz_bot": 0.056, "param": 0.54},
            {"pos": (side * 0.244, 0.382 + dy_hind, 0.120), "rx": 0.048, "rz_top": 0.050, "rz_bot": 0.046, "param": 0.78},
            {"pos": (side * 0.228, 0.344 + dy_hind, 0.058), "rx": 0.044, "rz_top": 0.044, "rz_bot": 0.040, "param": 0.96},
        ]
        mb.add_sculpted_loft(
            f"hind_leg_{sfx}", "hind_leg", hind_stations, segs=8, rect=leg_rect,
            up_hint=Vector((0.0, 0.0, 1.0)), cap_start_scale=0.50, cap_end_scale=0.52,
        )

        hfoot_ctr = Vector((side * 0.228, 0.322 + dy_hind, 0.044))
        mb.add_sphere(
            f"hind_foot_{sfx}", "hind_foot", center=hfoot_ctr, radius=0.045,
            segs=7, rings=4, rect=foot_rect,
            scale_xyz=(1.18, 1.24, 0.68),
        )

        # 3 wide-splayed curved cobalt-blue hind claws gripping Z = 0
        hclaw_offsets = [
            (-side * 0.026, -0.024, -side * 0.054, -0.068, 0.056, -side * 0.046, -0.076, 0.017, 0.014, 0.011),
            ( side * 0.010, -0.034,  side * 0.018, -0.080, 0.058,  side * 0.016, -0.086, 0.018, 0.015, 0.011),
            ( side * 0.038, -0.014,  side * 0.076, -0.046, 0.052,  side * 0.068, -0.056, 0.016, 0.013, 0.010),
        ]
        for ci, (rdx, rdy, kdx, kdy, kz, tdx, tdy, rr, rm, rt) in enumerate(hclaw_offsets):
            root_p = Vector((hfoot_ctr.x + rdx, hfoot_ctr.y + rdy, 0.044))
            knuck_p = Vector((hfoot_ctr.x + kdx, hfoot_ctr.y + kdy, kz))
            tip_p = Vector((hfoot_ctr.x + tdx, hfoot_ctr.y + tdy, rt * 1.05))
            mb.add_curved_claw(
                f"hclaw_{sfx}_{ci}", "hind_claw", root_p, knuck_p, tip_p,
                rr, rm, rt, rect=hclaw_rects[hclaw_idx], segs=5,
            )
            hclaw_idx += 1

    assert hclaw_idx == 6

    # -----------------------------------------------------------------------
    # 5. SEVEN ICONIC DRAMATICALLY SWEPT-BACK SHARK-FIN COBALT-BLUE DORSAL SPINES
    #    Broad overlapping fin bases sweeping strongly backward (+Y) just like thermal_brute.jpg!
    # -----------------------------------------------------------------------
    spine_specs = [
        # (y_base, z_base, height, lean_back, rx_base, ry_base)
        (-0.268, 0.545, 0.160, 0.115, 0.030, 0.066),  # Spine 0: Neck crest fin
        (-0.155, 0.598, 0.275, 0.185, 0.044, 0.106),  # Spine 1: HERO TALLEST SHARK-FIN CREST!
        (-0.025, 0.614, 0.228, 0.162, 0.040, 0.092),  # Spine 2: Tall swept upper-back fin
        ( 0.088, 0.576, 0.188, 0.140, 0.035, 0.078),  # Spine 3: Mid-back swept fin
        ( 0.182, 0.520, 0.150, 0.118, 0.030, 0.066),  # Spine 4: Lower-back swept fin
        ( 0.262, 0.460, 0.116, 0.092, 0.025, 0.054),  # Spine 5: Pelvis fin
        ( 0.332, 0.404, 0.084, 0.068, 0.021, 0.042),  # Spine 6: Rump fin
    ]
    for i, (yb, zb, h, lb, rxb, ryb) in enumerate(spine_specs):
        mb.add_dorsal_spine(
            f"spine_{i}", (0.0, yb, zb), height=h, lean_back=lb,
            rx_base=rxb, ry_base=ryb, rect=spine_rects[i], segs=6, embed_depth=0.056,
        )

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

    norm_arr = np.array([[v.x, v.y, v.z] for v in norm_verts], dtype=np.float32)
    vn_acc = np.zeros_like(norm_arr)
    f_arr = np.array(mb.faces, dtype=np.int32)
    e1 = norm_arr[f_arr[:, 1]] - norm_arr[f_arr[:, 0]]
    e2 = norm_arr[f_arr[:, 2]] - norm_arr[f_arr[:, 0]]
    fn = np.cross(e1, e2)
    for k in range(3):
        np.add.at(vn_acc, f_arr[:, k], fn)
    vn_len = np.linalg.norm(vn_acc, axis=1, keepdims=True)
    vn_arr = vn_acc / np.maximum(vn_len, 1e-8)

    bake_data = {
        "verts": norm_arr,
        "normals": vn_arr,
        "faces": f_arr,
        "face_uvs": np.array(mb.face_uvs, dtype=np.float32),
        "vert_role": np.array(mb.vert_role, dtype=np.int32),
        "vert_param": np.array(mb.vert_param, dtype=np.float32),
    }
    return obj, atlas, mb.shells_info, bake_data


# ---------------------------------------------------------------------------
# Continuous 3D World-Space FLIR Thermal-Camera PBR Texture Baker (4 x 1024x1024)
# ---------------------------------------------------------------------------
def _ironbow_rgb(t: np.ndarray) -> np.ndarray:
    """
    High-contrast authentic FLIR Ironbow thermal ramp color-matched to thermal_brute.jpg
    in BOTH Color AND Rec.709 Luma (deep dark ultramarine-cobalt spines & claws vs
    blazing bright yellow-white chest & roaring mouth!):
      0.00 -> Deep Rich Ultramarine / Cobalt Blue (dark Luma, electric blue chroma!)
      0.16 -> Deep Indigo-Violet
      0.32 -> Rich Thermal Magenta-Purple
      0.48 -> Fiery Crimson-Red
      0.64 -> Vivid Thermal Orange
      0.78 -> Glowing Amber-Gold
      0.89 -> Blazing Thermal Yellow
      0.96 -> White-Hot Yellow
      1.00 -> Incandescent Core White
    """
    stops = np.array([0.00, 0.14, 0.28, 0.42, 0.56, 0.70, 0.82, 0.92, 1.00], dtype=np.float32)
    cols = np.array([
        [0.04, 0.07, 0.82],  # 0.00 deep rich cobalt-ultramarine (dark Luma matching Ref!)
        [0.14, 0.05, 0.86],  # 0.14 royal indigo-cobalt
        [0.42, 0.03, 0.78],  # 0.28 rich thermal violet-purple
        [0.76, 0.04, 0.46],  # 0.42 vivid crimson-magenta transition
        [0.96, 0.18, 0.04],  # 0.56 fiery red-orange
        [1.00, 0.46, 0.01],  # 0.70 glowing thermal orange
        [1.00, 0.76, 0.03],  # 0.82 blazing golden-yellow
        [1.00, 0.96, 0.34],  # 0.92 blazing bright thermal yellow
        [1.00, 1.00, 0.94],  # 1.00 white-hot core (mouth & eyes!)
    ], dtype=np.float32)

    tc = np.clip(t, 0.0, 1.0)
    out = np.zeros(tc.shape + (3,), dtype=np.float32)
    for ch in range(3):
        out[..., ch] = np.interp(tc, stops, cols[:, ch])
    return out


def _noise_3d(x: np.ndarray, y: np.ndarray, z: np.ndarray) -> np.ndarray:
    """Smooth continuous 3D trigonometric fBM for organic muscular heat veins."""
    n1 = np.sin(12.3 * x + 7.7 * y - 6.1 * z) * np.cos(9.1 * y + 10.7 * z + 4.7 * x)
    n2 = np.sin(24.7 * x - 18.3 * y + 20.1 * z + 1.2) * np.cos(17.9 * x + 22.3 * z - 15.1 * y)
    n3 = np.sin(43.0 * x + 39.0 * y + 35.0 * z + 2.4) * np.cos(37.0 * y - 45.0 * x + 31.0 * z)
    return 0.55 * n1 + 0.30 * n2 + 0.15 * n3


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


def rasterize_3d_buffers(bake_data: dict, size: int = TEX_SIZE):
    verts = bake_data["verts"]
    normals = bake_data["normals"]
    faces = bake_data["faces"]
    face_uvs = bake_data["face_uvs"]
    v_role = bake_data["vert_role"]
    v_param = bake_data["vert_param"]

    pos_buf = np.zeros((size, size, 3), dtype=np.float32)
    nrm_buf = np.zeros((size, size, 3), dtype=np.float32)
    param_buf = np.zeros((size, size), dtype=np.float32)
    role_buf = np.zeros((size, size), dtype=np.int32)
    mask_buf = np.zeros((size, size), dtype=bool)

    for fi in range(len(faces)):
        a, b, c = faces[fi]
        u0, v0 = face_uvs[fi, 0]
        u1, v1 = face_uvs[fi, 1]
        u2, v2 = face_uvs[fi, 2]

        x0, y0 = u0 * size, (1.0 - v0) * size
        x1, y1 = u1 * size, (1.0 - v1) * size
        x2, y2 = u2 * size, (1.0 - v2) * size

        min_x = max(0, int(math.floor(min(x0, x1, x2))))
        max_x = min(size - 1, int(math.ceil(max(x0, x1, x2))))
        min_y = max(0, int(math.floor(min(y0, y1, y2))))
        max_y = min(size - 1, int(math.ceil(max(y0, y1, y2))))
        if min_x > max_x or min_y > max_y:
            continue

        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-10:
            continue
        inv_d = 1.0 / denom

        xs = np.arange(min_x, max_x + 1, dtype=np.float32) + 0.5
        ys = np.arange(min_y, max_y + 1, dtype=np.float32) + 0.5
        gx, gy = np.meshgrid(xs, ys)

        w0 = ((y1 - y2) * (gx - x2) + (x2 - x1) * (gy - y2)) * inv_d
        w1 = ((y2 - y0) * (gx - x2) + (x0 - x2) * (gy - y2)) * inv_d
        w2 = 1.0 - w0 - w1

        inside = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
        if not np.any(inside):
            continue

        iy, ix = np.nonzero(inside)
        py = min_y + iy
        px = min_x + ix
        bw0, bw1, bw2 = w0[inside], w1[inside], w2[inside]

        pos_buf[py, px] = (
            bw0[:, None] * verts[a] + bw1[:, None] * verts[b] + bw2[:, None] * verts[c]
        )
        nv = bw0[:, None] * normals[a] + bw1[:, None] * normals[b] + bw2[:, None] * normals[c]
        nv /= np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-8)
        nrm_buf[py, px] = nv
        param_buf[py, px] = bw0 * v_param[a] + bw1 * v_param[b] + bw2 * v_param[c]
        role_buf[py, px] = v_role[a]
        mask_buf[py, px] = True

    # 6-pixel gutter dilation bleed so UV seams are 100% invisible at all mip levels
    cur_mask = mask_buf.copy()
    for _ in range(6):
        need = ~cur_mask
        if not np.any(need):
            break
        acc_pos = np.zeros_like(pos_buf)
        acc_nrm = np.zeros_like(nrm_buf)
        acc_prm = np.zeros_like(param_buf)
        acc_cnt = np.zeros((size, size), dtype=np.float32)
        new_role = role_buf.copy()

        for dy, dx in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]:
            sy0 = max(0, -dy); sy1 = size - max(0, dy)
            sx0 = max(0, -dx); sx1 = size - max(0, dx)
            ty0 = max(0, dy);  ty1 = size - max(0, -dy)
            tx0 = max(0, dx);  tx1 = size - max(0, -dx)

            src_m = cur_mask[sy0:sy1, sx0:sx1]
            fill = need[ty0:ty1, tx0:tx1] & src_m
            if not np.any(fill):
                continue
            w = 1.0 if (dx == 0 or dy == 0) else 0.7
            acc_pos[ty0:ty1, tx0:tx1][fill] += pos_buf[sy0:sy1, sx0:sx1][fill] * w
            acc_nrm[ty0:ty1, tx0:tx1][fill] += nrm_buf[sy0:sy1, sx0:sx1][fill] * w
            acc_prm[ty0:ty1, tx0:tx1][fill] += param_buf[sy0:sy1, sx0:sx1][fill] * w
            acc_cnt[ty0:ty1, tx0:tx1][fill] += w
            unset = fill & (new_role[ty0:ty1, tx0:tx1] == 0)
            new_role[ty0:ty1, tx0:tx1][unset] = role_buf[sy0:sy1, sx0:sx1][unset]

        got = need & (acc_cnt > 0.0)
        if not np.any(got):
            break
        pos_buf[got] = acc_pos[got] / acc_cnt[got, None]
        nv = acc_nrm[got] / acc_cnt[got, None]
        nrm_buf[got] = nv / np.maximum(np.linalg.norm(nv, axis=1, keepdims=True), 1e-8)
        param_buf[got] = acc_prm[got] / acc_cnt[got]
        role_buf[got] = new_role[got]
        cur_mask[got] = True

    return pos_buf, nrm_buf, param_buf, role_buf, cur_mask


def paint_pbr_textures(bake_data: dict):
    TEX_DIR.mkdir(parents=True, exist_ok=True)
    W = H = TEX_SIZE

    pos, nrm3, prm, role, valid = rasterize_3d_buffers(bake_data, size=TEX_SIZE)
    x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]
    nx, ny, nz = nrm3[..., 0], nrm3[..., 1], nrm3[..., 2]

    n_org = _noise_3d(x, y, z)
    n_fine = _noise_3d(x * 2.8 + 1.3, y * 2.8 - 0.7, z * 2.8 + 2.1)

    # -----------------------------------------------------------------------
    # BASE 3D THERMAL HEAT FIELD T(x, y, z, normal) in [0, 1]
    # Faithfully calibrated to thermal_brute.jpg:
    #   - Blazing bright yellow-white chest, sternum, throat, armpits & inner belly!
    #   - Rich fiery glowing orange shoulders, upper torso flanks, inner biceps & forearms!
    #   - Crisp crimson-magenta transition band right along dorsal spine base & outer forearms/wrists!
    #   - Deep dark electric cobalt/ultramarine blue dorsal spines & all 4 clawed paws!
    # -----------------------------------------------------------------------
    # 1. Blazing thermal core furnace across front chest, sternum, armpits, throat
    d_chest = np.sqrt((x / 0.28) ** 2 + ((y + 0.17) / 0.30) ** 2 + ((z - 0.31) / 0.24) ** 2)
    heat_chest = np.exp(-(d_chest ** 1.55)) * 0.98

    # 2. Warm fiery ribcage / torso core extending smoothly to flanks & haunches
    d_body = np.sqrt((x / 0.26) ** 2 + ((y - 0.04) / 0.42) ** 2 + ((z - 0.38) / 0.26) ** 2)
    heat_body = np.exp(-(d_body ** 1.65)) * 0.82

    T = np.maximum(heat_chest, heat_body)

    # Strong ventral/chest & armpit yellow-white boost so yellow chest shines unmistakably!
    ventral_boost = (
        np.exp(-((x / 0.24) ** 2 + ((y + 0.16) / 0.30) ** 2))
        * np.clip((0.48 - z) / 0.22, 0.0, 1.0)
        * np.clip(0.65 - 0.40 * nz - 0.20 * ny, 0.35, 1.15)
    )
    T = np.maximum(T, 0.48 + 0.50 * ventral_boost)

    # Dorsal crest transition: stays fiery orange over flanks, drops sharply into magenta ONLY right under spines!
    spine_band = np.exp(-((x / 0.095) ** 2)) * np.clip((z - 0.46) / 0.16, 0.0, 1.0) * np.clip(nz * 0.8 + 0.3, 0.0, 1.0)
    T -= 0.32 * spine_band

    # Organic muscular heat-vein variation
    T += 0.060 * n_org + 0.025 * n_fine

    # -----------------------------------------------------------------------
    # ROLE-SPECIFIC THERMAL SHAPING (Matches thermal_brute.jpg Muscle-by-Muscle!)
    # -----------------------------------------------------------------------
    is_torso     = (role == ROLE_IDS["torso"])
    is_head      = (role == ROLE_IDS["head"])
    is_jaw       = (role == ROLE_IDS["jaw"])
    is_mouth     = (role == ROLE_IDS["mouth"])
    is_eye       = (role == ROLE_IDS["eye"])
    is_fang      = (role == ROLE_IDS["fang"])
    is_shoulder  = (role == ROLE_IDS["shoulder"])
    is_forelimb  = (role == ROLE_IDS["forelimb"])
    is_palm      = (role == ROLE_IDS["palm"])
    is_claw      = (role == ROLE_IDS["claw"])
    is_hind_leg  = (role == ROLE_IDS["hind_leg"])
    is_hind_foot = (role == ROLE_IDS["hind_foot"])
    is_hind_claw = (role == ROLE_IDS["hind_claw"])
    is_spine     = (role == ROLE_IDS["spine"])

    # Torso: fiery orange flanks, BLAZING GOLDEN-YELLOW chest/sternum/armpits, crisp magenta dorsal strip under spines!
    chest_front_glow = (
        np.exp(-((x[is_torso] / 0.23) ** 2 + ((y[is_torso] + 0.16) / 0.28) ** 2))
        * np.clip((0.49 - z[is_torso]) / 0.20, 0.0, 1.0)
    )
    t_torso = T[is_torso] + 0.20 * chest_front_glow + 0.12 * np.clip(-nz[is_torso], 0.0, 1.0)
    T[is_torso] = np.clip(t_torso, 0.36, 0.97)

    # Shoulders: rich fiery glowing orange deltoids (not washed-out yellow on top!), warm golden inner crease toward chest!
    sh_inner = np.clip(-np.sign(x[is_shoulder]) * nx[is_shoulder] * 0.65 - nz[is_shoulder] * 0.35 + 0.20, 0.0, 1.0)
    sh_top_cool = np.clip(nz[is_shoulder] * 0.70 + np.abs(nx[is_shoulder]) * 0.30 - 0.10, 0.0, 1.0)
    T[is_shoulder] = np.clip(0.67 + 0.16 * sh_inner - 0.19 * sh_top_cool + 0.055 * n_org[is_shoulder], 0.44, 0.84)

    # Forelimbs: rich fiery orange-red outer muscle, glowing golden-yellow inner bicep/forearm edge, vivid magenta wrist!
    arm_p = prm[is_forelimb]
    arm_inner = np.clip(-np.sign(x[is_forelimb]) * nx[is_forelimb] * 0.70 - ny[is_forelimb] * 0.25 + 0.25, 0.0, 1.0)
    arm_outer = np.clip(np.sign(x[is_forelimb]) * nx[is_forelimb] * 0.60 + nz[is_forelimb] * 0.30, 0.0, 1.0)
    arm_t = (
        0.74 * (1.0 - 0.56 * (arm_p ** 1.45))
        + 0.24 * arm_inner * (1.0 - 0.40 * arm_p)
        - 0.18 * arm_outer * (0.35 + 0.65 * arm_p)
        + 0.06 * n_org[is_forelimb]
    )
    T[is_forelimb] = np.clip(arm_t, 0.22, 0.89)

    # Front Palms: rich magenta-purple top wrist -> deep royal violet knuckles -> cobalt claw bases!
    palm_z_cool = np.clip((0.105 - z[is_palm]) / 0.095, 0.0, 1.0)
    palm_front = np.clip((-y[is_palm] - 0.34) / 0.14, 0.0, 1.0)
    T[is_palm] = np.clip(0.36 - 0.16 * palm_z_cool - 0.12 * palm_front + 0.03 * n_org[is_palm], 0.08, 0.40)

    # Front Claws: deep royal violet root -> DEEP ELECTRIC COBALT/ULTRAMARINE BLUE hooked tips!
    claw_p = prm[is_claw]
    T[is_claw] = np.clip(0.24 * ((1.0 - claw_p) ** 1.35) + 0.015 + 0.02 * n_org[is_claw], 0.00, 0.28)

    # Hind Legs: fiery orange-yellow inner thigh/knee -> crimson-magenta lower calf -> violet ankle!
    hl_p = prm[is_hind_leg]
    hl_inner = np.clip(-np.sign(x[is_hind_leg]) * nx[is_hind_leg] * 0.55 - ny[is_hind_leg] * 0.35 + 0.30, 0.0, 1.0)
    T[is_hind_leg] = np.clip(
        0.74 * (1.0 - 0.60 * (hl_p ** 1.35)) + 0.18 * hl_inner * (1.0 - 0.45 * hl_p) + 0.055 * n_org[is_hind_leg],
        0.18, 0.88,
    )

    # Hind Feet & Claws: deep violet -> deep electric cobalt-blue claws!
    T[is_hind_foot] = np.clip(0.24 - 0.10 * np.clip((0.065 - z[is_hind_foot]) / 0.06, 0.0, 1.0) + 0.025 * n_org[is_hind_foot], 0.08, 0.30)
    T[is_hind_claw] = np.clip(0.20 * ((1.0 - prm[is_hind_claw]) ** 1.35) + 0.01 + 0.02 * n_org[is_hind_claw], 0.00, 0.24)

    # Head Cranium: fiery glowing orange face/brow/cheeks, vivid crimson-magenta crown crest!
    head_crown_cool = np.clip((z[is_head] - 0.445) / 0.075, 0.0, 1.0) * np.clip(nz[is_head] + 0.25, 0.0, 1.0)
    head_jaw_warm = np.clip((0.435 - z[is_head]) / 0.075, 0.0, 1.0)
    T[is_head] = np.clip(
        0.70 - 0.22 * head_crown_cool + 0.16 * head_jaw_warm + 0.05 * n_org[is_head],
        0.44, 0.88,
    )

    # Lower Jaw & Cheeks: fiery glowing orange-gold framing the blazing furnace maw!
    T[is_jaw] = np.clip(0.72 + 0.14 * np.clip(-ny[is_jaw], 0.0, 1.0) + 0.045 * n_org[is_jaw], 0.54, 0.90)

    # Mouth Core: BLAZING WHITE-HOT INCANDESCENT FURNACE!
    mouth_front = np.clip((-y[is_mouth] - 0.34) / 0.12, 0.0, 1.0)
    T[is_mouth] = np.clip(0.94 + 0.06 * mouth_front, 0.93, 1.00)

    # Three Eyes: BLAZING WHITE-HOT ORBS!
    T[is_eye] = 0.998

    # Fangs: warm amber-orange roots -> bright golden-ivory tips clearly silhouetted against white mouth!
    T[is_fang] = np.clip(0.64 + 0.24 * prm[is_fang], 0.60, 0.89)

    # Dorsal Spines: ICONIC signature sharp drop from crimson-magenta base -> DEEP ELECTRIC COBALT/ULTRAMARINE BLUE!
    # Look at thermal_brute.jpg: spines turn deep dark ultramarine-cobalt very quickly above the back!
    sp_p = prm[is_spine]
    T[is_spine] = np.clip(0.42 * ((1.0 - sp_p) ** 2.15) + 0.008 + 0.020 * n_org[is_spine], 0.00, 0.45)

    T = np.clip(T, 0.0, 1.0)

    # -----------------------------------------------------------------------
    # 1. ALBEDO (sRGB High-Contrast Ironbow Thermal Map)
    # -----------------------------------------------------------------------
    alb = _ironbow_rgb(T)
    micro_mod = 1.0 + 0.045 * n_fine
    alb = np.clip(alb * micro_mod[..., None], 0.0, 1.0)

    # Deepen spine core slightly (darker rich cobalt-indigo in middle, vibrant electric blue edge like Ref!)
    sp_edge_glow = np.clip(1.0 - np.abs(nx[is_spine]) * 0.65, 0.45, 1.0)
    alb[is_spine] = np.clip(
        alb[is_spine] * (0.72 + 0.34 * sp_edge_glow)[..., None],
        0.0, 1.0,
    )

    # Keep fangs warm amber-orange so they silhouette crisply against the blazing white-hot throat!
    alb[is_fang] = np.clip(alb[is_fang] * np.array([0.96, 0.66, 0.34], dtype=np.float32), 0.0, 1.0)

    alb[~valid] = np.array([0.24, 0.06, 0.32], dtype=np.float32)

    # -----------------------------------------------------------------------
    # 2. ORM (R = Occlusion, G = Roughness, B = Metallic)
    # -----------------------------------------------------------------------
    orm = np.zeros((H, W, 3), dtype=np.float32)

    ao = np.clip(0.84 + 0.14 * (0.5 + 0.5 * nz) + 0.06 * T + 0.03 * n_org, 0.74, 1.0)
    ao[is_mouth | is_eye] = 1.0
    ao[is_spine] = np.clip(0.76 + 0.24 * prm[is_spine], 0.74, 1.0)

    rough = np.clip(0.50 - 0.08 * n_fine - 0.04 * T, 0.36, 0.58)
    rough[is_spine] = np.clip(0.36 - 0.10 * prm[is_spine], 0.24, 0.38)
    rough[is_claw | is_hind_claw] = np.clip(0.34 - 0.10 * prm[is_claw | is_hind_claw], 0.22, 0.36)
    rough[is_fang] = 0.24
    rough[is_eye | is_mouth] = 0.14

    metal = np.zeros((H, W), dtype=np.float32)
    metal[is_spine] = 0.04 * prm[is_spine]
    metal[is_claw | is_hind_claw] = 0.04 * prm[is_claw | is_hind_claw]

    orm[..., 0] = ao
    orm[..., 1] = rough
    orm[..., 2] = metal
    orm[~valid] = np.array([1.0, 0.50, 0.0], dtype=np.float32)

    # -----------------------------------------------------------------------
    # 3. NORMAL MAP (Muscular hide micro-grain + dorsal spine horn ridges)
    # -----------------------------------------------------------------------
    h_field = 0.5 + 0.26 * n_org + 0.18 * n_fine
    spine_ridge = 0.5 + 0.35 * np.sin(46.0 * x + 28.0 * y) * (0.4 + 0.6 * prm)
    h_field[is_spine] = 0.55 * h_field[is_spine] + 0.45 * spine_ridge[is_spine]
    h_field[is_claw | is_hind_claw] = 0.65 * h_field[is_claw | is_hind_claw] + 0.35 * spine_ridge[is_claw | is_hind_claw]
    h_field[is_eye | is_mouth] = 0.5
    h_field[~valid] = 0.5

    nrm = _height_to_normal(h_field, strength=1.75)
    nrm[is_eye | is_mouth | ~valid] = np.array([0.5, 0.5, 1.0], dtype=np.float32)

    # -----------------------------------------------------------------------
    # 4. EMISSIVE MAP (Warm glowing yellow chest core + blazing mouth & 3 eyes;
    #    ZERO emissive on cool cobalt spines & claws so they stay deep & sculptural!)
    # -----------------------------------------------------------------------
    body_glow = np.clip((T - 0.62) / 0.38, 0.0, 1.0) ** 1.55
    emi = alb * (body_glow[..., None] * 0.62)

    # Boost luminous golden-yellow core radiance on hot chest & sternum!
    torso_glow = np.clip((T[is_torso] - 0.56) / 0.40, 0.0, 1.0) ** 1.35
    emi[is_torso] = np.clip(alb[is_torso] * (torso_glow[..., None] * 0.78), 0.0, 0.96)

    emi[is_spine] = 0.0
    emi[is_claw | is_hind_claw] = 0.0
    emi[is_palm | is_hind_foot] = 0.0
    emi[is_fang] = alb[is_fang] * 0.10

    emi[is_mouth] = np.array([1.00, 0.97, 0.72], dtype=np.float32) * 1.00
    emi[is_eye] = np.array([1.00, 0.99, 0.84], dtype=np.float32) * 1.00
    emi[~valid] = 0.0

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
# Single OPAQUE PBR Material (M_ThermalBrute)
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

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-420, 320)
    img_alb = bpy.data.images.load(str(albedo_path))
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=Occlusion, G=Roughness, B=Metallic)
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

    # 3. Normal Map (Non-Color)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-420, -280)
    img_nrm = bpy.data.images.load(str(normal_path))
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.location = (-100, -280)
    nrm_node.inputs["Strength"].default_value = 0.75
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    # 4. Emissive Map (sRGB — warm thermal core glow + blazing mouth & eyes!)
    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.92

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# Proof Sheet Rendering (Mandatory 2x5 Color + Rec.709 Grayscale)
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

    world = bpy.data.worlds.new("ThermalBrute_Studio")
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
    bg_env.inputs["Color"].default_value = (0.42, 0.44, 0.48, 1.0)
    bg_env.inputs["Strength"].default_value = 0.56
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


def setup_studio_lights(target=(0.0, 0.0, 0.42)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.90, -2.10, 2.00), t, 140.0, 1.5, (1.0, 0.99, 0.97))
    add_area_light("Fill_FR", ( 1.95, -1.80, 1.40), t,  92.0, 1.9, (0.94, 0.97, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.30, 1.85), t, 115.0, 1.7, (0.96, 0.97, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.30), t,  85.0, 1.6, (0.94, 0.99, 1.0))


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
    tmp_dir = Path(tempfile.mkdtemp(prefix="thermal_brute_proof_"))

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

    # Matched 3/4 matching thermal_brute.jpg (front-right view so chest, all 3 eyes, maw, & swept spines shine!)
    im_3q = render_view("matched_3q", (-1.18, -1.42, 0.72), (0.0, -0.02, 0.37), lens=48.0)
    # Front (-Y)
    im_front = render_view("front", (0.0, -1.92, 0.44), (0.0, 0.0, 0.39), lens=50.0)
    # Turned Side/Back Profile (showing full swept shark-fin dorsal spines, arched back & hind legs!)
    im_side_back = render_view("side_back", (1.42, 1.15, 0.68), (0.0, 0.0, 0.40), lens=48.0)

    # BOPIS Cart 2.0m Comparison (Z=0.95m, 75 deg vFOV, 2.0m stop)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(STATION_GLB))
    orig_obj = bpy.data.objects.get("thermal_brute")
    for o in list(bpy.data.objects):
        if o != orig_obj:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "thermal_brute node not found in station.glb!"

    orig_obj.name = "thermal_brute_orig"
    orig_me = orig_obj.data
    orig_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in orig_me.vertices], dtype=np.float64)
    omin, omax = orig_vs.min(axis=0), orig_vs.max(axis=0)
    oext = float((omax - omin).max())
    ocx, ocy, ozmin = 0.5 * (omin[0] + omax[0]), 0.5 * (omin[1] + omax[1]), float(omin[2])
    for v in orig_me.vertices:
        v.co.x = (v.co.x - ocx) / oext
        v.co.y = (v.co.y - ocy) / oext
        v.co.z = (v.co.z - ozmin) / oext
    orig_me.update()
    orig_obj.location = (0.0, 0.0, 0.0)
    orig_obj.rotation_euler = (0.0, 0.0, 0.0)
    orig_obj.scale = (1.0, 1.0, 1.0)

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.48
    HERO_SCALE = 0.92
    X_SEP = 0.54
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    orig_obj.rotation_euler = (0.0, 0.0, math.radians(-18.0))
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)
    new_obj.rotation_euler = (0.0, 0.0, math.radians(-18.0))

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 1.05, 0.06), color_rgb=(0.22, 0.21, 0.26), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 1.05, 0.06), color_rgb=(0.14, 0.13, 0.18), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.62, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.16, 0.15, 0.20), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.90))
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
        for txt, cx in [(left_lbl, int(w * 0.26)), (right_lbl, int(w * 0.74))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 18, 30), outline=(136, 124, 165))
            draw.text((x0 + 7, y0 + 3), txt, fill=(252, 246, 234), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (thermal_brute.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("Matched 3/4 (Embersight)", im_3q, to_rec709_luma(im_3q)),
        ("Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("Side / Back Profile", im_side_back, to_rec709_luma(im_side_back)),
        ("BOPIS Cart 2.0m (Z=0.95m, 75° vFOV)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (22, 19, 30))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(32, 26, 46))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(120, 108, 156), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"Embersight (thermal_brute, Gallery #11, Science / Heat Vision) — Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 245, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(192, 186, 212), font=f_sub,
    )

    row_meta = [
        ("COLOR", (64, 46, 102), 1),
        ("GRAYSCALE (Rec.709)", (58, 60, 68), 2),
    ]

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

    print("[1/6] Building clean low-poly thermal_brute (Embersight) mesh...")
    obj, atlas, shells_info, bake_data = build_thermal_brute_mesh()
    total_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} shells, {total_tris} tris, {len(atlas)} non-overlapping UV islands")

    print("[2/6] Baking continuous 3D thermal-camera 4 x 1024x1024 PBR textures (albedo, ORM, normal, emissive)...")
    albedo_path, orm_path, normal_path, emissive_path = paint_pbr_textures(bake_data)
    build_pbr_material(obj, albedo_path, orm_path, normal_path, emissive_path)

    print("[3/6] Exporting clean glTF 2.0 .glb...")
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

    print("[4/6] Running check-sculpt.mjs + neon_preflight.py (all 12 zero-defect checks)...")
    cs_proc = subprocess.run(["node", str(CHECK_SCULPT), str(glb_path)], capture_output=True, text=True, check=False)
    print(f"      check-sculpt.mjs exit={cs_proc.returncode}")
    for ln in cs_proc.stdout.splitlines():
        if ln.strip():
            print("       ", ln)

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

    print("[5/6] Writing metrics.json...")
    tri_count = preflight_json["triangles"]
    metrics = {
        "asset": MODEL_ID,
        "display_name": "Embersight",
        "gallery_source": 11,
        "category": "figure",
        "department": "Science / Heat Vision",
        "model": MODEL_ID,
        "study": STUDY_ID,
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": preflight_json["root_node_name"],
        "expected_assemblies": EXPECTED_ASSEMBLIES,
        "triangles": tri_count,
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
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": round((1.0 - tri_count / float(ORIGINAL_RAW_TRIS)) * 100.0, 2),
            "original_dims_blender_xyz": ORIGINAL_DIMS_BLENDER,
            "new_dims_blender_xyz": preflight_json["dims_blender"],
        },
        "shells_summary": shells_info,
    }
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering mandatory 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    proof_path = OUT_DIR / "proof_sheet.png"
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")

    if not preflight_json["all_passed"]:
        print("WARNING: Some preflight checks failed — inspect preflight.json!")
        sys.exit(1)


if __name__ == "__main__":
    main()
