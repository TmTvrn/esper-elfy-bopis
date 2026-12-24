"""Shared low-poly GLB mesh builder for Agent 4 (Night Gallery figures).

Produces clean, flat-shaded, single-color-per-triangle glTF 2.0 binary (.glb)
files with zero textures, outward CCW winding, and verified linear sRGB /
emissive materials compatible with park/tools/bakes/figure-thinner.mjs.
"""

from __future__ import annotations

import json
import math
import struct
from pathlib import Path

PI = math.pi
TAU = math.tau


def srgb_to_lin(v: float) -> float:
    v = max(0.0, min(1.0, v))
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def hex_to_srgb(h: str) -> tuple[float, float, float]:
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0)


def v_add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def v_sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def v_scale(a, s):
    return (a[0] * s, a[1] * s, a[2] * s)


def v_dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def v_cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def v_len(a):
    return math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])


def v_norm(a):
    l = v_len(a)
    return (a[0] / l, a[1] / l, a[2] / l) if l > 1e-12 else (0.0, 1.0, 0.0)


def v_lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def rot_xyz(p, rx=0.0, ry=0.0, rz=0.0):
    x, y, z = p
    if rx:
        c, s = math.cos(rx), math.sin(rx)
        y, z = y * c - z * s, y * s + z * c
    if ry:
        c, s = math.cos(ry), math.sin(ry)
        x, z = x * c + z * s, -x * s + z * c
    if rz:
        c, s = math.cos(rz), math.sin(rz)
        x, y = x * c - y * s, x * s + y * c
    return (x, y, z)


def xform(p, pos=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0), scale=(1.0, 1.0, 1.0)):
    q = (p[0] * scale[0], p[1] * scale[1], p[2] * scale[2])
    if rot != (0.0, 0.0, 0.0):
        q = rot_xyz(q, rot[0], rot[1], rot[2])
    return (q[0] + pos[0], q[1] + pos[1], q[2] + pos[2])


def tri_normal(a, b, c):
    return v_norm(v_cross(v_sub(b, a), v_sub(c, a)))


def tri_area(a, b, c):
    return 0.5 * v_len(v_cross(v_sub(b, a), v_sub(c, a)))


class MeshBuilder:
    """Collects flat-colored low-poly triangles grouped by material and exports GLB."""

    def __init__(self, name: str):
        self.name = name
        self.materials: dict[str, tuple[tuple[float, float, float], bool]] = {}
        self.tris: dict[str, list[tuple[tuple[float, float, float], tuple[float, float, float], tuple[float, float, float]]]] = {}

    def mat(self, name: str, hex_col: str, glow: bool = False) -> str:
        rgb = hex_to_srgb(hex_col)
        if glow:
            lin = tuple(srgb_to_lin(c) for c in rgb)
            if max(lin) <= 0.31:
                raise ValueError(f"Glow material {name} ({hex_col}) max linear {max(lin):.3f} <= 0.31; baker won't mark glow!")
        self.materials[name] = (rgb, glow)
        self.tris.setdefault(name, [])
        return name

    def tri(self, a, b, c, mat: str):
        if mat not in self.materials:
            raise KeyError(f"Unknown material: {mat}")
        if tri_area(a, b, c) < 1e-10:
            return
        self.tris[mat].append((
            (float(a[0]), float(a[1]), float(a[2])),
            (float(b[0]), float(b[1]), float(b[2])),
            (float(c[0]), float(c[1]), float(c[2])),
        ))

    def quad(self, a, b, c, d, mat: str, flip_diag: bool = False):
        if flip_diag:
            self.tri(a, b, d, mat)
            self.tri(b, c, d, mat)
        else:
            self.tri(a, b, c, mat)
            self.tri(a, c, d, mat)

    def poly(self, pts, mat: str, center=None, flip: bool = False):
        if len(pts) < 3:
            return
        if flip:
            pts = list(reversed(pts))
        if center is None and len(pts) <= 4:
            self.tri(pts[0], pts[1], pts[2], mat)
            if len(pts) == 4:
                self.tri(pts[0], pts[2], pts[3], mat)
            return
        if center is None:
            n = len(pts)
            center = (
                sum(p[0] for p in pts) / n,
                sum(p[1] for p in pts) / n,
                sum(p[2] for p in pts) / n,
            )
        n = len(pts)
        for i in range(n):
            self.tri(center, pts[i], pts[(i + 1) % n], mat)

    def box(self, cx, cy, cz, sx, sy, sz, mat: str, rot=(0.0, 0.0, 0.0), face_mats=None):
        """Axis-aligned box rotated by rot=(rx,ry,rz). face_mats: dict of +x,-x,+y,-y,+z,-z -> mat."""
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        pts = [
            xform((x, y, z), (cx, cy, cz), rot)
            for x in (-hx, hx)
            for y in (-hy, hy)
            for z in (-hz, hz)
        ]
        # indices:
        # 0:(-,-,-) 1:(-,-,+) 2:(-,+,-) 3:(-,+,+)
        # 4:(+,-,-) 5:(+,-,+) 6:(+,+,-) 7:(+,+,+)
        fm = face_mats or {}
        faces = [
            ("+z", (1, 5, 7, 3)),
            ("-z", (4, 0, 2, 6)),
            ("+x", (5, 4, 6, 7)),
            ("-x", (0, 1, 3, 2)),
            ("+y", (3, 7, 6, 2)),
            ("-y", (0, 4, 5, 1)),
        ]
        for key, (i0, i1, i2, i3) in faces:
            m = fm.get(key, mat)
            if m is not None:
                self.quad(pts[i0], pts[i1], pts[i2], pts[i3], m)

    def wedge_box(self, cx, cy, cz, bot_w, top_w, h, bot_d, top_d, mat: str, rot=(0.0, 0.0, 0.0), face_mats=None, top_off=(0.0, 0.0)):
        """Tapered frustum box (bottom width/depth -> top width/depth)."""
        bw, bd = bot_w * 0.5, bot_d * 0.5
        tw, td = top_w * 0.5, top_d * 0.5
        ox, oz = top_off
        hy = h * 0.5
        raw = [
            (-bw, -hy, -bd), (-bw, -hy, bd),
            (-tw + ox, hy, -td + oz), (-tw + ox, hy, td + oz),
            (bw, -hy, -bd), (bw, -hy, bd),
            (tw + ox, hy, -td + oz), (tw + ox, hy, td + oz),
        ]
        pts = [xform(p, (cx, cy, cz), rot) for p in raw]
        fm = face_mats or {}
        faces = [
            ("+z", (1, 5, 7, 3)),
            ("-z", (4, 0, 2, 6)),
            ("+x", (5, 4, 6, 7)),
            ("-x", (0, 1, 3, 2)),
            ("+y", (3, 7, 6, 2)),
            ("-y", (0, 4, 5, 1)),
        ]
        for key, (i0, i1, i2, i3) in faces:
            m = fm.get(key, mat)
            if m is not None:
                self.quad(pts[i0], pts[i1], pts[i2], pts[i3], m)

    def chamfer_box(self, cx, cy, cz, sx, sy, sz, bev: float, mat: str, rot=(0.0, 0.0, 0.0), face_mats=None):
        """Chamfered box with crisp 45-degree beveled corners (44 tris)."""
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        b = min(bev, hx * 0.45, hy * 0.45, hz * 0.45)
        # 3 rings along Y: bottom (-hy), lower-mid (-hy+b), upper-mid (+hy-b), top (+hy)
        def oct_ring(y, rx, rz, inset):
            return [
                xform(( rx - inset, y,  rz), (cx, cy, cz), rot),
                xform(( rx,         y,  rz - inset), (cx, cy, cz), rot),
                xform(( rx,         y, -rz + inset), (cx, cy, cz), rot),
                xform(( rx - inset, y, -rz), (cx, cy, cz), rot),
                xform((-rx + inset, y, -rz), (cx, cy, cz), rot),
                xform((-rx,         y, -rz + inset), (cx, cy, cz), rot),
                xform((-rx,         y,  rz - inset), (cx, cy, cz), rot),
                xform((-rx + inset, y,  rz), (cx, cy, cz), rot),
            ]
        rings = [
            oct_ring(-hy,     hx - b, hz - b, 0.001 if b == 0 else b * 0.35),
            oct_ring(-hy + b, hx,     hz,     b),
            oct_ring( hy - b, hx,     hz,     b),
            oct_ring( hy,     hx - b, hz - b, 0.001 if b == 0 else b * 0.35),
        ]
        fm = face_mats or {}
        def fn(ri, si, n):
            if abs(n[2]) > 0.7:
                return fm.get("+z" if n[2] > 0 else "-z", mat)
            if abs(n[0]) > 0.7:
                return fm.get("+x" if n[0] > 0 else "-x", mat)
            if abs(n[1]) > 0.7:
                return fm.get("+y" if n[1] > 0 else "-y", mat)
            return fm.get("bevel", mat)
        self.loft(rings, mat, cap_start=True, cap_end=True, face_mat_fn=fn, cap_start_mat=fm.get("-y", mat), cap_end_mat=fm.get("+y", mat))

    def loft(
        self,
        rings: list[list[tuple[float, float, float]]],
        mat: str,
        cap_start: bool = True,
        cap_end: bool = True,
        ring_mats=None,
        face_mat_fn=None,
        cap_start_mat=None,
        cap_end_mat=None,
        closed_loop: bool = False,
    ):
        """Connect a sequence of equal-length 3D rings with outward CCW quads.

        Auto-detects ring winding around the axis from ring 0 to ring 1 so
        normals always point outward.
        """
        if len(rings) < 2:
            return
        n = len(rings[0])
        if n < 3:
            return

        # Determine if rings are wound CCW when viewed from ring[k+1] toward ring[k].
        # Compute signed volume / radial dot product for first non-degenerate quad.
        flip = False
        for ri in range(len(rings) - 1):
            r0, r1 = rings[ri], rings[ri + 1]
            c0 = tuple(sum(p[k] for p in r0) / n for k in range(3))
            c1 = tuple(sum(p[k] for p in r1) / n for k in range(3))
            cm = v_scale(v_add(c0, c1), 0.5)
            votes = 0.0
            for i in range(n):
                j = (i + 1) % n
                a, b, c, d = r0[i], r0[j], r1[j], r1[i]
                qmid = v_scale(v_add(v_add(a, b), v_add(c, d)), 0.25)
                out = v_sub(qmid, cm)
                nrm = v_cross(v_sub(b, a), v_sub(c, a))
                votes += v_dot(nrm, out)
            if abs(votes) > 1e-10:
                flip = votes < 0
                break

        if flip:
            rings = [list(reversed(r)) for r in rings]

        num_spans = len(rings) if closed_loop else len(rings) - 1
        for ri in range(num_spans):
            r0 = rings[ri]
            r1 = rings[(ri + 1) % len(rings)]
            base_m = ring_mats[ri] if (ring_mats is not None and ri < len(ring_mats)) else mat
            for i in range(n):
                j = (i + 1) % n
                a, b, c, d = r0[i], r0[j], r1[j], r1[i]
                if face_mat_fn is not None:
                    nrm = tri_normal(a, b, c) if tri_area(a, b, c) > 1e-10 else tri_normal(a, c, d)
                    m = face_mat_fn(ri, i, nrm)
                else:
                    m = base_m
                if m is not None:
                    self.quad(a, b, c, d, m)

        if not closed_loop:
            if cap_start:
                cm = cap_start_mat if cap_start_mat is not None else mat
                if cm is not None:
                    self.poly(rings[0], cm, flip=True)
            if cap_end:
                cm = cap_end_mat if cap_end_mat is not None else mat
                if cm is not None:
                    self.poly(rings[-1], cm, flip=False)

    def lathe(
        self,
        profile: list[tuple[float, float]],
        segs: int,
        mat: str,
        pos=(0.0, 0.0, 0.0),
        rot=(0.0, 0.0, 0.0),
        scale=(1.0, 1.0, 1.0),
        cap_start: bool = True,
        cap_end: bool = True,
        ring_mats=None,
        face_mat_fn=None,
        phase: float = 0.0,
    ):
        """Revolve (radius, y) profile around Y axis."""
        rings = []
        for r, y in profile:
            rr = max(r, 1e-5)
            ring = []
            for i in range(segs):
                ang = phase + TAU * i / segs
                p = (rr * math.cos(ang), y, -rr * math.sin(ang))
                ring.append(xform(p, pos, rot, scale))
            rings.append(ring)
        self.loft(
            rings,
            mat,
            cap_start=cap_start and profile[0][0] > 1e-4,
            cap_end=cap_end and profile[-1][0] > 1e-4,
            ring_mats=ring_mats,
            face_mat_fn=face_mat_fn,
        )

    def tube(
        self,
        points: list[tuple[float, float, float]],
        radii,
        segs: int,
        mat: str,
        cap_start: bool = True,
        cap_end: bool = True,
        ring_mats=None,
        face_mat_fn=None,
        scale_xy=(1.0, 1.0),
        closed_loop: bool = False,
        phase: float = 0.0,
    ):
        """Parallel-transport framed tube along 3D polyline."""
        m = len(points)
        if m < 2:
            return
        if isinstance(radii, (int, float)):
            rads = [float(radii)] * m
        else:
            rads = [float(r) for r in radii]

        # Compute tangents
        tans = []
        for i in range(m):
            if closed_loop:
                t = v_sub(points[(i + 1) % m], points[(i - 1) % m])
            elif i == 0:
                t = v_sub(points[1], points[0])
            elif i == m - 1:
                t = v_sub(points[-1], points[-2])
            else:
                t1 = v_norm(v_sub(points[i], points[i - 1]))
                t2 = v_norm(v_sub(points[i + 1], points[i]))
                t = v_add(t1, t2)
                if v_len(t) < 1e-6:
                    t = t1
            tans.append(v_norm(t))

        # Initial frame
        t0 = tans[0]
        ref = (0.0, 1.0, 0.0) if abs(t0[1]) < 0.9 else (1.0, 0.0, 0.0)
        n_vec = v_norm(v_cross(t0, ref))
        b_vec = v_norm(v_cross(t0, n_vec))

        rings = []
        for i in range(m):
            ti = tans[i]
            if i > 0:
                # Parallel transport n_vec from tans[i-1] to ti
                t_prev = tans[i - 1]
                axis = v_cross(t_prev, ti)
                al = v_len(axis)
                if al > 1e-6:
                    axis = v_scale(axis, 1.0 / al)
                    cos_a = max(-1.0, min(1.0, v_dot(t_prev, ti)))
                    ang = math.acos(cos_a)
                    # Rodrigues rotation
                    ca, sa = math.cos(ang), math.sin(ang)
                    n_vec = v_add(
                        v_add(v_scale(n_vec, ca), v_scale(v_cross(axis, n_vec), sa)),
                        v_scale(axis, v_dot(axis, n_vec) * (1.0 - ca)),
                    )
                # Re-orthogonalize
                n_vec = v_norm(v_sub(n_vec, v_scale(ti, v_dot(n_vec, ti))))
                b_vec = v_norm(v_cross(ti, n_vec))

            r = max(rads[i], 1e-5)
            p = points[i]
            ring = []
            for k in range(segs):
                a = phase + TAU * k / segs
                ca, sa = math.cos(a) * scale_xy[0] * r, math.sin(a) * scale_xy[1] * r
                pt = (
                    p[0] + n_vec[0] * ca + b_vec[0] * sa,
                    p[1] + n_vec[1] * ca + b_vec[1] * sa,
                    p[2] + n_vec[2] * ca + b_vec[2] * sa,
                )
                ring.append(pt)
            rings.append(ring)

        self.loft(
            rings,
            mat,
            cap_start=cap_start,
            cap_end=cap_end,
            ring_mats=ring_mats,
            face_mat_fn=face_mat_fn,
            closed_loop=closed_loop,
        )

    def crystal(
        self,
        base,
        tip,
        radius: float,
        segs: int = 6,
        mid_t: float = 0.68,
        mid_scale: float = 1.0,
        base_scale: float = 0.78,
        facet_mats: list[str] | None = None,
        mat: str | None = None,
        phase: float = 0.0,
        cap_base: bool = True,
    ):
        """Hexagonal (or N-sided) faceted crystal from base to pointed tip."""
        axis = v_sub(tip, base)
        length = v_len(axis)
        if length < 1e-6:
            return
        t = v_scale(axis, 1.0 / length)
        ref = (0.0, 1.0, 0.0) if abs(t[1]) < 0.9 else (1.0, 0.0, 0.0)
        u = v_norm(v_cross(t, ref))
        v = v_norm(v_cross(t, u))

        mid_pt = v_lerp(base, tip, mid_t)
        r_base = []
        r_mid = []
        for i in range(segs):
            a = phase + TAU * i / segs
            ca, sa = math.cos(a), math.sin(a)
            d = (u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa)
            r_base.append(v_add(base, v_scale(d, radius * base_scale)))
            r_mid.append(v_add(mid_pt, v_scale(d, radius * mid_scale)))

        def fmat(si):
            if facet_mats:
                return facet_mats[si % len(facet_mats)]
            return mat

        # Check orientation of r_base -> r_mid
        cm = v_lerp(base, mid_pt, 0.5)
        nrm0 = v_cross(v_sub(r_base[1], r_base[0]), v_sub(r_mid[1], r_base[0]))
        out0 = v_sub(v_scale(v_add(r_base[0], r_base[1]), 0.5), cm)
        if v_dot(nrm0, out0) < 0:
            r_base = list(reversed(r_base))
            r_mid = list(reversed(r_mid))

        for i in range(segs):
            j = (i + 1) % segs
            m = fmat(i)
            self.quad(r_base[i], r_base[j], r_mid[j], r_mid[i], m)
            self.tri(r_mid[i], r_mid[j], tip, m)

        if cap_base:
            self.poly(r_base, fmat(segs // 2), flip=True)

    def icosphere(self, center, radius: float, subdiv: int, mat: str, scale=(1.0, 1.0, 1.0), rot=(0.0, 0.0, 0.0), face_mat_fn=None):
        """Low-poly icosphere (subdiv 0=20 tris, 1=80 tris, 2=320 tris)."""
        phi = (1.0 + math.sqrt(5.0)) * 0.5
        verts = [
            v_norm(p)
            for p in [
                (-1, phi, 0), (1, phi, 0), (-1, -phi, 0), (1, -phi, 0),
                (0, -1, phi), (0, 1, phi), (0, -1, -phi), (0, 1, -phi),
                (phi, 0, -1), (phi, 0, 1), (-phi, 0, -1), (-phi, 0, 1),
            ]
        ]
        faces = [
            (0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11),
            (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
            (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9),
            (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1),
        ]
        for _ in range(subdiv):
            cache = {}
            def mid(i, j):
                k = (i, j) if i < j else (j, i)
                if k not in cache:
                    cache[k] = len(verts)
                    verts.append(v_norm(v_add(verts[i], verts[j])))
                return cache[k]
            nf = []
            for a, b, c in faces:
                ab, bc, ca = mid(a, b), mid(b, c), mid(c, a)
                nf.extend([(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)])
            faces = nf

        xverts = [xform(v_scale(v, radius), center, rot, scale) for v in verts]
        for a, b, c in faces:
            pa, pb, pc = xverts[a], xverts[b], xverts[c]
            if face_mat_fn is not None:
                nrm = tri_normal(pa, pb, pc)
                cen = ((pa[0] + pb[0] + pc[0]) / 3, (pa[1] + pb[1] + pc[1]) / 3, (pa[2] + pb[2] + pc[2]) / 3)
                m = face_mat_fn(nrm, cen)
            else:
                m = mat
            if m is not None:
                self.tri(pa, pb, pc, m)

    def ribbon(self, points, widths, thickness: float, mat: str, up_hint=(0.0, 0.0, 1.0), edge_mat=None):
        """Extruded rectangular strip/ribbon along a 3D polyline."""
        m = len(points)
        if m < 2:
            return
        if isinstance(widths, (int, float)):
            wds = [float(widths)] * m
        else:
            wds = [float(w) for w in widths]
        ht = thickness * 0.5
        rings = []
        for i in range(m):
            if i == 0:
                t = v_sub(points[1], points[0])
            elif i == m - 1:
                t = v_sub(points[-1], points[-2])
            else:
                t = v_add(v_norm(v_sub(points[i], points[i - 1])), v_norm(v_sub(points[i + 1], points[i])))
            t = v_norm(t)
            uh = up_hint(points[i], i) if callable(up_hint) else up_hint
            side = v_cross(uh, t)
            if v_len(side) < 1e-5:
                side = v_cross((0.0, 1.0, 0.0), t)
            side = v_norm(side)
            up = v_norm(v_cross(t, side))
            hw = wds[i] * 0.5
            p = points[i]
            rings.append([
                v_add(p, v_add(v_scale(side, -hw), v_scale(up, -ht))),
                v_add(p, v_add(v_scale(side,  hw), v_scale(up, -ht))),
                v_add(p, v_add(v_scale(side,  hw), v_scale(up,  ht))),
                v_add(p, v_add(v_scale(side, -hw), v_scale(up,  ht))),
            ])
        if edge_mat is not None:
            def fn(ri, si, n):
                return mat if si in (0, 2) else edge_mat
            self.loft(rings, mat, cap_start=True, cap_end=True, face_mat_fn=fn)
        else:
            self.loft(rings, mat, cap_start=True, cap_end=True)

    def extrude_poly(self, poly_2d, depth: float, mat: str, pos=(0.0, 0.0, 0.0), rot=(0.0, 0.0, 0.0), side_mat=None):
        """Extrude a 2D CCW polygon (x, y) along local Z from -depth/2 to +depth/2."""
        hz = depth * 0.5
        r0 = [xform((x, y, -hz), pos, rot) for (x, y) in poly_2d]
        r1 = [xform((x, y,  hz), pos, rot) for (x, y) in poly_2d]
        sm = side_mat or mat
        self.loft([r0, r1], sm, cap_start=True, cap_end=True, cap_start_mat=mat, cap_end_mat=mat)

    def spike(self, base, tip, r_base: float, segs: int, mat_base: str, mat_tip: str | None = None, tip_frac: float = 0.45):
        """Tapered spike with optional contrasting tip color (great for Thornwail!)."""
        if mat_tip is None or mat_tip == mat_base:
            self.crystal(base, tip, r_base, segs=segs, mid_t=0.05, mid_scale=1.0, base_scale=1.0, mat=mat_base)
            return
        axis = v_sub(tip, base)
        l = v_len(axis)
        if l < 1e-6:
            return
        t = v_scale(axis, 1.0 / l)
        ref = (0.0, 1.0, 0.0) if abs(t[1]) < 0.9 else (1.0, 0.0, 0.0)
        u = v_norm(v_cross(t, ref))
        v = v_norm(v_cross(t, u))
        mid_t = 1.0 - tip_frac
        mid_pt = v_lerp(base, tip, mid_t)
        r_mid = r_base * (1.0 - mid_t * 0.65)
        rb, rm = [], []
        for i in range(segs):
            a = TAU * i / segs
            d = v_add(v_scale(u, math.cos(a)), v_scale(v, math.sin(a)))
            rb.append(v_add(base, v_scale(d, r_base)))
            rm.append(v_add(mid_pt, v_scale(d, r_mid)))
        cm = v_lerp(base, mid_pt, 0.5)
        if v_dot(v_cross(v_sub(rb[1], rb[0]), v_sub(rm[1], rb[0])), v_sub(rb[0], cm)) < 0:
            rb, rm = list(reversed(rb)), list(reversed(rm))
        for i in range(segs):
            j = (i + 1) % segs
            self.quad(rb[i], rb[j], rm[j], rm[i], mat_base)
            self.tri(rm[i], rm[j], tip, mat_tip)
        self.poly(rb, mat_base, flip=True)

    def stats(self):
        all_pts = [p for tlist in self.tris.values() for tri in tlist for p in tri]
        if not all_pts:
            return 0, 0, (0, 0, 0), (0, 0, 0), (0, 0, 0)
        lo = tuple(min(p[k] for p in all_pts) for k in range(3))
        hi = tuple(max(p[k] for p in all_pts) for k in range(3))
        sz = tuple(hi[k] - lo[k] for k in range(3))
        nt = sum(len(v) for v in self.tris.values())
        ng = sum(len(v) for m, v in self.tris.items() if self.materials[m][1])
        return nt, ng, lo, hi, sz

    def normalize(self, target_h: float):
        """Stand mesh on Y=0, center X/Z, uniformly scale to target_h."""
        nt, ng, lo, hi, sz = self.stats()
        if sz[1] < 1e-6:
            return
        s = target_h / sz[1]
        cx = (lo[0] + hi[0]) * 0.5
        cz = (lo[2] + hi[2]) * 0.5
        y0 = lo[1]
        for m, tlist in self.tris.items():
            self.tris[m] = [
                tuple(((p[0] - cx) * s, (p[1] - y0) * s, (p[2] - cz) * s) for p in tri)
                for tri in tlist
            ]

    def export_glb(self, out_path: str | Path, target_h: float, max_w: float, max_d: float, max_tris: int = 2600):
        self.normalize(target_h)
        nt, ng, lo, hi, sz = self.stats()
        w, h, d = sz
        print(f"[{self.name}] tris={nt}/{max_tris} (glow={ng})  size={w:.3f} x {h:.3f} x {d:.3f} m  (limit {max_w:.2f} x {target_h:.2f} x {max_d:.2f})")
        if nt > max_tris:
            raise ValueError(f"{self.name}: {nt} triangles exceeds limit {max_tris}!")
        if w > max_w + 0.008:
            print(f"  WARNING: width {w:.3f} > max_w {max_w:.2f}!")
        if d > max_d + 0.008:
            print(f"  WARNING: depth {d:.3f} > max_d {max_d:.2f}!")

        bin_chunks = bytearray()
        buffer_views = []
        accessors = []
        gltf_mats = []
        meshes = []
        nodes = []

        def pad4():
            rem = len(bin_chunks) % 4
            if rem:
                bin_chunks.extend(b"\x00" * (4 - rem))

        for mname, tlist in self.tris.items():
            if not tlist:
                continue
            rgb, glow = self.materials[mname]
            lr, lg, lb = (srgb_to_lin(rgb[0]), srgb_to_lin(rgb[1]), srgb_to_lin(rgb[2]))
            mat_idx = len(gltf_mats)
            mat_def = {
                "name": mname,
                "pbrMetallicRoughness": {
                    "baseColorFactor": [round(lr, 5), round(lg, 5), round(lb, 5), 1.0],
                    "metallicFactor": 0.0,
                    "roughnessFactor": 1.0 if glow else 0.85,
                },
            }
            if glow:
                mat_def["emissiveFactor"] = [round(lr, 5), round(lg, 5), round(lb, 5)]
            gltf_mats.append(mat_def)

            # Pack non-indexed positions + flat normals
            vcount = len(tlist) * 3
            pos_bytes = bytearray()
            nrm_bytes = bytearray()
            pmin = [1e9, 1e9, 1e9]
            pmax = [-1e9, -1e9, -1e9]
            for a, b, c in tlist:
                n = tri_normal(a, b, c)
                for p in (a, b, c):
                    pos_bytes.extend(struct.pack("<fff", p[0], p[1], p[2]))
                    nrm_bytes.extend(struct.pack("<fff", n[0], n[1], n[2]))
                    for k in range(3):
                        if p[k] < pmin[k]:
                            pmin[k] = p[k]
                        if p[k] > pmax[k]:
                            pmax[k] = p[k]

            pad4()
            pos_off = len(bin_chunks)
            bin_chunks.extend(pos_bytes)
            pos_bv = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": pos_off, "byteLength": len(pos_bytes), "target": 34962})
            pos_acc = len(accessors)
            accessors.append({
                "bufferView": pos_bv,
                "componentType": 5126,
                "count": vcount,
                "type": "VEC3",
                "min": [round(x, 6) for x in pmin],
                "max": [round(x, 6) for x in pmax],
            })

            pad4()
            nrm_off = len(bin_chunks)
            bin_chunks.extend(nrm_bytes)
            nrm_bv = len(buffer_views)
            buffer_views.append({"buffer": 0, "byteOffset": nrm_off, "byteLength": len(nrm_bytes), "target": 34962})
            nrm_acc = len(accessors)
            accessors.append({
                "bufferView": nrm_bv,
                "componentType": 5126,
                "count": vcount,
                "type": "VEC3",
            })

            mesh_idx = len(meshes)
            meshes.append({
                "name": f"{self.name}_{mname}",
                "primitives": [{
                    "attributes": {"POSITION": pos_acc, "NORMAL": nrm_acc},
                    "material": mat_idx,
                }],
            })
            nodes.append({"name": f"{self.name}_{mname}", "mesh": mesh_idx})

        pad4()
        gltf = {
            "asset": {"version": "2.0", "generator": "agent-04-lowpoly-kit"},
            "scene": 0,
            "scenes": [{"name": self.name, "nodes": list(range(len(nodes)))}],
            "nodes": nodes,
            "meshes": meshes,
            "materials": gltf_mats,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{"byteLength": len(bin_chunks)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4:
            json_bytes += b" "

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
        out = Path(out_path)
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open("wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, total_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_chunks), 0x004E4942))
            f.write(bin_chunks)
        return nt, ng, (w, h, d)
