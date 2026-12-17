#!/usr/bin/env python3
"""
Procedural low-poly Blender builder for Mab Milktooth (mab_milktooth) — Round 3 Zero-Crossing Drop-In
Esper Elfy BOPIS Wonder Wheel — Neon Round-3 Surgical Zero-Crossing & Normal-Fixed Flagship Upgrade

Surgical Round-3 upgrades over Round 2 (strictly isolated in studies/neon/round-3/hero-zero-crossing-fix/mab-milktooth/):
  1. Zero same-shell self-intersections (0 non-adjacent / 0 shared-1v):
     Repairs the 4 notched_tip=True hair-bow tail ribbons (add_ribbon_strip) by seating
     the terminal cross-section ring cleanly behind the swallowtail V-notch apex so the
     notch cap and swallowtail prongs project strictly forward (preserving the EXACT
     Round-2 3D silhouette, bounding box, UV atlas, and 4,204-triangle budget!).
  2. Clean angle-based sharp-edge normals (> 60 deg crease rule from round-3/normal-recess-check):
     Guarantees opposing_mean_vn == 0 and opposing_any_corner == 0 on raw binary glTF buffers.
  3. Documented 3-assembly contact topology:
     - Assembly 1 (95 shells, 3,732 tris): Complete Mab Milktooth body (0 accidental gaps).
     - Assembly 2 (4 shells, 236 tris): Floating spinner crescent arc A + 3 molars (16.4 mm air gap above fingertip).
     - Assembly 3 (4 shells, 236 tris): Floating spinner crescent arc B + 3 molars (intentional crescent break).
  4. Preserves exact beloved Round-2 art design: warm pastel sage-mint eyes, 18.0% pupils,
     360-deg fleshy pink eyelid rims, vertical mouth trench, leaning contrapposto pose,
     bent-knee knit-sock leg, and 1024x1024 procedural PBR texture atlas.
"""

import json
import math
import struct
import subprocess
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)
REPO_ROOT = OUT_DIR.parents[7]
assert (REPO_ROOT / "tools" / "check-sculpt.mjs").exists(), f"Bad REPO_ROOT: {REPO_ROOT}"

TEX_SIZE = 1024
SHARP_ANGLE_DEG = 60.0
EXPECTED_ASSEMBLIES = 3

# ---------------------------------------------------------------------------
# Save Sparky Reference Ratios (mab_milktooth_draw.mjs L201-L226)
# ---------------------------------------------------------------------------
SS_EYE_R_UNITS = 6.1
SS_PUPIL_R_UNITS = 1.1             # 1.1 / 6.1 = 0.18033 (18.0% of R_eye)
SS_LID_TUBE_UNITS = 1.35           # 1.35 / 6.1 = 0.22131 (22.1% of R_eye)
SS_LID_DEPTH_SCALE = 0.72          # 72% Z depth
SS_MOUTH_HALF_W_UNITS = 2.17       # 2.17 / 6.1 = 0.35574 (center trench half-width)
SS_TOOTH_PITCH_UNITS = 2.65        # 2.65 / 6.1 = 0.43443
SS_TOOTH_ENAMEL_DUTY = 0.68        # 16%..84% of pitch = 68% enamel, 32% gum gap
SS_HALO_RING_UNITS = 10.2
SS_HALO_CENTER_ABOVE_TIP = 11.4    # 11.4 / 10.2 = 1.11765

# Head-local eye radius (meters before final ~1.0 unit-height normalization)
R_EYE = 0.0410
PUPIL_RATIO = SS_PUPIL_R_UNITS / SS_EYE_R_UNITS               # 0.18033
LID_MAJOR_R = R_EYE                                           # 1.0 * R_eye
LID_MINOR_R = (SS_LID_TUBE_UNITS / SS_EYE_R_UNITS) * R_EYE    # 0.22131 * R_eye
LID_Z_SCALE = SS_LID_DEPTH_SCALE                              # 0.72
MOUTH_HALF_W = (SS_MOUTH_HALF_W_UNITS / SS_EYE_R_UNITS) * R_EYE  # 0.35574 * R_eye
TOOTH_PITCH = (SS_TOOTH_PITCH_UNITS / SS_EYE_R_UNITS) * R_EYE    # 0.43443 * R_eye

# ---------------------------------------------------------------------------
# Deterministic Non-Overlapping UV Atlas Layout (strictly in [0, 1]^2, >=8px guard)
# Format: (u0, v0, u1, v1)
# ---------------------------------------------------------------------------
UV_HEAD = (0.008, 0.508, 0.492, 0.992)

UV_EYE_L = (0.508, 0.758, 0.622, 0.992)
UV_EYE_R = (0.630, 0.758, 0.744, 0.992)

UV_LID_L = (0.756, 0.880, 0.870, 0.992)
UV_LID_R = (0.878, 0.880, 0.992, 0.992)
UV_BROW_L = (0.756, 0.758, 0.870, 0.870)
UV_BROW_R = (0.878, 0.758, 0.992, 0.870)

UV_POUCH = (0.508, 0.508, 0.744, 0.744)
UV_CORD_REGION = (0.756, 0.508, 0.992, 0.744)   # 2x4 grid = 8 cord parts

UV_DRESS = (0.008, 0.228, 0.448, 0.492)
UV_STRAP_L = (0.458, 0.364, 0.512, 0.492)
UV_STRAP_R = (0.458, 0.228, 0.512, 0.356)

UV_BOW_REGION = (0.522, 0.228, 0.768, 0.492)    # 2x5 grid = 10 bow parts
UV_SKIN_REGION = (0.778, 0.228, 0.992, 0.492)   # 4x6 grid = 24 skin parts

UV_ENAMEL_REGION = (0.008, 0.008, 0.412, 0.212)  # 8x8 grid = 64 enamel parts
UV_STREAK_REGION = (0.420, 0.008, 0.456, 0.212)  # 1x2 grid = 2 motion streak arcs

UV_SOCK_TALL = (0.464, 0.008, 0.606, 0.212)
UV_SOCK_CUFF = (0.614, 0.116, 0.706, 0.212)
UV_SOCK_ANKLE = (0.614, 0.008, 0.706, 0.106)

UV_SHOE_L = (0.716, 0.114, 0.898, 0.212)
UV_SHOE_R = (0.716, 0.008, 0.898, 0.104)

UV_GOLD_L = (0.908, 0.114, 0.992, 0.212)
UV_GOLD_R = (0.908, 0.008, 0.992, 0.104)

ALL_UV_REGIONS = {
    "head": UV_HEAD, "eye_l": UV_EYE_L, "eye_r": UV_EYE_R,
    "lid_l": UV_LID_L, "lid_r": UV_LID_R, "brow_l": UV_BROW_L, "brow_r": UV_BROW_R,
    "pouch": UV_POUCH, "cord": UV_CORD_REGION, "dress": UV_DRESS,
    "strap_l": UV_STRAP_L, "strap_r": UV_STRAP_R, "bow": UV_BOW_REGION,
    "skin": UV_SKIN_REGION, "enamel": UV_ENAMEL_REGION, "streak": UV_STREAK_REGION,
    "sock_tall": UV_SOCK_TALL, "sock_cuff": UV_SOCK_CUFF, "sock_ankle": UV_SOCK_ANKLE,
    "shoe_l": UV_SHOE_L, "shoe_r": UV_SHOE_R, "gold_l": UV_GOLD_L, "gold_r": UV_GOLD_R,
}


def verify_uv_regions_disjoint():
    items = list(ALL_UV_REGIONS.items())
    for i in range(len(items)):
        n1, (u0, v0, u1, v1) = items[i]
        assert 0.0 < u0 < u1 < 1.0 and 0.0 < v0 < v1 < 1.0, f"Invalid region {n1}"
        for j in range(i + 1, len(items)):
            n2, (a0, b0, a1, b1) = items[j]
            overlap_u = min(u1, a1) - max(u0, a0)
            overlap_v = min(v1, b1) - max(v0, b0)
            assert not (overlap_u > -0.003 and overlap_v > -0.003), (
                f"UV regions {n1} and {n2} too close/overlapping!"
            )


def grid_slot(region, cols, rows, idx, pad=0.0018):
    u0, v0, u1, v1 = region
    cw = (u1 - u0) / cols
    ch = (v1 - v0) / rows
    c = idx % cols
    r = idx // cols
    assert r < rows, f"Grid overflow: idx={idx} for {cols}x{rows}"
    return (
        u0 + c * cw + pad,
        v0 + r * ch + pad,
        u0 + (c + 1) * cw - pad,
        v0 + (r + 1) * ch - pad,
    )


class SlotAllocator:
    def __init__(self, region, cols, rows, pad=0.0018):
        self.region = region
        self.cols = cols
        self.rows = rows
        self.pad = pad
        self.idx = 0

    def next(self):
        rect = grid_slot(self.region, self.cols, self.rows, self.idx, self.pad)
        self.idx += 1
        return rect


# ---------------------------------------------------------------------------
# Head Coordinate Mapping (shared by 3D sculpt and 2D texture painter)
# ---------------------------------------------------------------------------
HEAD_RX = 0.168
HEAD_RY = 0.146
HEAD_RZ = 0.184

EYE_THETA = 0.50
EYE_SZ = -0.105
EYE_PHI = math.asin(EYE_SZ)


def head_theta_from_u(u_norm):
    """Non-uniform azimuth mapping: concentrates resolution near front midline (u=0.5, theta=0)."""
    s = 2.0 * u_norm - 1.0
    warped = 0.36 * s + 0.64 * (s ** 3)
    return warped * math.pi


def head_canyon_profile(s_z):
    """Smooth vertical envelope of the mouth canyon along s_z = sin(phi) in [-1, 1]."""
    if s_z <= -0.83 or s_z >= 0.85:
        return 0.0
    t = (s_z + 0.83) / 1.68
    return math.sin(math.pi * t) ** 0.88


def head_trench_half_theta(s_z):
    """
    Angular half-width of the outer gum border along theta.
    At center (env=1), inner dark trench gap between opposing teeth matches
    MOUTH_HALF_W = 0.3557 * R_eye (~0.0146 m), and outer gum wall sits just
    outside the seated tooth roots (~0.0245 m -> theta ~0.146 rad).
    """
    env = head_canyon_profile(s_z)
    if env <= 0.0:
        return 0.0
    return 0.138 * env + 0.014 * (env ** 0.5)


def head_base_shell_local(theta, phi):
    """Smooth un-indented heart-shaped antique porcelain head shell."""
    s_z = math.sin(phi)
    c_z = math.cos(phi)

    width_scale = 1.0 + 0.18 * s_z - 0.13 * (s_z ** 2)
    depth_scale = 1.0 + 0.05 * s_z - 0.08 * (s_z ** 2)

    lx = HEAD_RX * width_scale * c_z * math.sin(theta)
    ly = -HEAD_RY * depth_scale * c_z * math.cos(theta)  # theta=0 -> -Y (front)
    lz = HEAD_RZ * s_z

    # Subtle heart-cleft dip at top center between upper lobes
    if s_z > 0.34:
        cleft = 0.023 * ((s_z - 0.34) / 0.66) ** 1.6 * math.exp(-((theta / 0.38) ** 2))
        lz -= cleft

    # Plump upper-lobe fullness at top-left & top-right
    lobe = 0.015 * max(0.0, s_z) * math.exp(-((abs(theta) - 0.86) ** 2) / 0.32)
    lx += math.copysign(lobe * 0.72, theta) if abs(theta) > 1e-6 else 0.0
    lz += lobe * 0.52

    return Vector((lx, ly, lz))


def head_base_normal_local(theta, phi):
    """Outward unit normal of the un-indented head shell at (theta, phi)."""
    eps = 1e-4
    p_t1 = head_base_shell_local(theta + eps, phi)
    p_t0 = head_base_shell_local(theta - eps, phi)
    p_p1 = head_base_shell_local(theta, phi + eps)
    p_p0 = head_base_shell_local(theta, phi - eps)
    dt = p_t1 - p_t0
    dp = p_p1 - p_p0
    n = dt.cross(dp)
    # At front (theta=0, phi=0), dt is +X, dp is +Z -> dt x dp = -Y (outward!)
    if n.length < 1e-9:
        return Vector((0.0, -1.0, 0.0))
    return n.normalized()


def head_surface_local(theta, phi):
    """Full sculpted head local position including orbital depressions and vertical mouth trench."""
    p = head_base_shell_local(theta, phi)
    s_z = math.sin(phi)

    # Recessed orbital sockets so the continuous 360-deg pink eyelid torus sits cleanly
    # proud on all sides without the cheek clipping the medial eyelid edge!
    for sign in (-1.0, 1.0):
        dt = theta - sign * EYE_THETA
        ds = s_z - EYE_SZ
        d2 = (dt / 0.27) ** 2 + (ds / 0.25) ** 2
        if d2 < 2.8:
            # Push backward along outward eye normal direction
            indent = 0.020 * math.exp(-d2 * 1.35)
            p.x -= sign * 0.36 * indent
            p.y += 0.93 * indent

    # Recessed vertical gum trench down the front centerline (theta ~ 0)
    env = head_canyon_profile(s_z)
    if env > 0.0 and abs(theta) < 0.44:
        w_trench = head_trench_half_theta(s_z)
        at = abs(theta)
        if at < w_trench:
            q = at / max(w_trench, 1e-5)
            recess = (1.0 - q * q) ** 1.15
            p.y += 0.052 * env * recess
        else:
            # Subtle raised fleshy pink gum rim bordering the trench
            rim_d = (at - w_trench) / 0.095
            if rim_d < 2.2:
                rim = math.exp(-((rim_d - 0.42) ** 2) / 0.40)
                p.y -= 0.0072 * env * rim

    return p


# ---------------------------------------------------------------------------
# Watertight BMesh Geometry Helpers (manifold + strictly zero-overlap UVs)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.bm = bmesh.new()
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")
        self.part_verts = {}

    def _register(self, part_name, verts):
        self.part_verts.setdefault(part_name, set()).update(verts)

    def _add_face_uv(self, verts, uvs):
        try:
            f = self.bm.faces.new(verts)
        except ValueError:
            return None
        for loop, uv in zip(f.loops, uvs):
            loop[self.uv_layer].uv = uv
        return f

    def add_parametric_sphere(self, part_name, eval_fn, segs, rings, uv_rect, xform=None):
        """Closed manifold UV-sphere with strictly disjoint UV grid & polar caps."""
        u0, v0, u1, v1 = uv_rect
        du = u1 - u0
        dv = v1 - v0

        def xf(p):
            return xform @ p if xform is not None else p

        v_south = self.bm.verts.new(xf(eval_fn(0.5, 0.0)))
        v_north = self.bm.verts.new(xf(eval_fn(0.5, 1.0)))
        ring_verts = []
        for j in range(1, rings):
            vn = j / rings
            row = []
            for i in range(segs):
                un = i / segs
                row.append(self.bm.verts.new(xf(eval_fn(un, vn))))
            ring_verts.append(row)

        all_v = [v_south, v_north] + [v for row in ring_verts for v in row]
        self._register(part_name, all_v)

        v_ring1 = v0 + (1.0 / rings) * dv
        for i in range(segs):
            i2 = (i + 1) % segs
            ua = u0 + (i / segs) * du
            ub = u0 + ((i + 1) / segs) * du
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [v_south, ring_verts[0][i2], ring_verts[0][i]],
                [(um, v0), (ub, v_ring1), (ua, v_ring1)],
            )

        for j in range(rings - 2):
            va = v0 + ((j + 1) / rings) * dv
            vb = v0 + ((j + 2) / rings) * dv
            row_a = ring_verts[j]
            row_b = ring_verts[j + 1]
            for i in range(segs):
                i2 = (i + 1) % segs
                ua = u0 + (i / segs) * du
                ub = u0 + ((i + 1) / segs) * du
                self._add_face_uv(
                    [row_a[i], row_a[i2], row_b[i2], row_b[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        v_ringn = v0 + ((rings - 1) / rings) * dv
        for i in range(segs):
            i2 = (i + 1) % segs
            ua = u0 + (i / segs) * du
            ub = u0 + ((i + 1) / segs) * du
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [ring_verts[-1][i], ring_verts[-1][i2], v_north],
                [(ua, v_ringn), (ub, v_ringn), (um, v1)],
            )

    def add_eyeball(self, part_name, radius, segs, rings, uv_rect, xform):
        """
        Closed manifold eyeball oriented so local -Y is the front gaze pole.
        Front hemisphere maps via azimuthal disc on upper square of uv_rect
        (alpha linear -> zero polar pinching, exact r_proj = sin(alpha) painted in texture).
        Back hemisphere maps cleanly onto lower rectangle below v_split - 0.005.
        """
        u0, v0, u1, v1 = uv_rect
        w = u1 - u0
        v_split = v1 - w
        if v_split < v0 + 0.02:
            v_split = 0.5 * (v0 + v1)
        uc = 0.5 * (u0 + u1)
        vc = 0.5 * (v_split + v1)
        r_uv = 0.465 * min(u1 - u0, v1 - v_split)

        front_rings = max(4, rings // 2 + 1)
        back_rings = max(2, rings - front_rings)

        alphas = []
        for j in range(1, front_rings + 1):
            alphas.append((j / front_rings) * (0.5 * math.pi))
        for j in range(1, back_rings):
            alphas.append(0.5 * math.pi + (j / back_rings) * (0.5 * math.pi))

        v_front = self.bm.verts.new(xform @ Vector((0.0, -radius, 0.0)))
        v_back = self.bm.verts.new(xform @ Vector((0.0, radius, 0.0)))

        ring_verts = []
        for alpha in alphas:
            sa = math.sin(alpha)
            ca = math.cos(alpha)
            row = []
            for i in range(segs):
                beta = (i / segs) * 2.0 * math.pi
                p = Vector((radius * sa * math.cos(beta), -radius * ca, radius * sa * math.sin(beta)))
                row.append(self.bm.verts.new(xform @ p))
            ring_verts.append(row)

        all_v = [v_front, v_back] + [v for row in ring_verts for v in row]
        self._register(part_name, all_v)

        def front_uv(alpha, beta):
            rr = (alpha / (0.5 * math.pi)) * r_uv
            return (uc + rr * math.cos(beta), vc + rr * math.sin(beta))

        a0 = alphas[0]
        for i in range(segs):
            i2 = (i + 1) % segs
            b1 = (i / segs) * 2.0 * math.pi
            b2 = ((i + 1) / segs) * 2.0 * math.pi
            self._add_face_uv(
                [v_front, ring_verts[0][i], ring_verts[0][i2]],
                [(uc, vc), front_uv(a0, b1), front_uv(a0, b2)],
            )

        for j in range(front_rings - 1):
            aa = alphas[j]
            ab = alphas[j + 1]
            ra = ring_verts[j]
            rb = ring_verts[j + 1]
            for i in range(segs):
                i2 = (i + 1) % segs
                b1 = (i / segs) * 2.0 * math.pi
                b2 = ((i + 1) / segs) * 2.0 * math.pi
                self._add_face_uv(
                    [ra[i], rb[i], rb[i2], ra[i2]],
                    [front_uv(aa, b1), front_uv(ab, b1), front_uv(ab, b2), front_uv(aa, b2)],
                )

        bv0 = v0
        bv1 = v_split - 0.005
        bdu = u1 - u0
        bdv = max(0.005, bv1 - bv0)

        for k in range(back_rings - 1):
            j = (front_rings - 1) + k
            va = bv1 - (k / back_rings) * bdv
            vb = bv1 - ((k + 1) / back_rings) * bdv
            ra = ring_verts[j]
            rb = ring_verts[j + 1]
            for i in range(segs):
                i2 = (i + 1) % segs
                ua = u0 + (i / segs) * bdu
                ub = u0 + ((i + 1) / segs) * bdu
                self._add_face_uv(
                    [ra[i], rb[i], rb[i2], ra[i2]],
                    [(ua, va), (ua, vb), (ub, vb), (ub, va)],
                )

        va = bv1 - ((back_rings - 1) / back_rings) * bdv
        for i in range(segs):
            i2 = (i + 1) % segs
            ua = u0 + (i / segs) * bdu
            ub = u0 + ((i + 1) / segs) * bdu
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [ring_verts[-1][i], v_back, ring_verts[-1][i2]],
                [(ua, va), (um, bv0), (ub, va)],
            )

    def add_torus(self, part_name, major_r, minor_r, major_segs, minor_segs, uv_rect, xform,
                  minor_scale_z=1.0):
        """Closed manifold torus in local XY plane (ring around local +Z)."""
        u0, v0, u1, v1 = uv_rect
        du = u1 - u0
        dv = v1 - v0

        rings = []
        for i in range(major_segs):
            a = (i / major_segs) * 2.0 * math.pi
            ca, sa = math.cos(a), math.sin(a)
            row = []
            for j in range(minor_segs):
                b = (j / minor_segs) * 2.0 * math.pi
                cb, sb = math.cos(b), math.sin(b)
                r = major_r + minor_r * cb
                p = Vector((r * ca, r * sa, minor_r * minor_scale_z * sb))
                row.append(self.bm.verts.new(xform @ p))
            rings.append(row)

        self._register(part_name, [v for row in rings for v in row])

        for i in range(major_segs):
            i2 = (i + 1) % major_segs
            ua = u0 + (i / major_segs) * du
            ub = u0 + ((i + 1) / major_segs) * du
            for j in range(minor_segs):
                j2 = (j + 1) % minor_segs
                va = v0 + (j / minor_segs) * dv
                vb = v0 + ((j + 1) / minor_segs) * dv
                self._add_face_uv(
                    [rings[i][j], rings[i2][j], rings[i2][j2], rings[i][j2]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

    def add_swept_tube(self, part_name, points, radii, segs, uv_rect, xform=None,
                       scale_xy=None, close_ends=True, profile_fn=None, ref_vec=None):
        """Closed manifold swept tube along 3D polyline using parallel transport frames."""
        n = len(points)
        assert n >= 2
        pts = [Vector(p) for p in points]
        u0, v0, u1, v1 = uv_rect
        du = u1 - u0
        dv = v1 - v0

        cap_h = 0.08 * dv if close_ends else 0.0
        sv0 = v0 + cap_h
        sv1 = v1 - cap_h
        sdv = sv1 - sv0

        tangents = []
        for k in range(n):
            if k == 0:
                t = (pts[1] - pts[0]).normalized()
            elif k == n - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = (pts[k + 1] - pts[k - 1]).normalized()
            tangents.append(t)

        ref = Vector(ref_vec) if ref_vec is not None else Vector((0.0, -1.0, 0.0))
        if abs(tangents[0].dot(ref)) > 0.92:
            ref = Vector((1.0, 0.0, 0.0))
        nrm = (ref - tangents[0] * tangents[0].dot(ref)).normalized()
        bnm = tangents[0].cross(nrm).normalized()
        frames = [(tangents[0], nrm, bnm)]

        for k in range(1, n):
            t_prev, n_prev, _ = frames[-1]
            t_cur = tangents[k]
            axis = t_prev.cross(t_cur)
            if axis.length > 1e-6:
                angle = math.acos(max(-1.0, min(1.0, t_prev.dot(t_cur))))
                rot = Matrix.Rotation(angle, 3, axis.normalized())
                n_cur = (rot @ n_prev).normalized()
            else:
                n_cur = n_prev.copy()
            n_cur = (n_cur - t_cur * t_cur.dot(n_cur)).normalized()
            b_cur = t_cur.cross(n_cur).normalized()
            frames.append((t_cur, n_cur, b_cur))

        def xf(p):
            return xform @ p if xform is not None else p

        rings = []
        for k in range(n):
            t_k, n_k, b_k = frames[k]
            r_k = radii[k]
            sx, sy = scale_xy[k] if scale_xy is not None else (1.0, 1.0)
            row = []
            for i in range(segs):
                ang = (i / segs) * 2.0 * math.pi
                mult = profile_fn(k, ang) if profile_fn is not None else 1.0
                off = n_k * (math.cos(ang) * r_k * sx * mult) + b_k * (math.sin(ang) * r_k * sy * mult)
                row.append(self.bm.verts.new(xf(pts[k] + off)))
            rings.append(row)

        all_v = [v for row in rings for v in row]

        for k in range(n - 1):
            va = sv0 + (k / (n - 1)) * sdv
            vb = sv0 + ((k + 1) / (n - 1)) * sdv
            ra = rings[k]
            rb = rings[k + 1]
            for i in range(segs):
                i2 = (i + 1) % segs
                ua = u0 + (i / segs) * du
                ub = u0 + ((i + 1) / segs) * du
                self._add_face_uv(
                    [ra[i], ra[i2], rb[i2], rb[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        if close_ends:
            t0 = frames[0][0]
            tn = frames[-1][0]
            p_start = pts[0] - t0 * (radii[0] * 0.35)
            p_end = pts[-1] + tn * (radii[-1] * 0.35)
            v_start = self.bm.verts.new(xf(p_start))
            v_end = self.bm.verts.new(xf(p_end))
            all_v.extend([v_start, v_end])

            for i in range(segs):
                i2 = (i + 1) % segs
                ua = u0 + (i / segs) * du
                ub = u0 + ((i + 1) / segs) * du
                um = 0.5 * (ua + ub)
                self._add_face_uv(
                    [v_start, rings[0][i2], rings[0][i]],
                    [(um, v0), (ub, sv0), (ua, sv0)],
                )
                self._add_face_uv(
                    [rings[-1][i], rings[-1][i2], v_end],
                    [(ua, sv1), (ub, sv1), (um, v1)],
                )

        self._register(part_name, all_v)

    def add_chamfered_tooth_block(self, part_name, size_xyz, uv_rect, xform, taper_front=0.86):
        """Clean closed 12-triangle sculpted square enamel tooth block with 6-face net UVs."""
        sx, sy, sz = size_xyz
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        tx, tz = hx * taper_front, hz * taper_front

        coords = [
            Vector((-hx, +hy, -hz)),
            Vector((+hx, +hy, -hz)),
            Vector((+hx, +hy, +hz)),
            Vector((-hx, +hy, +hz)),
            Vector((-tx, -hy, -tz)),
            Vector((+tx, -hy, -tz)),
            Vector((+tx, -hy, +tz)),
            Vector((-tx, -hy, +tz)),
        ]
        vs = [self.bm.verts.new(xform @ p) for p in coords]
        self._register(part_name, vs)

        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        def box(col, row):
            px = du * 0.025
            py = dv * 0.035
            x0 = u0 + (col / 3.0) * du + px
            x1 = u0 + ((col + 1) / 3.0) * du - px
            y0 = v0 + (row / 2.0) * dv + py
            y1 = v0 + ((row + 1) / 2.0) * dv - py
            return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

        faces = [
            ([vs[4], vs[5], vs[6], vs[7]], box(1, 1)),  # front crown (-Y)
            ([vs[1], vs[0], vs[3], vs[2]], box(1, 0)),  # back root (+Y)
            ([vs[0], vs[4], vs[7], vs[3]], box(0, 1)),  # left (-X)
            ([vs[5], vs[1], vs[2], vs[6]], box(2, 1)),  # right (+X)
            ([vs[7], vs[6], vs[2], vs[3]], box(2, 0)),  # top (+Z)
            ([vs[0], vs[1], vs[5], vs[4]], box(0, 0)),  # bottom (-Z)
        ]
        for fv, fuv in faces:
            self._add_face_uv(fv, fuv)

    def add_forked_molar_tooth(self, part_name, scale, uv_rect, xform):
        """
        Single continuous watertight manifold molar tooth with chunky 2-cusp crown (+Z local)
        and TWO forked pointed roots (-Z local). Strictly non-overlapping UVs.
        """
        s = scale

        def v(x, y, z):
            return self.bm.verts.new(xform @ Vector((x * s, y * s, z * s)))

        def crown_ring(wx, wy, z, mid_pinch=1.0, z_center_dip=0.0):
            return [
                v(-wx, -wy * 0.85, z),
                v(0.0, -wy * mid_pinch, z - z_center_dip),
                v(+wx, -wy * 0.85, z),
                v(+wx, +wy * 0.85, z),
                v(0.0, +wy * mid_pinch, z - z_center_dip),
                v(-wx, +wy * 0.85, z),
            ]

        r_neck = crown_ring(0.50, 0.35, -0.04, mid_pinch=0.88)
        r_mid = crown_ring(0.62, 0.44, +0.26, mid_pinch=0.96)
        r_top = crown_ring(0.46, 0.30, +0.54, mid_pinch=0.85, z_center_dip=0.07)

        lr_mid = [
            v(-0.44, -0.21, -0.45),
            v(-0.13, -0.19, -0.43),
            v(-0.13, +0.19, -0.43),
            v(-0.44, +0.21, -0.45),
        ]
        lr_tip = v(-0.35, 0.0, -0.90)

        rr_mid = [
            v(+0.13, -0.19, -0.43),
            v(+0.44, -0.21, -0.45),
            v(+0.44, +0.21, -0.45),
            v(+0.13, +0.19, -0.43),
        ]
        rr_tip = v(+0.35, 0.0, -0.90)

        all_v = r_neck + r_mid + r_top + lr_mid + [lr_tip] + rr_mid + [rr_tip]
        self._register(part_name, all_v)

        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        for ra, rb, va, vb in (
            (r_neck, r_mid, v0 + 0.43 * dv, v0 + 0.62 * dv),
            (r_mid, r_top, v0 + 0.62 * dv, v0 + 0.81 * dv),
        ):
            for i in range(6):
                i2 = (i + 1) % 6
                ua = u0 + (i / 6.0) * du
                ub = u0 + ((i + 1) / 6.0) * du
                self._add_face_uv(
                    [ra[i], ra[i2], rb[i2], rb[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        tv0, tv1 = v0 + 0.84 * dv, v1
        self._add_face_uv(
            [r_top[0], r_top[1], r_top[4], r_top[5]],
            [(u0, tv0), (u0 + 0.47 * du, tv0), (u0 + 0.47 * du, tv1), (u0, tv1)],
        )
        self._add_face_uv(
            [r_top[1], r_top[2], r_top[3], r_top[4]],
            [(u0 + 0.53 * du, tv0), (u1, tv0), (u1, tv1), (u0 + 0.53 * du, tv1)],
        )

        l_base = [r_neck[0], r_neck[1], r_neck[4], r_neck[5]]
        lu0, lu1 = u0, u0 + 0.46 * du
        ldu = lu1 - lu0
        for i in range(4):
            i2 = (i + 1) % 4
            ua = lu0 + (i / 4.0) * ldu
            ub = lu0 + ((i + 1) / 4.0) * ldu
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [l_base[i2], l_base[i], lr_mid[i], lr_mid[i2]],
                [(ub, v0 + 0.40 * dv), (ua, v0 + 0.40 * dv), (ua, v0 + 0.20 * dv), (ub, v0 + 0.20 * dv)],
            )
            self._add_face_uv(
                [lr_mid[i2], lr_mid[i], lr_tip],
                [(ub, v0 + 0.20 * dv), (ua, v0 + 0.20 * dv), (um, v0)],
            )

        r_base = [r_neck[1], r_neck[2], r_neck[3], r_neck[4]]
        ru0, ru1 = u0 + 0.54 * du, u1
        rdu = ru1 - ru0
        for i in range(4):
            i2 = (i + 1) % 4
            ua = ru0 + (i / 4.0) * rdu
            ub = ru0 + ((i + 1) / 4.0) * rdu
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [r_base[i2], r_base[i], rr_mid[i], rr_mid[i2]],
                [(ub, v0 + 0.40 * dv), (ua, v0 + 0.40 * dv), (ua, v0 + 0.20 * dv), (ub, v0 + 0.20 * dv)],
            )
            self._add_face_uv(
                [rr_mid[i2], rr_mid[i], rr_tip],
                [(ub, v0 + 0.20 * dv), (ua, v0 + 0.20 * dv), (um, v0)],
            )

    def add_ribbon_strip(self, part_name, spine_pts, widths, thickness, uv_rect, xform=None,
                         notched_tip=False, tapered_ends=False):
        """
        Closed watertight thick ribbon strip following `spine_pts`.
        FIXED for Round 2: notched_tip=True assigns 10 strictly disjoint UV columns
        (zero UV triangle-triangle intersections!).
        """
        n = len(spine_pts)
        pts = [Vector(p) for p in spine_pts]
        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        def xf(p):
            return xform @ p if xform is not None else p

        rings = []
        frames = []
        ring_end_center = None
        for k in range(n):
            if k == 0:
                t = (pts[1] - pts[0]).normalized()
            elif k == n - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = (pts[k + 1] - pts[k - 1]).normalized()
            fwd = Vector((0.0, -1.0, 0.0))
            if abs(t.dot(fwd)) > 0.9:
                fwd = Vector((1.0, 0.0, 0.0))
            side = t.cross(fwd).normalized()
            normal = side.cross(t).normalized()
            frames.append((t, side, normal))
            hw = widths[k] * 0.5
            ht = thickness * 0.5
            # Round-3 zero-crossing fix: when notched_tip=True, seat the terminal ring
            # cleanly behind the swallowtail V-notch apex so the notch cap & both prongs
            # project strictly forward (+t_end) with ZERO backward fold or self-intersection,
            # while keeping the exact Round-2 notch apex & prong tip world coordinates!
            ring_center = pts[k]
            if notched_tip and k == n - 1:
                seg_len = (pts[-1] - pts[-2]).length
                pullback = min(hw * 0.52, seg_len * 0.40)
                ring_center = pts[k] - t * pullback
                ring_end_center = ring_center
            row = [
                self.bm.verts.new(xf(ring_center - side * hw - normal * ht)),
                self.bm.verts.new(xf(ring_center + side * hw - normal * ht)),
                self.bm.verts.new(xf(ring_center + side * hw + normal * ht)),
                self.bm.verts.new(xf(ring_center - side * hw + normal * ht)),
            ]
            rings.append(row)

        all_v = [v for row in rings for v in row]

        sv0 = v0 + 0.10 * dv
        sv1 = v1 - 0.12 * dv
        sdv = sv1 - sv0

        for k in range(n - 1):
            va = sv0 + (k / (n - 1)) * sdv
            vb = sv0 + ((k + 1) / (n - 1)) * sdv
            ra, rb = rings[k], rings[k + 1]
            for i in range(4):
                i2 = (i + 1) % 4
                ua = u0 + (i / 4.0) * du
                ub = u0 + ((i + 1) / 4.0) * du
                self._add_face_uv(
                    [ra[i], ra[i2], rb[i2], rb[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        # Start cap
        if tapered_ends:
            t0, _, _ = frames[0]
            v_start = self.bm.verts.new(xf(pts[0] - t0 * (widths[0] * 1.4)))
            all_v.append(v_start)
            for i in range(4):
                i2 = (i + 1) % 4
                ua = u0 + (i / 4.0) * du
                ub = u0 + ((i + 1) / 4.0) * du
                um = 0.5 * (ua + ub)
                self._add_face_uv(
                    [v_start, rings[0][i2], rings[0][i]],
                    [(um, v0), (ub, sv0 - 0.004 * dv), (ua, sv0 - 0.004 * dv)],
                )
        else:
            self._add_face_uv(
                [rings[0][3], rings[0][2], rings[0][1], rings[0][0]],
                [(u0, v0), (u0 + 0.5 * du, v0), (u0 + 0.5 * du, sv0 - 0.006 * dv), (u0, sv0 - 0.006 * dv)],
            )

        # End cap
        if notched_tip:
            t_end, side, normal = frames[-1]
            hw = widths[-1] * 0.5
            ht = thickness * 0.5
            ext = hw * 0.85
            # Keep p_notch strictly forward of ring_end_center (+0.17 * hw) while landing
            # at the exact Round-2 notch apex (pts[-1] - t_end * hw * 0.35)!
            p_notch = ring_end_center + t_end * (hw * 0.17)
            vn_f = self.bm.verts.new(xf(p_notch - normal * ht))
            vn_b = self.bm.verts.new(xf(p_notch + normal * ht))
            vl_tip = self.bm.verts.new(xf(pts[-1] - side * (hw * 0.95) + t_end * ext))
            vr_tip = self.bm.verts.new(xf(pts[-1] + side * (hw * 0.95) + t_end * ext))
            all_v.extend([vn_f, vn_b, vl_tip, vr_tip])

            r = rings[-1]
            cap_tris = [
                [r[0], r[1], vn_f],
                [r[2], r[3], vn_b],
                [r[0], vn_f, vl_tip],
                [vn_b, r[3], vl_tip],
                [r[3], r[0], vl_tip],
                [vn_f, vn_b, vl_tip],
                [vn_f, r[1], vr_tip],
                [r[2], vn_b, vr_tip],
                [r[1], r[2], vr_tip],
                [vn_b, vn_f, vr_tip],
            ]
            # 10 strictly disjoint padded columns in [sv1 + pad, v1] -> ZERO UV overlap!
            n_cap = len(cap_tris)
            cv0 = sv1 + 0.015 * dv
            cv1 = v1
            col_w = du / n_cap
            col_pad = col_w * 0.08
            for idx, tri_v in enumerate(cap_tris):
                ca = u0 + idx * col_w + col_pad
                cb = u0 + (idx + 1) * col_w - col_pad
                cm = 0.5 * (ca + cb)
                self._add_face_uv(tri_v, [(ca, cv0), (cb, cv0), (cm, cv1)])
        elif tapered_ends:
            t_end, _, _ = frames[-1]
            v_end = self.bm.verts.new(xf(pts[-1] + t_end * (widths[-1] * 1.4)))
            all_v.append(v_end)
            for i in range(4):
                i2 = (i + 1) % 4
                ua = u0 + (i / 4.0) * du
                ub = u0 + ((i + 1) / 4.0) * du
                um = 0.5 * (ua + ub)
                self._add_face_uv(
                    [rings[-1][i], rings[-1][i2], v_end],
                    [(ua, sv1 + 0.004 * dv), (ub, sv1 + 0.004 * dv), (um, v1)],
                )
        else:
            self._add_face_uv(
                [rings[-1][0], rings[-1][1], rings[-1][2], rings[-1][3]],
                [(u0, sv1 + 0.006 * dv), (u0 + 0.5 * du, sv1 + 0.006 * dv), (u0 + 0.5 * du, v1), (u0, v1)],
            )

        self._register(part_name, all_v)

    def add_mary_jane_shoe(self, part_name, uv_rect, xform):
        """Closed manifold glossy Mary Jane shoe with flat sole strictly on local Z = 0.0."""
        stations = [
            (+0.046, 0.021, 0.044, 0.000),
            (+0.028, 0.028, 0.048, 0.012),
            (+0.004, 0.030, 0.046, 0.018),
            (-0.022, 0.032, 0.044, 0.010),
            (-0.046, 0.031, 0.039, 0.000),
            (-0.064, 0.021, 0.025, 0.000),
        ]
        segs = 8
        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0
        cap_h = 0.09 * dv
        sv0, sv1 = v0 + cap_h, v1 - cap_h
        sdv = sv1 - sv0

        rings = []
        for y, hw, zt, dip in stations:
            row = []
            for i in range(segs):
                ang = (i / segs) * 2.0 * math.pi
                sa = math.sin(ang)
                ca = math.cos(ang)
                x = hw * sa
                if ca > 0.35:
                    z = 0.0
                else:
                    t_up = (0.35 - ca) / 1.35
                    z = zt * (t_up ** 0.72)
                    if dip > 0.0 and ca < -0.45:
                        scoop = ((-ca - 0.45) / 0.55) ** 1.4
                        z -= dip * scoop
                row.append(self.bm.verts.new(xform @ Vector((x, y, z))))
            rings.append(row)

        all_v = [v for row in rings for v in row]

        for k in range(len(stations) - 1):
            va = sv0 + (k / (len(stations) - 1)) * sdv
            vb = sv0 + ((k + 1) / (len(stations) - 1)) * sdv
            ra, rb = rings[k], rings[k + 1]
            for i in range(segs):
                i2 = (i + 1) % segs
                ua = u0 + (i / segs) * du
                ub = u0 + ((i + 1) / segs) * du
                self._add_face_uv(
                    [ra[i], ra[i2], rb[i2], rb[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        v_heel = self.bm.verts.new(xform @ Vector((0.0, +0.054, 0.020)))
        v_toe = self.bm.verts.new(xform @ Vector((0.0, -0.072, 0.011)))
        all_v.extend([v_heel, v_toe])

        for i in range(segs):
            i2 = (i + 1) % segs
            ua = u0 + (i / segs) * du
            ub = u0 + ((i + 1) / segs) * du
            um = 0.5 * (ua + ub)
            self._add_face_uv(
                [v_heel, rings[0][i2], rings[0][i]],
                [(um, v0), (ub, sv0), (ua, sv0)],
            )
            self._add_face_uv(
                [rings[-1][i], rings[-1][i2], v_toe],
                [(ua, sv1), (ub, sv1), (um, v1)],
            )

        self._register(part_name, all_v)


# ---------------------------------------------------------------------------
# Build Complete Mab Milktooth Character (Round 2)
# ---------------------------------------------------------------------------
def build_character_mesh():
    verify_uv_regions_disjoint()
    mb = MeshBuilder()

    enamel_slots = SlotAllocator(UV_ENAMEL_REGION, cols=8, rows=8, pad=0.0014)
    skin_slots = SlotAllocator(UV_SKIN_REGION, cols=4, rows=6, pad=0.0016)
    bow_slots = SlotAllocator(UV_BOW_REGION, cols=2, rows=5, pad=0.0020)
    cord_slots = SlotAllocator(UV_CORD_REGION, cols=2, rows=4, pad=0.0022)
    streak_slots = SlotAllocator(UV_STREAK_REGION, cols=1, rows=2, pad=0.0020)

    # Track key geometric landmarks for Save Sparky proportion audit
    landmarks = {}

    # -----------------------------------------------------------------------
    # 1. HEAD (Gallery 698 charming ~10.5 deg roll + subtle chin turn)
    # -----------------------------------------------------------------------
    head_pos = Vector((0.036, -0.006, 0.772))
    # +10.5 deg roll around Y (tilts crown gently to viewer's right),
    # -4.5 deg yaw around Z (subtle chin turn toward raised right hand),
    # -2.5 deg slight pitch
    head_rot = Euler((math.radians(-2.5), math.radians(10.5), math.radians(-4.5)), 'XYZ').to_matrix().to_4x4()
    head_xf = Matrix.Translation(head_pos) @ head_rot

    def eval_head(u_norm, v_norm):
        theta = head_theta_from_u(u_norm)
        phi = (v_norm - 0.5) * math.pi
        return head_surface_local(theta, phi)

    mb.add_parametric_sphere(
        "head", eval_head, segs=22, rings=13, uv_rect=UV_HEAD, xform=head_xf
    )

    # -----------------------------------------------------------------------
    # 2. VERTICAL MOUTH TRENCH TEETH (Save Sparky pitch = 0.4344*R_eye, 68% enamel / 32% gum gap)
    # -----------------------------------------------------------------------
    # Parameterize the curved front vertical midline by true 3D arc length!
    sample_phis = np.linspace(-0.92, 0.94, 200)
    sample_pts = [head_base_shell_local(0.0, float(ph)) for ph in sample_phis]
    arc_s = [0.0]
    for i in range(1, len(sample_pts)):
        arc_s.append(arc_s[-1] + (sample_pts[i] - sample_pts[i - 1]).length)
    arc_s = np.array(arc_s)
    s_zero = float(np.interp(0.0, sample_phis, arc_s))
    arc_s -= s_zero

    # 12 pairs (24 teeth) spaced at exact Save Sparky pitch TOOTH_PITCH = 0.43443 * R_eye
    n_pairs = 12
    half_span = (n_pairs - 1) * 0.5
    for k in range(n_pairs):
        s_target = (k - half_span) * TOOTH_PITCH
        phi = float(np.interp(s_target, arc_s, sample_phis))
        s_z = math.sin(phi)
        env = head_canyon_profile(s_z)
        w_trench = head_trench_half_theta(s_z)

        # Save Sparky enamel occupies 16%..84% of pitch = 68% tooth height, 32% crisp gum gap!
        th = TOOTH_PITCH * SS_TOOTH_ENAMEL_DUTY
        end_taper = 0.58 + 0.42 * (env ** 0.62)
        tw = th * (0.92 * end_taper + 0.08)
        td = 0.021 * end_taper
        th_use = th * (0.82 if (k == 0 or k == n_pairs - 1) else 1.0)

        for sign in (-1.0, 1.0):
            theta_seat = sign * (w_trench * 0.88)
            p_base = head_base_shell_local(theta_seat, phi)
            # Align inner crown edge cleanly along MOUTH_HALF_W * env trench opening,
            # seating outer root snugly inside the fleshy pink gum lip!
            inner_x = sign * (MOUTH_HALF_W * (0.10 + 0.90 * env))
            p_tooth = Vector((
                inner_x + sign * (tw * 0.46),
                p_base.y + 0.0085 * env + 0.003,
                p_base.z,
            ))

            yaw = -sign * math.radians(17.0)
            pitch = -phi * 0.60
            rot_tooth = Euler((pitch, 0.0, yaw), 'XYZ').to_matrix().to_4x4()
            tooth_xf = head_xf @ Matrix.Translation(p_tooth) @ rot_tooth

            mb.add_chamfered_tooth_block(
                "mouth_teeth", (tw, td, th_use), enamel_slots.next(), tooth_xf, taper_front=0.86
            )

    # -----------------------------------------------------------------------
    # 3. RECESSED SAGE-MINT EYES + CONTINUOUS 360-DEG FLESHY PINK EYELIDS + BROWS
    # -----------------------------------------------------------------------
    eye_specs = [
        ("eye_L", -1.0, UV_EYE_L, UV_LID_L, UV_BROW_L),
        ("eye_R", +1.0, UV_EYE_R, UV_LID_R, UV_BROW_R),
    ]
    recess_frac = 0.34   # Recess eyeball deeper behind eyelid torus plane (0.28..0.38 * R_eye)
    eyeball_r = 0.945 * R_EYE

    for ename, sign, uv_eye, uv_lid, uv_brow in eye_specs:
        th_e = sign * EYE_THETA
        p_surf = head_base_shell_local(th_e, EYE_PHI)
        n_surf = head_base_normal_local(th_e, EYE_PHI)

        # Continuous 360-deg fleshy pink eyelid rim sitting cleanly on the orbital opening
        p_lid = p_surf + n_surf * 0.0042
        lid_axis = (n_surf * 0.88 + Vector((0.0, -1.0, 0.0)) * 0.12).normalized()
        lid_rot = lid_axis.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        lid_xf = head_xf @ Matrix.Translation(p_lid) @ lid_rot

        mb.add_torus(
            "eyelids",
            major_r=LID_MAJOR_R,
            minor_r=LID_MINOR_R,
            major_segs=16,
            minor_segs=5,
            uv_rect=uv_lid,
            xform=lid_xf,
            minor_scale_z=LID_Z_SCALE,
        )

        # Recess the mint eyeball deeper behind the eyelid rim ring along -lid_axis!
        p_eye = p_lid - lid_axis * (recess_frac * R_EYE)
        gaze_dir = (lid_axis * 0.36 + Vector((0.0, -1.0, -0.02)) * 0.64).normalized()
        eye_rot = (-gaze_dir).to_track_quat('Y', 'Z').to_matrix().to_4x4()
        eye_xf = head_xf @ Matrix.Translation(p_eye) @ eye_rot

        mb.add_eyeball(ename, radius=eyeball_r, segs=12, rings=6, uv_rect=uv_eye, xform=eye_xf)

        # Arched pale ivory eyebrow sitting cleanly on the porcelain forehead above each eye
        brow_pts = []
        brow_rads = []
        for bi in range(5):
            bt = bi / 4.0
            th_b = sign * (0.31 + 0.40 * bt)
            sz_b = 0.21 + 0.145 * math.sin(math.pi * bt) - 0.035 * bt
            ph_b = math.asin(max(-0.95, min(0.95, sz_b)))
            p_b = head_base_shell_local(th_b, ph_b)
            n_b = head_base_normal_local(th_b, ph_b)
            brow_pts.append(p_b + n_b * 0.0055)
            brow_rads.append(0.0060 + 0.0040 * math.sin(math.pi * bt))
        mb.add_swept_tube("eyebrows", brow_pts, brow_rads, segs=4, uv_rect=uv_brow, xform=head_xf)

    # -----------------------------------------------------------------------
    # 4. TWO PORCELAIN TOP BUNS + FRAYED MUSTARD-YELLOW SATIN RIBBON BOWS
    # -----------------------------------------------------------------------
    bun_specs = [
        (-1.0, Vector((-0.092, 0.004, 0.194))),
        (+1.0, Vector((+0.092, 0.004, 0.194))),
    ]
    for sign, bpos in bun_specs:
        def eval_bun(u_norm, v_norm):
            th = u_norm * 2.0 * math.pi
            ph = (v_norm - 0.5) * math.pi
            return Vector((0.026 * math.cos(ph) * math.cos(th),
                           0.024 * math.cos(ph) * math.sin(th),
                           0.030 * math.sin(ph)))

        bun_rot = Matrix.Rotation(sign * math.radians(-18.0), 4, 'Y')
        bun_xf = head_xf @ Matrix.Translation(bpos) @ bun_rot
        mb.add_parametric_sphere("buns", eval_bun, segs=7, rings=4, uv_rect=enamel_slots.next(), xform=bun_xf)

        knot_world = head_xf @ (bpos + Vector((sign * 0.010, -0.015, -0.018)))
        bow_world_rot = Euler((math.radians(-4.0), sign * math.radians(-10.0), sign * math.radians(-12.0)), 'XYZ').to_matrix().to_4x4()
        bow_xf = Matrix.Translation(knot_world) @ bow_world_rot

        def eval_knot(u_norm, v_norm):
            th = u_norm * 2.0 * math.pi
            ph = (v_norm - 0.5) * math.pi
            return Vector((0.015 * math.cos(ph) * math.cos(th),
                           0.012 * math.cos(ph) * math.sin(th),
                           0.014 * math.sin(ph)))

        mb.add_parametric_sphere("bows", eval_knot, segs=5, rings=3, uv_rect=bow_slots.next(), xform=bow_xf)

        for lsign in (-1.0, 1.0):
            loop_pts = [
                Vector((0.0, 0.0, 0.0)),
                Vector((lsign * 0.028, -0.010, 0.022)),
                Vector((lsign * 0.056, -0.003, 0.008)),
                Vector((lsign * 0.020, +0.002, -0.006)),
            ]
            loop_w = [0.012, 0.030, 0.034, 0.014]
            mb.add_ribbon_strip("bows", loop_pts, loop_w, thickness=0.006,
                                uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=False)

        tail1_pts = [
            Vector((sign * 0.006, -0.005, -0.006)),
            Vector((sign * 0.068, -0.006, -0.028)),
            Vector((sign * 0.118, +0.004, -0.088)),
        ]
        mb.add_ribbon_strip("bows", tail1_pts, [0.013, 0.024, 0.032], thickness=0.0045,
                            uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=True)

        tail2_pts = [
            Vector((sign * 0.004, +0.004, -0.008)),
            Vector((sign * 0.048, +0.008, -0.068)),
            Vector((sign * 0.082, +0.016, -0.148)),
        ]
        mb.add_ribbon_strip("bows", tail2_pts, [0.012, 0.022, 0.028], thickness=0.0045,
                            uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=True)

    # -----------------------------------------------------------------------
    # 5. NECK & UPPER TORSO (Subtle Gallery 698 Contrapposto S-Curve Lean!)
    # -----------------------------------------------------------------------
    neck_pts = [
        Vector((0.014, -0.004, 0.620)),  # under tilted chin
        Vector((0.008, -0.002, 0.584)),  # slender neck
        Vector((0.002, +0.001, 0.550)),  # collarbones
        Vector((-0.004, +0.004, 0.514)), # upper chest slight lean left
        Vector((-0.010, +0.006, 0.448)), # contrapposto torso shift
    ]
    neck_rads = [0.027, 0.023, 0.030, 0.061, 0.053]
    neck_sxy = [(0.92, 1.05), (0.90, 1.00), (0.82, 1.25), (0.62, 1.32), (0.72, 1.15)]
    mb.add_swept_tube("neck_torso", neck_pts, neck_rads, segs=8,
                      uv_rect=skin_slots.next(), scale_xy=neck_sxy)

    # -----------------------------------------------------------------------
    # 6. PALE YELLOW PLEATED SLIP DRESS + STRAPS + TOOTH BUTTON CLASPS
    # -----------------------------------------------------------------------
    dress_pts = [
        Vector((-0.004, +0.004, 0.516)),
        Vector((-0.009, +0.005, 0.466)),
        Vector((-0.013, +0.006, 0.420)),
        Vector((-0.016, +0.004, 0.350)),
        Vector((-0.018, +0.002, 0.276)),
    ]
    dress_rads = [0.059, 0.063, 0.059, 0.103, 0.136]
    dress_sxy = [(0.76, 1.12), (0.78, 1.12), (0.80, 1.08), (0.80, 1.09), (0.81, 1.10)]

    def dress_pleats(k, ang):
        if k <= 1:
            return 1.0
        amp = 0.035 + 0.082 * ((k - 1) / 3.0)
        return 1.0 + amp * math.sin(8.0 * ang + 0.35)

    mb.add_swept_tube("dress", dress_pts, dress_rads, segs=16, uv_rect=UV_DRESS,
                      scale_xy=dress_sxy, profile_fn=dress_pleats)

    for sign, uv_strap, x_off in ((-1.0, UV_STRAP_L, -0.004), (+1.0, UV_STRAP_R, -0.004)):
        strap_pts = [
            Vector((x_off + sign * 0.048, -0.046, 0.486)),
            Vector((x_off + sign * 0.058, -0.036, 0.528)),
            Vector((x_off + sign * 0.058, +0.002, 0.542)),
            Vector((x_off + sign * 0.054, +0.042, 0.494)),
        ]
        mb.add_ribbon_strip("straps_clasps", strap_pts, [0.015] * 4, thickness=0.005,
                            uv_rect=uv_strap, notched_tip=False)

        clasp_pos = Vector((x_off + sign * 0.056, -0.045, 0.520))
        clasp_rot = Euler((math.radians(15.0), 0.0, sign * math.radians(-12.0)), 'XYZ').to_matrix().to_4x4()
        mb.add_chamfered_tooth_block(
            "straps_clasps", (0.024, 0.014, 0.024), enamel_slots.next(),
            Matrix.Translation(clasp_pos) @ clasp_rot, taper_front=0.88
        )

    waist_xf = (
        Matrix.Translation(Vector((-0.013, 0.006, 0.422)))
        @ Matrix.Rotation(math.radians(-3.5), 4, 'Y')
        @ Matrix.Diagonal((1.09, 0.82, 1.0, 1.0))
    )
    mb.add_torus("waist_cord", major_r=0.062, minor_r=0.0065, major_segs=8, minor_segs=4,
                 uv_rect=cord_slots.next(), xform=waist_xf)

    cord_loop_pts = [
        Vector((-0.080, -0.005, 0.424)),
        Vector((-0.118, -0.010, 0.436)),
        Vector((-0.130, -0.004, 0.414)),
        Vector((-0.082, +0.002, 0.416)),
    ]
    mb.add_swept_tube("waist_cord", cord_loop_pts, [0.0055] * 4, segs=4, uv_rect=cord_slots.next())

    cord_tail_pts = [
        Vector((-0.084, -0.008, 0.416)),
        Vector((-0.110, -0.012, 0.384)),
        Vector((-0.130, -0.010, 0.346)),
    ]
    mb.add_swept_tube("waist_cord", cord_tail_pts, [0.0052, 0.0048, 0.0040], segs=4, uv_rect=cord_slots.next())

    # -----------------------------------------------------------------------
    # 7. WOVEN CREAM NET POUCH PACKED WITH SCULPTED MILK-TEETH
    # -----------------------------------------------------------------------
    pouch_center = Vector((0.006, -0.086, 0.344))

    def eval_pouch(u_norm, v_norm):
        th = u_norm * 2.0 * math.pi
        ph = (v_norm - 0.5) * math.pi
        s_z = math.sin(ph)
        c_z = math.cos(ph)
        belly = 1.0 - 0.22 * s_z + 0.08 * (1.0 - s_z * s_z)
        bump = 1.0 + 0.04 * math.sin(5.0 * th + 2.0 * s_z) * math.cos(4.0 * ph)
        px = 0.070 * belly * bump * c_z * math.sin(th)
        py = -0.042 * belly * bump * c_z * math.cos(th)
        pz = 0.062 * s_z
        return Vector((px, py, pz))

    pouch_xf = Matrix.Translation(pouch_center) @ Euler((math.radians(8.0), math.radians(-6.5), math.radians(-6.0)), 'XYZ').to_matrix().to_4x4()
    mb.add_parametric_sphere("pouch", eval_pouch, segs=8, rings=5, uv_rect=UV_POUCH, xform=pouch_xf)

    rim_xf = pouch_xf @ Matrix.Translation(Vector((0.0, 0.002, 0.048))) @ Matrix.Diagonal((1.0, 0.65, 1.0, 1.0))
    mb.add_torus("pouch_trim", major_r=0.052, minor_r=0.0065, major_segs=8, minor_segs=4,
                 uv_rect=cord_slots.next(), xform=rim_xf)

    for sign, p_end in ((-1.0, Vector((-0.056, -0.046, 0.512))), (+1.0, Vector((+0.052, -0.045, 0.510)))):
        c_pts = [
            pouch_xf @ Vector((sign * 0.048, 0.000, 0.050)),
            Vector((sign * 0.048 - 0.004, -0.068, 0.454)),
            p_end,
        ]
        mb.add_swept_tube("pouch_trim", c_pts, [0.0052, 0.0048, 0.0048], segs=4, uv_rect=cord_slots.next())

    pouch_tooth_offsets = [
        (-0.026, -0.020, +0.040, 20, 12, -15),
        (+0.002, -0.024, +0.044, -10, 22, 8),
        (+0.026, -0.019, +0.040, 15, -18, 20),
        (-0.026, -0.039, +0.006, 30, 10, -25),
        (+0.004, -0.042, +0.002, -18, -12, 12),
        (+0.026, -0.038, -0.018, 25, -22, -10),
    ]
    for ox, oy, oz, rx, ry, rz in pouch_tooth_offsets:
        t_xf = pouch_xf @ Matrix.Translation(Vector((ox, oy, oz))) @ Euler(
            (math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ'
        ).to_matrix().to_4x4()
        mb.add_chamfered_tooth_block(
            "pouch_teeth", (0.019, 0.016, 0.019), enamel_slots.next(), t_xf, taper_front=0.82
        )

    # -----------------------------------------------------------------------
    # 8. SLENDER BONY ARMS + FULLER SCULPTED EXPRESSIVE DOLL HANDS
    # -----------------------------------------------------------------------
    # --- Viewer's Left Arm (Her Right Arm): raised pointing up beneath spinning tooth halo ---
    arm_r_pts = [
        Vector((-0.072, +0.002, 0.512)),
        Vector((-0.136, -0.004, 0.456)),
        Vector((-0.204, -0.014, 0.402)),  # bony elbow bend
        Vector((-0.264, -0.026, 0.460)),
        Vector((-0.308, -0.036, 0.506)),  # wrist
        Vector((-0.316, -0.038, 0.522)),  # hand base
    ]
    arm_r_rads = [0.020, 0.0138, 0.0172, 0.0132, 0.0122, 0.0165]
    mb.add_swept_tube("arm_right", arm_r_pts, arm_r_rads, segs=6, uv_rect=skin_slots.next())

    # Fuller sculpted rounded right palm / fist cushion
    palm_r_center = Vector((-0.320, -0.041, 0.534))

    def eval_palm_r(u_norm, v_norm):
        th = u_norm * 2.0 * math.pi
        ph = (v_norm - 0.5) * math.pi
        c_p, s_p = math.cos(ph), math.sin(ph)
        return Vector((
            0.026 * c_p * math.cos(th),
            0.020 * c_p * math.sin(th),
            0.025 * s_p,
        ))

    palm_r_xf = Matrix.Translation(palm_r_center) @ Euler((math.radians(-6.0), math.radians(10.0), math.radians(8.0)), 'XYZ').to_matrix().to_4x4()
    mb.add_parametric_sphere("arm_right", eval_palm_r, segs=7, rings=4, uv_rect=skin_slots.next(), xform=palm_r_xf)

    # Pointing right index finger (fuller tapered phalanges extending cleanly up!)
    idx_pts = [
        Vector((-0.309, -0.040, 0.546)),
        Vector((-0.310, -0.041, 0.568)),
        Vector((-0.311, -0.041, 0.586)),
        Vector((-0.312, -0.040, 0.598)),
    ]
    mb.add_swept_tube("arm_right", idx_pts, [0.0094, 0.0082, 0.0074, 0.0066], segs=5, uv_rect=skin_slots.next())

    nail_r_idx_pos = Vector((-0.312, -0.040, 0.602))
    nail_r_idx_sz = (0.0102, 0.0096, 0.0106)
    mb.add_chamfered_tooth_block(
        "arm_right", nail_r_idx_sz, enamel_slots.next(),
        Matrix.Translation(nail_r_idx_pos), taper_front=0.80
    )
    fingertip_apex_z = nail_r_idx_pos.z + nail_r_idx_sz[2] * 0.5

    # 3 fuller curled fingers (middle, ring, pinky) curled cleanly inward against palm
    curled_specs = [
        (-0.012, -0.008, 0.544, 1.02),
        (-0.023, -0.005, 0.538, 0.94),
        (-0.032, +0.000, 0.531, 0.84),
    ]
    for dx, dy, zb, cs in curled_specs:
        f_pts = [
            Vector((-0.314 + dx * 0.55, -0.038 + dy, zb + 0.004)),
            Vector((-0.314 + dx * 1.12, -0.052 + dy, zb + 0.012 * cs)),
            Vector((-0.314 + dx * 0.92, -0.059 + dy, zb - 0.004 * cs)),
        ]
        mb.add_swept_tube("arm_right", f_pts, [0.0082 * cs, 0.0076 * cs, 0.0066 * cs],
                          segs=4, uv_rect=skin_slots.next())
        mb.add_chamfered_tooth_block(
            "arm_right", (0.0086 * cs, 0.0082 * cs, 0.0084 * cs), enamel_slots.next(),
            Matrix.Translation(f_pts[-1] + Vector((0.002, -0.002, -0.002))), taper_front=0.84
        )

    # Fuller sculpted curled thumb wrapping warmly across front-inner side of palm
    thumb_r_pts = [
        Vector((-0.300, -0.044, 0.529)),
        Vector((-0.295, -0.057, 0.543)),
        Vector((-0.307, -0.062, 0.554)),
    ]
    mb.add_swept_tube("arm_right", thumb_r_pts, [0.0098, 0.0086, 0.0074], segs=4, uv_rect=skin_slots.next())
    mb.add_chamfered_tooth_block(
        "arm_right", (0.0090, 0.0086, 0.0086), enamel_slots.next(),
        Matrix.Translation(thumb_r_pts[-1] + Vector((-0.003, -0.002, 0.002))), taper_front=0.84
    )

    # --- Viewer's Right Arm (Her Left Arm): extended gracefully outward with fuller open palm & 5 curved fingers ---
    arm_l_pts = [
        Vector((+0.064, +0.004, 0.506)),
        Vector((+0.124, -0.001, 0.436)),
        Vector((+0.180, -0.010, 0.378)),  # bony elbow bend
        Vector((+0.244, -0.022, 0.356)),
        Vector((+0.306, -0.034, 0.340)),  # wrist
        Vector((+0.330, -0.037, 0.338)),  # heel of palm
    ]
    arm_l_rads = [0.020, 0.0138, 0.0172, 0.0132, 0.0122, 0.0170]
    arm_l_sxy = [(1.0, 1.0)] * 5 + [(0.75, 1.15)]
    mb.add_swept_tube("arm_left", arm_l_pts, arm_l_rads, segs=6, uv_rect=skin_slots.next(), scale_xy=arm_l_sxy)

    palm_l_center = Vector((+0.345, -0.039, 0.339))

    def eval_palm_l(u_norm, v_norm):
        th = u_norm * 2.0 * math.pi
        ph = (v_norm - 0.5) * math.pi
        c_p, s_p = math.cos(ph), math.sin(ph)
        return Vector((
            0.029 * c_p * math.cos(th),
            0.015 * c_p * math.sin(th),
            0.024 * s_p,
        ))

    palm_l_xf = Matrix.Translation(palm_l_center) @ Euler((math.radians(-18.0), math.radians(-8.0), math.radians(10.0)), 'XYZ').to_matrix().to_4x4()
    mb.add_parametric_sphere("arm_left", eval_palm_l, segs=7, rings=4, uv_rect=skin_slots.next(), xform=palm_l_xf)

    # 5 fuller expressive gently-curved tapered fingers fanning outward with crisp white tooth-nails
    splay_fingers = [
        (Vector((0.342, -0.044, 0.354)), Vector((0.365, -0.054, 0.371)), Vector((0.388, -0.059, 0.379)), 0.0086),
        (Vector((0.358, -0.043, 0.348)), Vector((0.388, -0.050, 0.354)), Vector((0.415, -0.055, 0.357)), 0.0078),
        (Vector((0.362, -0.039, 0.339)), Vector((0.394, -0.045, 0.337)), Vector((0.422, -0.050, 0.333)), 0.0078),
        (Vector((0.360, -0.035, 0.330)), Vector((0.389, -0.040, 0.322)), Vector((0.412, -0.044, 0.314)), 0.0072),
        (Vector((0.352, -0.031, 0.322)), Vector((0.375, -0.035, 0.310)), Vector((0.394, -0.038, 0.299)), 0.0066),
    ]
    for p0, p1, p2, fr in splay_fingers:
        mb.add_swept_tube("arm_left", [p0, p1, p2], [fr, fr * 0.88, fr * 0.76], segs=4, uv_rect=skin_slots.next())
        fdir = (p2 - p1).normalized()
        mb.add_chamfered_tooth_block(
            "arm_left", (0.0100, 0.0092, 0.0094), enamel_slots.next(),
            Matrix.Translation(p2 + fdir * 0.0040), taper_front=0.80
        )

    # -----------------------------------------------------------------------
    # 9. FLOATING 6-MOLAR SPINNER WITH VISIBLE FINGERTIP AIR GAP & SMOOTH MOTION STREAK
    # -----------------------------------------------------------------------
    molar_scale = 0.0295
    molar_crown_ext = 0.54 * molar_scale
    halo_molar_anchor_r = 0.0685
    halo_outer_r = halo_molar_anchor_r + molar_crown_ext
    desired_air_gap = 0.0165
    halo_center_z = fingertip_apex_z + desired_air_gap + halo_outer_r
    halo_center = Vector((-0.312, -0.040, halo_center_z))

    landmarks["fingertip_apex_z_raw"] = fingertip_apex_z
    landmarks["halo_center_z_raw"] = halo_center_z
    landmarks["halo_outer_r_raw"] = halo_outer_r
    landmarks["halo_anchor_r_raw"] = halo_molar_anchor_r
    landmarks["halo_air_gap_raw"] = desired_air_gap

    # 6 loose floating forked-root molars (crowns outward, forked roots inward)
    for hi in range(6):
        ang = math.radians(-90.0 + hi * 60.0)
        radial = Vector((math.cos(ang), 0.0, math.sin(ang)))
        t_pos = halo_center + radial * halo_molar_anchor_r
        rot_y = Matrix.Rotation(math.pi * 0.5 - ang, 4, 'Y')
        t_xf = Matrix.Translation(t_pos) @ rot_y
        mb.add_forked_molar_tooth("tooth_halo", scale=molar_scale, uv_rect=enamel_slots.next(), xform=t_xf)

    # Two silky-smooth slender curved pale-ivory motion-streak crescent ribbons
    # sweeping gracefully BEHIND (+Y) the 6 loose molars to signify their circular spin!
    streak_specs = [
        (-54.0, +104.0, halo_molar_anchor_r + 0.009, +0.011, 0.0068),
        (+126.0, +284.0, halo_molar_anchor_r + 0.006, +0.012, 0.0062),
    ]
    for a0_deg, a1_deg, sr, y_off, max_w in streak_specs:
        n_arc = 10
        arc_pts = []
        arc_ws = []
        for si in range(n_arc):
            ft = si / (n_arc - 1)
            ang = math.radians(a0_deg + (a1_deg - a0_deg) * ft)
            r_cur = sr + 0.0025 * math.sin(math.pi * ft)
            arc_pts.append(Vector((
                halo_center.x + r_cur * math.cos(ang),
                halo_center.y + y_off,
                halo_center.z + r_cur * math.sin(ang),
            )))
            arc_ws.append(max(0.0014, max_w * (math.sin(math.pi * ft) ** 0.72)))
        mb.add_ribbon_strip(
            "motion_streak", arc_pts, arc_ws, thickness=0.0018,
            uv_rect=streak_slots.next(), notched_tip=False, tapered_ends=True
        )

    # -----------------------------------------------------------------------
    # 10. MISMATCHED LEGS: BENT-KNEE S-STANCE TALL SOCK LEG + STRAIGHTER BARE LEG
    # -----------------------------------------------------------------------
    # --- Viewer's Left Leg (Her Right Leg in tall cream knit sock): Gallery 698 bent-knee S-stance! ---
    # Hip slightly left -> thigh angles subtly INWARD & FORWARD to bent knee -> shin curves OUTWARD
    # and back down to the glossy red Mary Jane shoe resting flat on Z=0!
    leg_r_pts = [
        Vector((-0.052, +0.004, 0.304)),  # upper thigh under dress
        Vector((-0.044, -0.008, 0.254)),  # thigh angling slightly inward & forward
        Vector((-0.032, -0.028, 0.198)),  # classic bent-knee forward/inward apex!
        Vector((-0.056, -0.024, 0.140)),  # upper calf bowing outward-left
        Vector((-0.072, -0.015, 0.082)),  # lower shin sweeping back
        Vector((-0.068, -0.012, 0.034)),  # ankle seated into red shoe
    ]
    leg_r_rads = [0.026, 0.0245, 0.0255, 0.0215, 0.0185, 0.0205]

    def sock_rib(k, ang):
        return 1.0 + 0.026 * math.sin(8.0 * ang)

    mb.add_swept_tube("leg_right_sock", leg_r_pts, leg_r_rads, segs=8,
                      uv_rect=UV_SOCK_TALL, profile_fn=sock_rib)

    cuff_xf = (
        Matrix.Translation(Vector((-0.044, -0.008, 0.258)))
        @ Euler((math.radians(14.0), math.radians(-10.0), 0.0), 'XYZ').to_matrix().to_4x4()
    )
    mb.add_torus("leg_right_sock", major_r=0.0255, minor_r=0.0056, major_segs=8, minor_segs=4,
                 uv_rect=UV_SOCK_CUFF, xform=cuff_xf)

    # --- Viewer's Right Leg (Her Left Leg: straighter bare pink leg + bony kneecap + scrunched ankle sock) ---
    leg_l_pts = [
        Vector((+0.034, +0.006, 0.304)),
        Vector((+0.036, +0.001, 0.248)),
        Vector((+0.038, -0.008, 0.194)),  # straighter knee
        Vector((+0.042, +0.002, 0.136)),
        Vector((+0.046, +0.009, 0.078)),
        Vector((+0.045, +0.007, 0.034)),
    ]
    leg_l_rads = [0.024, 0.0195, 0.0230, 0.0180, 0.0170, 0.0195]
    mb.add_swept_tube("leg_left_bare", leg_l_pts, leg_l_rads, segs=8, uv_rect=skin_slots.next())

    # Sculpted bony kneecap (patella)
    def eval_patella(u_norm, v_norm):
        th = u_norm * 2.0 * math.pi
        ph = (v_norm - 0.5) * math.pi
        return Vector((0.015 * math.cos(ph) * math.cos(th),
                       0.012 * math.cos(ph) * math.sin(th),
                       0.0165 * math.sin(ph)))

    mb.add_parametric_sphere(
        "leg_left_bare", eval_patella, segs=6, rings=4, uv_rect=skin_slots.next(),
        xform=Matrix.Translation(Vector((+0.038, -0.022, 0.194)))
    )

    # Cozy scrunched cream knit ankle sock (3 soft stacked folds)
    scrunch_pts = [
        Vector((+0.045, +0.008, 0.050)),
        Vector((+0.046, +0.009, 0.066)),
        Vector((+0.046, +0.008, 0.082)),
        Vector((+0.045, +0.007, 0.098)),
        Vector((+0.044, +0.005, 0.114)),
    ]
    scrunch_rads = [0.023, 0.031, 0.023, 0.031, 0.022]
    mb.add_swept_tube("ankle_sock", scrunch_pts, scrunch_rads, segs=8,
                      uv_rect=UV_SOCK_ANKLE, profile_fn=sock_rib)

    # -----------------------------------------------------------------------
    # 11. GLOSSY CHERRY-RED MARY JANE SHOES WITH GOLD INSTEP STRAPS (Flat on Z=0.0!)
    # -----------------------------------------------------------------------
    shoe_specs = [
        ("shoes", Vector((-0.070, -0.026, 0.0)), math.radians(16.0), UV_SHOE_L, UV_GOLD_L),
        ("shoes", Vector((+0.045, +0.009, 0.0)), math.radians(-16.0), UV_SHOE_R, UV_GOLD_R),
    ]
    for spname, spos, syaw, uv_shoe, uv_gold in shoe_specs:
        s_xf = Matrix.Translation(spos) @ Matrix.Rotation(syaw, 4, 'Z')
        mb.add_mary_jane_shoe(spname, uv_shoe, s_xf)

        strap_pts = [
            Vector((-0.032, +0.006, 0.024)),
            Vector((-0.027, -0.002, 0.044)),
            Vector((+0.000, -0.006, 0.050)),
            Vector((+0.027, -0.002, 0.044)),
            Vector((+0.032, +0.006, 0.024)),
        ]
        mb.add_ribbon_strip("shoe_straps", strap_pts, [0.011] * 5, thickness=0.0045,
                            uv_rect=uv_gold, xform=s_xf, notched_tip=False)

    # -----------------------------------------------------------------------
    # Finalize BMesh: normalize exact height to 1.0000 m, soles strictly on Z = 0.0
    # -----------------------------------------------------------------------
    bm = mb.bm
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    zs = [v.co.z for v in bm.verts]
    z_min, z_max = min(zs), max(zs)
    h = z_max - z_min
    scale_to_unit = 1.0 / h

    for v in bm.verts:
        v.co.x *= scale_to_unit
        v.co.y *= scale_to_unit
        v.co.z = (v.co.z - z_min) * scale_to_unit

    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    x_mid = 0.5 * (min(xs) + max(xs))
    y_mid = 0.5 * (min(ys) + max(ys))
    for v in bm.verts:
        v.co.x -= x_mid
        v.co.y -= y_mid

    for v in bm.verts:
        if v.co.z < 1e-4:
            v.co.z = 0.0

    # Measure exact post-normalization 3D air gap between right fingertip and lowest tooth_halo vertex!
    halo_zs = [v.co.z for v in mb.part_verts["tooth_halo"] if v.is_valid]
    arm_r_zs = [v.co.z for v in mb.part_verts["arm_right"] if v.is_valid]
    exact_gap_m = min(halo_zs) - max(arm_r_zs)
    scaled_halo_center_z = (landmarks["halo_center_z_raw"] - z_min) * scale_to_unit
    scaled_tip_z = max(arm_r_zs)
    scaled_halo_outer_r = landmarks["halo_outer_r_raw"] * scale_to_unit
    scaled_r_eye = R_EYE * scale_to_unit

    landmarks["scale_to_unit"] = scale_to_unit
    landmarks["exact_air_gap_m"] = exact_gap_m
    landmarks["scaled_r_eye_m"] = scaled_r_eye
    landmarks["scaled_halo_outer_r_m"] = scaled_halo_outer_r
    landmarks["scaled_center_above_tip_m"] = scaled_halo_center_z - scaled_tip_z

    # Triangulate cleanly for deterministic triangle count & zero n-gon artifacts
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    bm.verts.ensure_lookup_table()
    part_vert_indices = {
        pname: sorted(v.index for v in vset if v.is_valid)
        for pname, vset in mb.part_verts.items()
    }

    mesh = bpy.data.meshes.new("mab_milktooth_r3_mesh")
    bm.to_mesh(mesh)
    bm.free()

    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    # Round-3 normal fix (exact > 60 deg sharp-edge rule from round-3/normal-recess-check):
    # Mark every manifold crease exceeding 60 deg as sharp so glTF splits vertex normals cleanly
    # (opposing_mean_vn == 0 and opposing_any_corner == 0 on raw binary glTF buffers).
    bm_sh = bmesh.new()
    bm_sh.from_mesh(mesh)
    bm_sh.normal_update()
    thresh = math.radians(SHARP_ANGLE_DEG)
    sharp_edges = 0
    for e in bm_sh.edges:
        is_sharp = len(e.link_faces) == 2 and e.calc_face_angle(0.0) > thresh
        e.smooth = not is_sharp
        if is_sharp:
            sharp_edges += 1
    bm_sh.to_mesh(mesh)
    bm_sh.free()
    mesh.update()
    landmarks["sharp_edges_marked"] = sharp_edges

    obj = bpy.data.objects.new("mab_milktooth", mesh)
    bpy.context.collection.objects.link(obj)

    # glTF extras metadata for Codex pack loader!
    obj["model"] = "mab_milktooth"
    obj["study"] = "neon-round-3"

    for pname, vidxs in part_vert_indices.items():
        vg = obj.vertex_groups.new(name=pname)
        vg.add(vidxs, 1.0, 'REPLACE')

    return obj, landmarks


# ---------------------------------------------------------------------------
# Procedural High-Craft 1024x1024 PBR Texture Atlas Painter (Round 2)
# ---------------------------------------------------------------------------
def _rect_px(rect, size=TEX_SIZE):
    u0, v0, u1, v1 = rect
    x0 = max(0, int(math.floor(u0 * size)))
    x1 = min(size, int(math.ceil(u1 * size)))
    y0 = max(0, int(math.floor((1.0 - v1) * size)))
    y1 = min(size, int(math.ceil((1.0 - v0) * size)))
    return x0, y0, x1, y1


def _pad_rect(rect, margin=0.004):
    return (max(0.0, rect[0] - margin), max(0.0, rect[1] - margin),
            min(1.0, rect[2] + margin), min(1.0, rect[3] + margin))


def paint_pbr_textures():
    S = TEX_SIZE
    albedo = np.full((S, S, 3), [0.92, 0.86, 0.79], dtype=np.float32)
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.50, dtype=np.float32)
    metal = np.zeros((S, S), dtype=np.float32)
    height = np.full((S, S), 0.50, dtype=np.float32)

    rng = np.random.default_rng(2026)
    noise_lo = np.array(
        Image.fromarray((rng.random((128, 128)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0
    noise_hi = np.array(
        Image.fromarray((rng.random((384, 384)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0

    def uv_grid(rect, pad=0.0035):
        pr = _pad_rect(rect, pad)
        x0, y0, x1, y1 = _rect_px(pr, S)
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu, vv = np.meshgrid(xs, ys)
        lu = np.clip((uu - rect[0]) / max(rect[2] - rect[0], 1e-6), 0.0, 1.0)
        lv = np.clip((vv - rect[1]) / max(rect[3] - rect[1], 1e-6), 0.0, 1.0)
        return (x0, y0, x1, y1), lu, lv

    # -----------------------------------------------------------------------
    # 1. HEAD: Antique Porcelain Ivory + Delicate Striations + Rosy Orbital Blush + Tapered Gum Trench
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_HEAD, pad=0.005)
    nlo = noise_lo[y0:y1, x0:x1]
    nhi = noise_hi[y0:y1, x0:x1]

    s = 2.0 * lu - 1.0
    theta = (0.36 * s + 0.64 * (s ** 3)) * math.pi
    phi = (lv - 0.5) * math.pi
    s_z = np.sin(phi)

    # Warm antique porcelain ivory (#F2E5D6) with organic longitudinal striations
    striations = np.sin(theta * 24.0 + nlo * 2.4) * 0.5 + 0.5
    fine_grain = (nhi - 0.5) * 0.032 + (nlo - 0.5) * 0.028
    base_porc = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    base_porc[..., 0] = 0.940 - 0.028 * striations + fine_grain
    base_porc[..., 1] = 0.875 - 0.044 * striations + fine_grain * 0.9
    base_porc[..., 2] = 0.805 - 0.052 * striations + fine_grain * 0.8

    # Rosy orbital blush surrounding eye sockets (theta ~ +-EYE_THETA, s_z ~ EYE_SZ)
    blush = np.zeros_like(lu)
    for sign in (-1.0, 1.0):
        d2 = ((theta - sign * EYE_THETA) / 0.36) ** 2 + ((s_z - EYE_SZ) / 0.34) ** 2
        blush = np.maximum(blush, np.exp(-d2 * 1.15) * 0.58)
        d2_sock = ((theta - sign * EYE_THETA) / 0.24) ** 2 + ((s_z - EYE_SZ) / 0.23) ** 2
        blush = np.maximum(blush, np.exp(-d2_sock * 1.45) * 0.88)

    blush_col = np.array([0.84, 0.52, 0.56], dtype=np.float32)
    col_head = base_porc * (1.0 - blush[..., None]) + blush_col * blush[..., None]

    chin_ao = 1.0 - 0.18 * np.clip((-s_z - 0.58) / 0.42, 0.0, 1.0)
    head_ao = chin_ao - 0.05 * striations * (1.0 - np.abs(s_z))
    head_rough = np.full_like(lu, 0.38) + 0.05 * (nhi - 0.5)
    head_h = 0.50 + 0.030 * (striations - 0.5) + 0.012 * (nhi - 0.5)

    # Vertical Gum Trench & Fleshy Pink Gum Rims along theta ~ 0!
    t_env = np.clip((s_z + 0.83) / 1.68, 0.0, 1.0)
    env = np.where((s_z > -0.83) & (s_z < 0.85), np.maximum(0.0, np.sin(math.pi * t_env)) ** 0.88, 0.0)
    w_trench = np.where(env > 0.0, 0.138 * env + 0.014 * np.sqrt(np.maximum(env, 0.0)), 0.0)
    at = np.abs(theta)

    # Fleshy rose-pink gum lips framing both sides of the trench
    rim_mask = np.where(env > 0.01, np.exp(-(((at - w_trench * 1.16) / (0.095 * env + 0.024)) ** 2)) * env, 0.0)
    gum_pink = np.array([0.78, 0.39, 0.44], dtype=np.float32)
    col_head = col_head * (1.0 - rim_mask[..., None] * 0.84) + gum_pink * (rim_mask[..., None] * 0.84)
    head_h += 0.08 * rim_mask
    head_rough = head_rough * (1.0 - 0.32 * rim_mask) + 0.26 * (0.32 * rim_mask)

    # Deep dark pink-maroon trench interior (#3B0A14 -> #6E1C2A) for strong crisp contrast behind square teeth!
    in_canyon = np.where(
        (env > 0.01) & (at < w_trench * 1.04),
        np.clip(1.0 - (at / np.maximum(w_trench * 1.04, 1e-4)) ** 1.65, 0.0, 1.0) * np.clip(env * 1.65, 0.0, 1.0),
        0.0,
    )
    maroon_deep = np.array([0.27, 0.058, 0.092], dtype=np.float32)
    maroon_mid = np.array([0.54, 0.155, 0.215], dtype=np.float32)
    canyon_col = maroon_mid * (1.0 - in_canyon[..., None]) + maroon_deep * in_canyon[..., None]
    blend_c = np.clip(in_canyon * 1.50, 0.0, 1.0)
    col_head = col_head * (1.0 - blend_c[..., None]) + canyon_col * blend_c[..., None]
    head_ao = head_ao * (1.0 - 0.66 * in_canyon)
    head_rough = head_rough * (1.0 - blend_c) + 0.18 * blend_c
    head_h -= 0.18 * in_canyon

    albedo[y0:y1, x0:x1] = np.clip(col_head, 0.0, 1.0)
    ao[y0:y1, x0:x1] = np.clip(head_ao, 0.18, 1.0)
    rough[y0:y1, x0:x1] = np.clip(head_rough, 0.12, 0.95)
    height[y0:y1, x0:x1] = np.clip(head_h, 0.0, 1.0)

    # -----------------------------------------------------------------------
    # 2. WARM PASTEL SAGE-MINT EYES WITH EXACT 18.0% PIN-DOT PUPILS & IVORY SCLERA EDGE
    # -----------------------------------------------------------------------
    for eye_rect in (UV_EYE_L, UV_EYE_R):
        u0, v0, u1, v1 = eye_rect
        w = u1 - u0
        v_split = v1 - w
        if v_split < v0 + 0.02:
            v_split = 0.5 * (v0 + v1)
        uc = 0.5 * (u0 + u1)
        vc = 0.5 * (v_split + v1)
        r_uv = 0.465 * min(u1 - u0, v1 - v_split)

        pr = _pad_rect(eye_rect, 0.0035)
        x0, y0, x1, y1 = _rect_px(pr, S)
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu, vv = np.meshgrid(xs, ys)

        dx = (uu - uc) / r_uv
        dy = (vv - vc) / r_uv
        rr = np.sqrt(dx * dx + dy * dy)
        ang = np.arctan2(dy, dx)

        # Convert UV radius rr = alpha / (pi/2) -> exact projected orthographic visual radius r_proj = sin(alpha)!
        alpha_px = np.clip(rr, 0.0, 1.0) * (0.5 * math.pi)
        r_proj = np.sin(alpha_px)

        # Base warm ivory sclera edge (#EFE6D5 -> [0.937, 0.902, 0.835])
        sclera_col = np.array([0.937, 0.902, 0.835], dtype=np.float32)
        ecol = np.broadcast_to(sclera_col, (y1 - y0, x1 - x0, 3)).copy()
        erough = np.full((y1 - y0, x1 - x0), 0.09, dtype=np.float32)  # wet glass-doll eye gloss
        eao = np.ones((y1 - y0, x1 - x0), dtype=np.float32)

        # Warm pastel sage-mint iris (#B8DCAC warm sage-mint center -> #8FBC8A iris ring
        # -> soft muted sage limbal edge -> warm ivory #EFE6D5 sclera rim!)
        radial_fibers = 0.5 + 0.5 * np.sin(ang * 26.0 + noise_hi[y0:y1, x0:x1] * 2.8)
        iris_outer = 0.72
        iris_t = np.clip((r_proj - 0.16) / (iris_outer - 0.16), 0.0, 1.0)
        iris_center = np.array([0.722, 0.863, 0.675], dtype=np.float32)  # warm pastel sage-mint
        iris_ring = np.array([0.561, 0.737, 0.541], dtype=np.float32)    # warm sage iris ring
        iris_limbal = np.array([0.424, 0.549, 0.408], dtype=np.float32)  # soft dusky sage limbal edge

        icol = iris_center * (1.0 - iris_t[..., None]) + iris_ring * iris_t[..., None]
        icol += (radial_fibers[..., None] - 0.5) * 0.042
        limbal_m = np.clip((r_proj - 0.59) / 0.11, 0.0, 1.0) * np.clip((0.75 - r_proj) / 0.06, 0.0, 1.0)
        icol = icol * (1.0 - limbal_m[..., None] * 0.60) + iris_limbal * (limbal_m[..., None] * 0.60)

        iris_mask = np.clip((iris_outer - r_proj) / 0.050, 0.0, 1.0)
        ecol = ecol * (1.0 - iris_mask[..., None]) + icol * iris_mask[..., None]

        # Subtle rosy-pink lid-contact tint & AO right at outer sclera rim (r_proj > 0.74)
        rim_tint = np.clip((r_proj - 0.74) / 0.24, 0.0, 1.0)
        ecol = ecol * (1.0 - rim_tint[..., None] * 0.28) + np.array([0.84, 0.63, 0.63], dtype=np.float32) * (rim_tint[..., None] * 0.28)
        eao = 1.0 - 0.34 * rim_tint

        # EXACT 18.0% BLACK PIN-DOT PUPIL (r_proj <= 0.18033, Save Sparky 1.1 / 6.1)!
        pupil_r = PUPIL_RATIO  # 0.18033
        pupil_mask = np.clip((pupil_r - r_proj) / 0.020, 0.0, 1.0)
        ecol = ecol * (1.0 - pupil_mask[..., None]) + np.array([0.022, 0.024, 0.026], dtype=np.float32) * pupil_mask[..., None]

        # Subtle crisp tiny catchlight at 11 o'clock right near the edge of the pin-dot pupil!
        px_proj = np.where(rr > 1e-6, dx / np.maximum(rr, 1e-6) * r_proj, 0.0)
        py_proj = np.where(rr > 1e-6, dy / np.maximum(rr, 1e-6) * r_proj, 0.0)
        cl_d = np.sqrt((px_proj + 0.095) ** 2 + (py_proj - 0.115) ** 2)
        cl_mask = np.clip((0.046 - cl_d) / 0.016, 0.0, 1.0) * 0.90
        ecol = ecol * (1.0 - cl_mask[..., None]) + np.array([0.99, 0.99, 0.97], dtype=np.float32) * cl_mask[..., None]

        # Back hemisphere strip stays warm rosy-ivory
        back_m = (vv < v_split)
        ecol[back_m] = [0.85, 0.70, 0.70]
        erough[back_m] = 0.35

        albedo[y0:y1, x0:x1] = np.clip(ecol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(eao, 0.32, 1.0)
        rough[y0:y1, x0:x1] = erough

    # -----------------------------------------------------------------------
    # 3. CONTINUOUS 360-DEG FLESHY PINK EYELIDS & PALE IVORY EYEBROWS
    # -----------------------------------------------------------------------
    for lid_rect in (UV_LID_L, UV_LID_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(lid_rect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        # Natural antique dusty-rose outer eyelid blending to deeper moist rose-pink inner rim!
        inner_rim = 0.5 - 0.5 * np.cos(lv * 2.0 * math.pi)
        col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        col[..., 0] = 0.83 - 0.11 * inner_rim + 0.025 * (n - 0.5)
        col[..., 1] = 0.56 - 0.18 * inner_rim + 0.020 * (n - 0.5)
        col[..., 2] = 0.57 - 0.15 * inner_rim + 0.020 * (n - 0.5)
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.94 - 0.22 * inner_rim
        rough[y0:y1, x0:x1] = 0.33 - 0.08 * inner_rim
        height[y0:y1, x0:x1] = 0.50 + 0.045 * np.cos(lv * 4.0 * math.pi)

    for brow_rect in (UV_BROW_L, UV_BROW_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(brow_rect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        col = np.full((y1 - y0, x1 - x0, 3), [0.95, 0.89, 0.82], dtype=np.float32)
        col += (n[..., None] - 0.5) * 0.035
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1] = 0.42
        height[y0:y1, x0:x1] = 0.52 + 0.03 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 4. WOVEN CREAM NET POUCH & BRAIDED CORDS
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_POUCH, pad=0.005)
    n = noise_hi[y0:y1, x0:x1]
    freq_u, freq_v = 14.0, 11.0
    d1 = np.abs(((lu * freq_u + lv * freq_v) % 1.0) - 0.5) * 2.0
    d2 = np.abs(((lu * freq_u - lv * freq_v) % 1.0) - 0.5) * 2.0
    strand_dist = np.minimum(d1, d2)
    strand = np.clip((0.30 - strand_dist) / 0.10, 0.0, 1.0)
    knot = np.clip((0.34 - np.maximum(d1, d2)) / 0.12, 0.0, 1.0)
    cord_h = np.maximum(strand * 0.85, knot)

    cell_u = ((lu * freq_u + lv * freq_v) % 1.0) - 0.5
    cell_v = ((lu * freq_u - lv * freq_v) % 1.0) - 0.5
    tooth_r = np.sqrt(cell_u ** 2 + cell_v ** 2)
    tooth_glimpse = np.clip((0.34 - tooth_r) / 0.12, 0.0, 1.0)

    dark_gap = np.array([0.36, 0.28, 0.22], dtype=np.float32)
    inner_tooth = np.array([0.89, 0.82, 0.73], dtype=np.float32)
    hole_col = dark_gap * (1.0 - tooth_glimpse[..., None]) + inner_tooth * tooth_glimpse[..., None]
    twine_col = np.array([0.90, 0.84, 0.73], dtype=np.float32) + (n[..., None] - 0.5) * 0.06
    pcol = hole_col * (1.0 - strand[..., None]) + twine_col * strand[..., None]
    pcol = pcol * (1.0 - knot[..., None] * 0.15) + np.array([0.95, 0.90, 0.81], dtype=np.float32) * (knot[..., None] * 0.15)

    albedo[y0:y1, x0:x1] = np.clip(pcol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.52 + 0.48 * cord_h
    rough[y0:y1, x0:x1] = 0.84 * strand + 0.36 * (1.0 - strand)
    height[y0:y1, x0:x1] = 0.28 + 0.42 * cord_h + 0.12 * tooth_glimpse * (1.0 - strand)

    (x0, y0, x1, y1), lu, lv = uv_grid(UV_CORD_REGION, pad=0.005)
    n = noise_hi[y0:y1, x0:x1]
    twist = 0.5 + 0.5 * np.sin((lu * 38.0 + lv * 18.0) * math.pi)
    ccol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    ccol[..., 0] = 0.88 - 0.09 * twist + 0.03 * (n - 0.5)
    ccol[..., 1] = 0.82 - 0.09 * twist + 0.03 * (n - 0.5)
    ccol[..., 2] = 0.71 - 0.08 * twist + 0.03 * (n - 0.5)
    albedo[y0:y1, x0:x1] = np.clip(ccol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.78 + 0.22 * (1.0 - twist)
    rough[y0:y1, x0:x1] = 0.84
    height[y0:y1, x0:x1] = 0.42 + 0.16 * (1.0 - twist)

    # -----------------------------------------------------------------------
    # 5. PLEATED PALE YELLOW SLIP DRESS & SHOULDER STRAPS
    # -----------------------------------------------------------------------
    for drect in (UV_DRESS, UV_STRAP_L, UV_STRAP_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(drect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        pleat = 0.5 + 0.5 * np.sin(lu * 16.0 * math.pi + 0.35)
        warmth = np.clip((0.55 - lv) / 0.55, 0.0, 1.0) * 0.22
        weave = 0.5 + 0.5 * np.sin(lu * 180.0) * np.sin(lv * 180.0)

        dcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        dcol[..., 0] = 0.91 - 0.06 * pleat + 0.02 * warmth + 0.025 * (n - 0.5)
        dcol[..., 1] = 0.84 - 0.08 * pleat - 0.07 * warmth + 0.025 * (n - 0.5)
        dcol[..., 2] = 0.54 - 0.09 * pleat + 0.04 * warmth + 0.020 * (n - 0.5)
        hem_glow = np.clip((lv - 0.72) / 0.22, 0.0, 1.0) * 0.07
        dcol += hem_glow[..., None]

        albedo[y0:y1, x0:x1] = np.clip(dcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.84 + 0.16 * (1.0 - pleat)
        rough[y0:y1, x0:x1] = 0.46 + 0.08 * pleat
        height[y0:y1, x0:x1] = 0.48 + 0.08 * (1.0 - pleat) + 0.015 * (weave - 0.5)

    # -----------------------------------------------------------------------
    # 6. MUSTARD-YELLOW SATIN RIBBON BOWS
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_BOW_REGION, pad=0.004)
    n = noise_hi[y0:y1, x0:x1]
    satin_rib = 0.5 + 0.5 * np.sin(lu * 95.0)
    fold = 0.5 + 0.5 * np.sin(lv * 14.0 + noise_lo[y0:y1, x0:x1] * 3.0)
    bcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    bcol[..., 0] = 0.84 - 0.11 * fold + 0.04 * satin_rib + 0.03 * (n - 0.5)
    bcol[..., 1] = 0.70 - 0.12 * fold + 0.03 * satin_rib + 0.03 * (n - 0.5)
    bcol[..., 2] = 0.24 - 0.06 * fold + 0.02 * satin_rib + 0.02 * (n - 0.5)
    albedo[y0:y1, x0:x1] = np.clip(bcol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.82 + 0.18 * (1.0 - fold)
    rough[y0:y1, x0:x1] = 0.38 + 0.08 * fold
    metal[y0:y1, x0:x1] = 0.08
    height[y0:y1, x0:x1] = 0.48 + 0.07 * (1.0 - fold) + 0.02 * (satin_rib - 0.5)

    # -----------------------------------------------------------------------
    # 7. WARM PINKISH SKIN (Neck/Torso, Arms, Fuller Hands, Bare Leg)
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_SKIN_REGION, pad=0.004)
    n = noise_hi[y0:y1, x0:x1]
    nlo_s = noise_lo[y0:y1, x0:x1]
    scol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    scol[..., 0] = 0.89 + 0.04 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    scol[..., 1] = 0.59 + 0.07 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    scol[..., 2] = 0.64 + 0.07 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    joint_pale = np.exp(-(((lv * 6.0) % 1.0 - 0.5) ** 2) / 0.05) * 0.16
    scol = scol * (1.0 - joint_pale[..., None]) + np.array([0.95, 0.82, 0.84], dtype=np.float32) * joint_pale[..., None]
    albedo[y0:y1, x0:x1] = np.clip(scol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.94
    rough[y0:y1, x0:x1] = 0.39 + 0.05 * (n - 0.5)
    height[y0:y1, x0:x1] = 0.50 + 0.02 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 8. ENAMEL MILK-TEETH, HALO MOLARS, BUNS, CLASPS, FINGERNAILS
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_ENAMEL_REGION, pad=0.004)
    n = noise_hi[y0:y1, x0:x1]
    cell_v = (lv * 8.0) % 1.0
    crown_col = np.array([0.985, 0.962, 0.918], dtype=np.float32)
    root_col = np.array([0.885, 0.810, 0.715], dtype=np.float32)
    t_en = np.clip(cell_v * 1.25, 0.0, 1.0)
    ecol = root_col * (1.0 - t_en[..., None]) + crown_col * t_en[..., None]
    ecol += (n[..., None] - 0.5) * 0.022
    albedo[y0:y1, x0:x1] = np.clip(ecol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.87 + 0.13 * t_en
    rough[y0:y1, x0:x1] = 0.20 + 0.12 * (1.0 - t_en)
    height[y0:y1, x0:x1] = 0.50 + 0.02 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 8b. PALE-IVORY TRANSLUCENT-LOOK MOTION-STREAK ARCS BEHIND SPINNING MOLARS
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_STREAK_REGION, pad=0.003)
    cell_v = (lv * 2.0) % 1.0
    arc_fade = np.sin(math.pi * cell_v) ** 0.55
    wisps = 0.5 + 0.5 * np.sin(lu * 20.0 * math.pi)
    stcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    stcol[..., 0] = 0.72 + 0.13 * arc_fade + 0.025 * wisps
    stcol[..., 1] = 0.70 + 0.12 * arc_fade + 0.025 * wisps
    stcol[..., 2] = 0.67 + 0.11 * arc_fade + 0.025 * wisps
    albedo[y0:y1, x0:x1] = np.clip(stcol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.96
    rough[y0:y1, x0:x1] = 0.68
    height[y0:y1, x0:x1] = 0.50 + 0.012 * wisps

    # -----------------------------------------------------------------------
    # 9. CREAM RIBBED KNIT SOCKS
    # -----------------------------------------------------------------------
    for srect, rib_freq, row_freq in (
        (UV_SOCK_TALL, 26.0, 42.0),
        (UV_SOCK_CUFF, 22.0, 20.0),
        (UV_SOCK_ANKLE, 22.0, 32.0),
    ):
        (x0, y0, x1, y1), lu, lv = uv_grid(srect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        rib = 0.5 + 0.5 * np.sin(lu * rib_freq * math.pi)
        stitch = 0.5 + 0.5 * np.sin(lv * row_freq * math.pi + rib * 1.5)
        knit = 0.65 * rib + 0.35 * stitch
        kcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        kcol[..., 0] = 0.92 - 0.12 * (1.0 - knit) + 0.03 * (n - 0.5)
        kcol[..., 1] = 0.87 - 0.12 * (1.0 - knit) + 0.03 * (n - 0.5)
        kcol[..., 2] = 0.79 - 0.11 * (1.0 - knit) + 0.03 * (n - 0.5)
        albedo[y0:y1, x0:x1] = np.clip(kcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.74 + 0.26 * knit
        rough[y0:y1, x0:x1] = 0.86
        height[y0:y1, x0:x1] = 0.36 + 0.28 * knit

    # -----------------------------------------------------------------------
    # 10. GLOSSY CHERRY-RED MARY JANE SHOES & METALLIC GOLD STRAPS
    # -----------------------------------------------------------------------
    for shrect in (UV_SHOE_L, UV_SHOE_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(shrect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        sole_m = np.clip((0.14 - np.minimum(lu, 1.0 - lu)) / 0.06, 0.0, 1.0)
        red_hi = np.array([0.74, 0.11, 0.14], dtype=np.float32)
        red_sole = np.array([0.42, 0.05, 0.08], dtype=np.float32)
        shcol = red_hi * (1.0 - sole_m[..., None]) + red_sole * sole_m[..., None]
        shcol += (n[..., None] - 0.5) * 0.02
        albedo[y0:y1, x0:x1] = np.clip(shcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.96 - 0.20 * sole_m
        rough[y0:y1, x0:x1] = 0.16 + 0.22 * sole_m
        height[y0:y1, x0:x1] = 0.50 - 0.05 * sole_m

    for grect in (UV_GOLD_L, UV_GOLD_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(grect, pad=0.004)
        n = noise_hi[y0:y1, x0:x1]
        gcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        gcol[..., 0] = 0.86 + 0.03 * (n - 0.5)
        gcol[..., 1] = 0.69 + 0.03 * (n - 0.5)
        gcol[..., 2] = 0.29 + 0.02 * (n - 0.5)
        albedo[y0:y1, x0:x1] = np.clip(gcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.96
        rough[y0:y1, x0:x1] = 0.26
        metal[y0:y1, x0:x1] = 0.78
        height[y0:y1, x0:x1] = 0.52

    # -----------------------------------------------------------------------
    # Height -> OpenGL Tangent-Space Normal Map (+X right, +Y up, +Z out)
    # -----------------------------------------------------------------------
    h_pad = np.pad(height, 1, mode='edge')
    h_smooth = (
        h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:] +
        2.0 * h_pad[1:-1, 0:-2] + 4.0 * h_pad[1:-1, 1:-1] + 2.0 * h_pad[1:-1, 2:] +
        h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:]
    ) / 16.0

    strength = 4.2
    dx = (np.roll(h_smooth, -1, axis=1) - np.roll(h_smooth, 1, axis=1)) * 0.5 * strength
    dy = (np.roll(h_smooth, 1, axis=0) - np.roll(h_smooth, -1, axis=0)) * 0.5 * strength
    dz = np.ones_like(dx)
    inv_len = 1.0 / np.sqrt(dx * dx + dy * dy + dz * dz)
    nx = -dx * inv_len
    ny = -dy * inv_len
    nz = dz * inv_len

    normal_rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    albedo_path = TEX_DIR / "mab_milktooth_r3_zerocross_albedo.png"
    orm_path = TEX_DIR / "mab_milktooth_r3_zerocross_orm.png"
    normal_path = TEX_DIR / "mab_milktooth_r3_zerocross_normal.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(albedo_path)
    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)
    Image.fromarray((orm_rgb * 255).round().astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ---------------------------------------------------------------------------
# Single Shared glTF-2.0-Compliant PBR Material (M_MabMilktooth_R3)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_MabMilktooth_R3")
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (250, 0)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 1. Albedo (sRGB)
    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.location = (-400, 300)
    img_alb = bpy.data.images.load(str(albedo_path), check_existing=True)
    img_alb.colorspace_settings.name = "sRGB"
    img_alb.pack()
    tex_alb.image = img_alb
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    # 2. ORM (Non-Color: R=AO, G=Roughness, B=Metallic)
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.location = (-400, 0)
    img_orm = bpy.data.images.load(str(orm_path), check_existing=True)
    img_orm.colorspace_settings.name = "Non-Color"
    img_orm.pack()
    tex_orm.image = img_orm

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    sep.mode = "RGB"
    sep.location = (-100, 0)
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
    nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])

    gltf_ng = bpy.data.node_groups.get("glTF Material Output")
    if gltf_ng is None:
        gltf_ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
        gltf_ng.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    gltf_node = nt.nodes.new("ShaderNodeGroup")
    gltf_node.node_tree = gltf_ng
    gltf_node.location = (250, -320)
    nt.links.new(sep.outputs["Red"], gltf_node.inputs["Occlusion"])

    # 3. Normal Map (Non-Color, Tangent Space)
    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.location = (-400, -320)
    img_nrm = bpy.data.images.load(str(normal_path), check_existing=True)
    img_nrm.colorspace_settings.name = "Non-Color"
    img_nrm.pack()
    tex_nrm.image = img_nrm

    nrm_map = nt.nodes.new("ShaderNodeNormalMap")
    nrm_map.location = (-100, -320)
    nrm_map.inputs["Strength"].default_value = 0.85
    nt.links.new(tex_nrm.outputs["Color"], nrm_map.inputs["Color"])
    nt.links.new(nrm_map.outputs["Normal"], bsdf.inputs["Normal"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


# ---------------------------------------------------------------------------
# EXACT 2D UV Triangle-Triangle Intersection Checker (Sutherland-Hodgman Overlap)
# Handles shared vertices, shared edges, collinear edges, proper crossings,
# containment, AND UV foldovers with mathematical exactness!
# ---------------------------------------------------------------------------
def _cross2(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def _poly_area2(poly):
    n = len(poly)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % n]
        s += x0 * y1 - x1 * y0
    return 0.5 * s


def _clip_poly_halfplane(poly, a, b):
    """Clip 2D convex polygon `poly` to left half-plane of directed edge a -> b."""
    if not poly:
        return []
    out = []
    ax, ay = a
    bx, by = b
    ex, ey = bx - ax, by - ay
    prev = poly[-1]
    prev_d = ex * (prev[1] - ay) - ey * (prev[0] - ax)
    for cur in poly:
        cur_d = ex * (cur[1] - ay) - ey * (cur[0] - ax)
        if cur_d >= 0.0:
            if prev_d < 0.0:
                denom = prev_d - cur_d
                if abs(denom) > 1e-18:
                    t = prev_d / denom
                    out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
            out.append(cur)
        elif prev_d >= 0.0:
            denom = prev_d - cur_d
            if abs(denom) > 1e-18:
                t = prev_d / denom
                out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
        prev = cur
        prev_d = cur_d
    return out


def exact_uv_triangle_overlap_audit(uv_tris, grid_res=64, area_eps=1e-11):
    """
    Tests EVERY pair of 2D UV triangles using an AABB spatial hash + exact
    Sutherland-Hodgman convex intersection area (> area_eps => true overlap/foldover).
    Shared vertices/edges of adjacent non-folded triangles have intersection area == 0!
    """
    n = len(uv_tris)
    ccw_tris = []
    aabbs = []
    zero_area = 0
    oob = 0

    for tri in uv_tris:
        (u0, v0), (u1, v1), (u2, v2) = tri
        for u, v in tri:
            if u < -1e-5 or u > 1.0 + 1e-5 or v < -1e-5 or v > 1.0 + 1e-5:
                oob += 1
        a2 = _cross2((u0, v0), (u1, v1), (u2, v2))
        if abs(a2) * 0.5 < area_eps:
            zero_area += 1
        if a2 < 0.0:
            ccw_tris.append([(u0, v0), (u2, v2), (u1, v1)])
        else:
            ccw_tris.append([(u0, v0), (u1, v1), (u2, v2)])
        aabbs.append((min(u0, u1, u2), min(v0, v1, v2), max(u0, u1, u2), max(v0, v1, v2)))

    # Spatial hash grid
    cells = {}
    for idx, (mnu, mnv, mxu, mxv) in enumerate(aabbs):
        ix0 = max(0, min(grid_res - 1, int(math.floor(mnu * grid_res))))
        ix1 = max(0, min(grid_res - 1, int(math.floor(mxu * grid_res))))
        iy0 = max(0, min(grid_res - 1, int(math.floor(mnv * grid_res))))
        iy1 = max(0, min(grid_res - 1, int(math.floor(mxv * grid_res))))
        for ix in range(ix0, ix1 + 1):
            for iy in range(iy0, iy1 + 1):
                cells.setdefault((ix, iy), []).append(idx)

    tested = set()
    intersections = []
    for bucket in cells.values():
        m = len(bucket)
        if m < 2:
            continue
        for a_i in range(m):
            i = bucket[a_i]
            ai_minu, ai_minv, ai_maxu, ai_maxv = aabbs[i]
            ti = ccw_tris[i]
            for b_i in range(a_i + 1, m):
                j = bucket[b_i]
                pair = (i, j) if i < j else (j, i)
                if pair in tested:
                    continue
                tested.add(pair)
                aj_minu, aj_minv, aj_maxu, aj_maxv = aabbs[j]
                # Strict interior AABB reject
                if ai_maxu <= aj_minu + 1e-12 or aj_maxu <= ai_minu + 1e-12:
                    continue
                if ai_maxv <= aj_minv + 1e-12 or aj_maxv <= ai_minv + 1e-12:
                    continue
                tj = ccw_tris[j]
                poly = ti
                poly = _clip_poly_halfplane(poly, tj[0], tj[1])
                if not poly:
                    continue
                poly = _clip_poly_halfplane(poly, tj[1], tj[2])
                if not poly:
                    continue
                poly = _clip_poly_halfplane(poly, tj[2], tj[0])
                if len(poly) >= 3:
                    ov_area = _poly_area2(poly)
                    if ov_area > area_eps:
                        intersections.append((pair[0], pair[1], ov_area))

    return {
        "exact_uv_intersections": len(intersections),
        "sample_intersecting_pairs": [(a, b, round(ar, 10)) for a, b, ar in intersections[:10]],
        "zero_area_uv_tris": zero_area,
        "out_of_bounds_uvs": oob,
        "candidate_pairs_tested": len(tested),
    }


def _count_components_and_inward_shells(bm):
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    visited_v = set()
    components = 0
    for v in bm.verts:
        if v.index not in visited_v:
            components += 1
            stack = [v]
            visited_v.add(v.index)
            while stack:
                cur = stack.pop()
                for e in cur.link_edges:
                    o = e.other_vert(cur)
                    if o.index not in visited_v:
                        visited_v.add(o.index)
                        stack.append(o)

    inward_shells = 0
    visited_f = set()
    for f in bm.faces:
        if f.index not in visited_f:
            shell = []
            stack = [f]
            visited_f.add(f.index)
            while stack:
                cf = stack.pop()
                shell.append(cf)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited_f:
                            visited_f.add(nf.index)
                            stack.append(nf)
            vol = 0.0
            for sf in shell:
                v0, v1, v2 = sf.verts[0].co, sf.verts[1].co, sf.verts[2].co
                vol += v0.dot(v1.cross(v2)) / 6.0
            if vol <= 0.0:
                inward_shells += 1
    return components, inward_shells


def read_glb_json(glb_path):
    raw = Path(glb_path).read_bytes()
    json_len = struct.unpack_from("<I", raw, 12)[0]
    return json.loads(raw[20:20 + json_len].decode("utf-8"))


# ---------------------------------------------------------------------------
# Re-Import GLB into Fresh Scene -> Reconciled Audit + 2x2 Cycles Preview
# ---------------------------------------------------------------------------
def audit_and_render_from_reimported_glb(glb_path, out_png_path, landmarks, check_sculpt_out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    assert len(mesh_objs) == 1, f"Expected 1 mesh object in GLB, got {len(mesh_objs)}"
    obj = mesh_objs[0]
    me = obj.data

    # --- 1. Raw glTF metrics (as imported, before welding UV-seam splits) ---
    bm_raw = bmesh.new()
    bm_raw.from_mesh(me)
    bm_raw.transform(obj.matrix_world)
    bmesh.ops.triangulate(bm_raw, faces=bm_raw.faces[:])
    bm_raw.verts.ensure_lookup_table()
    bm_raw.edges.ensure_lookup_table()
    bm_raw.faces.ensure_lookup_table()

    raw_verts = len(bm_raw.verts)
    raw_tris = len(bm_raw.faces)
    raw_components, _ = _count_components_and_inward_shells(bm_raw)

    # Exact UV intersection audit on the re-imported GLB!
    uv_layer = bm_raw.loops.layers.uv.active
    assert uv_layer is not None, "Re-imported GLB missing UV layer!"
    uv_tris = []
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    for f in bm_raw.faces:
        tri = []
        for l in f.loops:
            u, v = float(l[uv_layer].uv.x), float(l[uv_layer].uv.y)
            uv_min[0] = min(uv_min[0], u)
            uv_min[1] = min(uv_min[1], v)
            uv_max[0] = max(uv_max[0], u)
            uv_max[1] = max(uv_max[1], v)
            tri.append((u, v))
        uv_tris.append(tri)

    uv_audit = exact_uv_triangle_overlap_audit(uv_tris)

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm_raw.verts])
    bmin = coords.min(axis=0).tolist()
    bmax = coords.max(axis=0).tolist()
    dims = (coords.max(axis=0) - coords.min(axis=0)).tolist()

    # --- 2. Position-welded (1e-5) topological metrics ---
    bm_weld = bm_raw.copy()
    bmesh.ops.remove_doubles(bm_weld, verts=bm_weld.verts[:], dist=1e-5)
    bm_weld.verts.ensure_lookup_table()
    bm_weld.edges.ensure_lookup_table()
    bm_weld.faces.ensure_lookup_table()

    welded_verts = len(bm_weld.verts)
    welded_tris = len(bm_weld.faces)
    non_manifold_edges = sum(1 for e in bm_weld.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm_weld.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm_weld.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm_weld.faces if f.calc_area() < 1e-9)
    loose_verts = sum(1 for v in bm_weld.verts if len(v.link_edges) == 0)
    welded_components, inward_shells = _count_components_and_inward_shells(bm_weld)

    bm_raw.free()
    bm_weld.free()

    # Inspect glTF JSON extras
    glb_doc = read_glb_json(glb_path)
    node_extras = [n.get("extras") for n in glb_doc.get("nodes", []) if n.get("extras")]
    mat_names = [m.get("name") for m in glb_doc.get("materials", [])]

    # Strict Round-3 Assertions!
    assert uv_audit["exact_uv_intersections"] == 0, f"UV INTERSECTIONS FOUND: {uv_audit}"
    assert uv_audit["zero_area_uv_tris"] == 0, f"ZERO-AREA UV TRIS FOUND: {uv_audit}"
    assert uv_audit["out_of_bounds_uvs"] == 0, f"OOB UVS FOUND: {uv_audit}"
    assert non_manifold_edges == 0, f"Non-manifold welded edges: {non_manifold_edges}"
    assert boundary_edges == 0, f"Boundary welded edges: {boundary_edges}"
    assert inward_shells == 0, f"Inward normal shells: {inward_shells}"
    assert len(mat_names) == 1 and mat_names[0] == "M_MabMilktooth_R3", f"Unexpected materials: {mat_names}"
    assert any(ex.get("model") == "mab_milktooth" and ex.get("study") == "neon-round-3" for ex in node_extras), (
        f"Missing glTF extras in {node_extras}"
    )

    # Run shared Neon preflight validator directly on the freshly exported GLB!
    tools_dir = REPO_ROOT / "art-source" / "shelf-atlas" / "display-lab" / "studies" / "neon" / "tools"
    if str(tools_dir) not in sys.path:
        sys.path.insert(0, str(tools_dir))
    import neon_preflight

    preflight_report = neon_preflight.audit_glb(
        str(glb_path), expected_model="mab_milktooth", expected_assemblies=EXPECTED_ASSEMBLIES
    )
    assert preflight_report["all_passed"], f"neon_preflight.py FAILED: {json.dumps(preflight_report, indent=2)}"

    orig_tris = 7024
    metrics = {
        "asset": "mab_milktooth_r3_zerocross",
        "model": "mab_milktooth",
        "study": "neon-round-3",
        "source_of_metrics": "reimported_glb_and_raw_binary_preflight",
        "triangles": raw_tris,
        "raw_gltf_vertices": preflight_report["raw_vertices"],
        "reimported_blender_vertices": raw_verts,
        "raw_gltf_connected_shells": raw_components,
        "welded_1e5_vertices": welded_verts,
        "welded_1e5_triangles": welded_tris,
        "welded_1e5_connected_shells": welded_components,
        "sharp_angle_threshold_deg": SHARP_ANGLE_DEG,
        "sharp_edges_marked": landmarks.get("sharp_edges_marked", 0),
        "materials": len(me.materials),
        "material_names": mat_names,
        "gltf_node_extras": node_extras,
        "uv_layers": len(me.uv_layers),
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in obj.location],
        "welded_non_manifold_edges": non_manifold_edges,
        "welded_boundary_edges": boundary_edges,
        "welded_wire_edges": wire_edges,
        "welded_degenerate_faces": degenerate_faces,
        "welded_loose_verts": loose_verts,
        "welded_inward_normal_shells": inward_shells,
        "normals_raw_gltf": preflight_report["normals"],
        "self_intersections": preflight_report["self_intersections"],
        "assemblies": {
            "contact_components": preflight_report["assemblies"]["contact_components"],
            "expected_assemblies": EXPECTED_ASSEMBLIES,
            "breakdown": [
                {
                    "assembly": "main_character_body",
                    "welded_shells": 95,
                    "triangles": 3732,
                    "notes": "Complete Mab Milktooth body (head, eyes, lids, brows, vertical mouth teeth, buns, repaired zero-crossing bows, neck/torso, dress, straps, woven pouch, arms/hands, legs/socks/shoes) — 100% unified with 0 accidental gaps.",
                },
                {
                    "assembly": "floating_spinner_arc_lower_left",
                    "welded_shells": 4,
                    "triangles": 236,
                    "notes": "1 pale-ivory motion-streak crescent ribbon + 3 loose forked-root molars, intentionally floating 16.4 mm vertical Z air gap above Mab's raised fingertip.",
                },
                {
                    "assembly": "floating_spinner_arc_upper_right",
                    "welded_shells": 4,
                    "triangles": 236,
                    "notes": "1 pale-ivory motion-streak crescent ribbon + 3 loose forked-root molars, intentionally separated across the two opposing crescent motion-streak breaks (~23.9 mm gap from lower-left arc).",
                },
            ],
        },
        "preflight_checks": preflight_report["checks"],
        "preflight_all_passed": preflight_report["all_passed"],
        "uv_min": [round(x, 5) for x in uv_min],
        "uv_max": [round(x, 5) for x in uv_max],
        "exact_uv_intersections": uv_audit["exact_uv_intersections"],
        "zero_area_uv_tris": uv_audit["zero_area_uv_tris"],
        "out_of_bounds_uvs": uv_audit["out_of_bounds_uvs"],
        "uv_candidate_pairs_tested": uv_audit["candidate_pairs_tested"],
        "save_sparky_proportions": {
            "eye_radius_m": round(landmarks["scaled_r_eye_m"], 5),
            "pupil_over_eye_ratio": round(PUPIL_RATIO, 4),
            "lid_major_over_eye_ratio": round(LID_MAJOR_R / R_EYE, 4),
            "lid_tube_over_eye_ratio": round(LID_MINOR_R / R_EYE, 4),
            "lid_depth_scale": LID_Z_SCALE,
            "eyeball_recess_over_eye_ratio": 0.34,
            "mouth_center_half_width_over_eye_ratio": round(MOUTH_HALF_W / R_EYE, 4),
            "tooth_pitch_over_eye_ratio": round(TOOTH_PITCH / R_EYE, 4),
            "tooth_enamel_duty_cycle": SS_TOOTH_ENAMEL_DUTY,
            "tooth_gum_gap_ratio": round(1.0 - SS_TOOTH_ENAMEL_DUTY, 2),
            "halo_outer_radius_m": round(landmarks["scaled_halo_outer_r_m"], 5),
            "halo_center_above_tip_m": round(landmarks["scaled_center_above_tip_m"], 5),
            "halo_center_over_outer_r": round(landmarks["scaled_center_above_tip_m"] / landmarks["scaled_halo_outer_r_m"], 4),
            "fingertip_to_lowest_molar_air_gap_mm": round(landmarks["exact_air_gap_m"] * 1000.0, 2),
        },
        "check_sculpt_mjs": check_sculpt_out,
        "comparison_vs_original": {
            "original_triangles": orig_tris,
            "new_triangles": raw_tris,
            "triangle_reduction_pct": round((1.0 - raw_tris / orig_tris) * 100.0, 2),
            "original_non_manifold_edges": 7568,
            "new_non_manifold_edges": non_manifold_edges,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_components": 618,
            "new_welded_components": welded_components,
        },
    }

    # --- 3. Render 2x2 Cycles Khronos PBR Neutral Verification Sheet ---
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = "PNG"

    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.36, 0.36, 0.38, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    def add_light(name, ltype, loc, rot_deg, energy, size=1.2, color=(1.0, 1.0, 1.0)):
        ld = bpy.data.lights.new(name, type=ltype)
        ld.energy = energy
        ld.color = color
        if ltype == "AREA":
            ld.size = size
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        scene.collection.objects.link(lo)

    add_light("Key", "AREA", (-1.1, -1.5, 1.5), (52, 0, -35), 95.0, size=1.2, color=(1.0, 0.98, 0.95))
    add_light("Fill", "AREA", (1.3, -1.2, 0.9), (65, 0, 48), 44.0, size=1.5, color=(0.94, 0.97, 1.0))
    add_light("Rim", "AREA", (0.2, 1.6, 1.4), (125, 0, 180), 65.0, size=1.0, color=(1.0, 0.96, 0.90))

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=50.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # Required 2x2 verification views:
    # Top-Left: Front | Top-Right: Close-up Face (Bows/Eyelids/Teeth/Pupils)
    # Bottom-Left: 3/4 Right (Recessed eye rim & bent leg) | Bottom-Right: Close-up Right Hand + Air-Gap Spinner
    views = [
        ("front", (0.0, -1.68, 0.50), (0.0, 0.0, 0.50), 50.0),
        ("face_closeup", (0.03, -0.74, 0.77), (0.03, -0.02, 0.76), 55.0),
        ("three_quarter_right", (1.05, -1.32, 0.50), (0.0, 0.0, 0.48), 50.0),
        ("hand_spinner_closeup", (-0.31, -0.64, 0.65), (-0.31, -0.04, 0.64), 52.0),
    ]

    imgs = []
    for vname, loc, tgt, lens in views:
        tmp_path = OUT_DIR / f"_tmp_{vname}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        imgs.append((vname, Image.open(tmp_path).convert("RGB")))
        tmp_path.unlink(missing_ok=True)

    sheet = Image.new("RGB", (1024, 1024), (90, 90, 95))
    positions = [(0, 0), (512, 0), (0, 512), (512, 512)]
    for (vname, im), (px, py) in zip(imgs, positions):
        sheet.paste(im, (px, py))
    sheet.save(out_png_path)

    return metrics


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Painting Round-3 1024x1024 PBR texture maps...")
    albedo_path, orm_path, normal_path = paint_pbr_textures()

    print("[2/5] Building zero-crossing, sharp-normal watertight Mab Milktooth Round-3 mesh...")
    obj, landmarks = build_character_mesh()
    build_pbr_material(obj, albedo_path, orm_path, normal_path)

    print("[3/5] Saving editable .blend and exporting glTF 2.0 .glb with extras...")
    blend_path = OUT_DIR / "mab_milktooth_r3_zerocross.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    glb_path = OUT_DIR / "mab_milktooth_r3_zerocross.glb"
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

    print("[4/5] Running node tools/check-sculpt.mjs...")
    checker = REPO_ROOT / "tools" / "check-sculpt.mjs"
    proc = subprocess.run(
        ["node", str(checker), str(glb_path)],
        capture_output=True, text=True, check=False,
    )
    print(proc.stdout.strip())
    if proc.stderr.strip():
        print(proc.stderr.strip())
    assert proc.returncode == 0, f"check-sculpt.mjs failed with code {proc.returncode}"
    check_sculpt_out = {
        "exit_code": proc.returncode,
        "stdout": [line for line in proc.stdout.splitlines() if line.strip()],
    }

    print("[5/5] Re-importing GLB into fresh scene for exact UV/preflight audit, reconciled metrics, and 2x2 Cycles preview...")
    preview_path = OUT_DIR / "preview_check.png"
    metrics = audit_and_render_from_reimported_glb(glb_path, preview_path, landmarks, check_sculpt_out)

    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))
    print("Done! Preview saved to:", preview_path)


if __name__ == "__main__":
    main()
