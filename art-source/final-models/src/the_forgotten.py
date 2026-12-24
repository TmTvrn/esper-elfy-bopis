"""Generator for the_forgotten (The Forgotten landmark).

Reference: art-source/landmarks/the-forgotten.jpg
Target bounds: <= 3.07 x 2.80 x 1.48 m, <= 5,000 triangles.
Orientation: Y up, floor at Y = 0, C-shaped jaw/claw in XY plane opening toward +X,
crystals on upper-left (-X, +Y), golden block on inner left curve.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder


# Strata palette from the-forgotten.jpg
C_PLUM_DK = "#4d2a49"
C_PLUM = "#693e64"
C_CORAL = "#db7d5a"
C_GOLD_LAYER = "#ddb05c"
C_PINK = "#d895a8"
C_CREAM = "#eae0cc"
C_SOCKET_RIM = "#84563d"
C_SOCKET_IN = "#4b2c20"
C_BLOCK_GOLD = "#f4be28"
C_BLOCK_HI = "#ffd64a"

# Crystal cluster colors
C_CRYS_AMBER = "#f0a630"
C_CRYS_GOLD = "#f2c442"
C_CRYS_PINK = "#da5898"
C_CRYS_CORAL = "#e86e7a"
C_CRYS_TEAL = "#54c6cc"


def c_spine_point(u: float) -> tuple[float, float, float]:
    """Parametric spine of the open C-shaped jaw (wider dramatic claw opening matching the-forgotten.jpg!)."""
    pts = [
        (1.36, 0.24, 0.24),   # 0: lower right foot tip
        (0.84, 0.30, 0.30),   # 1: lower jaw front
        (0.18, 0.34, 0.34),   # 2: lower jaw mid
        (-0.50, 0.48, 0.40),  # 3: lower-left heel curve
        (-0.92, 0.88, 0.44),  # 4: lower back bulge
        (-1.00, 1.36, 0.44),  # 5: mid back (widest)
        (-0.74, 1.84, 0.42),  # 6: upper-left shoulder (crystals grow here!)
        (-0.20, 2.18, 0.40),  # 7: top arch left
        (0.42, 2.26, 0.36),   # 8: top crown
        (0.96, 2.08, 0.31),   # 9: upper-right brow
        (1.18, 1.66, 0.23),   # 10: hook outer bend
        (0.94, 1.38, 0.14),   # 11: claw tip curling inward!
    ]
    n = len(pts) - 1
    s = u * n
    i = min(n - 1, max(0, int(s)))
    t = s - i
    p0, p1 = pts[max(0, i - 1)], pts[i]
    p2, p3 = pts[min(n, i + 1)], pts[min(n, i + 2)]

    def cr(a, b, c, d, f):
        return 0.5 * (
            2 * b
            + (-a + c) * f
            + (2 * a - 5 * b + 4 * c - d) * f * f
            + (-a + 3 * b - 3 * c + d) * f * f * f
        )

    return (cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t), cr(p0[2], p1[2], p2[2], p3[2], t))


def sample_spine(n_steps: int = 26):
    pts = [c_spine_point(i / n_steps) for i in range(n_steps + 1)]
    normals = []
    for i in range(len(pts)):
        p0 = pts[max(0, i - 1)]
        p1 = pts[min(len(pts) - 1, i + 1)]
        tx, ty = p1[0] - p0[0], p1[1] - p0[1]
        tl = math.hypot(tx, ty) or 1.0
        normals.append((-ty / tl, tx / tl))
    return pts, normals


def build_strata_ribbon(
    b: SceneBuilder,
    pts,
    normals,
    f_inner: float,
    f_outer: float,
    z_half: float,
    color: str,
    bevel: float = 0.028,
):
    """Build one clean concentric C-stratum directly via lofted quad strips (guaranteed hollow C-mouth!)."""
    n = len(pts)
    be = min(bevel, z_half * 0.35)
    # Build 4-point beveled rectangular cross-section along the ribbon spine:
    # Each cross-section ring has 8 points going CCW around the spine tangent (from u=0 to u=1):
    # Tangent T goes clockwise around the C; outward normal N points away from hollow; +Z is front.
    # Let's verify: cross(N, +Z) = (-ty, tx, 0) x (0, 0, 1) = (tx, ty, 0) = +T!
    # Therefore (N, +Z, T) is RIGHT-HANDED!
    # So around T, going CCW in (u_along_N, v_along_Z) gives guaranteed OUTWARD normals in loft()!
    rings = []
    for i in range(n):
        x, y, w = pts[i]
        nx, ny = normals[i]
        u_in = w * f_inner
        u_out = w * f_outer
        # Inset slightly for bevel
        ub = min(be, (u_out - u_in) * 0.22)
        zb = be

        # Keep bottom edge sitting cleanly on y >= 0
        def pt(u_val, z_val):
            px = x + nx * u_val
            py = y + ny * u_val
            if i <= 3 and py < 0.02:
                py = max(0.0, py)
            return (px, py, z_val)

        # 8-vertex chamfered rectangle in (u_along_N, v_along_Z) CCW:
        ring = [
            pt(u_out, -z_half + zb),
            pt(u_out - ub, -z_half),
            pt(u_in + ub, -z_half),
            pt(u_in, -z_half + zb),
            pt(u_in, z_half - zb),
            pt(u_in + ub, z_half),
            pt(u_out - ub, z_half),
            pt(u_out, z_half - zb),
        ]
        rings.append(ring)
    b.loft(rings, color, cap_start=True, cap_end=True, closed_u=True)


def add_crystal(b: SceneBuilder, bx, by, bz, rx, ry, rz, r, h_shaft, h_tip, color):
    b.push(bx, by, bz, rx=rx, ry=ry, rz=rz)
    prof = [
        (r * 0.85, 0.0),
        (r * 1.05, h_shaft * 0.65),
        (r * 0.96, h_shaft),
        (0.004, h_shaft + h_tip),
    ]
    b.lathe(prof, 0.0, 0.0, 0.0, 6, color, cap_bot=True, cap_top=True)
    b.pop()


def build() -> SceneBuilder:
    b = SceneBuilder()

    pts, normals = sample_spine(26)

    # ---- 1. CONCENTRIC CARVED STRATA (GUARANTEED OPEN HOLLOW JAW MOUTH!) ----
    # Inner dark plum jaw hollow rim lining the inside of the C-mouth
    build_strata_ribbon(b, pts, normals, f_inner=-0.88, f_outer=-0.62, z_half=0.58, color=C_PLUM_DK, bevel=0.026)

    # Thick bone-cream inner jaw band (broadest bright face, cradles the golden block!)
    build_strata_ribbon(b, pts, normals, f_inner=-0.66, f_outer=-0.12, z_half=0.69, color=C_CREAM, bevel=0.028)

    # Dusty rose/pink stratum
    build_strata_ribbon(b, pts, normals, f_inner=-0.15, f_outer=0.14, z_half=0.68, color=C_PINK, bevel=0.022)

    # Golden ochre stratum (carries the recessed square sockets!)
    build_strata_ribbon(b, pts, normals, f_inner=0.11, f_outer=0.46, z_half=0.66, color=C_GOLD_LAYER, bevel=0.024)

    # Warm terracotta/coral stratum
    build_strata_ribbon(b, pts, normals, f_inner=0.43, f_outer=0.72, z_half=0.64, color=C_CORAL, bevel=0.024)

    # Outer deep plum rocky spine shell
    build_strata_ribbon(b, pts, normals, f_inner=0.69, f_outer=1.06, z_half=0.61, color=C_PLUM, bevel=0.035)

    # Solid flat plum grounding pedestal along the bottom jaw edge
    b.prism(
        [(-0.78, 0.0), (1.44, 0.0), (1.36, 0.16), (-0.68, 0.18)],
        -0.62, 0.62, C_PLUM_DK, plane="xy", bevel=0.028,
    )

    # ---- 2. PROTRUDING GOLDEN BLOCK (centerpiece inside the cream jaw curve!) ----
    bx, by, bw = pts[10]
    bnx, bny = normals[10]
    ang_block = math.atan2(bny, bnx)
    gx = bx - bnx * (bw * 0.36)
    gy = by - bny * (bw * 0.36)
    b.box(gx, gy, 0.0, 0.40, 0.42, 1.44, C_BLOCK_GOLD, bevel=0.036, rz=ang_block + 0.12)
    b.box(gx, gy, 0.71, 0.30, 0.32, 0.036, C_BLOCK_HI, rz=ang_block + 0.12)
    b.box(gx, gy, -0.71, 0.30, 0.32, 0.036, C_BLOCK_HI, rz=ang_block + 0.12)

    # ---- 3. RECESSED SQUARE SOCKETS ALONG GOLD & PINK STRATA (FRONT & BACK!) ----
    sockets = [
        (3, 0.28, 0.17),
        (7, 0.28, 0.21),
        (9, 0.28, 0.24),
        (11, 0.29, 0.18),
        (13, 0.28, 0.24),
        (16, 0.28, 0.24),
        (19, 0.28, 0.17),
        (21, 0.26, 0.14),
        (14, -0.02, 0.14),
        (18, -0.02, 0.11),
    ]
    for idx, rf, sz in sockets:
        px, py, pw = pts[idx]
        nx, ny = normals[idx]
        ang = math.atan2(ny, nx)
        sx = px + nx * pw * rf
        sy = py + ny * pw * rf
        zf = 0.658 if rf > 0 else 0.678
        b.recessed_square(sx, sy, zf, sz, 0.032, C_SOCKET_RIM, C_SOCKET_IN, rz=ang, side=+1.0)
        b.recessed_square(sx, sy, -zf, sz, 0.032, C_SOCKET_RIM, C_SOCKET_IN, rz=ang, side=-1.0)

    # ---- 4. DRAMATIC CRYSTAL CLUSTER ON THE UPPER-LEFT SHOULDER (1.4x bolder!) ----
    cx, cy, cw = pts[15]
    cnx, cny = normals[15]
    root_x = cx + cnx * cw * 0.78
    root_y = cy + cny * cw * 0.78

    b.box(root_x + 0.02, root_y - 0.06, 0.0, 0.44, 0.18, 0.64, C_PLUM_DK, bevel=0.035, rz=0.58)
    # Tall hero amber-gold crystal (crowns the silhouette at y = 2.80 m!)
    add_crystal(b, root_x + 0.12, root_y + 0.02, -0.05, rx=0.05, ry=0.1, rz=0.35, r=0.195, h_shaft=0.56, h_tip=0.28, color=C_CRYS_AMBER)
    # Bold front-left magenta-pink crystal
    add_crystal(b, root_x + 0.00, root_y - 0.06, 0.24, rx=0.22, ry=0.0, rz=0.56, r=0.155, h_shaft=0.38, h_tip=0.20, color=C_CRYS_PINK)
    # Bold front-right teal-cyan crystal
    add_crystal(b, root_x + 0.26, root_y + 0.08, 0.20, rx=0.18, ry=0.0, rz=0.14, r=0.145, h_shaft=0.36, h_tip=0.18, color=C_CRYS_TEAL)
    # Back-right coral-pink crystal
    add_crystal(b, root_x + 0.32, root_y + 0.16, -0.22, rx=-0.20, ry=0.0, rz=-0.12, r=0.125, h_shaft=0.36, h_tip=0.18, color=C_CRYS_CORAL)
    # Far-left yellow-gold crystal
    add_crystal(b, root_x - 0.18, root_y - 0.16, -0.10, rx=-0.10, ry=0.0, rz=0.84, r=0.135, h_shaft=0.34, h_tip=0.17, color=C_CRYS_GOLD)
    # Back-left cyan crystal
    add_crystal(b, root_x - 0.10, root_y - 0.08, -0.30, rx=-0.28, ry=0.0, rz=0.64, r=0.115, h_shaft=0.28, h_tip=0.15, color=C_CRYS_TEAL)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "the_forgotten.glb")
    builder.write_glb(out, limit=5000, shift_floor=True)
