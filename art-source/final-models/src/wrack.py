"""Generator for art-source/final-models/wrack.glb (Agent 3 · Water & Goo).

Round 2 polish: truly round green glass fishing floats (2-ring spheres), bold proud river pebbles
clearly visible inside the clear water arc, livelier dynamic stride, smooth sweeping kelp blades.
Target: <= 1.19 x 1.40 x 0.47 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/wrack.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_wrack() -> MeshBuilder:
    m = MeshBuilder("wrack")

    KELP_DARK = "#624e12"
    KELP_MID = "#b88418"
    KELP_GOLD = "#e8b428"
    KELP_RIB = "#fae678"
    BLADDER_YEL = "#ffe448"
    BARK_DARK = "#625a50"
    BARK_MID = "#8e8478"
    BARK_LIGHT = "#b6aca0"
    ROOT_TAN = "#d2be94"
    BODICE_BLUE = "#6aa8c8"
    BODICE_LIGHT = "#9ed4ee"
    SHELL_CREAM = "#f4ead6"
    SKIRT_MID = "#988c7c"
    SKIRT_LIGHT = "#bab0a0"
    ROPE_PALE = "#e2cfa4"
    ROPE_DARK = "#b29c70"
    FLOAT_DEEP = "#228c40"
    FLOAT_MID = "#44cc64"
    FLOAT_LIGHT = "#9cf4ae"
    WATER_DEEP = "#568cb0"
    WATER_MID = "#96d2ee"
    WATER_PALE = "#daf6ff"
    WHITE = "#ffffff"
    PEBBLE_LIGHT = "#8a8688"
    PEBBLE_DARK = "#545056"

    # 1. Kelp-bundle legs & woven rope sandals in a livelier dynamic stride (grounded at Y = 0)
    for sx, fx, fz, yaw in [(-1.0, -0.20, 0.04, 0.24), (1.0, 0.19, -0.02, -0.22)]:
        m.add_lathe(
            [(0.095, 0.0), (0.102, 0.032), (0.088, 0.052)],
            center=(fx, 0.0, fz + 0.025),
            segs=8,
            scale=(0.95, 1.0, 1.45),
            rot=(0.0, yaw, 0.0),
            col_fn=lambda i, j, th, p, n: ROPE_PALE if i >= 1 else ROPE_DARK,
        )
        m.add_gem(center=(fx, 0.068, fz + 0.02), radii=(0.072, 0.042, 0.112), sides=6, rot=(0.0, yaw, 0.0), col_top=KELP_GOLD, col_mid=KELP_MID, col_bot=KELP_DARK, glint_side=None)
        m.add_torus(center=(fx, 0.072, fz + 0.055), R=0.070, r=0.017, segs_u=7, segs_v=3, axis=(0, 0.35, 0.94), col=ROPE_PALE)
        m.add_torus(center=(fx * 0.90, 0.165, fz), R=0.064, r=0.018, segs_u=7, segs_v=3, axis=(0, 1, 0), col=ROPE_PALE)
        leg_pts = [[fx, 0.08, fz], [fx * 0.78, 0.29, fz + 0.01], [sx * 0.09, 0.52, 0.0]]
        m.add_tube(leg_pts, [0.058, 0.068, 0.080], segs=6, cap0=False, cap1=False, col_fn=lambda i, j, th, p, n: KELP_GOLD if j % 2 == 0 else KELP_DARK)

    # 2. Core kelp torso (Y = 0.50 to 1.02)
    m.add_lathe(
        [(0.13, 0.0), (0.122, 0.22), (0.135, 0.40), (0.075, 0.53)],
        center=(0.0, 0.50, 0.0),
        segs=8,
        scale=(1.05, 1.0, 0.78),
        cap_bot=False,
        cap_top=False,
        col_fn=lambda i, j, th, p, n: KELP_MID if j % 2 == 0 else KELP_DARK,
    )

    # 3. Woven tattered hemp skirt (Y = 0.43 to 0.68)
    def skirt_y_mod(th: float, idx: int, _r: float, y: float) -> float:
        return y + (0.045 * math.sin(5.0 * th + 0.6) - 0.025 * math.cos(3.0 * th) if idx == 0 else 0.0)

    m.add_lathe(
        [(0.23, 0.0), (0.195, 0.13), (0.155, 0.25)],
        center=(0.0, 0.43, 0.0),
        segs=12,
        scale=(1.08, 1.0, 0.80),
        y_mod=skirt_y_mod,
        cap_bot=False,
        col_fn=lambda i, j, th, p, n: SKIRT_LIGHT if (j % 2 == 0 or i == 1) else SKIRT_MID,
    )

    # Rope waist belt + 6 TRUE ROUND GREEN GLASS FLOATS (2-ring rounded globes!) slung around waist
    belt_pts = [[0.185 * math.sin(2 * math.pi * j / 12), 0.665, 0.145 * math.cos(2 * math.pi * j / 12)] for j in range(12)]
    m.add_tube(belt_pts, 0.020, segs=4, col=ROPE_PALE, closed=True)

    for th in [-0.88, -0.44, 0.0, 0.44, 0.88, 2.35, -2.35]:
        fx, fz = 0.215 * math.sin(th), 0.172 * math.cos(th)
        m.add_tube([[fx * 0.88, 0.665, fz * 0.88], [fx, 0.60, fz]], 0.011, segs=3, col=ROPE_PALE, cap0=False, cap1=False)
        # Truly round green glass fishing float with crisp white glint facet!
        m.add_lathe(
            [(0.026, -0.044), (0.048, -0.016), (0.048, 0.016), (0.026, 0.044)],
            center=(fx, 0.562, fz),
            segs=5,
            col_fn=lambda i, j, a, p, n: WHITE if (i == 2 and j == 0) else (FLOAT_LIGHT if i == 2 else (FLOAT_MID if i == 1 else FLOAT_DEEP)),
        )

    # 4. Blue laced bodice (Y = 0.69 to 0.95) + 3 pale shell clasps
    bod_rings = [0.695, 0.82, 0.945]
    bod_rx = [0.165, 0.158, 0.135]
    bod_rz = [0.132, 0.128, 0.105]
    for y_r, rx, rz in [(0.695, 0.172, 0.135), (0.945, 0.140, 0.108)]:
        pts = [[rx * math.sin(2 * math.pi * j / 10), y_r, rz * math.cos(2 * math.pi * j / 10)] for j in range(10)]
        m.add_tube(pts, 0.015, segs=4, col=BODICE_LIGHT, closed=True)
    for strand in range(5):
        a0 = 2.0 * math.pi * strand / 5.0
        pts_cw = [[bod_rx[k] * math.sin(a0 + k * 0.52), bod_rings[k], bod_rz[k] * math.cos(a0 + k * 0.52)] for k in range(3)]
        pts_ccw = [[bod_rx[k] * math.sin(a0 - k * 0.52), bod_rings[k], bod_rz[k] * math.cos(a0 - k * 0.52)] for k in range(3)]
        m.add_tube(pts_cw, 0.014, segs=4, col=BODICE_BLUE, cap0=False, cap1=False)
        m.add_tube(pts_ccw, 0.014, segs=4, col=BODICE_LIGHT, cap0=False, cap1=False)

    for y_sh in [0.74, 0.815, 0.89]:
        m.add_gem(center=(-0.095, y_sh, 0.138), radii=(0.044, 0.022, 0.024), sides=5, rot=(0.0, -0.35, 0.12), col_top=SHELL_CREAM, col_mid=SHELL_CREAM, col_bot=ROPE_PALE, glint_side=None)

    # 5. Arms (Right arm -X raised holding water arc; Left arm +X extended out with flared kelp hand)
    r_arm = [[-0.13, 0.92, 0.0], [-0.28, 0.98, 0.02], [-0.40, 1.15, 0.01], [-0.39, 1.27, 0.0]]
    m.add_tube(r_arm, [0.052, 0.046, 0.040, 0.026], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: KELP_GOLD if j % 2 == 0 else KELP_MID)
    for dy, dx in [(0.05, -0.07), (0.09, -0.01), (0.02, -0.09)]:
        m.add_blade(
            [[-0.39, 1.21, 0.0], [-0.39 + dx * 0.7, 1.24 + dy * 0.7, 0.01], [-0.39 + dx * 1.4, 1.26 + dy * 1.3, 0.0]],
            [0.055, 0.065, 0.014],
            [0.022, 0.022, 0.008],
            KELP_RIB,
            KELP_GOLD,
        )

    l_arm = [[0.13, 0.90, 0.0], [0.27, 0.82, 0.02], [0.40, 0.84, 0.01]]
    m.add_tube(l_arm, [0.050, 0.042, 0.036], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: KELP_GOLD if j % 2 == 0 else KELP_MID)
    for ang_deg, flen in [(42, 0.14), (10, 0.17), (-25, 0.15), (-58, 0.13)]:
        rad = math.radians(ang_deg)
        p0 = [0.39, 0.84, 0.01]
        p1 = [0.39 + flen * 0.55 * math.cos(rad), 0.84 + flen * 0.55 * math.sin(rad), 0.02]
        p2 = [0.39 + flen * math.cos(rad), 0.84 + flen * math.sin(rad), 0.0]
        m.add_blade([p0, p1, p2], [0.055, 0.062, 0.014], [0.022, 0.020, 0.008], KELP_RIB, KELP_GOLD)

    # 6. Bark Head & Face (Y = 0.99 to 1.21, facing +Z)
    m.add_ellipsoid(
        center=(0.01, 1.095, 0.03),
        radii=(0.125, 0.118, 0.112),
        segs=12,
        rings=6,
        rot=(0.0, 0.0, 0.12),
        col_fn=lambda i, j, th, p, n: BARK_LIGHT if (p[2] > 0.06 and i in (2, 3, 4)) else (BARK_MID if j % 2 == 0 else BARK_DARK),
    )

    for sx, ex, ey in [(-1.0, -0.048, 1.105), (1.0, 0.065, 1.125)]:
        m.add_torus(center=(ex, ey, 0.122), R=0.038, r=0.012, segs_u=8, segs_v=3, axis=(sx * 0.25, 0.08, 0.96), col=BARK_LIGHT)
        m.add_eye(
            center=(ex, ey, 0.125),
            normal_dir=(sx * 0.25, 0.08, 0.96),
            radius=0.035,
            iris_col="#94d038",
            pupil_col="#121810",
            sclera_col=None,
            glint_col=WHITE,
            glow_iris=True,
            bulge=0.52,
            segs=8,
        )

    for ny in (1.132, 1.108, 1.084):
        m.add_gem(center=(0.012, ny, 0.140), radii=(0.009, 0.009, 0.008), sides=4, col_top="#221e1a", col_mid="#221e1a", col_bot="#221e1a", glint_side=None)
    m.add_tube([[-0.052, 1.055, 0.126], [0.018, 1.045, 0.140], [0.085, 1.075, 0.120]], 0.011, segs=4, col="#2a2420")

    for spts in [
        [[0.0, 1.21, 0.03], [-0.09, 1.24, 0.05], [-0.20, 1.09, -0.02]],
        [[0.02, 1.22, 0.01], [0.10, 1.24, 0.04], [0.17, 1.07, -0.04]],
        [[-0.02, 1.22, 0.04], [-0.04, 1.24, -0.05], [-0.17, 1.05, -0.10]],
        [[0.03, 1.21, -0.02], [0.09, 1.19, -0.09], [0.06, 1.07, -0.11]],
    ]:
        m.add_tube(spts, [0.026, 0.022, 0.014], segs=5, col=ROOT_TAN, cap0=False)

    # 7. Long Golden Kelp Blades with Light Midrib streaming to -X (and lushly layered down back!)
    kelp_specs = [
        ([[-0.12, 1.12, -0.02], [-0.32, 1.14, -0.05], [-0.49, 1.05, -0.07], [-0.56, 0.91, -0.05]], [0.07, 0.12, 0.10, 0.02], 0.25),
        ([[-0.10, 1.04, -0.04], [-0.29, 0.93, -0.08], [-0.47, 0.80, -0.09], [-0.57, 0.64, -0.06]], [0.08, 0.15, 0.12, 0.02], -0.2),
        ([[-0.08, 0.98, -0.07], [-0.26, 0.78, -0.11], [-0.44, 0.58, -0.10], [-0.56, 0.38, -0.06]], [0.09, 0.16, 0.13, 0.02], 0.2),
        ([[-0.04, 0.95, -0.10], [-0.20, 0.66, -0.13], [-0.38, 0.39, -0.11], [-0.51, 0.14, -0.06]], [0.09, 0.16, 0.13, 0.02], -0.18),
        ([[0.02, 1.08, -0.10], [-0.08, 0.82, -0.15], [-0.22, 0.52, -0.14], [-0.36, 0.22, -0.10]], [0.10, 0.16, 0.13, 0.02], 0.12),
        ([[0.08, 1.10, -0.09], [0.05, 0.84, -0.15], [-0.04, 0.56, -0.15], [-0.16, 0.28, -0.12]], [0.09, 0.15, 0.12, 0.02], -0.12),
        ([[0.12, 1.08, -0.07], [0.14, 0.86, -0.13], [0.10, 0.64, -0.13], [0.02, 0.42, -0.10]], [0.08, 0.13, 0.10, 0.02], 0.15),
    ]
    for ctrl, widths, tw in kelp_specs:
        m.add_blade(ctrl, widths, [0.026, 0.032, 0.028, 0.012], col_mid=KELP_RIB, col_edge=KELP_GOLD, col_tip=KELP_RIB, up_hint=(0, 0, 1), twist=tw)
        bpt = ctrl[1]
        m.add_gem(center=(bpt[0] + 0.02, bpt[1] + 0.02, bpt[2] + 0.035), radii=(0.026, 0.026, 0.024), sides=4, col_top=BLADDER_YEL, col_mid=KELP_GOLD, col_bot=KELP_MID, glint_side=0, glint_col=WHITE)

    # 8. Clear Arc of Water Overhead with 3 Proud Smooth River Pebbles clearly visible on front & back!
    arc_pts = catmull_rom(
        [[-0.38, 1.25, 0.01], [-0.18, 1.36, 0.02], [0.08, 1.38, 0.02], [0.32, 1.28, 0.02], [0.48, 1.07, 0.02], [0.45, 0.90, 0.02]],
        samples_per_seg=2,
    )
    arc_r = [(0.028, 0.020), (0.044, 0.028), (0.056, 0.032), (0.070, 0.036), (0.076, 0.038), (0.068, 0.036), (0.032, 0.024)]
    xs = np.linspace(0, 1, len(arc_r))
    ts = np.linspace(0, 1, len(arc_pts))
    arc_radii = [(float(np.interp(t, xs, [r[0] for r in arc_r])), float(np.interp(t, xs, [r[1] for r in arc_r]))) for t in ts]

    def arc_col(seg_i: int, j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        if nrm[1] > 0.58 or (mid[0] > 0.25 and nrm[0] > 0.55):
            return WHITE
        if abs(nrm[2]) > 0.45:
            return WATER_PALE if seg_i % 2 == 0 else WATER_MID
        return WATER_DEEP

    m.add_tube(arc_pts, arc_radii, segs=6, col_fn=arc_col, cap0=True, cap1=True)

    # 3 bold smooth river pebbles proudly reading on both front & back of the clear water ribbon!
    for pos, rad, rot in [
        ((0.32, 1.24, 0.02), (0.044, 0.034, 0.056), (0.0, 0.0, -0.65)),
        ((0.43, 1.11, 0.02), (0.046, 0.036, 0.058), (0.0, 0.0, -0.35)),
        ((0.46, 0.98, 0.02), (0.042, 0.032, 0.054), (0.0, 0.0, 0.40)),
    ]:
        m.add_ellipsoid(
            center=pos,
            radii=rad,
            segs=6,
            rings=3,
            rot=rot,
            col_fn=lambda i, j, a, p, n: PEBBLE_LIGHT if i >= 2 else PEBBLE_DARK,
        )

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_wrack()
    mesh.export_glb(root / "wrack.glb", target_h=1.40, max_w=1.19, max_d=0.47, max_tris=2400)
