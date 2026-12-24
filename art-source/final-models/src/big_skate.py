"""Generator for big_skate (Giant Retro Roller Skate).

Reference: art-source/departments/skate.jpg
Target bounds: <= 2.30 x 1.87..2.00 x 0.92 m, <= 4,000 triangles.
Orientation: Y up, floor at Y = 0, side profile facing +Z: toe at -X, heel at +X.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder, star_points_2d


# Palette from skate.jpg
C_RED = "#d4303e"
C_RED_LACE = "#b82432"
C_WHITE = "#f2efe9"
C_CREAM = "#ece0c6"
C_GOLD = "#dcb032"
C_GOLD_DK = "#be9024"
C_WHEEL = "#c82c5c"
C_WHEEL_IN = "#9e1c46"
C_SILVER = "#cfd5dc"
C_SILVER_DK = "#8e96a0"


def add_wheel(b: SceneBuilder, cx: float, cy: float, cz: float, r: float = 0.245, w: float = 0.21, n: int = 16):
    """Chunky urethane roller-skate wheel along Z axis with beveled tread, recessed dish, and silver bearing hub."""
    hw = w * 0.5
    prof = [
        (r * 0.52, -hw + 0.018),
        (r * 0.90, -hw),
        (r, -hw + 0.032),
        (r, hw - 0.032),
        (r * 0.90, hw),
        (r * 0.52, hw - 0.018),
    ]
    b.lathe(prof, cx, cy, cz, n, C_WHEEL, cap_bot=False, cap_top=False, rx=math.pi / 2)
    # Recessed dark-magenta wheel dish closing the wheel center cleanly, plus shiny silver bearing hub!
    b.cyl(cx, cy, cz, r * 0.54, r * 0.54, w - 0.034, 12, C_WHEEL_IN, rx=math.pi / 2)
    b.cyl(cx, cy, cz, r * 0.30, r * 0.30, w - 0.012, 10, C_SILVER, rx=math.pi / 2)
    b.cyl(cx, cy, cz, r * 0.14, r * 0.14, w + 0.016, 6, C_SILVER_DK, rx=math.pi / 2)


def add_oval_ring(cx: float, cy: float, rx: float, rz: float, n: int = 16, tilt_z: float = 0.0) -> list[tuple[float, float, float]]:
    """Oval cross-section ring for lofting clean smooth boot geometry (CCW around local +Y)."""
    pts = []
    ct, st = math.cos(tilt_z), math.sin(tilt_z)
    for i in range(n):
        a = 2.0 * math.pi * i / n
        lx = rx * math.cos(a)
        lz = -rz * math.sin(a)
        x = cx + lx * ct
        y = cy + lx * st
        pts.append((x, y, lz))
    return pts


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. FOUR MAIN WHEELS (r=0.245, floor contact at y=0!) ----
    wy = 0.245
    wx_front = -0.52
    wx_rear = 0.48
    wz = 0.315
    for wx in (wx_front, wx_rear):
        for sgn in (-1.0, 1.0):
            add_wheel(b, wx, wy, sgn * wz, r=0.245, w=0.21, n=16)
        b.cyl(wx, wy, 0.0, 0.038, 0.038, wz * 2.0, 6, C_SILVER, rx=math.pi / 2)

    # ---- 2. GOLD CHASSIS PLATE, TRUCKS & HEEL BRAKE WHEEL ----
    # Front & rear gold truck hangers + kingpins
    for wx in (wx_front, wx_rear):
        b.box(wx, 0.38, 0.0, 0.14, 0.22, 0.32, C_GOLD_DK, bevel=0.02)
        b.cyl(wx, 0.48, 0.0, 0.075, 0.065, 0.16, 10, C_SILVER)
        b.cyl(wx, 0.42, 0.0, 0.085, 0.085, 0.08, 10, C_GOLD)

    # Main contoured gold sole plate under the boot (x = -1.04 .. +0.86, y = 0.56 .. 0.72)
    plate_xz = [
        (-1.02, 0.0), (-0.92, 0.24), (-0.52, 0.31), (0.0, 0.26),
        (0.56, 0.29), (0.84, 0.20), (0.88, 0.0),
        (0.84, -0.20), (0.56, -0.29), (0.0, -0.26),
        (-0.52, -0.31), (-0.92, -0.24),
    ]
    b.prism_xz(plate_xz, 0.56, 0.68, C_GOLD, bevel=0.022)
    # Raised gold heel wedge under the rear half of the boot
    heel_xz = [
        (0.18, 0.25), (0.76, 0.24), (0.86, 0.0),
        (0.76, -0.24), (0.18, -0.25),
    ]
    b.prism_xz(heel_xz, 0.66, 0.80, C_GOLD_DK, bevel=0.018)

    # Chunky cream rubber bell toe-stop at front-bottom (-X)!
    b.push(-0.96, 0.36, 0.0, rz=-0.38)
    b.cyl(0.0, 0.14, 0.0, 0.055, 0.055, 0.16, 10, C_GOLD_DK)
    b.cyl(0.0, -0.02, 0.0, 0.19, 0.135, 0.24, 16, C_CREAM, bevel_bot=0.028, bevel_top=0.020)
    b.pop()

    # Rear yellow heel bracket + small pink heel brake wheel (+X, matching skate.jpg!)
    for sgn in (-1.0, 1.0):
        brk = [(0.62, 0.66), (0.98, 0.84), (0.94, 0.96), (0.64, 0.80)]
        b.prism(brk, sgn * 0.17 - 0.03, sgn * 0.17 + 0.03, C_GOLD, plane="xy", bevel=0.01)
    b.box(0.82, 0.96, 0.0, 0.16, 0.28, 0.30, C_GOLD, bevel=0.02)
    add_wheel(b, 0.99, 0.92, 0.0, r=0.175, w=0.22, n=14)

    # ---- 3. BOOT UPPER: CLEAN PANELLED WHITE & RED LEATHER ----
    # Build the clean smooth boot silhouette in well-separated color bands so every panel border lies on an exact edge!
    # A. Lower red toe bumper & mudguard wrap (front -X)
    toe_rings = [
        add_oval_ring(-0.74, 0.68, 0.32, 0.29, n=16),
        add_oval_ring(-0.75, 0.77, 0.33, 0.30, n=16),
        add_oval_ring(-0.72, 0.84, 0.30, 0.27, n=16),
    ]
    b.loft(toe_rings, C_RED, cap_start=False, cap_end=True)

    # B. White leather vamp / forefoot body (x = -0.82 .. +0.74, y = 0.68 .. 1.08)
    foot_rings = [
        add_oval_ring(-0.12, 0.68, 0.86, 0.28, n=18),
        add_oval_ring(-0.08, 0.84, 0.84, 0.295, n=18),
        add_oval_ring(0.02, 0.99, 0.72, 0.275, n=18),
        add_oval_ring(0.18, 1.12, 0.54, 0.26, n=18),
    ]
    b.loft(foot_rings, C_WHITE, cap_start=False, cap_end=True)

    # C. Iconic diagonal RED midfoot saddle stripe wrapping cleanly over both sides of the white boot!
    saddle_poly = [
        (-0.26, 0.68), (0.02, 0.68), (-0.16, 1.12), (-0.40, 1.06),
    ]
    b.prism(saddle_poly, -0.308, 0.308, C_RED, plane="xy", bevel=0.025)

    # D. Crisp RED heel counter wrap (+X back of heel)
    heel_rings = [
        add_oval_ring(0.56, 0.78, 0.24, 0.285, n=14),
        add_oval_ring(0.58, 0.96, 0.23, 0.28, n=14),
        add_oval_ring(0.55, 1.14, 0.22, 0.265, n=14),
    ]
    b.loft(heel_rings, C_RED, cap_start=False, cap_end=True)

    # E. Upper ankle shaft: White lower ankle + bold RED upper quarter panel (where the yellow star sits!)
    ankle_white = [
        add_oval_ring(0.28, 1.06, 0.42, 0.265, n=16),
        add_oval_ring(0.32, 1.24, 0.39, 0.258, n=16),
        add_oval_ring(0.34, 1.38, 0.37, 0.252, n=16),
    ]
    b.loft(ankle_white, C_WHITE, cap_start=False, cap_end=True)

    ankle_red = [
        add_oval_ring(0.34, 1.35, 0.382, 0.260, n=16),
        add_oval_ring(0.35, 1.50, 0.375, 0.255, n=16),
        add_oval_ring(0.35, 1.58, 0.355, 0.245, n=16),
    ]
    b.loft(ankle_red, C_RED, cap_start=False, cap_end=True)

    # F. Plush 2-roll padded CREAM ankle cuff at the very top!
    cuff_prof = [
        (0.95, 1.56),
        (1.06, 1.62),
        (0.97, 1.68),
        (1.06, 1.74),
        (0.96, 1.80),
        (0.76, 1.80),
        (0.76, 1.62),
    ]
    b.lathe(cuff_prof, 0.35, 0.0, 0.0, 16, C_CREAM, cap_bot=False, cap_top=True, sx=0.36, sz=0.255)

    # G. Crisp WHITE tongue rising cleanly up the front of the ankle!
    tongue_zy = [
        (-0.76, 0.88), (-0.50, 1.02), (-0.18, 1.34), (-0.02, 1.76),
        (0.14, 1.85), (0.24, 1.78), (0.14, 1.38), (-0.12, 1.06), (-0.52, 0.84),
    ]
    # Note: tongue runs in XY profile, width along Z = 0.26 m!
    b.prism(tongue_zy, -0.135, 0.135, C_WHITE, plane="xy", bevel=0.022)

    # H. Red leather eyestay strips flanking the tongue on both left (+Z) & right (-Z) sides!
    eyestay_xy = [
        (-0.68, 0.90), (-0.42, 1.06), (-0.08, 1.46), (0.04, 1.75),
        (0.16, 1.72), (0.04, 1.38), (-0.28, 0.98), (-0.58, 0.84),
    ]
    b.prism(eyestay_xy, 0.11, 0.205, C_RED, plane="xy", bevel=0.016)
    b.prism(eyestay_xy, -0.205, -0.11, C_RED, plane="xy", bevel=0.016)

    # ---- 4. YELLOW STARS ON BOTH ANKLE SIDES ----
    st = star_points_2d(5, r_outer=0.175, r_inner=0.082, phase=math.pi / 2)
    b.prism([(x + 0.42, y + 1.36) for x, y in st], 0.245, 0.285, C_GOLD, plane="xy", bevel_end=0.012)
    b.prism([(x + 0.42, y + 1.36) for x, y in st], -0.285, -0.245, C_GOLD, plane="xy", bevel_start=0.012)

    # ---- 5. REAL 3D LACES, GOLD EYELETS & TIED BOW ----
    lace_anchors = [
        (-0.56, 0.94),
        (-0.42, 1.06),
        (-0.28, 1.19),
        (-0.15, 1.34),
        (-0.04, 1.50),
        (0.05, 1.66),
    ]
    for i, (lx, ly) in enumerate(lace_anchors):
        # Gold eyelets on both sides
        b.cyl(lx, ly, 0.208, 0.032, 0.032, 0.022, 8, C_GOLD, rx=math.pi / 2)
        b.cyl(lx, ly, -0.208, 0.032, 0.032, 0.022, 8, C_GOLD, rx=math.pi / 2)
        # Straight cross lace bar bridging across the white tongue
        b.tube([(lx - 0.02, ly + 0.01, -0.19), (lx - 0.05, ly + 0.035, 0.0), (lx - 0.02, ly + 0.01, 0.19)], 0.024, 5, C_RED_LACE, up_hint=(0, 1, 0))
        # Diagonal crisscross lace bar to next eyelet
        if i < len(lace_anchors) - 1:
            nx, ny = lace_anchors[i + 1]
            b.tube([(lx, ly, -0.18), (0.5 * (lx + nx) - 0.04, 0.5 * (ly + ny) + 0.02, 0.0), (nx, ny, 0.18)], 0.019, 4, C_RED, up_hint=(0, 1, 0))

    # Sculpted tied red shoelace bow at the top of the laces!
    bx, by = -0.02, 1.68
    b.box(bx, by, 0.0, 0.09, 0.08, 0.09, C_RED_LACE, bevel=0.02)
    for sgn in (-1.0, 1.0):
        # Bow loop curving gracefully out to the left/right
        loop_pts = [
            (bx, by, sgn * 0.03),
            (bx - 0.12, by + 0.09, sgn * 0.15),
            (bx - 0.22, by + 0.03, sgn * 0.22),
            (bx - 0.14, by - 0.07, sgn * 0.16),
            (bx, by - 0.02, sgn * 0.04),
        ]
        b.tube(loop_pts, 0.026, 5, C_RED, up_hint=(0, 1, 0))
        # Hanging lace tail
        tail_pts = [
            (bx - 0.01, by - 0.03, sgn * 0.04),
            (bx - 0.09, by - 0.15, sgn * 0.14),
            (bx - 0.12, by - 0.28, sgn * 0.17),
        ]
        b.tube(tail_pts, 0.020, 4, C_RED_LACE, up_hint=(0, 0, 1))

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_skate.glb")
    builder.write_glb(out, limit=4000, shift_floor=True)
