"""Shared low-poly GLB mesh builder for Agent 5 giant toys and landmarks.

Conventions (matching park/tools/bakes/figure-thinner.mjs):
- Units: meters, right-handed Y-up, floor at Y = 0, front facing +Z.
- Flat per-triangle color via glTF material baseColorFactor (linear RGB) and
  optional emissiveFactor (for glowing parts). No textures.
- Outward-facing CCW triangle winding.
"""

from __future__ import annotations

import json
import math
import os
import struct
from typing import Iterable, Sequence

import numpy as np


def srgb_to_lin(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(h: str) -> tuple[float, float, float]:
    h = h.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b))


def rot_matrix(rx: float = 0.0, ry: float = 0.0, rz: float = 0.0) -> np.ndarray:
    """Euler XYZ rotation matrix (Rz @ Ry @ Rx)."""
    m = np.eye(3, dtype=np.float64)
    if rx:
        c, s = math.cos(rx), math.sin(rx)
        m = np.array([[1, 0, 0], [0, c, -s], [0, s, c]], dtype=np.float64) @ m
    if ry:
        c, s = math.cos(ry), math.sin(ry)
        m = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], dtype=np.float64) @ m
    if rz:
        c, s = math.cos(rz), math.sin(rz)
        m = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], dtype=np.float64) @ m
    return m


def _poly_area_2d(pts: Sequence[tuple[float, float]]) -> float:
    a = 0.0
    n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        a += x0 * y1 - x1 * y0
    return 0.5 * a


def _ensure_ccw_2d(pts: Sequence[tuple[float, float]]) -> list[tuple[float, float]]:
    pts_list = [(float(x), float(y)) for x, y in pts]
    if _poly_area_2d(pts_list) < 0:
        pts_list.reverse()
    return pts_list


def _offset_poly_2d(pts: list[tuple[float, float]], inset: float) -> list[tuple[float, float]]:
    """Inset a CCW 2D polygon by `inset` (positive = inward) using mitered normals."""
    n = len(pts)
    out = []
    for i in range(n):
        p0 = np.array(pts[(i - 1) % n], dtype=np.float64)
        p1 = np.array(pts[i], dtype=np.float64)
        p2 = np.array(pts[(i + 1) % n], dtype=np.float64)
        e1 = p1 - p0
        e2 = p2 - p1
        l1 = np.linalg.norm(e1) or 1.0
        l2 = np.linalg.norm(e2) or 1.0
        e1 /= l1
        e2 /= l2
        # Inward normals for CCW polygon: (-ey, ex)
        n1 = np.array([-e1[1], e1[0]])
        n2 = np.array([-e2[1], e2[0]])
        bis = n1 + n2
        bl = np.linalg.norm(bis)
        if bl < 1e-6:
            offset = n1 * inset
        else:
            bis /= bl
            denom = float(np.dot(bis, n1))
            scale = min(2.2, 1.0 / max(denom, 0.35))
            offset = bis * (inset * scale)
        p = p1 + offset
        out.append((float(p[0]), float(p[1])))
    return out


def _ear_clip_2d(pts: list[tuple[float, float]]) -> list[tuple[int, int, int]]:
    """Triangulate any simple CCW 2D polygon via ear clipping."""
    n = len(pts)
    if n < 3:
        return []
    if n == 3:
        return [(0, 1, 2)]

    idx = list(range(n))
    tris: list[tuple[int, int, int]] = []

    def cross2(a, b, c):
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

    def in_tri(p, a, b, c):
        c1 = cross2(a, b, p)
        c2 = cross2(b, c, p)
        c3 = cross2(c, a, p)
        return (c1 >= -1e-9) and (c2 >= -1e-9) and (c3 >= -1e-9)

    guard = n * n * 2
    while len(idx) > 3 and guard > 0:
        guard -= 1
        found = False
        m = len(idx)
        for i in range(m):
            ia, ib, ic = idx[(i - 1) % m], idx[i], idx[(i + 1) % m]
            a, b, c = pts[ia], pts[ib], pts[ic]
            if cross2(a, b, c) <= 1e-10:
                continue
            ok = True
            for j in range(m):
                ij = idx[j]
                if ij in (ia, ib, ic):
                    continue
                if in_tri(pts[ij], a, b, c):
                    ok = False
                    break
            if ok:
                tris.append((ia, ib, ic))
                idx.pop(i)
                found = True
                break
        if not found:
            # Fallback fan if numerical degeneracy occurs
            for i in range(1, len(idx) - 1):
                tris.append((idx[0], idx[i], idx[i + 1]))
            return tris
    if len(idx) == 3:
        tris.append((idx[0], idx[1], idx[2]))
    return tris


def heart_points_2d(n: int = 24, sx: float = 1.0, sy: float = 1.0) -> list[tuple[float, float]]:
    """Clean symmetric heart curve normalized to width ~2*sx, height ~2*sy, centered near (0,0)."""
    pts = []
    for i in range(n):
        t = 2.0 * math.pi * i / n
        x = 16.0 * (math.sin(t) ** 3)
        y = 13.0 * math.cos(t) - 5.0 * math.cos(2 * t) - 2.0 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((x / 16.0 * sx, (y + 2.5) / 14.5 * sy))
    return _ensure_ccw_2d(pts)


def star_points_2d(n_pts: int = 5, r_outer: float = 1.0, r_inner: float = 0.45, phase: float = math.pi / 2) -> list[tuple[float, float]]:
    pts = []
    for i in range(n_pts * 2):
        ang = phase + math.pi * i / n_pts
        r = r_outer if (i % 2 == 0) else r_inner
        pts.append((r * math.cos(ang), r * math.sin(ang)))
    return _ensure_ccw_2d(pts)


def rounded_rect_2d(w: float, h: float, r: float = 0.05, segs: int = 3) -> list[tuple[float, float]]:
    r = min(r, w * 0.48, h * 0.48)
    hw, hh = w / 2.0 - r, h / 2.0 - r
    corners = [
        (hw, hh, 0.0, math.pi / 2),
        (-hw, hh, math.pi / 2, math.pi),
        (-hw, -hh, math.pi, 1.5 * math.pi),
        (hw, -hh, 1.5 * math.pi, 2.0 * math.pi),
    ]
    pts = []
    for cx, cy, a0, a1 in corners:
        for k in range(segs + 1):
            a = a0 + (a1 - a0) * k / segs
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return _ensure_ccw_2d(pts)


class SceneBuilder:
    """Builds flat-colored low-poly geometry and writes glTF 2.0 GLB."""

    def __init__(self) -> None:
        # key: (hex_color_lower, glow_bool) -> list of (p0, p1, p2) tuples of 3-floats
        self.buckets: dict[tuple[str, bool], list[tuple[tuple[float, float, float], ...]]] = {}
        self._stack: list[np.ndarray] = [np.eye(4, dtype=np.float64)]

    @property
    def cur_mat(self) -> np.ndarray:
        return self._stack[-1]

    def push(self, tx=0.0, ty=0.0, tz=0.0, rx=0.0, ry=0.0, rz=0.0, sx=1.0, sy=1.0, sz=1.0) -> None:
        m = np.eye(4, dtype=np.float64)
        R = rot_matrix(rx, ry, rz)
        S = np.diag([sx, sy, sz])
        m[:3, :3] = R @ S
        m[:3, 3] = [tx, ty, tz]
        self._stack.append(self._stack[-1] @ m)

    def push_matrix(self, m: np.ndarray) -> None:
        self._stack.append(self._stack[-1] @ m)

    def pop(self) -> None:
        self._stack.pop()

    def _xform_pts(self, pts: np.ndarray) -> np.ndarray:
        m = self._stack[-1]
        if np.allclose(m, np.eye(4)):
            return pts
        return (pts @ m[:3, :3].T) + m[:3, 3]

    def _is_mirrored(self) -> bool:
        return float(np.linalg.det(self._stack[-1][:3, :3])) < 0.0

    def tri(self, a, b, c, color: str, glow: bool = False) -> None:
        pts = self._xform_pts(np.array([a, b, c], dtype=np.float64))
        if self._is_mirrored():
            pts = pts[[0, 2, 1]]
        e1 = pts[1] - pts[0]
        e2 = pts[2] - pts[0]
        if np.linalg.norm(np.cross(e1, e2)) < 1e-11:
            return
        key = (color.lower(), bool(glow))
        self.buckets.setdefault(key, []).append(
            (tuple(pts[0].tolist()), tuple(pts[1].tolist()), tuple(pts[2].tolist()))
        )

    def quad(self, a, b, c, d, color: str, glow: bool = False) -> None:
        self.tri(a, b, c, color, glow)
        self.tri(a, c, d, color, glow)

    def mesh(self, verts: np.ndarray | Sequence, faces: Sequence[Sequence[int]], color: str, glow: bool = False) -> None:
        V = self._xform_pts(np.asarray(verts, dtype=np.float64))
        mir = self._is_mirrored()
        key = (color.lower(), bool(glow))
        bucket = self.buckets.setdefault(key, [])
        for f in faces:
            if len(f) == 3:
                i0, i1, i2 = (f[0], f[2], f[1]) if mir else (f[0], f[1], f[2])
                p0, p1, p2 = V[i0], V[i1], V[i2]
                if np.linalg.norm(np.cross(p1 - p0, p2 - p0)) >= 1e-11:
                    bucket.append((tuple(p0.tolist()), tuple(p1.tolist()), tuple(p2.tolist())))
            elif len(f) == 4:
                tris = [(f[0], f[2], f[1]), (f[0], f[3], f[2])] if mir else [(f[0], f[1], f[2]), (f[0], f[2], f[3])]
                for i0, i1, i2 in tris:
                    p0, p1, p2 = V[i0], V[i1], V[i2]
                    if np.linalg.norm(np.cross(p1 - p0, p2 - p0)) >= 1e-11:
                        bucket.append((tuple(p0.tolist()), tuple(p1.tolist()), tuple(p2.tolist())))

    # ---- Exact primitives ----

    def box(
        self,
        cx: float,
        cy: float,
        cz: float,
        sx: float,
        sy: float,
        sz: float,
        color: str,
        bevel: float = 0.0,
        bottom_open: bool = False,
        top_open: bool = False,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
        glow: bool = False,
    ) -> None:
        """Axis-aligned or rotated box with optional true 45-deg edge bevel."""
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        b = min(bevel, hx * 0.45, hy * 0.45, hz * 0.45) if bevel > 0 else 0.0
        self.push(cx, cy, cz, rx, ry, rz)
        if b <= 1e-6:
            V = np.array([
                [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
                [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
            ], dtype=np.float64)
            F = [
                (4, 5, 6, 7),  # +Z
                (1, 0, 3, 2),  # -Z
                (5, 1, 2, 6),  # +X
                (0, 4, 7, 3),  # -X
            ]
            if not top_open:
                F.append((7, 6, 2, 3))  # +Y
            if not bottom_open:
                F.append((0, 1, 5, 4))  # -Y
            self.mesh(V, F, color, glow)
        else:
            # 24 vertices: 4 inset corners on each of the 6 faces -> crisp chamfered cube
            ix, iy, iz = hx - b, hy - b, hz - b
            # Face vertices in CCW order when viewed from outside:
            # 0..3: +Z (z=hz), 4..7: -Z (z=-hz), 8..11: +X, 12..15: -X, 16..19: +Y, 20..23: -Y
            V = np.array([
                # +Z (0..3): BL, BR, TR, TL
                [-ix, -iy, hz], [ix, -iy, hz], [ix, iy, hz], [-ix, iy, hz],
                # -Z (4..7): BR(x+), BL(x-), TL(x-), TR(x+) -> CCW looking from -Z
                [ix, -iy, -hz], [-ix, -iy, -hz], [-ix, iy, -hz], [ix, iy, -hz],
                # +X (8..11): front-bot, back-bot, back-top, front-top
                [hx, -iy, iz], [hx, -iy, -iz], [hx, iy, -iz], [hx, iy, iz],
                # -X (12..15): back-bot, front-bot, front-top, back-top
                [-hx, -iy, -iz], [-hx, -iy, iz], [-hx, iy, iz], [-hx, iy, -iz],
                # +Y (16..19): FL, FR, BR, BL
                [-ix, hy, iz], [ix, hy, iz], [ix, hy, -iz], [-ix, hy, -iz],
                # -Y (20..23): BL, BR, FR, FL
                [-ix, -hy, -iz], [ix, -hy, -iz], [ix, -hy, iz], [-ix, -hy, iz],
            ], dtype=np.float64)
            F = [
                # 6 main faces
                (0, 1, 2, 3),
                (4, 5, 6, 7),
                (8, 9, 10, 11),
                (12, 13, 14, 15),
            ]
            if not top_open:
                F.append((16, 17, 18, 19))
            if not bottom_open:
                F.append((20, 21, 22, 23))
            # 12 edge bevels (CCW outward):
            F.extend([
                (3, 2, 17, 16),   # +Z/+Y
                (7, 6, 19, 18),   # -Z/+Y
                (11, 10, 18, 17), # +X/+Y
                (15, 14, 16, 19), # -X/+Y
                (1, 0, 23, 22),   # +Z/-Y
                (5, 4, 21, 20),   # -Z/-Y
                (9, 8, 22, 21),   # +X/-Y
                (13, 12, 20, 23), # -X/-Y
                (1, 8, 11, 2),    # +Z/+X
                (13, 0, 3, 14),   # +Z/-X
                (9, 4, 7, 10),    # -Z/+X
                (5, 12, 15, 6),   # -Z/-X
            ])
            # 8 corner bevel triangles (CCW outward):
            F.extend([
                (2, 11, 17),  # +X +Y +Z
                (3, 16, 14),  # -X +Y +Z
                (7, 18, 10),  # +X +Y -Z
                (6, 15, 19),  # -X +Y -Z
                (1, 22, 8),   # +X -Y +Z
                (0, 13, 23),  # -X -Y +Z
                (4, 9, 21),   # +X -Y -Z
                (5, 20, 12),  # -X -Y -Z
            ])
            self.mesh(V, F, color, glow)
        self.pop()

    def cushion(
        self,
        cx: float,
        cy: float,
        cz: float,
        sx: float,
        sy: float,
        sz: float,
        color: str,
        puff: float = 0.025,
        bevel: float = 0.032,
        bottom_open: bool = False,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
    ) -> None:
        """Soft puffy pillow block: beveled box with softly domed face centers."""
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        b = min(bevel, hx * 0.42, hy * 0.42, hz * 0.42)
        px = min(puff, sx * 0.14)
        py = min(puff, sy * 0.14)
        pz = min(puff, sz * 0.14)
        ix, iy, iz = hx - b, hy - b, hz - b
        self.push(cx, cy, cz, rx, ry, rz)
        V = np.array([
            # +Z (0..3)
            [-ix, -iy, hz], [ix, -iy, hz], [ix, iy, hz], [-ix, iy, hz],
            # -Z (4..7)
            [ix, -iy, -hz], [-ix, -iy, -hz], [-ix, iy, -hz], [ix, iy, -hz],
            # +X (8..11)
            [hx, -iy, iz], [hx, -iy, -iz], [hx, iy, -iz], [hx, iy, iz],
            # -X (12..15)
            [-hx, -iy, -iz], [-hx, -iy, iz], [-hx, iy, iz], [-hx, iy, -iz],
            # +Y (16..19)
            [-ix, hy, iz], [ix, hy, iz], [ix, hy, -iz], [-ix, hy, -iz],
            # -Y (20..23)
            [-ix, -hy, -iz], [ix, -hy, -iz], [ix, -hy, iz], [-ix, -hy, iz],
            # 6 puffed centers (24..29)
            [0.0, 0.0, hz + pz],
            [0.0, 0.0, -(hz + pz)],
            [hx + px, 0.0, 0.0],
            [-(hx + px), 0.0, 0.0],
            [0.0, hy + py, 0.0],
            [0.0, -(hy + py), 0.0],
        ], dtype=np.float64)
        F = []
        # Puffed faces as 4 triangles meeting the raised center
        face_quads = [
            (0, 1, 2, 3, 24),
            (4, 5, 6, 7, 25),
            (8, 9, 10, 11, 26),
            (12, 13, 14, 15, 27),
            (16, 17, 18, 19, 28),
        ]
        if not bottom_open:
            face_quads.append((20, 21, 22, 23, 29))
        for a, b0, c, d, ctr in face_quads:
            F.extend([(a, b0, ctr), (b0, c, ctr), (c, d, ctr), (d, a, ctr)])
        # Edge & corner bevels
        F.extend([
            (3, 2, 17, 16), (7, 6, 19, 18), (11, 10, 18, 17), (15, 14, 16, 19),
            (1, 0, 23, 22), (5, 4, 21, 20), (9, 8, 22, 21), (13, 12, 20, 23),
            (1, 8, 11, 2), (13, 0, 3, 14), (9, 4, 7, 10), (5, 12, 15, 6),
            (2, 11, 17), (3, 16, 14), (7, 18, 10), (6, 15, 19),
            (1, 22, 8), (0, 13, 23), (4, 9, 21), (5, 20, 12),
        ])
        self.mesh(V, F, color)
        self.pop()

    def puffy_block(
        self,
        cx: float,
        cy: float,
        cz: float,
        sx: float,
        sy: float,
        sz: float,
        color: str,
        puff: float = 0.032,
        bottom_open: bool = False,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
    ) -> None:
        """Compact 24-tri soft plush pillow block: 8 tucked corners + 6 puffed face centers."""
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        # Tuck corners inward slightly and puff face centers outward -> plump soft cushion silhouette!
        tx, ty, tz = hx * 0.86, hy * 0.86, hz * 0.86
        px = hx + min(puff, sx * 0.14)
        py = hy + min(puff, sy * 0.14)
        pz = hz + min(puff, sz * 0.14)
        self.push(cx, cy, cz, rx, ry, rz)
        V = np.array([
            [-tx, -ty, -tz], [tx, -ty, -tz], [tx, ty, -tz], [-tx, ty, -tz],  # 0..3 (-Z)
            [-tx, -ty, tz], [tx, -ty, tz], [tx, ty, tz], [-tx, ty, tz],      # 4..7 (+Z)
            [0, 0, pz], [0, 0, -pz], [px, 0, 0], [-px, 0, 0], [0, py, 0], [0, -py, 0],  # 8..13
        ], dtype=np.float64)
        faces_data = [
            (4, 5, 6, 7, 8),   # +Z
            (1, 0, 3, 2, 9),   # -Z
            (5, 1, 2, 6, 10),  # +X
            (0, 4, 7, 3, 11),  # -X
            (7, 6, 2, 3, 12),  # +Y
        ]
        if not bottom_open:
            faces_data.append((0, 1, 5, 4, 13))  # -Y
        F = []
        for a, b0, c, d, ctr in faces_data:
            F.extend([(a, b0, ctr), (b0, c, ctr), (c, d, ctr), (d, a, ctr)])
        self.mesh(V, F, color)
        self.pop()

    def recessed_square(
        self,
        cx: float,
        cy: float,
        cz: float,
        size: float,
        depth: float,
        rim_col: str,
        inner_col: str,
        rz: float = 0.0,
        side: float = 1.0,
    ) -> None:
        """Compact 26-tri beveled square socket/recess facing +Z (side=+1) or -Z (side=-1)."""
        ho = size * 0.5
        hm = size * 0.42
        hi = size * 0.27
        d = depth
        self.push(cx, cy, cz, ry=(0.0 if side >= 0 else math.pi), rz=(rz if side >= 0 else -rz))
        # Outer rim base (z=0), raised lip (z=d), inner sunken floor (z=0.15*d)
        vo = [(-ho, -ho, 0.0), (ho, -ho, 0.0), (ho, ho, 0.0), (-ho, ho, 0.0)]
        vm = [(-hm, -hm, d), (hm, -hm, d), (hm, hm, d), (-hm, hm, d)]
        vi = [(-hi, -hi, 0.15 * d), (hi, -hi, 0.15 * d), (hi, hi, 0.15 * d), (-hi, hi, 0.15 * d)]
        for i in range(4):
            i1 = (i + 1) % 4
            # Outer slope (CCW outward)
            self.quad(vo[i], vo[i1], vm[i1], vm[i], rim_col)
            # Inner bevel walls sloping down into socket
            self.quad(vm[i], vm[i1], vi[i1], vi[i], rim_col)
        # Sunken dark square center
        self.quad(vi[0], vi[1], vi[2], vi[3], inner_col)
        self.pop()

    def lathe(
        self,
        profile: Sequence[tuple[float, float]],
        cx: float,
        cy: float,
        cz: float,
        n: int,
        color: str,
        cap_bot: bool = False,
        cap_top: bool = False,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
        sx: float = 1.0,
        sz: float = 1.0,
        glow: bool = False,
    ) -> None:
        """Surface of revolution around local Y. Profile is [(r, y), ...] from bottom to top."""
        self.push(cx, cy, cz, rx, ry, rz, sx, 1.0, sz)
        rings = []
        for r, y in profile:
            ring = []
            for i in range(n):
                a = 2.0 * math.pi * i / n
                # CCW from above: x = r*cos(a), z = -r*sin(a) so normal points outward!
                ring.append((r * math.cos(a), y, -r * math.sin(a)))
            rings.append(ring)
        self.loft(rings, color, cap_start=cap_bot, cap_end=cap_top, closed_u=True, glow=glow)
        self.pop()

    def cyl(
        self,
        cx: float,
        cy: float,
        cz: float,
        r_bot: float,
        r_top: float,
        h: float,
        n: int,
        color: str,
        bevel_bot: float = 0.0,
        bevel_top: float = 0.0,
        cap_bot: bool = True,
        cap_top: bool = True,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
        sx: float = 1.0,
        sz: float = 1.0,
        glow: bool = False,
    ) -> None:
        """Cylinder/frustum centered at (cx, cy, cz) with optional top/bottom chamfers."""
        y0, y1 = -h * 0.5, h * 0.5
        prof = []
        if bevel_bot > 1e-6 and r_bot > bevel_bot * 1.2:
            prof.append((r_bot - bevel_bot, y0))
            prof.append((r_bot, y0 + bevel_bot))
        else:
            prof.append((r_bot, y0))
        if bevel_top > 1e-6 and r_top > bevel_top * 1.2:
            prof.append((r_top, y1 - bevel_top))
            prof.append((r_top - bevel_top, y1))
        else:
            prof.append((r_top, y1))
        self.lathe(prof, cx, cy, cz, n, color, cap_bot=cap_bot, cap_top=cap_top, rx=rx, ry=ry, rz=rz, sx=sx, sz=sz, glow=glow)

    def cone(
        self,
        cx: float,
        cy: float,
        cz: float,
        r_bot: float,
        h: float,
        n: int,
        color: str,
        cap_bot: bool = True,
        r_tip: float = 0.004,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
    ) -> None:
        self.cyl(cx, cy, cz, r_bot, r_tip, h, n, color, cap_bot=cap_bot, cap_top=True, rx=rx, ry=ry, rz=rz)

    def sphere(
        self,
        cx: float,
        cy: float,
        cz: float,
        rx_r: float,
        ry_r: float,
        rz_r: float,
        n_lon: int,
        n_lat: int,
        color: str,
        glow: bool = False,
    ) -> None:
        prof = []
        for j in range(n_lat + 1):
            phi = -math.pi * 0.5 + math.pi * j / n_lat
            r = max(1e-4, math.cos(phi))
            y = math.sin(phi) * ry_r
            prof.append((r, y))
        self.lathe(prof, cx, cy, cz, n_lon, color, cap_bot=False, cap_top=False, sx=rx_r, sz=rz_r, glow=glow)

    def loft(
        self,
        rings: Sequence[Sequence[Sequence[float]]],
        color: str,
        cap_start: bool = False,
        cap_end: bool = False,
        closed_u: bool = True,
        closed_v: bool = False,
        glow: bool = False,
    ) -> None:
        """Loft a series of 3D rings.

        Convention: ring[j] progresses from start -> end; ring points progress CCW
        when looking from end toward start (same as lathe: x=cos(a), z=-sin(a), y increasing).
        Then quad (r0[i], r0[i+1], r1[i+1], r1[i]) has outward normal!
        """
        nr = len(rings)
        if nr < 2:
            return
        nu = len(rings[0])
        V = np.array([p for ring in rings for p in ring], dtype=np.float64)
        F = []
        v_steps = nr if closed_v else nr - 1
        u_steps = nu if closed_u else nu - 1
        for j in range(v_steps):
            j1 = (j + 1) % nr
            b0 = j * nu
            b1 = j1 * nu
            for i in range(u_steps):
                i1 = (i + 1) % nu
                F.append((b0 + i, b0 + i1, b1 + i1, b1 + i))
        if cap_start and closed_u:
            ctr_idx = len(V)
            ctr = np.mean(V[:nu], axis=0)
            V = np.vstack([V, ctr])
            for i in range(nu):
                i1 = (i + 1) % nu
                F.append((ctr_idx, i1, i))
        if cap_end and closed_u:
            ctr_idx = len(V)
            off = (nr - 1) * nu
            ctr = np.mean(V[off : off + nu], axis=0)
            V = np.vstack([V, ctr])
            for i in range(nu):
                i1 = (i + 1) % nu
                F.append((ctr_idx, off + i, off + i1))
        self.mesh(V, F, color, glow)

    def prism(
        self,
        pts_2d: Sequence[tuple[float, float]],
        t0: float,
        t1: float,
        color: str,
        plane: str = "xy",
        bevel: float = 0.0,
        bevel_start: float | None = None,
        bevel_end: float | None = None,
        cap_start: bool = True,
        cap_end: bool = True,
        glow: bool = False,
    ) -> None:
        """Extrude any simple 2D polygon along the normal axis with optional chamfers.

        plane='xy': pts are (x, y), extruded along z from t0 to t1 (t0 < t1).
        plane='xz': pts are (x, z), extruded along y from t0 to t1 (t0 < t1).
        plane='zy': pts are (z, y), extruded along x from t0 to t1 (t0 < t1).
        """
        poly = _ensure_ccw_2d(pts_2d)
        if t1 < t0:
            t0, t1 = t1, t0
        bs = bevel if bevel_start is None else bevel_start
        be = bevel if bevel_end is None else bevel_end
        thickness = t1 - t0
        bs = min(bs, thickness * 0.4)
        be = min(be, thickness * 0.4)

        def to_3d(p2: list[tuple[float, float]], t: float) -> list[tuple[float, float, float]]:
            if plane == "xy":
                return [(x, y, t) for x, y in p2]
            elif plane == "xz":
                # For (x, z) CCW in standard 2D, looking down +Y to -Y: (x, -z) is CCW
                # We invert order so outward side normals work with loft(y0 -> y1)
                return [(x, t, -z) for x, z in p2]
            elif plane == "zy":
                # Looking from +X, +Z is left, +Y is up -> (-z, y) is CCW, or (z, y) inverted
                return [(t, y, -z) for z, y in p2]
            raise ValueError(f"Unknown plane: {plane}")

        # Build rings along t0 -> t1
        rings_2d: list[tuple[list[tuple[float, float]], float]] = []
        if bs > 1e-6:
            rings_2d.append((_offset_poly_2d(poly, bs), t0))
            rings_2d.append((poly, t0 + bs))
        else:
            rings_2d.append((poly, t0))
        if be > 1e-6:
            rings_2d.append((poly, t1 - be))
            rings_2d.append((_offset_poly_2d(poly, be), t1))
        else:
            rings_2d.append((poly, t1))

        # Check ring winding for outward side normals:
        # In loft(r0 -> r1), quad (r0[i], r0[i+1], r1[i+1], r1[i]) has normal = (r0[i+1]-r0[i]) x (r1[i]-r0[i]).
        # For plane='xy': tangent is CCW in XY, (r1-r0) is +Z -> tangent x +Z points OUTWARD! Exact!
        # For plane='xz' with (x, t, -z): tangent is (dx, 0, -dz), (r1-r0) is +Y -> (dx, 0, -dz) x (0, 1, 0) = (dz, 0, dx) -> OUTWARD! Exact!
        # For plane='zy' with (t, y, -z): tangent is (0, dy, -dz), (r1-r0) is +X -> (0, dy, -dz) x (1, 0, 0) = (0, -dz, -dy)... wait:
        # Let's check for plane='zy': if p2 = (z, y) CCW, at right (+z, 0), tangent is (0, +1).
        # If 3d is (t, y, z): tangent = (0, 1, 0), dt = (1, 0, 0), tangent x dt = (0, 0, -1) -> inward!
        # If 3d is (t, y, -z): at right (+z -> -Z), tangent = (0, 1, 0), tangent x (1, 0, 0) = (0, 0, -1) -> points toward -Z which IS outward! Exact!
        rings_3d = [to_3d(p2, t) for p2, t in rings_2d]
        self.loft(rings_3d, color, cap_start=False, cap_end=False, closed_u=True, glow=glow)

        if cap_start:
            p2, t = rings_2d[0]
            tris = _ear_clip_2d(p2)
            pts3 = to_3d(p2, t)
            # Start cap faces -axis, so reverse winding of CCW 2D tris
            for a, b, c in tris:
                self.tri(pts3[a], pts3[c], pts3[b], color, glow)
        if cap_end:
            p2, t = rings_2d[-1]
            tris = _ear_clip_2d(p2)
            pts3 = to_3d(p2, t)
            # End cap faces +axis, so keep CCW 2D tris
            for a, b, c in tris:
                self.tri(pts3[a], pts3[b], pts3[c], color, glow)

    def prism_xz(
        self,
        pts_world_xz: Sequence[tuple[float, float]],
        y0: float,
        y1: float,
        color: str,
        bevel: float = 0.0,
        bevel_start: float | None = None,
        bevel_end: float | None = None,
        cap_start: bool = True,
        cap_end: bool = True,
        glow: bool = False,
    ) -> None:
        """Extrude a polygon given in direct world (x, z) coordinates along Y."""
        self.prism([(x, -z) for x, z in pts_world_xz], y0, y1, color, plane="xz", bevel=bevel, bevel_start=bevel_start, bevel_end=bevel_end, cap_start=cap_start, cap_end=cap_end, glow=glow)

    def prism_zy(
        self,
        pts_world_zy: Sequence[tuple[float, float]],
        x0: float,
        x1: float,
        color: str,
        bevel: float = 0.0,
        bevel_start: float | None = None,
        bevel_end: float | None = None,
        cap_start: bool = True,
        cap_end: bool = True,
        glow: bool = False,
    ) -> None:
        """Extrude a polygon given in direct world (z, y) coordinates along X."""
        self.prism([(-z, y) for z, y in pts_world_zy], x0, x1, color, plane="zy", bevel=bevel, bevel_start=bevel_start, bevel_end=bevel_end, cap_start=cap_start, cap_end=cap_end, glow=glow)

    def tube(
        self,
        path: Sequence[Sequence[float]],
        radii: float | Sequence[float],
        n: int,
        color: str,
        closed: bool = False,
        cap_start: bool = True,
        cap_end: bool = True,
        profile_2d: Sequence[tuple[float, float]] | None = None,
        up_hint: Sequence[float] | None = None,
        glow: bool = False,
    ) -> None:
        """Sweep a circular or custom 2D profile along a 3D path using parallel transport."""
        P = [np.asarray(p, dtype=np.float64) for p in path]
        m = len(P)
        if m < 2:
            return
        if isinstance(radii, (int, float)):
            R = [float(radii)] * m
        else:
            R = [float(x) for x in radii]

        if profile_2d is None:
            prof = [(math.cos(2.0 * math.pi * i / n), math.sin(2.0 * math.pi * i / n)) for i in range(n)]
        else:
            prof = [(float(u), float(v)) for u, v in profile_2d]

        # Tangents
        T = []
        for i in range(m):
            if closed:
                t = P[(i + 1) % m] - P[(i - 1) % m]
            elif i == 0:
                t = P[1] - P[0]
            elif i == m - 1:
                t = P[-1] - P[-2]
            else:
                t = P[i + 1] - P[i - 1]
            tl = np.linalg.norm(t) or 1.0
            T.append(t / tl)

        # Initial normal
        if up_hint is not None:
            uh = np.asarray(up_hint, dtype=np.float64)
            N = uh - np.dot(uh, T[0]) * T[0]
            if np.linalg.norm(N) < 1e-6:
                N = np.array([1.0, 0.0, 0.0]) if abs(T[0][0]) < 0.8 else np.array([0.0, 1.0, 0.0])
                N = N - np.dot(N, T[0]) * T[0]
            N /= np.linalg.norm(N)
        else:
            ref = np.array([0.0, 1.0, 0.0]) if abs(T[0][1]) < 0.9 else np.array([1.0, 0.0, 0.0])
            N = np.cross(T[0], ref)
            N /= np.linalg.norm(N)
        B = np.cross(T[0], N)

        rings = []
        for i in range(m):
            if i > 0:
                v = np.cross(T[i - 1], T[i])
                vl = np.linalg.norm(v)
                if vl > 1e-7:
                    axis = v / vl
                    cos_a = float(np.clip(np.dot(T[i - 1], T[i]), -1.0, 1.0))
                    ang = math.acos(cos_a)
                    # Rodrigues rotation of N around axis
                    c, s = math.cos(ang), math.sin(ang)
                    N = N * c + np.cross(axis, N) * s + axis * np.dot(axis, N) * (1.0 - c)
                N = N - np.dot(N, T[i]) * T[i]
                N /= np.linalg.norm(N) or 1.0
                B = np.cross(T[i], N)
            r = R[i]
            # Note: B = T x N => (N, B, T) is right-handed!
            # For CCW around T (so tangent x T points outward): u*N + v*B
            # Let's check: at u=1, v=0, d/da = +B. B x T = (T x N) x T = +N (OUTWARD!)
            ring = [tuple((P[i] + r * (u * N + v * B)).tolist()) for u, v in prof]
            rings.append(ring)

        self.loft(
            rings,
            color,
            cap_start=(cap_start and not closed),
            cap_end=(cap_end and not closed),
            closed_u=True,
            closed_v=closed,
            glow=glow,
        )

    def torus(
        self,
        cx: float,
        cy: float,
        cz: float,
        R: float,
        r: float,
        n_major: int,
        n_minor: int,
        color: str,
        arc: float = 2.0 * math.pi,
        start_ang: float = 0.0,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
        glow: bool = False,
    ) -> None:
        """Torus (or partial arc) lying in local XZ plane."""
        self.push(cx, cy, cz, rx, ry, rz)
        closed = abs(arc - 2.0 * math.pi) < 1e-4
        pts = []
        steps = n_major if closed else n_major + 1
        for i in range(steps):
            a = start_ang + arc * i / n_major
            pts.append((R * math.cos(a), 0.0, -R * math.sin(a)))
        self.tube(pts, r, n_minor, color, closed=closed, cap_start=not closed, cap_end=not closed, up_hint=(0, 1, 0), glow=glow)
        self.pop()

    def gem(
        self,
        cx: float,
        cy: float,
        cz: float,
        r: float,
        h_crown: float,
        h_pav: float,
        n: int,
        color: str,
        table_ratio: float = 0.58,
        rx: float = 0.0,
        ry: float = 0.0,
        rz: float = 0.0,
        glow: bool = False,
    ) -> None:
        """Brilliant-cut faceted gem along local +Y (table on top, pavilion below)."""
        self.push(cx, cy, cz, rx, ry, rz)
        prof = [
            (0.002, -h_pav),
            (r, 0.0),
            (r * 0.99, h_crown * 0.14),
            (r * table_ratio, h_crown),
        ]
        self.lathe(prof, 0, 0, 0, n, color, cap_bot=False, cap_top=True, glow=glow)
        self.pop()

    # ---- Inspection & GLB export ----

    def stats(self) -> dict:
        tris = sum(len(v) for v in self.buckets.values())
        if tris == 0:
            return {"tris": 0, "min": [0, 0, 0], "max": [0, 0, 0], "size": [0, 0, 0]}
        all_p = np.array([p for v in self.buckets.values() for tri in v for p in tri], dtype=np.float64)
        lo = all_p.min(axis=0)
        hi = all_p.max(axis=0)
        return {
            "tris": tris,
            "min": lo.tolist(),
            "max": hi.tolist(),
            "size": (hi - lo).tolist(),
        }

    def shift_to_floor(self, center_xz: bool = True) -> None:
        st = self.stats()
        if st["tris"] == 0:
            return
        dx = -(st["min"][0] + st["max"][0]) * 0.5 if center_xz else 0.0
        dy = -st["min"][1]
        dz = -(st["min"][2] + st["max"][2]) * 0.5 if center_xz else 0.0
        for key, tris in self.buckets.items():
            self.buckets[key] = [
                tuple((p[0] + dx, p[1] + dy, p[2] + dz) for p in t)
                for t in tris
            ]

    def write_glb(self, out_path: str, limit: int | None = None, shift_floor: bool = False) -> dict:
        if shift_floor:
            self.shift_to_floor(center_xz=True)
        st = self.stats()
        if limit is not None and st["tris"] > limit:
            raise RuntimeError(f"{out_path}: {st['tris']} tris exceeds limit {limit}")

        bin_chunks = bytearray()
        buffer_views = []
        accessors = []
        materials = []
        primitives = []

        def pad4():
            rem = len(bin_chunks) % 4
            if rem:
                bin_chunks.extend(b"\x00" * (4 - rem))

        for (hex_col, glow), tris in sorted(self.buckets.items()):
            if not tris:
                continue
            r, g, b = hex_to_linear(hex_col)
            mat: dict = {
                "name": f"{hex_col}{'_glow' if glow else ''}",
                "pbrMetallicRoughness": {
                    "baseColorFactor": [round(r, 5), round(g, 5), round(b, 5), 1.0],
                    "metallicFactor": 0.0,
                    "roughnessFactor": 0.85,
                },
            }
            if glow:
                mat["emissiveFactor"] = [round(r, 5), round(g, 5), round(b, 5)]
            mat_idx = len(materials)
            materials.append(mat)

            # Deduplicate vertices within this material for compact GLB
            vmap: dict[tuple[int, int, int], int] = {}
            verts: list[tuple[float, float, float]] = []
            indices: list[int] = []
            for tri in tris:
                for p in tri:
                    q = (round(p[0] * 10000), round(p[1] * 10000), round(p[2] * 10000))
                    vi = vmap.get(q)
                    if vi is None:
                        vi = len(verts)
                        vmap[q] = vi
                        verts.append(p)
                    indices.append(vi)

            pos_arr = np.array(verts, dtype=np.float32)
            p_min = pos_arr.min(axis=0).tolist()
            p_max = pos_arr.max(axis=0).tolist()

            pad4()
            pos_off = len(bin_chunks)
            pos_bytes = pos_arr.tobytes()
            bin_chunks.extend(pos_bytes)
            pos_bv = len(buffer_views)
            buffer_views.append({
                "buffer": 0,
                "byteOffset": pos_off,
                "byteLength": len(pos_bytes),
                "target": 34962,
            })
            pos_acc = len(accessors)
            accessors.append({
                "bufferView": pos_bv,
                "componentType": 5126,
                "count": len(verts),
                "type": "VEC3",
                "min": [float(x) for x in p_min],
                "max": [float(x) for x in p_max],
            })

            pad4()
            idx_off = len(bin_chunks)
            if len(verts) <= 65535:
                idx_arr = np.array(indices, dtype=np.uint16)
                comp_type = 5123
            else:
                idx_arr = np.array(indices, dtype=np.uint32)
                comp_type = 5125
            idx_bytes = idx_arr.tobytes()
            bin_chunks.extend(idx_bytes)
            idx_bv = len(buffer_views)
            buffer_views.append({
                "buffer": 0,
                "byteOffset": idx_off,
                "byteLength": len(idx_bytes),
                "target": 34963,
            })
            idx_acc = len(accessors)
            accessors.append({
                "bufferView": idx_bv,
                "componentType": comp_type,
                "count": len(indices),
                "type": "SCALAR",
            })

            primitives.append({
                "attributes": {"POSITION": pos_acc},
                "indices": idx_acc,
                "material": mat_idx,
            })

        pad4()
        gltf = {
            "asset": {"version": "2.0", "generator": "esper-elfy-bopis agent-05 giants_kit"},
            "scene": 0,
            "scenes": [{"nodes": [0]}],
            "nodes": [{"mesh": 0, "name": os.path.splitext(os.path.basename(out_path))[0]}],
            "meshes": [{"primitives": primitives}],
            "materials": materials,
            "bufferViews": buffer_views,
            "accessors": accessors,
            "buffers": [{"byteLength": len(bin_chunks)}],
        }
        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4 != 0:
            json_bytes += b" "

        total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, total_len))
            f.write(struct.pack("<I4s", len(json_bytes), b"JSON"))
            f.write(json_bytes)
            f.write(struct.pack("<I4s", len(bin_chunks), b"BIN\x00"))
            f.write(bin_chunks)

        sx, sy, sz = st["size"]
        print(
            f"[OK] {os.path.basename(out_path):18s} "
            f"tris={st['tris']:4d}{f'/{limit}' if limit else ''}  "
            f"size={sx:.2f} x {sy:.2f} x {sz:.2f} m  "
            f"y=[{st['min'][1]:.3f}, {st['max'][1]:.3f}]"
        )
        return st
