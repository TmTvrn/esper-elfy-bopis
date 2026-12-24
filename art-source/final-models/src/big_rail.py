"""Generator for big_rail (Giant Wooden Toy Train Engine).

Reference: art-source/departments/rail.jpg
Target bounds: <= 2.30 x 1.59..2.00 x 1.23 m, <= 3,200 triangles.
Orientation: Y up, floor at Y = 0, side profile facing +Z:
front cowcatcher & blue boiler + red funnel at -X; yellow cab & roof spare wheels at +X.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder


# Painted solid beechwood toy palette from rail.jpg
C_WOOD = "#d8be98"
C_WOOD_END = "#c4a47a"
C_BLUE = "#2b6094"
C_BLUE_DK = "#204c78"
C_CREAM = "#ece2ca"
C_RED = "#c63230"
C_RED_DK = "#962020"
C_YELLOW = "#e8be36"
C_GREEN = "#688c44"
C_GREEN_IN = "#567636"


def add_wooden_wheel(b: SceneBuilder, cx: float, cy: float, cz: float, r: float, thick: float, peg_dir: float, n: int = 18):
    """Turned wooden toy wheel with soft chamfered rim, visible recessed dish, and wooden dowel axle peg."""
    ht = thick * 0.5
    prof = [
        (r * 0.62, -ht + 0.014),
        (r * 0.90, -ht),
        (r, -ht + 0.022),
        (r, ht - 0.022),
        (r * 0.90, ht),
        (r * 0.62, ht - 0.014),
    ]
    b.lathe(prof, cx, cy, cz, n, C_GREEN, cap_bot=False, cap_top=False, rx=math.pi / 2)
    b.cyl(cx, cy, cz, r * 0.64, r * 0.64, thick - 0.026, 12, C_GREEN_IN, rx=math.pi / 2)
    peg_r = r * 0.25
    b.cyl(cx, cy, cz + peg_dir * (ht * 0.55), peg_r, peg_r, thick * 0.90, 10, C_WOOD, rx=math.pi / 2, cap_bot=False)


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. FOUR LARGE GREEN WOODEN WHEELS WITH DOWEL PEGS (Y=0 FLOOR CONTACT!) ----
    r_big = 0.31
    wx_f = -0.44
    wx_r = 0.62
    wz_big = 0.47
    for wx in (wx_f, wx_r):
        add_wooden_wheel(b, wx, r_big, wz_big, r=r_big, thick=0.14, peg_dir=+1.0, n=20)
        add_wooden_wheel(b, wx, r_big, -wz_big, r=r_big, thick=0.14, peg_dir=-1.0, n=20)
        b.cyl(wx, r_big, 0.0, 0.065, 0.065, wz_big * 1.9, 6, C_WOOD_END, rx=math.pi / 2, cap_bot=False, cap_top=False)

    # ---- 2. NATURAL BEECHWOOD FLATBED CHASSIS PLANK ----
    b.box(0.09, 0.345, 0.0, 2.06, 0.19, 0.78, C_WOOD, bevel=0.024)

    # ---- 3. RED WOODEN COWCATCHER PROW & FRONT SADDLE BLOCK (-X!) ----
    prow_xz = [
        (-1.14, 0.0), (-1.02, 0.34), (-0.90, 0.42), (-0.84, 0.42),
        (-0.84, -0.42), (-0.90, -0.42), (-1.02, -0.34),
    ]
    b.prism_xz(prow_xz, 0.21, 0.42, C_RED, bevel=0.026)
    b.box(-0.86, 0.48, 0.0, 0.20, 0.13, 0.46, C_RED, bevel=0.020)

    # ---- 4. BLUE CYLINDRICAL WOODEN BOILER WITH 3 CREAM BANDS ----
    b.box(-0.28, 0.50, 0.0, 1.06, 0.13, 0.54, C_BLUE_DK, bevel=0.016)
    by = 0.80
    br = 0.335
    b.cyl(-0.32, by, 0.0, br, br, 1.16, 24, C_BLUE, bevel_bot=0.028, bevel_top=0.028, rz=math.pi / 2)
    b.cyl(-0.92, by, 0.0, br * 0.62, br * 0.58, 0.075, 18, C_BLUE, rz=math.pi / 2, cap_bot=False)

    # 3 crisp raised cream wooden boiler bands (24-sided rings!)
    for bx in (-0.64, -0.32, -0.02):
        b.cyl(bx, by, 0.0, br + 0.020, br + 0.020, 0.068, 24, C_CREAM, rz=math.pi / 2)

    # ---- 5. RED TURNED WOODEN SMOKESTACK FUNNEL (-X TOP OF BOILER) ----
    funnel_prof = [
        (0.115, 1.05),
        (0.112, 1.26),
        (0.185, 1.44),
        (0.195, 1.50),
        (0.165, 1.56),
        (0.105, 1.56),
    ]
    b.lathe(funnel_prof, -0.66, 0.0, 0.0, 16, C_RED, cap_bot=False, cap_top=True)
    b.cyl(-0.66, 1.545, 0.0, 0.092, 0.092, 0.036, 10, C_RED_DK, cap_bot=False)

    # ---- 6. YELLOW WOODEN CAB WITH REAL OPEN WINDOWS (+X!) ----
    b.box(0.28, 0.85, 0.0, 0.13, 0.82, 0.78, C_YELLOW, bevel=0.020)
    b.box(0.61, 0.58, 0.34, 0.76, 0.28, 0.10, C_YELLOW)
    b.box(0.61, 0.58, -0.34, 0.76, 0.28, 0.10, C_YELLOW)
    b.box(0.95, 0.58, 0.0, 0.10, 0.28, 0.76, C_YELLOW)
    b.box(0.94, 0.97, 0.33, 0.12, 0.56, 0.12, C_YELLOW)
    b.box(0.94, 0.97, -0.33, 0.12, 0.56, 0.12, C_YELLOW)
    b.box(0.61, 1.20, 0.34, 0.76, 0.12, 0.10, C_YELLOW)
    b.box(0.61, 1.20, -0.34, 0.76, 0.12, 0.10, C_YELLOW)
    b.box(0.95, 1.20, 0.0, 0.10, 0.12, 0.76, C_YELLOW)
    b.box(0.62, 0.46, 0.0, 0.64, 0.05, 0.64, C_WOOD_END)
    b.box(0.62, 1.29, 0.0, 0.94, 0.10, 0.92, C_YELLOW, bevel=0.024)

    # ---- 7. SPARE WOODEN WHEEL RACK ON CAB ROOF ----
    r_sm = 0.155
    y_sm = 1.34 + r_sm - 0.005
    b.box(0.62, y_sm, 0.0, 0.56, 0.11, 0.42, C_WOOD, bevel=0.016)
    for sx in (0.42, 0.82):
        add_wooden_wheel(b, sx, y_sm, 0.25, r=r_sm, thick=0.085, peg_dir=+1.0, n=14)
        add_wooden_wheel(b, sx, y_sm, -0.25, r=r_sm, thick=0.085, peg_dir=-1.0, n=14)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_rail.glb")
    builder.write_glb(out, limit=3200, shift_floor=True)
