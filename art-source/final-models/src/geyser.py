"""Generator for art-source/final-models/geyser.glb (Agent 3 · Water & Goo).

Round 2 polish: richer ochre-gold reed contrast in grayscale, happier curved grin,
natural falling droplet arc beside the raised fist, fuller stepped mineral terraces.
Target: <= 1.33 x 1.50 x 1.18 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/geyser.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_geyser() -> MeshBuilder:
    m = MeshBuilder("geyser")

    ROCK_RIM = "#f7f0e4"      # pale travertine rim (pops on dark Pipe Row ground)
    ROCK_LIGHT = "#e9dcc8"    # clean face & upper stone
    ROCK_MID = "#d0bea2"      # stone body
    ROCK_SHADE = "#b09a7c"    # shaded flutes
    STAIN_ORG = "#d86424"     # iron-orange mineral stain (lower terraces & back ONLY, never on face)
    STAIN_YEL = "#e09e34"     # sulfur-ochre mineral stain
    POOL_DEEP = "#1076a6"     # deep pool core
    POOL_MID = "#22b2e0"      # bright hot-spring aqua
    POOL_FOAM = "#b6f2ff"     # sparkling pale edge
    VENT_DARK = "#1a303a"     # volcanic vent hole at top center
    WATER_DEEP = "#148cc4"
    WATER_MID = "#44cef2"
    WATER_PALE = "#c4f6ff"
    WHITE = "#ffffff"
    REED_LIGHT = "#dfa848"    # warmer/deeper ochre-gold so grayscale separates from cream stone!
    REED_MID = "#c2882c"
    REED_DARK = "#98661c"
    LACE_BROWN = "#4c2814"
    CORD_BROWN = "#6c3e1e"
    STONE_LIGHT = "#969ea6"
    STONE_DARK = "#666e76"
    CHEEK_ROSY = "#e06c52"
    MOUTH_DARK = "#162b38"

    def add_terrace_slab(
        cy: float,
        h: float,
        rx: float,
        rz: float,
        segs: int = 14,
        lobes: int = 7,
        lobe_amp: float = 0.085,
        pool_inset: float = 0.16,
        stain: bool = True,
        cx: float = 0.0,
        cz: float = 0.0,
        cap_bot: bool = True,
    ) -> None:
        prof = [
            (0.84, 0.0),
            (0.99, h * 0.78),
            (1.03, h),
            (1.0 - pool_inset, h),
            (1.0 - pool_inset * 1.15, h * 0.87),
        ]

        def r_mod(th: float, idx: int, r: float, _y: float) -> float:
            wave = 1.0 + lobe_amp * math.sin(lobes * th + cy * 7.0)
            if idx >= 3:
                wave = 1.0 + lobe_amp * 0.45 * math.sin(lobes * th + cy * 7.0)
            return r * wave

        def col_fn(ring_i: int, seg_j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
            if ring_i == -1:
                return ROCK_SHADE
            if ring_i == len(prof) - 1:
                return POOL_MID if seg_j % 2 == 0 else POOL_DEEP
            if ring_i == 3:
                return POOL_FOAM
            if ring_i in (1, 2):
                return ROCK_RIM
            if stain:
                s = math.sin(th * 3.0 + cy * 5.0)
                if seg_j % 4 == 1 and s > -0.15:
                    return STAIN_ORG
                if seg_j % 4 == 2 and s > 0.1:
                    return STAIN_YEL
            return ROCK_LIGHT if seg_j % 2 == 0 else ROCK_MID

        m.add_lathe(
            prof,
            center=(cx, cy, cz),
            segs=segs,
            r_mod=r_mod,
            col_fn=col_fn,
            scale=(rx, 1.0, rz),
            cap_bot=cap_bot,
            cap_top=True,
        )

    # 1. Wide scalloped feet (Y = 0.00 to 0.27)
    for sx in (-1.0, 1.0):
        fx = sx * 0.29
        fz = 0.04 if sx < 0 else -0.02
        add_terrace_slab(0.0, 0.155, 0.25, 0.27, segs=10, lobes=5, lobe_amp=0.10, pool_inset=0.22, stain=True, cx=fx, cz=fz)
        m.add_lathe(
            [(0.175, 0.0), (0.205, 0.20)],
            center=(fx * 0.88, 0.13, fz * 0.6),
            segs=8,
            cap_bot=False,
            cap_top=False,
            col_fn=lambda i, j, th, p, n: STAIN_ORG if j == 2 else (ROCK_LIGHT if j % 2 == 0 else ROCK_MID),
        )

    # 2. Lower & upper belly terraces (wider, richer stepped pools, Y = 0.27 to 0.75)
    add_terrace_slab(0.27, 0.25, 0.48, 0.41, segs=14, lobes=7, lobe_amp=0.08, pool_inset=0.18, stain=True)
    add_terrace_slab(0.50, 0.24, 0.43, 0.36, segs=14, lobes=7, lobe_amp=0.075, pool_inset=0.20, stain=True, cap_bot=False)

    # 3. Waist cord with 7 smooth rounded hanging river stones (front, sides & back)
    n_cord = 14
    cord_pts = [
        [0.495 * math.sin(2 * math.pi * j / n_cord), 0.45 - 0.048 * math.cos(2 * math.pi * j / n_cord), 0.425 * math.cos(2 * math.pi * j / n_cord)]
        for j in range(n_cord)
    ]
    m.add_tube(cord_pts, 0.021, segs=4, col=CORD_BROWN, closed=True)

    for th in [-0.74, -0.37, 0.0, 0.37, 0.74, 2.25, -2.25]:
        dip = -0.048 * math.cos(th)
        sx, sy, sz = 0.515 * math.sin(th), 0.45 + dip, 0.445 * math.cos(th)
        m.add_tube([[sx * 0.96, sy + 0.02, sz * 0.96], [sx, sy - 0.038, sz]], 0.011, segs=4, col=CORD_BROWN, cap0=False, cap1=False)
        # Smooth rounded pebble shape (2-ring lathe)
        m.add_lathe(
            [(0.026, -0.052), (0.046, -0.018), (0.044, 0.022), (0.022, 0.052)],
            center=(sx, sy - 0.078, sz),
            segs=5,
            scale=(1.0, 1.0, 0.78),
            rot=(0.0, th, 0.0),
            col_fn=lambda i, j, a, p, n: STONE_LIGHT if i >= 1 else STONE_DARK,
        )

    # 4. Warm Golden Woven Reed Collar (Y = 0.69 to 0.92), open V-front with dark cross-lacing
    n_panels = 13
    for idx in range(n_panels):
        th = 2.0 * math.pi * (idx + 0.5) / n_panels
        th_n = (th + math.pi) % (2.0 * math.pi) - math.pi
        if abs(th_n) < 0.25:
            continue
        dth = 2.0 * math.pi / n_panels * 0.46
        r_top_x, r_top_z = 0.31, 0.28
        r_bot_x, r_bot_z = 0.48, 0.42
        y_top, y_bot = 0.915, 0.685
        if 0.7 < th_n < 2.1:
            y_bot, r_bot_x = 0.75, 0.44

        def ppt(a: float, rx: float, rz: float, y: float, t: float) -> np.ndarray:
            return np.array([(rx + t) * math.sin(a), y, (rz + t) * math.cos(a)])

        a0, a1 = th - dth, th + dth
        c_out = REED_LIGHT if idx % 3 == 0 else (REED_MID if idx % 3 == 1 else REED_DARK)
        p_t0, p_t1 = ppt(a0, r_top_x, r_top_z, y_top, 0.015), ppt(a1, r_top_x, r_top_z, y_top, 0.015)
        p_b0, p_b1 = ppt(a0, r_bot_x, r_bot_z, y_bot, 0.017), ppt(a1, r_bot_x, r_bot_z, y_bot, 0.017)
        q_t0, q_t1 = ppt(a0, r_top_x, r_top_z, y_top, -0.015), ppt(a1, r_top_x, r_top_z, y_top, -0.015)
        q_b0, q_b1 = ppt(a0, r_bot_x, r_bot_z, y_bot, -0.017), ppt(a1, r_bot_x, r_bot_z, y_bot, -0.017)
        m.add_quad(p_b0, p_b1, p_t1, p_t0, c_out)
        m.add_quad(q_b1, q_b0, q_t0, q_t1, REED_DARK)
        m.add_quad(p_t0, p_t1, q_t1, q_t0, REED_LIGHT)
        m.add_quad(q_b0, q_b1, p_b1, p_b0, REED_DARK)
        m.add_quad(q_b0, p_b0, p_t0, q_t0, REED_MID)
        m.add_quad(p_b1, q_b1, q_t1, p_t1, REED_MID)

    for row in range(3):
        y_a = 0.875 - row * 0.055
        y_b = y_a - 0.048
        r_a = 0.35 + row * 0.04
        r_b = 0.35 + (row + 1) * 0.04
        xa, za = r_a * math.sin(0.24), r_a * math.cos(0.24) + 0.015
        xb, zb = r_b * math.sin(0.24), r_b * math.cos(0.24) + 0.015
        m.add_tube([[-xa, y_a, za], [xb, y_b, zb]], 0.012, segs=4, col=LACE_BROWN, cap0=False, cap1=False)
        m.add_tube([[xa, y_a, za], [-xb, y_b, zb]], 0.012, segs=4, col=LACE_BROWN, cap0=False, cap1=False)

    # 5. Arms, shoulder terrace, reed cuffs, and chunky fists
    add_terrace_slab(0.60, 0.14, 0.17, 0.16, segs=8, lobes=4, lobe_amp=0.06, pool_inset=0.22, stain=True, cx=-0.47, cz=0.04)
    r_arm = catmull_rom([[-0.36, 0.78, 0.02], [-0.49, 0.69, 0.12], [-0.44, 0.65, 0.30]], samples_per_seg=2)
    m.add_tube(r_arm, [0.10, 0.095, 0.088], segs=6, col=ROCK_LIGHT, cap0=False)
    m.add_torus(center=(-0.45, 0.66, 0.24), R=0.096, r=0.026, segs_u=8, segs_v=4, axis=(0.2, -0.1, 0.95), col=REED_MID)
    m.add_ellipsoid(center=(-0.41, 0.65, 0.35), radii=(0.105, 0.096, 0.096), segs=8, rings=5, col=ROCK_RIM)
    m.add_ellipsoid(center=(-0.35, 0.71, 0.36), radii=(0.048, 0.042, 0.055), segs=6, rings=4, col=ROCK_LIGHT)

    l_arm = catmull_rom([[0.35, 0.78, 0.02], [0.50, 0.80, 0.07], [0.55, 0.92, 0.11]], samples_per_seg=2)
    m.add_tube(l_arm, [0.10, 0.092, 0.084], segs=6, col=ROCK_LIGHT, cap0=False)
    m.add_torus(center=(0.53, 0.85, 0.09), R=0.094, r=0.026, segs_u=8, segs_v=4, axis=(0.35, 0.9, 0.2), col=REED_MID)
    m.add_ellipsoid(center=(0.56, 0.97, 0.12), radii=(0.096, 0.10, 0.094), segs=8, rings=5, col=ROCK_RIM)
    m.add_ellipsoid(center=(0.49, 0.98, 0.17), radii=(0.042, 0.052, 0.045), segs=6, rings=4, col=ROCK_LIGHT)

    # 6. Head bowl (Y = 0.88 to 1.18) — CLEAN pale face on +Z (NO mineral stains on face!)
    head_prof = [
        (0.28, 0.0),
        (0.35, 0.12),
        (0.37, 0.26),
        (0.38, 0.295),
        (0.30, 0.285),
        (0.24, 0.248),
        (0.085, 0.238),
    ]

    def head_r_mod(th: float, idx: int, r: float, _y: float) -> float:
        front_factor = max(0.0, math.cos(th))
        wave = 1.0 + 0.055 * (1.0 - 0.65 * front_factor) * math.sin(8.0 * th)
        if idx in (2, 3) and front_factor > 0.3:
            wave *= 1.0 + 0.035 * front_factor
        return r * wave

    def head_col(ring_i: int, seg_j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        th_n = (th + math.pi) % (2.0 * math.pi) - math.pi
        if ring_i == -1:
            return ROCK_MID
        if ring_i == len(head_prof) - 1:
            return VENT_DARK
        if ring_i == 5:
            return POOL_DEEP if seg_j % 2 == 0 else POOL_MID
        if ring_i == 4:
            return POOL_FOAM
        if ring_i in (2, 3):
            return ROCK_RIM
        if abs(th_n) < 1.15:
            return ROCK_RIM if ring_i == 1 else ROCK_LIGHT
        if seg_j % 4 == 0:
            return STAIN_ORG
        if seg_j % 4 == 1:
            return STAIN_YEL
        return ROCK_LIGHT if seg_j % 2 == 0 else ROCK_MID

    m.add_lathe(
        head_prof,
        center=(0.0, 0.88, 0.0),
        segs=16,
        r_mod=head_r_mod,
        col_fn=head_col,
        scale=(1.04, 1.0, 0.94),
        cap_bot=False,
        cap_top=True,
    )

    # 7. Expressive Happy Face (zero stain clutter, arched grin, blushing cheeks, bright eyes!)
    for sx in (-1.0, 1.0):
        m.add_tube(
            [[sx * 0.07, 1.10, 0.345], [sx * 0.145, 1.132, 0.34], [sx * 0.215, 1.09, 0.295]],
            [0.024, 0.030, 0.022],
            segs=5,
            col=ROCK_RIM,
        )
        m.add_eye(
            center=(sx * 0.138, 1.058, 0.33),
            normal_dir=(sx * 0.30, 0.06, 0.95),
            radius=0.058,
            iris_col="#28b8f0",
            pupil_col="#0c1824",
            sclera_col="#eef8ff",
            glint_col=WHITE,
            glow_iris=True,
            bulge=0.46,
            segs=8,
        )
        m.add_gem(
            center=(sx * 0.205, 0.99, 0.296),
            radii=(0.068, 0.044, 0.032),
            sides=6,
            rot=(0.0, sx * 0.45, -sx * 0.15),
            col_top=CHEEK_ROSY,
            col_mid=CHEEK_ROSY,
            col_bot=CHEEK_ROSY,
            glint_side=None,
        )
        m.add_gem(
            center=(sx * 0.028, 1.048, 0.355),
            radii=(0.016, 0.018, 0.015),
            sides=5,
            col_top=MOUTH_DARK,
            col_mid=MOUTH_DARK,
            col_bot=MOUTH_DARK,
            glint_side=None,
        )

    # Joyful curved upturned grin + chin rim + clean sparkling mouth cascade
    m.add_tube([[-0.115, 1.01, 0.326], [-0.055, 0.975, 0.356], [0.0, 0.962, 0.365], [0.055, 0.975, 0.356], [0.115, 1.01, 0.326]], [0.018, 0.030, 0.034, 0.030, 0.018], segs=5, col=MOUTH_DARK)
    m.add_tube([[-0.115, 0.968, 0.325], [0.0, 0.928, 0.362], [0.115, 0.968, 0.325]], [0.020, 0.026, 0.020], segs=5, col=ROCK_RIM)
    spill_pts = [[0.0, 0.958, 0.360], [0.0, 0.885, 0.402], [0.0, 0.775, 0.418], [0.0, 0.675, 0.412]]
    m.add_blade(spill_pts, [0.082, 0.105, 0.112, 0.088], [0.026, 0.030, 0.028, 0.022], WATER_MID, WATER_PALE, col_tip=WHITE, up_hint=(0, 0, 1))

    # 8. Dynamic Arched Geyser Water Jet erupting from top pool toward +X, tapering cleanly into falling droplets!
    jet_pts = catmull_rom(
        [[0.0, 1.11, 0.0], [0.06, 1.29, 0.02], [0.22, 1.44, 0.05], [0.40, 1.46, 0.08], [0.51, 1.38, 0.10]],
        samples_per_seg=2,
    )
    jet_r = [0.058, 0.076, 0.092, 0.096, 0.082, 0.055, 0.022]

    def jet_col(seg_i: int, j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        if nrm[1] > 0.60:
            return WHITE if seg_i % 2 == 0 else WATER_PALE
        if nrm[1] > 0.08:
            return WATER_PALE if j % 2 == 0 else WATER_MID
        return WATER_DEEP

    m.add_tube(jet_pts, jet_r, segs=8, col_fn=jet_col, cap0=False, cap1=True)
    m.add_torus(center=(0.01, 1.14, 0.0), R=0.092, r=0.032, segs_u=8, segs_v=4, axis=(0, 1, 0), col=WATER_PALE)

    # 3 crisp 6-sided teardrop gems falling cleanly in a staggered cascade between the jet arc and raised fist!
    for pos, rad, r_ang in [
        ((0.56, 1.29, 0.11), (0.044, 0.068, 0.044), (0.0, 0.0, 0.18)),
        ((0.62, 1.18, 0.11), (0.050, 0.078, 0.050), (0.0, 0.0, 0.08)),
        ((0.50, 1.21, 0.13), (0.034, 0.054, 0.034), (0.0, 0.0, 0.24)),
    ]:
        m.add_gem(center=pos, radii=rad, sides=6, col_top=WATER_PALE, col_mid=WATER_MID, col_bot=WATER_DEEP, rot=r_ang, glint_side=0, glint_col=WHITE)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_geyser()
    mesh.export_glb(root / "geyser.glb", target_h=1.50, max_w=1.33, max_d=1.18, max_tris=2400)
