"""Generator for big_gloop (Giant Star Press with Screaming 3-Eyed Green Star).

Reference: art-source/departments/gloop.jpg
Target bounds: <= 1.61 x 2.03..2.20 x 2.30 m, <= 4,000 triangles.
Orientation: Y up, floor at Y = 0, screaming green star extruding toward +Z,
side crank on +X, top handwheel above, blue bolted base below.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder


# Palette from gloop.jpg
C_BLUE = "#3078be"
C_BLUE_BOLT = "#245c96"
C_ORANGE = "#ec7c24"
C_ORANGE_DK = "#cc6216"
C_RED = "#d83834"
C_YELLOW = "#ecc032"
C_GREEN_MECH = "#76b23a"
C_STAR = "#7ec040"
C_STAR_LIP = "#6ca834"
C_MOUTH_DK = "#263e18"
C_TONGUE = "#528228"
C_WHITE = "#f4f4ee"
C_IRIS = "#54802a"
C_PUPIL = "#181c18"
C_SILVER = "#aeb6c0"


def rounded_star_2d(r_outer: float, r_inner: float, n_pts: int = 5, samples_per_lobe: int = 6) -> list[tuple[float, float]]:
    """Smooth plump 5-point star contour in XY (top point straight up at +Y!)."""
    pts = []
    total = n_pts * samples_per_lobe
    for i in range(total):
        t = 2.0 * math.pi * i / total
        # Cosine lobe modulation starting at +pi/2 (straight up)
        ang = math.pi / 2.0 + t
        w = 0.5 + 0.5 * math.cos(n_pts * t)
        # Soft plump lobes
        r = r_inner + (r_outer - r_inner) * (w ** 1.15)
        pts.append((r * math.cos(ang), r * math.sin(ang)))
    return pts


def add_eye(b: SceneBuilder, cx: float, cy: float, cz: float, r: float):
    """Expressive bulging white eye with green iris, crisp black pupil, white glint, and furrowed green lid/brow!"""
    # Bulging white eyeball
    b.sphere(cx, cy, cz, r, r * 1.06, r * 0.82, 10, 6, C_WHITE)
    # Green iris disc + dark pupil + tiny white glint dot!
    b.cyl(cx, cy - r * 0.04, cz + r * 0.74, r * 0.42, r * 0.42, r * 0.16, 8, C_IRIS, rx=math.pi / 2)
    b.cyl(cx, cy - r * 0.04, cz + r * 0.80, r * 0.24, r * 0.24, r * 0.12, 8, C_PUPIL, rx=math.pi / 2)
    b.cyl(cx - r * 0.14, cy + r * 0.16, cz + r * 0.84, r * 0.11, r * 0.11, r * 0.06, 6, C_WHITE, rx=math.pi / 2, glow=True)


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. HEAVY BOLTED BLUE BASE PLATE (W <= 1.56, Z in -0.92..+0.80) ----
    # Main stepped rectangular base slab
    b.box(0.0, 0.065, -0.06, 1.48, 0.13, 1.66, C_BLUE, bevel=0.025, bottom_open=True)
    # Raised inner mounting pedestal
    b.box(0.0, 0.175, -0.06, 1.16, 0.14, 1.38, C_BLUE, bevel=0.024, bottom_open=True)
    # Four corner bolted foot lugs + gusset ribs
    for sx in (-1.0, 1.0):
        for sz in (-1.0, 1.0):
            bx = sx * 0.62
            bz = -0.06 + sz * 0.66
            b.box(bx, 0.13, bz, 0.26, 0.16, 0.30, C_BLUE, bevel=0.018, bottom_open=True)
            b.cyl(bx, 0.23, bz, 0.048, 0.048, 0.055, 6, C_BLUE_BOLT)
        # Side diagonal gusset ribs
        for rz in (-0.34, 0.22):
            b.box(sx * 0.64, 0.16, rz, 0.18, 0.12, 0.07, C_BLUE_BOLT)

    # ---- 2. ORANGE HORIZONTAL PRESS CYLINDER & TWIN A-FRAME STANCHIONS ----
    cy_press = 0.86
    # Heavy horizontal press barrel (20 sides, z = -0.82 .. +0.26)
    b.cyl(0.0, cy_press, -0.28, 0.47, 0.47, 1.08, 20, C_ORANGE, bevel_bot=0.035, bevel_top=0.035, rx=math.pi / 2)
    # Domed rear cap on -Z (clean designed back!)
    b.lathe(
        [(0.43, 0.0), (0.36, 0.10), (0.20, 0.17), (0.04, 0.19)],
        0.0, cy_press, -0.82, 16, C_ORANGE_DK, rx=-math.pi / 2, cap_top=True,
    )
    # Top pressure turret cylinder rising into the green yoke
    b.cyl(0.0, 1.34, -0.22, 0.22, 0.20, 0.22, 14, C_ORANGE, bevel_top=0.02)
    b.cyl(0.0, 1.48, -0.22, 0.075, 0.075, 0.38, 10, C_SILVER)

    # Twin orange A-frame side stanchions (x = +-0.50, z = -0.22)
    for sx in (-1.0, 1.0):
        # Tapered upright leg with chamfered arch top
        leg_zy = [
            (-0.62, 0.24), (0.24, 0.24),
            (0.04, 1.54), (-0.18, 1.62), (-0.42, 1.54),
        ]
        b.prism_zy(leg_zy, sx * 0.50 - 0.09, sx * 0.50 + 0.09, C_ORANGE, bevel=0.025)
        # Yellow bolted mounting brackets at base of stanchions
        for sz in (-0.54, 0.16):
            b.box(sx * 0.56, 0.32, sz, 0.10, 0.14, 0.14, C_YELLOW, bevel=0.012)
        # Industrial side gear wheel + yellow clamp strap on outer stanchion face!
        b.cyl(sx * 0.60, cy_press, -0.22, 0.21, 0.21, 0.09, 14, C_ORANGE_DK, rz=math.pi / 2)
        b.cyl(sx * 0.65, cy_press, -0.22, 0.10, 0.10, 0.08, 10, C_ORANGE, rz=math.pi / 2)
        b.box(sx * 0.56, cy_press, 0.06, 0.13, 0.14, 0.26, C_YELLOW, bevel=0.015)

    # ---- 3. GREEN TOP YOKE, ORANGE HANDWHEEL & GREEN CRANK ARM ----
    # Green horizontal yoke bar bridging the two stanchions at y = 1.50
    b.box(0.0, 1.50, -0.22, 1.06, 0.15, 0.18, C_GREEN_MECH, bevel=0.024)
    b.cyl(0.0, 1.50, -0.22, 0.14, 0.14, 0.24, 12, C_GREEN_MECH)

    # Orange top handwheel at y = 1.78 (16-sided torus + 3 spokes + hub!)
    wy_wheel = 1.78
    b.torus(0.0, wy_wheel, -0.22, R=0.31, r=0.046, n_major=18, n_minor=7, color=C_ORANGE)
    b.cyl(0.0, wy_wheel - 0.03, -0.22, 0.095, 0.095, 0.14, 10, C_ORANGE)
    for k in range(3):
        a = 2.0 * math.pi * k / 3.0
        b.cyl(0.15 * math.cos(a), wy_wheel, -0.22 + 0.15 * math.sin(a), 0.032, 0.032, 0.28, 6, C_ORANGE, ry=-a, rz=math.pi / 2)
    # Green vertical spinner knob on top-left of handwheel (reaches peak y ~ 2.04 m!)
    b.cyl(-0.28, wy_wheel + 0.14, -0.22, 0.040, 0.052, 0.22, 10, C_GREEN_MECH, bevel_top=0.014)

    # Green right-side crank arm (+X side, tucked cleanly inside total width <= 1.60 m!)
    b.cyl(0.60, 1.50, -0.22, 0.092, 0.092, 0.13, 10, C_GREEN_MECH, rz=math.pi / 2)
    b.cyl(0.65, 1.50, -0.22, 0.044, 0.044, 0.07, 6, C_SILVER, rz=math.pi / 2)
    crank_path = [
        (0.62, 1.50, -0.22),
        (0.64, 1.32, -0.22),
        (0.69, 1.14, -0.22),
        (0.69, 1.04, -0.22),
    ]
    b.tube(crank_path, 0.044, 6, C_GREEN_MECH, up_hint=(0, 0, 1))
    b.cyl(0.74, 1.04, -0.22, 0.042, 0.050, 0.15, 10, C_GREEN_MECH, bevel_bot=0.012, bevel_top=0.012, rz=-math.pi / 2)

    # ---- 4. RED & YELLOW STAR DIE RINGS (FACING +Z!) ----
    star_red = [(x, y + cy_press) for x, y in rounded_star_2d(r_outer=0.73, r_inner=0.49, samples_per_lobe=6)]
    star_yel = [(x, y + cy_press) for x, y in rounded_star_2d(r_outer=0.61, r_inner=0.40, samples_per_lobe=6)]
    b.prism(star_red, 0.18, 0.36, C_RED, plane="xy", bevel=0.036)
    b.prism(star_yel, 0.30, 0.44, C_YELLOW, plane="xy", bevel=0.024)
    for i in range(5):
        a = math.pi / 2.0 + 2.0 * math.pi * i / 5.0
        b.cyl(0.55 * math.cos(a), cy_press + 0.55 * math.sin(a), 0.445, 0.028, 0.028, 0.024, 6, C_ORANGE_DK, rx=math.pi / 2)

    # ---- 5. SCREAMING 3-EYED GREEN GLOOP STAR EXTRUDING TOWARD +Z! ----
    # Flat-faced plump star extrusion terminating cleanly at z = 1.15 so eyes & mouth sit BOLDLY proud!
    s_base = rounded_star_2d(r_outer=0.51, r_inner=0.35, samples_per_lobe=6)
    rings = []
    z_steps = [
        (0.36, 1.00),
        (0.72, 1.02),
        (1.04, 1.04),
        (1.13, 0.96),
        (1.155, 0.86),
    ]
    for zpos, sc in z_steps:
        rings.append([(x * sc, cy_press + y * sc, zpos) for x, y in s_base])
    b.loft(rings, C_STAR, cap_start=False, cap_end=True, closed_u=True)

    # ---- FACE THAT READS AT 4 M+: THREE BIG BULGING EYES + FURROWED BROWS + HUGE SCREAMING MOUTH ----
    # Three large white eyeballs protruding cleanly in front of z = 1.155!
    add_eye(b, 0.0, cy_press + 0.145, 1.175, r=0.092)
    add_eye(b, -0.165, cy_press + 0.085, 1.165, r=0.082)
    add_eye(b, 0.165, cy_press + 0.085, 1.165, r=0.082)

    # Worried/terrified green brow ridges arching cleanly over all three eyes!
    b.tube(
        [
            (-0.26, cy_press + 0.14, 1.18),
            (-0.14, cy_press + 0.21, 1.21),
            (0.0, cy_press + 0.255, 1.225),
            (0.14, cy_press + 0.21, 1.21),
            (0.26, cy_press + 0.14, 1.18),
        ],
        0.028, 5, C_STAR_LIP, up_hint=(0, 0, 1),
    )

    # Huge wide-open screaming mouth sitting boldly in front of z = 1.155!
    mouth_lip = [
        (-0.22, cy_press - 0.26), (-0.11, cy_press - 0.20), (0.0, cy_press - 0.19),
        (0.11, cy_press - 0.20), (0.22, cy_press - 0.26),
        (0.24, cy_press - 0.09), (0.14, cy_press + 0.005), (0.0, cy_press + 0.025),
        (-0.14, cy_press + 0.005), (-0.24, cy_press - 0.09),
    ]
    b.tube([(x, y, 1.195) for x, y in mouth_lip], 0.042, 6, C_STAR_LIP, closed=True, up_hint=(0, 0, 1))
    # Deep dark olive-green open screaming mouth interior protruding proud of z=1.155 inside the lip ring!
    mouth_in = [(x * 0.88, cy_press - 0.12 + (y - (cy_press - 0.12)) * 0.84) for x, y in mouth_lip]
    b.prism(mouth_in, 1.14, 1.190, C_MOUTH_DK, plane="xy")
    # Sculpted green tongue visible at the bottom of the open mouth!
    b.sphere(0.0, cy_press - 0.185, 1.185, 0.115, 0.048, 0.045, 8, 4, C_TONGUE)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_gloop.glb")
    builder.write_glb(out, limit=4000, shift_floor=True)
