"""Generator for art-source/final-models/tidebauble.glb (Agent 3 · Water & Goo).

Round 2 polish: richer solid-lit amber marble eyes with dark pupil & crisp glowing highlight
(no washed-out flat glow), smooth rounded cobalt belly bead, bolder frosted sea-glass rims.
Target: <= 1.00 x 1.30 x 1.39 m, <= 2600 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/tidebauble.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_tidebauble() -> MeshBuilder:
    m = MeshBuilder("tidebauble")

    BODY_DEEP = "#5298b6"
    BODY_MID = "#7ac0d8"
    BODY_PALE = "#b6e6f2"
    SNOUT_MID = "#54c2b2"
    SNOUT_RIM = "#b4f6ea"
    SNOUT_HOLE = "#0e2c34"
    GLASS_DEEP = "#4eac92"
    GLASS_MID = "#7cd8be"
    GLASS_EDGE = "#ccf8ea"
    AMBER_DEEP = "#a64c06"
    AMBER_MID = "#e48810"
    AMBER_BRIGHT = "#ffcb38"
    COBALT_DEEP = "#1a3094"
    COBALT_MID = "#3052dc"
    COBALT_LIGHT = "#6c8cff"
    WEED_DARK = "#506e16"
    WEED_MID = "#7ca226"
    WEED_LIGHT = "#a8cc44"
    BARN_PALE = "#e8ded4"
    BARN_STRIPE = "#a67a78"
    BARN_HOLE = "#241e22"
    WHITE = "#ffffff"

    # 1. Four sturdy Cobalt Sea-Glass Feet + smooth rounded Cobalt Belly Bead underneath (Y = 0)
    legs = [
        (-0.26, 0.25, 0.08, -0.06),
        (0.26, 0.25, -0.08, -0.06),
        (-0.26, -0.32, 0.08, 0.08),
        (0.26, -0.32, -0.08, 0.08),
    ]
    for lx, lz, rz_tilt, rx_tilt in legs:
        m.add_lathe(
            [(0.115, 0.0), (0.138, 0.06), (0.145, 0.28), (0.140, 0.42)],
            center=(lx, 0.0, lz),
            segs=8,
            rot=(rx_tilt, 0.0, rz_tilt),
            col_fn=lambda i, j, th, p, n: COBALT_LIGHT if (i == 0 or j in (0, 1)) else (COBALT_MID if j % 2 == 0 else COBALT_DEEP),
        )
    # Smooth rounded cobalt sea-glass bead tucked under front belly (no sharp bottom spike!)
    m.add_ellipsoid(
        center=(0.0, 0.24, 0.26),
        radii=(0.085, 0.064, 0.085),
        segs=8,
        rings=4,
        col_fn=lambda i, j, th, p, n: COBALT_LIGHT if i >= 2 else COBALT_DEEP,
    )

    # 2. Main Frosted Blue-Aqua Sea-Glass Body (Y = 0.25 to 1.06)
    def body_deform(p: np.ndarray, phi: float, th: float) -> np.ndarray:
        x, y, z = p
        if y < 0:
            y *= 0.85
        if z < 0:
            x *= 1.06
        return np.array([x, y, z])

    m.add_ellipsoid(
        center=(0.0, 0.68, -0.04),
        radii=(0.41, 0.40, 0.50),
        segs=14,
        rings=8,
        deform=body_deform,
        col_fn=lambda i, j, th, p, n: BODY_PALE if (n[1] > 0.45 or p[2] > 0.28) else (BODY_MID if (i + j) % 2 == 0 else BODY_DEEP),
    )

    # 3. Bottle-Neck Snout with a REAL Hollow Hole facing +Z!
    m.add_hollow_cyl(
        center=(0.0, 0.54, 0.36),
        axis=(0.0, -0.14, 0.99),
        r_out0=0.175,
        r_out1=0.145,
        r_in0=0.075,
        r_in1=0.092,
        length=0.29,
        segs=12,
        col_out=SNOUT_MID,
        col_rim=SNOUT_RIM,
        col_in=SNOUT_HOLE,
        lip_flare=0.056,
        close_back=True,
    )
    m.add_gem(center=(0.0, 0.65, 0.66), radii=(0.052, 0.022, 0.022), sides=4, col_top=WHITE, col_mid=SNOUT_RIM, col_bot=SNOUT_RIM, glint_side=None)

    # 4. Big Glossy Amber Marble Eyes: solid-lit deep-to-bright amber dome + crisp dark pupil + glowing glint!
    for sx in (-1.0, 1.0):
        m.add_ellipsoid(
            center=(sx * 0.285, 0.69, 0.31),
            radii=(0.115, 0.118, 0.115),
            segs=10,
            rings=6,
            col_fn=lambda i, j, th, p, n: AMBER_BRIGHT if (i == 3 and n[1] > 0.1) else (AMBER_MID if i >= 2 else AMBER_DEEP),
        )
        # Expressive amber eye iris + bold dark-umber pupil + crisp glowing white glint!
        m.add_eye(
            center=(sx * 0.33, 0.70, 0.368),
            normal_dir=(sx * 0.48, 0.06, 0.87),
            radius=0.076,
            iris_col=AMBER_BRIGHT,
            pupil_col="#3a1604",
            sclera_col=AMBER_MID,
            glint_col=WHITE,
            glow_iris=False,
            bulge=0.42,
            segs=8,
        )

    # 5. Overlapping Frosted Sea-Glass Armor Plates on Back, Top, Sides & Rear!
    def add_glass_plate(center, radii, rot, col_mid, col_edge, col_deep):
        m.add_ellipsoid(
            center=center,
            radii=radii,
            segs=8,
            rings=4,
            rot=rot,
            col_fn=lambda i, j, th, p, n: col_edge if (i == 2 or n[1] > 0.62) else (col_mid if i >= 1 else col_deep),
        )

    green_plates = [
        ((0.0, 1.11, -0.04), (0.28, 0.115, 0.26), (0.12, 0.0, 0.0)),
        ((-0.15, 1.01, 0.18), (0.25, 0.10, 0.22), (0.42, -0.25, 0.32)),
        ((0.16, 1.00, 0.17), (0.24, 0.10, 0.21), (0.42, 0.25, -0.32)),
        ((-0.32, 0.86, -0.02), (0.165, 0.115, 0.26), (0.05, 0.0, 0.78)),
        ((0.32, 0.86, -0.02), (0.165, 0.115, 0.26), (0.05, 0.0, -0.78)),
        ((0.0, 1.02, -0.31), (0.29, 0.115, 0.25), (-0.42, 0.0, 0.0)),
        ((-0.24, 0.80, -0.36), (0.21, 0.125, 0.22), (-0.52, -0.35, 0.52)),
        ((0.24, 0.80, -0.36), (0.21, 0.125, 0.22), (-0.52, 0.35, -0.52)),
        ((0.0, 0.65, -0.52), (0.27, 0.20, 0.115), (-0.15, 0.0, 0.0)),
    ]
    for c, r, rt in green_plates:
        add_glass_plate(c, r, rt, GLASS_MID, GLASS_EDGE, GLASS_DEEP)

    amber_plates = [
        ((0.39, 0.59, 0.02), (0.088, 0.16, 0.19), (0.05, 0.15, -0.22)),
        ((-0.39, 0.59, 0.02), (0.088, 0.16, 0.19), (0.05, -0.15, 0.22)),
        ((0.33, 0.44, 0.22), (0.078, 0.098, 0.14), (0.2, 0.4, -0.25)),
        ((-0.33, 0.44, 0.22), (0.078, 0.098, 0.14), (0.2, -0.4, 0.25)),
    ]
    for c, r, rt in amber_plates:
        add_glass_plate(c, r, rt, AMBER_MID, AMBER_BRIGHT, AMBER_DEEP)

    # 6. Clusters of Volcano Barnacles on crown, flanks & rear
    barnacles = [
        ((-0.07, 1.19, 0.08), (-0.25, 0.92, 0.28), 0.082, 0.075),
        ((0.08, 1.18, 0.14), (0.18, 0.90, 0.38), 0.074, 0.068),
        ((-0.34, 0.94, 0.22), (-0.75, 0.55, 0.36), 0.064, 0.056),
        ((0.38, 0.72, -0.22), (0.85, 0.30, -0.42), 0.068, 0.060),
        ((0.35, 0.54, 0.18), (0.80, 0.18, 0.56), 0.058, 0.052),
        ((-0.32, 0.72, -0.34), (-0.72, 0.28, -0.64), 0.066, 0.058),
    ]
    for pos, nrm, rad, ht in barnacles:
        m.add_barnacle(pos, nrm, radius=rad, height=ht, col_shell=BARN_PALE, col_stripe=BARN_STRIPE, col_hole=BARN_HOLE, sides=6)

    # 7. Lush Strand of Olive Seaweed draping over +X flank & down the back
    weed_main = catmull_rom(
        [[0.02, 1.21, 0.06], [0.22, 1.13, -0.02], [0.39, 0.94, -0.12], [0.44, 0.70, -0.26], [0.40, 0.42, -0.42]],
        samples_per_seg=2,
    )
    m.add_blade(weed_main, [0.05, 0.095, 0.11, 0.085, 0.02], [0.028, 0.032, 0.030, 0.024, 0.012], WEED_LIGHT, WEED_MID, col_tip=WEED_DARK, up_hint=(1, 0.4, 0))
    weed_fork = [[0.14, 1.16, 0.03], [0.31, 1.02, 0.08], [0.43, 0.80, 0.04], [0.45, 0.62, -0.04]]
    m.add_blade(weed_fork, [0.045, 0.085, 0.075, 0.018], [0.024, 0.028, 0.022, 0.010], WEED_LIGHT, WEED_MID, col_tip=WEED_DARK, up_hint=(1, 0.2, 0.4))

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_tidebauble()
    mesh.export_glb(root / "tidebauble.glb", target_h=1.30, max_w=1.00, max_d=1.39, max_tris=2600)
