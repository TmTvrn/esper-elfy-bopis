#!/usr/bin/env python3
"""
Procedural low-poly Blender builder for Mab Milktooth (mab_milktooth)
Esper Elfy BOPIS Wonder Wheel — Neon Geometry & Materials Study

Produces inside the script's directory:
  - textures/mab_milktooth_albedo.png  (1024x1024 sRGB)
  - textures/mab_milktooth_orm.png     (1024x1024 Non-Color: R=AO, G=Roughness, B=Metallic)
  - textures/mab_milktooth_normal.png  (1024x1024 Non-Color tangent-space OpenGL normal)
  - mab_milktooth_study.blend          (editable Blender source with packed textures & vertex groups)
  - mab_milktooth_study.glb            (glTF 2.0 binary with embedded 1024x1024 PNG PBR maps)
  - metrics.json                       (geometry, UV, manifold, bbox, and original comparison metrics)
  - preview_check.png                  (Cycles render: front + 3/4 + back + face closeup)
"""

import json
import math
import os
import sys
from pathlib import Path

import bpy
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = Path(__file__).resolve().parent
TEX_DIR = OUT_DIR / "textures"
TEX_DIR.mkdir(parents=True, exist_ok=True)

TEX_SIZE = 1024

# ---------------------------------------------------------------------------
# Deterministic non-overlapping UV Atlas layout (all rects strictly in [0, 1]^2)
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
UV_CORD_REGION = (0.756, 0.508, 0.992, 0.744)  # subdivided for pouch rim, straps, waist cord

UV_DRESS = (0.008, 0.228, 0.448, 0.492)
UV_STRAP_L = (0.458, 0.364, 0.512, 0.492)
UV_STRAP_R = (0.458, 0.228, 0.512, 0.356)

UV_BOW_REGION = (0.522, 0.228, 0.768, 0.492)   # 2x5 grid = 10 bow parts
UV_SKIN_REGION = (0.778, 0.228, 0.992, 0.492)  # 4x5 grid = 20 skin parts

UV_ENAMEL_REGION = (0.008, 0.008, 0.452, 0.212)  # 8x7 grid = 56 enamel parts (teeth, buns, halo, clasps, nails)

UV_SOCK_TALL = (0.462, 0.008, 0.606, 0.212)
UV_SOCK_CUFF = (0.614, 0.116, 0.706, 0.212)
UV_SOCK_ANKLE = (0.614, 0.008, 0.706, 0.106)

UV_SHOE_L = (0.716, 0.114, 0.898, 0.212)
UV_SHOE_R = (0.716, 0.008, 0.898, 0.104)

UV_GOLD_L = (0.908, 0.114, 0.992, 0.212)
UV_GOLD_R = (0.908, 0.008, 0.992, 0.104)


def grid_slot(region, cols, rows, idx, pad=0.0025):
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
    def __init__(self, region, cols, rows, pad=0.0022):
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
# Head coordinate mapping shared by 3D sculpt and 2D texture painter
# ---------------------------------------------------------------------------
def head_theta_from_u(u_norm):
    """Non-uniform azimuth mapping: concentrates resolution near front midline (u=0.5, theta=0)."""
    # s in [-1, 1], front is s=0, back seam is s=+-1
    s = 2.0 * u_norm - 1.0
    # Smooth cubic warp: derivative at s=0 is 0.42 (high front density), at s=+-1 is ~1.58
    warped = 0.42 * s + 0.58 * (s ** 3)
    return warped * math.pi


def head_canyon_profile(s_z):
    """Vertical envelope of the mouth canyon along s_z = sin(phi) in [-1, 1]."""
    # Active from s_z = -0.84 (chin) to +0.86 (top cleft)
    if s_z <= -0.84 or s_z >= 0.86:
        return 0.0
    t = (s_z + 0.84) / 1.70  # 0..1
    # Smooth bell, wide in the center, sharply tapered at ends
    return math.sin(math.pi * t) ** 0.78


def head_surface_local(theta, phi):
    """Evaluate local head position (lx, ly, lz) for azimuth theta in [-pi, pi] and elevation phi in [-pi/2, pi/2]."""
    s_z = math.sin(phi)
    c_z = math.cos(phi)

    # Heart-shaped plump porcelain head dimensions
    rx = 0.168
    ry = 0.146
    rz = 0.184

    # Wider upper cheeks/temples, tapering gently to a rounded chin
    width_scale = 1.0 + 0.17 * s_z - 0.13 * (s_z ** 2)
    depth_scale = 1.0 + 0.05 * s_z - 0.08 * (s_z ** 2)

    lx = rx * width_scale * c_z * math.sin(theta)
    ly = -ry * depth_scale * c_z * math.cos(theta)  # theta=0 -> -Y (front)
    lz = rz * s_z

    # Subtle heart-cleft dip at the very top center between upper lobes
    if s_z > 0.35:
        cleft = 0.022 * ((s_z - 0.35) / 0.65) ** 1.6 * math.exp(-((theta / 0.38) ** 2))
        lz -= cleft

    # Subtle plump upper-lobe fullness at top-left & top-right
    lobe = 0.014 * max(0.0, s_z) * math.exp(-((abs(theta) - 0.85) ** 2) / 0.32)
    lx += math.copysign(lobe * 0.7, theta) if abs(theta) > 1e-6 else 0.0
    lz += lobe * 0.5

    # Subtle orbital depression around eye centers (theta ~ +-0.48, s_z ~ -0.10)
    for sign in (-1.0, 1.0):
        dt = theta - sign * 0.46
        ds = s_z - (-0.11)
        d2 = (dt / 0.23) ** 2 + (ds / 0.25) ** 2
        if d2 < 2.5:
            ly += 0.011 * math.exp(-d2 * 1.4)

    # Recessed vertical gum canyon right down the front centerline (theta ~ 0)
    env = head_canyon_profile(s_z)
    if env > 0.0 and abs(theta) < 0.48:
        w_canyon = 0.155 * env + 0.022
        at = abs(theta)
        if at < w_canyon:
            # Smooth deep U/V canyon recessed into +Y
            q = at / max(w_canyon, 1e-5)
            recess = (1.0 - q * q) ** 1.15
            ly += 0.056 * env * recess
        else:
            # Raised fleshy pink gum/lip rim bordering the canyon
            rim_d = (at - w_canyon) / 0.115
            if rim_d < 2.2:
                rim = math.exp(-((rim_d - 0.45) ** 2) / 0.42)
                ly -= 0.0085 * env * rim

    return Vector((lx, ly, lz))


# ---------------------------------------------------------------------------
# Watertight BMesh Geometry Helpers (every primitive is closed manifold + clean UVs)
# ---------------------------------------------------------------------------
class MeshBuilder:
    def __init__(self):
        self.bm = bmesh.new()
        self.uv_layer = self.bm.loops.layers.uv.new("UVMap")
        self.part_verts = {}  # part_name -> set of BMVert

    def _register(self, part_name, verts):
        s = self.part_verts.setdefault(part_name, set())
        s.update(verts)

    def _add_face_uv(self, verts, uvs):
        try:
            f = self.bm.faces.new(verts)
        except ValueError:
            return None
        for loop, uv in zip(f.loops, uvs):
            loop[self.uv_layer].uv = uv
        return f

    def add_parametric_sphere(self, part_name, eval_fn, segs, rings, uv_rect, xform=None,
                              u_fn=None, cap_uv_inset=0.0):
        """
        Closed manifold UV-sphere with poles at j=0 (south) and j=rings (north).
        Every triangle gets non-overlapping UVs inside uv_rect.
        eval_fn(u_norm, v_norm) -> Vector
        """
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

        # South cap triangles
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

        # Middle quad bands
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

        # North cap triangles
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
        Closed manifold eyeball oriented so local -Y is the front gaze axis.
        Front hemisphere maps cleanly via azimuthal projection onto the upper square of uv_rect
        so painted circular pupils/irises have zero polar distortion and zero UV overlap.
        Back hemisphere maps cleanly onto the lower strip of uv_rect.
        """
        u0, v0, u1, v1 = uv_rect
        # Split uv_rect vertically: upper square = front hemisphere, lower strip = back hemisphere
        w = u1 - u0
        v_split = v1 - w  # exact square at top!
        if v_split < v0 + 0.02:
            v_split = 0.5 * (v0 + v1)
        uc = 0.5 * (u0 + u1)
        vc = 0.5 * (v_split + v1)
        r_uv = 0.47 * min(u1 - u0, v1 - v_split)

        # Rings from front pole (alpha=0) to back pole (alpha=pi)
        # Ensure equator is an exact ring index
        front_rings = max(3, rings // 2)
        back_rings = max(2, rings - front_rings)
        total_rings = front_rings + back_rings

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
                # beta=0 -> +X, beta=pi/2 -> +Z
                p = Vector((radius * sa * math.cos(beta), -radius * ca, radius * sa * math.sin(beta)))
                row.append(self.bm.verts.new(xform @ p))
            ring_verts.append(row)

        all_v = [v_front, v_back] + [v for row in ring_verts for v in row]
        self._register(part_name, all_v)

        def front_uv(alpha, beta):
            rr = (alpha / (0.5 * math.pi)) * r_uv
            return (uc + rr * math.cos(beta), vc + rr * math.sin(beta))

        # Front cap (alpha=0 -> ring 0)
        a0 = alphas[0]
        for i in range(segs):
            i2 = (i + 1) % segs
            b1 = (i / segs) * 2.0 * math.pi
            b2 = ((i + 1) / segs) * 2.0 * math.pi
            self._add_face_uv(
                [v_front, ring_verts[0][i], ring_verts[0][i2]],
                [(uc, vc), front_uv(a0, b1), front_uv(a0, b2)],
            )

        # Front hemisphere quads (up to equator at index front_rings - 1)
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

        # Back hemisphere mapped cleanly to lower rectangle [u0, u1] x [v0, v_split - 0.004]
        bv0 = v0
        bv1 = v_split - 0.004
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

        # Back pole cap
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
        """Closed manifold torus in local XY plane (ring around Z) transformed by xform."""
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
                       scale_xy=None, close_ends=True, profile_fn=None):
        """
        Closed manifold swept tube along 3D polyline `points` using parallel transport frames.
        radii: list of float radii (same len as points)
        scale_xy: optional list of (sx, sy) elliptical cross-section scales
        profile_fn(k, angle) -> radius multiplier (for pleats, ribs, etc.)
        UVs are strictly non-overlapping (caps occupy dedicated tiny top/bottom strips).
        """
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

        # Compute parallel transport frames along curve
        tangents = []
        for k in range(n):
            if k == 0:
                t = (pts[1] - pts[0]).normalized()
            elif k == n - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = (pts[k + 1] - pts[k - 1]).normalized()
            tangents.append(t)

        # Initial normal
        ref = Vector((0.0, -1.0, 0.0))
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
            # Re-orthogonalize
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

        # Side quads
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
            # Slightly rounded end caps to avoid razor-flat pinching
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
                # Bottom cap in [v0, sv0]
                self._add_face_uv(
                    [v_start, rings[0][i2], rings[0][i]],
                    [(um, v0), (ub, sv0), (ua, sv0)],
                )
                # Top cap in [sv1, v1]
                self._add_face_uv(
                    [rings[-1][i], rings[-1][i2], v_end],
                    [(ua, sv1), (ub, sv1), (um, v1)],
                )

        self._register(part_name, all_v)

    def add_chamfered_tooth_block(self, part_name, size_xyz, uv_rect, xform, taper_front=0.86):
        """
        Clean closed 12-triangle sculpted square enamel milk tooth block.
        Local coords: X=width, Y=depth (-Y=protruding front crown, +Y=gum root), Z=height.
        UVs unwrapped as a non-overlapping 6-face net inside uv_rect!
        """
        sx, sy, sz = size_xyz
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        tx, tz = hx * taper_front, hz * taper_front

        # 8 corners: 0..3 back (+hy), 4..7 front (-hy, slightly tapered/rounded)
        coords = [
            Vector((-hx, +hy, -hz)),  # 0 back BL
            Vector((+hx, +hy, -hz)),  # 1 back BR
            Vector((+hx, +hy, +hz)),  # 2 back TR
            Vector((-hx, +hy, +hz)),  # 3 back TL
            Vector((-tx, -hy, -tz)),  # 4 front BL
            Vector((+tx, -hy, -tz)),  # 5 front BR
            Vector((+tx, -hy, +tz)),  # 6 front TR
            Vector((-tx, -hy, +tz)),  # 7 front TL
        ]
        vs = [self.bm.verts.new(xform @ p) for p in coords]
        self._register(part_name, vs)

        # Unwrap 6 faces into a clean non-overlapping 3x2 grid inside uv_rect
        # Front crown gets the brightest top-center area (v near v1 = enamel white, v near v0 = root warm)
        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        def box(col, row):
            x0 = u0 + (col / 3.0) * du + 0.0004
            x1 = u0 + ((col + 1) / 3.0) * du - 0.0004
            y0 = v0 + (row / 2.0) * dv + 0.0004
            y1 = v0 + ((row + 1) / 2.0) * dv - 0.0004
            return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

        # Outward CCW winding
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
        Single continuous watertight manifold molar tooth with chunky rounded 2-cusp crown
        (+Z local = outer crown tip) and TWO forked pointed roots (-Z local = pointing inward).
        Zero intersecting geometry, ~44 triangles, non-overlapping UVs.
        """
        # Crown grid: 2 quads wide along X (indices 0,1,2), 1 quad thick along Y (front/back)
        # Layers in Z:
        #   z_top   = +0.62 (crown cusps with tiny middle dip)
        #   z_mid   = +0.25 (widest chunky crown belly)
        #   z_neck  = -0.05 (tooth gumline constriction)
        #   Left root extends from left quad of z_neck down to z_root_mid (-0.52) and tip (-0.95)
        #   Right root extends from right quad of z_neck down to z_root_mid (-0.52) and tip (-0.95)
        s = scale

        def v(x, y, z):
            return self.bm.verts.new(xform @ Vector((x * s, y * s, z * s)))

        # Build 3 rings of 6 verts around the crown perimeter (indices 0..5 CCW viewed from +Z):
        # 0: (-x, -y), 1: (0, -y), 2: (+x, -y), 3: (+x, +y), 4: (0, +y), 5: (-x, +y)
        def crown_ring(wx, wy, z, mid_pinch=1.0, z_center_dip=0.0):
            return [
                v(-wx, -wy * 0.85, z),
                v(0.0, -wy * mid_pinch, z - z_center_dip),
                v(+wx, -wy * 0.85, z),
                v(+wx, +wy * 0.85, z),
                v(0.0, +wy * mid_pinch, z - z_center_dip),
                v(-wx, +wy * 0.85, z),
            ]

        r_neck = crown_ring(0.52, 0.36, -0.04, mid_pinch=0.88)
        r_mid = crown_ring(0.64, 0.46, +0.28, mid_pinch=0.96)
        r_top = crown_ring(0.48, 0.32, +0.58, mid_pinch=0.85, z_center_dip=0.07)

        # Left root ring (4 verts around left side, splaying slightly outward-inward)
        lr_mid = [
            v(-0.46, -0.22, -0.46),
            v(-0.14, -0.20, -0.44),
            v(-0.14, +0.20, -0.44),
            v(-0.46, +0.22, -0.46),
        ]
        lr_tip = v(-0.36, 0.0, -0.92)

        # Right root ring (4 verts around right side)
        rr_mid = [
            v(+0.14, -0.20, -0.44),
            v(+0.46, -0.22, -0.46),
            v(+0.46, +0.22, -0.46),
            v(+0.14, +0.20, -0.44),
        ]
        rr_tip = v(+0.36, 0.0, -0.92)

        all_v = r_neck + r_mid + r_top + lr_mid + [lr_tip] + rr_mid + [rr_tip]
        self._register(part_name, all_v)

        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        # Allocate clean non-overlapping UV strips:
        # Crown sides: v in [v0+0.42*dv, v0+0.82*dv]
        # Crown top (2 quads): v in [v0+0.84*dv, v1]
        # Left root: u in [u0, u0+0.48*du], v in [v0, v0+0.40*dv]
        # Right root: u in [u0+0.52*du, u1], v in [v0, v0+0.40*dv]

        # Crown side bands (neck->mid and mid->top)
        for band, (ra, rb, va, vb) in enumerate([
            (r_neck, r_mid, v0 + 0.42 * dv, v0 + 0.62 * dv),
            (r_mid, r_top, v0 + 0.62 * dv, v0 + 0.82 * dv),
        ]):
            for i in range(6):
                i2 = (i + 1) % 6
                ua = u0 + (i / 6.0) * du
                ub = u0 + ((i + 1) / 6.0) * du
                self._add_face_uv(
                    [ra[i], ra[i2], rb[i2], rb[i]],
                    [(ua, va), (ub, va), (ub, vb), (ua, vb)],
                )

        # Crown top (2 quads: left cusp 0-1-4-5, right cusp 1-2-3-4)
        tv0, tv1 = v0 + 0.84 * dv, v1
        self._add_face_uv(
            [r_top[0], r_top[1], r_top[4], r_top[5]],
            [(u0, tv0), (u0 + 0.48 * du, tv0), (u0 + 0.48 * du, tv1), (u0, tv1)],
        )
        self._add_face_uv(
            [r_top[1], r_top[2], r_top[3], r_top[4]],
            [(u0 + 0.52 * du, tv0), (u1, tv0), (u1, tv1), (u0 + 0.52 * du, tv1)],
        )

        # Left root base connects to neck left quad: [r_neck[0], r_neck[1], r_neck[4], r_neck[5]]
        # Note outward normal points OUTWARD from root (so stepping around [0, 1, 4, 5] downward)
        l_base = [r_neck[0], r_neck[1], r_neck[4], r_neck[5]]
        lu0, lu1 = u0, u0 + 0.46 * du
        ldu = lu1 - lu0
        for i in range(4):
            i2 = (i + 1) % 4
            ua = lu0 + (i / 4.0) * ldu
            ub = lu0 + ((i + 1) / 4.0) * ldu
            um = 0.5 * (ua + ub)
            # Quad neck -> mid
            self._add_face_uv(
                [l_base[i2], l_base[i], lr_mid[i], lr_mid[i2]],
                [(ub, v0 + 0.40 * dv), (ua, v0 + 0.40 * dv), (ua, v0 + 0.20 * dv), (ub, v0 + 0.20 * dv)],
            )
            # Tri mid -> tip
            self._add_face_uv(
                [lr_mid[i2], lr_mid[i], lr_tip],
                [(ub, v0 + 0.20 * dv), (ua, v0 + 0.20 * dv), (um, v0)],
            )

        # Right root base connects to neck right quad: [r_neck[1], r_neck[2], r_neck[3], r_neck[4]]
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
                         notched_tip=False):
        """
        Closed watertight thick ribbon strip following `spine_pts` (flat in local X-Z / ribbon plane).
        If notched_tip=True, the final tip forms a frayed/notched V-swallowtail!
        """
        n = len(spine_pts)
        pts = [Vector(p) for p in spine_pts]
        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0

        def xf(p):
            return xform @ p if xform is not None else p

        # Build rectangular 4-vert cross-sections along spine:
        # 0: (-w, -th), 1: (+w, -th), 2: (+w, +th), 3: (-w, +th)
        rings = []
        for k in range(n):
            if k == 0:
                t = (pts[1] - pts[0]).normalized()
            elif k == n - 1:
                t = (pts[-1] - pts[-2]).normalized()
            else:
                t = (pts[k + 1] - pts[k - 1]).normalized()
            # Keep ribbon facing roughly -Y (front)
            fwd = Vector((0.0, -1.0, 0.0))
            if abs(t.dot(fwd)) > 0.9:
                fwd = Vector((1.0, 0.0, 0.0))
            side = t.cross(fwd).normalized()
            normal = side.cross(t).normalized()
            hw = widths[k] * 0.5
            ht = thickness * 0.5
            row = [
                self.bm.verts.new(xf(pts[k] - side * hw - normal * ht)),
                self.bm.verts.new(xf(pts[k] + side * hw - normal * ht)),
                self.bm.verts.new(xf(pts[k] + side * hw + normal * ht)),
                self.bm.verts.new(xf(pts[k] - side * hw + normal * ht)),
            ]
            rings.append(row)

        all_v = [v for row in rings for v in row]

        sv0 = v0 + 0.08 * dv
        sv1 = v1 - 0.08 * dv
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
        self._add_face_uv(
            [rings[0][3], rings[0][2], rings[0][1], rings[0][0]],
            [(u0, v0), (u0 + 0.5 * du, v0), (u0 + 0.5 * du, sv0), (u0, sv0)],
        )

        # End cap (optionally notched swallowtail V-cut!)
        if notched_tip:
            t_end = (pts[-1] - pts[-2]).normalized()
            fwd = Vector((0.0, -1.0, 0.0))
            side = t_end.cross(fwd).normalized()
            normal = side.cross(t_end).normalized()
            hw = widths[-1] * 0.5
            ht = thickness * 0.5
            ext = hw * 0.85
            # Left prong tip & right prong tip & center V-notch
            p_notch = pts[-1] - t_end * (hw * 0.35)
            vn_f = self.bm.verts.new(xf(p_notch - normal * ht))
            vn_b = self.bm.verts.new(xf(p_notch + normal * ht))
            vl_tip = self.bm.verts.new(xf(pts[-1] - side * (hw * 0.95) + t_end * ext))
            vr_tip = self.bm.verts.new(xf(pts[-1] + side * (hw * 0.95) + t_end * ext))
            all_v.extend([vn_f, vn_b, vl_tip, vr_tip])

            r = rings[-1]  # 0=(-w,-t), 1=(+w,-t), 2=(+w,+t), 3=(-w,+t)
            # Bridge the end-ring front/back edges (0->1 and 2->3) cleanly into the V-notch vertices
            self._add_face_uv([r[0], r[1], vn_f], [(u0 + 0.25 * du, sv1), (u0 + 0.55 * du, sv1), (u0 + 0.40 * du, sv1 + 0.35 * (v1 - sv1))])
            self._add_face_uv([r[2], r[3], vn_b], [(u0 + 0.65 * du, sv1), (u0 + 0.90 * du, sv1), (u0 + 0.77 * du, sv1 + 0.35 * (v1 - sv1))])
            # Left prong (4 tris closed around r[0], r[3], vn_f, vn_b, vl_tip)
            self._add_face_uv([r[0], vn_f, vl_tip], [(u0, sv1), (u0 + 0.20 * du, sv1), (u0 + 0.10 * du, v1)])
            self._add_face_uv([vn_b, r[3], vl_tip], [(u0 + 0.20 * du, sv1), (u0 + 0.36 * du, sv1), (u0 + 0.28 * du, v1)])
            self._add_face_uv([r[3], r[0], vl_tip], [(u0 + 0.36 * du, sv1), (u0 + 0.44 * du, sv1), (u0 + 0.40 * du, v1)])
            self._add_face_uv([vn_f, vn_b, vl_tip], [(u0 + 0.44 * du, sv1), (u0 + 0.50 * du, sv1), (u0 + 0.47 * du, v1)])
            # Right prong (4 tris closed around r[1], r[2], vn_f, vn_b, vr_tip)
            self._add_face_uv([vn_f, r[1], vr_tip], [(u0 + 0.52 * du, sv1), (u0 + 0.68 * du, sv1), (u0 + 0.60 * du, v1)])
            self._add_face_uv([r[2], vn_b, vr_tip], [(u0 + 0.68 * du, sv1), (u0 + 0.84 * du, sv1), (u0 + 0.76 * du, v1)])
            self._add_face_uv([r[1], r[2], vr_tip], [(u0 + 0.84 * du, sv1), (u0 + 0.92 * du, sv1), (u0 + 0.88 * du, v1)])
            self._add_face_uv([vn_b, vn_f, vr_tip], [(u0 + 0.92 * du, sv1), (u1, sv1), (u0 + 0.96 * du, v1)])
        else:
            self._add_face_uv(
                [rings[-1][0], rings[-1][1], rings[-1][2], rings[-1][3]],
                [(u0, sv1), (u0 + 0.5 * du, sv1), (u0 + 0.5 * du, v1), (u0, v1)],
            )

        self._register(part_name, all_v)

    def add_mary_jane_shoe(self, part_name, uv_rect, xform):
        """
        Closed manifold glossy Mary Jane shoe with flat sole strictly at local Z = 0.0,
        plump rounded toe box (-Y), contoured heel (+Y), and scooped Mary Jane opening on top.
        """
        # Parametric closed shoe shell along 6 longitudinal stations (heel to toe)
        # Cross section at each station has 10 verts around perimeter: flat bottom at z=0!
        # Local Y: heel at +0.048, toe at -0.068 (length = 0.116), width ~0.064, height ~0.052
        stations = [
            # (y, half_w, z_top, z_vamp_dip)
            (+0.046, 0.021, 0.044, 0.000),  # back heel
            (+0.028, 0.028, 0.048, 0.012),  # heel collar
            (+0.004, 0.030, 0.046, 0.018),  # instep opening (scooped!)
            (-0.022, 0.032, 0.044, 0.010),  # vamp lip
            (-0.046, 0.031, 0.039, 0.000),  # rounded toe box
            (-0.064, 0.021, 0.025, 0.000),  # toe tip
        ]
        segs = 8  # around cross-section
        u0, v0, u1, v1 = uv_rect
        du, dv = u1 - u0, v1 - v0
        cap_h = 0.09 * dv
        sv0, sv1 = v0 + cap_h, v1 - cap_h
        sdv = sv1 - sv0

        rings = []
        for y, hw, zt, dip in stations:
            row = []
            for i in range(segs):
                # ang=0 -> bottom center, ang=pi/2 -> +X side, ang=pi -> top center, ang=3pi/2 -> -X side
                ang = (i / segs) * 2.0 * math.pi
                sa = math.sin(ang)
                ca = math.cos(ang)
                x = hw * sa
                if ca > 0.35:
                    # Strictly flat sole at z = 0.0!
                    z = 0.0
                else:
                    # Smooth rounded upper wall and top
                    t_up = (0.35 - ca) / 1.35  # 0 at sole edge -> 1 at top center
                    z = zt * (t_up ** 0.72)
                    # Scoop Mary Jane vamp opening near top center (ca < -0.5)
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

        # Back heel cap & front toe cap (both closed cleanly with pole vertex)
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
# Assemble Complete Mab Milktooth Character
# ---------------------------------------------------------------------------
def build_character_mesh():
    mb = MeshBuilder()

    enamel_slots = SlotAllocator(UV_ENAMEL_REGION, cols=8, rows=7, pad=0.0020)
    skin_slots = SlotAllocator(UV_SKIN_REGION, cols=4, rows=5, pad=0.0020)
    bow_slots = SlotAllocator(UV_BOW_REGION, cols=2, rows=5, pad=0.0022)
    cord_slots = SlotAllocator(UV_CORD_REGION, cols=2, rows=4, pad=0.0025)

    # -----------------------------------------------------------------------
    # 1. HEAD (Tilted heart-shaped antique porcelain head with recessed vertical gum canyon)
    # -----------------------------------------------------------------------
    head_pos = Vector((0.044, -0.004, 0.770))
    head_tilt = Matrix.Rotation(math.radians(15.5), 4, 'Y')
    head_xf = Matrix.Translation(head_pos) @ head_tilt

    def eval_head(u_norm, v_norm):
        theta = head_theta_from_u(u_norm)
        phi = (v_norm - 0.5) * math.pi
        return head_surface_local(theta, phi)

    mb.add_parametric_sphere(
        "head", eval_head, segs=22, rings=12, uv_rect=UV_HEAD, xform=head_xf
    )

    # -----------------------------------------------------------------------
    # 2. INDIVIDUAL SCULPTED SQUARE MILK-TEETH (9 pairs = 18 teeth in vertical gum canyon)
    # -----------------------------------------------------------------------
    n_pairs = 9
    for k in range(n_pairs):
        t = (k + 0.5) / n_pairs
        s_z = -0.68 + 1.36 * t
        phi = math.asin(max(-0.98, min(0.98, s_z)))
        env = head_canyon_profile(s_z)
        w_canyon = 0.155 * env + 0.022

        # Graduate tooth dimensions: chunky in middle, smaller at chin & crown
        size_factor = 0.58 + 0.44 * math.sin(math.pi * t) ** 0.72
        tw = 0.0155 * size_factor
        td = 0.0245 * size_factor
        th = 0.0205 * size_factor

        for side_idx, sign in enumerate((-1.0, 1.0)):
            theta_rim = sign * (w_canyon * 0.84)
            p_rim = head_surface_local(theta_rim, phi)
            # Seat tooth root cleanly into the pink gum rim, exposing gleaming crown into dark canyon
            p_tooth = p_rim + Vector((-sign * tw * 0.18, -0.004 * env, 0.0))

            yaw = -sign * math.radians(14.0)
            pitch = -phi * 0.55
            rot_tooth = Euler((pitch, 0.0, yaw), 'XYZ').to_matrix().to_4x4()
            tooth_xf = head_xf @ Matrix.Translation(p_tooth) @ rot_tooth

            mb.add_chamfered_tooth_block(
                "mouth_teeth", (tw, td, th), enamel_slots.next(), tooth_xf, taper_front=0.84
            )

    # -----------------------------------------------------------------------
    # 3. PROTRUDING MINT-GREEN EYES + FLESHY PINK EYELID RINGS + ARCHED EYEBROWS
    # -----------------------------------------------------------------------
    eye_specs = [
        ("eye_L", -1.0, Vector((-0.075, -0.118, -0.020)), UV_EYE_L, UV_LID_L, UV_BROW_L),
        ("eye_R", +1.0, Vector((+0.075, -0.118, -0.020)), UV_EYE_R, UV_LID_R, UV_BROW_R),
    ]
    for ename, sign, epos, uv_eye, uv_lid, uv_brow in eye_specs:
        # Soulful forward gaze (just 5 deg natural follow)
        eye_rot = Euler((math.radians(-3.0), 0.0, sign * math.radians(-5.5)), 'XYZ').to_matrix().to_4x4()
        eye_xf = head_xf @ Matrix.Translation(epos) @ eye_rot

        mb.add_eyeball(ename, radius=0.041, segs=12, rings=6, uv_rect=uv_eye, xform=eye_xf)

        # Fleshy pink eyelid ring angled to match face curvature so FULL 360-deg rim frames the eye!
        lid_rot = Euler((math.radians(92.0), 0.0, sign * math.radians(-16.0)), 'XYZ').to_matrix().to_4x4()
        lid_xf = head_xf @ Matrix.Translation(epos + Vector((sign * 0.002, 0.002, 0.001))) @ lid_rot
        mb.add_torus(
            "eyelids", major_r=0.0425, minor_r=0.0110, major_segs=12, minor_segs=4,
            uv_rect=uv_lid, xform=lid_xf, minor_scale_z=1.18
        )

        # Arched pale ivory eyebrow sitting cleanly ON the porcelain forehead above each eye!
        brow_pts = []
        brow_rads = []
        for bi in range(5):
            bt = bi / 4.0
            th_b = sign * (0.30 + 0.38 * bt)
            sz_b = 0.22 + 0.14 * math.sin(math.pi * bt) - 0.04 * bt
            ph_b = math.asin(max(-0.95, min(0.95, sz_b)))
            p_surf = head_surface_local(th_b, ph_b)
            # Nudge proud of forehead surface along outward normal
            out_dir = Vector((math.sin(th_b), -math.cos(th_b), 0.25)).normalized()
            brow_pts.append(p_surf + out_dir * 0.0065)
            brow_rads.append(0.0062 + 0.0042 * math.sin(math.pi * bt))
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
        mb.add_parametric_sphere("buns", eval_bun, segs=8, rings=4, uv_rect=enamel_slots.next(), xform=bun_xf)

        # Place bow knot cleanly in world space (anchored to bun base) so tails drape naturally with gravity!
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

        # Two fuller rounded satin ribbon loops
        for lsign in (-1.0, 1.0):
            loop_pts = [
                Vector((0.0, 0.0, 0.0)),
                Vector((lsign * 0.026, -0.010, 0.022)),
                Vector((lsign * 0.056, -0.004, 0.014)),
                Vector((lsign * 0.044, +0.004, -0.010)),
                Vector((0.0, 0.0, -0.004)),
            ]
            loop_w = [0.011, 0.028, 0.036, 0.024, 0.011]
            mb.add_ribbon_strip("bows", loop_pts, loop_w, thickness=0.006,
                                uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=False)

        # Two graceful draping frayed/notched ribbon tails sweeping outward & DOWN with gravity!
        tail1_pts = [
            Vector((sign * 0.006, -0.005, -0.006)),
            Vector((sign * 0.068, -0.006, -0.028)),
            Vector((sign * 0.118, +0.004, -0.088)),
        ]
        tail1_w = [0.013, 0.024, 0.032]
        mb.add_ribbon_strip("bows", tail1_pts, tail1_w, thickness=0.0045,
                            uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=True)

        tail2_pts = [
            Vector((sign * 0.004, +0.004, -0.008)),
            Vector((sign * 0.048, +0.008, -0.068)),
            Vector((sign * 0.082, +0.016, -0.148)),
        ]
        tail2_w = [0.012, 0.022, 0.028]
        mb.add_ribbon_strip("bows", tail2_pts, tail2_w, thickness=0.0045,
                            uv_rect=bow_slots.next(), xform=bow_xf, notched_tip=True)

    # -----------------------------------------------------------------------
    # 5. NECK & UPPER TORSO / SHOULDERS (Continuous closed pink flesh)
    # -----------------------------------------------------------------------
    neck_pts = [
        Vector((0.006, -0.002, 0.620)),
        Vector((0.004, -0.001, 0.585)),
        Vector((0.002, +0.001, 0.552)),
        Vector((0.000, +0.004, 0.518)),
        Vector((0.000, +0.005, 0.455)),
    ]
    neck_rads = [0.028, 0.024, 0.030, 0.062, 0.054]
    neck_sxy = [(0.92, 1.05), (0.90, 1.00), (0.82, 1.25), (0.62, 1.32), (0.72, 1.15)]
    mb.add_swept_tube("neck_torso", neck_pts, neck_rads, segs=8,
                      uv_rect=skin_slots.next(), scale_xy=neck_sxy)

    # -----------------------------------------------------------------------
    # 6. PALE YELLOW PLEATED SLIP DRESS + SHOULDER STRAPS + TOOTH BUTTON CLASPS
    # -----------------------------------------------------------------------
    dress_pts = [
        Vector((0.000, +0.005, 0.518)),
        Vector((0.000, +0.005, 0.468)),
        Vector((0.000, +0.006, 0.422)),
        Vector((0.000, +0.005, 0.352)),
        Vector((0.000, +0.004, 0.278)),
    ]
    dress_rads = [0.060, 0.064, 0.060, 0.102, 0.132]
    dress_sxy = [(0.76, 1.12), (0.78, 1.12), (0.80, 1.08), (0.80, 1.08), (0.80, 1.08)]

    def dress_pleats(k, ang):
        if k <= 1:
            return 1.0
        amp = 0.03 + 0.078 * ((k - 1) / 3.0)
        return 1.0 + amp * math.sin(8.0 * ang)

    mb.add_swept_tube("dress", dress_pts, dress_rads, segs=16, uv_rect=UV_DRESS,
                      scale_xy=dress_sxy, profile_fn=dress_pleats)

    for sign, uv_strap in ((-1.0, UV_STRAP_L), (+1.0, UV_STRAP_R)):
        strap_pts = [
            Vector((sign * 0.048, -0.046, 0.488)),
            Vector((sign * 0.058, -0.036, 0.530)),
            Vector((sign * 0.058, +0.002, 0.544)),
            Vector((sign * 0.054, +0.042, 0.496)),
        ]
        mb.add_ribbon_strip("straps_clasps", strap_pts, [0.015] * 4, thickness=0.005,
                            uv_rect=uv_strap, notched_tip=False)

        clasp_pos = Vector((sign * 0.056, -0.045, 0.522))
        clasp_rot = Euler((math.radians(15.0), 0.0, sign * math.radians(-12.0)), 'XYZ').to_matrix().to_4x4()
        mb.add_chamfered_tooth_block(
            "straps_clasps", (0.024, 0.014, 0.024), enamel_slots.next(),
            Matrix.Translation(clasp_pos) @ clasp_rot, taper_front=0.88
        )

    waist_xf = Matrix.Translation(Vector((0.0, 0.006, 0.425))) @ Matrix.Diagonal((1.09, 0.82, 1.0, 1.0))
    mb.add_torus("waist_cord", major_r=0.062, minor_r=0.0065, major_segs=10, minor_segs=4,
                 uv_rect=cord_slots.next(), xform=waist_xf)

    cord_loop_pts = [
        Vector((-0.068, -0.005, 0.425)),
        Vector((-0.106, -0.010, 0.436)),
        Vector((-0.118, -0.004, 0.416)),
        Vector((-0.070, +0.002, 0.418)),
    ]
    mb.add_swept_tube("waist_cord", cord_loop_pts, [0.0055] * 4, segs=4, uv_rect=cord_slots.next())

    cord_tail_pts = [
        Vector((-0.072, -0.008, 0.418)),
        Vector((-0.098, -0.012, 0.386)),
        Vector((-0.118, -0.010, 0.348)),
    ]
    mb.add_swept_tube("waist_cord", cord_tail_pts, [0.0052, 0.0048, 0.0040], segs=4, uv_rect=cord_slots.next())

    # -----------------------------------------------------------------------
    # 7. WOVEN CREAM NET POUCH PACKED WITH TINY SCULPTED MILK-TEETH
    # -----------------------------------------------------------------------
    pouch_center = Vector((0.020, -0.086, 0.346))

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

    pouch_xf = Matrix.Translation(pouch_center) @ Euler((math.radians(8.0), math.radians(-5.0), math.radians(-6.0)), 'XYZ').to_matrix().to_4x4()
    mb.add_parametric_sphere("pouch", eval_pouch, segs=10, rings=6, uv_rect=UV_POUCH, xform=pouch_xf)

    rim_xf = pouch_xf @ Matrix.Translation(Vector((0.0, 0.002, 0.048))) @ Matrix.Diagonal((1.0, 0.65, 1.0, 1.0))
    mb.add_torus("pouch_trim", major_r=0.052, minor_r=0.0065, major_segs=10, minor_segs=4,
                 uv_rect=cord_slots.next(), xform=rim_xf)

    for sign, p_end in ((-1.0, Vector((-0.052, -0.046, 0.514))), (+1.0, Vector((+0.056, -0.045, 0.512)))):
        c_pts = [
            pouch_xf @ Vector((sign * 0.048, 0.000, 0.050)),
            Vector((sign * 0.050 + 0.006, -0.068, 0.456)),
            p_end,
        ]
        mb.add_swept_tube("pouch_trim", c_pts, [0.0052, 0.0048, 0.0048], segs=4, uv_rect=cord_slots.next())

    pouch_tooth_offsets = [
        (-0.028, -0.018, +0.040, 20, 12, -15),
        (-0.004, -0.022, +0.044, -10, 22, 8),
        (+0.022, -0.018, +0.041, 15, -18, 20),
        (-0.030, -0.038, +0.008, 30, 10, -25),
        (-0.002, -0.042, +0.004, -18, -12, 12),
        (+0.028, -0.038, +0.006, 25, -22, -10),
        (-0.015, -0.039, -0.024, 35, 15, 18),
        (+0.016, -0.038, -0.022, -22, -28, -14),
    ]
    for ox, oy, oz, rx, ry, rz in pouch_tooth_offsets:
        t_xf = pouch_xf @ Matrix.Translation(Vector((ox, oy, oz))) @ Euler(
            (math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ'
        ).to_matrix().to_4x4()
        mb.add_chamfered_tooth_block(
            "pouch_teeth", (0.019, 0.016, 0.019), enamel_slots.next(), t_xf, taper_front=0.82
        )

    # -----------------------------------------------------------------------
    # 8. CONTINUOUS SLENDER PINK ARMS & HANDS (ZERO DISCONNECTED GAPS!)
    # -----------------------------------------------------------------------
    # --- Viewer's Left Arm (Her Right Arm): raised pointing up to the floating tooth halo ---
    arm_r_pts = [
        Vector((-0.068, +0.002, 0.514)),
        Vector((-0.132, -0.004, 0.456)),
        Vector((-0.198, -0.012, 0.402)),  # bony elbow bend!
        Vector((-0.256, -0.026, 0.464)),
        Vector((-0.304, -0.035, 0.514)),  # slender wrist
        Vector((-0.314, -0.037, 0.538)),  # palm center
    ]
    arm_r_rads = [0.020, 0.0140, 0.0168, 0.0132, 0.0115, 0.0190]
    mb.add_swept_tube("arm_right", arm_r_pts, arm_r_rads, segs=6, uv_rect=skin_slots.next())

    idx_pts = [
        Vector((-0.313, -0.038, 0.546)),
        Vector((-0.314, -0.038, 0.578)),
        Vector((-0.314, -0.038, 0.606)),
    ]
    mb.add_swept_tube("arm_right", idx_pts, [0.0078, 0.0068, 0.0058], segs=5, uv_rect=skin_slots.next())
    mb.add_chamfered_tooth_block(
        "arm_right", (0.009, 0.009, 0.010), enamel_slots.next(),
        Matrix.Translation(Vector((-0.314, -0.038, 0.610))), taper_front=0.82
    )

    curled_specs = [
        (-0.012, -0.007, 0.544, 1.00),
        (-0.022, -0.004, 0.538, 0.92),
        (-0.030, +0.001, 0.531, 0.80),
    ]
    for dx, dy, zb, cs in curled_specs:
        f_pts = [
            Vector((-0.314 + dx * 0.5, -0.038 + dy, zb)),
            Vector((-0.314 + dx * 1.15, -0.048 + dy, zb + 0.012 * cs)),
            Vector((-0.314 + dx * 0.95, -0.056 + dy, zb - 0.003 * cs)),
        ]
        mb.add_swept_tube("arm_right", f_pts, [0.0068 * cs, 0.0060 * cs, 0.0052 * cs],
                          segs=4, uv_rect=skin_slots.next())
        mb.add_chamfered_tooth_block(
            "arm_right", (0.0075, 0.0075, 0.0075), enamel_slots.next(),
            Matrix.Translation(f_pts[-1] + Vector((0.0, -0.002, -0.002))), taper_front=0.85
        )
    thumb_r_pts = [
        Vector((-0.301, -0.042, 0.536)),
        Vector((-0.297, -0.054, 0.550)),
        Vector((-0.305, -0.058, 0.560)),
    ]
    mb.add_swept_tube("arm_right", thumb_r_pts, [0.0072, 0.0062, 0.0054], segs=4, uv_rect=skin_slots.next())

    # --- Viewer's Right Arm (Her Left Arm): extended gracefully outward with splayed fingers ---
    arm_l_pts = [
        Vector((+0.068, +0.005, 0.508)),
        Vector((+0.128, -0.001, 0.438)),
        Vector((+0.184, -0.008, 0.382)),  # bony elbow bend!
        Vector((+0.246, -0.022, 0.360)),
        Vector((+0.314, -0.034, 0.342)),  # wrist
        Vector((+0.346, -0.038, 0.338)),  # open palm
    ]
    arm_l_rads = [0.020, 0.0140, 0.0168, 0.0132, 0.0115, 0.0200]
    arm_l_sxy = [(1.0, 1.0)] * 5 + [(0.65, 1.15)]
    mb.add_swept_tube("arm_left", arm_l_pts, arm_l_rads, segs=6, uv_rect=skin_slots.next(), scale_xy=arm_l_sxy)

    splay_fingers = [
        (Vector((0.344, -0.044, 0.352)), Vector((0.366, -0.050, 0.366)), Vector((0.388, -0.052, 0.374)), 0.0066),
        (Vector((0.356, -0.042, 0.346)), Vector((0.388, -0.046, 0.350)), Vector((0.414, -0.046, 0.352)), 0.0062),
        (Vector((0.358, -0.038, 0.338)), Vector((0.392, -0.040, 0.334)), Vector((0.418, -0.040, 0.328)), 0.0062),
        (Vector((0.356, -0.034, 0.330)), Vector((0.386, -0.034, 0.320)), Vector((0.408, -0.032, 0.310)), 0.0058),
        (Vector((0.350, -0.030, 0.324)), Vector((0.372, -0.028, 0.310)), Vector((0.392, -0.026, 0.296)), 0.0052),
    ]
    for p0, p1, p2, fr in splay_fingers:
        mb.add_swept_tube("arm_left", [p0, p1, p2], [fr, fr * 0.88, fr * 0.76], segs=4, uv_rect=skin_slots.next())
        fdir = (p2 - p1).normalized()
        mb.add_chamfered_tooth_block(
            "arm_left", (0.009, 0.0085, 0.0085), enamel_slots.next(),
            Matrix.Translation(p2 + fdir * 0.004), taper_front=0.80
        )

    # -----------------------------------------------------------------------
    # 9. ICONIC FLOATING RING HALO OF 6 FORKED-ROOT MILK-TEETH (Viewer's Left)
    # -----------------------------------------------------------------------
    halo_center = Vector((-0.314, -0.038, 0.720))
    halo_r = 0.078
    halo_ring_xf = Matrix.Translation(halo_center) @ Matrix.Rotation(math.radians(90.0), 4, 'X')
    mb.add_torus("tooth_halo", major_r=halo_r, minor_r=0.0042, major_segs=16, minor_segs=4,
                 uv_rect=enamel_slots.next(), xform=halo_ring_xf)

    for hi in range(6):
        ang = math.radians(-90.0 + hi * 60.0)
        radial = Vector((math.cos(ang), 0.0, math.sin(ang)))
        t_pos = halo_center + radial * (halo_r + 0.004)
        rot_y = Matrix.Rotation(math.pi * 0.5 - ang, 4, 'Y')
        t_xf = Matrix.Translation(t_pos) @ rot_y
        mb.add_forked_molar_tooth("tooth_halo", scale=0.031, uv_rect=enamel_slots.next(), xform=t_xf)

    # -----------------------------------------------------------------------
    # 10. MISMATCHED LEGS & KNIT SOCKS
    # -----------------------------------------------------------------------
    leg_r_pts = [
        Vector((-0.044, +0.002, 0.304)),
        Vector((-0.043, -0.005, 0.256)),
        Vector((-0.040, -0.017, 0.194)),
        Vector((-0.050, -0.014, 0.132)),
        Vector((-0.058, -0.010, 0.072)),
        Vector((-0.062, -0.014, 0.034)),
    ]
    leg_r_rads = [0.026, 0.025, 0.025, 0.021, 0.0185, 0.021]

    def sock_rib(k, ang):
        return 1.0 + 0.025 * math.sin(8.0 * ang)

    mb.add_swept_tube("leg_right_sock", leg_r_pts, leg_r_rads, segs=8,
                      uv_rect=UV_SOCK_TALL, profile_fn=sock_rib)

    cuff_xf = Matrix.Translation(Vector((-0.043, -0.005, 0.262))) @ Euler((math.radians(8.0), 0.0, 0.0), 'XYZ').to_matrix().to_4x4()
    mb.add_torus("leg_right_sock", major_r=0.0255, minor_r=0.0055, major_segs=8, minor_segs=4,
                 uv_rect=UV_SOCK_CUFF, xform=cuff_xf)

    leg_l_pts = [
        Vector((+0.046, +0.006, 0.304)),
        Vector((+0.045, +0.000, 0.246)),
        Vector((+0.046, -0.010, 0.190)),
        Vector((+0.052, +0.002, 0.132)),
        Vector((+0.056, +0.010, 0.074)),
        Vector((+0.054, +0.006, 0.034)),
    ]
    leg_l_rads = [0.024, 0.020, 0.0235, 0.018, 0.017, 0.020]
    mb.add_swept_tube("leg_left_bare", leg_l_pts, leg_l_rads, segs=8, uv_rect=skin_slots.next())

    def eval_patella(u_norm, v_norm):
        th = u_norm * 2.0 * math.pi
        ph = (v_norm - 0.5) * math.pi
        return Vector((0.015 * math.cos(ph) * math.cos(th),
                       0.011 * math.cos(ph) * math.sin(th),
                       0.016 * math.sin(ph)))

    mb.add_parametric_sphere(
        "leg_left_bare", eval_patella, segs=6, rings=4, uv_rect=skin_slots.next(),
        xform=Matrix.Translation(Vector((+0.046, -0.024, 0.190)))
    )

    scrunch_pts = [
        Vector((+0.055, +0.008, 0.052)),
        Vector((+0.056, +0.009, 0.068)),
        Vector((+0.056, +0.008, 0.083)),
        Vector((+0.055, +0.007, 0.098)),
        Vector((+0.054, +0.005, 0.114)),
    ]
    scrunch_rads = [0.023, 0.030, 0.023, 0.030, 0.022]
    mb.add_swept_tube("ankle_sock", scrunch_pts, scrunch_rads, segs=10,
                      uv_rect=UV_SOCK_ANKLE, profile_fn=sock_rib)

    # -----------------------------------------------------------------------
    # 11. GLOSSY CHERRY-RED MARY JANE SHOES WITH GOLD INSTEP STRAPS (Soles flat on Z=0.0!)
    # -----------------------------------------------------------------------
    shoe_specs = [
        ("shoes", Vector((-0.064, -0.028, 0.0)), math.radians(15.0), UV_SHOE_L, UV_GOLD_L),
        ("shoes", Vector((+0.054, +0.006, 0.0)), math.radians(-17.0), UV_SHOE_R, UV_GOLD_R),
    ]
    for spname, spos, syaw, uv_shoe, uv_gold in shoe_specs:
        s_xf = Matrix.Translation(spos) @ Matrix.Rotation(syaw, 4, 'Z')
        mb.add_mary_jane_shoe(spname, uv_shoe, s_xf)

        # Metallic gold instep strap arching cleanly over the scooped Mary Jane vamp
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
    # Finalize BMesh: normalize exact height to 1.0000 m with shoe soles strictly on Z = 0.0
    # -----------------------------------------------------------------------
    bm = mb.bm
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Measure raw Z range and scale cleanly around origin (0, 0, 0) so Z is [0.0, 1.0]
    zs = [v.co.z for v in bm.verts]
    z_min, z_max = min(zs), max(zs)
    h = z_max - z_min
    scale_to_unit = 1.0 / h

    for v in bm.verts:
        v.co.x *= scale_to_unit
        v.co.y *= scale_to_unit
        v.co.z = (v.co.z - z_min) * scale_to_unit

    # Center X symmetrically around 0 only slightly if needed? No — keep natural pose balance,
    # just verify exact X/Y/Z bounds!
    xs = [v.co.x for v in bm.verts]
    ys = [v.co.y for v in bm.verts]
    x_mid = 0.5 * (min(xs) + max(xs))
    y_mid = 0.5 * (min(ys) + max(ys))
    for v in bm.verts:
        v.co.x -= x_mid
        v.co.y -= y_mid

    # Re-clamp any sole vertices within 1e-4 of Z=0 strictly to 0.0
    for v in bm.verts:
        if v.co.z < 1e-4:
            v.co.z = 0.0

    # Triangulate cleanly for deterministic triangle count & zero n-gon artifacts
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Collect vertex indices per part BEFORE freeing bm
    bm.verts.ensure_lookup_table()
    part_vert_indices = {
        pname: sorted(v.index for v in vset if v.is_valid)
        for pname, vset in mb.part_verts.items()
    }

    mesh = bpy.data.meshes.new("mab_milktooth_mesh")
    bm.to_mesh(mesh)
    bm.free()

    # Smooth shading across all polygons (normals look crisp & sculptural with normal map)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()

    obj = bpy.data.objects.new("mab_milktooth", mesh)
    bpy.context.collection.objects.link(obj)

    # Assign named vertex groups for easy selection/editing in Blender
    for pname, vidxs in part_vert_indices.items():
        vg = obj.vertex_groups.new(name=pname)
        vg.add(vidxs, 1.0, 'REPLACE')

    return obj


# ---------------------------------------------------------------------------
# Procedural High-Craft 1024x1024 PBR Texture Atlas Painter
# Generates Albedo (sRGB), ORM (R=AO, G=Roughness, B=Metallic), Normal (OpenGL +Y)
# ---------------------------------------------------------------------------
def _rect_px(rect, size=TEX_SIZE):
    """Convert UV rect (u0, v0, u1, v1) with v=0 at bottom to PIL pixel box (x0, y0, x1, y1) with y=0 at top."""
    u0, v0, u1, v1 = rect
    x0 = max(0, int(math.floor(u0 * size)))
    x1 = min(size, int(math.ceil(u1 * size)))
    y0 = max(0, int(math.floor((1.0 - v1) * size)))
    y1 = min(size, int(math.ceil((1.0 - v0) * size)))
    return x0, y0, x1, y1


def _pad_rect(rect, margin=0.005):
    return (max(0.0, rect[0] - margin), max(0.0, rect[1] - margin),
            min(1.0, rect[2] + margin), min(1.0, rect[3] + margin))


def paint_pbr_textures():
    S = TEX_SIZE
    # Working float arrays in image coords [y, x] where y=0 is top (v=1), y=S-1 is bottom (v=0)
    albedo = np.full((S, S, 3), [0.92, 0.86, 0.79], dtype=np.float32)  # warm ivory fallback
    ao = np.ones((S, S), dtype=np.float32)
    rough = np.full((S, S), 0.50, dtype=np.float32)
    metal = np.zeros((S, S), dtype=np.float32)
    height = np.full((S, S), 0.50, dtype=np.float32)  # converted to tangent-space normal map!

    # Deterministic smooth pseudo-noise helper
    rng = np.random.default_rng(42)
    noise_lo = np.array(
        Image.fromarray((rng.random((128, 128)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0
    noise_hi = np.array(
        Image.fromarray((rng.random((384, 384)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC),
        dtype=np.float32,
    ) / 255.0

    def uv_grid(rect, pad=0.004):
        """Return slice indices (x0, y0, x1, y1) and normalized local (lu, lv) in [0, 1] matching rect."""
        pr = _pad_rect(rect, pad)
        x0, y0, x1, y1 = _rect_px(pr, S)
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu, vv = np.meshgrid(xs, ys)
        lu = np.clip((uu - rect[0]) / max(rect[2] - rect[0], 1e-6), 0.0, 1.0)
        lv = np.clip((vv - rect[1]) / max(rect[3] - rect[1], 1e-6), 0.0, 1.0)
        return (x0, y0, x1, y1), lu, lv

    # -----------------------------------------------------------------------
    # 1. HEAD: Antique Porcelain Ivory + Vertical Organic Striations + Pink Blush + Deep Maroon Gum Canyon
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_HEAD, pad=0.006)
    nlo = noise_lo[y0:y1, x0:x1]
    nhi = noise_hi[y0:y1, x0:x1]

    # Exact theta & s_z matching the 3D head mesh!
    s = 2.0 * lu - 1.0
    theta = (0.42 * s + 0.58 * (s ** 3)) * math.pi
    phi = (lv - 0.5) * math.pi
    s_z = np.sin(phi)

    # Base antique porcelain ivory (#F3E6D8) with delicate vertical bone/porcelain striations
    striations = np.sin(theta * 22.0 + nlo * 2.2) * 0.5 + 0.5
    fine_grain = (nhi - 0.5) * 0.035 + (nlo - 0.5) * 0.03
    base_porc = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    base_porc[..., 0] = 0.945 - 0.025 * striations + fine_grain
    base_porc[..., 1] = 0.885 - 0.042 * striations + fine_grain * 0.9
    base_porc[..., 2] = 0.820 - 0.050 * striations + fine_grain * 0.8

    # Warm rosy cheek & orbital blush (#D9939B) around eye sockets (theta ~ +-0.46, s_z ~ -0.11)
    blush = np.zeros_like(lu)
    for sign in (-1.0, 1.0):
        d2 = ((theta - sign * 0.48) / 0.34) ** 2 + ((s_z + 0.12) / 0.34) ** 2
        blush = np.maximum(blush, np.exp(-d2 * 1.1) * 0.62)
        d2_sock = ((theta - sign * 0.46) / 0.21) ** 2 + ((s_z + 0.11) / 0.22) ** 2
        blush = np.maximum(blush, np.exp(-d2_sock * 1.5) * 0.85)

    blush_col = np.array([0.85, 0.55, 0.59], dtype=np.float32)
    col_head = base_porc * (1.0 - blush[..., None]) + blush_col * blush[..., None]

    # Subtle darkening at chin underside and back of head
    chin_ao = 1.0 - 0.18 * np.clip((-s_z - 0.60) / 0.40, 0.0, 1.0)
    head_ao = chin_ao - 0.05 * striations * (1.0 - np.abs(s_z))
    head_rough = np.full_like(lu, 0.40) + 0.05 * (nhi - 0.5)
    head_h = 0.50 + 0.028 * (striations - 0.5) + 0.012 * (nhi - 0.5)

    # Vertical Gum Canyon & Fleshy Pink Gum Rims along theta ~ 0!
    t_env = np.clip((s_z + 0.84) / 1.70, 0.0, 1.0)
    env = np.where((s_z > -0.84) & (s_z < 0.86), np.maximum(0.0, np.sin(math.pi * t_env)) ** 0.78, 0.0)
    w_canyon = 0.155 * env + 0.022
    at = np.abs(theta)

    # Soft pink fleshy gum rim bordering canyon
    rim_mask = np.where(env > 0.01, np.exp(-(((at - w_canyon * 1.15) / (0.11 * env + 0.03)) ** 2)) * env, 0.0)
    gum_pink = np.array([0.78, 0.38, 0.44], dtype=np.float32)
    col_head = col_head * (1.0 - rim_mask[..., None] * 0.82) + gum_pink * (rim_mask[..., None] * 0.82)
    head_h += 0.08 * rim_mask
    head_rough = head_rough * (1.0 - 0.30 * rim_mask) + 0.28 * (0.30 * rim_mask)

    # Deep dark maroon-crimson canyon interior (#460E18 -> #741F2D)
    in_canyon = np.where((env > 0.01) & (at < w_canyon * 1.05),
                         np.clip(1.0 - (at / np.maximum(w_canyon * 1.05, 1e-4)) ** 1.7, 0.0, 1.0) * np.clip(env * 1.6, 0.0, 1.0),
                         0.0)
    maroon_deep = np.array([0.22, 0.045, 0.085], dtype=np.float32)
    maroon_mid = np.array([0.48, 0.12, 0.19], dtype=np.float32)
    canyon_col = maroon_mid * (1.0 - in_canyon[..., None]) + maroon_deep * in_canyon[..., None]
    blend_c = np.clip(in_canyon * 1.45, 0.0, 1.0)
    col_head = col_head * (1.0 - blend_c[..., None]) + canyon_col * blend_c[..., None]
    head_ao = head_ao * (1.0 - 0.72 * in_canyon)
    head_rough = head_rough * (1.0 - blend_c) + 0.20 * blend_c  # glistening wet mouth interior
    head_h -= 0.18 * in_canyon

    albedo[y0:y1, x0:x1] = np.clip(col_head, 0.0, 1.0)
    ao[y0:y1, x0:x1] = np.clip(head_ao, 0.12, 1.0)
    rough[y0:y1, x0:x1] = np.clip(head_rough, 0.12, 0.95)
    height[y0:y1, x0:x1] = np.clip(head_h, 0.0, 1.0)

    # -----------------------------------------------------------------------
    # 2. MINT-GREEN EYES WITH CRISP ROUND BLACK PIN-DOT PUPILS & CATCHLIGHTS
    # -----------------------------------------------------------------------
    for eye_rect in (UV_EYE_L, UV_EYE_R):
        u0, v0, u1, v1 = eye_rect
        w = u1 - u0
        v_split = v1 - w
        if v_split < v0 + 0.02:
            v_split = 0.5 * (v0 + v1)
        uc = 0.5 * (u0 + u1)
        vc = 0.5 * (v_split + v1)
        r_uv = 0.47 * min(u1 - u0, v1 - v_split)

        pr = _pad_rect(eye_rect, 0.004)
        x0, y0, x1, y1 = _rect_px(pr, S)
        xs = (np.arange(x0, x1, dtype=np.float32) + 0.5) / S
        ys = 1.0 - (np.arange(y0, y1, dtype=np.float32) + 0.5) / S
        uu, vv = np.meshgrid(xs, ys)

        dx = (uu - uc) / r_uv
        dy = (vv - vc) / r_uv
        rr = np.sqrt(dx * dx + dy * dy)
        ang = np.arctan2(dy, dx)

        # Whole eye base: warm mint-tinted porcelain sclera (#C8DFD0)
        ecol = np.full((y1 - y0, x1 - x0, 3), [0.80, 0.88, 0.82], dtype=np.float32)
        erough = np.full((y1 - y0, x1 - x0), 0.10, dtype=np.float32)  # glossy wet eyeball!
        eao = np.ones((y1 - y0, x1 - x0), dtype=np.float32)

        # Large protruding mint-green iris covering almost the whole visible front dome (rr <= 0.88)!
        # Matching Mab's huge pale mint-green glass-doll eyes (#9EE0B5 center -> #6CC490 limbal ring)
        radial_fibers = 0.5 + 0.5 * np.sin(ang * 24.0 + noise_hi[y0:y1, x0:x1] * 3.0)
        iris_t = np.clip(rr / 0.88, 0.0, 1.0)
        iris_inner = np.array([0.70, 0.92, 0.77], dtype=np.float32)  # bright mint center
        iris_mid = np.array([0.56, 0.84, 0.66], dtype=np.float32)    # lush mint-green
        iris_limbal = np.array([0.36, 0.58, 0.45], dtype=np.float32) # darker mint-sage outer rim

        icol = iris_inner * (1.0 - iris_t[..., None]) + iris_mid * iris_t[..., None]
        icol += (radial_fibers[..., None] - 0.5) * 0.06
        limbal_m = np.clip((rr - 0.72) / 0.16, 0.0, 1.0)
        icol = icol * (1.0 - limbal_m[..., None]) + iris_limbal * limbal_m[..., None]

        # Subtle soft pinkish-sclera shadow right at the equator edge (rr > 0.88)
        iris_mask = np.clip((0.90 - rr) / 0.05, 0.0, 1.0)
        ecol = ecol * (1.0 - iris_mask[..., None]) + icol * iris_mask[..., None]

        # CRISP ROUND BLACK PIN-DOT PUPIL right at center (rr <= 0.155)!
        # Anti-aliased over 2px so it is razor-sharp, perfectly circular, NEVER a slit!
        pupil_mask = np.clip((0.155 - rr) / 0.025, 0.0, 1.0)
        ecol = ecol * (1.0 - pupil_mask[..., None]) + np.array([0.02, 0.02, 0.025], dtype=np.float32) * pupil_mask[..., None]

        # Crisp bright specular catchlight dot at upper-left of pupil (+11 o'clock)
        cl_d = np.sqrt((dx + 0.10) ** 2 + (dy - 0.12) ** 2)
        cl_mask = np.clip((0.065 - cl_d) / 0.020, 0.0, 1.0)
        ecol = ecol * (1.0 - cl_mask[..., None]) + np.array([0.99, 1.0, 0.99], dtype=np.float32) * cl_mask[..., None]

        # Secondary tiny catchlight dot
        cl2_d = np.sqrt((dx - 0.16) ** 2 + (dy + 0.14) ** 2)
        cl2_mask = np.clip((0.035 - cl2_d) / 0.015, 0.0, 1.0) * 0.55
        ecol = ecol * (1.0 - cl2_mask[..., None]) + np.array([0.96, 1.0, 0.97], dtype=np.float32) * cl2_mask[..., None]

        # Soft eyelid rim AO near equator
        eao = 1.0 - 0.30 * np.clip((rr - 0.78) / 0.25, 0.0, 1.0)

        # Back hemisphere strip (vv < v_split) stays clean warm ivory-pink
        back_m = (vv < v_split)
        ecol[back_m] = [0.84, 0.72, 0.72]
        erough[back_m] = 0.35

        albedo[y0:y1, x0:x1] = np.clip(ecol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = np.clip(eao, 0.3, 1.0)
        rough[y0:y1, x0:x1] = erough

    # -----------------------------------------------------------------------
    # 3. FLESHY PINK EYELIDS & PALE IVORY EYEBROWS
    # -----------------------------------------------------------------------
    for lid_rect in (UV_LID_L, UV_LID_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(lid_rect, pad=0.005)
        n = noise_hi[y0:y1, x0:x1]
        # Inner eyelid rim is deeper rosy-coral, outer lid blends into soft blush pink
        crease = 0.5 + 0.5 * np.sin(lv * 2.0 * math.pi)
        col = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        col[..., 0] = 0.85 - 0.12 * crease + 0.03 * (n - 0.5)
        col[..., 1] = 0.51 - 0.14 * crease + 0.02 * (n - 0.5)
        col[..., 2] = 0.56 - 0.12 * crease + 0.02 * (n - 0.5)
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.92 - 0.18 * crease
        rough[y0:y1, x0:x1] = 0.36
        height[y0:y1, x0:x1] = 0.50 + 0.05 * np.cos(lv * 4.0 * math.pi)

    for brow_rect in (UV_BROW_L, UV_BROW_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(brow_rect, pad=0.005)
        n = noise_hi[y0:y1, x0:x1]
        col = np.full((y1 - y0, x1 - x0, 3), [0.95, 0.90, 0.84], dtype=np.float32)
        col += (n[..., None] - 0.5) * 0.04
        albedo[y0:y1, x0:x1] = np.clip(col, 0.0, 1.0)
        rough[y0:y1, x0:x1] = 0.44
        height[y0:y1, x0:x1] = 0.52 + 0.03 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 4. WOVEN CREAM NET POUCH (Crisp macrame diamond mesh + teeth glimpses inside!)
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_POUCH, pad=0.006)
    n = noise_hi[y0:y1, x0:x1]
    # Diagonal diamond twine weave
    freq_u = 14.0
    freq_v = 11.0
    d1 = np.abs(((lu * freq_u + lv * freq_v) % 1.0) - 0.5) * 2.0  # 0 on strand, 1 at diamond center
    d2 = np.abs(((lu * freq_u - lv * freq_v) % 1.0) - 0.5) * 2.0
    strand_dist = np.minimum(d1, d2)
    # Crisp twisted cord strands (width ~0.26 of diamond cell)
    strand = np.clip((0.30 - strand_dist) / 0.10, 0.0, 1.0)
    knot = np.clip((0.34 - np.maximum(d1, d2)) / 0.12, 0.0, 1.0)
    cord_h = np.maximum(strand * 0.85, knot)

    # Inside every net diamond hole, paint softly rounded ivory milk teeth peeking through dark gaps!
    cell_u = ((lu * freq_u + lv * freq_v) % 1.0) - 0.5
    cell_v = ((lu * freq_u - lv * freq_v) % 1.0) - 0.5
    tooth_r = np.sqrt(cell_u ** 2 + cell_v ** 2)
    tooth_glimpse = np.clip((0.34 - tooth_r) / 0.12, 0.0, 1.0)

    dark_gap = np.array([0.36, 0.28, 0.22], dtype=np.float32)
    inner_tooth = np.array([0.88, 0.81, 0.72], dtype=np.float32)
    hole_col = dark_gap * (1.0 - tooth_glimpse[..., None]) + inner_tooth * tooth_glimpse[..., None]

    twine_col = np.array([0.90, 0.84, 0.73], dtype=np.float32) + (n[..., None] - 0.5) * 0.06
    pcol = hole_col * (1.0 - strand[..., None]) + twine_col * strand[..., None]
    # Slight knot highlight
    pcol = pcol * (1.0 - knot[..., None] * 0.15) + np.array([0.95, 0.90, 0.81], dtype=np.float32) * (knot[..., None] * 0.15)

    albedo[y0:y1, x0:x1] = np.clip(pcol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.52 + 0.48 * cord_h
    rough[y0:y1, x0:x1] = 0.84 * strand + 0.38 * (1.0 - strand)  # matte twine, glossier teeth peeking through!
    height[y0:y1, x0:x1] = 0.28 + 0.42 * cord_h + 0.12 * tooth_glimpse * (1.0 - strand)

    # Braided pouch rim, suspender cords & waist cord
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_CORD_REGION, pad=0.006)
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
    # 5. PLEATED PALE YELLOW SLIP DRESS & SHOULDER STRAPS (#EAD98A)
    # -----------------------------------------------------------------------
    for drect in (UV_DRESS, UV_STRAP_L, UV_STRAP_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(drect, pad=0.005)
        n = noise_hi[y0:y1, x0:x1]
        # 10 vertical soft pleats matching dress_pleats(k, ang)
        pleat = 0.5 + 0.5 * np.sin(lu * 20.0 * math.pi)
        # Subtle rosy-warmth near upper bodice (translucent-look slip over warm pink body)
        warmth = np.clip((lv - 0.45) / 0.55, 0.0, 1.0) * 0.22
        # Fine silk weave
        weave = 0.5 + 0.5 * np.sin(lu * 180.0) * np.sin(lv * 180.0)

        dcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
        dcol[..., 0] = 0.92 - 0.06 * pleat + 0.02 * warmth + 0.025 * (n - 0.5)
        dcol[..., 1] = 0.85 - 0.08 * pleat - 0.07 * warmth + 0.025 * (n - 0.5)
        dcol[..., 2] = 0.55 - 0.09 * pleat + 0.04 * warmth + 0.020 * (n - 0.5)
        # Soft luminous sheer highlight near hem edge (lv close to 0.92? note dress_pts[0] is top v=0, hem is v=1)
        hem_glow = np.clip((lv - 0.72) / 0.22, 0.0, 1.0) * 0.07
        dcol += hem_glow[..., None]

        albedo[y0:y1, x0:x1] = np.clip(dcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.84 + 0.16 * (1.0 - pleat)
        rough[y0:y1, x0:x1] = 0.50 + 0.06 * pleat
        height[y0:y1, x0:x1] = 0.48 + 0.08 * (1.0 - pleat) + 0.015 * (weave - 0.5)

    # -----------------------------------------------------------------------
    # 6. MUSTARD-YELLOW SATIN RIBBON BOWS (#D6B442)
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_BOW_REGION, pad=0.005)
    n = noise_hi[y0:y1, x0:x1]
    satin_rib = 0.5 + 0.5 * np.sin(lu * 95.0)
    fold = 0.5 + 0.5 * np.sin(lv * 14.0 + noise_lo[y0:y1, x0:x1] * 3.0)
    bcol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    bcol[..., 0] = 0.85 - 0.11 * fold + 0.04 * satin_rib + 0.03 * (n - 0.5)
    bcol[..., 1] = 0.71 - 0.12 * fold + 0.03 * satin_rib + 0.03 * (n - 0.5)
    bcol[..., 2] = 0.25 - 0.06 * fold + 0.02 * satin_rib + 0.02 * (n - 0.5)
    albedo[y0:y1, x0:x1] = np.clip(bcol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.82 + 0.18 * (1.0 - fold)
    rough[y0:y1, x0:x1] = 0.38 + 0.08 * fold
    metal[y0:y1, x0:x1] = 0.08  # subtle satin gold sheen
    height[y0:y1, x0:x1] = 0.48 + 0.07 * (1.0 - fold) + 0.02 * (satin_rib - 0.5)

    # -----------------------------------------------------------------------
    # 7. WARM PINKISH SKIN (Neck/Torso, Arms, Hands, Bare Leg — #E098A4)
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_SKIN_REGION, pad=0.005)
    n = noise_hi[y0:y1, x0:x1]
    nlo_s = noise_lo[y0:y1, x0:x1]
    # Subtle bony pale highlights & rosy subcutaneous variation
    scol = np.zeros((y1 - y0, x1 - x0, 3), dtype=np.float32)
    scol[..., 0] = 0.89 + 0.04 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    scol[..., 1] = 0.59 + 0.07 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    scol[..., 2] = 0.64 + 0.07 * (nlo_s - 0.5) + 0.02 * (n - 0.5)
    # Gently paler at joint midpoints (sub-cell v ~ 0.5)
    joint_pale = np.exp(-(((lv * 5.0) % 1.0 - 0.5) ** 2) / 0.05) * 0.16
    scol = scol * (1.0 - joint_pale[..., None]) + np.array([0.95, 0.82, 0.84], dtype=np.float32) * joint_pale[..., None]
    albedo[y0:y1, x0:x1] = np.clip(scol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.94
    rough[y0:y1, x0:x1] = 0.40 + 0.05 * (n - 0.5)
    height[y0:y1, x0:x1] = 0.50 + 0.02 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 8. ENAMEL MILK-TEETH, HALO, PORCELAIN BUNS, CLASPS, FINGERTIPS
    # -----------------------------------------------------------------------
    (x0, y0, x1, y1), lu, lv = uv_grid(UV_ENAMEL_REGION, pad=0.005)
    n = noise_hi[y0:y1, x0:x1]
    # Local vertical gradient inside each 8x7 cell: bright glossy ivory crown at top -> warmer bone root at bottom!
    cell_v = (lv * 7.0) % 1.0
    crown_col = np.array([0.985, 0.960, 0.915], dtype=np.float32)
    root_col = np.array([0.890, 0.815, 0.720], dtype=np.float32)
    t_en = np.clip(cell_v * 1.25, 0.0, 1.0)
    ecol = root_col * (1.0 - t_en[..., None]) + crown_col * t_en[..., None]
    ecol += (n[..., None] - 0.5) * 0.025
    albedo[y0:y1, x0:x1] = np.clip(ecol, 0.0, 1.0)
    ao[y0:y1, x0:x1] = 0.86 + 0.14 * t_en
    rough[y0:y1, x0:x1] = 0.22 + 0.12 * (1.0 - t_en)  # glossy porcelain enamel!
    height[y0:y1, x0:x1] = 0.50 + 0.02 * (n - 0.5)

    # -----------------------------------------------------------------------
    # 9. CREAM RIBBED KNIT SOCKS (Tall over-knee + cuff + scrunched ankle)
    # -----------------------------------------------------------------------
    for srect, rib_freq, row_freq in (
        (UV_SOCK_TALL, 26.0, 42.0),
        (UV_SOCK_CUFF, 22.0, 20.0),
        (UV_SOCK_ANKLE, 22.0, 32.0),
    ):
        (x0, y0, x1, y1), lu, lv = uv_grid(srect, pad=0.005)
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
    # 10. GLOSSY CHERRY-RED MARY JANE SHOES (#B81D24) & METALLIC GOLD STRAPS (#D9B04A)
    # -----------------------------------------------------------------------
    for shrect in (UV_SHOE_L, UV_SHOE_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(shrect, pad=0.005)
        n = noise_hi[y0:y1, x0:x1]
        # Deeper burgundy-red along bottom sole edge (lu near 0 or 1), gleaming cherry-red upper
        sole_m = np.clip((0.14 - np.minimum(lu, 1.0 - lu)) / 0.06, 0.0, 1.0)
        red_hi = np.array([0.74, 0.11, 0.14], dtype=np.float32)
        red_sole = np.array([0.42, 0.05, 0.08], dtype=np.float32)
        shcol = red_hi * (1.0 - sole_m[..., None]) + red_sole * sole_m[..., None]
        shcol += (n[..., None] - 0.5) * 0.02
        albedo[y0:y1, x0:x1] = np.clip(shcol, 0.0, 1.0)
        ao[y0:y1, x0:x1] = 0.96 - 0.20 * sole_m
        rough[y0:y1, x0:x1] = 0.16 + 0.22 * sole_m  # patent leather gleam!
        height[y0:y1, x0:x1] = 0.50 - 0.05 * sole_m

    for grect in (UV_GOLD_L, UV_GOLD_R):
        (x0, y0, x1, y1), lu, lv = uv_grid(grect, pad=0.005)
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
    # Convert height field -> Tangent-Space OpenGL Normal Map (+X right, +Y up, +Z out)
    # -----------------------------------------------------------------------
    # Slight Gaussian smoothing of height to avoid harsh stair-stepping
    h_img = Image.fromarray((np.clip(height, 0.0, 1.0) * 65535).astype(np.uint16))
    # Smooth with a tiny 3x3 box kernel in numpy (preserves crispness!)
    h_pad = np.pad(height, 1, mode='edge')
    h_smooth = (
        h_pad[0:-2, 0:-2] + 2.0 * h_pad[0:-2, 1:-1] + h_pad[0:-2, 2:] +
        2.0 * h_pad[1:-1, 0:-2] + 4.0 * h_pad[1:-1, 1:-1] + 2.0 * h_pad[1:-1, 2:] +
        h_pad[2:, 0:-2] + 2.0 * h_pad[2:, 1:-1] + h_pad[2:, 2:]
    ) / 16.0

    strength = 4.2
    dx = (np.roll(h_smooth, -1, axis=1) - np.roll(h_smooth, 1, axis=1)) * 0.5 * strength
    # Image y increases downward, UV v increases upward -> dy_uv = h(y-1) - h(y+1)
    dy = (np.roll(h_smooth, 1, axis=0) - np.roll(h_smooth, -1, axis=0)) * 0.5 * strength
    dz = np.ones_like(dx)
    inv_len = 1.0 / np.sqrt(dx * dx + dy * dy + dz * dz)
    nx = -dx * inv_len
    ny = -dy * inv_len
    nz = dz * inv_len

    normal_rgb = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1)

    # Save PNGs
    albedo_path = TEX_DIR / "mab_milktooth_albedo.png"
    orm_path = TEX_DIR / "mab_milktooth_orm.png"
    normal_path = TEX_DIR / "mab_milktooth_normal.png"

    Image.fromarray((np.clip(albedo, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(albedo_path)
    orm_rgb = np.stack([np.clip(ao, 0.0, 1.0), np.clip(rough, 0.0, 1.0), np.clip(metal, 0.0, 1.0)], axis=-1)
    Image.fromarray((orm_rgb * 255).round().astype(np.uint8), mode="RGB").save(orm_path)
    Image.fromarray((np.clip(normal_rgb, 0.0, 1.0) * 255).round().astype(np.uint8), mode="RGB").save(normal_path)

    return albedo_path, orm_path, normal_path


# ---------------------------------------------------------------------------
# Material & Node Graph Setup (Single Shared glTF-2.0-Compliant PBR Material)
# ---------------------------------------------------------------------------
def build_pbr_material(obj, albedo_path, orm_path, normal_path):
    mat = bpy.data.materials.new(name="M_MabMilktooth")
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

    # Connect Red -> glTF Material Output (Occlusion) so glTF binds occlusionTexture to the SAME ORM image!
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
# Audit Metrics (Manifold, Normals, UV Bounds, UV Overlap, BBox, vs Original)
# ---------------------------------------------------------------------------
def compute_metrics(obj):
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    bm.edges.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    non_manifold_edges = sum(1 for e in bm.edges if not e.is_manifold)
    boundary_edges = sum(1 for e in bm.edges if e.is_boundary)
    wire_edges = sum(1 for e in bm.edges if e.is_wire)
    degenerate_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-9)
    loose_verts = sum(1 for v in bm.verts if len(v.link_edges) == 0)

    # Connected components
    visited = set()
    components = 0
    for v in bm.verts:
        if v.index not in visited:
            components += 1
            stack = [v]
            visited.add(v.index)
            while stack:
                cur = stack.pop()
                for e in cur.link_edges:
                    o = e.other_vert(cur)
                    if o.index not in visited:
                        visited.add(o.index)
                        stack.append(o)

    # Signed volume per connected component to verify outward normals (all > 0!)
    inward_shells = 0
    visited2 = set()
    for f in bm.faces:
        if f.index not in visited2:
            shell = []
            stack = [f]
            visited2.add(f.index)
            while stack:
                cf = stack.pop()
                shell.append(cf)
                for e in cf.edges:
                    for nf in e.link_faces:
                        if nf.index not in visited2:
                            visited2.add(nf.index)
                            stack.append(nf)
            vol = 0.0
            for sf in shell:
                v0, v1, v2 = sf.verts[0].co, sf.verts[1].co, sf.verts[2].co
                vol += v0.dot(v1.cross(v2)) / 6.0
            if vol <= 0.0:
                inward_shells += 1

    # UV bounds & rasterized overlap check on 1024x1024 grid
    uv_layer = bm.loops.layers.uv.active
    uv_min = [1e9, 1e9]
    uv_max = [-1e9, -1e9]
    out_of_bounds_uvs = 0
    for f in bm.faces:
        for l in f.loops:
            u, v = l[uv_layer].uv
            uv_min[0] = min(uv_min[0], u)
            uv_min[1] = min(uv_min[1], v)
            uv_max[0] = max(uv_max[0], u)
            uv_max[1] = max(uv_max[1], v)
            if u < -1e-5 or u > 1.0 + 1e-5 or v < -1e-5 or v > 1.0 + 1e-5:
                out_of_bounds_uvs += 1

    # Quick triangle-centroid & pixel occupancy overlap check
    cov = np.zeros((512, 512), dtype=np.int32)
    for f in bm.faces:
        pts = [(l[uv_layer].uv.x * 511.0, l[uv_layer].uv.y * 511.0) for l in f.loops]
        cx = int(round((pts[0][0] + pts[1][0] + pts[2][0]) / 3.0))
        cy = int(round((pts[0][1] + pts[1][1] + pts[2][1]) / 3.0))
        if 0 <= cx < 512 and 0 <= cy < 512:
            cov[cy, cx] += 1
    uv_centroid_collisions = int(np.sum(cov > 1))

    coords = np.array([[v.co.x, v.co.y, v.co.z] for v in bm.verts])
    bmin = coords.min(axis=0).tolist()
    bmax = coords.max(axis=0).tolist()
    dims = (coords.max(axis=0) - coords.min(axis=0)).tolist()

    n_verts = len(bm.verts)
    n_tris = len(bm.faces)
    bm.free()

    orig_tris = 7024
    metrics = {
        "asset": "mab_milktooth_study",
        "triangles": n_tris,
        "vertices": n_verts,
        "materials": len(me.materials),
        "uv_layers": len(me.uv_layers),
        "texture_resolution": f"{TEX_SIZE}x{TEX_SIZE}",
        "bbox_min_blender_xyz": [round(x, 5) for x in bmin],
        "bbox_max_blender_xyz": [round(x, 5) for x in bmax],
        "dimensions_blender_xyz": [round(x, 5) for x in dims],
        "origin_world": [round(x, 5) for x in obj.location],
        "non_manifold_edges": non_manifold_edges,
        "boundary_edges": boundary_edges,
        "wire_edges": wire_edges,
        "degenerate_faces": degenerate_faces,
        "loose_verts": loose_verts,
        "connected_components": components,
        "inward_normal_shells": inward_shells,
        "uv_min": [round(x, 5) for x in uv_min],
        "uv_max": [round(x, 5) for x in uv_max],
        "out_of_bounds_uvs": out_of_bounds_uvs,
        "uv_centroid_collisions_512": uv_centroid_collisions,
        "comparison_vs_original": {
            "original_triangles": orig_tris,
            "new_triangles": n_tris,
            "triangle_reduction_pct": round((1.0 - n_tris / orig_tris) * 100.0, 2),
            "original_non_manifold_edges": 7568,
            "new_non_manifold_edges": non_manifold_edges,
            "original_uv_layers": 0,
            "new_uv_layers": len(me.uv_layers),
            "original_components": 618,
            "new_components": components,
        },
    }
    return metrics


# ---------------------------------------------------------------------------
# Re-import GLB into Fresh Scene & Render Multi-Angle Verification Sheet
# ---------------------------------------------------------------------------
def render_preview_from_glb(glb_path, out_png_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.image_settings.file_format = "PNG"

    # Khronos PBR Neutral color management
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0

    # Neutral studio mid-gray world lighting
    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.36, 0.36, 0.38, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    # 3-point soft studio lighting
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
    add_light("Fill", "AREA", (1.3, -1.2, 0.9), (65, 0, 48), 42.0, size=1.5, color=(0.94, 0.97, 1.0))
    add_light("Rim", "AREA", (0.2, 1.6, 1.4), (125, 0, 180), 65.0, size=1.0, color=(1.0, 0.96, 0.90))

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(loc, target, lens=50.0):
        cam_data.lens = lens
        cam_obj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    views = [
        ("front", (0.0, -1.68, 0.50), (0.0, 0.0, 0.50), 50.0),
        ("face", (0.03, -0.76, 0.77), (0.04, -0.02, 0.76), 55.0),
        ("three_quarter", (-1.05, -1.32, 0.54), (0.0, 0.0, 0.50), 50.0),
        ("back", (0.0, +1.68, 0.52), (0.0, 0.0, 0.50), 50.0),
    ]

    imgs = []
    for vname, loc, tgt, lens in views:
        tmp_path = OUT_DIR / f"_tmp_{vname}.png"
        point_cam(loc, tgt, lens)
        scene.render.filepath = str(tmp_path)
        bpy.ops.render.render(write_still=True)
        imgs.append((vname, Image.open(tmp_path).convert("RGB")))
        tmp_path.unlink(missing_ok=True)

    # Compose clean 2x2 verification sheet (1024x1024): Top-Left=Front, Top-Right=Face Closeup,
    # Bottom-Left=3/4 View, Bottom-Right=Back View
    sheet = Image.new("RGB", (1024, 1024), (90, 90, 95))
    positions = [(0, 0), (512, 0), (0, 512), (512, 512)]
    for (vname, im), (px, py) in zip(imgs, positions):
        sheet.paste(im, (px, py))
    sheet.save(out_png_path)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    print("[1/5] Painting 1024x1024 PBR texture maps...")
    albedo_path, orm_path, normal_path = paint_pbr_textures()

    print("[2/5] Building clean low-poly watertight Mab Milktooth mesh...")
    obj = build_character_mesh()
    build_pbr_material(obj, albedo_path, orm_path, normal_path)

    print("[3/5] Auditing geometry, topology, normals, and UVs...")
    metrics = compute_metrics(obj)
    metrics_path = OUT_DIR / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(json.dumps(metrics, indent=2))

    print("[4/5] Saving editable .blend and exporting glTF 2.0 .glb...")
    blend_path = OUT_DIR / "mab_milktooth_study.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    glb_path = OUT_DIR / "mab_milktooth_study.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_yup=True,
    )

    print("[5/5] Re-importing GLB and rendering Cycles verification sheet...")
    preview_path = OUT_DIR / "preview_check.png"
    render_preview_from_glb(glb_path, preview_path)
    print("Done! Preview saved to:", preview_path)


if __name__ == "__main__":
    main()
