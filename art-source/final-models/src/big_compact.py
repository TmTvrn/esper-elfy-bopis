"""Generator for big_compact (Giant Open Heart Mirror Box).

Reference: art-source/departments/compact.jpg
Target bounds: <= 1.96 x 2.20 x 2.24 m, <= 4,000 triangles.
Orientation: Y up, floor at Y = 0, heart point & tray facing +Z, open mirror lid hinged at -Z.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder, heart_points_2d, star_points_2d


# Palette from compact.jpg
C_HOT_PINK = "#de4468"
C_BLUSH = "#f2a8bc"
C_BLUSH_LT = "#f7c2d0"
C_GOLD = "#d8b25a"
C_BOW_RED = "#d4304c"
C_RUBY = "#b81c36"
C_MIRROR = "#c8badc"
C_MIRROR_HI = "#f4effa"
C_MINT = "#9ad0be"
C_MINT_LT = "#b6e0d2"
C_LILAC = "#b896d4"
C_LILAC_LT = "#cfb4e6"
C_CHAMPAGNE = "#d6b888"
C_TRAY_DK = "#c23456"


def heart_xz(n: int, sx: float, sz: float) -> list[tuple[float, float]]:
    """Heart polygon in world (x, z) with lobes at -Z (hinge) and point at +Z (front!)."""
    pts = heart_points_2d(n, sx=sx, sy=sz)
    # heart_points_2d has lobes at +y and point at -y -> negate y so point is at +Z!
    return [(x, -y) for x, y in pts]


def add_bow(b: SceneBuilder, cx: float, cy: float, cz: float, scale: float = 1.0, rx: float = 0.0):
    """Sculpted glossy toy bow with center knot, two puffy loops, and two notched tails."""
    b.push(cx, cy, cz, rx=rx, sx=scale, sy=scale, sz=scale)
    # Center knot
    b.box(0.0, 0.0, 0.0, 0.14, 0.14, 0.12, C_BOW_RED, bevel=0.032)
    # Left & Right puffy bow loops
    for sgn in (-1.0, 1.0):
        pts = [
            (sgn * 0.05, 0.04),
            (sgn * 0.34, 0.17),
            (sgn * 0.40, 0.04),
            (sgn * 0.36, -0.13),
            (sgn * 0.05, -0.05),
        ]
        b.prism(pts, -0.075, 0.075, C_BOW_RED, plane="xy", bevel=0.032)
        # Small dark crease dimple in loop center
        b.box(sgn * 0.21, 0.01, 0.068, 0.14, 0.04, 0.025, C_RUBY, rz=sgn * 0.12)
        # Trailing ribbon tail with notched swallowtail end
        tail = [
            (sgn * 0.26, -0.04),
            (sgn * 0.56, -0.09),
            (sgn * 0.48, -0.17),
            (sgn * 0.54, -0.25),
            (sgn * 0.22, -0.16),
        ]
        b.prism(tail, -0.035, 0.035, C_BOW_RED, plane="xy", bevel=0.010)
    b.pop()


def add_atomizer(b: SceneBuilder, cx: float, cy: float, cz: float, neck_col: str, bulb_col: str, dir_x: float = 1.0):
    """Perfume bottle sprayer collar, angled nozzle, and squeeze bulb."""
    b.cyl(cx, cy + 0.05, cz, 0.046, 0.046, 0.09, 8, neck_col, bevel_top=0.008)
    b.cyl(cx, cy + 0.11, cz, 0.030, 0.030, 0.05, 8, neck_col)
    b.cyl(cx + dir_x * 0.07, cy + 0.12, cz, 0.018, 0.018, 0.12, 6, neck_col, rz=math.pi / 2)
    b.sphere(cx + dir_x * 0.18, cy + 0.125, cz, 0.088, 0.064, 0.064, 8, 4, bulb_col)


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. HEART-SHAPED BASE BOX ----
    bz = 0.26
    h_outer = heart_xz(20, sx=0.95, sz=0.86)
    h_body = heart_xz(20, sx=0.92, sz=0.83)
    h_tray = heart_xz(20, sx=0.84, sz=0.75)

    b.prism_xz([(x, z + bz) for x, z in h_outer], 0.00, 0.09, C_HOT_PINK, bevel_start=0.0, bevel_end=0.018, cap_start=False)
    b.prism_xz([(x, z + bz) for x, z in h_outer], 0.09, 0.13, C_GOLD, bevel=0.010, cap_start=False, cap_end=False)
    b.prism_xz([(x, z + bz) for x, z in h_body], 0.13, 0.44, C_BLUSH, bevel=0.0, cap_start=False, cap_end=False)
    b.prism_xz([(x, z + bz) for x, z in h_outer], 0.44, 0.48, C_GOLD, bevel=0.010, cap_start=False, cap_end=False)
    b.prism_xz([(x, z + bz) for x, z in h_outer], 0.48, 0.545, C_HOT_PINK, bevel=0.016, cap_start=False)
    b.prism_xz([(x, z + bz) for x, z in h_tray], 0.538, 0.554, C_TRAY_DK, bevel=0.006, cap_start=False)

    # ---- FOUR HEART PANELS & DECORATION ROUND THE BASE ----
    # Exact outward normals of heart_xz(sx=0.92, sz=0.83) around the perimeter!
    for sgn in (-1.0, 1.0):
        # Front-left & front-right drawer panels hugging the heart V flush (normal points (+sgn*0.64, +0.77))!
        px = sgn * 0.42
        pz = bz + 0.41
        ang = sgn * 0.70  # +Z local faces outward normal (sin(ang), cos(ang)) = (+sgn*0.64, +0.77)!
        b.push(px, 0.285, pz, ry=ang)
        b.box(0.0, 0.0, 0.012, 0.50, 0.25, 0.036, C_BLUSH_LT, bevel=0.009)
        b.box(0.0, 0.115, 0.028, 0.48, 0.020, 0.016, C_GOLD)
        b.box(0.0, -0.115, 0.028, 0.48, 0.020, 0.016, C_GOLD)
        gem_h = heart_points_2d(10, sx=0.092, sy=0.092)
        b.prism(gem_h, 0.025, 0.085, C_RUBY, plane="xy", bevel_start=0.0, bevel_end=0.024)
        b.pop()

        # Mint vertical clasp strips separating front drawers from side quilted heart panels
        cx = sgn * 0.72
        cz = bz + 0.14
        b.push(cx, 0.285, cz, ry=sgn * 1.12)
        b.box(0.0, 0.0, 0.012, 0.10, 0.29, 0.045, C_MINT, bevel=0.012)
        b.pop()

        # Quilted red hearts wrapping flush around the left, right, and rear lobes!
        for hx, hz, hang in [
            (sgn * 0.89, bz - 0.16, sgn * 1.56),
            (sgn * 0.76, bz - 0.49, sgn * 2.18),
            (sgn * 0.42, bz - 0.67, sgn * 2.86),
        ]:
            b.push(hx, 0.285, hz, ry=hang)
            hp = heart_points_2d(10, sx=0.105, sy=0.095)
            b.prism(hp, -0.005, 0.036, C_HOT_PINK, plane="xy", bevel_start=0.0, bevel_end=0.012)
            b.pop()

    # ---- 2. THREE PERFUME BOTTLES & PINK COMB IN THE TRAY ----
    y_tray = 0.552
    b.push(-0.42, y_tray, bz - 0.06)
    b.cyl(0.0, 0.02, 0.0, 0.16, 0.16, 0.04, 10, C_HOT_PINK)
    b.lathe(
        [(0.11, 0.02), (0.175, 0.13), (0.085, 0.36), (0.06, 0.39)],
        0.0, 0.0, 0.0, 8, C_MINT, cap_bot=True, cap_top=True,
    )
    add_atomizer(b, 0.0, 0.39, 0.0, C_MINT_LT, C_MINT_LT, dir_x=1.0)
    b.pop()

    b.push(0.0, y_tray, bz - 0.08)
    b.cyl(0.0, 0.02, 0.0, 0.17, 0.17, 0.04, 10, C_HOT_PINK)
    b.lathe(
        [(0.12, 0.02), (0.19, 0.12), (0.20, 0.22), (0.15, 0.31), (0.065, 0.34)],
        0.0, 0.0, 0.0, 12, C_LILAC, cap_bot=True, cap_top=True,
    )
    for i in range(6):
        a = 2.0 * math.pi * i / 6.0
        b.sphere(0.165 * math.cos(a), 0.18, 0.165 * math.sin(a), 0.055, 0.12, 0.055, 6, 3, C_LILAC_LT)
    add_atomizer(b, 0.0, 0.34, 0.0, C_LILAC_LT, C_LILAC_LT, dir_x=1.0)
    b.pop()

    b.push(0.43, y_tray, bz - 0.04)
    b.cyl(0.0, 0.02, 0.0, 0.15, 0.15, 0.04, 10, C_HOT_PINK)
    st_bot = star_points_2d(5, r_outer=0.22, r_inner=0.115, phase=math.pi / 2)
    b.prism([(x, y + 0.19) for x, y in st_bot], -0.095, 0.095, C_CHAMPAGNE, plane="xy", bevel=0.028)
    add_atomizer(b, 0.0, 0.36, 0.0, C_GOLD, C_CHAMPAGNE, dir_x=1.0)
    b.pop()

    b.push(0.0, y_tray + 0.032, bz + 0.31, ry=0.06)
    b.box(0.0, 0.0, -0.075, 0.88, 0.052, 0.085, C_BLUSH_LT, bevel=0.014)
    for i in range(13):
        tx = -0.39 + i * (0.78 / 12.0)
        b.box(tx, 0.0, 0.045, 0.028, 0.036, 0.17, C_BLUSH_LT)
    b.pop()

    # ---- 3. HINGE & OPEN HEART-SHAPED MIRROR LID ----
    hinge_z = bz - 0.68
    hinge_y = 0.52
    b.cyl(0.0, hinge_y, hinge_z, 0.055, 0.055, 0.44, 10, C_HOT_PINK, rz=math.pi / 2)

    b.push(0.0, hinge_y, hinge_z, rx=-0.24)
    lid_cy = 0.82
    lid_outer = [(x, y + lid_cy) for x, y in heart_points_2d(20, sx=0.95, sy=0.84)]
    lid_gold_out = [(x, y + lid_cy) for x, y in heart_points_2d(20, sx=0.92, sy=0.81)]
    lid_frame = [(x, y + lid_cy) for x, y in heart_points_2d(20, sx=0.73, sy=0.64)]
    lid_mirror = [(x, y + lid_cy) for x, y in heart_points_2d(20, sx=0.63, sy=0.55)]

    b.prism(lid_outer, -0.18, 0.06, C_BLUSH, plane="xy", bevel_start=0.075, bevel_end=0.035)
    lid_back_dome = [(x, y + lid_cy) for x, y in heart_points_2d(16, sx=0.72, sy=0.63)]
    b.prism(lid_back_dome, -0.23, -0.16, C_BLUSH_LT, plane="xy", bevel_start=0.045, bevel_end=0.0)
    outer_rim_pts = [(x, y, 0.045) for x, y in lid_gold_out]
    b.tube(outer_rim_pts, 0.022, 4, C_GOLD, closed=True, up_hint=(0, 0, 1))
    b.prism(lid_frame, 0.03, 0.115, C_GOLD, plane="xy", bevel_start=0.0, bevel_end=0.024)
    b.prism(lid_mirror, 0.08, 0.125, C_MIRROR, plane="xy", bevel_start=0.0, bevel_end=0.012)

    # Crisp two-tone mirror highlight crescent glint on upper-left lobe!
    glint_pts = [
        (-0.46, lid_cy + 0.08),
        (-0.44, lid_cy + 0.28),
        (-0.28, lid_cy + 0.42),
        (-0.18, lid_cy + 0.37),
        (-0.34, lid_cy + 0.24),
        (-0.37, lid_cy + 0.06),
    ]
    b.prism(glint_pts, 0.120, 0.132, C_MIRROR_HI, plane="xy", bevel=0.0)
    # Small secondary dot glint below the crescent (just like compact.jpg!)
    b.cyl(-0.41, lid_cy - 0.02, 0.126, 0.030, 0.030, 0.012, 8, C_MIRROR_HI, rx=math.pi / 2)

    # ---- 4. BIG RED RIBBON BOW CROWNING THE TOP OF THE LID ----
    add_bow(b, 0.0, lid_cy + 0.67, 0.04, scale=1.08, rx=0.08)

    b.pop()  # pop lid transform
    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_compact.glb")
    builder.write_glb(out, limit=4000, shift_floor=True)
