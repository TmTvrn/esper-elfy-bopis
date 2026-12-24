"""Generator for art-source/final-models/brine.glb (Agent 3 · Water & Goo).

Target: <= 1.73 x 1.50 x 1.30 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/brine.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder


def build_brine() -> MeshBuilder:
    m = MeshBuilder("brine")

    GLASS_DEEP = "#2a4e36"
    GLASS_MID = "#487c58"
    GLASS_LIGHT = "#76b488"
    GLASS_EDGE = "#aee6be"
    SOCKET_DARK = "#122218"
    NET_DARK = "#2d2824"
    NET_MID = "#484038"
    RING_VERD = "#66a88c"
    ROPE_LIGHT = "#c8ac7e"
    STONE_GREY = "#949894"
    KELP_DARK = "#58521a"
    KELP_MID = "#7e7628"
    KELP_LIGHT = "#a69e3e"
    SALT_WHITE = "#f4f2ec"
    SALT_SHADE = "#d4d0c8"
    DROP_PALE = "#d8f2f4"
    DROP_MID = "#94c6cc"
    WHITE = "#ffffff"

    # 1. Massive Frosted Sea-Glass Feet & Rope Sandals (Y = 0.00 to 0.36)
    for sx, fx, fz, yaw in [(-1.0, -0.34, 0.14, 0.22), (1.0, 0.34, -0.04, -0.22)]:
        m.add_lathe(
            [(0.22, 0.0), (0.24, 0.08), (0.18, 0.19)],
            center=(fx, 0.0, fz + 0.05),
            segs=8,
            scale=(1.0, 1.0, 1.35),
            rot=(0.0, yaw, 0.0),
            col_fn=lambda i, j, th, p, n: GLASS_EDGE if i == 1 else (GLASS_MID if j % 2 == 0 else GLASS_DEEP),
        )
        for sa in (-0.45, 0.45):
            m.add_tube(
                [[fx - 0.18, 0.06, fz + 0.08 + sa * 0.20], [fx, 0.20, fz + 0.08], [fx + 0.18, 0.06, fz + 0.08 - sa * 0.20]],
                0.022,
                segs=3,
                col=ROPE_LIGHT,
                cap0=False,
                cap1=False,
            )
        m.add_tube([[fx, 0.14, fz], [fx * 0.88, 0.42, fz * 0.5]], [0.165, 0.19], segs=6, cap0=False, cap1=False, col_fn=lambda i, j, th, p, n: GLASS_LIGHT if j % 2 == 0 else GLASS_DEEP)

    # 2. Tattered Olive-Kelp Kilt / Skirt (Y = 0.30 to 0.56)
    def kilt_y_mod(th: float, idx: int, _r: float, y: float) -> float:
        return y + (0.065 * math.sin(8.0 * th) - 0.035 * math.cos(5.0 * th) if idx == 0 else 0.0)

    m.add_lathe(
        [(0.52, 0.0), (0.48, 0.14), (0.45, 0.26)],
        center=(0.0, 0.30, 0.0),
        segs=12,
        scale=(1.08, 1.0, 0.88),
        y_mod=kilt_y_mod,
        cap_bot=False,
        col_fn=lambda i, j, th, p, n: KELP_LIGHT if j % 3 == 0 else (KELP_MID if j % 2 == 0 else KELP_DARK),
    )

    # Thick Braided Rope Belt + Verdigris Hook Clasp + 4 Hanging Donut Stone Weights
    n_belt = 12
    belt_pts = [[0.51 * math.sin(2 * math.pi * j / n_belt), 0.56, 0.43 * math.cos(2 * math.pi * j / n_belt)] for j in range(n_belt)]
    m.add_tube(belt_pts, 0.036, segs=4, col=ROPE_LIGHT, closed=True)
    m.add_torus(center=(0.12, 0.55, 0.43), R=0.068, r=0.022, segs_u=6, segs_v=4, axis=(0.2, 0.0, 0.98), col=RING_VERD)
    for th in [-0.95, -0.68, -0.42, -0.18]:
        wx, wz = 0.53 * math.sin(th), 0.45 * math.cos(th)
        m.add_torus(center=(wx, 0.46, wz), R=0.042, r=0.018, segs_u=6, segs_v=3, axis=(math.sin(th), 0.0, math.cos(th)), col=STONE_GREY)

    # 3. Hulking Torso WITH TWO REAL ROUND THROUGH-HOLES IN THE BELLY! (Y = 0.54 to 1.12)
    m.add_ellipsoid(center=(0.0, 0.56, 0.0), radii=(0.46, 0.11, 0.36), segs=8, rings=4, col=GLASS_MID)
    m.add_ellipsoid(
        center=(0.0, 1.03, -0.02),
        radii=(0.54, 0.18, 0.36),
        segs=10,
        rings=4,
        col_fn=lambda i, j, th, p, n: GLASS_LIGHT if n[1] > 0.45 else (GLASS_MID if j % 2 == 0 else GLASS_DEEP),
    )
    # Central sternum column & outer rib pillars framing the two round belly openings
    m.add_lathe(
        [(0.095, 0.0), (0.105, 0.46)],
        center=(0.0, 0.56, 0.0),
        segs=6,
        scale=(0.82, 1.0, 2.85),
        cap_bot=False,
        cap_top=False,
        col_fn=lambda i, j, th, p, n: GLASS_EDGE if abs(n[0]) > 0.6 else GLASS_MID,
    )
    for sx in (-1.0, 1.0):
        m.add_ellipsoid(
            center=(sx * 0.40, 0.79, -0.02),
            radii=(0.16, 0.27, 0.34),
            segs=8,
            rings=5,
            col_fn=lambda i, j, th, p, n, side=sx: GLASS_EDGE if (side * n[0] < -0.5) else (GLASS_MID if j % 2 == 0 else GLASS_DEEP),
        )
    # TWO REAL ROUND BELLY THROUGH-HOLES (open front-to-back with luminous pale sea-glass rims!)
    for hx, hr_out, hr_in in [(-0.20, 0.155, 0.105), (0.20, 0.138, 0.092)]:
        m.add_hollow_cyl(
            center=(hx, 0.77, -0.28),
            axis=(0.0, 0.0, 1.0),
            r_out0=hr_out,
            r_out1=hr_out,
            r_in0=hr_in,
            r_in1=hr_in,
            length=0.56,
            segs=8,
            col_out=GLASS_MID,
            col_rim=GLASS_EDGE,
            col_in=GLASS_EDGE,
            lip_flare=0.015,
            close_back=False,
        )
        m.add_torus(center=(hx, 0.77, -0.28), R=0.5 * (hr_out + hr_in), r=0.024, segs_u=8, segs_v=3, axis=(0, 0, 1), col=GLASS_EDGE)

    # 4. Dark Fisherman's Net Vest with 4 Center Verdigris Rings (framing cleanly AROUND the belly holes!)
    for z_sgn in (1.0, -1.0):
        z_net = z_sgn * 0.34
        for sx in (-1.0, 1.0):
            m.add_tube([[sx * 0.09, 0.58, z_net], [sx * 0.09, 0.80, z_net * 1.02], [sx * 0.24, 1.12, z_net * 0.78]], 0.022, segs=3, col=NET_DARK, cap0=False, cap1=False)
            m.add_tube([[sx * 0.36, 0.58, z_net * 0.90], [sx * 0.43, 0.82, z_net * 0.82], [sx * 0.36, 1.10, z_net * 0.70]], 0.022, segs=3, col=NET_MID, cap0=False, cap1=False)
            m.add_tube([[sx * 0.09, 0.94, z_net], [sx * 0.40, 1.04, z_net * 0.75]], 0.018, segs=3, col=NET_DARK, cap0=False, cap1=False)
            m.add_tube([[sx * 0.09, 1.05, z_net * 0.92], [sx * 0.40, 0.92, z_net * 0.82]], 0.018, segs=3, col=NET_MID, cap0=False, cap1=False)
            m.add_tube([[sx * 0.09, 0.62, z_net], [sx * 0.38, 0.64, z_net * 0.88]], 0.018, segs=3, col=NET_DARK, cap0=False, cap1=False)

    for ry in (0.64, 0.74, 0.84, 0.94):
        m.add_torus(center=(0.0, ry, 0.36), R=0.044, r=0.015, segs_u=6, segs_v=4, axis=(0, 0, 1), col=RING_VERD)

    # 5. Hunched Sea-Glass Dome Head with Fierce Hollow Eyes, Frown & Tall Crown Salt Crystals
    def head_deform(p: np.ndarray, phi: float, th: float) -> np.ndarray:
        x, y, z = p
        taper = 1.0 - 0.38 * max(0.0, y / 0.24)
        return np.array([x * taper, y, z * taper])

    m.add_ellipsoid(
        center=(0.0, 1.14, 0.14),
        radii=(0.31, 0.24, 0.27),
        segs=10,
        rings=5,
        deform=head_deform,
        col_fn=lambda i, j, th, p, n: GLASS_EDGE if (i == 1 and p[2] > 0.22) else (GLASS_LIGHT if (n[1] > 0.3 or p[2] > 0.28) else (GLASS_MID if j % 2 == 0 else GLASS_DEEP)),
    )

    for sx in (-1.0, 1.0):
        # Sharper fierce angled scowling brow overhang!
        m.add_tube(
            [[sx * 0.02, 1.11, 0.39], [sx * 0.12, 1.175, 0.37], [sx * 0.22, 1.155, 0.30]],
            [0.032, 0.038, 0.028],
            segs=4,
            col=GLASS_LIGHT,
        )
        ex, ey, ez = sx * 0.118, 1.105, 0.345
        m.add_hollow_cyl(
            center=(ex, ey, ez - 0.05),
            axis=(sx * 0.26, -0.05, 0.96),
            r_out0=0.072,
            r_out1=0.072,
            r_in0=0.052,
            r_in1=0.054,
            length=0.072,
            segs=7,
            col_out=GLASS_MID,
            col_rim=GLASS_EDGE,
            col_in=SOCKET_DARK,
            close_back=True,
        )
        # Solid dark interior pit backing eye hollow so it reads pitch-deep at 4 m
        m.add_gem(center=(ex, ey, ez - 0.01), radii=(0.048, 0.048, 0.024), sides=6, col_top=SOCKET_DARK, col_mid=SOCKET_DARK, col_bot=SOCKET_DARK, glint_side=None)
        m.add_gem(center=(ex, ey - 0.024, ez + 0.016), radii=(0.022, 0.009, 0.010), sides=4, col_top=GLASS_EDGE, col_mid=GLASS_EDGE, col_bot=GLASS_EDGE, glint_side=None)

    m.add_gem(center=(0.0, 1.085, 0.395), radii=(0.022, 0.020, 0.018), sides=4, col_top=SOCKET_DARK, col_mid=SOCKET_DARK, col_bot=SOCKET_DARK, glint_side=None)
    frown_pts = [[-0.17, 1.00, 0.33], [-0.08, 1.035, 0.395], [0.0, 1.045, 0.41], [0.08, 1.035, 0.395], [0.17, 1.00, 0.33]]
    m.add_tube(frown_pts, [0.018, 0.022, 0.024, 0.022, 0.018], segs=4, col=SOCKET_DARK)
    for tx, ty, tz in [(-0.10, 1.022, 0.388), (-0.04, 1.035, 0.412), (0.04, 1.035, 0.412), (0.10, 1.022, 0.388)]:
        m.add_box(center=(tx, ty, tz), size=(0.026, 0.026, 0.024), rot=(0.2, 0.3, 0.2), col=SALT_WHITE)

    # 6. Massive Arms: Raised Right Fist (-X) with Hanging Brine Drops; Heavy Hanging Left Arm (+X)
    r_arm = [[-0.44, 1.02, 0.0], [-0.63, 1.06, 0.14], [-0.65, 1.08, 0.34]]
    m.add_tube(r_arm, [0.165, 0.155, 0.145], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: GLASS_LIGHT if n[1] > 0.35 else (GLASS_MID if j % 2 == 0 else GLASS_DEEP))
    m.add_ellipsoid(
        center=(-0.64, 1.08, 0.44),
        radii=(0.175, 0.165, 0.155),
        segs=7,
        rings=4,
        col_fn=lambda i, j, th, p, n: GLASS_EDGE if n[2] > 0.45 else (GLASS_LIGHT if i >= 2 else GLASS_MID),
    )
    m.add_gem(center=(-0.50, 1.06, 0.47), radii=(0.068, 0.088, 0.072), sides=6, col_top=GLASS_EDGE, col_mid=GLASS_LIGHT, col_bot=GLASS_MID, glint_side=None)

    for dx, dy, dz, dr in [
        (-0.74, 0.84, 0.44, 0.046),
        (-0.66, 0.87, 0.49, 0.048),
        (-0.58, 0.82, 0.45, 0.044),
        (-0.70, 0.75, 0.46, 0.044),
        (-0.62, 0.71, 0.47, 0.046),
    ]:
        m.add_tube([[dx, 0.96, dz], [dx, dy + dr * 0.8, dz]], 0.010, segs=3, col=DROP_PALE, cap0=False, cap1=False)
        m.add_gem(center=(dx, dy, dz), radii=(dr, dr * 1.15, dr), sides=6, col_top=WHITE, col_mid=DROP_PALE, col_bot=DROP_MID, glint_side=0, glint_col=WHITE)

    l_arm = [[0.44, 1.00, -0.02], [0.64, 0.84, 0.04], [0.71, 0.56, 0.10]]
    m.add_tube(l_arm, [0.165, 0.150, 0.140], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: GLASS_LIGHT if n[0] > 0.45 else (GLASS_MID if j % 2 == 0 else GLASS_DEEP))
    m.add_ellipsoid(center=(0.71, 0.48, 0.12), radii=(0.135, 0.125, 0.125), segs=7, rings=4, col=GLASS_LIGHT)
    for fz, fx in [(0.19, 0.69), (0.12, 0.72), (0.04, 0.70)]:
        m.add_tube([[fx, 0.46, fz], [fx - 0.02, 0.34, fz + 0.01]], [0.044, 0.036], segs=4, cap0=False, col=GLASS_EDGE)

    # 7. Chunky Faceted White Salt Crust Clusters on Head Crown (tall spires!), Shoulders, Raised Knuckles & Forearm!
    for pos, rad, rot in [
        ((0.02, 1.43, 0.08), (0.055, 0.125, 0.055), (0.08, 0.2, -0.06)),
        ((-0.09, 1.39, 0.10), (0.048, 0.095, 0.048), (0.1, 0.5, 0.22)),
        ((0.12, 1.38, 0.09), (0.046, 0.092, 0.046), (0.05, 0.1, -0.25)),
        ((0.0, 1.37, -0.02), (0.052, 0.098, 0.052), (-0.2, 0.3, 0.0)),
    ]:
        m.add_gem(center=pos, radii=rad, sides=5, rot=rot, col_top=WHITE, col_mid=SALT_WHITE, col_bot=SALT_SHADE, glint_side=None)

    salt_cubes = [
        (-0.17, 1.31, 0.16, 0.072), (0.17, 1.30, 0.14, 0.068), (-0.11, 1.33, 0.02, 0.076), (0.10, 1.33, -0.01, 0.072),
        (-0.46, 1.18, 0.08, 0.088), (-0.38, 1.21, -0.06, 0.082),
        (0.46, 1.14, 0.06, 0.085), (0.39, 1.17, -0.08, 0.080),
        (-0.74, 1.21, 0.44, 0.086), (-0.64, 1.24, 0.46, 0.082), (-0.78, 1.13, 0.36, 0.078),
        (0.76, 0.68, 0.12, 0.088), (0.74, 0.76, 0.06, 0.078), (0.79, 0.60, 0.06, 0.072),
    ]
    for idx, (sx, sy, sz, ss) in enumerate(salt_cubes):
        m.add_box(center=(sx, sy, sz), size=(ss, ss * 0.92, ss), rot=(idx * 0.4, idx * 0.7, idx * 0.3), col=SALT_WHITE, col_top=WHITE)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_brine()
    mesh.export_glb(root / "brine.glb", target_h=1.50, max_w=1.73, max_d=1.30, max_tris=2400)
