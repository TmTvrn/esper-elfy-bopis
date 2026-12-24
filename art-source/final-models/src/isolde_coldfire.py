"""Generator for art-source/final-models/isolde_coldfire.glb (Agent 3 · Water & Goo).

Round 2 polish: sweeping curved blue flame hair (less spiky), sculpted flared diamond-quilted
capelet with crisp value contrast in gray, twisted multi-tongue glowing cold fire, larger
expressive head with unmistakable calm sideways look & raised chin-touching hand.
Target: <= 1.04 x 1.55 x 0.54 m, <= 2600 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/frost_puff.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_isolde() -> MeshBuilder:
    m = MeshBuilder("isolde_coldfire")

    SKIN_MID = "#86b4ea"
    SKIN_LIGHT = "#b2d6fa"
    SKIN_SHADE = "#6692ce"
    CHEEK_LILAC = "#be70de"
    HAIR_DEEP = "#225cd4"
    HAIR_MID = "#58a4ff"
    HAIR_PALE = "#c4e6ff"
    FIRE_DEEP = "#246ef0"
    FIRE_MID = "#6cc8ff"
    FIRE_CORE = "#e8faff"
    FUR_WHITE = "#f6f9ff"
    FUR_SHADE = "#cfd8e8"
    JACKET_LIGHT = "#e8eef8"
    JACKET_MID = "#c8d4e6"     # stronger diamond-quilt contrast so it reads in color AND gray!
    JACKET_SHADE = "#aebbd0"
    TOGGLE_COPPER = "#c27044"
    TOGGLE_LIGHT = "#e4986c"
    CORD_WHITE = "#dce4f0"
    KNIT_LIGHT = "#c0ace0"
    KNIT_MID = "#9e86c0"
    KNIT_DARK = "#7e66a0"
    BOOT_WHITE = "#eef4fc"
    BOOT_SHADE = "#c6d0e0"
    BOOT_SOLE = "#aeb8cc"
    SPIKE_BLUE = "#4ca8ff"
    SPIKE_PALE = "#d2f2ff"
    WHITE = "#ffffff"
    LASH_DARK = "#18223a"

    # 1. Chunky White Snow Boots with Crystalline Blue Ice Spikes on Soles (Y = 0.00 to 0.36)
    boots = [
        (-0.12, -0.05, 0.24),
        (0.11, 0.06, -0.22),
    ]
    for bx, bz, yaw in boots:
        for sx in (-0.06, 0.0, 0.06):
            for sz in (-0.08, 0.02, 0.11):
                px = bx + sx * math.cos(yaw) + sz * math.sin(yaw)
                pz = bz - sx * math.sin(yaw) + sz * math.cos(yaw)
                m.add_gem(center=(px, 0.026, pz), radii=(0.020, 0.026, 0.020), sides=4, col_top=SPIKE_BLUE, col_mid=SPIKE_BLUE, col_bot=SPIKE_PALE, glint_side=None)
        m.add_lathe(
            [(0.102, 0.0), (0.108, 0.035), (0.102, 0.070)],
            center=(bx, 0.045, bz + 0.02),
            segs=8,
            scale=(0.94, 1.0, 1.48),
            rot=(0.0, yaw, 0.0),
            col_fn=lambda i, j, th, p, n: BOOT_WHITE if i == 1 else BOOT_SOLE,
        )
        m.add_ellipsoid(center=(bx + 0.04 * math.sin(yaw), 0.145, bz + 0.065), radii=(0.095, 0.062, 0.115), segs=8, rings=4, rot=(0.0, yaw, 0.0), col=BOOT_WHITE)
        m.add_lathe(
            [(0.095, 0.0), (0.086, 0.13), (0.100, 0.25)],
            center=(bx, 0.11, bz - 0.01),
            segs=8,
            rot=(0.0, yaw, 0.0),
            col_fn=lambda i, j, th, p, n: BOOT_WHITE if j % 2 == 0 else BOOT_SHADE,
        )

    # 2. Plump Lilac Cable-Knit Tights / Pear-Shaped Legs (Y = 0.34 to 0.84)
    r_leg = [[-0.11, 0.35, -0.04], [-0.15, 0.56, -0.02], [-0.14, 0.74, 0.0]]
    m.add_tube(r_leg, [0.092, 0.138, 0.168], segs=8, cap0=False, col_fn=lambda i, j, th, p, n: KNIT_LIGHT if j % 2 == 0 else KNIT_MID)
    l_leg = [[0.10, 0.35, 0.04], [0.14, 0.57, 0.03], [0.13, 0.75, 0.0]]
    m.add_tube(l_leg, [0.095, 0.148, 0.178], segs=8, cap0=False, col_fn=lambda i, j, th, p, n: KNIT_LIGHT if j % 2 == 0 else KNIT_DARK)
    m.add_ellipsoid(
        center=(0.0, 0.74, -0.01),
        radii=(0.285, 0.175, 0.205),
        segs=12,
        rings=6,
        col_fn=lambda i, j, th, p, n: KNIT_LIGHT if (i + j) % 2 == 0 else (KNIT_MID if i >= 2 else KNIT_DARK),
    )

    # 3. Sculpted Flared Diamond-Quilted Capelet Jacket + Plush Fur Collar + 3 Copper Toggles (Y = 0.80 to 1.15)
    m.add_lathe(
        [(0.18, 0.0), (0.20, 0.16), (0.16, 0.31)],
        center=(0.0, 0.80, 0.0),
        segs=10,
        scale=(1.05, 1.0, 0.85),
        col_fn=lambda i, j, th, p, n: JACKET_MID if (i + j) % 2 == 0 else JACKET_SHADE,
    )
    # Flared bell capelet with clear diamond-quilt checkerboard shading & plush white hem trim
    def cape_y_mod(th: float, idx: int, _r: float, y: float) -> float:
        if idx == 0 and math.cos(th) > 0.75:
            return y + 0.04 * (math.cos(th) - 0.75)
        return y

    m.add_lathe(
        [(0.34, 0.0), (0.315, 0.10), (0.265, 0.20), (0.195, 0.29)],
        center=(0.0, 0.84, 0.0),
        segs=14,
        scale=(1.08, 1.0, 0.78),
        y_mod=cape_y_mod,
        col_fn=lambda i, j, th, p, n: FUR_WHITE if i == 0 else (JACKET_LIGHT if (i + j) % 2 == 0 else JACKET_MID),
    )

    # Thick Plush Sculpted Fur Collar Ring around neck & shoulders
    collar_pts = [
        [0.190 * math.sin(2 * math.pi * j / 12), 1.12 + 0.020 * math.cos(4 * math.pi * j / 12), 0.168 * math.cos(2 * math.pi * j / 12)]
        for j in range(12)
    ]
    m.add_tube(collar_pts, 0.066, segs=6, closed=True, col_fn=lambda i, j, th, p, n: FUR_WHITE if (n[1] > 0.1 or i % 2 == 0) else FUR_SHADE)

    # 3 Warm Copper Toggles centered down the front seam!
    for ty, tz in [(1.045, 0.220), (0.980, 0.246), (0.915, 0.262)]:
        m.add_tube([[-0.052, ty, tz], [0.052, ty, tz]], 0.014, segs=5, col=TOGGLE_COPPER)
        for sx in (-1.0, 1.0):
            m.add_gem(center=(sx * 0.056, ty, tz), radii=(0.017, 0.017, 0.017), sides=5, col_top=TOGGLE_LIGHT, col_mid=TOGGLE_COPPER, col_bot=TOGGLE_COPPER, glint_side=None)

    # 4. Arms, Hanging White Mittens on Cords, and Twisted Glowing Blue Cold Fire!
    # Right arm (-X, screen-left) emerging from under capelet with upturned palm holding cold fire
    r_arm = [[-0.24, 0.99, 0.02], [-0.36, 0.99, 0.05], [-0.43, 1.07, 0.07]]
    m.add_tube(r_arm, [0.058, 0.048, 0.040], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: SKIN_LIGHT if j % 2 == 0 else SKIN_MID)
    m.add_ellipsoid(center=(-0.46, 1.08, 0.08), radii=(0.070, 0.026, 0.054), segs=7, rings=4, rot=(0.0, 0.0, -0.22), col=SKIN_LIGHT)

    # Sculpted S-Curving Multi-Tongue Glowing Blue Cold Fire!
    flames = [
        # Main S-curved cold flame tongue
        ([[-0.46, 1.10, 0.08], [-0.49, 1.22, 0.09], [-0.42, 1.35, 0.07], [-0.46, 1.48, 0.06]], [0.09, 0.11, 0.065, 0.012], FIRE_CORE, FIRE_MID, 0.35),
        # Outer sweeping lick
        ([[-0.48, 1.11, 0.08], [-0.54, 1.21, 0.09], [-0.51, 1.33, 0.08], [-0.52, 1.40, 0.07]], [0.06, 0.072, 0.042, 0.010], FIRE_MID, FIRE_DEEP, -0.3),
        # Inner curling lick
        ([[-0.42, 1.11, 0.08], [-0.38, 1.21, 0.09], [-0.40, 1.32, 0.07]], [0.06, 0.072, 0.010], FIRE_MID, FIRE_DEEP, 0.25),
    ]
    for fpts, fw, cmid, cedge, tw in flames:
        m.add_blade(fpts, fw, [0.042, 0.046, 0.028, 0.008], col_mid=cmid, col_edge=cedge, col_tip=FIRE_CORE, glow=True, up_hint=(0, 0, 1), twist=tw)
    for epos in [(-0.54, 1.35, 0.08), (-0.37, 1.36, 0.09), (-0.43, 1.46, 0.10)]:
        m.add_gem(center=epos, radii=(0.015, 0.025, 0.013), sides=4, col_top=FIRE_CORE, col_mid=FIRE_MID, col_bot=FIRE_DEEP, glow=True, glint_side=None)

    # Left arm (+X, screen-right) bent gracefully up with finger touching cheek/chin!
    l_arm = [[0.24, 0.99, 0.02], [0.35, 1.00, 0.06], [0.24, 1.13, 0.14], [0.11, 1.20, 0.17]]
    m.add_tube(l_arm, [0.058, 0.048, 0.038, 0.024], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: SKIN_LIGHT if j % 2 == 0 else SKIN_MID)

    # Hanging White Mittens on cords from both arms!
    for sx, mx, mz in [(-1.0, -0.39, 0.04), (1.0, 0.37, 0.05)]:
        m.add_tube([[mx, 1.00, mz], [mx * 1.04, 0.84, mz + 0.02]], 0.011, segs=4, col=CORD_WHITE, cap0=False, cap1=False)
        m.add_lathe([(0.048, 0.0), (0.046, 0.055)], center=(mx * 1.05, 0.79, mz + 0.02), segs=7, col=FUR_WHITE)
        m.add_ellipsoid(center=(mx * 1.05, 0.73, mz + 0.02), radii=(0.052, 0.068, 0.042), segs=7, rings=4, col=JACKET_LIGHT)
        m.add_gem(center=(mx * 1.05 - sx * 0.048, 0.74, mz + 0.03), radii=(0.024, 0.032, 0.022), sides=5, col_top=JACKET_LIGHT, col_mid=JACKET_MID, col_bot=JACKET_MID, glint_side=None)

    # 5. Slightly Larger Expressive Round Icy-Blue Head & Calm Sideways Look (Y = 1.14 to 1.40)
    m.add_ellipsoid(
        center=(0.01, 1.26, 0.02),
        radii=(0.155, 0.138, 0.140),
        segs=12,
        rings=7,
        rot=(0.0, 0.0, -0.08),
        col_fn=lambda i, j, th, p, n: SKIN_LIGHT if p[2] > 0.05 else (SKIN_MID if j % 2 == 0 else SKIN_SHADE),
    )

    for sx in (-1.0, 1.0):
        m.add_gem(center=(sx * 0.102 + 0.01, 1.215, 0.125), radii=(0.052, 0.032, 0.022), sides=6, rot=(0.0, sx * 0.45, 0.0), col_top=CHEEK_LILAC, col_mid=CHEEK_LILAC, col_bot=CHEEK_LILAC, glint_side=None)

    # Expressive calm sideways-looking eyes (angled strongly toward +X / screen-right!)
    for sx, ex, ey in [(-1.0, -0.052, 1.275), (1.0, 0.078, 1.285)]:
        m.add_tube([[ex - 0.040, ey + 0.036, 0.132], [ex, ey + 0.048, 0.146], [ex + 0.040, ey + 0.034, 0.128]], [0.009, 0.012, 0.009], segs=4, col=LASH_DARK)
        m.add_eye(
            center=(ex, ey, 0.136),
            normal_dir=(0.48 + sx * 0.10, 0.06, 0.87),
            radius=0.042,
            iris_col="#76c8ff",
            pupil_col="#121e3c",
            sclera_col="#eef8ff",
            glint_col=WHITE,
            glow_iris=False,
            bulge=0.46,
            segs=8,
        )

    m.add_gem(center=(0.018, 1.248, 0.160), radii=(0.014, 0.012, 0.014), sides=4, col_top=SKIN_LIGHT, col_mid=SKIN_LIGHT, col_bot=SKIN_MID, glint_side=None)
    m.add_torus(center=(0.018, 1.210, 0.155), R=0.018, r=0.008, segs_u=7, segs_v=4, axis=(0, 0, 1), col="#5064b4")

    # 6. Sweeping Curved Blue Flame Hair Volume (dense sculpted flame mass + curling tips, Y = 1.26 to 1.55)
    # Sculpted icy-blue flame hair base dome hugging crown & back of head so no bald gaps!
    m.add_ellipsoid(
        center=(0.0, 1.32, -0.03),
        radii=(0.175, 0.125, 0.155),
        segs=10,
        rings=5,
        col_fn=lambda i, j, th, p, n: HAIR_PALE if i >= 3 else (HAIR_MID if j % 2 == 0 else HAIR_DEEP),
    )
    # Sweeping curved flame locks curling organically UP & slightly to the left (-X)!
    hair_tongues = [
        ([[0.01, 1.36, 0.02], [-0.03, 1.47, 0.01], [-0.08, 1.55, -0.02]], [0.12, 0.085, 0.014], 0.25),
        ([[-0.08, 1.34, 0.03], [-0.16, 1.44, 0.01], [-0.21, 1.52, -0.02]], [0.10, 0.075, 0.012], -0.2),
        ([[0.09, 1.35, 0.02], [0.15, 1.45, 0.00], [0.12, 1.53, -0.03]], [0.10, 0.075, 0.012], 0.2),
        ([[-0.14, 1.29, 0.01], [-0.22, 1.36, -0.01], [-0.24, 1.44, -0.04]], [0.09, 0.068, 0.012], 0.2),
        ([[0.14, 1.29, 0.01], [0.22, 1.36, -0.02], [0.20, 1.44, -0.04]], [0.09, 0.068, 0.012], -0.2),
        ([[0.0, 1.33, -0.08], [-0.03, 1.44, -0.14], [-0.06, 1.52, -0.14]], [0.12, 0.085, 0.014], 0.15),
        ([[-0.10, 1.28, -0.07], [-0.17, 1.38, -0.13], [-0.19, 1.46, -0.13]], [0.10, 0.072, 0.012], -0.15),
        ([[0.10, 1.28, -0.07], [0.16, 1.38, -0.13], [0.14, 1.46, -0.13]], [0.10, 0.072, 0.012], 0.15),
    ]
    for idx, (hpts, hw, tw) in enumerate(hair_tongues):
        cm = HAIR_PALE if idx % 2 == 0 else HAIR_MID
        ce = HAIR_MID if idx % 2 == 0 else HAIR_DEEP
        m.add_blade(hpts, hw, [0.052, 0.038, 0.010], col_mid=cm, col_edge=ce, col_tip=WHITE, up_hint=(0, 0, 1), twist=tw)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_isolde()
    mesh.export_glb(root / "isolde_coldfire.glb", target_h=1.55, max_w=1.04, max_d=0.54, max_tris=2600)
