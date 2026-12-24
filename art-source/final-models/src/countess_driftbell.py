"""Generator for art-source/final-models/countess_driftbell.glb (Agent 3 · Water & Goo).

Target: <= 1.70 x 1.65 x 1.16 m, <= 2600 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/jelly_ballerina.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_countess() -> MeshBuilder:
    m = MeshBuilder("countess_driftbell")

    # Iridescent Violet-to-Aqua Jellyfish Palette + Dark Velvet Opera Gloves + Glowing Pink Eyes & Barbs
    AQUA_LIGHT = "#9ef6f2"
    AQUA_MID = "#58dce0"
    PERI_MID = "#8684f2"
    VIOLET_MID = "#a868f4"
    VIOLET_DEEP = "#7e40cc"
    VIOLET_HEM = "#cc86ff"
    WHITE = "#ffffff"
    GLOVE_DARK = "#1e1e48"
    GLOVE_EDGE = "#363874"
    CHAIN_SILVER = "#dce4f0"
    SKIN_AQUA = "#8cecf0"
    SKIN_LAV = "#a692f6"
    EYE_PINK = "#ff44ba"       # glowing bioluminescent magenta eyes!
    BARB_PINK = "#ff3cb0"      # glowing pink barbed ribbon tips!
    BARB_LIGHT = "#ff96dc"
    TENT_LAV = "#a886f4"
    TENT_AQUA = "#7ce4ee"

    # 1. Five Graceful Trailing Tentacles supporting her from Y = 0.00 up into the bell tutu (Y = 0.72)
    # Kept sturdy (>= 2.2 cm radius at floor so they read cleanly in windows & sheets!)
    tentacle_specs = [
        # (ctrl pts, col)
        ([[-0.22, 0.00, 0.14], [-0.26, 0.22, 0.10], [-0.18, 0.45, 0.14], [-0.14, 0.70, 0.10]], TENT_LAV),
        ([[-0.06, 0.00, 0.18], [0.00, 0.24, 0.22], [-0.04, 0.48, 0.16], [-0.04, 0.72, 0.10]], TENT_AQUA),
        ([[0.12, 0.00, 0.10], [0.18, 0.22, 0.14], [0.10, 0.46, 0.08], [0.08, 0.72, 0.06]], TENT_LAV),
        ([[-0.16, 0.00, -0.14], [-0.20, 0.24, -0.18], [-0.12, 0.48, -0.12], [-0.08, 0.72, -0.08]], TENT_AQUA),
        ([[0.14, 0.00, -0.14], [0.18, 0.24, -0.16], [0.12, 0.48, -0.10], [0.08, 0.72, -0.08]], TENT_LAV),
    ]
    for ctrl, tcol in tentacle_specs:
        pts = catmull_rom(ctrl, samples_per_seg=2)
        m.add_tube(pts, [0.028, 0.025, 0.028, 0.036], segs=5, col=tcol, cap0=True, cap1=False)

    # 2. Iconic Bell-Shaped Scalloped Tutu (violet to aqua, Y = 0.56 to 1.03, R ~ 0.50 m!)
    # Sculpted double-sided (outer bell + scalloped ruffle hem + recessed underside) so every angle is lush!
    tutu_prof = [
        (0.14, 0.10),   # inner underside hub
        (0.36, 0.08),   # inner underside mid
        (0.49, 0.00),   # outer scalloped hem tip
        (0.51, 0.07),   # flared ruffle skirt
        (0.43, 0.19),   # mid bell swell
        (0.28, 0.32),   # upper aqua bell
        (0.14, 0.44),   # waist gather
    ]

    def tutu_r_mod(th: float, idx: int, r: float, _y: float) -> float:
        if idx in (2, 3):
            return r * (1.0 + 0.11 * math.sin(8.0 * th))
        if idx == 4:
            return r * (1.0 + 0.06 * math.sin(8.0 * th))
        return r

    def tutu_y_mod(th: float, idx: int, _r: float, y: float) -> float:
        if idx == 2:
            return y + 0.052 * math.cos(8.0 * th)
        if idx == 3:
            return y + 0.032 * math.cos(8.0 * th)
        return y

    def tutu_col(ring_i: int, seg_j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        # Smooth luminous jellyfish bell gradient: AQUA at waist -> PERIWINKLE mid -> VIOLET scalloped hem + sparse white sheen!
        if ring_i <= 1:
            return VIOLET_DEEP if seg_j % 2 == 0 else PERI_MID
        if ring_i == 2:
            return WHITE if seg_j % 7 == 0 else VIOLET_HEM
        if ring_i == 3:
            return VIOLET_HEM if seg_j % 5 == 0 else VIOLET_MID
        if ring_i == 4:
            return WHITE if seg_j % 10 == 0 else PERI_MID
        return AQUA_LIGHT if seg_j % 5 == 0 else AQUA_MID

    m.add_lathe(
        tutu_prof,
        center=(0.0, 0.56, 0.0),
        segs=20,
        r_mod=tutu_r_mod,
        y_mod=tutu_y_mod,
        col_fn=tutu_col,
        cap_bot=True,
        cap_top=False,
    )

    # Silver Chain Belt encircling her slender waist (Y = 0.99)
    n_chain = 14
    for j in range(n_chain):
        th = 2.0 * math.pi * j / n_chain
        cx, cz = 0.145 * math.sin(th), 0.135 * math.cos(th)
        m.add_gem(
            center=(cx, 0.995, cz),
            radii=(0.026, 0.022, 0.022),
            sides=5,
            rot=(0.0, th, 0.0),
            col_top=WHITE,
            col_mid=CHAIN_SILVER,
            col_bot="#9aa6ba",
            glint_side=None,
        )

    # 3. Slender Luminous Hourglass Torso & Cropped Dark Midnight-Velvet Bolero (Y = 0.98 to 1.42)
    m.add_lathe(
        [(0.13, 0.0), (0.095, 0.09), (0.145, 0.25), (0.135, 0.34), (0.055, 0.40), (0.052, 0.46)],
        center=(0.0, 0.98, 0.0),
        segs=10,
        scale=(1.05, 1.0, 0.85),
        col_fn=lambda i, j, th, p, n: SKIN_AQUA if (i >= 3 or (p[2] > 0.05 and j % 3 == 0)) else SKIN_LAV,
    )
    for sx in (-1.0, 1.0):
        m.add_ellipsoid(center=(sx * 0.062, 1.24, 0.095), radii=(0.055, 0.052, 0.048), segs=7, rings=4, col=SKIN_LAV)

    bol_y = [1.14, 1.24, 1.33]
    bol_rx = [0.16, 0.175, 0.155]
    bol_rz = [0.125, 0.135, 0.115]
    n_bol = 9
    th_b = [0.55 + (2.0 * math.pi - 1.10) * k / (n_bol - 1) for k in range(n_bol)]
    thick = 0.020
    b_out = [[np.array([(bol_rx[r] + thick) * math.sin(th), bol_y[r], (bol_rz[r] + thick) * math.cos(th)]) for th in th_b] for r in range(3)]
    b_in = [[np.array([bol_rx[r] * math.sin(th), bol_y[r], bol_rz[r] * math.cos(th)]) for th in th_b] for r in range(3)]
    for r in range(2):
        for k in range(n_bol - 1):
            cb = GLOVE_EDGE if (k in (0, n_bol - 2) or r == 1) else GLOVE_DARK
            m.add_quad(b_out[r][k], b_out[r][k + 1], b_out[r + 1][k + 1], b_out[r + 1][k], cb)
            m.add_quad(b_in[r][k + 1], b_in[r][k], b_in[r + 1][k], b_in[r + 1][k + 1], GLOVE_DARK)
        m.add_quad(b_in[r][0], b_out[r][0], b_out[r + 1][0], b_in[r + 1][0], GLOVE_EDGE)
        m.add_quad(b_out[r][-1], b_in[r][-1], b_in[r + 1][-1], b_out[r + 1][-1], GLOVE_EDGE)
    for k in range(n_bol - 1):
        m.add_quad(b_out[-1][k], b_out[-1][k + 1], b_in[-1][k + 1], b_in[-1][k], GLOVE_EDGE)
        m.add_quad(b_in[0][k], b_in[0][k + 1], b_out[0][k + 1], b_out[0][k], GLOVE_DARK)

    # 4. Poised Ballet Arms in Dark Long Opera Gloves
    r_arm = [[-0.16, 1.31, 0.0], [-0.34, 1.15, 0.03], [-0.58, 1.14, 0.04], [-0.67, 1.10, 0.04]]
    m.add_tube(r_arm, [0.048, 0.038, 0.030, 0.026], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: GLOVE_EDGE if n[1] > 0.4 else GLOVE_DARK)
    for dx, dy, dz in [(-0.11, -0.01, 0.02), (-0.10, -0.05, 0.0), (-0.07, -0.08, -0.02)]:
        m.add_tube([[-0.67, 1.10, 0.04], [-0.67 + dx, 1.10 + dy, 0.04 + dz]], [0.015, 0.008], segs=4, col=GLOVE_DARK, cap0=False)

    l_arm = [[0.16, 1.31, 0.0], [0.36, 1.24, 0.02], [0.58, 1.38, 0.03], [0.68, 1.39, 0.03]]
    m.add_tube(l_arm, [0.048, 0.038, 0.030, 0.026], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: GLOVE_EDGE if n[1] > 0.4 else GLOVE_DARK)
    for dx, dy, dz in [(0.11, 0.02, 0.01), (0.10, -0.02, 0.0), (0.08, -0.06, -0.02)]:
        m.add_tube([[0.68, 1.39, 0.03], [0.68 + dx, 1.39 + dy, 0.03 + dz]], [0.015, 0.008], segs=4, col=GLOVE_DARK, cap0=False)

    # 5. Serene Head with 4 Bold Glowing Hot-Pink Eyes & Fuller Ruffled Jellyfish Petal Hair Cap!
    m.add_ellipsoid(
        center=(0.0, 1.49, 0.02),
        radii=(0.120, 0.122, 0.116),
        segs=10,
        rings=6,
        col_fn=lambda i, j, th, p, n: SKIN_AQUA if (p[2] > 0.05 and i <= 2) else SKIN_LAV,
    )

    # 4 Bold Bioluminescent Hot-Pink Eyes arranged in a clear readable arc across her face!
    eye_specs = [
        (-0.070, 1.500, 0.110, 0.024),
        (-0.026, 1.516, 0.130, 0.027),
        (0.026, 1.516, 0.130, 0.027),
        (0.070, 1.500, 0.110, 0.024),
    ]
    for ex, ey, ez, er in eye_specs:
        # Subtle dark violet socket halo so the glowing magenta eyes pop even in bright daylight!
        m.add_gem(center=(ex, ey, ez - 0.006), radii=(er * 1.25, er * 1.20, er * 0.55), sides=6, col_top=VIOLET_DEEP, col_mid=VIOLET_DEEP, col_bot=VIOLET_DEEP, glint_side=None)
        m.add_gem(center=(ex, ey, ez + 0.004), radii=(er, er, er * 0.72), sides=6, col_top=WHITE, col_mid=EYE_PINK, col_bot=EYE_PINK, glow=True, glint_side=0, glint_col=WHITE)
    m.add_tube([[-0.024, 1.456, 0.130], [0.0, 1.452, 0.135], [0.024, 1.456, 0.130]], 0.007, segs=4, col=VIOLET_DEEP)

    # Fuller Jellyfish Bell Cap & Hanging Ruffled Petal Hair Brim framing cheeks & back!
    cap_prof = [
        (0.14, 0.00),
        (0.24, -0.025),  # fuller lower ruffled petal brim framing cheeks & back!
        (0.22, 0.050),
        (0.175, 0.130),  # glowing aqua bell dome
        (0.100, 0.180),
        (0.02, 0.200),
    ]

    def cap_r_mod(th: float, idx: int, r: float, _y: float) -> float:
        if idx in (1, 2):
            return r * (1.0 + 0.16 * math.sin(10.0 * th))
        return r

    def cap_y_mod(th: float, idx: int, _r: float, y: float) -> float:
        front_lift = 0.075 * max(0.0, math.cos(th)) if idx in (0, 1, 2) else 0.0
        ruffle = 0.026 * math.cos(10.0 * th) if idx == 1 else 0.0
        return y + front_lift + ruffle

    def cap_col(ring_i: int, seg_j: int, th: float, mid: np.ndarray, nrm: np.ndarray) -> str:
        if ring_i <= 1:
            return WHITE if seg_j % 6 == 0 else VIOLET_HEM
        if ring_i == 2:
            return PERI_MID
        return WHITE if (ring_i == 4 and seg_j % 5 == 0) else (AQUA_LIGHT if seg_j % 2 == 0 else AQUA_MID)

    m.add_lathe(
        cap_prof,
        center=(0.0, 1.455, -0.018),
        segs=18,
        r_mod=cap_r_mod,
        y_mod=cap_y_mod,
        col_fn=cap_col,
        rot=(-0.18, 0.0, 0.0),
        cap_bot=True,
        cap_top=True,
    )

    # 6. Two Sweeping S-Curved Translucent Ribbons with Bold Glowing Pink Barbed Spear Tips!
    ribbons = [
        ([[0.18, 0.64, 0.06], [0.46, 0.72, 0.08], [0.60, 0.98, 0.04], [0.72, 1.19, 0.02]], [0.72, 1.19, 0.02], [0.85, 1.26, 0.01]),
        ([[0.16, 0.58, -0.04], [0.48, 0.62, -0.06], [0.64, 0.80, -0.05], [0.74, 0.97, -0.04]], [0.74, 0.97, -0.04], [0.86, 1.02, -0.04]),
    ]
    for rpts, tip_base, tip_end in ribbons:
        cpts = catmull_rom(rpts, samples_per_seg=2)
        m.add_tube(cpts, [0.024, 0.019, 0.017, 0.016], segs=5, cap0=False, cap1=False, col=VIOLET_HEM)
        tb = np.array(tip_base, dtype=np.float64)
        te = np.array(tip_end, dtype=np.float64)
        mid = 0.5 * (tb + te)
        m.add_blade([tb, mid, te], [0.052, 0.080, 0.012], [0.026, 0.024, 0.008], BARB_LIGHT, BARB_PINK, col_tip=WHITE, glow=True, up_hint=(0, 0, 1))
        for frac in (0.22, 0.52, 0.78):
            bp = tb * (1 - frac) + te * frac
            m.add_gem(center=bp + np.array([-0.01, 0.036, 0.0]), radii=(0.028, 0.013, 0.012), sides=4, rot=(0, 0, 0.65), col_top=BARB_LIGHT, col_mid=BARB_PINK, col_bot=BARB_PINK, glow=True, glint_side=None)
            m.add_gem(center=bp + np.array([-0.01, -0.036, 0.0]), radii=(0.028, 0.013, 0.012), sides=4, rot=(0, 0, -0.65), col_top=BARB_LIGHT, col_mid=BARB_PINK, col_bot=BARB_PINK, glow=True, glint_side=None)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_countess()
    mesh.export_glb(root / "countess_driftbell.glb", target_h=1.65, max_w=1.70, max_d=1.16, max_tris=2600)
