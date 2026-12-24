"""Generator for wander_stage (Wander Stage landmark).

Reference: art-source/landmarks/wander-stage.jpg
Target bounds: <= 3.60 x 3.00 x 2.20 m (natural aspect ~3.60 x 2.16 x 2.20 m), <= 5,000 triangles.
Orientation: Y up, floor at Y = 0, open stage & curved steps facing +Z.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _giants_kit import SceneBuilder, star_points_2d


# Palette from wander-stage.jpg
C_PLUM = "#6f3c62"
C_MINT = "#8ab5a4"
C_CREAM = "#e5d8bc"
C_CREAM_RIB = "#ece0c8"
C_GOLD = "#c7a048"
C_GOLD_STAR = "#e8c85a"
C_RED = "#c43a38"
C_CORAL = "#df7942"
C_RED_DARK = "#a82e2e"
C_NAVY = "#233456"
C_NAVY_BACK = "#1d2b48"


def wavy_arch_xy(t: float) -> tuple[float, float]:
    """Smooth iconic Wander Stage ribbon spine from left wing (t=0) to right wing (t=1)."""
    rx = 1.46
    ry = 1.56
    x = -rx * math.cos(math.pi * t)
    y = 0.29 + ry * (math.sin(math.pi * t) ** 0.82)

    env = math.sin(math.pi * t) ** 0.75
    wave = 0.135 * env * math.sin(9.0 * math.pi * t - 0.55)
    nx = -math.cos(math.pi * t)
    ny = math.sin(math.pi * t)
    x += nx * wave * 0.85
    y += ny * wave * 1.05
    x += 0.08 * math.sin(2.0 * math.pi * t) * env
    return (x, y)


def add_ribbon_band(
    b: SceneBuilder,
    pts_xy: list[tuple[float, float]],
    r_offset: float,
    z_center: float,
    w_radial: float,
    d_z: float,
    color: str,
):
    """Sweep a plump 6-sided beveled ribbon band along the 2D arch curve."""
    n_pts = len(pts_xy)
    out_pts = []
    norms = []
    for i in range(n_pts):
        p0 = pts_xy[max(0, i - 1)]
        p1 = pts_xy[min(n_pts - 1, i + 1)]
        tx, ty = p1[0] - p0[0], p1[1] - p0[1]
        tl = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / tl, tx / tl
        norms.append((nx, ny))
        out_pts.append((pts_xy[i][0] + nx * r_offset, pts_xy[i][1] + ny * r_offset))

    # Crisp 6-sided chamfered pill cross-section in (radial, z) -> 6 quads/segment
    hr = w_radial * 0.5
    hz = d_z * 0.5
    prof = [
        (hr, -hz * 0.6),
        (0.0, -hz),
        (-hr, -hz * 0.6),
        (-hr, hz * 0.6),
        (0.0, hz),
        (hr, hz * 0.6),
    ]
    rings = []
    for i in range(n_pts):
        px, py = out_pts[i]
        nx, ny = norms[i]
        ring = [(px + u * nx, py + u * ny, z_center + v) for u, v in prof]
        rings.append(ring)
    b.loft(rings, color, cap_start=True, cap_end=True, closed_u=True)


def add_volute_curl(b: SceneBuilder, cx: float, cy: float, z0: float):
    """Iconic spiral curl at the crown of the Wander Stage ribbons."""
    bands = [
        (C_RED, 0.0, z0 + 0.06, 0.078),
        (C_CREAM_RIB, 0.068, z0 + 0.02, 0.070),
        (C_CORAL, 0.132, z0 - 0.02, 0.070),
        (C_RED_DARK, 0.188, z0 - 0.06, 0.064),
    ]
    for col, roff, zc, wr in bands:
        path = []
        steps = 12
        for i in range(steps + 1):
            u = i / steps
            ang = 0.65 * math.pi - u * 2.15 * math.pi
            rad = (0.24 - 0.16 * u) + roff * (1.0 - 0.55 * u)
            path.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang), zc))
        b.tube(path, wr * 0.58, 5, col, cap_start=True, cap_end=True, up_hint=(0, 0, 1))


def add_curved_step(b: SceneBuilder, rx: float, rz: float, z_back: float, y0: float, y1: float, n_arc: int, color: str):
    """Semicircular/elliptical stage step extending toward +Z from z_back with gold nose trim."""
    pts = [(rx * math.cos(math.pi * i / n_arc), z_back + rz * math.sin(math.pi * i / n_arc)) for i in range(n_arc + 1)]
    b.prism_xz(pts, y0, y1, color, bevel_start=0.0, bevel_end=0.012, cap_start=False, cap_end=True)
    rim_pts = [(rx * 1.012 * math.cos(math.pi * i / n_arc), y1 - 0.014, z_back + rz * 1.012 * math.sin(math.pi * i / n_arc)) for i in range(n_arc + 1)]
    b.tube(rim_pts, 0.015, 4, C_GOLD, cap_start=True, cap_end=True, up_hint=(0, 1, 0))


def build() -> SceneBuilder:
    b = SceneBuilder()

    # ---- 1. BASE PLINTH & FLANKING WINGS ----
    b.box(0.0, 0.065, -0.46, 3.56, 0.13, 1.04, C_PLUM, bevel=0.022, bottom_open=True)
    b.box(0.0, 0.145, -0.46, 3.58, 0.032, 1.06, C_GOLD, bottom_open=True)
    b.box(0.0, 0.225, -0.46, 3.48, 0.13, 1.00, C_MINT, bevel=0.020, bottom_open=True)
    b.box(0.0, 0.30, -0.46, 3.52, 0.028, 1.02, C_GOLD)

    # ---- 2. THREE ROUND STAGE STEPS + GOLD BEAD TRIM ----
    add_curved_step(b, rx=1.42, rz=1.18, z_back=-0.04, y0=0.0, y1=0.095, n_arc=18, color=C_CREAM)
    add_curved_step(b, rx=1.28, rz=1.03, z_back=-0.04, y0=0.095, y1=0.19, n_arc=18, color=C_CREAM)
    add_curved_step(b, rx=1.15, rz=0.88, z_back=-0.04, y0=0.19, y1=0.33, n_arc=18, color=C_CREAM)
    b.box(0.0, 0.26, -0.42, 2.38, 0.14, 0.80, C_CREAM, bottom_open=True)

    # 19 crisp gold beads along the top stage apron (octahedral-rounded beads = 16 tris each!)
    n_beads = 19
    for i in range(n_beads):
        a = 0.05 * math.pi + 0.90 * math.pi * i / (n_beads - 1)
        bx = 1.155 * math.cos(a)
        bz = -0.04 + 0.885 * math.sin(a)
        b.sphere(bx, 0.265, bz, 0.038, 0.038, 0.038, 6, 3, C_GOLD)
    low_rim = [(1.16 * math.cos(math.pi * i / 18), 0.215, -0.04 + 0.89 * math.sin(math.pi * i / 18)) for i in range(19)]
    b.tube(low_rim, 0.015, 4, C_GOLD, cap_start=True, cap_end=True, up_hint=(0, 1, 0))

    # ---- 3. FLOWING MULTI-BAND RIBBON ARCH (RED, CORAL, CREAM) ----
    n_seg = 26
    spine = [wavy_arch_xy(i / n_seg) for i in range(n_seg + 1)]
    ribbon_specs = [
        (C_RED, -0.11, 0.00, 0.098, 0.18),
        (C_CREAM_RIB, -0.02, -0.08, 0.090, 0.18),
        (C_CORAL, 0.065, -0.17, 0.094, 0.19),
        (C_RED, 0.150, -0.27, 0.100, 0.20),
        (C_CREAM_RIB, 0.225, -0.39, 0.094, 0.20),
        (C_RED_DARK, 0.285, -0.52, 0.098, 0.22),
    ]
    for col, roff, zc, wr, dz in ribbon_specs:
        add_ribbon_band(b, spine, roff, zc, wr, dz, col)

    # Sculptural spiral curl right of center on the arch crown!
    add_volute_curl(b, cx=0.22, cy=1.74, z0=0.04)

    # ---- 4. DARK BLUE STARRY BACKDROP COVE + DESIGNED BACK ----
    arch_inner = []
    arch_outer = []
    n_arch = 16
    for i in range(n_arch + 1):
        a = math.pi * i / n_arch
        arch_inner.append((1.24 * math.cos(a), 0.30 + 1.32 * math.sin(a)))
        arch_outer.append((1.48 * math.cos(a), 0.30 + 1.54 * math.sin(a)))
    ring_pts = arch_inner + list(reversed(arch_outer))
    b.prism(ring_pts, -0.90, -0.08, C_NAVY, plane="xy", bevel=0.0)

    back_poly = list(arch_outer) + [(-1.48, 0.28), (1.48, 0.28)]
    b.prism(back_poly, -0.94, -0.78, C_NAVY_BACK, plane="xy", bevel=0.022)

    # Gold baseboard + rear arch trim + rear medallion star
    b.box(0.0, 0.355, -0.76, 2.52, 0.055, 0.055, C_GOLD)
    back_trim_pts = [(1.38 * math.cos(math.pi * i / 16), 0.32 + 1.44 * math.sin(math.pi * i / 16), -0.945) for i in range(17)]
    b.tube(back_trim_pts, 0.026, 4, C_GOLD, cap_start=True, cap_end=True, up_hint=(0, 0, -1))
    medallion = star_points_2d(8, r_outer=0.22, r_inner=0.09)
    b.prism([(x, y + 0.98) for x, y in medallion], -0.965, -0.935, C_GOLD, plane="xy", bevel=0.0)

    # ---- 5. GOLDEN STARS ON THE DARK BLUE BACKDROP ----
    big_stars = [
        (-0.68, 1.18, 0.115),
        (0.42, 1.24, 0.125),
        (0.56, 0.92, 0.095),
        (-0.92, 0.88, 0.075),
        (-0.88, 0.56, 0.060),
    ]
    for sx, sy, sr in big_stars:
        st = star_points_2d(4, r_outer=sr, r_inner=sr * 0.24, phase=math.pi / 2)
        b.prism([(x + sx, y + sy) for x, y in st], -0.782, -0.758, C_GOLD_STAR, plane="xy", glow=True)

    tiny_stars = [
        (-0.42, 1.32, 0.032),
        (0.10, 1.38, 0.036),
        (0.72, 1.14, 0.030),
        (0.24, 1.12, 0.024),
        (0.66, 0.68, 0.024),
        (-0.74, 0.68, 0.024),
    ]
    for sx, sy, sr in tiny_stars:
        st = star_points_2d(4, r_outer=sr, r_inner=sr * 0.35, phase=0.0)
        b.prism([(x + sx, y + sy) for x, y in st], -0.782, -0.762, C_GOLD_STAR, plane="xy", glow=True)

    return b


if __name__ == "__main__":
    builder = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "wander_stage.glb")
    builder.write_glb(out, limit=5000, shift_floor=True)
