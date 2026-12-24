"""Generator for big_harp (Giant Open Twin-Heart Locket).

Reference: art-source/departments/harp.jpg
Target bounds: <= 2.30 x 2.05..2.70 x 1.24 m, <= 4,000 triangles.
Orientation: Y up, floor at Y = 0, twin heart locket facing +Z:
left half (-X) holds faceted red ruby gem; right half (+X) holds lavender castle with stairs.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder, heart_points_2d


# Palette from harp.jpg
C_VELVET = "#9c1b29"
C_SHELL = "#ecd2d8"
C_SHELL_BAND = "#c6b2d8"
C_ROSE = "#d84870"
C_ROSE_DK = "#8e1c3a"
C_GOLD = "#d4ac54"
C_GOLD_DK = "#ad8636"
C_RUBY = "#be1226"
C_RUBY_HI = "#df2438"
C_RUBY_DK = "#7c0a18"
C_BOW = "#e24e7a"
C_SKY = "#a698ca"
C_CASTLE = "#d6c8ec"
C_CASTLE_SH = "#b8a6da"
C_ROOF = "#846eb4"
C_WIN = "#4c386e"
C_BACK_GEM = "#df407c"


def add_heart_shell(b: SceneBuilder, side_sign: float, cavity_col: str, rim_col: str):
    """Build one sculpted heart locket half in local coordinates (center at x=0, y=0, front +Z).

    The outer rim is thick gold & blush casing, opening to a deeply recessed heart cavity on +Z,
    and decorated with a clean faceted pink heart medallion on the back (-Z)!
    """
    outer = heart_points_2d(22, sx=0.58, sy=0.66)
    mid_ring = heart_points_2d(22, sx=0.53, sy=0.60)
    inner_rim = heart_points_2d(22, sx=0.45, sy=0.51)

    # Outer thick blush-cream heart casing (-0.24 .. +0.16)
    b.prism(outer, -0.22, 0.14, C_SHELL, plane="xy", bevel_start=0.045, bevel_end=0.025)
    # Decorative lavender band running along the outer side edge of the casing
    b.prism(outer, -0.11, 0.05, C_SHELL_BAND, plane="xy", bevel=0.0, cap_start=False, cap_end=False)

    # Front gold outer rim tube tracing the heart perimeter cleanly!
    b.tube([(x, y, 0.145) for x, y in mid_ring], 0.030, 5, C_GOLD, closed=True, up_hint=(0, 0, 1))
    # Rear gold outer rim tube (designed back!)
    b.tube([(x, y, -0.205) for x, y in mid_ring], 0.026, 5, C_GOLD, closed=True, up_hint=(0, 0, -1))

    # Front inner beveled rose/pink rim collar around the cavity opening
    b.prism(mid_ring, 0.11, 0.165, rim_col, plane="xy", bevel_start=0.0, bevel_end=0.018)
    # Recessed cavity floor (sits deep inside at z = -0.04..0.02 — visible true recess!)
    # Wait: since prism(mid_ring) has a solid front cap at z=0.165, let's build the front rim as a
    # TRUE HOLLOW RING (outer mid_ring -> inner inner_rim) so the cavity is genuinely recessed!
    # Let's undo that solid front cap by building the cavity backing + hollow rim cleanly!
    # Wait — we already called prism(outer) which has a front cap at z=0.14!
    # Instead: put the solid back wall at z = -0.22..0.00, and build the hollow side wall from z = 0.00..0.16!
    return


def build_hollow_heart_half(b: SceneBuilder, cavity_col: str, rim_col: str, back_gem_col: str):
    """Build a TRUE hollowed heart locket half with deep recessed interior & designed back!"""
    outer = heart_points_2d(22, sx=0.58, sy=0.66)
    mid = heart_points_2d(22, sx=0.53, sy=0.60)
    inner = heart_points_2d(22, sx=0.43, sy=0.49)

    # 1. Solid back wall (-0.22 .. -0.02)
    b.prism(outer, -0.22, -0.02, C_SHELL, plane="xy", bevel_start=0.045, bevel_end=0.0)
    # Cavity back lining (-0.025 .. -0.005)
    b.prism(inner, -0.025, -0.005, cavity_col, plane="xy", bevel=0.0, cap_start=False, cap_end=True)

    # 2. Hollow raised side wall from z = -0.02 to z = +0.16 (connecting outer -> front bezel -> inner cavity wall!)
    # Build 4 rings in loft: outer@z=-0.02 -> outer@z=0.15 -> mid@z=0.175 -> inner@z=0.165 -> inner@z=-0.01
    r_out0 = [(x, y, -0.02) for x, y in outer]
    r_out1 = [(x, y, 0.145) for x, y in outer]
    r_lip0 = [(x, y, 0.172) for x, y in mid]
    r_lip1 = [(x, y, 0.165) for x, y in inner]
    r_in0 = [(x, y, -0.01) for x, y in inner]

    # Outer casing wall
    b.loft([r_out0, r_out1], C_SHELL, closed_u=True)
    # Front bevel rim in rose/blush
    b.loft([r_out1, r_lip0], C_GOLD, closed_u=True)
    b.loft([r_lip0, r_lip1], rim_col, closed_u=True)
    # Inner cavity wall sloping back into recess
    b.loft([r_lip1, r_in0], cavity_col, closed_u=True)

    # Decorative lavender stripe on the outer side wall
    r_st0 = [(x * 1.006, y * 1.006, -0.08) for x, y in outer]
    r_st1 = [(x * 1.006, y * 1.006, 0.06) for x, y in outer]
    b.loft([r_st0, r_st1], C_SHELL_BAND, closed_u=True)

    # Gold outer accent bead rim on front & back
    b.tube([(x, y, 0.168) for x, y in mid], 0.024, 4, C_GOLD, closed=True, up_hint=(0, 0, 1))
    b.tube([(x, y, -0.205) for x, y in mid], 0.022, 4, C_GOLD, closed=True, up_hint=(0, 0, -1))

    # Designed back (-Z): faceted pink heart jewel medallion!
    back_heart = heart_points_2d(16, sx=0.39, sy=0.45)
    b.prism(back_heart, -0.265, -0.21, back_gem_col, plane="xy", bevel_start=0.036, bevel_end=0.0)


def add_left_ruby(b: SceneBuilder):
    """Faceted red ruby gem in a heavy studded gold bezel on the left heart half."""
    # Gold bezel collar sitting proud in the deep crimson cavity
    b.cyl(0.0, -0.02, 0.04, 0.31, 0.30, 0.14, 16, C_GOLD_DK, rx=math.pi / 2, bevel_top=0.02)
    b.torus(0.0, -0.02, 0.105, 0.275, 0.036, 16, 5, C_GOLD, rx=math.pi / 2)
    # 8 gold bezel clasp lugs around the ring
    for i in range(8):
        a = 2.0 * math.pi * i / 8.0
        b.box(0.28 * math.cos(a), -0.02 + 0.28 * math.sin(a), 0.115, 0.055, 0.065, 0.045, C_GOLD, rz=a)

    # Brilliant-cut multi-tier faceted ruby gem!
    # Lower pavilion/crown base
    b.gem(0.0, -0.02, 0.075, r=0.245, h_crown=0.095, h_pav=0.06, n=12, color=C_RUBY, table_ratio=0.56, rx=math.pi / 2)
    # Bright faceted center table highlight (slightly stepped forward for crisp jewel sparkle!)
    b.gem(0.0, -0.02, 0.145, r=0.135, h_crown=0.035, h_pav=0.01, n=8, color=C_RUBY_HI, table_ratio=0.62, rx=math.pi / 2)


def add_right_castle(b: SceneBuilder):
    """Miniature lavender fairytale castle & sweeping staircase in true 3D relief inside the right heart."""
    # Rocky lavender cliff terrace inside the heart cavity
    cliff = [
        (-0.34, -0.18), (0.34, -0.18), (0.28, -0.34), (0.0, -0.52), (-0.28, -0.34),
    ]
    b.prism(cliff, -0.01, 0.065, C_CASTLE_SH, plane="xy", bevel_end=0.018)

    # Sweeping curved staircase descending from castle gate down to the heart point!
    n_steps = 8
    for i in range(n_steps):
        u = i / (n_steps - 1)
        sx = -0.05 + 0.09 * math.sin(u * math.pi)
        sy = -0.16 - u * 0.30
        sz = 0.075 + u * 0.055
        sw = 0.14 + u * 0.04
        b.box(sx, sy, sz, sw, 0.042, 0.045, C_CASTLE)

    # Main castle lower curtain wall & arched gatehouse
    b.box(0.0, -0.06, 0.055, 0.48, 0.20, 0.09, C_CASTLE)
    # Arched dark gate door + gold arch trim
    b.box(0.0, -0.10, 0.102, 0.09, 0.11, 0.016, C_WIN)
    b.cyl(0.0, -0.045, 0.102, 0.045, 0.045, 0.016, 8, C_WIN, rx=math.pi / 2)
    b.torus(0.0, -0.045, 0.108, 0.052, 0.012, 8, 4, C_GOLD, arc=math.pi, rx=math.pi / 2)

    # Central tall keep with pitched purple roof
    b.box(0.0, 0.12, 0.05, 0.22, 0.22, 0.09, C_CASTLE)
    b.prism([(-0.13, 0.22), (0.13, 0.22), (0.0, 0.36)], -0.005, 0.105, C_ROOF, plane="xy")
    # Small gold gable windows
    b.box(-0.04, 0.11, 0.098, 0.032, 0.07, 0.014, C_WIN)
    b.box(0.04, 0.11, 0.098, 0.032, 0.07, 0.014, C_WIN)

    # 4 pointed fairytale turrets flanking the castle (in crisp 8-sided relief!)
    turrets = [
        (-0.24, -0.04, 0.065, 0.052, 0.22, 0.14, C_ROOF),
        (-0.13, 0.12, 0.060, 0.048, 0.26, 0.15, C_ROOF),
        (0.16, 0.10, 0.072, 0.058, 0.30, 0.17, C_ROOF),
        (0.28, -0.03, 0.065, 0.052, 0.21, 0.14, C_GOLD),
    ]
    for tx, ty, tz, tr, th, rh, rcol in turrets:
        b.cyl(tx, ty + th * 0.5 - 0.08, tz, tr, tr * 1.05, th, 8, C_CASTLE, cap_bot=False)
        b.cone(tx, ty + th - 0.08 + rh * 0.5, tz, tr * 1.25, rh, 8, rcol)
        # Tiny dark arched window
        b.box(tx, ty + th * 0.4 - 0.06, tz + tr + 0.004, 0.024, 0.048, 0.012, C_WIN)


def add_top_bow(b: SceneBuilder, cy: float, cz: float):
    """Big glossy pink bow with gold trim crowning the twin heart locket."""
    b.push(0.0, cy, cz)
    # Center knot
    b.box(0.0, 0.0, 0.0, 0.18, 0.19, 0.15, C_BOW, bevel=0.038)
    for sgn in (-1.0, 1.0):
        # Main large upper bow loop
        loop = [
            (sgn * 0.06, 0.05),
            (sgn * 0.42, 0.24),
            (sgn * 0.48, 0.04),
            (sgn * 0.44, -0.14),
            (sgn * 0.06, -0.05),
        ]
        b.prism(loop, -0.085, 0.085, C_BOW, plane="xy", bevel=0.035)
        # Gold ribbon edge accent along top & bottom of bow loop
        b.tube([(sgn * 0.07, 0.07, 0.07), (sgn * 0.42, 0.24, 0.06), (sgn * 0.47, 0.03, 0.06), (sgn * 0.42, -0.14, 0.06)], 0.018, 4, C_GOLD, up_hint=(0, 0, 1))
        # Outer smaller bow flare behind main loop
        back_loop = [
            (sgn * 0.34, 0.06),
            (sgn * 0.66, 0.08),
            (sgn * 0.62, -0.12),
            (sgn * 0.32, -0.10),
        ]
        b.prism(back_loop, -0.12, -0.02, C_BOW, plane="xy", bevel=0.022)
        # Trailing hanging ribbon tails
        tail = [
            (sgn * 0.12, -0.06),
            (sgn * 0.34, -0.24),
            (sgn * 0.22, -0.34),
            (sgn * 0.06, -0.16),
        ]
        b.prism(tail, 0.01, 0.085, C_BOW, plane="xy", bevel=0.015)
    b.pop()


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. RED VELVET DISPLAY BASE STAND ----
    # Broad curved-waist plush display plinth holding both heart tips cleanly on Y=0
    base_pts = [
        (-0.88, -0.26), (0.88, -0.26), (0.94, 0.02), (0.84, 0.30),
        (0.32, 0.22), (-0.32, 0.22), (-0.84, 0.30), (-0.94, 0.02),
    ]
    b.prism_xz(base_pts, 0.0, 0.14, C_VELVET, bevel_start=0.0, bevel_end=0.032, cap_start=False)
    # Two small cradles holding the heart points cleanly
    b.box(-0.56, 0.16, 0.06, 0.26, 0.08, 0.24, C_VELVET, bevel=0.02)
    b.box(0.56, 0.16, 0.06, 0.26, 0.08, 0.24, C_VELVET, bevel=0.02)

    # ---- 2. CENTRAL GOLD HINGE ----
    b.cyl(0.0, 0.86, -0.06, 0.048, 0.048, 0.56, 10, C_GOLD, bevel_bot=0.01, bevel_top=0.01)
    for hy in (0.68, 0.86, 1.04):
        b.cyl(0.0, hy, -0.06, 0.056, 0.056, 0.045, 10, C_GOLD_DK)

    # ---- 3. LEFT HEART HALF (-X): FACETED RED RUBY GEM ----
    b.push(-0.54, 0.88, 0.11, ry=0.35)
    build_hollow_heart_half(b, cavity_col=C_ROSE_DK, rim_col=C_ROSE, back_gem_col=C_BACK_GEM)
    add_left_ruby(b)
    b.pop()

    # ---- 4. RIGHT HEART HALF (+X): LAVENDER CASTLE WITH STAIRS ----
    b.push(0.54, 0.88, 0.11, ry=-0.35)
    build_hollow_heart_half(b, cavity_col=C_SKY, rim_col=C_SHELL, back_gem_col=C_BACK_GEM)
    add_right_castle(b)
    b.pop()

    # ---- 5. BIG PINK & GOLD BOW ON TOP ----
    add_top_bow(b, cy=1.68, cz=0.04)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "big_harp.glb")
    builder.write_glb(out, limit=4000, shift_floor=True)
