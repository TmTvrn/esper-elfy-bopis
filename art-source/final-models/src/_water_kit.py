"""Shared low-poly GLB builder for Agent 3 (Water and Goo figures).

Produces clean, closed, outward-winding, flat-colored glTF 2.0 (.glb) meshes:
- Y-up, meters, grounded at Y = 0, centered in X/Z, front facing +Z
- One flat linear color per triangle via per-color glTF materials (no textures)
- Emissive glow materials with matching baseColorFactor & emissiveFactor (max > 0.32)
"""

from __future__ import annotations

import json
import math
import struct
from collections import defaultdict
from pathlib import Path
from typing import Callable, Iterable, Sequence

import numpy as np


def hex_to_srgb(h: str) -> tuple[float, float, float]:
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (r, g, b)


def srgb_to_lin(v: float) -> float:
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def hex_to_lin(h: str) -> tuple[float, float, float]:
    r, g, b = hex_to_srgb(h)
    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b))


def mix_hex(h1: str, h2: str, t: float) -> str:
    r1, g1, b1 = hex_to_srgb(h1)
    r2, g2, b2 = hex_to_srgb(h2)
    t = max(0.0, min(1.0, t))
    r = int(round((r1 + (r2 - r1) * t) * 255))
    g = int(round((g1 + (g2 - g1) * t) * 255))
    b = int(round((b1 + (b2 - b1) * t) * 255))
    return f"#{r:02x}{g:02x}{b:02x}"


def v3(x: float, y: float, z: float) -> np.ndarray:
    return np.array([x, y, z], dtype=np.float64)


def norm(v: np.ndarray) -> np.ndarray:
    n = float(np.linalg.norm(v))
    return v / n if n > 1e-12 else np.array([0.0, 1.0, 0.0], dtype=np.float64)


def rot_matrix(rx: float = 0.0, ry: float = 0.0, rz: float = 0.0) -> np.ndarray:
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float64)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float64)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float64)
    return Ry @ Rx @ Rz


def basis_from_normal(n: Sequence[float]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Return right-handed orthonormal (right, up, forward=n) basis."""
    fwd = norm(np.asarray(n, dtype=np.float64))
    ref = np.array([0.0, 1.0, 0.0]) if abs(fwd[1]) < 0.92 else np.array([0.0, 0.0, 1.0])
    right = norm(np.cross(ref, fwd))
    up = norm(np.cross(fwd, right))
    return right, up, fwd


def catmull_rom(pts: Sequence[Sequence[float]], samples_per_seg: int = 4) -> list[np.ndarray]:
    """Evaluate open Catmull-Rom spline through control points."""
    P = [np.asarray(p, dtype=np.float64) for p in pts]
    if len(P) < 2:
        return P
    if len(P) == 2:
        return [P[0] * (1 - t) + P[1] * t for t in np.linspace(0, 1, samples_per_seg + 1)]
    ext = [P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])]
    out: list[np.ndarray] = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        steps = samples_per_seg + (1 if i == len(P) - 2 else 0)
        for s in range(steps):
            t = s / samples_per_seg
            t2 = t * t
            t3 = t2 * t
            q = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append(q)
    return out


def interp_list(vals: Sequence[float], n: int) -> list[float]:
    if len(vals) == n:
        return list(vals)
    xs = np.linspace(0.0, 1.0, len(vals))
    ts = np.linspace(0.0, 1.0, n)
    return [float(v) for v in np.interp(ts, xs, vals)]


def _col_pair(c, default_glow: bool = False) -> tuple[str, bool]:
    if isinstance(c, tuple):
        return (c[0].lower(), bool(c[1]))
    return (str(c).lower(), default_glow)


class MeshBuilder:
    """Flat-colored low-poly triangle collector with solid sculpted primitives."""

    def __init__(self, name: str):
        self.name = name
        self.buckets: dict[tuple[str, bool], list[tuple[np.ndarray, np.ndarray, np.ndarray]]] = defaultdict(list)

    @property
    def tri_count(self) -> int:
        return sum(len(v) for v in self.buckets.values())

    def add_tri(self, p0, p1, p2, col: str, glow: bool = False) -> None:
        a = np.asarray(p0, dtype=np.float64)
        b = np.asarray(p1, dtype=np.float64)
        c = np.asarray(p2, dtype=np.float64)
        cr = np.cross(b - a, c - a)
        if float(np.dot(cr, cr)) < 1e-13:
            return
        self.buckets[(col.lower(), bool(glow))].append((a, b, c))

    def add_quad(self, p0, p1, p2, p3, col: str, glow: bool = False, flip_diag: bool = False) -> None:
        if not flip_diag:
            self.add_tri(p0, p1, p2, col, glow)
            self.add_tri(p0, p2, p3, col, glow)
        else:
            self.add_tri(p0, p1, p3, col, glow)
            self.add_tri(p1, p2, p3, col, glow)

    def add_lathe(
        self,
        profile: Sequence[tuple[float, float]],
        center=(0.0, 0.0, 0.0),
        segs: int = 12,
        col: str = "#cccccc",
        glow: bool = False,
        r_mod: Callable[[float, int, float, float], float] | None = None,
        y_mod: Callable[[float, int, float, float], float] | None = None,
        col_fn: Callable[[int, int, float, np.ndarray, np.ndarray], str | tuple[str, bool]] | None = None,
        cap_bot: bool = True,
        cap_top: bool = True,
        rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
        scale: tuple[float, float, float] = (1.0, 1.0, 1.0),
        angle_offset: float = 0.0,
    ) -> None:
        """Closed surface of revolution around Y axis, profile ordered bottom -> top."""
        cx, cy, cz = center
        R = rot_matrix(*rot)
        sx, sy, sz = scale

        def xform(pt: np.ndarray) -> np.ndarray:
            p = np.array([pt[0] * sx, pt[1] * sy, pt[2] * sz], dtype=np.float64)
            return R @ p + np.array([cx, cy, cz], dtype=np.float64)

        rings: list[list[np.ndarray]] = []
        for i, (r, y) in enumerate(profile):
            ring = []
            for j in range(segs):
                th = angle_offset + 2.0 * math.pi * j / segs
                rr = r_mod(th, i, r, y) if r_mod else r
                yy = y_mod(th, i, r, y) if y_mod else y
                # theta=0 -> +Z, theta=pi/2 -> +X so +Z is front; CCW looking from +Y?
                # Wait: x = rr*sin(th), z = rr*cos(th):
                # As j increases (th increases), point moves from +Z toward +X (CCW from +Y!).
                # Wait: from +Y looking down, +X is right, +Z is down; +Z -> +X is CCW!
                # Let's verify cross product:
                # p00=(0,0,1), p01=(1,0,0), p10=(0,1,1):
                # (p01-p00) = (1,0,-1); (p10-p00) = (0,1,0)
                # cross = (0 - (-1), 0 - 0, 1 - 0) = (1, 0, 1) -> OUTWARD!
                pt = np.array([rr * math.sin(th), yy, rr * math.cos(th)], dtype=np.float64)
                ring.append(xform(pt))
            rings.append(ring)

        for i in range(len(rings) - 1):
            for j in range(segs):
                jn = (j + 1) % segs
                p00, p01 = rings[i][j], rings[i][jn]
                p10, p11 = rings[i + 1][j], rings[i + 1][jn]
                mid = 0.25 * (p00 + p01 + p10 + p11)
                nrm = norm(np.cross(p01 - p00, p10 - p00))
                th_mid = angle_offset + 2.0 * math.pi * (j + 0.5) / segs
                c, g = _col_pair(col_fn(i, j, th_mid, mid, nrm), glow) if col_fn else (col, glow)
                self.add_quad(p00, p01, p11, p10, c, g)

        if cap_bot and profile[0][0] > 1e-5:
            yb = sum(p[1] for p in rings[0]) / segs
            # Use local center at profile[0][1]
            cbot = xform(np.array([0.0, profile[0][1], 0.0]))
            for j in range(segs):
                jn = (j + 1) % segs
                # Outward normal is -Y: (cbot, p01, p00)
                mid = (cbot + rings[0][jn] + rings[0][j]) / 3.0
                nrm = norm(np.cross(rings[0][jn] - cbot, rings[0][j] - cbot))
                th_mid = angle_offset + 2.0 * math.pi * (j + 0.5) / segs
                c, g = _col_pair(col_fn(-1, j, th_mid, mid, nrm), glow) if col_fn else (col, glow)
                self.add_tri(cbot, rings[0][jn], rings[0][j], c, g)

        if cap_top and profile[-1][0] > 1e-5:
            ctop = xform(np.array([0.0, profile[-1][1], 0.0]))
            top = rings[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                # Outward normal is +Y: (ctop, p_j, p_jn)
                mid = (ctop + top[j] + top[jn]) / 3.0
                nrm = norm(np.cross(top[j] - ctop, top[jn] - ctop))
                th_mid = angle_offset + 2.0 * math.pi * (j + 0.5) / segs
                c, g = _col_pair(col_fn(len(rings) - 1, j, th_mid, mid, nrm), glow) if col_fn else (col, glow)
                self.add_tri(ctop, top[j], top[jn], c, g)

    def add_ellipsoid(
        self,
        center=(0.0, 0.0, 0.0),
        radii=(0.2, 0.2, 0.2),
        segs: int = 12,
        rings: int = 8,
        col: str = "#cccccc",
        glow: bool = False,
        deform: Callable[[np.ndarray, float, float], np.ndarray] | None = None,
        col_fn: Callable[[int, int, float, np.ndarray, np.ndarray], str | tuple[str, bool]] | None = None,
        rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    ) -> None:
        """Sculptable UV ellipsoid with closed poles and outward CCW winding."""
        cx, cy, cz = center
        rx, ry, rz = radii
        R = rot_matrix(*rot)

        def pt_at(phi: float, th: float) -> np.ndarray:
            # phi in [-pi/2, pi/2] (south to north), th in [0, 2pi)
            cp, sp = math.cos(phi), math.sin(phi)
            u = np.array([cp * math.sin(th), sp, cp * math.cos(th)], dtype=np.float64)
            p = np.array([u[0] * rx, u[1] * ry, u[2] * rz], dtype=np.float64)
            if deform:
                p = np.asarray(deform(p, phi, th), dtype=np.float64)
            return R @ p + np.array([cx, cy, cz], dtype=np.float64)

        south = pt_at(-math.pi / 2, 0.0)
        north = pt_at(math.pi / 2, 0.0)
        lat_rings: list[list[np.ndarray]] = []
        for i in range(1, rings):
            phi = -math.pi / 2 + math.pi * i / rings
            lat_rings.append([pt_at(phi, 2.0 * math.pi * j / segs) for j in range(segs)])

        # South cap
        r0 = lat_rings[0]
        for j in range(segs):
            jn = (j + 1) % segs
            mid = (south + r0[jn] + r0[j]) / 3.0
            nrm = norm(np.cross(r0[jn] - south, r0[j] - south))
            th = 2.0 * math.pi * (j + 0.5) / segs
            c, g = _col_pair(col_fn(0, j, th, mid, nrm), glow) if col_fn else (col, glow)
            self.add_tri(south, r0[jn], r0[j], c, g)

        # Middle bands
        for i in range(len(lat_rings) - 1):
            for j in range(segs):
                jn = (j + 1) % segs
                p00, p01 = lat_rings[i][j], lat_rings[i][jn]
                p10, p11 = lat_rings[i + 1][j], lat_rings[i + 1][jn]
                mid = 0.25 * (p00 + p01 + p10 + p11)
                nrm = norm(np.cross(p01 - p00, p10 - p00))
                th = 2.0 * math.pi * (j + 0.5) / segs
                c, g = _col_pair(col_fn(i + 1, j, th, mid, nrm), glow) if col_fn else (col, glow)
                self.add_quad(p00, p01, p11, p10, c, g)

        # North cap
        rt = lat_rings[-1]
        for j in range(segs):
            jn = (j + 1) % segs
            mid = (north + rt[j] + rt[jn]) / 3.0
            nrm = norm(np.cross(rt[j] - north, rt[jn] - north))
            th = 2.0 * math.pi * (j + 0.5) / segs
            c, g = _col_pair(col_fn(rings - 1, j, th, mid, nrm), glow) if col_fn else (col, glow)
            self.add_tri(north, rt[j], rt[jn], c, g)

    def add_tube(
        self,
        pts: Sequence[Sequence[float]],
        radii: float | Sequence[float] | Sequence[tuple[float, float]],
        segs: int = 8,
        col: str = "#cccccc",
        glow: bool = False,
        shape_fn: Callable[[float, float], float] | None = None,
        col_fn: Callable[[int, int, float, np.ndarray, np.ndarray], str | tuple[str, bool]] | None = None,
        cap0: bool = True,
        cap1: bool = True,
        closed: bool = False,
        twist: float = 0.0,
    ) -> None:
        """Sweep a parallel-transported cross-section along a 3D polyline."""
        P = [np.asarray(p, dtype=np.float64) for p in pts]
        n = len(P)
        if n < 2:
            return
        if isinstance(radii, (int, float)):
            rad_pairs = [(float(radii), float(radii))] * n
        elif isinstance(radii[0], (tuple, list)):
            rad_pairs = [(float(a), float(b)) for a, b in radii]
        else:
            rl = interp_list([float(x) for x in radii], n)
            rad_pairs = [(r, r) for r in rl]

        # Tangents
        T: list[np.ndarray] = []
        for i in range(n):
            if closed:
                t = P[(i + 1) % n] - P[(i - 1) % n]
            elif i == 0:
                t = P[1] - P[0]
            elif i == n - 1:
                t = P[-1] - P[-2]
            else:
                t = P[i + 1] - P[i - 1]
            T.append(norm(t))

        # Initial normal via parallel transport
        ref = np.array([0.0, 0.0, 1.0]) if abs(T[0][2]) < 0.9 else np.array([1.0, 0.0, 0.0])
        N_vec = norm(np.cross(ref, T[0]))
        B_vec = norm(np.cross(T[0], N_vec))
        frames: list[tuple[np.ndarray, np.ndarray, np.ndarray]] = [(T[0], N_vec, B_vec)]
        for i in range(1, n):
            t_prev = T[i - 1]
            t_cur = T[i]
            axis = np.cross(t_prev, t_cur)
            sin_a = float(np.linalg.norm(axis))
            cos_a = float(np.clip(np.dot(t_prev, t_cur), -1.0, 1.0))
            if sin_a > 1e-8:
                k = axis / sin_a
                angle = math.atan2(sin_a, cos_a)
                # Rodrigues rotation of N_vec around k
                N_vec = (
                    N_vec * math.cos(angle)
                    + np.cross(k, N_vec) * math.sin(angle)
                    + k * np.dot(k, N_vec) * (1.0 - math.cos(angle))
                )
            N_vec = norm(N_vec - np.dot(N_vec, t_cur) * t_cur)
            B_vec = norm(np.cross(t_cur, N_vec))
            frames.append((t_cur, N_vec, B_vec))

        rings: list[list[np.ndarray]] = []
        for i in range(n):
            t_param = i / max(1, n - 1)
            _, nv, bv = frames[i]
            ra, rb = rad_pairs[i]
            ring = []
            for j in range(segs):
                th = 2.0 * math.pi * j / segs + twist * t_param
                s = shape_fn(th, t_param) if shape_fn else 1.0
                # Cross product check:
                # Going along T (say +Y), N=(1,0,0), B=(0,0,-1) since T x N = (0,1,0)x(1,0,0)=(0,0,-1).
                # Wait: (T, N, B) has T x N = B => N x B = T!
                # Let ring(th) = cos(th)*N + sin(th)*B.
                # p00 = N, p01 = B (increasing th), p10 = N + T.
                # (p01 - p00) x (p10 - p00) = (B - N) x T = B x T - N x T = N - (-B) = N + B -> OUTWARD!
                # Wait: verify! N x B = T => B x T = N, T x N = B => N x T = -B!
                # So (B - N) x T = B x T - N x T = N + B -> OUTWARD!!
                # Therefore add_quad(p00, p01, p11, p10) has OUTWARD normal!
                pt = P[i] + (ra * s * math.cos(th)) * nv + (rb * s * math.sin(th)) * bv
                ring.append(pt)
            rings.append(ring)

        seg_count = n if closed else n - 1
        for i in range(seg_count):
            inext = (i + 1) % n
            for j in range(segs):
                jn = (j + 1) % segs
                p00, p01 = rings[i][j], rings[i][jn]
                p10, p11 = rings[inext][j], rings[inext][jn]
                mid = 0.25 * (p00 + p01 + p10 + p11)
                nrm = norm(np.cross(p01 - p00, p10 - p00))
                th = 2.0 * math.pi * (j + 0.5) / segs
                c, g = _col_pair(col_fn(i, j, th, mid, nrm), glow) if col_fn else (col, glow)
                self.add_quad(p00, p01, p11, p10, c, g)

        if not closed and cap0:
            c0 = P[0]
            r0 = rings[0]
            for j in range(segs):
                jn = (j + 1) % segs
                mid = (c0 + r0[jn] + r0[j]) / 3.0
                nrm = norm(np.cross(r0[jn] - c0, r0[j] - c0))
                c, g = _col_pair(col_fn(0, j, 0.0, mid, nrm), glow) if col_fn else (col, glow)
                self.add_tri(c0, r0[jn], r0[j], c, g)

        if not closed and cap1:
            c1 = P[-1]
            r1 = rings[-1]
            for j in range(segs):
                jn = (j + 1) % segs
                mid = (c1 + r1[j] + r1[jn]) / 3.0
                nrm = norm(np.cross(r1[j] - c1, r1[jn] - c1))
                c, g = _col_pair(col_fn(n - 1, j, 0.0, mid, nrm), glow) if col_fn else (col, glow)
                self.add_tri(c1, r1[j], r1[jn], c, g)

    def add_torus(
        self,
        center=(0.0, 0.0, 0.0),
        R: float = 0.2,
        r: float = 0.03,
        segs_u: int = 14,
        segs_v: int = 6,
        axis=(0.0, 1.0, 0.0),
        col: str = "#cccccc",
        col_fn=None,
        glow: bool = False,
    ) -> None:
        right, up, fwd = basis_from_normal(axis)
        c = np.asarray(center, dtype=np.float64)
        pts = [c + R * (math.cos(2 * math.pi * i / segs_u) * right + math.sin(2 * math.pi * i / segs_u) * up) for i in range(segs_u)]
        self.add_tube(pts, r, segs=segs_v, col=col, glow=glow, col_fn=col_fn, closed=True)

    def add_blade(
        self,
        pts: Sequence[Sequence[float]],
        widths: Sequence[float],
        thicknesses: Sequence[float],
        col_mid: str,
        col_edge: str,
        col_tip: str | None = None,
        glow: bool = False,
        up_hint=(0.0, 0.0, 1.0),
        twist: float = 0.0,
    ) -> None:
        """Closed 3D diamond-section blade/kelp-frond/ribbon/flame with distinct midrib & edges."""
        P = [np.asarray(p, dtype=np.float64) for p in pts]
        n = len(P)
        W = interp_list(widths, n)
        H = interp_list(thicknesses, n)
        hint = norm(np.asarray(up_hint, dtype=np.float64))

        # Build 4-point diamond rings: [edge+, ridge+, edge-, ridge-]
        rings: list[list[np.ndarray]] = []
        prev_side = None
        for i in range(n):
            t_param = i / max(1, n - 1)
            tang = norm(P[min(i + 1, n - 1)] - P[max(i - 1, 0)])
            if prev_side is None:
                side = np.cross(hint, tang)
                if np.linalg.norm(side) < 1e-4:
                    side = np.cross(np.array([1.0, 0.0, 0.0]), tang)
                side = norm(side)
            else:
                side = norm(prev_side - np.dot(prev_side, tang) * tang)
            prev_side = side
            thick_dir = norm(np.cross(tang, side))
            if twist:
                ang = twist * t_param
                ca, sa = math.cos(ang), math.sin(ang)
                side, thick_dir = ca * side + sa * thick_dir, -sa * side + ca * thick_dir
            w = W[i] * 0.5
            h = H[i] * 0.5
            # Verify winding: (side, thick_dir) with tang x side = thick_dir => side x thick_dir = tang!
            # Order around ring: +side, +thick, -side, -thick -> same CCW sense as add_tube!
            rings.append([
                P[i] + w * side,
                P[i] + h * thick_dir,
                P[i] - w * side,
                P[i] - h * thick_dir,
            ])

        for i in range(n - 1):
            t_mid = (i + 0.5) / max(1, n - 1)
            use_tip = col_tip is not None and t_mid > 0.72
            for j in range(4):
                jn = (j + 1) % 4
                p00, p01 = rings[i][j], rings[i][jn]
                p10, p11 = rings[i + 1][j], rings[i + 1][jn]
                # j=0 (+side -> +thick) and j=3 (-thick -> +side) are edge+ side; alternate mid/edge cleanly
                # Better: color ridge-facing vs edge-facing or alternate per longitudinal zone
                # Even better: front-left/back-right get midrib vs edge tint!
                c = col_tip if use_tip else (col_mid if j in (1, 3) else col_edge)
                self.add_quad(p00, p01, p11, p10, c, glow)

        # Cap base & tip
        b0 = P[0]
        for j in range(4):
            jn = (j + 1) % 4
            self.add_tri(b0, rings[0][jn], rings[0][j], col_mid, glow)
        b1 = P[-1]
        ct = col_tip or col_edge
        for j in range(4):
            jn = (j + 1) % 4
            self.add_tri(b1, rings[-1][j], rings[-1][jn], ct, glow)

    def add_gem(
        self,
        center=(0.0, 0.0, 0.0),
        radii=(0.05, 0.08, 0.05),
        sides: int = 6,
        col_top: str | None = None,
        col_mid: str = "#80d8ff",
        col_bot: str | None = None,
        rot=(0.0, 0.0, 0.0),
        glow: bool = False,
        waist_y: float = -0.15,
        glint_side: int | None = 0,
        glint_col: str = "#ffffff",
    ) -> None:
        """Crisp 6- or 8-sided faceted droplet / crystal gem with optional glint facet."""
        cx, cy, cz = center
        rx, ry, rz = radii
        R = rot_matrix(*rot)
        ctop = col_top or col_mid
        cbot = col_bot or col_mid

        def xf(p):
            return R @ np.asarray(p, dtype=np.float64) + np.array([cx, cy, cz], dtype=np.float64)

        top = xf([0.0, ry, 0.0])
        bot = xf([0.0, -ry, 0.0])
        ring = [
            xf([rx * math.sin(2 * math.pi * j / sides), ry * waist_y, rz * math.cos(2 * math.pi * j / sides)])
            for j in range(sides)
        ]
        for j in range(sides):
            jn = (j + 1) % sides
            c_up = glint_col if (glint_side is not None and j == glint_side) else ctop
            self.add_tri(top, ring[j], ring[jn], c_up, glow)
            self.add_tri(bot, ring[jn], ring[j], cbot, glow)

    def add_box(
        self,
        center=(0.0, 0.0, 0.0),
        size=(0.1, 0.1, 0.1),
        rot=(0.0, 0.0, 0.0),
        col: str = "#cccccc",
        glow: bool = False,
        col_top: str | None = None,
    ) -> None:
        cx, cy, cz = center
        hx, hy, hz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
        R = rot_matrix(*rot)
        corners = [
            R @ np.array([sx * hx, sy * hy, sz * hz], dtype=np.float64) + np.array([cx, cy, cz])
            for sx in (-1, 1)
            for sy in (-1, 1)
            for sz in (-1, 1)
        ]
        # index: (sx>0)*4 + (sy>0)*2 + (sz>0)
        # 0:---, 1:--+, 2:-+-, 3:-++, 4:+--, 5:+-+, 6:++-, 7:+++
        faces = [
            (1, 5, 7, 3, col),       # +Z
            (4, 0, 2, 6, col),       # -Z
            (5, 4, 6, 7, col),       # +X
            (0, 1, 3, 2, col),       # -X
            (3, 7, 6, 2, col_top or col),  # +Y
            (0, 4, 5, 1, col),       # -Y
        ]
        for a, b, c, d, fc in faces:
            self.add_quad(corners[a], corners[b], corners[c], corners[d], fc, glow)

    def add_prism(
        self,
        poly_xz: Sequence[tuple[float, float]],
        y0: float,
        y1: float,
        center=(0.0, 0.0, 0.0),
        rot=(0.0, 0.0, 0.0),
        col_top: str = "#cccccc",
        col_side: str | None = None,
        col_bot: str | None = None,
        glow: bool = False,
        top_scale: float = 1.0,
    ) -> None:
        """Closed vertical extruded prism from CCW polygon in XZ plane (looking from +Y).
        Note: CCW in XZ when looking from +Y means (0,1)->(1,0)->(0,-1)->(-1,0).
        """
        cx, cy, cz = center
        R = rot_matrix(*rot)
        cside = col_side or col_top
        cbot = col_bot or cside
        pts = [(float(x), float(z)) for x, z in poly_xz]
        # Ensure CCW from +Y: signed area sum(x_i * z_{i+1} - x_{i+1} * z_i)
        # For (0,1)->(1,0)->(0,-1)->(-1,0): (0*0 - 1*1) + (1*-1 - 0*0) + ... = -4 < 0!
        # Let's double check! (0,1) to (1,0): cross((1,0,-1), (0,1,0)) = (1, 0, 1) OUTWARD!
        # So signed area in (x,z) for outward-CCW-from-+Y is NEGATIVE!
        area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
        if area > 0:
            pts = list(reversed(pts))

        mx = sum(p[0] for p in pts) / len(pts)
        mz = sum(p[1] for p in pts) / len(pts)

        def xf(x, y, z):
            return R @ np.array([x, y, z], dtype=np.float64) + np.array([cx, cy, cz])

        bot = [xf(x, y0, z) for x, z in pts]
        top = [xf(mx + (x - mx) * top_scale, y1, mz + (z - mz) * top_scale) for x, z in pts]
        c_bot = xf(mx, y0, mz)
        c_top = xf(mx, y1, mz)
        n = len(pts)
        for i in range(n):
            inext = (i + 1) % n
            self.add_quad(bot[i], bot[inext], top[inext], top[i], cside, glow)
            self.add_tri(c_top, top[i], top[inext], col_top, glow)
            self.add_tri(c_bot, bot[inext], bot[i], cbot, glow)

    def add_hollow_cyl(
        self,
        center=(0.0, 0.0, 0.0),
        axis=(0.0, 0.0, 1.0),
        r_out0: float = 0.14,
        r_out1: float = 0.16,
        r_in0: float = 0.07,
        r_in1: float = 0.085,
        length: float = 0.25,
        segs: int = 12,
        col_out: str = "#70d0c0",
        col_rim: str = "#b8f4e8",
        col_in: str = "#163840",
        lip_flare: float = 0.0,
        close_back: bool = True,
    ) -> None:
        """True hollow cylinder / bottle-neck snout with a real open hole."""
        right, up, fwd = basis_from_normal(axis)
        c = np.asarray(center, dtype=np.float64)

        def ring(z_off: float, r: float) -> list[np.ndarray]:
            return [
                c
                + z_off * fwd
                + r * (math.cos(2 * math.pi * j / segs) * right + math.sin(2 * math.pi * j / segs) * up)
                for j in range(segs)
            ]

        # Note: right x up = fwd => as j increases around (right, up), moving +fwd gives outward normal on outer wall!
        # Let's check: p00=right, p01=up, p10=right+fwd.
        # (p01-p00) x (p10-p00) = (up-right) x fwd = up x fwd - right x fwd = right - (-up) = right + up -> OUTWARD!
        o0 = ring(0.0, r_out0)
        o_mid = ring(length * 0.78, r_out1)
        o1 = ring(length, r_out1 + lip_flare)
        o_lip = ring(length + lip_flare * 0.55, r_out1 + lip_flare * 0.35)
        i1 = ring(length, r_in1)
        i0 = ring(length * 0.06, r_in0)

        for j in range(segs):
            jn = (j + 1) % segs
            # Outer wall
            self.add_quad(o0[j], o0[jn], o_mid[jn], o_mid[j], col_out)
            if lip_flare > 1e-4:
                self.add_quad(o_mid[j], o_mid[jn], o1[jn], o1[j], col_rim)
                self.add_quad(o1[j], o1[jn], o_lip[jn], o_lip[j], col_rim)
                self.add_quad(o_lip[j], o_lip[jn], i1[jn], i1[j], col_rim)
            else:
                self.add_quad(o_mid[j], o_mid[jn], o1[jn], o1[j], col_out)
                self.add_quad(o1[j], o1[jn], i1[jn], i1[j], col_rim)
            # Inner wall (facing inward = reversed winding)
            self.add_quad(i1[j], i1[jn], i0[jn], i0[j], col_in)
            if close_back:
                # Back cap closing the deep cavity
                self.add_tri(c + length * 0.06 * fwd, i0[j], i0[jn], col_in)
                # Back outer ring cap (faces -fwd)
                self.add_quad(o0[jn], o0[j], i0[j], i0[jn], col_out)

    def add_eye(
        self,
        center=(0.0, 0.0, 0.0),
        normal_dir=(0.0, 0.0, 1.0),
        radius: float = 0.06,
        iris_col: str = "#22aaff",
        pupil_col: str = "#0a1018",
        sclera_col: str | None = "#e8f6ff",
        glint_col: str = "#ffffff",
        glow_iris: bool = False,
        bulge: float = 0.45,
        segs: int = 8,
    ) -> None:
        """Sculpted low-poly eye with clear sclera/iris/pupil/glint layers that read at 4 m."""
        right, up, fwd = basis_from_normal(normal_dir)
        c = np.asarray(center, dtype=np.float64)

        def pt(dx: float, dy: float, dz: float) -> np.ndarray:
            return c + dx * right + dy * up + dz * fwd

        # Base outer dome (sclera or iris)
        outer_col = sclera_col or iris_col
        r_outer = radius
        r_iris = radius * (0.72 if sclera_col else 0.96)
        r_pupil = radius * 0.38
        z_iris = radius * bulge * 0.62
        z_pupil = radius * bulge * 0.92
        z_tip = radius * bulge * 1.04

        ring0 = [pt(r_outer * math.cos(2 * math.pi * j / segs), r_outer * math.sin(2 * math.pi * j / segs), -radius * 0.15) for j in range(segs)]
        ring1 = [pt(r_iris * math.cos(2 * math.pi * j / segs), r_iris * math.sin(2 * math.pi * j / segs), z_iris) for j in range(segs)]
        ring2 = [pt(r_pupil * math.cos(2 * math.pi * j / segs), r_pupil * math.sin(2 * math.pi * j / segs), z_pupil) for j in range(segs)]
        tip = pt(0.0, 0.0, z_tip)

        for j in range(segs):
            jn = (j + 1) % segs
            # Sclera ring (or outer iris)
            self.add_quad(ring0[j], ring0[jn], ring1[jn], ring1[j], outer_col, glow_iris and sclera_col is None)
            # Iris band
            self.add_quad(ring1[j], ring1[jn], ring2[jn], ring2[j], iris_col, glow_iris)
            # Pupil center
            self.add_tri(tip, ring2[j], ring2[jn], pupil_col, False)

        # Crisp white glint facet sitting cleanly proud on upper-right of iris/pupil border
        g_rad = radius * 0.24
        gc = pt(radius * 0.28, radius * 0.28, z_pupil + radius * 0.12)
        g0 = gc + g_rad * (-right)
        g1 = gc + g_rad * (-up)
        g2 = gc + g_rad * (right)
        g3 = gc + g_rad * (up)
        g_tip = gc + radius * 0.06 * fwd
        # Tiny 4-tri glint diamond (always proud, never z-fights)
        self.add_tri(g_tip, g0, g1, glint_col, True)
        self.add_tri(g_tip, g1, g2, glint_col, True)
        self.add_tri(g_tip, g2, g3, glint_col, True)
        self.add_tri(g_tip, g3, g0, glint_col, True)

    def add_barnacle(
        self,
        center=(0.0, 0.0, 0.0),
        normal_dir=(0.0, 1.0, 0.0),
        radius: float = 0.07,
        height: float = 0.065,
        col_shell: str = "#dfd4c8",
        col_stripe: str = "#a07a78",
        col_hole: str = "#262024",
        sides: int = 6,
    ) -> None:
        right, up, fwd = basis_from_normal(normal_dir)
        c = np.asarray(center, dtype=np.float64)

        def ring(r: float, z: float) -> list[np.ndarray]:
            return [
                c + z * fwd + r * (math.cos(2 * math.pi * j / sides) * right + math.sin(2 * math.pi * j / sides) * up)
                for j in range(sides)
            ]

        r_base = ring(radius, -height * 0.15)
        r_top = ring(radius * 0.56, height)
        r_in = ring(radius * 0.34, height * 0.92)
        hole_c = c + height * 0.45 * fwd

        for j in range(sides):
            jn = (j + 1) % sides
            fc = col_shell if j % 2 == 0 else col_stripe
            self.add_quad(r_base[j], r_base[jn], r_top[jn], r_top[j], fc)
            self.add_quad(r_top[j], r_top[jn], r_in[jn], r_in[j], col_shell)
            self.add_tri(hole_c, r_in[j], r_in[jn], col_hole)

    def bounds(self) -> tuple[np.ndarray, np.ndarray]:
        lo = np.array([1e9, 1e9, 1e9], dtype=np.float64)
        hi = np.array([-1e9, -1e9, -1e9], dtype=np.float64)
        for tris in self.buckets.values():
            for a, b, c in tris:
                for p in (a, b, c):
                    lo = np.minimum(lo, p)
                    hi = np.maximum(hi, p)
        return lo, hi

    def transform_all(self, scale: float = 1.0, translate=(0.0, 0.0, 0.0)) -> None:
        t = np.asarray(translate, dtype=np.float64)
        for key, tris in self.buckets.items():
            self.buckets[key] = [(a * scale + t, b * scale + t, c * scale + t) for a, b, c in tris]

    def export_glb(
        self,
        out_path: str | Path,
        target_h: float,
        max_w: float,
        max_d: float,
        max_tris: int,
        fit_to_target_h: bool = True,
    ) -> dict:
        """Ground at Y=0, center X/Z, fit height, validate bounds/budget, write binary GLB."""
        lo, hi = self.bounds()
        size = hi - lo
        s = (target_h / size[1]) if (fit_to_target_h and size[1] > 1e-6) else 1.0
        # Center X/Z and ground Y=0
        cx = 0.5 * (lo[0] + hi[0])
        cz = 0.5 * (lo[2] + hi[2])
        self.transform_all(scale=s, translate=(-cx * s, -lo[1] * s, -cz * s))

        lo, hi = self.bounds()
        size = hi - lo
        w, h, d = float(size[0]), float(size[1]), float(size[2])
        nt = self.tri_count

        status = "OK"
        if nt > max_tris:
            status = f"OVER TRIS ({nt} > {max_tris})"
        if w > max_w + 0.005 or d > max_d + 0.005:
            status = f"OVER BOUNDS ({w:.2f}x{h:.2f}x{d:.2f} vs max {max_w:.2f}x{target_h:.2f}x{max_d:.2f})"

        # Pack glTF 2.0 binary
        bin_chunks: list[bytes] = []
        buffer_views: list[dict] = []
        accessors: list[dict] = []
        materials: list[dict] = []
        primitives: list[dict] = []
        byte_offset = 0

        def append_buffer(arr: np.ndarray, target: int) -> tuple[int, list[float], list[float]]:
            nonlocal byte_offset
            arr32 = np.ascontiguousarray(arr, dtype=np.float32)
            raw = arr32.tobytes()
            bv_idx = len(buffer_views)
            buffer_views.append(
                {
                    "buffer": 0,
                    "byteOffset": byte_offset,
                    "byteLength": len(raw),
                    "target": target,
                }
            )
            bin_chunks.append(raw)
            byte_offset += len(raw)
            mn = arr32.min(axis=0).tolist()
            mx = arr32.max(axis=0).tolist()
            return bv_idx, mn, mx

        for (col_hex, glow), tris in sorted(self.buckets.items()):
            if not tris:
                continue
            r, g, b = hex_to_lin(col_hex)
            mat: dict = {
                "name": f"{col_hex}_{'glow' if glow else 'solid'}",
                "pbrMetallicRoughness": {
                    "baseColorFactor": [round(r, 5), round(g, 5), round(b, 5), 1.0],
                    "metallicFactor": 0.0,
                    "roughnessFactor": 0.9,
                },
            }
            if glow:
                # Ensure figure-thinner.mjs Math.max(...g) > 0.3 triggers reliably
                m = max(r, g, b)
                boost = (0.36 / m) if (0 < m <= 0.32) else 1.0
                mat["emissiveFactor"] = [
                    round(min(1.0, r * boost), 5),
                    round(min(1.0, g * boost), 5),
                    round(min(1.0, b * boost), 5),
                ]
            mat_idx = len(materials)
            materials.append(mat)

            pos_list = []
            nrm_list = []
            for a, b_pt, c_pt in tris:
                nrm = norm(np.cross(b_pt - a, c_pt - a))
                pos_list.extend([a, b_pt, c_pt])
                nrm_list.extend([nrm, nrm, nrm])
            pos_arr = np.asarray(pos_list, dtype=np.float32)
            nrm_arr = np.asarray(nrm_list, dtype=np.float32)

            pos_bv, pos_min, pos_max = append_buffer(pos_arr, 34962)
            pos_acc = len(accessors)
            accessors.append(
                {
                    "bufferView": pos_bv,
                    "componentType": 5126,
                    "count": len(pos_arr),
                    "type": "VEC3",
                    "min": [float(x) for x in pos_min],
                    "max": [float(x) for x in pos_max],
                }
            )

            nrm_bv, _, _ = append_buffer(nrm_arr, 34962)
            nrm_acc = len(accessors)
            accessors.append(
                {
                    "bufferView": nrm_bv,
                    "componentType": 5126,
                    "count": len(nrm_arr),
                    "type": "VEC3",
                }
            )

            primitives.append(
                {
                    "attributes": {"POSITION": pos_acc, "NORMAL": nrm_acc},
                    "material": mat_idx,
                    "mode": 4,
                }
            )

        bin_data = b"".join(bin_chunks)
        bin_pad = (-len(bin_data)) % 4
        if bin_pad:
            bin_data += b"\x00" * bin_pad

        gltf = {
            "asset": {"version": "2.0", "generator": "water-kit"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{"mesh": 0, "name": self.name}],
            "meshes": [{"name": self.name, "primitives": primitives}],
            "materials": materials,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{"byteLength": len(bin_data)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        json_pad = (-len(json_bytes)) % 4
        if json_pad:
            json_bytes += b" " * json_pad

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
        out = Path(out_path)
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open("wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, total_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_data), 0x004E4942))
            f.write(bin_data)

        info = {
            "slug": self.name,
            "tris": nt,
            "max_tris": max_tris,
            "w": round(w, 2),
            "h": round(h, 2),
            "d": round(d, 2),
            "max_w": max_w,
            "max_d": max_d,
            "materials": len(materials),
            "bytes": total_len,
            "status": status,
        }
        print(
            f"[{self.name}] {nt}/{max_tris} tris | "
            f"{w:.2f} x {h:.2f} x {d:.2f} m (limit <= {max_w:.2f} x {target_h:.2f} x {max_d:.2f}) | "
            f"{len(materials)} mats | {total_len // 1024} KB | {status}"
        )
        return info
