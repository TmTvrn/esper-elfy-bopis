"""Generator for big_drums (Giant Soft Block Castle).

Reference: art-source/departments/drums.jpg
Target bounds: <= 2.07 x 2.20 x 2.03 m, <= 4,000 triangles.
Orientation: Y up, floor at Y = 0, arched zipper entrance facing +Z.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder


# Plush toy fabric palette (from drums.jpg)
C_BLUE = "#347ec2"
C_BLUE_LT = "#4a92d4"
C_ORANGE = "#d4823c"
C_ORANGE_DK = "#b8682c"
C_PURPLE = "#7f4496"
C_RED = "#cc3438"
C_YELLOW = "#e8c23a"
C_GREEN = "#549e4a"
C_ZIP_GOLD = "#e2ad38"
C_ZIP_TAPE = "#2d3b5c"
C_POLE = "#d6b88e"
C_WINDOW = "#4a2a20"
C_BUTTON = "#e08e48"


def soft_block(b: SceneBuilder, cx, cy, cz, sx, sy, sz, color, face="z", bottom_open=False):
    """Soft rounded plush cushion block: flat soft outer face with generous pillow bevel (only 20 tris!)."""
    hx, hy, hz = sx * 0.49, sy * 0.49, sz * 0.49
    be = min(0.044, hx * 0.36, hy * 0.36, hz * 0.36)
    if face == "+z":
        b.prism([(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)], -hz, hz, color, plane="xy", bevel_start=0.0, bevel_end=be)
    elif face == "-z":
        b.prism([(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)], -hz, hz, color, plane="xy", bevel_start=be, bevel_end=0.0)
    elif face == "+x":
        b.prism_zy([(-hz, -hy), (hz, -hy), (hz, hy), (-hz, hy)], -hx, hx, color, bevel_start=0.0, bevel_end=be)
    elif face == "-x":
        b.prism_zy([(-hz, -hy), (hz, -hy), (hz, hy), (-hz, hy)], -hx, hx, color, bevel_start=be, bevel_end=0.0)
    elif face == "z":
        b.prism([(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)], -hz, hz, color, plane="xy", bevel=be)
    else:
        # Rounded top-beveled plush square plinth (20 tris!)
        b.prism_xz([(-hx, -hz), (hx, -hz), (hx, hz), (-hx, hz)], -hy, hy, color, bevel_start=0.0, bevel_end=be, cap_start=not bottom_open)


def place_block(b: SceneBuilder, cx, cy, cz, sx, sy, sz, color, face="+z", bottom_open=False):
    b.push(cx, cy, cz)
    soft_block(b, 0, 0, 0, sx, sy, sz, color, face=face, bottom_open=bottom_open)
    b.pop()


def add_flag(b: SceneBuilder, x, y_base, z, pole_h, flag_color, dir_x=1.0):
    """Wooden dowel flagpole + crisp forked pennant flag."""
    b.cyl(x, y_base + pole_h * 0.5, z, 0.017, 0.014, pole_h, 6, C_POLE, cap_bot=False, cap_top=True)
    y0 = y_base + pole_h - 0.165
    y1 = y_base + pole_h - 0.02
    ym = 0.5 * (y0 + y1)
    d = dir_x
    pts = [
        (x, y0),
        (x + d * 0.23, y0 + 0.008),
        (x + d * 0.17, ym),
        (x + d * 0.23, y1 - 0.008),
        (x, y1),
    ]
    b.prism(pts, z - 0.010, z + 0.010, flag_color, plane="xy", bevel=0.0)


def add_crenel_bar(b: SceneBuilder, x0, x1, y_base, z, depth, n_merlons, color, along="x"):
    """Soft plush crenellated parapet bar with softly tapered merlons."""
    length = abs(x1 - x0)
    xc = 0.5 * (x0 + x1)
    base_h = 0.115
    merlon_h = 0.095
    if along == "x":
        b.box(xc, y_base + base_h * 0.5, z, length, base_h, depth, color, bevel=0.020, bottom_open=True)
        step = length / (n_merlons * 2 - 1)
        mw = step * 1.12
        for i in range(n_merlons):
            mx = min(x0, x1) + (2 * i + 0.5) * step
            b.push(mx, y_base + base_h, z)
            b.prism([(-mw * 0.5, -0.01), (mw * 0.5, -0.01), (mw * 0.40, merlon_h), (-mw * 0.40, merlon_h)], -depth * 0.45, depth * 0.45, color, plane="xy", bevel=0.0)
            b.pop()
    else:
        x_pos = z
        zc = xc
        b.box(x_pos, y_base + base_h * 0.5, zc, depth, base_h, length, color, bevel=0.020, bottom_open=True)
        step = length / (n_merlons * 2 - 1)
        mw = step * 1.12
        for i in range(n_merlons):
            mz = min(x0, x1) + (2 * i + 0.5) * step
            b.push(x_pos, y_base + base_h, mz)
            b.prism_zy([(-mw * 0.5, -0.01), (mw * 0.5, -0.01), (mw * 0.40, merlon_h), (-mw * 0.40, merlon_h)], -depth * 0.45, depth * 0.45, color, bevel=0.0)
            b.pop()


def add_corner_tower(
    b: SceneBuilder,
    x: float,
    z: float,
    base_col: str,
    shaft_col: str,
    crown_col: str | None,
    roof_col: str,
    flag_col: str,
    shaft_h: float = 0.88,
    base_h: float = 0.30,
    r: float = 0.175,
    roof_h: float = 0.38,
    pole_h: float = 0.34,
    win_face: tuple[float, float] | None = None,
    flag_dir: float = 1.0,
    n_sides: int = 16,
):
    """Puffy plush corner tower: rounded cushion plinth + 2-tier pinched cylinder + crown + cone + flag."""
    if base_h > 0:
        place_block(b, x, base_h * 0.5, z, r * 2.22, base_h, r * 2.22, base_col, face="all", bottom_open=True)

    y0 = base_h
    ym = y0 + shaft_h * 0.48
    y1 = y0 + shaft_h
    prof = [
        (r * 0.88, y0),
        (r * 1.04, y0 + shaft_h * 0.24),
        (r * 0.88, ym),
        (r * 1.04, ym + shaft_h * 0.26),
        (r * 0.90, y1),
    ]
    b.lathe(prof, x, 0.0, z, n_sides, shaft_col, cap_bot=False, cap_top=True)

    if win_face is not None:
        wx, wz = win_face
        ang = math.atan2(wx, wz)
        wy = ym + shaft_h * 0.24
        b.push(x + wx * (r * 0.97), wy, z + wz * (r * 0.97), ry=ang)
        b.box(0.0, 0.0, 0.012, 0.105, 0.175, 0.036, C_WINDOW)
        b.cyl(0.0, 0.085, 0.012, 0.052, 0.052, 0.036, 8, C_WINDOW, rx=math.pi / 2)
        b.pop()

    y_roof = y1
    if crown_col is not None:
        crown_h = 0.13
        rc = r * 1.15
        b.lathe(
            [(r * 0.92, y1 - 0.015), (rc * 1.03, y1 + crown_h * 0.45), (rc * 0.96, y1 + crown_h)],
            x, 0.0, z, n_sides, crown_col, cap_bot=False, cap_top=True,
        )
        for i in range(6):
            a = 2.0 * math.pi * i / 6.0 + 0.25
            mx = x + math.cos(a) * (rc * 0.86)
            mz = z + math.sin(a) * (rc * 0.86)
            b.box(mx, y1 + crown_h + 0.042, mz, 0.092, 0.084, 0.070, crown_col, ry=-a + math.pi / 2, bottom_open=True)
        y_roof = y1 + crown_h + 0.015

    b.lathe(
        [(r * 0.98, y_roof), (0.018, y_roof + roof_h)],
        x, 0.0, z, n_sides, roof_col, cap_bot=True, cap_top=True,
    )
    add_flag(b, x, y_roof + roof_h - 0.03, z, pole_h, flag_col, dir_x=flag_dir)


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. SIX SOFT PLUSH TOWERS (tightened slightly to stay strictly <= 2.05 m wide!) ----
    add_corner_tower(
        b, x=-0.73, z=0.70, base_col=C_BLUE, shaft_col=C_ORANGE, crown_col=C_PURPLE,
        roof_col=C_ORANGE, flag_col=C_BLUE, shaft_h=0.92, base_h=0.30, r=0.175,
        roof_h=0.38, pole_h=0.32, win_face=(0.0, 1.0), flag_dir=1.0, n_sides=16,
    )
    add_corner_tower(
        b, x=0.73, z=0.70, base_col=C_BLUE, shaft_col=C_ORANGE, crown_col=C_YELLOW,
        roof_col=C_PURPLE, flag_col=C_RED, shaft_h=0.94, base_h=0.30, r=0.175,
        roof_h=0.40, pole_h=0.36, win_face=(0.0, 1.0), flag_dir=-1.0, n_sides=16,
    )
    add_corner_tower(
        b, x=-0.72, z=-0.69, base_col=C_RED, shaft_col=C_RED, crown_col=None,
        roof_col=C_YELLOW, flag_col=C_BLUE, shaft_h=1.18, base_h=0.28, r=0.16,
        roof_h=0.36, pole_h=0.32, win_face=(-0.7, 0.7), flag_dir=1.0, n_sides=10,
    )
    add_corner_tower(
        b, x=0.72, z=-0.69, base_col=C_ORANGE, shaft_col=C_PURPLE, crown_col=C_RED,
        roof_col=C_PURPLE, flag_col=C_BLUE, shaft_h=0.96, base_h=0.30, r=0.165,
        roof_h=0.36, pole_h=0.32, win_face=(0.8, 0.5), flag_dir=-1.0, n_sides=10,
    )
    add_corner_tower(
        b, x=0.22, z=-0.38, base_col=C_PURPLE, shaft_col=C_PURPLE, crown_col=None,
        roof_col=C_RED, flag_col=C_BLUE, shaft_h=1.24, base_h=0.26, r=0.145,
        roof_h=0.36, pole_h=0.32, win_face=None, flag_dir=1.0, n_sides=10,
    )
    add_corner_tower(
        b, x=-0.32, z=-0.53, base_col=C_YELLOW, shaft_col=C_YELLOW, crown_col=None,
        roof_col=C_PURPLE, flag_col=C_RED, shaft_h=1.18, base_h=0.26, r=0.14,
        roof_h=0.34, pole_h=0.30, win_face=None, flag_dir=1.0, n_sides=10,
    )

    # ---- 2. FRONT WALL WITH ARCHED ENTRANCE & ZIPPER ----
    fw_z = 0.59
    fw_d = 0.28
    place_block(b, -0.44, 0.14, fw_z, 0.28, 0.28, fw_d, C_RED, face="+z")
    place_block(b, -0.44, 0.42, fw_z, 0.28, 0.28, fw_d, C_PURPLE, face="+z")
    place_block(b, -0.44, 0.70, fw_z, 0.28, 0.28, fw_d, C_GREEN, face="+z")
    place_block(b, 0.44, 0.14, fw_z, 0.28, 0.28, fw_d, C_RED, face="+z")
    place_block(b, 0.44, 0.42, fw_z, 0.28, 0.28, fw_d, C_YELLOW, face="+z")
    place_block(b, 0.44, 0.70, fw_z, 0.28, 0.28, fw_d, C_BLUE, face="+z")
    place_block(b, -0.39, 0.94, fw_z, 0.34, 0.20, fw_d, C_YELLOW, face="+z")
    place_block(b, -0.13, 0.96, fw_z, 0.21, 0.16, fw_d, C_RED, face="+z")
    place_block(b, 0.08, 0.96, fw_z, 0.21, 0.16, fw_d, C_YELLOW, face="+z")
    place_block(b, 0.28, 0.94, fw_z, 0.21, 0.20, fw_d, C_PURPLE, face="+z")
    place_block(b, 0.48, 0.94, fw_z, 0.19, 0.20, fw_d, C_RED, face="+z")
    b.cyl(-0.39, 0.94, fw_z + fw_d * 0.5 + 0.012, 0.024, 0.024, 0.014, 6, C_RED, rx=math.pi / 2)
    b.cyl(0.28, 0.94, fw_z + fw_d * 0.5 + 0.012, 0.026, 0.026, 0.014, 6, C_BUTTON, rx=math.pi / 2)
    add_crenel_bar(b, -0.57, 0.57, 1.04, fw_z, fw_d + 0.03, 5, C_BLUE, along="x")

    # ---- ZIPPER AROUND THE ARCH ----
    arch_r = 0.305
    arch_cy = 0.54
    zip_z = fw_z + fw_d * 0.5 + 0.014
    zip_pts = []
    for k in range(4):
        y = 0.04 + (arch_cy - 0.04) * k / 3.0
        zip_pts.append((-arch_r, y, zip_z))
    for k in range(1, 9):
        a = math.pi - math.pi * k / 8.0
        zip_pts.append((arch_r * math.cos(a), arch_cy + arch_r * math.sin(a), zip_z))
    for k in range(1, 4):
        y = arch_cy - (arch_cy - 0.04) * k / 3.0
        zip_pts.append((arch_r, y, zip_z))

    b.tube(zip_pts, 0.034, 4, C_ZIP_TAPE, cap_start=True, cap_end=True, up_hint=(0, 0, 1))
    for i in range(len(zip_pts) - 1):
        p0, p1 = zip_pts[i], zip_pts[i + 1]
        mx, my = 0.5 * (p0[0] + p1[0]), 0.5 * (p0[1] + p1[1])
        ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
        b.box(mx, my, zip_z + 0.015, 0.050, 0.070, 0.028, C_ZIP_GOLD, rz=ang)
    b.box(arch_r, 0.45, zip_z + 0.034, 0.088, 0.115, 0.052, C_ZIP_GOLD)
    b.box(arch_r, 0.30, zip_z + 0.046, 0.080, 0.17, 0.030, C_ZIP_GOLD)
    b.cyl(arch_r, 0.24, zip_z + 0.050, 0.022, 0.022, 0.034, 6, C_ORANGE_DK, rx=math.pi / 2)

    # ---- 3. LEFT & RIGHT SIDE WALLS (clean soft beveled cushions!) ----
    side_z = [-0.44, -0.15, 0.15, 0.44]
    left_colors = [
        [C_GREEN, C_RED, C_YELLOW, C_PURPLE],
        [C_BLUE, C_PURPLE, C_GREEN, C_YELLOW],
        [C_YELLOW, C_GREEN, C_RED, C_BLUE],
    ]
    right_colors = [
        [C_BLUE, C_GREEN, C_RED, C_ORANGE],
        [C_RED, C_PURPLE, C_YELLOW, C_GREEN],
        [C_YELLOW, C_BLUE, C_RED, C_PURPLE],
    ]
    for row in range(3):
        yc = 0.16 + row * 0.31
        for col_i, zc in enumerate(side_z):
            place_block(b, -0.62, yc, zc, 0.25, 0.31, 0.30, left_colors[row][col_i], face="-x")
            place_block(b, 0.62, yc, zc, 0.25, 0.31, 0.30, right_colors[row][col_i], face="+x")
    add_crenel_bar(b, -0.55, 0.54, 0.94, -0.62, 0.26, 5, C_GREEN, along="z")
    add_crenel_bar(b, -0.55, 0.54, 0.94, 0.62, 0.26, 5, C_GREEN, along="z")

    # ---- 4. BACK WALL (clean soft beveled cushions + yellow crenels) ----
    bw_z = -0.61
    back_cols = [
        [C_PURPLE, C_BLUE, C_GREEN, C_RED],
        [C_YELLOW, C_RED, C_PURPLE, C_BLUE],
        [C_GREEN, C_YELLOW, C_BLUE, C_ORANGE],
    ]
    back_xs = [-0.43, -0.14, 0.14, 0.43]
    for row in range(3):
        yc = 0.20 + row * 0.38
        for ci, xc in enumerate(back_xs):
            place_block(b, xc, yc, bw_z, 0.29, 0.38, 0.25, back_cols[row][ci], face="-z")
    add_crenel_bar(b, -0.55, 0.55, 1.15, bw_z, 0.26, 5, C_YELLOW, along="x")

    # ---- 5. RAISED INNER KEEP WALL ----
    kw_z = -0.04
    place_block(b, -0.35, 0.15, kw_z, 0.27, 0.30, 0.25, C_GREEN, face="+z")
    place_block(b, 0.35, 0.15, kw_z, 0.27, 0.30, 0.25, C_PURPLE, face="+z")
    place_block(b, -0.35, 0.45, kw_z, 0.27, 0.30, 0.25, C_RED, face="+z")
    place_block(b, 0.35, 0.45, kw_z, 0.27, 0.30, 0.25, C_BLUE, face="+z")
    place_block(b, -0.33, 1.12, kw_z, 0.29, 0.26, 0.27, C_ORANGE, face="+z")
    place_block(b, 0.33, 1.12, kw_z, 0.29, 0.26, 0.27, C_GREEN, face="+z")
    place_block(b, -0.35, 1.38, kw_z, 0.31, 0.26, 0.27, C_YELLOW, face="+z")
    place_block(b, 0.00, 1.40, kw_z, 0.38, 0.22, 0.27, C_RED, face="+z")
    place_block(b, 0.35, 1.38, kw_z, 0.31, 0.26, 0.27, C_ORANGE, face="+z")
    add_crenel_bar(b, -0.50, 0.50, 1.51, kw_z, 0.29, 5, C_BLUE_LT, along="x")

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_drums.glb")
    builder.write_glb(out, limit=4000, shift_floor=True)
