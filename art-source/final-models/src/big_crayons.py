"""Generator for big_crayons (Giant Crayon Box with 5 Crayons + 3-Headed Center Crayon).

Reference: art-source/departments/crayons.jpg
Target bounds: <= 1.65 x 2.40 x 0.83 m, <= 3,200 triangles.
Orientation: Y up, floor at Y = 0, front starburst & zigzag facing +Z.
Stands against a wall in Paper Lane -> clean simple back, rich front & sides.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder, star_points_2d


# Palette from crayons.jpg
C_ORANGE = "#ec941c"
C_ORANGE_HI = "#f6aa2e"
C_ORANGE_DK = "#d67e12"
C_NAVY = "#1d3d72"
C_BAND = "#2b2832"

# Five crayon colors (wax tip vs slightly lighter paper wrapper!)
C_RED_WAX = "#cf2c2c"
C_RED_WRAP = "#df4c48"
C_MINT_WAX = "#56a47e"
C_MINT_WRAP = "#7cc4a0"
C_YEL_WAX = "#ebc424"
C_YEL_WRAP = "#f2d64c"
C_BLU_WAX = "#244890"
C_BLU_WRAP = "#4a6cb0"
C_PNK_WAX = "#ce448c"
C_PNK_WRAP = "#e26aa8"


def add_single_crayon(b: SceneBuilder, cx: float, y_base: float, cz: float, tilt_z: float, r: float, shaft_h: float, tip_h: float, wax_col: str, wrap_col: str):
    """Crisp 16-sided giant crayon with beveled shoulder, tapered wax tip, and clean wrapper rings."""
    b.push(cx, y_base, cz, rz=tilt_z)
    n = 16
    # Lower paper wrapper shaft (extends into box)
    h_wrap = shaft_h * 0.72
    b.cyl(0.0, h_wrap * 0.5, 0.0, r, r, h_wrap, n, wrap_col, cap_bot=False, cap_top=True)
    # Two clean dark charcoal wrapper rings around upper wrapper (distinct bands!)
    b.cyl(0.0, h_wrap - 0.14, 0.0, r * 1.018, r * 1.018, 0.045, n, C_BAND, cap_bot=False, cap_top=False)
    b.cyl(0.0, h_wrap - 0.24, 0.0, r * 1.018, r * 1.018, 0.045, n, C_BAND, cap_bot=False, cap_top=False)
    # Wax collar above wrapper + tapered conical wax tip with flat crayon nose!
    y_sh = h_wrap
    h_col = shaft_h - h_wrap
    prof = [
        (r * 0.99, y_sh),
        (r * 1.02, y_sh + 0.015),
        (r * 1.02, y_sh + h_col),
        (r * 0.88, y_sh + h_col + 0.03),
        (r * 0.34, y_sh + h_col + tip_h),
    ]
    b.lathe(prof, 0.0, 0.0, 0.0, n, wax_col, cap_bot=False, cap_top=True)
    b.pop()


def add_three_headed_crayon(b: SceneBuilder, y_base: float, cz: float):
    """Iconic tall center yellow crayon forking smoothly into 3 heads (Red, Yellow, Blue tips)!"""
    n = 16
    r = 0.142
    # Main yellow wrapper shaft (y_base .. y_base + 0.88)
    h_wrap = 0.78
    b.cyl(0.0, y_base + h_wrap * 0.5, cz, r, r, h_wrap, n, C_YEL_WRAP, cap_bot=False, cap_top=True)
    # Clean dark charcoal wrapper rings
    b.cyl(0.0, y_base + h_wrap - 0.11, cz, r * 1.018, r * 1.018, 0.044, n, C_BAND, cap_bot=False, cap_top=False)
    b.cyl(0.0, y_base + h_wrap - 0.21, cz, r * 1.018, r * 1.018, 0.044, n, C_BAND, cap_bot=False, cap_top=False)

    # Smooth yellow wax neck + 3-pronged candelabra fork!
    y_neck = y_base + h_wrap
    b.cyl(0.0, y_neck + 0.10, cz, r * 1.01, r * 1.08, 0.20, n, C_YEL_WAX, cap_bot=False, cap_top=True)
    # Curved left & right yellow arms curving smoothly out to x = +-0.21, y = y_neck + 0.42
    for sgn in (-1.0, 1.0):
        arm_path = [
            (0.0, y_neck + 0.12, cz),
            (sgn * 0.12, y_neck + 0.18, cz),
            (sgn * 0.205, y_neck + 0.29, cz),
            (sgn * 0.215, y_neck + 0.43, cz),
        ]
        b.tube(arm_path, [0.115, 0.105, 0.098, 0.094], 12, C_YEL_WAX, cap_start=False, cap_end=True, up_hint=(0, 0, 1))
    # Center straight yellow prong
    b.cyl(0.0, y_neck + 0.29, cz, 0.105, 0.094, 0.28, 12, C_YEL_WAX, cap_bot=False, cap_top=True)

    # Three crisp crayon tips sitting on the 3 prongs (Red left, Yellow middle, Blue right!)
    y_tip = y_neck + 0.43
    for tx, tcol in [(-0.215, C_RED_WAX), (0.0, C_YEL_WAX), (0.215, C_BLU_WAX)]:
        prof = [
            (0.096, y_tip),
            (0.096, y_tip + 0.065),
            (0.084, y_tip + 0.085),
            (0.036, y_tip + 0.305),
        ]
        b.lathe(prof, tx, 0.0, cz, 12, tcol, cap_bot=False, cap_top=True)


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. BEVELED ORANGE BASE PLINTH (W = 1.62 m, D = 0.78 m) ----
    b.box(0.0, 0.095, 0.0, 1.62, 0.19, 0.78, C_ORANGE, bevel=0.028, bottom_open=True)

    # ---- 2. MAIN ORANGE BOX WITH CRISP ZIGZAG TOP RIM ----
    # Box body width = 1.44 m (x in -0.72..+0.72), depth = 0.62 m (z in -0.31..+0.31)
    # Front wall & full extruded zigzag shell from y = 0.17 up to zigzag peaks at y = 1.18, valleys at y = 1.00!
    # 4 valleys / 3 inner peaks + 2 corner peaks -> matches crayons.jpg zigzag cleanly!
    zig_top = [
        (-0.72, 1.17),
        (-0.54, 1.00),
        (-0.36, 1.16),
        (-0.18, 0.99),
        (0.00, 1.16),
        (0.18, 0.99),
        (0.36, 1.16),
        (0.54, 1.00),
        (0.72, 1.17),
    ]
    front_poly = [(-0.72, 0.17), (0.72, 0.17)] + list(reversed(zig_top))
    # Main solid box body (with slight recessed top opening cavity so crayons emerge naturally!)
    # Front zigzag wall (z = +0.20 .. +0.31)
    b.prism(front_poly, 0.19, 0.31, C_ORANGE, plane="xy", bevel=0.016)
    # Back wall (flat/simple — sits against Paper Lane wall, saves triangles!)
    b.box(0.0, 0.67, -0.25, 1.44, 1.00, 0.12, C_ORANGE, bottom_open=True)
    # Dark orange interior pocket floor behind the front wall
    b.box(0.0, 0.56, 0.0, 1.38, 0.78, 0.42, C_ORANGE_DK, bottom_open=True)
    # Left & Right side walls with V-notch zigzag top (matching crayons.jpg!)
    side_poly = [
        (-0.31, 0.17), (0.31, 0.17),
        (0.31, 1.17), (0.0, 0.99), (-0.31, 1.17),
    ]
    b.prism_zy(side_poly, -0.72, -0.60, C_ORANGE, bevel=0.014)
    b.prism_zy(side_poly, 0.60, 0.72, C_ORANGE, bevel=0.014)

    # Raised crisp zigzag lip trim molding right along the front top edge!
    b.tube([(x, y - 0.02, 0.312) for x, y in zig_top], 0.026, 4, C_ORANGE_HI, cap_start=True, cap_end=True, up_hint=(0, 0, 1))

    # ---- 3. TWO CRISP BLUE DIAGONAL CORNER BANDS (ZERO SCRIBBLE NOISE!) ----
    # Three parallel crisp navy stripes angling down-inward on both left & right front corners,
    # wrapping cleanly across the left & right side walls!
    for sgn in (-1.0, 1.0):
        # Thick main diagonal blue stripe + two crisp thin parallel pinstripes on front (+Z)
        stripes = [
            (0.00, 0.12),   # main wide band
            (0.16, 0.030),  # inner thin stripe 1
            (0.22, 0.026),  # inner thin stripe 2
        ]
        for off, w_band in stripes:
            # Diagonal band from outer edge (x = sgn*0.72, y = 0.70+off) down to bottom (x = sgn*(0.30-off), y = 0.18)
            x_out = sgn * 0.715
            x_bot = sgn * (0.38 - off * 0.72)
            y_out = 0.72 + off * 0.85
            y_bot = 0.185
            # Perpendicular width vector in XY
            dx, dy = x_bot - x_out, y_bot - y_out
            dl = math.hypot(dx, dy)
            nx, ny = -dy / dl * (w_band * 0.5) * sgn, dx / dl * (w_band * 0.5) * sgn
            quad_2d = [
                (x_out - nx, min(1.06, y_out - ny)),
                (x_out + nx, min(1.06, y_out + ny)),
                (x_bot + nx, y_bot),
                (x_bot - nx, y_bot),
            ]
            b.prism(quad_2d, 0.305, 0.324, C_NAVY, plane="xy", bevel=0.0)

        # Matching horizontal navy wrap bands on the left & right side walls
        sx = sgn * 0.722
        b.box(sx, 0.72, 0.0, 0.018, 0.14, 0.62, C_NAVY)
        b.box(sx, 0.86, 0.0, 0.018, 0.032, 0.62, C_NAVY)
        b.box(sx, 0.92, 0.0, 0.018, 0.028, 0.62, C_NAVY)

    # ---- 4. LAYERED STARBURST RELIEF ON THE FRONT FACE ----
    # Clean 12-point outer starburst + stepped inner starburst (crisp geometric relief, zero noise!)
    star_out = [(x, y + 0.60) for x, y in star_points_2d(12, r_outer=0.36, r_inner=0.175, phase=math.pi / 2)]
    star_mid = [(x, y + 0.60) for x, y in star_points_2d(12, r_outer=0.28, r_inner=0.145, phase=math.pi / 2)]
    star_in = [(x, y + 0.60) for x, y in star_points_2d(12, r_outer=0.20, r_inner=0.115, phase=math.pi / 2)]
    b.prism(star_out, 0.305, 0.345, C_ORANGE_HI, plane="xy", bevel_end=0.008)
    b.prism(star_mid, 0.340, 0.368, C_ORANGE_DK, plane="xy", bevel=0.0)
    b.prism(star_in, 0.364, 0.392, C_ORANGE_HI, plane="xy", bevel_end=0.006)

    # ---- 5. FIVE GIANT CRAYONS (4 SINGLE + 1 HERO THREE-HEADED CENTER!) ----
    # Positioned inside the box cavity, fanning outward gently just like crayons.jpg!
    add_single_crayon(b, cx=-0.47, y_base=0.82, cz=-0.01, tilt_z=0.22, r=0.130, shaft_h=0.68, tip_h=0.31, wax_col=C_RED_WAX, wrap_col=C_RED_WRAP)
    add_single_crayon(b, cx=-0.27, y_base=0.84, cz=-0.03, tilt_z=0.11, r=0.128, shaft_h=0.76, tip_h=0.31, wax_col=C_MINT_WAX, wrap_col=C_MINT_WRAP)
    add_three_headed_crayon(b, y_base=0.86, cz=0.01)
    add_single_crayon(b, cx=0.27, y_base=0.84, cz=-0.03, tilt_z=-0.11, r=0.128, shaft_h=0.74, tip_h=0.31, wax_col=C_BLU_WAX, wrap_col=C_BLU_WRAP)
    add_single_crayon(b, cx=0.47, y_base=0.82, cz=-0.01, tilt_z=-0.22, r=0.130, shaft_h=0.70, tip_h=0.31, wax_col=C_PNK_WAX, wrap_col=C_PNK_WRAP)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_crayons.glb")
    builder.write_glb(out, limit=3200, shift_floor=True)
