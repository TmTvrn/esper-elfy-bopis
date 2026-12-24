"""Generator for art-source/final-models/plasmo.glb (Agent 3 · Water & Goo).

Round 2 polish: lush taller rounded scalloped slime-mold fan with internal branching golden veins,
true round glossy golden orbs/teardrops at branch ends, tailored nipped-waist laced vest & lively stride.
Target: <= 1.46 x 1.30 x 0.53 m, <= 2400 triangles, front +Z, Y >= 0.
Reference: art-source/shelf-atlas/display-lab/casting/refs/plasmo.jpg
"""

from __future__ import annotations

import math
from pathlib import Path
import numpy as np

from _water_kit import MeshBuilder, catmull_rom


def build_plasmo() -> MeshBuilder:
    m = MeshBuilder("plasmo")

    FAN_PALE = "#eaf4f8"
    FAN_MID = "#c8dce4"
    FAN_WARM = "#e8e0a8"
    VEIN_GOLD = "#f4bc14"
    VEIN_BRIGHT = "#ffe65c"
    VEIN_DEEP = "#c4840a"
    SPORE_BROWN = "#7c3c12"
    SPORE_LIGHT = "#aa5e26"
    VEST_DARK = "#2a3b26"
    VEST_MID = "#3d5336"
    VEST_EDGE = "#5f7d54"
    BUTTON_CORK = "#be8c54"
    LACE_CREAM = "#f2e8ce"
    GLASS_RIM = "#d6f0fa"
    WHITE = "#ffffff"

    # 1. Wide Petri-dish / Net Sandals & Golden Rooted Legs in a jaunty wide stride (Y = 0.00 to 0.48)
    for sx, fx, fz, yaw in [(-1.0, -0.20, 0.05, 0.28), (1.0, 0.18, -0.03, -0.24)]:
        m.add_lathe(
            [(0.11, 0.0), (0.122, 0.032), (0.114, 0.048), (0.095, 0.024)],
            center=(fx, 0.0, fz + 0.02),
            segs=10,
            scale=(0.88, 1.0, 1.32),
            rot=(0.0, yaw, 0.0),
            col_fn=lambda i, j, th, p, n: WHITE if i == 1 else (GLASS_RIM if i == 2 else FAN_MID),
        )
        m.add_gem(center=(fx, 0.046, fz + 0.025), radii=(0.072, 0.032, 0.105), sides=6, rot=(0.0, yaw, 0.0), col_top=VEIN_BRIGHT, col_mid=VEIN_GOLD, col_bot=VEIN_DEEP, glint_side=None)
        for sa in (-0.5, 0.5):
            m.add_tube(
                [[fx - 0.08, 0.045, fz + 0.02 + sa * 0.08], [fx, 0.082, fz + 0.02], [fx + 0.08, 0.045, fz + 0.02 - sa * 0.08]],
                0.012,
                segs=4,
                col=LACE_CREAM,
                cap0=False,
                cap1=False,
            )
        shin = [[fx, 0.06, fz], [fx * 0.78, 0.24, fz], [sx * 0.11, 0.46, 0.0]]
        m.add_tube(shin, [0.048, 0.040, 0.054], segs=6, cap0=False, cap1=False, col_fn=lambda i, j, th, p, n: VEIN_BRIGHT if j % 2 == 0 else VEIN_GOLD)

    # 2. Dark Olive Short Trousers with cream tied knee cords (Y = 0.33 to 0.58)
    for sx, fx in [(-1.0, -0.125), (1.0, 0.120)]:
        m.add_lathe(
            [(0.066, 0.0), (0.106, 0.08), (0.108, 0.23)],
            center=(fx, 0.33, 0.0),
            segs=8,
            scale=(1.0, 1.0, 0.92),
            rot=(0.0, 0.0, -sx * 0.18),
            cap_bot=False,
            cap_top=False,
            col_fn=lambda i, j, th, p, n: VEST_EDGE if i == 0 else (VEST_MID if j % 2 == 0 else VEST_DARK),
        )
        m.add_torus(center=(fx * 1.16, 0.355, 0.0), R=0.072, r=0.013, segs_u=8, segs_v=3, axis=(0, 1, 0), col=LACE_CREAM)

    # 3. Golden Veined Core Torso + Tailored Nipped-Waist Dark Laced Vest (Y = 0.52 to 0.90)
    m.add_lathe(
        [(0.115, 0.0), (0.105, 0.18), (0.118, 0.30), (0.078, 0.38)],
        center=(0.0, 0.52, 0.0),
        segs=8,
        scale=(1.05, 1.0, 0.85),
        cap_bot=False,
        cap_top=False,
        col_fn=lambda i, j, th, p, n: VEIN_BRIGHT if j % 2 == 0 else VEIN_GOLD,
    )

    # Tailored flared vest hem -> nipped waist -> structured shoulders
    vest_y = [0.51, 0.65, 0.78, 0.88]
    vest_rx = [0.175, 0.132, 0.148, 0.126]
    vest_rz = [0.142, 0.112, 0.124, 0.106]
    n_arc = 9
    th_vals = [0.36 + (2.0 * math.pi - 0.72) * k / (n_arc - 1) for k in range(n_arc)]
    thick = 0.022
    outer_rings = [[np.array([(vest_rx[r] + thick) * math.sin(th), vest_y[r], (vest_rz[r] + thick) * math.cos(th)]) for th in th_vals] for r in range(4)]
    inner_rings = [[np.array([vest_rx[r] * math.sin(th), vest_y[r], vest_rz[r] * math.cos(th)]) for th in th_vals] for r in range(4)]

    for r_i in range(3):
        for k in range(n_arc - 1):
            c_v = VEST_EDGE if (k in (0, n_arc - 2) or r_i == 0) else (VEST_MID if k % 2 == 0 else VEST_DARK)
            m.add_quad(outer_rings[r_i][k], outer_rings[r_i][k + 1], outer_rings[r_i + 1][k + 1], outer_rings[r_i + 1][k], c_v)
            m.add_quad(inner_rings[r_i][k + 1], inner_rings[r_i][k], inner_rings[r_i + 1][k], inner_rings[r_i + 1][k + 1], VEST_DARK)
        m.add_quad(inner_rings[r_i][0], outer_rings[r_i][0], outer_rings[r_i + 1][0], inner_rings[r_i + 1][0], VEST_EDGE)
        m.add_quad(outer_rings[r_i][-1], inner_rings[r_i][-1], inner_rings[r_i + 1][-1], outer_rings[r_i + 1][-1], VEST_EDGE)
    for k in range(n_arc - 1):
        m.add_quad(outer_rings[-1][k], outer_rings[-1][k + 1], inner_rings[-1][k + 1], inner_rings[-1][k], VEST_EDGE)
        m.add_quad(inner_rings[0][k], inner_rings[0][k + 1], outer_rings[0][k + 1], outer_rings[0][k], VEST_DARK)

    # Cork buttons & pale cream criss-cross laces
    btn_ys = [0.60, 0.68, 0.76, 0.84]
    for bi, by in enumerate(btn_ys):
        for sx in (-1.0, 1.0):
            m.add_gem(center=(sx * 0.062, by, 0.138), radii=(0.020, 0.020, 0.014), sides=5, col_top=BUTTON_CORK, col_mid=BUTTON_CORK, col_bot=BUTTON_CORK, glint_side=None)
        if bi < len(btn_ys) - 1:
            by2 = btn_ys[bi + 1]
            m.add_tube([[-0.056, by, 0.142], [0.056, by2, 0.142]], 0.009, segs=4, col=LACE_CREAM, cap0=False, cap1=False)
            m.add_tube([[0.056, by, 0.142], [-0.056, by2, 0.142]], 0.009, segs=4, col=LACE_CREAM, cap0=False, cap1=False)

    # Glass flask-neck collar rim
    m.add_torus(center=(0.0, 0.905, 0.0), R=0.105, r=0.018, segs_u=10, segs_v=4, axis=(0, 1, 0), col=GLASS_RIM)

    # 4. Lush Rounded Scalloped Fan-Shaped Slime-Mold Head with Internal Branching Gold Veins! (Y = 0.88 to 1.30)
    n_fan = 16
    ang_min, ang_max = -math.radians(104), math.radians(104)
    fan_angs = [ang_min + (ang_max - ang_min) * k / n_fan for k in range(n_fan + 1)]

    def fan_pt(ang: float, r_frac: float, z_side: float) -> np.ndarray:
        # Broad, lush scalloped mushroom-fan (Rx=0.39, Ry=0.295) with soft undulating outer lobes!
        scallop = 1.0 + 0.065 * math.cos(8.0 * ang) * (r_frac ** 1.4)
        x = 0.390 * r_frac * scallop * math.sin(ang)
        y = 0.985 + 0.275 * r_frac * scallop * math.cos(ang)
        z_cup = -0.05 * (r_frac ** 2)
        thick_z = (0.072 * (1.0 - 0.62 * r_frac) + 0.020) * z_side
        return np.array([x, y, z_cup + thick_z])

    front_rings = [[fan_pt(a, rf, 1.0) for a in fan_angs] for rf in (0.52, 1.0)]
    back_rings = [[fan_pt(a, rf, -1.0) for a in fan_angs] for rf in (0.52, 1.0)]
    hub_f = np.array([0.0, 0.985, 0.080])
    hub_b = np.array([0.0, 0.985, -0.076])

    for k in range(n_fan):
        c_in = FAN_WARM if k % 2 == 0 else FAN_MID
        m.add_tri(hub_f, front_rings[0][k + 1], front_rings[0][k], c_in)
        m.add_tri(hub_b, back_rings[0][k], back_rings[0][k + 1], c_in)
        cf = FAN_PALE if k % 2 == 0 else FAN_MID
        m.add_quad(front_rings[0][k + 1], front_rings[0][k], front_rings[1][k], front_rings[1][k + 1], cf)
        m.add_quad(back_rings[0][k], back_rings[0][k + 1], back_rings[1][k + 1], back_rings[1][k], cf)
        m.add_quad(front_rings[1][k], back_rings[1][k], back_rings[1][k + 1], front_rings[1][k + 1], WHITE)

    m.add_quad(hub_f, front_rings[0][0], back_rings[0][0], hub_b, FAN_PALE)
    m.add_quad(hub_b, back_rings[0][-1], front_rings[0][-1], hub_f, FAN_PALE)
    m.add_quad(front_rings[0][0], front_rings[1][0], back_rings[1][0], back_rings[0][0], FAN_PALE)
    m.add_quad(back_rings[0][-1], back_rings[1][-1], front_rings[1][-1], front_rings[0][-1], FAN_PALE)

    # Proud branching golden veins neatly INSIDE the translucent fan on BOTH front & back!
    for deg in [-82, -50, -18, 18, 50, 82]:
        a = math.radians(deg)
        for z_sgn in (1.0, -1.0):
            p0 = fan_pt(a * 0.45, 0.16, z_sgn * 1.05)
            p1 = fan_pt(a * 0.82, 0.54, z_sgn * 1.08)
            p2 = fan_pt(a * 0.96, 0.86, z_sgn * 1.02)
            m.add_tube([p0, p1, p2], [0.020, 0.015, 0.010], segs=4, col=VEIN_GOLD, cap0=False)
            a_fork = a + math.radians(13 if deg >= 0 else -13)
            m.add_tube([p1, fan_pt(a_fork, 0.85, z_sgn * 1.02)], [0.013, 0.009], segs=4, col=VEIN_BRIGHT, cap0=False)

    # 9 delicate dark-amber spore stalks rising cleanly above the upper scalloped fan arc
    for k in range(2, n_fan - 1, 2):
        a = fan_angs[k]
        base_p = fan_pt(a, 0.96, 0.0)
        dir_v = np.array([math.sin(a), math.cos(a) * 0.95, 0.0])
        dir_v = dir_v / np.linalg.norm(dir_v)
        tip_p = base_p + dir_v * 0.062
        m.add_tube([base_p, tip_p], [0.011, 0.008], segs=4, col=FAN_PALE, cap0=False, cap1=False)
        m.add_gem(center=tip_p, radii=(0.020, 0.020, 0.020), sides=5, col_top=SPORE_LIGHT, col_mid=SPORE_BROWN, col_bot=SPORE_BROWN, glint_side=None)

    # 5. Expressive Face at the hub of the fan (+Z)
    for sx, ex, ey in [(-1.0, -0.070, 1.052), (1.0, 0.070, 1.038)]:
        m.add_eye(
            center=(ex, ey, 0.088),
            normal_dir=(sx * 0.18, 0.04, 0.98),
            radius=0.058,
            iris_col="#f2b818",
            pupil_col="#3a1c08",
            sclera_col="#ffe878",
            glint_col=WHITE,
            glow_iris=True,
            bulge=0.58,
            segs=8,
        )
    m.add_tube([[-0.064, 0.985, 0.094], [0.0, 0.954, 0.110], [0.064, 0.982, 0.094]], [0.014, 0.022, 0.014], segs=5, col="#504434")

    # 6. Branching RIGHT Arm (-X, screen-left) splitting into curved golden threads ending in ROUND GOLD DROPS!
    arm_base = [[-0.12, 0.84, 0.02], [-0.27, 0.86, 0.04], [-0.41, 0.83, 0.05]]
    m.add_tube(arm_base, [0.046, 0.044, 0.048], segs=6, cap0=False, col_fn=lambda i, j, th, p, n: VEIN_BRIGHT if j % 2 == 0 else VEIN_GOLD)

    def add_round_gold_drop(center, r, stretch_y=1.08):
        # True rounded glossy golden sphere/teardrop orb (NOT sharp diamond!)
        m.add_lathe(
            [(r * 0.45, -r * stretch_y), (r * 0.96, -r * 0.35), (r * 0.96, r * 0.30), (r * 0.50, r * stretch_y * 0.92)],
            center=center,
            segs=7,
            col_fn=lambda i, j, a, p, n: WHITE if (i == 2 and j == 0) else (VEIN_BRIGHT if i >= 2 else (VEIN_GOLD if i == 1 else VEIN_DEEP)),
        )

    branches = [
        ([[-0.38, 0.84, 0.05], [-0.56, 0.92, 0.04], [-0.73, 0.86, 0.03]], 0.036, 1.05),
        ([[-0.40, 0.83, 0.05], [-0.62, 0.79, 0.06], [-0.80, 0.71, 0.05]], 0.044, 1.06),
        ([[-0.40, 0.82, 0.05], [-0.58, 0.69, 0.07], [-0.72, 0.55, 0.06]], 0.054, 1.08),
        # Iconic big glossy golden teardrop at bottom-left!
        ([[-0.41, 0.81, 0.05], [-0.55, 0.62, 0.05], [-0.68, 0.44, 0.05], [-0.79, 0.33, 0.04]], 0.088, 1.15),
        ([[-0.41, 0.80, 0.05], [-0.49, 0.64, 0.02], [-0.56, 0.48, 0.02]], 0.046, 1.06),
        ([[-0.39, 0.81, 0.04], [-0.42, 0.67, 0.01], [-0.44, 0.55, 0.01]], 0.038, 1.05),
    ]
    for bpts, dr, dy_scale in branches:
        m.add_tube(bpts, [0.023, 0.018, 0.015], segs=5, cap0=False, cap1=False, col_fn=lambda i, j, th, p, n: VEIN_BRIGHT if j % 2 == 0 else VEIN_GOLD)
        add_round_gold_drop(bpts[-1], dr, dy_scale)

    # 7. LEFT Arm (+X, screen-right) reaching down with 4 splayed golden fingers
    l_arm = [[0.12, 0.83, 0.01], [0.27, 0.71, 0.03], [0.36, 0.53, 0.04]]
    m.add_tube(l_arm, [0.042, 0.034, 0.030], segs=6, cap0=False, col=VEIN_GOLD)
    for dx, dy, dz in [(-0.04, -0.10, 0.02), (0.01, -0.13, 0.03), (0.06, -0.11, 0.01), (0.09, -0.06, -0.01)]:
        fpts = [[0.36, 0.53, 0.04], [0.36 + dx * 0.55, 0.53 + dy * 0.55, 0.04 + dz], [0.36 + dx, 0.53 + dy, 0.04 + dz]]
        m.add_tube(fpts, [0.016, 0.012, 0.010], segs=4, col=VEIN_BRIGHT, cap0=False, cap1=False)
        m.add_gem(center=fpts[-1], radii=(0.018, 0.020, 0.018), sides=5, col_top=VEIN_BRIGHT, col_mid=VEIN_GOLD, col_bot=VEIN_DEEP, glint_side=None)

    return m


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    mesh = build_plasmo()
    mesh.export_glb(root / "plasmo.glb", target_h=1.30, max_w=1.46, max_d=0.53, max_tris=2400)
