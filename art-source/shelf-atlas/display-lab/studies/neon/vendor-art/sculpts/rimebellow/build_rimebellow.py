#!/usr/bin/env python3
"""
Neon Vendor-Art Production Modeler — Rimebellow (rimebellow, Gallery #212, Front39, `scenery/loop.glb`)

Frostbitten bipedal hand-walking flesh-bellows creature: a massive swollen, frost-mottled,
maroon-veined bellows sac suspended in mid-air with glowing icy-cyan cryo-fissure cracks pulsing
across its lower belly, jutting straight forward (-Y) into a long accordion-ringed flesh trumpet
nozzle with a genuine hollow, crimson-ribbed deep throat rimmed in jagged white rime frost crust,
and braced asymmetrically on two long lanky bony arms (right arm -X bent sharply at the elbow on
arched 4-fingered fingertips; left arm +X reaching long and forward onto a wide splayed 4-fingered
hand planted flat on Z = 0.0).

Builds a clean, faithful, low-poly OPAQUE GLB replacement for `rimebellow`:
  - Target budget: ~1,400–2,200 tris (clean single-draw-call replacement for 1,528-tri loop.glb node)
  - 1 OPAQUE PBR material (`M_Rimebellow`), 4 x 1024x1024 PNGs (albedo, orm, normal, emissive)
    with >= 6px UV gutter dilation and >= 14px inter-island spacing (zero seam bleed!)
  - Exact engine root node name: "rimebellow"
  - Extras: {"model": "rimebellow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}
  - Normalization: origin (0,0,0), Z_min == 0.0, max_extent == 1.0, facing -Y Blender (+Z glTF)
  - Passes ALL THREE validators:
      1. tools/check-sculpt.mjs (exit 0)
      2. check-vendor-mesh.mjs (PASS — 0 inconsistent edges)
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

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------
REPO_ROOT = Path("/home/antigravity/TmTvrn/esper-elfy-bopis")
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rimebellow"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/rimebellow.jpg"
LOOP_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/loop.glb"
PREFLIGHT_SCRIPT = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "rimebellow"
DISPLAY_NAME = "Rimebellow"
GALLERY_ID = 212
COLLECTION = "Front39"
STUDY_ID = "neon-vendor-sculpts"
MAT_NAME = "M_Rimebellow"
EXPECTED_ASSEMBLIES = 1
ORIG_RAW_TRIS = 1528
ORIG_PACKED_TRIS = 1528
ORIG_MAX_M = 0.602
ORIG_DIMS_BLENDER = [1.0, 0.71407, 0.87094]
TEX_SIZE = 1024


# ---------------------------------------------------------------------------
# Deterministic UV Atlas Allocation (Zero Overlaps, >= 14px Gutters for 6px Dilation)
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


def build_grid_rects(
    prefix: str, role: str, count: int, cols: int, rows: int,
    u0: float, v0: float, u1: float, v1: float, pad: float = 0.0070,
    meta_fn=None,
) -> list[AtlasRect]:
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
        meta = {"index": i}
        if meta_fn is not None:
            meta.update(meta_fn(i))
        rects.append(AtlasRect(f"{prefix}_{i}", role, ru0, rv0, ru1, rv1, meta))
    return rects


def verify_atlas_gutters(atlas: list[AtlasRect], pad_px: int = 6):
    """Verify every pair of UV islands has zero overlap even AFTER pad_px dilation!"""
    boxes = []
    for r in atlas:
        x0 = max(0, int(math.floor(r.u0 * TEX_SIZE)) - pad_px)
        x1 = min(TEX_SIZE, int(math.ceil(r.u1 * TEX_SIZE)) + pad_px)
        y0 = max(0, int(math.floor((1.0 - r.v1) * TEX_SIZE)) - pad_px)
        y1 = min(TEX_SIZE, int(math.ceil((1.0 - r.v0) * TEX_SIZE)) + pad_px)
        boxes.append((r.name, x0, y0, x1, y1))
    for i in range(len(boxes)):
        ni, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            nj, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and bx0 < ax1 and ay0 < by1 and by0 < ay1:
                raise AssertionError(
                    f"Dilated UV gutter overlap ({pad_px}px) between {ni} {(ax0,ay0,ax1,ay1)} and {nj} {(bx0,by0,bx1,by1)}"
                )


# ---------------------------------------------------------------------------
# Mesh Primitive Builders (Watertight, Manifold, Outward-Wound, Zero Repeated Edges)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.verts: list[Vector] = []
        self.faces: list[tuple[int, int, int]] = []
        self.face_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]] = []
        self.face_smooth: list[bool] = []
        self.shells_info: list[dict] = []

    def _verify_consistent_manifold(self, name: str, local_tris: list[tuple[int, int, int]]):
        edges: dict[tuple[int, int], list[bool]] = {}
        for a, b, c in local_tris:
            for u, v in ((a, b), (b, c), (c, a)):
                key = (u, v) if u < v else (v, u)
                fwd = u < v
                edges.setdefault(key, []).append(fwd)
        bad = [k for k, dirs in edges.items() if len(dirs) != 2 or dirs[0] == dirs[1]]
        assert not bad, f"Shell {name} has {len(bad)} inconsistent/non-manifold edges! First: {bad[:4]}"

    def _add_shell(
        self, name: str, role: str, local_verts: list[Vector],
        local_tris: list[tuple[int, int, int]],
        local_uvs: list[tuple[tuple[float, float], tuple[float, float], tuple[float, float]]],
        rect: AtlasRect, smooth_flags: list[bool] | bool = False,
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
        assert vol > 1e-12, f"Shell {name} has degenerate/zero volume ({vol})!"

        # Explicit flat-sole outward cap check on z == 0.0
        for a, b, c in local_tris:
            va, vb, vc = local_verts[a], local_verts[b], local_verts[c]
            if abs(va.z) < 1e-6 and abs(vb.z) < 1e-6 and abs(vc.z) < 1e-6:
                n = (vb - va).cross(vc - va)
                assert n.z < -1e-12, f"Shell {name} has inward flat-sole cap (nz={n.z})!"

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

    def add_ring_stack(
        self, name: str, role: str, rings: list[list[Vector]],
        start_cap: Vector, end_cap: Vector, rect: AtlasRect,
        side_smooth: bool | list[bool] = True, cap_smooth: bool = False,
        uv_along_u: bool = True, s_coords: list[float] = None,
    ):
        """
        Generic watertight closed ring stack with guaranteed consistent manifold edge
        directions and disjoint non-overlapping UV strips + end-cap fans.
        Supports hollow folded vessels (outer wall -> rim -> inner cavity -> sealed throat cap)
        with optional custom s_coords per ring and per-strip smooth flags!
        """
        n_rings = len(rings)
        n_seg = len(rings[0])
        assert n_rings >= 2 and n_seg >= 3

        if s_coords is None:
            s_coords = [0.08 + 0.84 * (ri / (n_rings - 1)) for ri in range(n_rings)]
        else:
            assert len(s_coords) == n_rings

        verts = [Vector(start_cap)]
        ring_ids = []
        for ring in rings:
            assert len(ring) == n_seg
            row = []
            for p in ring:
                row.append(len(verts))
                verts.append(Vector(p))
            ring_ids.append(row)
        end_idx = len(verts)
        verts.append(Vector(end_cap))

        tris, uvs, sm = [], [], []

        def map_st(s_val, t_val):
            return (s_val, t_val) if uv_along_u else (t_val, s_val)

        # Start cap
        r0 = ring_ids[0]
        s0 = s_coords[0]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((0, r0[jn], r0[j]))
            uvs.append((map_st(0.02, 0.5 * (t0 + t1)), map_st(s0, t1), map_st(s0, t0)))
            sm.append(cap_smooth)

        # Side strips
        for ri in range(n_rings - 1):
            sa, sb = s_coords[ri], s_coords[ri + 1]
            ra, rb = ring_ids[ri], ring_ids[ri + 1]
            strip_sm = side_smooth[ri] if isinstance(side_smooth, list) else side_smooth
            for j in range(n_seg):
                jn = (j + 1) % n_seg
                t0 = 0.02 + 0.96 * (j / n_seg)
                t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
                tris.append((ra[j], ra[jn], rb[jn]))
                uvs.append((map_st(sa, t0), map_st(sa, t1), map_st(sb, t1)))
                sm.append(strip_sm)
                tris.append((ra[j], rb[jn], rb[j]))
                uvs.append((map_st(sa, t0), map_st(sb, t1), map_st(sb, t0)))
                sm.append(strip_sm)

        # End cap
        rl = ring_ids[-1]
        sl = s_coords[-1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            t0 = 0.02 + 0.96 * (j / n_seg)
            t1 = 0.02 + 0.96 * ((j + 1) / n_seg)
            tris.append((end_idx, rl[j], rl[jn]))
            uvs.append((map_st(0.98, 0.5 * (t0 + t1)), map_st(sl, t0), map_st(sl, t1)))
            sm.append(cap_smooth)

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=sm)

    def add_loft_tube(
        self, name: str, role: str, points: list[Vector], radii: list,
        n_seg: int, rect: AtlasRect, up_hint=(0.0, 0.0, 1.0),
        side_smooth: bool = False, cap_scale: float = 0.72, super_power: float = 0.92,
        clamp_z_min: float = None,
    ):
        """
        Parallel-transported closed lofted bony limb / finger / tendon along arbitrary 3D curve.
        Uses crisp faceted shading (side_smooth=False) or smooth shading as specified.
        """
        pts = [Vector(p) for p in points]
        n_pts = len(pts)
        rxy = [(float(r), float(r)) if isinstance(r, (int, float)) else (float(r[0]), float(r[1])) for r in radii]

        tangents = []
        for i in range(n_pts):
            if i == 0:
                t = pts[1] - pts[0]
            elif i == n_pts - 1:
                t = pts[-1] - pts[-2]
            else:
                t = (pts[i] - pts[i - 1]).normalized() + (pts[i + 1] - pts[i]).normalized()
                if t.length < 1e-6:
                    t = pts[i + 1] - pts[i]
            tangents.append(t.normalized())

        t0 = tangents[0]
        uh = Vector(up_hint)
        if abs(uh.dot(t0)) > 0.92:
            uh = Vector((1.0, 0.0, 0.0)) if abs(t0.x) < 0.8 else Vector((0.0, 1.0, 0.0))
        b0 = (uh - t0 * uh.dot(t0)).normalized()
        n0 = b0.cross(t0).normalized()

        frames = [(t0, n0, b0)]
        for i in range(1, n_pts):
            ti = tangents[i]
            tp, npv, _ = frames[-1]
            axis = tp.cross(ti)
            if axis.length > 1e-7:
                ang = math.acos(max(-1.0, min(1.0, tp.dot(ti))))
                ni = (Matrix.Rotation(ang, 3, axis.normalized()) @ npv).normalized()
            else:
                ni = npv.copy()
            ni = (ni - ti * ni.dot(ti)).normalized()
            bi = ti.cross(ni).normalized()
            frames.append((ti, ni, bi))

        def clamp_pt(v: Vector) -> Vector:
            if clamp_z_min is not None and v.z < clamp_z_min:
                return Vector((v.x, v.y, clamp_z_min))
            return v

        def ring_at(pt, ni, bi, rx, ry, sc=1.0):
            row = []
            for j in range(n_seg):
                th = 2.0 * math.pi * (j / n_seg)
                ct, st = math.cos(th), math.sin(th)
                px = math.copysign(abs(ct) ** super_power, ct) * rx * sc
                py = math.copysign(abs(st) ** super_power, st) * ry * sc
                row.append(clamp_pt(pt + ni * px + bi * py))
            return row

        rings = []
        ts, ns, bs = frames[0]
        rxs, rys = rxy[0]
        rms = 0.5 * (rxs + rys)
        rings.append(ring_at(pts[0] - ts * (rms * 0.25), ns, bs, rxs, rys, cap_scale))
        for i in range(n_pts):
            ti, ni, bi = frames[i]
            rings.append(ring_at(pts[i], ni, bi, rxy[i][0], rxy[i][1], 1.0))
        te, ne, be = frames[-1]
        rxe, rye = rxy[-1]
        rme = 0.5 * (rxe + rye)
        rings.append(ring_at(pts[-1] + te * (rme * 0.25), ne, be, rxe, rye, cap_scale))

        start_cap = clamp_pt(pts[0] - ts * (rms * 0.50))
        end_cap = clamp_pt(pts[-1] + te * (rme * 0.50))
        self.add_ring_stack(
            name, role, rings, start_cap, end_cap,
            rect, side_smooth=side_smooth, cap_smooth=False, uv_along_u=True,
        )

    def add_crystal_shard(
        self, name: str, role: str, base_center: Vector, axis_dir: Vector,
        rx: float, ry: float, length: float, rect: AtlasRect,
    ):
        """Sharp faceted frost-rime ice shard fused to the trumpet mouth lip."""
        ax = axis_dir.normalized()
        uh = Vector((0.0, 0.0, 1.0)) if abs(ax.z) < 0.85 else Vector((1.0, 0.0, 0.0))
        u = ax.cross(uh).normalized()
        v = ax.cross(u).normalized()

        b_ctr = base_center - ax * (max(rx, ry) * 0.60)
        tip = base_center + ax * length
        bot_cap = b_ctr - ax * (max(rx, ry) * 0.25)

        ring = []
        for i in range(4):
            th = 2.0 * math.pi * (i / 4.0) + math.pi * 0.25
            ring.append(b_ctr + u * (math.cos(th) * rx) + v * (math.sin(th) * ry))

        verts = [bot_cap, *ring, tip]
        tip_idx = len(verts) - 1
        tris, uvs = [], []
        for i in range(4):
            inext = (i + 1) % 4
            u0, u1 = 0.04 + 0.92 * (i / 4.0), 0.04 + 0.92 * ((i + 1) / 4.0)
            tris.append((0, 1 + inext, 1 + i))
            uvs.append(((0.5 * (u0 + u1), 0.04), (u1, 0.16), (u0, 0.16)))
            tris.append((1 + i, 1 + inext, tip_idx))
            uvs.append(((u0, 0.18), (u1, 0.18), (0.5 * (u0 + u1), 0.96)))

        self._add_shell(name, role, verts, tris, uvs, rect, smooth_flags=False)


# ---------------------------------------------------------------------------
# Build Rimebellow Geometry + Deterministic Disjoint UV Atlas
# ---------------------------------------------------------------------------
def build_rimebellow_mesh():
    mb = MeshBuilder()
    atlas: list[AtlasRect] = []

    def reg(r: AtlasRect) -> AtlasRect:
        atlas.append(r)
        return r

    # === HERO UV ATLAS ALLOCATION (100% Disjoint, >= 14px Gutters for 6px Dilation!) ===
    # Top row (v: 0.525..0.988): massive swollen bellows sac + hollow ringed trumpet nozzle!
    r_sac    = reg(AtlasRect("bellows_sac",    "bellows_sac",    0.012, 0.525, 0.515, 0.988))
    r_nozzle = reg(AtlasRect("trumpet_nozzle", "trumpet_nozzle", 0.531, 0.525, 0.988, 0.988))

    # Mid row (v: 0.225..0.509): 2 arms + 2 palms + 4 bony shoulder/dorsal ridges (4 cols x 2 rows = 8)
    mid_rects = build_grid_rects(
        "limb", "limb_skin", 8, cols=4, rows=2,
        u0=0.012, v0=0.225, u1=0.988, v1=0.509, pad=0.0070,
    )
    r_arm_r, r_arm_l, r_palm_r, r_palm_l = mid_rects[0:4]
    r_arm_r.name,  r_arm_r.role  = "arm_r",  "limb_skin"
    r_arm_l.name,  r_arm_l.role  = "arm_l",  "limb_skin"
    r_palm_r.name, r_palm_r.role = "palm_r", "palm_skin"
    r_palm_l.name, r_palm_l.role = "palm_l", "palm_skin"
    ridge_rects = mid_rects[4:8]
    for i, r in enumerate(ridge_rects):
        r.name, r.role = f"shoulder_ridge_{i}", "shoulder_skin"
    atlas.extend(mid_rects)

    # Bottom row (v: 0.012..0.209): 8 articulated fingers + 8 rime frost mouth shards (8 cols x 2 rows = 16)
    bot_rects = build_grid_rects(
        "bot", "bot", 16, cols=8, rows=2,
        u0=0.012, v0=0.012, u1=0.988, v1=0.209, pad=0.0070,
    )
    finger_r_rects = bot_rects[0:4]
    finger_l_rects = bot_rects[4:8]
    rime_rects     = bot_rects[8:16]
    for i, r in enumerate(finger_r_rects):
        r.name, r.role = f"finger_r_{i}", "bony_finger"
    for i, r in enumerate(finger_l_rects):
        r.name, r.role = f"finger_l_{i}", "bony_finger"
    for i, r in enumerate(rime_rects):
        r.name, r.role = f"rime_shard_{i}", "rime_crust"
    atlas.extend(bot_rects)

    verify_atlas_gutters(atlas, pad_px=6)

    # -----------------------------------------------------------------------
    # 1. MASSIVE SWOLLEN FROST-CRACKED BELLOWS SAC / BLADDER TORSO
    # -----------------------------------------------------------------------
    sac_stations = [
        # (y,      z_ctr,  rx,    rz_top, rz_bot, x_shift)
        ( 0.355,  0.655,  0.145,  0.135,  0.125,  0.000),  # 0: rounded heavy rear hump cap ring
        ( 0.290,  0.655,  0.228,  0.198,  0.190, -0.006),  # 1: rear upper hump
        ( 0.195,  0.635,  0.278,  0.240,  0.245, -0.010),  # 2: widest rear dorsal swell (z_top ~ 0.875!)
        ( 0.085,  0.590,  0.288,  0.248,  0.292, -0.012),  # 3: massive hanging bellows bladder! (z_bot ~ 0.298!)
        (-0.025,  0.555,  0.258,  0.218,  0.276, -0.008),  # 4: front belly bulge (cracked cyan cryo-fissure zone!)
        (-0.115,  0.535,  0.192,  0.158,  0.198, -0.004),  # 5: tapering bellows breast
        (-0.180,  0.525,  0.126,  0.114,  0.120,  0.000),  # 6: front collar anchored to trumpet nozzle!
    ]
    n_sac_seg = 14
    sac_rings = []
    for ri, (yc, zc, rx, rzt, rzb, xs) in enumerate(sac_stations):
        t_lon = ri / (len(sac_stations) - 1)
        row = []
        for s in range(n_sac_seg):
            th = 2.0 * math.pi * (s / n_sac_seg)
            ct, st = math.cos(th), math.sin(th)
            rz = rzt if st >= 0.0 else rzb
            rib = 1.0 + 0.036 * math.sin(th * 5.0 + 0.4) * math.sin(t_lon * math.pi)
            flat_top = 0.94 if st > 0.72 else 1.0
            px = xs + ct * rx * rib
            pz = zc + st * rz * rib * flat_top
            py = yc + 0.012 * math.cos(th * 2.0) * math.sin(t_lon * math.pi)
            row.append(Vector((px, py, pz)))
        sac_rings.append(row)

    mb.add_ring_stack(
        "bellows_sac", "bellows_sac", sac_rings,
        start_cap=Vector((0.0, 0.398, 0.652)),
        end_cap=Vector((0.0, -0.218, 0.520)),
        rect=r_sac, side_smooth=False, cap_smooth=False, uv_along_u=True,
    )

    # -----------------------------------------------------------------------
    # 2. HOLLOW RINGED BELLOWS TRUMPET NOZZLE + JAGGED RIME-CRUSTED BELL MOUTH!
    # -----------------------------------------------------------------------
    noz_start = Vector((0.000, -0.135, 0.530))
    noz_dir   = Vector((0.000, -0.945, -0.327)).normalized()
    noz_side  = Vector((1.0, 0.0, 0.0))
    noz_up    = noz_side.cross(noz_dir).normalized()
    if noz_up.z < 0.0:
        noz_up = -noz_up

    # Each tuple: (axial_d, rad_x, rad_z, jagged_amp, flute_amp, uv_s)
    noz_profile = [
        # --- OUTER ACCORDION-RINGED BELLOWS TRUNK ---
        (0.000, 0.120, 0.120, 0.000, 0.000, 0.06),  # 0: embedded inside bellows sac collar
        (0.065, 0.112, 0.112, 0.000, 0.000, 0.13),  # 1: bellows ring 1 crest
        (0.118, 0.098, 0.098, 0.000, 0.000, 0.19),  # 2: bellows ring 1 trough
        (0.172, 0.106, 0.106, 0.000, 0.000, 0.25),  # 3: bellows ring 2 crest
        (0.228, 0.095, 0.095, 0.000, 0.000, 0.31),  # 4: bellows ring 2 trough
        (0.288, 0.104, 0.106, 0.000, 0.000, 0.38),  # 5: bellows ring 3 pre-bell swell
        (0.358, 0.128, 0.132, 0.003, 0.000, 0.46),  # 6: flaring outer trumpet bell!
        # --- THICK CRAGGY RIME-CRUSTED FROST MOUTH RIM ---
        (0.415, 0.156, 0.160, 0.009, 0.000, 0.54),  # 7: outer crusty rime bell lip
        (0.428, 0.136, 0.140, 0.010, 0.000, 0.59),  # 8: crusty frost rim crown
        (0.408, 0.114, 0.118, 0.006, 0.004, 0.64),  # 9: inner frost lip bevel into mouth
        # --- DEEP HOLLOW RIBBED CRIMSON THROAT CAVITY ---
        (0.335, 0.088, 0.090, 0.000, 0.008, 0.72),  # 10: upper ribbed bell throat
        (0.245, 0.064, 0.066, 0.000, 0.007, 0.80),  # 11: mid ribbed throat
        (0.150, 0.044, 0.046, 0.000, 0.004, 0.88),  # 12: deep narrow throat
        (0.065, 0.028, 0.028, 0.000, 0.000, 0.94),  # 13: dark throat floor ring
    ]
    n_noz_seg = 12
    jag_pattern = [0.9, -0.6, 0.8, -0.4, 1.0, -0.7, 0.7, -0.5, 0.9, -0.5, 0.7, -0.8]

    noz_rings = []
    noz_s_coords = []
    rim_outer_pts = []
    for d, rx, rz, j_amp, f_amp, s_uv in noz_profile:
        row = []
        for j in range(n_noz_seg):
            th = 2.0 * math.pi * (j / n_noz_seg)
            ct, st = math.cos(th), math.sin(th)
            oval_jag = 1.0 + 0.040 * jag_pattern[j] * (1.0 if d > 0.34 else 0.0)
            flute = (1.0 if (j % 2 == 0) else -1.0) * f_amp
            d_eff = d + j_amp * jag_pattern[j]
            pt = (
                noz_start
                + noz_dir * d_eff
                + noz_side * (ct * (rx * oval_jag + flute))
                + noz_up * (st * (rz * oval_jag + flute))
            )
            row.append(pt)
        noz_rings.append(row)
        noz_s_coords.append(s_uv)
        if abs(s_uv - 0.59) < 0.01:
            rim_outer_pts = row

    mb.add_ring_stack(
        "trumpet_nozzle", "trumpet_nozzle", noz_rings,
        start_cap=noz_start - noz_dir * 0.025,
        end_cap=noz_start + noz_dir * 0.042,
        rect=r_nozzle, side_smooth=False, cap_smooth=False,
        uv_along_u=True, s_coords=noz_s_coords,
    )

    # -----------------------------------------------------------------------
    # 3. EIGHT STUBBY CRAGGY RIME-FROST CRUST CHUNKS HUGGING THE BELL RIM!
    # -----------------------------------------------------------------------
    # Short, chunky crystalline frost crust ledges (NOT long spikes!) matching rimebellow.jpg!
    shard_indices = [0, 1, 3, 4, 6, 7, 9, 10]
    for si, rim_j in enumerate(shard_indices):
        pt_rim = rim_outer_pts[rim_j]
        th = 2.0 * math.pi * (rim_j / n_noz_seg)
        rad_out = (noz_side * math.cos(th) + noz_up * math.sin(th)).normalized()
        ax = (noz_dir * 0.86 + rad_out * 0.50).normalized()
        s_len = 0.016 + 0.006 * ((si * 3) % 3) * 0.5
        mb.add_crystal_shard(
            f"rime_shard_{si}", "rime_crust",
            base_center=pt_rim - rad_out * 0.008 - noz_dir * 0.006,
            axis_dir=ax, rx=0.025, ry=0.017, length=s_len, rect=rime_rects[si],
        )

    # -----------------------------------------------------------------------
    # 4. FOUR BONY SHOULDER / DORSAL MUSCLE RIDGES ANCHORING ARMS TO BELLOWS SAC
    # -----------------------------------------------------------------------
    ridge_defs = [
        ([(-0.14, 0.22, 0.77), (-0.23, 0.17, 0.72), (-0.30, 0.13, 0.64)], [0.058, 0.066, 0.052]),
        ([(-0.18, 0.05, 0.68), (-0.25, 0.08, 0.62), (-0.28, 0.12, 0.54)], [0.048, 0.054, 0.042]),
        ([( 0.14, 0.16, 0.72), ( 0.21, 0.06, 0.63), ( 0.24, -0.02, 0.53)], [0.058, 0.064, 0.052]),
        ([( 0.16, -0.04, 0.62), ( 0.21, -0.08, 0.54), ( 0.23, -0.10, 0.45)], [0.046, 0.052, 0.042]),
    ]
    for ri, (r_pts, r_rads) in enumerate(ridge_defs):
        mb.add_loft_tube(
            f"shoulder_ridge_{ri}", "shoulder_skin", r_pts, r_rads, n_seg=6,
            rect=ridge_rects[ri], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.68, super_power=0.86,
        )

    # -----------------------------------------------------------------------
    # 5. CREATURE'S RIGHT ARM (-X, VIEWER-LEFT): BENT ELBOW + ARCHED 4-FINGERED CLAW HAND!
    # -----------------------------------------------------------------------
    arm_r_pts = [
        Vector((-0.215,  0.155, 0.700)),  # shoulder buried inside bellows sac
        Vector((-0.345,  0.145, 0.600)),  # upper humerus
        Vector((-0.450,  0.125, 0.475)),  # sharp bony elbow apex!
        Vector((-0.405,  0.055, 0.315)),  # mid forearm
        Vector((-0.330, -0.015, 0.170)),  # bony wrist
        Vector((-0.298, -0.038, 0.115)),  # wrist-into-palm anchor
    ]
    arm_r_rads = [
        (0.062, 0.058), (0.050, 0.046), (0.054, 0.050),
        (0.044, 0.041), (0.038, 0.036), (0.036, 0.034),
    ]
    mb.add_loft_tube(
        "arm_r", "limb_skin", arm_r_pts, arm_r_rads, n_seg=7,
        rect=r_arm_r, up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.72, super_power=0.85,
    )

    palm_r_pts = [
        Vector((-0.308, -0.025, 0.138)),
        Vector((-0.295, -0.058, 0.106)),
        Vector((-0.282, -0.092, 0.084)),
    ]
    palm_r_rads = [(0.042, 0.032), (0.058, 0.032), (0.052, 0.026)]
    mb.add_loft_tube(
        "palm_r", "palm_skin", palm_r_pts, palm_r_rads, n_seg=7,
        rect=r_palm_r, up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.72, super_power=0.76,
    )

    fingers_r_defs = [
        (0, (-0.250, -0.068, 0.090), (-0.210, -0.084, 0.064), (-0.194, -0.098)),  # inner thumb-finger
        (1, (-0.268, -0.096, 0.086), (-0.256, -0.152, 0.058), (-0.250, -0.180)),  # index finger
        (2, (-0.294, -0.094, 0.084), (-0.316, -0.150, 0.056), (-0.324, -0.176)),  # middle finger
        (3, (-0.320, -0.076, 0.086), (-0.358, -0.118, 0.058), (-0.370, -0.134)),  # outer pinky finger
    ]
    for fi, root, knuck, (tx, ty) in fingers_r_defs:
        f_pts = [
            Vector(root),
            Vector(knuck),
            Vector((tx, ty, 0.022)),
            Vector((tx, ty, 0.009)),
        ]
        f_rads = [0.020, 0.017, 0.014, 0.012]
        mb.add_loft_tube(
            f"finger_r_{fi}", "bony_finger", f_pts, f_rads, n_seg=5,
            rect=finger_r_rects[fi], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.75, super_power=0.85,
            clamp_z_min=0.000,
        )

    # -----------------------------------------------------------------------
    # 6. CREATURE'S LEFT ARM (+X, VIEWER-RIGHT): LONG FORWARD REACH + BOLD SPLAYED FLAT HAND!
    # -----------------------------------------------------------------------
    arm_l_pts = [
        Vector((0.200,  0.035, 0.565)),  # shoulder buried inside bellows sac
        Vector((0.260, -0.055, 0.440)),  # upper arm
        Vector((0.270, -0.135, 0.320)),  # bony elbow
        Vector((0.242, -0.228, 0.195)),  # long gaunt forearm
        Vector((0.218, -0.300, 0.098)),  # wrist above planted hand
        Vector((0.214, -0.325, 0.062)),  # wrist-into-palm anchor
    ]
    arm_l_rads = [
        (0.062, 0.058), (0.050, 0.046), (0.052, 0.048),
        (0.044, 0.042), (0.040, 0.036), (0.038, 0.034),
    ]
    mb.add_loft_tube(
        "arm_l", "limb_skin", arm_l_pts, arm_l_rads, n_seg=7,
        rect=r_arm_l, up_hint=(0.0, -1.0, 0.0),
        side_smooth=False, cap_scale=0.72, super_power=0.85,
    )

    palm_l_pts = [
        Vector((0.212, -0.308, 0.074)),
        Vector((0.214, -0.362, 0.058)),
        Vector((0.216, -0.408, 0.044)),
    ]
    palm_l_rads = [(0.048, 0.030), (0.072, 0.032), (0.066, 0.028)]
    mb.add_loft_tube(
        "palm_l", "palm_skin", palm_l_pts, palm_l_rads, n_seg=7,
        rect=r_palm_l, up_hint=(0.0, 0.0, 1.0),
        side_smooth=False, cap_scale=0.72, super_power=0.74,
        clamp_z_min=0.008,
    )

    fingers_l_defs = [
        (0, (0.168, -0.382, 0.046), (0.115, -0.442, 0.030), (0.082, -0.492)),  # inner splayed thumb-finger
        (1, (0.198, -0.412, 0.044), (0.188, -0.492, 0.030), (0.180, -0.556)),  # long forward index finger!
        (2, (0.232, -0.410, 0.044), (0.264, -0.486, 0.030), (0.288, -0.546)),  # long splayed middle finger!
        (3, (0.262, -0.388, 0.046), (0.324, -0.442, 0.030), (0.368, -0.484)),  # wide outer finger!
    ]
    for fi, root, knuck, (tx, ty) in fingers_l_defs:
        f_pts = [
            Vector(root),
            Vector(knuck),
            Vector((tx, ty, 0.017)),
            Vector((tx + (tx - knuck[0]) * 0.12, ty + (ty - knuck[1]) * 0.12, 0.009)),
        ]
        f_rads = [0.022, 0.018, 0.016, 0.013]
        mb.add_loft_tube(
            f"finger_l_{fi}", "bony_finger", f_pts, f_rads, n_seg=5,
            rect=finger_l_rects[fi], up_hint=(0.0, 0.0, 1.0),
            side_smooth=False, cap_scale=0.75, super_power=0.84,
            clamp_z_min=0.000,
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
# Procedural 4 x 1024x1024 Painterly Frostbitten-Flesh & Cyan-Rime PBR Painter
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
            0.5 * np.sin(2.0 * math.pi * fu * u + p1) * np.cos(2.0 * math.pi * fv * v + p2)
            + 0.5 * np.cos(2.0 * math.pi * (fu * u + fv * v) + p3) * np.sin(2.0 * math.pi * (fu * u - fv * v) + p4)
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


def _height_to_normal(height: np.ndarray, strength: float = 2.6) -> np.ndarray:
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

    # Exact moody rimebellow.jpg palette: weathered mid-dark frostbitten slate-grey skin,
    # bruised maroon capillary veins, snowy-white rime lip crust, dark crimson-ribbed throat,
    # and razor-sharp glowing electric-cyan cryo-fissure cracks!
    SKIN_SHADOW = np.array([0.205, 0.225, 0.250], dtype=np.float32)
    SKIN_MID    = np.array([0.385, 0.410, 0.435], dtype=np.float32)
    SKIN_FROST  = np.array([0.560, 0.585, 0.610], dtype=np.float32)
    RIME_WHITE  = np.array([0.785, 0.805, 0.825], dtype=np.float32)
    BONE_TIP    = np.array([0.600, 0.560, 0.495], dtype=np.float32)

    VEIN_MAROON = np.array([0.245, 0.088, 0.108], dtype=np.float32)
    VEIN_DARK   = np.array([0.125, 0.042, 0.055], dtype=np.float32)

    THROAT_DEEP = np.array([0.040, 0.014, 0.018], dtype=np.float32)
    THROAT_RIB  = np.array([0.340, 0.145, 0.155], dtype=np.float32)

    CYAN_WASH   = np.array([0.140, 0.480, 0.560], dtype=np.float32)
    CYAN_GLOW   = np.array([0.120, 0.840, 0.940], dtype=np.float32)
    CYAN_HOT    = np.array([0.520, 0.980, 1.000], dtype=np.float32)

    alb = np.full((H, W, 3), np.array([0.36, 0.38, 0.41], dtype=np.float32), dtype=np.float32)
    orm = np.zeros((H, W, 3), dtype=np.float32)
    orm[:, :, 0] = 1.0
    orm[:, :, 1] = 0.68
    orm[:, :, 2] = 0.0
    nrm = np.zeros((H, W, 3), dtype=np.float32)
    nrm[:, :, 0] = 0.5
    nrm[:, :, 1] = 0.5
    nrm[:, :, 2] = 1.0
    emi = np.zeros((H, W, 3), dtype=np.float32)

    for idx, rect in enumerate(atlas):
        x0, y0, x1, y1, lu, lv = _rect_to_px(rect, pad_px=6)

        if rect.role == "bellows_sac":
            # === SWOLLEN FROSTBITTEN BELLOWS SAC WITH MAROON VEINS & RAZOR-SHARP CYAN ICE CRACKS! ===
            n_big = _smooth_noise_2d(lu, lv, seed=13, freq_u=5.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=29, freq_u=11.0, freq_v=12.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=47, freq_u=24.0, freq_v=24.0, octaves=3)

            rib_wave = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 14.0 + 0.55 * n_big))
            h_skin = np.clip(0.45 * n_big + 0.35 * n_med + 0.20 * rib_wave, 0.0, 1.0)
            col = SKIN_SHADOW[None, None, :] * (1.0 - h_skin[:, :, None]) + SKIN_MID[None, None, :] * h_skin[:, :, None]

            frost_patch = np.clip((n_big * 0.6 + n_fin * 0.4 - 0.54) / 0.32, 0.0, 1.0)
            col = col * (1.0 - 0.60 * frost_patch[:, :, None]) + SKIN_FROST[None, None, :] * (0.60 * frost_patch[:, :, None])

            # Criss-crossing dark bruised maroon capillary veins (matches rimebellow.jpg!)
            v1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.4 + lv * 2.8 + 1.35 * n_big)))
            v2 = np.abs(np.sin(2.0 * math.pi * (lu * 2.6 - lv * 3.8 + 1.20 * n_med)))
            vein_web = np.clip(1.0 - np.minimum(v1, v2) * 4.5, 0.0, 1.0) * (0.48 + 0.52 * n_med)
            col = col * (1.0 - 0.80 * vein_web[:, :, None]) + VEIN_MAROON[None, None, :] * (0.80 * vein_web[:, :, None])

            # === RAZOR-SHARP ELECTRIC-CYAN CRYO-FISSURE CRACKS ON LOWER-FRONT BELLY! ===
            d_lv = np.minimum(np.abs(lv - 0.64), 1.0 - np.abs(lv - 0.64))
            belly_zone = np.clip((0.24 - d_lv) / 0.14, 0.0, 1.0) * np.clip((lu - 0.26) / 0.14, 0.0, 1.0) * np.clip((0.86 - lu) / 0.14, 0.0, 1.0)
            c1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.6 + lv * 4.2 + 1.55 * n_big)))
            c2 = np.abs(np.sin(2.0 * math.pi * (lu * 5.2 - lv * 3.8 + 1.40 * n_med)))
            c_min = np.minimum(c1, c2)
            # Fine branching cryo-lightning hairlines (NOT a big blurry smudge!)
            crack_thin = np.clip(1.0 - c_min * 11.5, 0.0, 1.0) * (belly_zone ** 0.80)
            crack_edge = np.clip(1.0 - c_min * 4.8, 0.0, 1.0) * (belly_zone ** 1.15)
            # Subtle icy teal-slate subsurface glow across the lower belly
            sub_tint = (belly_zone * (0.45 + 0.55 * n_big)) * 0.34
            col = col * (1.0 - sub_tint[:, :, None]) + CYAN_WASH[None, None, :] * sub_tint[:, :, None]
            col = col * (1.0 - 0.62 * crack_edge[:, :, None]) + CYAN_GLOW[None, None, :] * (0.62 * crack_edge[:, :, None])
            col = col * (1.0 - 0.94 * crack_thin[:, :, None]) + CYAN_HOT[None, None, :] * (0.94 * crack_thin[:, :, None])

            e_map = (
                CYAN_GLOW[None, None, :] * (crack_edge[:, :, None] * 0.24)
                + CYAN_HOT[None, None, :] * (crack_thin[:, :, None] * 0.92)
            )

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.62 + 0.38 * h_skin - 0.20 * vein_web, 0.45, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.22 * vein_web + 0.12 * frost_patch - 0.25 * crack_thin, 0.30, 0.86)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.45 * n_med + 0.35 * rib_wave + 0.20 * n_fin - 0.32 * crack_thin, strength=3.0)
            emi[y0:y1, x0:x1] = np.clip(e_map, 0.0, 1.0)

        elif rect.role == "trumpet_nozzle":
            # === ORGANIC WRINKLED BELLOWS TRUMPET NOZZLE + CRUSTY RIME LIP + CRIMSON-RIBBED THROAT ===
            n_big = _smooth_noise_2d(lu, lv, seed=67, freq_u=6.0, freq_v=8.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=79, freq_u=14.0, freq_v=14.0, octaves=4)
            n_fin = _smooth_noise_2d(lu, lv, seed=97, freq_u=32.0, freq_v=28.0, octaves=3)

            # 1) Outer frosted flesh trunk: subtle organic bellows folds + maroon branching veins (NO zebra stripes!)
            rings_w = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lu * 9.5 + 0.42 * n_big + 0.20 * n_med))
            crease = np.clip((0.36 - rings_w) / 0.36, 0.0, 1.0) * (0.55 + 0.45 * n_med)
            v1 = np.abs(np.sin(2.0 * math.pi * (lv * 5.0 + lu * 3.5 + 1.15 * n_big)))
            v2 = np.abs(np.sin(2.0 * math.pi * (lv * 8.5 - lu * 2.5 + 1.00 * n_med)))
            v_str = np.clip(1.0 - np.minimum(v1, v2) * 4.4, 0.0, 1.0) * (0.45 + 0.55 * n_med)

            h_out = np.clip(0.45 * n_big + 0.35 * n_med + 0.20 * rings_w, 0.0, 1.0)
            outer_col = SKIN_SHADOW[None, None, :] * (1.0 - h_out[:, :, None]) + SKIN_FROST[None, None, :] * h_out[:, :, None]
            outer_col = outer_col * (1.0 - 0.32 * crease[:, :, None]) + VEIN_MAROON[None, None, :] * (0.32 * crease[:, :, None])
            outer_col = outer_col * (1.0 - 0.72 * v_str[:, :, None]) + VEIN_MAROON[None, None, :] * (0.72 * v_str[:, :, None])

            # 2) Thick crusty snowy-white rime frost mouth lip (lu around 0.51..0.64!)
            rim_mask = np.clip((lu - 0.49) / 0.04, 0.0, 1.0) * np.clip((0.65 - lu) / 0.04, 0.0, 1.0)
            rime_grain = np.clip(0.50 * n_fin + 0.35 * n_med + 0.15 * n_big, 0.0, 1.0)
            rime_col = SKIN_FROST[None, None, :] * (1.0 - rime_grain[:, :, None]) + RIME_WHITE[None, None, :] * rime_grain[:, :, None]
            # Tiny dark frostbite speckles inside the crusty lip
            speck = np.clip((0.30 - n_fin) / 0.25, 0.0, 1.0) * 0.45
            rime_col = rime_col * (1.0 - speck[:, :, None]) + SKIN_SHADOW[None, None, :] * speck[:, :, None]

            # 3) Deep hollow crimson-ribbed interior throat (lu > 0.64!)
            throat_mask = np.clip((lu - 0.62) / 0.05, 0.0, 1.0)
            depth_dark = np.clip((lu - 0.64) / 0.28, 0.0, 1.0)
            rib_int = 0.5 + 0.5 * np.sin(2.0 * math.pi * (lv * 16.0 + 0.18 * n_med))
            throat_col = THROAT_DEEP[None, None, :] * (1.0 - rib_int[:, :, None]) + THROAT_RIB[None, None, :] * rib_int[:, :, None]
            inner_frost = np.clip((0.72 - lu) / 0.09, 0.0, 1.0) * rib_int * 0.45
            throat_col = throat_col * (1.0 - inner_frost[:, :, None]) + SKIN_FROST[None, None, :] * inner_frost[:, :, None]
            throat_col = throat_col * (1.0 - 0.88 * (depth_dark ** 1.15)[:, :, None])

            col = outer_col * (1.0 - throat_mask[:, :, None]) + throat_col * throat_mask[:, :, None]
            col = col * (1.0 - rim_mask[:, :, None]) + rime_col * rim_mask[:, :, None]

            rough = (
                (0.70 - 0.16 * crease) * (1.0 - throat_mask)
                + (0.36 + 0.18 * inner_frost) * throat_mask
            )
            rough = rough * (1.0 - rim_mask) + (0.78 - 0.22 * rime_grain) * rim_mask
            h_nrm = (
                (0.40 * rings_w + 0.40 * n_med + 0.20 * v_str) * (1.0 - throat_mask)
                + (0.65 * rib_int + 0.35 * n_med) * throat_mask
            )
            h_nrm = h_nrm * (1.0 - rim_mask) + rime_grain * rim_mask

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.80 - 0.44 * (depth_dark * throat_mask) - 0.16 * crease * (1.0 - throat_mask), 0.28, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(rough, 0.28, 0.88)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(h_nrm, strength=3.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role in ("limb_skin", "palm_skin", "shoulder_skin"):
            # === BONY FROSTBITTEN ARMS, PALMS & SHOULDER RIDGES WITH DARK MAROON VEINS ===
            n_big = _smooth_noise_2d(lu, lv, seed=113 + idx * 7, freq_u=6.0, freq_v=6.0, octaves=4)
            n_med = _smooth_noise_2d(lu, lv, seed=131 + idx * 7, freq_u=14.0, freq_v=14.0, octaves=3)
            n_fin = _smooth_noise_2d(lu, lv, seed=149 + idx * 7, freq_u=26.0, freq_v=26.0, octaves=3)

            v1 = np.abs(np.sin(2.0 * math.pi * (lu * 3.8 + lv * 2.5 + 1.25 * n_big)))
            v2 = np.abs(np.sin(2.0 * math.pi * (lu * 2.2 - lv * 3.6 + 1.15 * n_med)))
            vein = np.clip(1.0 - np.minimum(v1, v2) * 4.2, 0.0, 1.0) * (0.48 + 0.52 * n_med)

            h_l = np.clip(0.50 * n_big + 0.30 * n_med + 0.20 * n_fin, 0.0, 1.0)
            col = SKIN_SHADOW[None, None, :] * (1.0 - h_l[:, :, None]) + SKIN_FROST[None, None, :] * h_l[:, :, None]
            col = col * (1.0 - 0.78 * vein[:, :, None]) + VEIN_MAROON[None, None, :] * (0.78 * vein[:, :, None])

            if rect.role in ("limb_skin", "palm_skin"):
                bruise = np.clip((lu - 0.68) / 0.30, 0.0, 1.0) * 0.36
                col = col * (1.0 - bruise[:, :, None]) + VEIN_DARK[None, None, :] * bruise[:, :, None]

            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.64 + 0.36 * h_l, 0.56, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.72 - 0.20 * vein, 0.44, 0.84)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(0.50 * n_med + 0.30 * n_fin + 0.20 * vein, strength=2.6)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "bony_finger":
            # === FROSTBITTEN BONY FINGERS WITH PALE BONE-IVORY CLAW TIPS ===
            n_f = _smooth_noise_2d(lu, lv, seed=181 + idx * 5, freq_u=8.0, freq_v=8.0, octaves=3)
            vein = np.clip(1.0 - np.abs(np.sin(2.0 * math.pi * (lu * 3.0 + lv * 2.5 + 1.0 * n_f))) * 4.0, 0.0, 1.0)
            tip_m = np.clip((lu - 0.58) / 0.30, 0.0, 1.0)
            col = SKIN_SHADOW[None, None, :] * (1.0 - n_f[:, :, None]) + SKIN_MID[None, None, :] * n_f[:, :, None]
            col = col * (1.0 - 0.72 * vein[:, :, None]) + VEIN_MAROON[None, None, :] * (0.72 * vein[:, :, None])
            col = col * (1.0 - 0.85 * tip_m[:, :, None]) + BONE_TIP[None, None, :] * (0.85 * tip_m[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = np.clip(0.68 + 0.32 * tip_m, 0.62, 1.0)
            orm[y0:y1, x0:x1, 1] = np.clip(0.70 - 0.16 * tip_m, 0.44, 0.80)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_f, strength=2.2)
            emi[y0:y1, x0:x1] = 0.0

        elif rect.role == "rime_crust":
            # === CRUSTY GRANULAR RIME FROST MOUTH LEDGES ===
            n_r = _smooth_noise_2d(lu, lv, seed=223 + idx * 3, freq_u=12.0, freq_v=12.0, octaves=3)
            tip_hi = np.clip((lv - 0.25) / 0.65, 0.0, 1.0)
            col = SKIN_MID[None, None, :] * (1.0 - tip_hi[:, :, None]) + RIME_WHITE[None, None, :] * tip_hi[:, :, None]
            col = col * (0.84 + 0.16 * n_r[:, :, None])
            alb[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
            orm[y0:y1, x0:x1, 0] = 0.88
            orm[y0:y1, x0:x1, 1] = np.clip(0.68 - 0.24 * n_r, 0.38, 0.78)
            orm[y0:y1, x0:x1, 2] = 0.0
            nrm[y0:y1, x0:x1] = _height_to_normal(n_r, strength=2.8)
            emi[y0:y1, x0:x1] = 0.0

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
# Single OPAQUE PBR Material (M_Rimebellow)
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
    nrm_node.inputs["Strength"].default_value = 0.86
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    tex_emi = nt.nodes.new("ShaderNodeTexImage")
    tex_emi.location = (-420, -580)
    img_emi = bpy.data.images.load(str(emissive_path))
    img_emi.colorspace_settings.name = "sRGB"
    img_emi.pack()
    tex_emi.image = img_emi
    nt.links.new(tex_emi.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.95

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

    world = bpy.data.worlds.new("Rimebellow_Studio")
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
    bg_env.inputs["Color"].default_value = (0.46, 0.48, 0.50, 1.0)
    bg_env.inputs["Strength"].default_value = 0.68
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


def setup_studio_lights(target=(0.0, 0.0, 0.44)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.65, -2.15, 2.05), t, 155.0, 1.6, (0.98, 0.99, 1.0))
    add_area_light("Fill_FR", ( 1.85, -1.95, 1.35), t, 118.0, 1.8, (0.97, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.35,  2.20, 1.90), t, 130.0, 1.6, (0.98, 0.99, 1.0))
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="rimebellow_proof_"))

    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.44))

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

    # Matched 3/4 matching rimebellow.jpg (elevated front-left 3/4: bellows sac upper-left,
    # glowing cyan belly cracks facing cam, ringed trumpet bell jutting down-right, left arm planted foreground-right!)
    im_3q = render_view("matched_3q", (-1.18, -1.32, 1.12), (0.0, -0.04, 0.42), lens=48.0)
    # Front (-Y) straight-on view right into the hollow jagged rime-rimmed trumpet bell!
    im_front = render_view("front", (0.0, -2.05, 0.56), (0.0, 0.0, 0.44), lens=50.0)
    # Side/Back 3/4 showcasing swollen frosted bellows hump, bony bent right arm & gaunt forward left arm!
    im_back_3q = render_view("side_back", (1.35, 1.38, 0.96), (0.0, 0.0, 0.44), lens=48.0)

    # BOPIS Cart 2.0m Shelf Pickup (LEFT: Original loop.glb 1,528t | RIGHT: New)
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

    CART_DECK_Z = 0.50
    HERO_SCALE = ORIG_MAX_M * 1.25  # Prominent Front39 window-toy comparison scale
    X_SEP = 0.52
    orig_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.scale = (HERO_SCALE, HERO_SCALE, HERO_SCALE)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (3.1, 0.95, 0.06), color_rgb=(0.22, 0.22, 0.21), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.75),               (3.1, 0.95, 0.06), color_rgb=(0.14, 0.14, 0.13), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.58, 1.12),               (3.1, 0.05, 1.45), color_rgb=(0.16, 0.16, 0.15), roughness=0.88)

    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.84))
    make_camera((0.0, -2.0, 0.95), (0.0, 0.0, 0.80), vfov_deg=75.0)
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
        for txt, cx in [(left_lbl, int(w * 0.27)), (right_lbl, int(w * 0.73))]:
            bb = draw.textbbox((0, 0), txt, font=f)
            tw, th = bb[2] - bb[0], bb[3] - bb[1]
            x0, y0 = cx - tw // 2 - 7, h - th - 18
            draw.rectangle([x0, y0, x0 + tw + 14, y0 + th + 8], fill=(22, 28, 34), outline=(92, 184, 206))
            draw.text((x0 + 7, y0 + 3), txt, fill=(246, 250, 252), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIG_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Ref (rimebellow.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New — Front (-Y Bell)", im_front, to_rec709_luma(im_front)),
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

    sheet = Image.new("RGB", (W_out, H_out), (18, 22, 26))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(26, 34, 42))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(78, 184, 206), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    draw.text(
        (16, 10),
        f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_ID}, {COLLECTION}) — Neon Vendor-Art Proof Sheet ({tri_count:,} tris · 1 OPAQUE PBR · 4×1K)",
        fill=(248, 252, 255), font=f_title,
    )
    draw.text(
        (16, 41),
        "Cycles CPU · Khronos PBR Neutral · #808080 Studio · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart: Z=0.95m, 75° vFOV, 2.0m stop",
        fill=(206, 224, 232), font=f_sub,
    )

    row_meta = [
        ("COLOR", (38, 108, 128), 1),
        ("GRAYSCALE (Rec.709)", (58, 62, 66), 2),
    ]

    for r_idx, (badge_txt, badge_col, tup_idx) in enumerate(row_meta):
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([4, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_col)
        b_im = Image.new("RGBA", (lbl_h + PANEL, badge_w - 6), (0, 0, 0, 0))
        bd = ImageDraw.Draw(b_im)
        bb = bd.textbbox((0, 0), badge_txt, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bd.text(((lbl_h + PANEL - tw) // 2, (badge_w - 6 - th) // 2), badge_txt, fill=(248, 252, 255, 255), font=f_badge)
        b_rot = b_im.rotate(90, expand=True)
        sheet.paste(b_rot, (4, y_top), b_rot)

        for c_idx, item in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl = item[0] if r_idx == 0 else item[0] + " [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(32, 40, 48))
            draw.text((x_left + 8, y_top + 6), lbl, fill=(242, 248, 252), font=f_lbl)
            sheet.paste(item[tup_idx], (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(84, 134, 152), width=1)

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
    glb_path = OUT_DIR / f"{MODEL_ID}.glb"
    preflight_path = OUT_DIR / "preflight.json"
    metrics_path = OUT_DIR / "metrics.json"
    proof_path = OUT_DIR / "proof_sheet.png"

    print(f"[1/6] Building {MODEL_ID} frostbitten hand-walking bellows mesh...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    obj, atlas, shells_info = build_rimebellow_mesh()
    raw_tris = sum(s["tris"] for s in shells_info)
    print(f"      Built {len(shells_info)} watertight outward-manifold shells -> {raw_tris} tris")

    print("[2/6] Painting 4 x 1024x1024 PBR textures (6px UV gutter dilation)...")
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
        "--model", MODEL_ID, "--expected-assemblies", str(EXPECTED_ASSEMBLIES),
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
    delta_raw = round(((tri_count - ORIG_RAW_TRIS) / ORIG_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "model": MODEL_ID,
        "display_name": DISPLAY_NAME,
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
        "uv_gutter_dilation_px": 6,
        "gltf_node_extras": pf_data["extras"],
        "bbox_min_blender_xyz": pf_data["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_data["bbox_max_blender"],
        "dimensions_blender_xyz": pf_data["dims_blender"],
        "shelf_max_m": ORIG_MAX_M,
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
            "delta_vs_raw_pct": delta_raw,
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
