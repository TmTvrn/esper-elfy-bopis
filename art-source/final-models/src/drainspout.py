"""Generator for art-source/final-models/drainspout.glb (Agent 3 · Water & Goo).

Round 2 polish: asymmetric breaking wave crest with sculpted ocean-blue swell visible beneath
chunky irregular white sea-foam brow & curling wave peaks (no flat white helmet cap!),
more fluid organic curved limbs & lively crouching laugh.
Target: <= 1.67 x 1.50 x 1.16 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/wave_sprite.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_drainspout() -> MeshBuilder:
    m = MeshBuilder("drainspout")

    WATER_DEEP = "#0a5ea4"
    WATER_MID = "#1e96dc"
    WATER_BRIGHT = "#58c8fa"
    WATER_PALE = "#b8eeff"
    MOUTH_CAVITY = "#072b50"
    TONGUE_MID = "#3cb4ec"
    WHITE = "#ffffff"

    # 1. Puddle Feet & Upturned Ankle Splashes (grounded at Y = 0)
    feet = [(-0.35, 0.08), (0.34, -0.02)]
    for fx, fz in feet:
        m.add_lathe(
            [(0.23, 0.0), (0.25, 0.028), (0.20, 0.048), (0.14, 0.036)],
            center=(fx, 0.0, fz),
            segs=10,
            r_mod=lambda th, i, r, y: r * (1.0 + 0.10 * math.sin(5.0 * th)),
            col_fn=lambda i, j, th, p, n: WHITE if i == 1 else (WATER_PALE if i == 2 else WATER_MID),
        )
        for k in range(5):
            ang = 2.0 * math.pi * k / 5.0 + 0.3
            dx, dz = math.sin(ang), math.cos(ang)
            m.add_blade(
                [[fx + 0.11 * dx, 0.04, fz + 0.11 * dz], [fx + 0.19 * dx, 0.14, fz + 0.19 * dz], [fx + 0.24 * dx, 0.23, fz + 0.24 * dz]],
                [0.055, 0.048, 0.012],
                [0.024, 0.020, 0.008],
                WATER_PALE,
                WATER_BRIGHT,
                col_tip=WHITE,
                up_hint=(dx, 0.3, dz),
            )

    # 2. Fluid Swirling Legs & Dynamic Asymmetric Breaking Wave Body/Head (Y = 0.06 to 1.48)
    for sx, (fx, fz) in [(-1.0, feet[0]), (1.0, feet[1])]:
        leg_pts = catmull_rom([[fx, 0.05, fz], [fx * 1.05, 0.26, fz + 0.04], [sx * 0.22, 0.44, -0.03], [sx * 0.08, 0.54, -0.10]], samples_per_seg=2)
        m.add_tube(
            leg_pts,
            [0.108, 0.100, 0.115, 0.130],
            segs=7,
            cap0=False,
            cap1=False,
            col_fn=lambda i, j, th, p, n: WATER_PALE if n[2] > 0.55 else (WATER_MID if j % 2 == 0 else WATER_DEEP),
        )

    # Sweeping C-curve Ocean Wave Spine: rich ocean blue body arching up & curling asymmetrically over brow!
    wave_ctrl = [
        [0.0, 0.44, -0.08],
        [-0.02, 0.68, -0.22],
        [-0.03, 0.96, -0.26],
        [-0.02, 1.24, -0.14],
        [0.0, 1.38, 0.08],
        [0.02, 1.32, 0.30],
        [0.04, 1.18, 0.39],
    ]
    wave_pts = catmull_rom(wave_ctrl, samples_per_seg=2)
    wave_rx = [0.22, 0.24, 0.30, 0.38, 0.42, 0.39, 0.28]
    wave_rz = [0.17, 0.20, 0.24, 0.24, 0.19, 0.13, 0.07]
    xs = np.linspace(0, 1, len(wave_rx))
    ts = np.linspace(0, 1, len(wave_pts))
    wave_radii = [(float(np.interp(t, xs, wave_rx)), float(np.interp(t, xs, wave_rz))) for t in ts]

    def wave_col(seg_i: int, j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        # Keep the top arch RICH TRANSLUCENT OCEAN BLUE (mid -> bright -> pale edge),
        # saving WHITE for the actual sculpted breaking sea-foam brow & peaks!
        if seg_i >= len(wave_pts) - 3 and nrm[2] > 0.45:
            return WHITE
        if nrm[1] > 0.65:
            return WATER_PALE if seg_i % 2 == 0 else WATER_BRIGHT
        if nrm[2] > 0.35:
            return WATER_BRIGHT if j % 2 == 0 else WATER_MID
        return WATER_MID if j % 2 == 0 else WATER_DEEP

    m.add_tube(wave_pts, wave_radii, segs=10, col_fn=wave_col, cap0=True, cap1=True)

    # Dynamic Asymmetric Breaking Wave Crest Blades & Curling Foam Tendrils (like wave_sprite.jpg!)
    crest_curls = [
        # Sweeping left-curling dramatic crest peak (-X)!
        ([[-0.18, 1.28, 0.12], [-0.38, 1.34, 0.14], [-0.52, 1.20, 0.18], [-0.46, 1.04, 0.24]], [0.16, 0.17, 0.12, 0.03], WATER_PALE, WATER_BRIGHT),
        # Central breaking splash peak rising to Y = 1.50!
        ([[0.0, 1.34, 0.06], [-0.04, 1.44, 0.14], [0.02, 1.50, 0.24]], [0.18, 0.15, 0.024], WHITE, WATER_PALE),
        # Right curling foam spray (+X)
        ([[0.20, 1.26, 0.14], [0.38, 1.30, 0.18], [0.48, 1.16, 0.22], [0.42, 1.02, 0.26]], [0.15, 0.14, 0.10, 0.024], WATER_PALE, WATER_BRIGHT),
    ]
    for cpts, cw, cm, ce in crest_curls:
        m.add_blade(cpts, cw, [0.065, 0.055, 0.042, 0.014], cm, ce, col_tip=WHITE, up_hint=(0, 0, 1))

    # Irregular Chunky Sculpted White Sea-Foam Brow Clusters (organic wave foam edge, NOT a smooth dome!)
    foam_brow = [
        (-0.34, 1.19, 0.31, 0.088),
        (-0.20, 1.25, 0.38, 0.095),
        (-0.04, 1.28, 0.42, 0.100),
        (0.14, 1.26, 0.40, 0.094),
        (0.28, 1.20, 0.34, 0.088),
        # Asymmetric foamy bumps along the upper breaking ridge
        (-0.24, 1.36, 0.22, 0.082),
        (0.06, 1.41, 0.22, 0.088),
        (0.24, 1.34, 0.22, 0.078),
    ]
    for idx, (fx, fy, fz, fr) in enumerate(foam_brow):
        m.add_gem(
            center=(fx, fy, fz),
            radii=(fr, fr * 0.72, fr * 0.76),
            sides=6,
            rot=(idx * 0.3, idx * 0.5, idx * 0.2),
            col_top=WHITE,
            col_mid=WHITE,
            col_bot=WATER_PALE,
            glint_side=None,
        )

    # 3. Expressive Face nestled inside the breaking wave (+Z): Huge Round Water Eyes + Wide Open Laugh!
    m.add_ellipsoid(
        center=(0.0, 0.90, 0.12),
        radii=(0.28, 0.24, 0.22),
        segs=10,
        rings=6,
        col_fn=lambda i, j, th, p, n: WATER_BRIGHT if n[2] > 0.3 else (WATER_MID if j % 2 == 0 else WATER_DEEP),
    )
    m.add_ellipsoid(center=(0.0, 0.85, 0.25), radii=(0.205, 0.155, 0.115), segs=10, rings=5, col=MOUTH_CAVITY)
    upper_lip = [[-0.22, 0.94, 0.28], [-0.11, 0.99, 0.35], [0.0, 0.97, 0.37], [0.11, 0.99, 0.35], [0.22, 0.94, 0.28]]
    m.add_tube(upper_lip, [0.034, 0.040, 0.038, 0.040, 0.034], segs=6, col=WHITE)
    lower_lip = [[-0.21, 0.91, 0.28], [-0.13, 0.76, 0.34], [0.0, 0.70, 0.365], [0.13, 0.76, 0.34], [0.21, 0.91, 0.28]]
    m.add_tube(lower_lip, [0.030, 0.036, 0.040, 0.036, 0.030], segs=6, col=WHITE)
    m.add_ellipsoid(center=(0.0, 0.77, 0.31), radii=(0.115, 0.055, 0.075), segs=8, rings=4, rot=(0.35, 0.0, 0.0), col=TONGUE_MID)

    # Two HUGE Round Bubbly Water Eyes!
    for sx in (-1.0, 1.0):
        m.add_eye(
            center=(sx * 0.135, 1.055, 0.325),
            normal_dir=(sx * 0.22, 0.08, 0.97),
            radius=0.098,
            iris_col="#58c8ff",
            pupil_col="#0a2038",
            sclera_col="#ccf4ff",
            glint_col=WHITE,
            glow_iris=True,
            bulge=0.68,
            segs=10,
        )

    # 4. Swirling Curved Liquid Arms & Sculpted Splash Hands!
    for sx in (-1.0, 1.0):
        arm_y_end = 0.76 if sx < 0 else 0.70
        arm_pts = catmull_rom([
            [sx * 0.22, 0.78, -0.04],
            [sx * 0.42, 0.84, 0.04],
            [sx * 0.62, arm_y_end, 0.12],
        ], samples_per_seg=2)
        m.add_tube(
            arm_pts,
            [0.098, 0.082, 0.078],
            segs=7,
            cap0=False,
            col_fn=lambda i, j, th, p, n: WATER_PALE if n[1] > 0.5 else (WATER_BRIGHT if j % 2 == 0 else WATER_MID),
        )
        hx, hy, hz = sx * 0.63, arm_y_end, 0.12
        m.add_ellipsoid(center=(hx, hy, hz), radii=(0.078, 0.072, 0.064), segs=7, rings=4, col=WATER_BRIGHT)
        for dx, dy, dz in [(sx * 0.14, 0.11, 0.04), (sx * 0.18, 0.03, 0.06), (sx * 0.16, -0.08, 0.04), (sx * 0.09, -0.14, 0.02)]:
            f_end = [hx + dx, hy + dy, hz + dz]
            m.add_tube([[hx, hy, hz], [hx + dx * 0.55, hy + dy * 0.55 + 0.02, hz + dz * 0.55], f_end], [0.030, 0.024, 0.018], segs=5, cap0=False, col=WATER_PALE)
            m.add_gem(center=f_end, radii=(0.026, 0.026, 0.026), sides=6, col_top=WHITE, col_mid=WATER_PALE, col_bot=WATER_MID, glint_side=None)

    # 5. Close-orbiting faceted splash drops near crest & hands
    for pos, rad, rot in [
        ((-0.56, 1.24, 0.18), (0.044, 0.066, 0.044), (0, 0, 0.45)),
        ((0.50, 1.30, 0.18), (0.036, 0.054, 0.036), (0, 0, -0.4)),
        ((-0.74, 0.58, 0.14), (0.032, 0.046, 0.032), (0, 0, 0.3)),
        ((0.74, 0.54, 0.14), (0.032, 0.046, 0.032), (0, 0, -0.3)),
    ]:
        m.add_gem(center=pos, radii=rad, sides=6, rot=rot, col_top=WATER_PALE, col_mid=WATER_BRIGHT, col_bot=WATER_DEEP, glint_side=0, glint_col=WHITE)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_drainspout()
    mesh.export_glb(root / "drainspout.glb", target_h=1.50, max_w=1.67, max_d=1.16, max_tris=2400)
