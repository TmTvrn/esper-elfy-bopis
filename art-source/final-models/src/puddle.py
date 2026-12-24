"""Generator for art-source/final-models/puddle.glb (Agent 3 · Water & Goo).

Target: <= 1.38 x 1.20 x 1.37 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/puddle.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder


def build_puddle() -> MeshBuilder:
    m = MeshBuilder("puddle")

    PUDDLE_DARK = "#24445a"
    PUDDLE_MID = "#3a6884"
    PUDDLE_RIM = "#a8daf0"
    RIPPLE_PALE = "#cceeff"
    WHITE = "#ffffff"
    LEAF_GOLD = "#eab024"
    LEAF_GOLD_LIGHT = "#ffd858"
    LEAF_RUSSET = "#c44e22"
    LEAF_RUSSET_LIGHT = "#e47240"
    CAPE_BRIGHT = "#ffda38"
    CAPE_MID = "#f0b810"
    CAPE_SHADE = "#c68c08"
    TOGGLE_WOOD = "#9e6b3c"
    CORD_DARK = "#24201c"
    SOLE_DARK = "#282a30"
    FLUTE_SILVER = "#c4d0d8"
    FLUTE_DARK = "#7a8690"
    WATER_DEEP = "#3c98be"
    WATER_MID = "#78cce8"
    WATER_PALE = "#ccf4ff"

    # 1. Dark Round Puddle Disc with Two Raised Concentric Rings & Two Autumn Leaves (Y = 0.00 to 0.06)
    m.add_lathe(
        [(0.64, 0.0), (0.66, 0.025), (0.62, 0.040), (0.34, 0.034)],
        center=(0.0, 0.0, 0.0),
        segs=16,
        col_fn=lambda i, j, th, p, n: WHITE if (i == 1 and j % 4 == 0) else (PUDDLE_RIM if i == 1 else (PUDDLE_MID if (i == 2 and j % 2 == 0) else PUDDLE_DARK)),
    )
    # Two bold raised concentric ripple rings on the puddle surface!
    m.add_torus(center=(0.0, 0.044, 0.0), R=0.36, r=0.017, segs_u=14, segs_v=3, axis=(0, 1, 0), col=RIPPLE_PALE)
    m.add_torus(center=(0.0, 0.042, 0.0), R=0.52, r=0.016, segs_u=16, segs_v=3, axis=(0, 1, 0), col=PUDDLE_RIM)

    # Two Crisp Sculpted Autumn Leaves floating on the puddle (bold so they read even in small glass case!)
    def add_leaf(cx, cz, yaw, c_mid, c_edge):
        ca, sa = math.cos(yaw), math.sin(yaw)
        pts = [
            [cx - 0.14 * ca, 0.056, cz - 0.14 * sa],
            [cx - 0.01 * ca, 0.066, cz - 0.01 * sa],
            [cx + 0.15 * ca, 0.056, cz + 0.15 * sa],
        ]
        m.add_blade(pts, [0.032, 0.145, 0.014], [0.020, 0.026, 0.010], c_mid, c_edge, up_hint=(0, 1, 0))

    add_leaf(0.36, 0.16, 0.45, LEAF_GOLD_LIGHT, LEAF_GOLD)
    add_leaf(-0.24, 0.41, -0.65, LEAF_RUSSET_LIGHT, LEAF_RUSSET)

    # 2. Chunky Yellow Rain Boots with Black Laces & Ankle Splash Cuffs (Y = 0.03 to 0.25)
    for sx, bx, bz, yaw in [(-1.0, -0.18, 0.10, 0.30), (1.0, 0.16, 0.05, -0.28)]:
        m.add_lathe(
            [(0.088, 0.0), (0.092, 0.035)],
            center=(bx, 0.032, bz + 0.02),
            segs=8,
            scale=(0.95, 1.0, 1.38),
            rot=(0.0, yaw, 0.0),
            cap_bot=False,
            col=SOLE_DARK,
        )
        m.add_ellipsoid(center=(bx + 0.02 * sx, 0.11, bz + 0.055), radii=(0.084, 0.062, 0.108), segs=7, rings=4, rot=(0.0, yaw, 0.0), col=CAPE_BRIGHT)
        m.add_lathe(
            [(0.082, 0.0), (0.098, 0.165)],
            center=(bx, 0.065, bz),
            segs=8,
            rot=(0.0, yaw, 0.0),
            cap_bot=False,
            col_fn=lambda i, j, th, p, n: CAPE_BRIGHT if j % 2 == 0 else CAPE_MID,
        )
        m.add_torus(center=(bx, 0.18, bz + 0.015), R=0.084, r=0.014, segs_u=8, segs_v=3, axis=(0, 1, 0), col=CORD_DARK)
        for k in range(3):
            ang = 2.0 * math.pi * k / 3.0 + 0.4
            dx, dz = math.sin(ang), math.cos(ang)
            m.add_blade(
                [[bx + 0.09 * dx, 0.05, bz + 0.09 * dz], [bx + 0.16 * dx, 0.15, bz + 0.16 * dz], [bx + 0.19 * dx, 0.22, bz + 0.19 * dz]],
                [0.042, 0.034, 0.010],
                [0.016, 0.014, 0.008],
                WHITE,
                WATER_PALE,
                up_hint=(dx, 0.4, dz),
            )

    # 3. Clear Sparkling Water Child Body + Waist Cord & Silver Penny-Whistle (Y = 0.20 to 0.80)
    for sx, bx, bz in [(-1.0, -0.16, 0.08), (1.0, 0.15, 0.04)]:
        m.add_tube([[bx, 0.20, bz], [sx * 0.12, 0.34, bz * 0.5], [sx * 0.08, 0.46, 0.0]], [0.072, 0.082, 0.092], segs=6, cap0=False, cap1=False, col_fn=lambda i, j, th, p, n: WATER_PALE if n[2] > 0.45 else WATER_MID)
    m.add_lathe(
        [(0.155, 0.0), (0.145, 0.20), (0.11, 0.42)],
        center=(0.0, 0.36, 0.0),
        segs=10,
        scale=(1.05, 1.0, 0.92),
        cap_bot=False,
        cap_top=False,
        col_fn=lambda i, j, th, p, n: WATER_PALE if (n[2] > 0.5 or j % 3 == 0) else (WATER_MID if j % 2 == 0 else WATER_DEEP),
    )

    m.add_torus(center=(0.0, 0.49, 0.0), R=0.154, r=0.018, segs_u=10, segs_v=3, axis=(0, 1, 0), col=CORD_DARK)
    m.add_tube([[0.09, 0.52, 0.14], [0.16, 0.36, 0.17]], [0.018, 0.016], segs=5, col_fn=lambda i, j, th, p, n: WHITE if j == 0 else (FLUTE_SILVER if j % 2 == 0 else FLUTE_DARK))

    # 4. Bright Yellow Hooded Rain Cape billowing dynamically + Wooden Toggle Clasp!
    cape_y = [0.54, 0.65, 0.76]
    cape_rx = [0.35, 0.27, 0.17]
    cape_rz = [0.27, 0.22, 0.15]
    n_c = 10
    th_c = [0.42 + (2.0 * math.pi - 0.84) * k / (n_c - 1) for k in range(n_c)]
    thick = 0.022
    c_out, c_in = [], []
    for r in range(3):
        ro, ri = [], []
        for th in th_c:
            ripple = 1.0 + (0.10 * math.sin(6.0 * th) if r == 0 else 0.04 * math.sin(6.0 * th))
            y_r = cape_y[r] + (0.032 * math.cos(6.0 * th) if r == 0 else 0.0)
            ro.append(np.array([(cape_rx[r] * ripple + thick) * math.sin(th), y_r, (cape_rz[r] * ripple + thick) * math.cos(th)]))
            ri.append(np.array([(cape_rx[r] * ripple) * math.sin(th), y_r, (cape_rz[r] * ripple) * math.cos(th)]))
        c_out.append(ro)
        c_in.append(ri)

    for r in range(2):
        for k in range(n_c - 1):
            cc = CAPE_BRIGHT if (r == 1 or k % 2 == 0) else CAPE_MID
            m.add_quad(c_out[r][k], c_out[r][k + 1], c_out[r + 1][k + 1], c_out[r + 1][k], cc)
            m.add_quad(c_in[r][k + 1], c_in[r][k], c_in[r + 1][k], c_in[r + 1][k + 1], CAPE_SHADE)
        m.add_quad(c_in[r][0], c_out[r][0], c_out[r + 1][0], c_in[r + 1][0], CAPE_BRIGHT)
        m.add_quad(c_out[r][-1], c_in[r][-1], c_in[r + 1][-1], c_out[r + 1][-1], CAPE_BRIGHT)
    for k in range(n_c - 1):
        m.add_quad(c_out[-1][k], c_out[-1][k + 1], c_in[-1][k + 1], c_in[-1][k], CAPE_BRIGHT)
        m.add_quad(c_in[0][k], c_in[0][k + 1], c_out[0][k + 1], c_out[0][k], CAPE_SHADE)

    m.add_torus(center=(0.0, 0.76, 0.02), R=0.165, r=0.032, segs_u=10, segs_v=4, axis=(0, 1, 0), col=CAPE_BRIGHT)
    m.add_torus(center=(0.0, 0.72, 0.175), R=0.044, r=0.012, segs_u=7, segs_v=3, axis=(0, 0, 1), col=CORD_DARK)
    m.add_tube([[-0.068, 0.72, 0.195], [0.068, 0.72, 0.195]], [0.024, 0.024], segs=5, col=TOGGLE_WOOD)

    # 5. Clear Round Water Head, Joyful Face, Seamless Pointed Yellow Rain Hood & Splash Crown
    m.add_ellipsoid(
        center=(0.0, 0.92, 0.03),
        radii=(0.175, 0.172, 0.170),
        segs=12,
        rings=6,
        col_fn=lambda i, j, th, p, n: WHITE if (i == 4 and p[2] > 0.06 and j % 3 == 0) else (WATER_PALE if (p[2] > 0.08 or i >= 4) else (WATER_MID if j % 2 == 0 else WATER_DEEP)),
    )

    for sx in (-1.0, 1.0):
        m.add_torus(center=(sx * 0.072, 0.945, 0.172), R=0.052, r=0.012, segs_u=8, segs_v=3, axis=(sx * 0.30, 0.08, 0.95), col=WHITE)
        m.add_eye(
            center=(sx * 0.072, 0.945, 0.175),
            normal_dir=(sx * 0.30, 0.08, 0.95),
            radius=0.042,
            iris_col="#48b8e0",
            pupil_col="#0c1c28",
            sclera_col="#ccf4ff",
            glint_col=WHITE,
            glow_iris=True,
            bulge=0.48,
            segs=8,
        )
    smile_pts = [[-0.084, 0.888, 0.168], [-0.040, 0.855, 0.192], [0.0, 0.848, 0.198], [0.040, 0.855, 0.192], [0.084, 0.888, 0.168]]
    m.add_tube(smile_pts, [0.012, 0.016, 0.018, 0.016, 0.012], segs=4, col="#1c4a64")

    # Seamless Pointed Yellow Rain Hood (crisp brim + smooth tapered cone sweeping to jaunty tip!)
    m.add_torus(center=(0.0, 0.93, 0.05), R=0.205, r=0.038, segs_u=12, segs_v=4, axis=(0, 0.12, 0.99), col=CAPE_BRIGHT)
    m.add_tube(
        [[0.0, 0.92, 0.03], [0.01, 0.94, -0.06], [0.05, 1.01, -0.17], [0.11, 1.11, -0.27]],
        [(0.228, 0.218), (0.212, 0.202), (0.135, 0.130), (0.022, 0.022)],
        segs=10,
        cap0=False,
        cap1=True,
        col_fn=lambda i, j, th, p, n: CAPE_BRIGHT if n[1] > 0.2 else (CAPE_MID if j % 2 == 0 else CAPE_SHADE),
    )

    # Cute 5-Spiked Water Splash Crown popping out the top of the head (hits Y = 1.20!)
    m.add_torus(center=(0.0, 1.09, 0.04), R=0.070, r=0.018, segs_u=8, segs_v=3, axis=(0, 1, 0), col=WATER_PALE)
    for k in range(5):
        ang = -1.2 + 2.4 * k / 4.0
        sx, sz = math.sin(ang) * 0.072, 0.04 + math.cos(ang) * 0.065
        h_tip = 1.20 if k == 2 else (1.175 if k in (1, 3) else 1.15)
        m.add_tube([[sx * 0.85, 1.09, sz], [sx * 1.15, h_tip - 0.015, sz]], [0.015, 0.010], segs=3, cap0=False, cap1=False, col=WATER_PALE)
        m.add_gem(center=(sx * 1.15, h_tip, sz), radii=(0.018, 0.020, 0.018), sides=5, col_top=WHITE, col_mid=WATER_PALE, col_bot=WATER_MID, glint_side=None)

    # 6. Arms Raised High in a Joyful Splash + Rounder Teardrop Raindrop Gems right beside raised hand!
    for sx, hy, hx in [(-1.0, 1.02, -0.34), (1.0, 0.94, 0.35)]:
        arm_pts = [[sx * 0.15, 0.72, 0.02], [sx * 0.26, 0.86, 0.04], [hx, hy, 0.05]]
        m.add_tube(arm_pts, [0.046, 0.036, 0.032], segs=5, cap0=False, col_fn=lambda i, j, th, p, n: WATER_PALE if n[1] > 0.3 else WATER_MID)
        m.add_lathe(
            [(0.028, -0.052), (0.056, -0.016), (0.056, 0.018), (0.028, 0.052)],
            center=(hx, hy + 0.02, 0.05),
            segs=6,
            col_fn=lambda i, j, a, p, n: WHITE if (i == 2 and j == 0) else (WATER_PALE if i >= 2 else WATER_MID),
        )
        for dx, dy in [(sx * 0.07, -0.02), (sx * 0.05, -0.08), (sx * 0.01, -0.09)]:
            m.add_gem(center=(hx + dx, hy + dy, 0.05), radii=(0.018, 0.026, 0.018), sides=5, col_top=WHITE, col_mid=WATER_PALE, col_bot=WATER_MID, glint_side=None)

    for dpos, dr in [
        ((-0.44, 1.12, 0.05), 0.042),
        ((-0.48, 0.98, 0.06), 0.032),
        ((-0.46, 0.85, 0.06), 0.026),
    ]:
        # Teardrop profile: plump rounded bottom, tapered pointed top!
        m.add_lathe(
            [(dr * 0.45, -dr * 1.1), (dr * 0.98, -dr * 0.45), (dr * 0.72, dr * 0.35), (dr * 0.08, dr * 1.35)],
            center=dpos,
            segs=6,
            col_fn=lambda i, j, a, p, n: WHITE if (i == 1 and j == 0) else (WATER_PALE if i >= 1 else WATER_DEEP),
        )

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_puddle()
    mesh.export_glb(root / "puddle.glb", target_h=1.20, max_w=1.38, max_d=1.37, max_tris=2400)
