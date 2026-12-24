"""Generator for big_oven (Giant Bulging Turquoise Oven with Cupcake).

Reference: art-source/departments/oven.jpg
Target bounds: <= 1.74 x 2.40 x 1.77 m, <= 3,600 triangles.
Orientation: Y up, floor at Y = 0, oven door & giant cupcake facing +Z.
Stands with back to a wall at the open bakery -> clean simple back, rich front & top.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder


# Palette from oven.jpg
C_TURQ = "#72ced2"
C_TURQ_LT = "#88dce0"
C_TURQ_DK = "#56b2b8"
C_CAVITY = "#464d56"
C_COIL = "#505860"
C_COIL_PAN = "#323840"
C_GOLD = "#cca44c"
C_KNOB_PINK = "#e46e7e"
C_KNOB_CREAM = "#efe2c4"
C_WRAPPER = "#a682c4"
C_WRAPPER_DK = "#8e6aae"
C_CAKE = "#d8984c"
C_FROST = "#f4beca"
C_FROST_SH = "#e4a4b4"
C_CHERRY = "#c61a28"
C_STEM = "#7e1820"
C_SPRINKLES = ["#f2d04e", "#6eb8e2", "#e86488", "#74c486"]


def add_burner(b: SceneBuilder, cx: float, cy: float, cz: float, r: float):
    """Retro electric spiral coil burner with dark recessed drip pan and 3 concentric coil rings."""
    b.cyl(cx, cy + 0.015, cz, r * 1.06, r * 1.06, 0.025, 12, C_COIL_PAN)
    for frac in (0.34, 0.62, 0.88):
        b.torus(cx, cy + 0.036, cz, R=r * frac, r=0.018, n_major=11, n_minor=4, color=C_COIL)


def add_knob(b: SceneBuilder, cx: float, cy: float, cz: float, r: float, col: str):
    """Retro oven dial with raised beveled thumb-bar."""
    b.cyl(cx, cy, cz, r, r * 0.92, 0.075, 14, col, bevel_top=0.012, rx=math.pi / 2)
    b.box(cx, cy, cz + 0.055, r * 0.36, r * 1.48, 0.055, col, bevel=0.010)


def build() -> SceneBuilder:
    b = SceneBuilder()

    W = 1.66   # X in [-0.83, +0.83]
    D = 1.54   # Z in [-0.77, +0.77] -> total depth incl. door handle <= 1.74 m!

    # ---- 1. RETRO TURQUOISE OVEN BODY & TRUE HOLLOW OVEN CAVITY ----
    b.box(0.0, 0.05, -0.02, W - 0.14, 0.10, D - 0.14, C_TURQ_DK, bottom_open=True)
    b.box(0.0, 0.30, 0.0, W, 0.40, D, C_TURQ, bevel=0.030, bottom_open=True)
    b.box(0.0, 0.28, D * 0.5 + 0.025, W - 0.22, 0.29, 0.055, C_TURQ_LT, bevel=0.018)

    b.box(0.0, 1.15, -D * 0.5 + 0.12, W, 1.32, 0.24, C_TURQ, bevel=0.025)
    b.box(-W * 0.5 + 0.12, 1.15, 0.0, 0.24, 1.32, D, C_TURQ, bevel=0.025)
    b.box(W * 0.5 - 0.12, 1.15, 0.0, 0.24, 1.32, D, C_TURQ, bevel=0.025)
    b.box(0.0, 0.52, 0.06, W - 0.44, 0.05, D - 0.32, C_CAVITY)
    b.box(0.0, 1.08, -D * 0.5 + 0.26, W - 0.44, 1.14, 0.05, C_CAVITY)
    b.box(-W * 0.5 + 0.25, 1.08, 0.06, 0.04, 1.14, D - 0.32, C_CAVITY)
    b.box(W * 0.5 - 0.25, 1.08, 0.06, 0.04, 1.14, D - 0.32, C_CAVITY)

    # ---- 2. BULGING OVEN DOOR WITH TRUE WINDOW CUTOUT & GOLD HANDLE ----
    dz_door = D * 0.5 + 0.03
    b.box(0.0, 0.59, dz_door, W - 0.14, 0.18, 0.080, C_TURQ, bevel=0.020)
    b.box(0.0, 1.44, dz_door, W - 0.14, 0.22, 0.080, C_TURQ, bevel=0.020)
    b.box(-0.64, 1.01, dz_door, 0.24, 0.72, 0.080, C_TURQ, bevel=0.018)
    b.box(0.64, 1.01, dz_door, 0.24, 0.72, 0.080, C_TURQ, bevel=0.018)

    # Brushed gold tubular oven door handle
    hy = 1.44
    hz = dz_door + 0.105
    b.cyl(-0.34, hy, dz_door + 0.055, 0.034, 0.034, 0.10, 8, C_GOLD, rx=math.pi / 2)
    b.cyl(0.34, hy, dz_door + 0.055, 0.034, 0.034, 0.10, 8, C_GOLD, rx=math.pi / 2)
    b.cyl(0.0, hy, hz, 0.040, 0.040, 0.76, 12, C_GOLD, bevel_bot=0.012, bevel_top=0.012, rz=math.pi / 2)

    # ---- 3. GIANT CUPCAKE BURSTING OUT OF THE OVEN! ----
    cx_cup, cz_cup = 0.0, 0.22
    # Fluted lavender cupcake paper wrapper (sits in lower half of oven window so pink frosting fills upper window!)
    n_flute = 20
    rings_w = []
    for y_w, rad in [(0.55, 0.42), (0.90, 0.54)]:
        ring = []
        for i in range(n_flute * 2):
            a = 2.0 * math.pi * i / (n_flute * 2)
            rr = rad * (1.045 if (i % 2 == 0) else 0.955)
            ring.append((cx_cup + rr * math.cos(a), y_w, cz_cup - rr * math.sin(a)))
        rings_w.append(ring)
    b.loft(rings_w, C_WRAPPER, cap_start=False, cap_end=True, closed_u=True)

    # Warm golden-tan cake sponge rim right across mid-window!
    b.lathe(
        [(0.52, 0.87), (0.55, 0.95), (0.49, 1.02)],
        cx_cup, 0.0, cz_cup, 18, C_CAKE, cap_bot=False, cap_top=True,
    )

    # Big lush swirled pastel-pink frosting dome filling the upper half of the window & rising to the cherry!
    frost_prof = [
        (0.51, 0.98),
        (0.57, 1.08),
        (0.47, 1.17),
        (0.49, 1.26),
        (0.37, 1.35),
        (0.38, 1.44),
        (0.24, 1.54),
        (0.10, 1.60),
    ]
    b.lathe(frost_prof, cx_cup, 0.0, cz_cup, 18, C_FROST, cap_bot=False, cap_top=True)
    b.torus(cx_cup, 1.13, cz_cup, R=0.51, r=0.044, n_major=16, n_minor=4, color=C_FROST_SH)
    b.torus(cx_cup, 1.29, cz_cup, R=0.41, r=0.038, n_major=14, n_minor=4, color=C_FROST_SH)
    # Colorful candy sprinkles clearly visible on the pink frosting inside the oven window!
    sprinkle_spots = [
        (-0.32, 1.10, 0.65, 0), (-0.12, 1.14, 0.74, 1), (0.14, 1.09, 0.73, 2),
        (0.34, 1.08, 0.62, 3), (-0.22, 1.26, 0.61, 2), (0.06, 1.28, 0.65, 0),
        (0.26, 1.23, 0.57, 1),
    ]
    for sx, sy, sz, ci in sprinkle_spots:
        b.box(sx, sy, sz, 0.048, 0.040, 0.040, C_SPRINKLES[ci], rz=ci * 0.5)

    # Glossy bright RED CHERRY + curved stem bursting proudly OUT between the crumpled folds!
    b.sphere(0.0, 1.66, dz_door + 0.035, 0.14, 0.13, 0.14, 12, 8, C_CHERRY)
    stem_pts = [
        (0.0, 1.77, dz_door + 0.035),
        (0.02, 1.89, dz_door + 0.055),
        (0.10, 1.98, dz_door + 0.085),
    ]
    b.tube(stem_pts, 0.019, 5, C_STEM, up_hint=(0, 0, 1))

    # ---- 4. CRUMPLED METAL ACCORDION FOLDS (4 CLEAN CRISP FOLDS!) ----
    n_folds = 4
    y_bot_l, y_top_l = 1.56, 1.94
    y_bot_r, y_top_r = 1.56, 1.68
    for k in range(n_folds):
        u0 = k / n_folds
        u1 = (k + 0.5) / n_folds
        u2 = (k + 1.0) / n_folds
        yl0 = y_bot_l + (y_top_l - y_bot_l) * u0
        yl1 = y_bot_l + (y_top_l - y_bot_l) * u1
        yl2 = y_bot_l + (y_top_l - y_bot_l) * u2
        yr0 = y_bot_r + (y_top_r - y_bot_r) * u0
        yr1 = y_bot_r + (y_top_r - y_bot_r) * u1
        yr2 = y_bot_r + (y_top_r - y_bot_r) * u2
        xl = -W * 0.5 + 0.01
        xr = W * 0.5 - 0.01
        z_in = dz_door - 0.09
        z_out = dz_door + 0.030
        b.quad((xl, yl0, z_in), (xr, yr0, z_in), (xr, yr1, z_out), (xl, yl1, z_out), C_TURQ_LT)
        b.quad((xl, yl1, z_out), (xr, yr1, z_out), (xr, yr2, z_in), (xl, yl2, z_in), C_TURQ_DK)
        b.tri((xl, yl0, z_in), (xl, yl1, z_out), (xl, yl2, z_in), C_TURQ)
        b.tri((xr, yr0, z_in), (xr, yr2, z_in), (xr, yr1, z_out), C_TURQ)

    # ---- 5. TILTED STOVETOP WITH 4 SPIRAL COIL BURNERS ----
    # Stovetop tilts cleanly upward toward -X matching the crumpled metal folds!
    b.push(0.0, 1.84, 0.02, rz=-0.125)
    b.box(0.0, 0.0, 0.0, W + 0.04, 0.12, D + 0.04, C_TURQ, bevel=0.032)
    # 4 spiral electric burners (2 front, 2 back)
    add_burner(b, -0.40, 0.055, 0.34, r=0.25)
    add_burner(b, 0.40, 0.055, 0.34, r=0.27)
    add_burner(b, -0.40, 0.055, -0.28, r=0.22)
    add_burner(b, 0.40, 0.055, -0.28, r=0.22)
    b.pop()

    # ---- 6. RETRO BACKSPLASH CONTROL PANEL WITH 3 KNOBS (TOP AT Y = 2.40 m!) ----
    # Rises cleanly at the back (-Z) with rounded upper shoulders
    panel_xy = [
        (-W * 0.5, 1.82), (W * 0.5, 1.82),
        (W * 0.47, 2.33), (W * 0.39, 2.40),
        (-W * 0.39, 2.40), (-W * 0.47, 2.33),
    ]
    b.prism(panel_xy, -D * 0.5, -D * 0.5 + 0.24, C_TURQ, plane="xy", bevel=0.035)

    # 3 crisp retro knobs on the front face of the backsplash (pink center dial + 2 cream right knobs!)
    kz = -D * 0.5 + 0.245
    add_knob(b, -0.02, 2.13, kz, r=0.145, col=C_KNOB_PINK)
    add_knob(b, 0.34, 2.11, kz, r=0.100, col=C_KNOB_CREAM)
    add_knob(b, 0.59, 2.11, kz, r=0.100, col=C_KNOB_CREAM)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_oven.glb")
    builder.write_glb(out, limit=3600, shift_floor=True)
