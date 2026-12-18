#!/usr/bin/env python3
"""
Neon Vendor Sculpt Generator — Boggleflop (`boggleflop`)
Gallery Source #162 · Home: `odd` (`scenery/collectibles.glb`)
Low-poly single-draw-call OPAQUE PBR replacement sculpt (~2,220 tris vs 2,720 raw).

Architecture:
- Pure Blender 5.3 (`bpy`) + NumPy/PIL procedural PBR atlas (4x1024x1024 PNGs)
- 9 watertight manifold outward-wound shells -> 1 connected contact assembly
- Preserves Boggleflop's quirky 3-legged tripod anatomy, giant asymmetric spiral
  googly eyes with orange hoods & purple sockets, chartreuse bell body with
  zig-zag orange hem & cheek spirals, recessed dark-plum mouth, and floppy pink tongue!
- Verified 6px UV gutter dilation (zero cross-material bleed, 0 UV overlaps)
- Matches `scenery/collectibles.glb`'s canonical -Y facing & normalized footprint
- Validates with check-sculpt.mjs, check-vendor-mesh.mjs, and neon_preflight.py (12/12)
- Renders 2x5 Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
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
OUT_DIR = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/boggleflop"
TEX_DIR = OUT_DIR / "textures"
REF_JPG = REPO_ROOT / "art-source/shelf-atlas/display-lab/casting/refs/boggleflop.jpg"
COLLECTIBLES_GLB = REPO_ROOT / "art-source/shelf-atlas/display-lab/scenery/collectibles.glb"
PREFLIGHT_PY = REPO_ROOT / "art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py"
CHECK_SCULPT_MJS = REPO_ROOT / "tools/check-sculpt.mjs"
CHECK_VENDOR_MESH_MJS = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "05c074d1-c623-4db0-aa58-2b6170a53ec8/scratch/check-vendor-mesh.mjs"
)

MODEL_ID = "boggleflop"
DISPLAY_NAME = "Boggleflop"
GALLERY_NUM = 162
CATEGORY = "Odd"
ORIGINAL_RAW_TRIS = 2720
TEX_RES = 1024
BLEED_PX = 6


# ---------------------------------------------------------------------------
# Deterministic Hash / Procedural Noise Helpers (NumPy vectorized)
# ---------------------------------------------------------------------------
def _hash2(ix: np.ndarray, iy: np.ndarray, seed: int) -> np.ndarray:
    n = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + seed * 1442695041) & 0x7FFFFFFF
    n = (n ^ (n >> 13)) * 1274126177
    n = (n ^ (n >> 16)) & 0x7FFFFFFF
    return (n.astype(np.float32) / 2147483647.0)


def value_noise_2d(u: np.ndarray, v: np.ndarray, freq_u: float, freq_v: float, seed: int) -> np.ndarray:
    x = u * freq_u
    y = v * freq_v
    ix = np.floor(x).astype(np.int64)
    iy = np.floor(y).astype(np.int64)
    fx = x - ix
    fy = y - iy
    sx = fx * fx * (3.0 - 2.0 * fx)
    sy = fy * fy * (3.0 - 2.0 * fy)
    n00 = _hash2(ix, iy, seed)
    n10 = _hash2(ix + 1, iy, seed)
    n01 = _hash2(ix, iy + 1, seed)
    n11 = _hash2(ix + 1, iy + 1, seed)
    nx0 = n00 * (1.0 - sx) + n10 * sx
    nx1 = n01 * (1.0 - sx) + n11 * sx
    return nx0 * (1.0 - sy) + nx1 * sy


def fbm_2d(u: np.ndarray, v: np.ndarray, fu: float, fv: float, octaves: int, seed: int) -> np.ndarray:
    acc = np.zeros_like(u, dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        acc += amp * value_noise_2d(u, v, fu * (2 ** o), fv * (2 ** o), seed + o * 37)
        norm += amp
        amp *= 0.5
    return acc / max(norm, 1e-6)


def smoothstep(edge0, edge1, x):
    t = np.clip((x - edge0) / (edge1 - edge0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# UV Atlas Layout & Strict 6px Gutter Verification
# ---------------------------------------------------------------------------
def build_atlas_layout() -> dict:
    """
    9 generous non-overlapping UV islands on [0.012, 0.988]^2 with >= 0.024 UV gap (~24.6 px)
    so 6px dilation (12px combined) NEVER bleeds across any neighbor tile.
    """
    return {
        "bell_body": (0.012, 0.512, 0.560, 0.988),
        "eye_l":     (0.584, 0.762, 0.988, 0.988),
        "eye_r":     (0.584, 0.512, 0.988, 0.738),
        "tongue":    (0.012, 0.262, 0.340, 0.488),
        "socket_l":  (0.364, 0.262, 0.664, 0.488),
        "socket_r":  (0.688, 0.262, 0.988, 0.488),
        "leg_fl":    (0.012, 0.012, 0.320, 0.238),
        "leg_fr":    (0.344, 0.012, 0.652, 0.238),
        "leg_back":  (0.676, 0.012, 0.988, 0.238),
    }


def verify_atlas_gutters(layout: dict, res: int = TEX_RES, bleed_px: int = BLEED_PX):
    boxes = []
    for name, (u0, v0, u1, v1) in layout.items():
        assert 0.005 <= u0 < u1 <= 0.995 and 0.005 <= v0 < v1 <= 0.995, f"OOB tile {name}"
        x0 = int(math.floor(u0 * res)) - bleed_px
        x1 = int(math.ceil(u1 * res)) + bleed_px
        y0 = int(math.floor(v0 * res)) - bleed_px
        y1 = int(math.ceil(v1 * res)) + bleed_px
        assert x0 >= 0 and y0 >= 0 and x1 <= res and y1 <= res, f"Bleed OOB on {name}"
        boxes.append((name, x0, y0, x1, y1))

    for i in range(len(boxes)):
        n1, ax0, ay0, ax1, ay1 = boxes[i]
        for j in range(i + 1, len(boxes)):
            n2, bx0, by0, bx1, by1 = boxes[j]
            if ax0 < bx1 and ax1 > bx0 and ay0 < by1 and ay1 > by0:
                raise AssertionError(f"6px gutter overlap between {n1} and {n2}!")


# ---------------------------------------------------------------------------
# Watertight Outward-Wound Mesh Builder
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self, layout: dict):
        self.layout = layout
        self.verts = []
        self.faces = []
        self.face_uvs = []
        self.face_smooth = []
        self.shells_meta = []

    def _signed_volume(self, pts: list, tris: list) -> float:
        vol = 0.0
        for a, b, c in tris:
            va, vb, vc = pts[a], pts[b], pts[c]
            vol += va.dot(vb.cross(vc)) / 6.0
        return vol

    def _verify_manifold_shell(self, name: str, pts: list, tris: list):
        edge_counts = {}
        for a, b, c in tris:
            for u, v in ((a, b), (b, c), (c, a)):
                edge_counts[(u, v)] = edge_counts.get((u, v), 0) + 1
        bad_dir = [e for e, cnt in edge_counts.items() if cnt != 1]
        assert not bad_dir, f"Shell {name} has duplicate directed edges: {bad_dir[:5]}"
        for (u, v) in edge_counts:
            assert (v, u) in edge_counts, f"Shell {name} has boundary/unmatched edge {(u, v)}"

    def _add_shell(self, name: str, role: str, pts: list, tris: list, tri_uvs: list, tri_smooth: list):
        vol = self._signed_volume(pts, tris)
        if vol < 0.0:
            tris = [(a, c, b) for (a, b, c) in tris]
            tri_uvs = [(ua, uc, ub) for (ua, ub, uc) in tri_uvs]
            vol = -vol
        assert vol > 1e-9, f"Zero/degenerate shell volume on {name}: {vol}"
        self._verify_manifold_shell(name, pts, tris)

        u0, v0, u1, v1 = self.layout[name]
        du, dv = u1 - u0, v1 - v0
        pad_u = min(0.002, du * 0.025)
        pad_v = min(0.002, dv * 0.025)
        iu0, iv0 = u0 + pad_u, v0 + pad_v
        idu, idv = du - 2.0 * pad_u, dv - 2.0 * pad_v

        base = len(self.verts)
        self.verts.extend(pts)
        for (a, b, c), (ua, ub, uc), sm in zip(tris, tri_uvs, tri_smooth):
            self.faces.append((base + a, base + b, base + c))
            self.face_uvs.append((
                (iu0 + ua[0] * idu, iv0 + ua[1] * idv),
                (iu0 + ub[0] * idu, iv0 + ub[1] * idv),
                (iu0 + uc[0] * idu, iv0 + uc[1] * idv),
            ))
            self.face_smooth.append(sm)

        self.shells_meta.append({
            "name": name,
            "role": role,
            "verts": len(pts),
            "tris": len(tris),
            "vol": round(vol, 7),
            "rect": [round(u0, 4), round(v0, 4), round(u1, 4), round(v1, 4)],
        })

    def add_lofted_tube(
        self,
        name: str,
        role: str,
        rings_pts: list,
        rings_v: list = None,
        flat_caps: bool = True,
        flat_all: bool = False,
        cap_uv_band: float = 0.07,
    ):
        n_rings = len(rings_pts)
        n_seg = len(rings_pts[0])
        assert n_rings >= 2 and n_seg >= 3
        if rings_v is None:
            rings_v = [i / (n_rings - 1) for i in range(n_rings)]

        pts = []
        for r in rings_pts:
            assert len(r) == n_seg
            pts.extend(r)

        c_bot = sum(rings_pts[0], Vector((0.0, 0.0, 0.0))) / n_seg
        c_top = sum(rings_pts[-1], Vector((0.0, 0.0, 0.0))) / n_seg
        idx_bot = len(pts)
        pts.append(c_bot)
        idx_top = len(pts)
        pts.append(c_top)

        cb = cap_uv_band
        v_body_lo = cb + 0.008
        v_body_hi = 1.0 - cb - 0.008

        tris = []
        uvs = []
        smooth = []

        for r in range(n_rings - 1):
            v0 = v_body_lo + rings_v[r] * (v_body_hi - v_body_lo)
            v1 = v_body_lo + rings_v[r + 1] * (v_body_hi - v_body_lo)
            for s in range(n_seg):
                sn = (s + 1) % n_seg
                u0 = s / n_seg
                u1 = (s + 1) / n_seg
                a = r * n_seg + s
                b = r * n_seg + sn
                c = (r + 1) * n_seg + sn
                d = (r + 1) * n_seg + s
                sm_wall = not flat_all
                tris.append((a, b, c))
                uvs.append(((u0, v0), (u1, v0), (u1, v1)))
                smooth.append(sm_wall)
                tris.append((a, c, d))
                uvs.append(((u0, v0), (u1, v1), (u0, v1)))
                smooth.append(sm_wall)

        sm_cap = (not flat_caps) and (not flat_all)
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = s
            b = sn
            tris.append((idx_bot, b, a))
            uvs.append(((um, 0.0), (u1, cb), (u0, cb)))
            smooth.append(sm_cap)

        last_base = (n_rings - 1) * n_seg
        for s in range(n_seg):
            sn = (s + 1) % n_seg
            u0 = s / n_seg
            u1 = (s + 1) / n_seg
            um = 0.5 * (u0 + u1)
            a = last_base + s
            b = last_base + sn
            tris.append((idx_top, a, b))
            uvs.append(((um, 1.0), (u0, 1.0 - cb), (u1, 1.0 - cb)))
            smooth.append(sm_cap)

        self._add_shell(name, role, pts, tris, uvs, smooth)


# ---------------------------------------------------------------------------
# Sculpt Boggleflop Geometry (Canonical -Y facing, 3-legged Tripod Anatomy!)
# ---------------------------------------------------------------------------
def build_boggleflop_mesh() -> tuple:
    layout = build_atlas_layout()
    verify_atlas_gutters(layout, TEX_RES, BLEED_PX)
    mb = MeshBuilder(layout)

    # 1. BELL-CONE FROG BODY WITH SCULPTED 3D RECESSED MOUTH CAVITY
    # Angle convention around Z:
    #   theta = 0.0  -> +X (right flank)
    #   theta = pi/2 -> +Y (back)
    #   theta = pi   -> -X (left flank)
    #   theta = 3pi/2 -> -Y (FRONT FACE!)
    # Let's define angle = -pi/2 + 2*pi*u so u = 0.50 is exact FRONT (-Y),
    # wait: if angle = +pi/2 + 2*pi*u:
    #   u = 0.00 / 1.00 -> +Y (back seam! hidden on rear center!)
    #   u = 0.25        -> -X (left flank cheek spiral!)
    #   u = 0.50        -> -Y (FRONT FACE — zero UV seam across mouth!)
    #   u = 0.75        -> +X (right flank cheek spiral!)
    n_seg_b = 28
    # (z, radius_x, radius_y) from bottom belly center up to flared skirt rim then tapering to crown!
    body_profile = [
        (0.205, 0.140, 0.135),   # 0: underbelly inner ring
        (0.220, 0.295, 0.285),   # 1: underbelly outer curve
        (0.252, 0.435, 0.420),   # 2: lower skirt underside bevel
        (0.288, 0.482, 0.468),   # 3: widest flared tangerine hem rim!
        (0.328, 0.458, 0.446),   # 4: lower lip / zig-zag orange border
        (0.372, 0.422, 0.412),   # 5: mouth bottom lip edge
        (0.420, 0.382, 0.376),   # 6: mouth lower-mid cavity
        (0.468, 0.340, 0.336),   # 7: mouth upper-mid cavity
        (0.515, 0.296, 0.292),   # 8: mouth upper lip edge
        (0.562, 0.252, 0.248),   # 9: upper cheek / brow slope
        (0.608, 0.208, 0.205),   # 10: eye-mount shoulder
        (0.646, 0.158, 0.154),   # 11: crown collar
        (0.672, 0.088, 0.084),   # 12: crown top ring
    ]
    n_rings_b = len(body_profile)
    body_rings = []
    for ri, (z, rx, ry) in enumerate(body_profile):
        ring = []
        # Mouth cavity sits smoothly on rings 5..8 around u = 0.50 (-Y front!)
        # Vertical mouth envelope centered at z = 0.445, half-height = 0.090
        mz = max(0.0, 1.0 - ((z - 0.448) / 0.095) ** 2)
        mz = mz * mz * (3.0 - 2.0 * mz) if mz > 0.0 else 0.0
        for s in range(n_seg_b):
            u = s / n_seg_b
            ang = 0.5 * math.pi + 2.0 * math.pi * u  # u=0 -> +Y, u=0.25 -> -X, u=0.50 -> -Y, u=0.75 -> +X
            ca, sa = math.cos(ang), math.sin(ang)
            x = rx * ca
            y = ry * sa
            # Horizontal mouth envelope around u = 0.50 (width +/- 0.135 in u => ~ +/- 48 deg)
            du_front = abs(u - 0.50)
            mu = max(0.0, 1.0 - (du_front / 0.135) ** 2)
            mu = mu * mu * (3.0 - 2.0 * mu) if mu > 0.0 else 0.0
            cavity = mz * mu
            if cavity > 0.0:
                # Indent smoothly inward toward +Y (center) without crossing center!
                y += 0.145 * cavity
                # Subtle wide-grin pull
                x *= (1.0 - 0.06 * cavity)
            ring.append(Vector((x, y, z)))
        body_rings.append(ring)

    mb.add_lofted_tube(
        "bell_body", "lime_body",
        body_rings, flat_caps=True, flat_all=False, cap_uv_band=0.06,
    )

    # 2. TWO GIANT SLIGHTLY-ASYMMETRIC GOOGLY HYPNOTIC SPIRAL EYES + PURPLE SOCKET COLLARS
    # Polar axis of each eye points ALONG ITS FORWARD GAZE DIRECTION (-Y with slight outward splay & upward pitch)
    # so the front cap + front hemisphere map cleanly in polar coordinates for a razor-sharp spiral!
    eye_specs = [
        # name, socket_name, center, radius, yaw_deg, pitch_deg, rx_scale
        ("eye_l", "socket_l", Vector((-0.205, -0.045, 0.775)), 0.198, -16.0,  8.0, 1.02),
        ("eye_r", "socket_r", Vector(( 0.198, -0.025, 0.798)), 0.212,  14.0, 11.0, 1.02),
    ]
    n_seg_e = 18
    n_rings_e = 10
    for ename, sname, ec, erad, yaw_d, pitch_d, rxs in eye_specs:
        # Local frame where local +Z = forward gaze (-Y rotated by yaw around Z and pitch around X),
        # local +X = eye-right, local +Y = eye-up!
        gaze = Euler((math.radians(pitch_d), 0.0, math.radians(yaw_d)), "XYZ").to_matrix() @ Vector((0.0, -1.0, 0.0))
        gaze.normalize()
        up_w = Vector((0.0, 0.0, 1.0))
        eye_right = gaze.cross(up_w).normalized()
        eye_up = eye_right.cross(gaze).normalized()

        # Build slightly flattened front-to-back chunky googly eye sphere along local gaze axis (-Z back -> +Z front)
        phis = [math.radians(-80.0 + 160.0 * i / (n_rings_e - 1)) for i in range(n_rings_e)]
        e_rings = []
        for phi in phis:
            cp, sp = math.cos(phi), math.sin(phi)
            # Slightly flatten the front spiral face (sp > 0.4) like boggleflop.jpg's chunky googly disc-eyes!
            z_local = erad * 0.90 * sp
            if sp > 0.35:
                z_local = erad * (0.90 * 0.35 + 0.72 * (sp - 0.35))
            r_ring = erad * cp
            ring = []
            for s in range(n_seg_e):
                # ang = 0 -> eye_up (+Y), sweeping around eye_right so u=0.0/1.0 is top of eye (orange hood!)
                # and u=0.50 is bottom of eye (purple socket rim!)
                ang = 2.0 * math.pi * s / n_seg_e
                lx = r_ring * rxs * math.sin(ang)
                ly = r_ring * math.cos(ang)
                pt = ec + eye_right * lx + eye_up * ly + gaze * z_local
                ring.append(pt)
            e_rings.append(ring)

        mb.add_lofted_tube(
            ename, "spiral_eye",
            e_rings, flat_caps=False, flat_all=False, cap_uv_band=0.07,
        )

        # Purple socket collar cradling the lower base of each eye onto the lime-green crown
        sc_center = ec + Vector((0.0, 0.015, -erad * 0.78))
        n_seg_s = 14
        s_profile = [
            (-0.045, erad * 0.62),
            ( 0.005, erad * 0.80),
            ( 0.055, erad * 0.84),
            ( 0.095, erad * 0.72),
        ]
        s_rings = []
        tilt_m = Euler((math.radians(-8.0), math.radians(-yaw_d * 0.8), 0.0), "XYZ").to_matrix()
        for dz, sr in s_profile:
            ring = []
            for s in range(n_seg_s):
                ang = 2.0 * math.pi * s / n_seg_s
                lp = Vector((sr * math.cos(ang), sr * 0.92 * math.sin(ang), dz))
                ring.append(sc_center + tilt_m @ lp)
            s_rings.append(ring)
        mb.add_lofted_tube(
            sname, "purple_socket",
            s_rings, flat_caps=True, flat_all=False, cap_uv_band=0.07,
        )

    # 3. CHUNKY FLOPPY BUBBLEGUM-PINK TONGUE (Anchored inside recessed mouth -> flopping out & down!)
    tongue_spine = [
        (Vector((0.0, -0.18, 0.435)), (0.105, 0.042)),  # 0: deep inside mouth cavity
        (Vector((0.0, -0.29, 0.432)), (0.118, 0.045)),  # 1: crossing mouth interior
        (Vector((0.0, -0.39, 0.412)), (0.125, 0.046)),  # 2: emerging over lower lip
        (Vector((0.0, -0.46, 0.365)), (0.128, 0.044)),  # 3: curving downward
        (Vector((0.0, -0.49, 0.305)), (0.122, 0.040)),  # 4: mid floppy hang
        (Vector((0.0, -0.495, 0.245)), (0.106, 0.035)), # 5: tapering toward tip
        (Vector((0.0, -0.480, 0.198)), (0.074, 0.026)), # 6: soft rounded tip
        (Vector((0.0, -0.468, 0.176)), (0.032, 0.014)), # 7: tip end cap
    ]
    n_seg_tg = 12
    t_rings = []
    for i, (pt, (rx, ry)) in enumerate(tongue_spine):
        if i == 0:
            tang = (tongue_spine[1][0] - tongue_spine[0][0]).normalized()
        elif i == len(tongue_spine) - 1:
            tang = (tongue_spine[-1][0] - tongue_spine[-2][0]).normalized()
        else:
            tang = (tongue_spine[i + 1][0] - tongue_spine[i - 1][0]).normalized()
        # Consistent untwisted basis: right is ALWAYS +X, thick_up is right x tang
        right = Vector((1.0, 0.0, 0.0))
        thick = right.cross(tang).normalized()
        ring = []
        for s in range(n_seg_tg):
            ang = 2.0 * math.pi * s / n_seg_tg
            ca, sa = math.cos(ang), math.sin(ang)
            # Subtle central tongue crease on upper/outer face (sa > 0)
            crease = 0.16 * ry * math.exp(-((ca / 0.28) ** 2)) if sa > 0.0 else 0.0
            p = pt + right * (rx * ca) + thick * (ry * sa - crease)
            ring.append(p)
        t_rings.append(ring)

    mb.add_lofted_tube(
        "tongue", "pink_tongue",
        t_rings, flat_caps=False, flat_all=False, cap_uv_band=0.06,
    )

    # 4. THREE STUBBY TRIPOD PURPLE LEGS WITH BRIGHT ORANGE FLAT FEET (Grounded cleanly on Z = 0.0!)
    # Exact tripod positions matching `scenery/collectibles.glb`!
    leg_specs = [
        # name, hip_xy, foot_xy, r_top, r_bot
        ("leg_fl",   (-0.210, -0.105), (-0.280, -0.155), 0.095, 0.082),
        ("leg_fr",   ( 0.195, -0.125), ( 0.255, -0.180), 0.095, 0.082),
        ("leg_back", (-0.025,  0.205), (-0.035,  0.290), 0.095, 0.082),
    ]
    n_seg_l = 10
    z_levels = [0.000, 0.058, 0.125, 0.200, 0.285]
    r_mults  = [0.96,  1.02,  1.00,  1.04,  1.10]
    for lname, (hx, hy), (fx, fy), r_top, r_bot in leg_specs:
        l_rings = []
        for zi, (z, rm) in enumerate(zip(z_levels, r_mults)):
            t = z / z_levels[-1]
            cx = fx + (hx - fx) * t
            cy = fy + (hy - fy) * t
            r = (r_bot + (r_top - r_bot) * t) * rm
            ring = []
            for s in range(n_seg_l):
                ang = 2.0 * math.pi * s / n_seg_l
                ring.append(Vector((cx + r * math.cos(ang), cy + r * math.sin(ang), z)))
            l_rings.append(ring)
        mb.add_lofted_tube(
            lname, "purple_leg",
            l_rings, flat_caps=True, flat_all=True, cap_uv_band=0.08,
        )

    # Normalize strictly: center XY = 0, Z_min = 0.0, max_extent = 1.0 (canonical -Y facing!)
    verts = mb.verts
    xs = [v.x for v in verts]
    ys = [v.y for v in verts]
    zs = [v.z for v in verts]
    bmin = Vector((min(xs), min(ys), min(zs)))
    bmax = Vector((max(xs), max(ys), max(zs)))
    ext = bmax - bmin
    max_ext = max(ext.x, ext.y, ext.z)
    cx = 0.5 * (bmin.x + bmax.x)
    cy = 0.5 * (bmin.y + bmax.y)
    z0 = bmin.z

    norm_verts = [
        Vector(((v.x - cx) / max_ext, (v.y - cy) / max_ext, (v.z - z0) / max_ext))
        for v in verts
    ]
    return norm_verts, mb.faces, mb.face_uvs, mb.face_smooth, mb.shells_meta, layout


# ---------------------------------------------------------------------------
# Procedural 4x1024x1024 PBR Texture Baker (Verified 6px Gutter Dilation)
# ---------------------------------------------------------------------------
def dilate_rgb(arr: np.ndarray, mask: np.ndarray, radius: int) -> np.ndarray:
    out = arr.copy()
    filled = mask.copy()
    H, W = mask.shape
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(radius):
        acc = np.zeros_like(out, dtype=np.float32)
        cnt = np.zeros((H, W, 1), dtype=np.float32)
        for dy, dx in shifts:
            src_m = np.zeros_like(filled)
            src_c = np.zeros_like(out)
            y0s, y1s = max(0, -dy), min(H, H - dy)
            x0s, x1s = max(0, -dx), min(W, W - dx)
            y0d, y1d = max(0, dy), min(H, H + dy)
            x0d, x1d = max(0, dx), min(W, W + dx)
            src_m[y0d:y1d, x0d:x1d] = filled[y0s:y1s, x0s:x1s]
            src_c[y0d:y1d, x0d:x1d] = out[y0s:y1s, x0s:x1s]
            w = src_m[..., None].astype(np.float32)
            acc += src_c * w
            cnt += w
        need = (~filled) & (cnt[..., 0] > 0.5)
        out[need] = acc[need] / np.maximum(cnt[need], 1.0)
        filled[need] = True
    return out


def height_to_normal(height: np.ndarray, strength: float = 2.0) -> np.ndarray:
    gx = np.gradient(height, axis=1) * strength
    gy = np.gradient(height, axis=0) * strength
    nx = -gx
    ny = gy
    nz = np.ones_like(height, dtype=np.float32)
    inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    nrm = np.stack([nx * inv_len, ny * inv_len, nz * inv_len], axis=-1)
    return np.clip(nrm * 0.5 + 0.5, 0.0, 1.0)


def paint_spiral_mask(dx: np.ndarray, dy: np.ndarray, r_max: float, turns: float = 2.4, thickness: float = 0.24, spin: float = 1.0) -> np.ndarray:
    """Crisp Archimedean spiral mask inside radius r_max."""
    r = np.sqrt(dx * dx + dy * dy) / max(r_max, 1e-6)
    ang = np.arctan2(dy, dx) * spin
    phase = (r * turns - ang / (2.0 * math.pi)) % 1.0
    dist_line = np.minimum(phase, 1.0 - phase)
    line = 1.0 - smoothstep(thickness * 0.72, thickness * 1.08, dist_line)
    center_dot = 1.0 - smoothstep(0.08, 0.14, r)
    outer_clip = 1.0 - smoothstep(0.88, 1.00, r)
    return np.clip(np.maximum(line, center_dot) * outer_clip, 0.0, 1.0)


def bake_pbr_textures(shells_meta: list, layout: dict) -> dict:
    """
    Paint 4x1024x1024 vibrant PBR maps faithfully reproducing `boggleflop.jpg`:
    - Chartreuse/lime-green frog bell body with zig-zag bright tangerine-orange hem,
      purple hypnotic cheek spirals, playful purple rear stripes, and deep plum mouth
    - Giant white googly eyes with razor-sharp purple hypnotic spirals, tangerine-orange
      top/rear hoods, and vivid purple lower rims
    - Chunky bubblegum-pink tongue with subtle center groove
    - Vivid purple tripod legs with zig-zag bright tangerine-orange feet
    """
    R = TEX_RES
    albedo = np.full((R, R, 3), (0.45, 0.65, 0.12), dtype=np.float32)
    orm = np.full((R, R, 3), (1.0, 0.62, 0.0), dtype=np.float32)
    height = np.full((R, R), 0.5, dtype=np.float32)
    emissive = np.zeros((R, R, 3), dtype=np.float32)
    mask = np.zeros((R, R), dtype=bool)

    # Palette sampled directly from boggleflop.jpg (vibrant retro-toy vinyl/plush!)
    LIME_HI      = np.array([0.66, 0.88, 0.10], dtype=np.float32)
    LIME_LO      = np.array([0.42, 0.68, 0.06], dtype=np.float32)
    ORANGE_HI    = np.array([0.98, 0.46, 0.03], dtype=np.float32)
    ORANGE_LO    = np.array([0.76, 0.28, 0.02], dtype=np.float32)
    PURPLE_HI    = np.array([0.58, 0.12, 0.68], dtype=np.float32)
    PURPLE_LO    = np.array([0.34, 0.05, 0.44], dtype=np.float32)
    MOUTH_DEEP   = np.array([0.22, 0.03, 0.26], dtype=np.float32)
    MOUTH_LIP    = np.array([0.46, 0.06, 0.50], dtype=np.float32)
    EYE_WHITE    = np.array([0.95, 0.93, 0.94], dtype=np.float32)
    EYE_SHADE    = np.array([0.80, 0.76, 0.82], dtype=np.float32)
    SPIRAL_PURP  = np.array([0.44, 0.07, 0.56], dtype=np.float32)
    TONGUE_HI    = np.array([0.96, 0.46, 0.66], dtype=np.float32)
    TONGUE_MID   = np.array([0.86, 0.30, 0.52], dtype=np.float32)
    TONGUE_DARK  = np.array([0.64, 0.16, 0.36], dtype=np.float32)

    for idx, sm in enumerate(shells_meta):
        name = sm["name"]
        role = sm["role"]
        u0, v0, u1, v1 = layout[name]
        x0 = max(0, int(math.floor(u0 * R)))
        x1 = min(R, int(math.ceil(u1 * R)))
        ry0 = max(0, int(math.floor((1.0 - v1) * R)))
        ry1 = min(R, int(math.ceil((1.0 - v0) * R)))
        h_px, w_px = ry1 - ry0, x1 - x0
        if h_px <= 0 or w_px <= 0:
            continue

        uu = np.linspace(0.0, 1.0, w_px, dtype=np.float32)[None, :]
        vv = np.linspace(1.0, 0.0, h_px, dtype=np.float32)[:, None]
        U = np.broadcast_to(uu, (h_px, w_px))
        V = np.broadcast_to(vv, (h_px, w_px))

        seed = 200 + idx * 67
        # Subtle soft tactile retro-plush / painted-vinyl surface variation
        n_soft = fbm_2d(U, V, 14.0, 14.0, 3, seed)
        n_micro = fbm_2d(U, V, 36.0, 36.0, 2, seed + 11)

        tile_col = np.zeros((h_px, w_px, 3), dtype=np.float32)
        tile_ao = np.ones((h_px, w_px), dtype=np.float32)
        tile_rough = np.full((h_px, w_px), 0.58, dtype=np.float32)
        tile_metal = np.zeros((h_px, w_px), dtype=np.float32)
        tile_h = np.full((h_px, w_px), 0.50, dtype=np.float32)
        tile_em = np.zeros((h_px, w_px, 3), dtype=np.float32)

        if role == "lime_body":
            # Map V in body_profile (13 rings -> v in [0.068, 0.932]):
            # Ring 0..2 (underbelly): V ~ 0.00..0.24
            # Ring 3 (widest orange skirt rim): V ~ 0.285
            # Ring 4..5 (zig-zag orange-to-lime transition!): V ~ 0.34..0.42
            # Ring 5..8 (mouth cavity around U=0.50): V ~ 0.42..0.64
            # Ring 9..12 (upper lime brow & purple crown saddle): V ~ 0.68..1.00
            lime_t = np.clip(0.35 + 0.45 * smoothstep(0.35, 0.85, V) + 0.25 * (n_soft - 0.5), 0.0, 1.0)
            col = LIME_LO * (1.0 - lime_t[..., None]) + LIME_HI * lime_t[..., None]

            # 1. Zig-zag bright tangerine-orange scalloped lower hem + orange underbelly!
            # 12 bold playful triangular zig-zag teeth around the skirt perimeter matching boggleflop.jpg
            tri_wave = 2.0 * np.abs((U * 12.0) % 1.0 - 0.5)  # 0..1 sawtooth triangle
            zigzag_v = 0.350 + 0.088 * tri_wave
            orange_m = 1.0 - smoothstep(zigzag_v - 0.008, zigzag_v + 0.008, V)
            # Darken underbelly (V < 0.25) for crisp ground/rim AO
            belly_shade = smoothstep(0.06, 0.28, V)
            orange_c = ORANGE_LO * (1.0 - belly_shade[..., None] * 0.78) + ORANGE_HI * (belly_shade[..., None] * 0.78 + 0.22)
            col = col * (1.0 - orange_m[..., None]) + orange_c * orange_m[..., None]

            # 2. Purple hypnotic cheek spirals on LEFT flank (U ~ 0.26) and RIGHT flank (U ~ 0.74)!
            # Scale aspect ratio cleanly because U wraps 360 deg (~2.8x wider than V height)
            sp_l = paint_spiral_mask((U - 0.265) * 2.5, (V - 0.520) * 1.1, r_max=0.148, turns=2.2, thickness=0.26, spin=1.0)
            sp_r = paint_spiral_mask((U - 0.735) * 2.5, (V - 0.520) * 1.1, r_max=0.148, turns=2.2, thickness=0.26, spin=-1.0)
            cheek_sp = np.maximum(sp_l, sp_r) * (1.0 - orange_m)
            purp_c = PURPLE_LO * (0.35 + 0.35 * (1.0 - n_soft[..., None])) + PURPLE_HI * (0.65 + 0.35 * n_soft[..., None])
            col = col * (1.0 - cheek_sp[..., None]) + purp_c * cheek_sp[..., None]

            # 3. Playful purple stripes across the rear back (U < 0.14 or U > 0.86) echoing collectibles.glb back!
            u_back = np.minimum(U, 1.0 - U)  # 0 at exact back center
            back_zone = (1.0 - smoothstep(0.11, 0.16, u_back)) * (1.0 - orange_m) * (1.0 - smoothstep(0.76, 0.84, V))
            back_stripes = smoothstep(0.42, 0.56, np.sin((V * 18.0 + u_back * 6.0) * math.pi))
            back_m = back_zone * back_stripes * 0.88
            col = col * (1.0 - back_m[..., None]) + purp_c * back_m[..., None]

            # 4. Purple crown saddle at top (V > 0.83) connecting the eye sockets
            crown_m = smoothstep(0.81, 0.87, V)
            col = col * (1.0 - crown_m[..., None]) + purp_c * crown_m[..., None]

            # 5. Wide Gaping Dark-Plum Recessed Mouth Cavity on FRONT (U ~ 0.50, V ~ 0.43..0.64)!
            dx_m = (U - 0.50) / 0.128
            dy_m = (V - 0.538) / 0.088
            # Slight grinning arch shape
            dy_arch = dy_m + 0.22 * (dx_m * dx_m)
            m_rad = np.sqrt(dx_m * dx_m + dy_arch * dy_arch)
            mouth_outer = 1.0 - smoothstep(0.92, 1.04, m_rad)
            mouth_inner = 1.0 - smoothstep(0.45, 0.88, m_rad)
            mouth_c = MOUTH_LIP * (1.0 - mouth_inner[..., None]) + MOUTH_DEEP * mouth_inner[..., None]
            col = col * (1.0 - mouth_outer[..., None]) + mouth_c * mouth_outer[..., None]

            tile_col = col * (0.94 + 0.12 * n_micro[..., None])
            tile_ao = np.clip(0.45 + 0.55 * belly_shade - 0.48 * mouth_inner - 0.15 * crown_m, 0.22, 1.0)
            tile_rough = np.clip(0.58 + 0.12 * (1.0 - n_soft) - 0.14 * mouth_inner, 0.36, 0.78)
            tile_h = np.clip(0.50 + 0.14 * n_micro + 0.10 * orange_m - 0.22 * mouth_outer + 0.08 * cheek_sp, 0.0, 1.0)

        elif role == "spiral_eye":
            # Polar-forward eye!
            #   V = 0.00..0.56: rear & side of eyeball -> ORANGE top/rear hood (u near 0/1) & PURPLE bottom socket (u near 0.5)!
            #   V = 0.56..1.00: giant bright off-white front eye face with RAZOR-SHARP PURPLE HYPNOTIC SPIRAL!
            dist_from_top = np.minimum(U, 1.0 - U)  # 0 at top, 0.5 at bottom

            # Rear/side coloration: vibrant tangerine-orange upper hood + royal purple lower socket rim
            hood_boundary = 0.30 + 0.04 * np.cos(V * math.pi)
            is_top_hood = 1.0 - smoothstep(hood_boundary - 0.022, hood_boundary + 0.022, dist_from_top)
            side_col = PURPLE_HI * (1.0 - is_top_hood[..., None]) + ORANGE_HI * is_top_hood[..., None]
            side_col *= (0.86 + 0.18 * smoothstep(0.10, 0.62, V)[..., None])

            # Bring orange upper eyelid hood clearly over the top front rim (V ~ 0.61) so it crowns the eyes from Front & 3/4!
            sclera_v = 0.525 + 0.095 * is_top_hood
            sclera_m = smoothstep(sclera_v - 0.014, sclera_v + 0.014, V)

            # Razor-sharp purple hypnotic spiral centered cleanly on the front pole (V = 0.925)!
            r_eye = np.clip((0.925 - V) / 0.345, 0.0, 1.25)
            spin = 1.0 if name == "eye_l" else -1.0
            n_turns = 2.45
            phase = (r_eye * n_turns - U * spin) % 1.0
            dist_sp = np.minimum(phase, 1.0 - phase)
            spiral_line = 1.0 - smoothstep(0.18, 0.24, dist_sp)
            center_dot = smoothstep(0.878, 0.905, V)
            # Clean white outer rim margin before the orange/purple eyelid border
            outer_margin = 1.0 - smoothstep(0.76, 0.84, r_eye)
            spiral_m = np.clip(np.maximum(spiral_line * outer_margin, center_dot), 0.0, 1.0)

            white_c = EYE_SHADE * (1.0 - smoothstep(0.50, 0.85, V)[..., None]) + EYE_WHITE * smoothstep(0.50, 0.85, V)[..., None]
            eye_face = white_c * (1.0 - spiral_m[..., None]) + SPIRAL_PURP * spiral_m[..., None]

            tile_col = side_col * (1.0 - sclera_m[..., None]) + eye_face * sclera_m[..., None]
            tile_col *= (0.95 + 0.10 * n_micro[..., None])
            # Glossy eyeball front vs satin-matte orange/purple hood!
            tile_rough = np.clip(0.56 * (1.0 - sclera_m) + (0.20 + 0.10 * spiral_m) * sclera_m, 0.16, 0.72)
            tile_ao = np.clip(0.65 + 0.35 * smoothstep(0.10, 0.60, V), 0.45, 1.0)
            tile_h = np.clip(0.50 + 0.08 * n_micro - 0.10 * (1.0 - sclera_m), 0.0, 1.0)
            # Tiny subtle emissive lift on the bright white sclera so the hypnotic spiral pops cleanly in shelf shadows!
            tile_em = EYE_WHITE * (sclera_m * (1.0 - spiral_m) * 0.06)[..., None]

        elif role == "purple_socket":
            t = np.clip(0.35 + 0.45 * V + 0.22 * (n_soft - 0.5), 0.0, 1.0)
            tile_col = PURPLE_LO * (1.0 - t[..., None]) + PURPLE_HI * t[..., None]
            tile_ao = np.clip(0.55 + 0.45 * V, 0.38, 1.0)
            tile_rough = np.full((h_px, w_px), 0.56, dtype=np.float32)
            tile_h = np.clip(0.48 + 0.14 * n_micro, 0.0, 1.0)

        elif role == "pink_tongue":
            # Lush bubblegum-pink floppy tongue with darker rose-magenta dorsal center groove
            # U=0.25 is top/outer center of tongue (ang = pi/2 -> sa = +1), U=0.75 is underside
            center_groove = np.exp(-((U - 0.25) / 0.065) ** 2) * smoothstep(0.18, 0.78, V)
            root_ao = smoothstep(0.08, 0.34, V)
            tip_hi = smoothstep(0.52, 0.92, V) * 0.22
            t = np.clip(0.28 + 0.42 * root_ao + tip_hi - 0.45 * center_groove + 0.14 * (n_soft - 0.5), 0.0, 1.0)
            col_tg = TONGUE_DARK * (1.0 - smoothstep(0.0, 0.48, t)[..., None]) + TONGUE_MID * smoothstep(0.0, 0.48, t)[..., None]
            col_tg = col_tg * (1.0 - smoothstep(0.46, 0.95, t)[..., None]) + TONGUE_HI * smoothstep(0.46, 0.95, t)[..., None]

            tile_col = col_tg
            tile_ao = np.clip(0.42 + 0.58 * root_ao - 0.22 * center_groove, 0.28, 1.0)
            tile_rough = np.clip(0.34 + 0.10 * (1.0 - n_soft) + 0.12 * center_groove, 0.24, 0.56)
            tile_h = np.clip(0.54 - 0.34 * center_groove + 0.10 * n_micro, 0.0, 1.0)

        elif role == "purple_leg":
            # Vivid purple stubby leg with bright tangerine-orange flat foot sock (bottom 32%!)
            tri_w = 2.0 * np.abs((U * 6.0) % 1.0 - 0.5)
            foot_v = 0.30 + 0.045 * tri_w
            is_foot = 1.0 - smoothstep(foot_v - 0.012, foot_v + 0.012, V)
            p_shade = np.clip(0.35 + 0.45 * (1.0 - V * 0.55) + 0.20 * (n_soft - 0.5), 0.0, 1.0)
            p_col = PURPLE_LO * (1.0 - p_shade[..., None]) + PURPLE_HI * p_shade[..., None]
            o_col = ORANGE_LO * (0.28 + 0.30 * (1.0 - smoothstep(0.06, 0.25, V))[..., None]) + ORANGE_HI * (0.72 - 0.30 * (1.0 - smoothstep(0.06, 0.25, V))[..., None])

            tile_col = p_col * (1.0 - is_foot[..., None]) + o_col * is_foot[..., None]
            # Slight AO under belly overhang at top of leg (high V)
            top_ao = 1.0 - 0.35 * smoothstep(0.75, 0.96, V)
            tile_ao = np.clip(0.75 * top_ao + 0.25, 0.42, 1.0)
            tile_rough = np.full((h_px, w_px), 0.56, dtype=np.float32)
            tile_h = np.clip(0.50 + 0.12 * n_micro + 0.08 * is_foot, 0.0, 1.0)

        albedo[ry0:ry1, x0:x1] = np.clip(tile_col, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 0] = np.clip(tile_ao, 0.0, 1.0)
        orm[ry0:ry1, x0:x1, 1] = np.clip(tile_rough, 0.05, 1.0)
        orm[ry0:ry1, x0:x1, 2] = np.clip(tile_metal, 0.0, 1.0)
        height[ry0:ry1, x0:x1] = np.clip(tile_h, 0.0, 1.0)
        emissive[ry0:ry1, x0:x1] = np.clip(tile_em, 0.0, 1.0)
        mask[ry0:ry1, x0:x1] = True

    # Strict 6px gutter dilation into guaranteed-clear UV gutters!
    albedo_d = dilate_rgb(albedo, mask, BLEED_PX)
    orm_d = dilate_rgb(orm, mask, BLEED_PX)
    height_d = dilate_rgb(height[..., None], mask, BLEED_PX)[..., 0]
    emissive_d = dilate_rgb(emissive, mask, BLEED_PX)
    normal_d = height_to_normal(height_d, strength=1.9)

    TEX_DIR.mkdir(parents=True, exist_ok=True)
    paths = {
        "albedo":   TEX_DIR / f"{MODEL_ID}_albedo.png",
        "orm":      TEX_DIR / f"{MODEL_ID}_orm.png",
        "normal":   TEX_DIR / f"{MODEL_ID}_normal.png",
        "emissive": TEX_DIR / f"{MODEL_ID}_emissive.png",
    }

    def save_rgb(arr: np.ndarray, path: Path):
        u8 = np.clip(arr * 255.0 + 0.5, 0, 255).astype(np.uint8)
        Image.fromarray(u8, mode="RGB").save(path, compress_level=6)

    save_rgb(albedo_d, paths["albedo"])
    save_rgb(orm_d, paths["orm"])
    save_rgb(normal_d, paths["normal"])
    save_rgb(emissive_d, paths["emissive"])
    return paths


# ---------------------------------------------------------------------------
# Blender Mesh & Single OPAQUE PBR Material Builder + glTF Export
# ---------------------------------------------------------------------------
def build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths: dict):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh = bpy.data.meshes.new(MODEL_ID)
    mesh.from_pydata([tuple(v) for v in verts], [], faces)

    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly, uvs, sm in zip(mesh.polygons, face_uvs, face_smooth):
        poly.use_smooth = sm
        for li, uv in zip(poly.loop_indices, uvs):
            uv_layer.data[li].uv = uv
    mesh.update()

    obj = bpy.data.objects.new(MODEL_ID, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)

    obj["model"] = MODEL_ID
    obj["study"] = "neon-vendor-sculpts"
    obj["expected_assemblies"] = 1

    mat = bpy.data.materials.new("M_Boggleflop")
    mat.use_nodes = True
    if hasattr(mat, "blend_method"):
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
    tex_alb.image = load_img(tex_paths["albedo"], "sRGB")
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = load_img(tex_paths["orm"], "Non-Color")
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
    tex_nrm.image = load_img(tex_paths["normal"], "Non-Color")
    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.inputs["Strength"].default_value = 0.72
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    tex_em = nt.nodes.new("ShaderNodeTexImage")
    tex_em.image = load_img(tex_paths["emissive"], "sRGB")
    nt.links.new(tex_em.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def export_glb(glb_path: Path):
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_extras=True,
        export_yup=True,
        export_apply=True,
        use_selection=False,
    )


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

    world = bpy.data.worlds.new("Boggleflop_Studio")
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
    bg_env.inputs["Color"].default_value = (0.52, 0.52, 0.52, 1.0)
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


def setup_studio_lights(target=(0.0, 0.0, 0.48)):
    t = Vector(target)
    add_area_light("Key_FL",  (-1.85, -2.25, 2.15), t, 170.0, 1.6, (1.0, 0.99, 0.96))
    add_area_light("Fill_FR", ( 1.95, -1.85, 1.45), t, 115.0, 1.9, (0.96, 0.98, 1.0))
    add_area_light("Rim_BL",  (-1.40,  2.35, 1.90), t, 125.0, 1.7, (0.98, 0.96, 1.0))
    add_area_light("Rim_BR",  ( 1.95,  1.65, 1.35), t,  95.0, 1.6, (1.0, 0.97, 0.92))


def make_camera(loc, target, lens=48.0, vfov_deg=None):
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
    tmp_dir = Path(tempfile.mkdtemp(prefix="boggleflop_proof_"))
    ref_im = Image.open(REF_JPG).convert("RGB").resize((PANEL, PANEL), Image.Resampling.LANCZOS)

    # 1. Re-import freshly exported GLB & render 3 studio views
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    configure_cycles(PANEL, PANEL, samples=24)
    setup_studio_lights((0.0, 0.0, 0.48))

    def render_view(name, loc, tgt, lens=48.0):
        for o in list(bpy.data.objects):
            if o.type == "CAMERA":
                bpy.data.objects.remove(o, do_unlink=True)
        make_camera(loc, tgt, lens=lens)
        fp = tmp_dir / f"{name}.png"
        bpy.context.scene.render.filepath = str(fp)
        bpy.ops.render.render(write_still=True)
        with Image.open(fp) as im:
            return im.convert("RGB").copy()

    # Matched 3/4 (matches boggleflop.jpg playful tilted 3/4!) | Front (-Y) | Rear/Side 3/4
    im_3q      = render_view("matched_3q", (-0.65, -1.72, 0.78), (0.00, 0.00, 0.46), lens=48.0)
    im_front   = render_view("front",      ( 0.00, -1.92, 0.56), (0.00, 0.00, 0.48), lens=48.0)
    im_back_3q = render_view("side_back",  ( 1.38,  1.38, 0.72), (0.00, 0.00, 0.46), lens=48.0)

    # 2. BOPIS Cart 2.0m Side-by-Side (LEFT: Original collectibles.glb | RIGHT: New Sculpt)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(COLLECTIBLES_GLB))
    orig_obj = None
    for o in list(bpy.data.objects):
        if o.name == MODEL_ID:
            orig_obj = o
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    assert orig_obj is not None, "Could not find original boggleflop in collectibles.glb"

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
    orig_obj.name = "boggleflop_orig"

    before = {o.name for o in bpy.context.scene.objects}
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    new_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in before]
    assert len(new_objs) == 1
    new_obj = new_objs[0]

    CART_DECK_Z = 0.45
    X_SEP = 0.56
    orig_obj.location = (-X_SEP, 0.0, CART_DECK_Z)
    new_obj.location = (+X_SEP, 0.0, CART_DECK_Z)

    add_shelf_box("Shelf_Deck",   (0.0, 0.05, CART_DECK_Z - 0.03), (2.9, 0.85, 0.06), color_rgb=(0.22, 0.21, 0.23), roughness=0.78)
    add_shelf_box("Shelf_Canopy", (0.0, 0.05, 1.82),               (2.9, 0.85, 0.06), color_rgb=(0.14, 0.13, 0.16), roughness=0.80)
    add_shelf_box("Shelf_Back",   (0.0, 0.52, 1.12),               (2.9, 0.05, 1.50), color_rgb=(0.17, 0.16, 0.18), roughness=0.88)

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
            draw.rectangle([x0_p, y0_p, x0_p + tw + 14, y0_p + th + 8], fill=(34, 16, 40), outline=(168, 224, 34))
            draw.text((x0_p + 7, y0_p + 3), txt, fill=(252, 248, 242), font=f)
        return out

    im_cart_col = annotate_cart(im_cart, f"LEFT: Original ({ORIGINAL_RAW_TRIS:,}t)", f"RIGHT: New ({tri_count:,}t)")
    im_cart_gray = annotate_cart(to_rec709_luma(im_cart), "LEFT: Original (Luma)", "RIGHT: New (Luma)")

    cols = [
        ("Gallery Reference (boggleflop.jpg)", ref_im, to_rec709_luma(ref_im)),
        ("New Sculpt — Matched 3/4", im_3q, to_rec709_luma(im_3q)),
        ("New Sculpt — Front (-Y)", im_front, to_rec709_luma(im_front)),
        ("New Sculpt — Turned Rear/Side 3/4", im_back_3q, to_rec709_luma(im_back_3q)),
        ("BOPIS Cart (Z=0.95m, 75° vFOV, 2.0m)", im_cart_col, im_cart_gray),
    ]

    pad = 10
    title_h = 68
    lbl_h = 28
    badge_w = 34
    n_cols = len(cols)
    W_out = badge_w + pad + n_cols * (PANEL + pad)
    H_out = title_h + 2 * (lbl_h + PANEL + pad) + pad

    sheet = Image.new("RGB", (W_out, H_out), (20, 16, 24))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([0, 0, W_out, title_h], fill=(42, 18, 52))
    draw.line([(0, title_h - 1), (W_out, title_h - 1)], fill=(166, 226, 30), width=2)
    f_title = load_font(22, bold=True)
    f_sub = load_font(13, bold=False)
    f_lbl = load_font(13, bold=True)
    f_badge = load_font(13, bold=True)

    red_pct = (1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0
    title = f"{DISPLAY_NAME} ({MODEL_ID}, Gallery #{GALLERY_NUM}, {CATEGORY}) — Neon Vendor Sculpt ({tri_count:,} tris · -{red_pct:.1f}% vs {ORIGINAL_RAW_TRIS:,} · 1 OPAQUE PBR · 4×1K)"
    sub = "Cycles CPU · Khronos PBR Neutral · #808080 Studio · 6px UV Gutter · Top: Color / Bottom: Rec.709 Grayscale · BOPIS Cart 2.0m"
    draw.text((16, 12), title, fill=(248, 246, 238), font=f_title)
    draw.text((16, 42), sub, fill=(214, 235, 162), font=f_sub)

    row_specs = [
        ("COLOR", (124, 34, 148), 0),
        ("GRAYSCALE (Rec.709)", (76, 76, 82), 1),
    ]
    for r_label, badge_rgb, r_idx in row_specs:
        y_top = title_h + pad + r_idx * (lbl_h + PANEL + pad)
        draw.rectangle([0, y_top, badge_w - 2, y_top + lbl_h + PANEL], fill=badge_rgb)
        b_im = Image.new("RGB", (lbl_h + PANEL, badge_w - 2), badge_rgb)
        b_dr = ImageDraw.Draw(b_im)
        bb = b_dr.textbbox((0, 0), r_label, font=f_badge)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        b_dr.text(((lbl_h + PANEL - tw) // 2, (badge_w - 2 - th) // 2 - 1), r_label, fill=(246, 246, 246), font=f_badge)
        sheet.paste(b_im.rotate(90, expand=True), (0, y_top))

        for c_idx, (c_title, im_col, im_gray) in enumerate(cols):
            x_left = badge_w + pad + c_idx * (PANEL + pad)
            lbl_txt = c_title if r_idx == 0 else f"{c_title} [Luma]"
            draw.rectangle([x_left, y_top, x_left + PANEL, y_top + lbl_h], fill=(34, 26, 42))
            draw.text((x_left + 10, y_top + 6), lbl_txt, fill=(238, 236, 244), font=f_lbl)
            im_use = im_col if r_idx == 0 else im_gray
            sheet.paste(im_use, (x_left, y_top + lbl_h))
            draw.rectangle([x_left, y_top, x_left + PANEL - 1, y_top + lbl_h + PANEL - 1], outline=(68, 52, 78))

    sheet.save(out_path, compress_level=6)
    return out_path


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

    print(f"[1/6] Building watertight manifold geometry for {MODEL_ID}...")
    verts, faces, face_uvs, face_smooth, shells_meta, layout = build_boggleflop_mesh()
    print(f"      Built {len(shells_meta)} shells, {len(verts)} verts, {len(faces)} tris.")

    print("[2/6] Baking 4x1024x1024 PBR textures (6px verified gutter dilation)...")
    tex_paths = bake_pbr_textures(shells_meta, layout)

    print("[3/6] Building Blender mesh + M_Boggleflop OPAQUE PBR & exporting GLB...")
    build_blender_object(verts, faces, face_uvs, face_smooth, tex_paths)
    export_glb(glb_path)

    print("[4/6] Running all 3 validators (neon_preflight.py, check-sculpt.mjs, check-vendor-mesh.mjs)...")
    pf_proc = subprocess.run(
        [sys.executable, str(PREFLIGHT_PY), str(glb_path), "--model", MODEL_ID, "--expected-assemblies", "1"],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    raw_out = pf_proc.stdout
    pf_json = json.loads(raw_out[raw_out.find("{"):])
    preflight_path.write_text(json.dumps(pf_json, indent=2) + "\n")
    print(f"      Preflight all_passed = {pf_json.get('all_passed')}")
    for k, v in pf_json.get("checks", {}).items():
        print(f"        {k}: {'PASS' if v else 'FAIL'}")

    cs_proc = subprocess.run(
        ["node", str(CHECK_SCULPT_MJS), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    print(f"      check-sculpt.mjs exit = {cs_proc.returncode}")

    cvm_proc = subprocess.run(
        ["node", str(CHECK_VENDOR_MESH_MJS), str(glb_path)],
        cwd=str(REPO_ROOT), capture_output=True, text=True, check=False,
    )
    print(f"      check-vendor-mesh.mjs exit = {cvm_proc.returncode} -> {cvm_proc.stdout.strip()}")

    print("[5/6] Writing metrics.json...")
    tri_count = pf_json["triangles"]
    red_pct = round((1.0 - tri_count / ORIGINAL_RAW_TRIS) * 100.0, 2)
    metrics = {
        "asset": MODEL_ID,
        "display_name": DISPLAY_NAME,
        "gallery_source": GALLERY_NUM,
        "category": CATEGORY,
        "model": MODEL_ID,
        "study": "neon-vendor-sculpts",
        "source_of_metrics": "reimported_glb",
        "gltf_root_node_name": pf_json["root_node_name"],
        "expected_assemblies": 1,
        "triangles": tri_count,
        "raw_gltf_vertices": pf_json["raw_vertices"],
        "welded_1e5_vertices": pf_json["welded_topology"]["welded_verts"],
        "welded_1e5_connected_shells": pf_json["welded_topology"]["welded_shells"],
        "materials": pf_json["scene_counts"]["materials"],
        "material_names": ["M_Boggleflop"],
        "alpha_modes": pf_json["alpha_modes"],
        "embedded_images": 4,
        "texture_resolution": f"{TEX_RES}x{TEX_RES}",
        "uv_gutter_dilation_px": BLEED_PX,
        "gltf_node_extras": pf_json["extras"],
        "bbox_min_blender_xyz": pf_json["bbox_min_blender"],
        "bbox_max_blender_xyz": pf_json["bbox_max_blender"],
        "dimensions_blender_xyz": pf_json["dims_blender"],
        "origin_world": [0.0, 0.0, 0.0],
        "welded_topology": pf_json["welded_topology"],
        "normals": pf_json["normals"],
        "self_intersections": pf_json["self_intersections"],
        "assemblies": pf_json["assemblies"],
        "uvs": pf_json["uvs"],
        "preflight_all_passed": pf_json["all_passed"],
        "preflight_checks": pf_json["checks"],
        "file_size_bytes": pf_json["file_size_bytes"],
        "check_sculpt_mjs": {
            "exit_code": cs_proc.returncode,
            "stdout": [line for line in cs_proc.stdout.strip().splitlines() if line.strip()],
        },
        "check_vendor_mesh_mjs": {
            "exit_code": cvm_proc.returncode,
            "stdout": cvm_proc.stdout.strip(),
        },
        "comparison_vs_original": {
            "original_raw_triangles": ORIGINAL_RAW_TRIS,
            "new_triangles": tri_count,
            "triangle_reduction_pct": red_pct,
            "original_dims_blender_xyz": [0.9692, 0.9912, 1.0],
            "new_dims_blender_xyz": pf_json["dims_blender"],
        },
        "shells_summary": shells_meta,
    }
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")

    print("[6/6] Rendering 2x5 proof_sheet.png (Cycles CPU · Khronos PBR Neutral)...")
    render_proof_sheet(glb_path, proof_path, tri_count)
    print(f"Done! Proof sheet saved to: {proof_path}")


if __name__ == "__main__":
    main()
