"""Low-poly GLB generator for Lanterngrin (Night Gallery figure #9).

Reference: art-source/shelf-atlas/display-lab/casting/refs/lanterngrin.jpg
Target size: 1.64 x 1.60 x 0.88 m (stay <= W, D; match H = 1.60 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, v_add, v_scale, v_norm, xform


def build() -> MeshBuilder:
    m = MeshBuilder("lanterngrin")

    # Warm festive paper lantern palette + bright golden bamboo rim + glowing happy face & flame
    paper_red = m.mat("paper_red", "#d93818")
    paper_orange = m.mat("paper_orange", "#f47420")
    paper_warm = m.mat("paper_warm", "#ff9e2c")
    hem_red = m.mat("hem_red", "#b51e16")
    hem_dark = m.mat("hem_dark", "#7d1210")

    bamboo_gold = m.mat("bamboo_gold", "#c98e2e")
    bamboo_rim = m.mat("bamboo_rim", "#f5cf6e")

    paper_cream = m.mat("paper_cream", "#eed6aa")
    paper_cream_shade = m.mat("paper_cream_shade", "#c7ab7c")

    # Glowing cut-out happy eyes, big scalloped grin & belly flame!
    glow_smile = m.mat("glow_smile", "#fff278", glow=True)
    glow_amber = m.mat("glow_amber", "#ffbe30", glow=True)

    # 1. ROUND RIBBED PAPER LANTERN BODY (center y = 0.80, radius ~ 0.415, D <= 0.86m!)
    cy = 0.80
    n_mer = 12
    profile = [
        (0.175, cy - 0.385),
        (0.310, cy - 0.325),
        (0.398, cy - 0.175),
        (0.420, cy),
        (0.398, cy + 0.185),
        (0.300, cy + 0.325),
        (0.175, cy + 0.385),
    ]

    def lantern_panel_mat(ri, si, n):
        if ri <= 1:
            return paper_warm
        if ri <= 3:
            return paper_orange if (si % 2 == 0) else paper_warm
        if ri == 4:
            return paper_orange
        return paper_red

    m.lathe(profile, n_mer, paper_orange, face_mat_fn=lantern_panel_mat)

    # 12 RAISED BAMBOO MERIDIAN RIBS along the lantern seams + 3 horizontal bamboo hoops!
    for i in range(n_mer):
        ang = TAU * i / n_mer
        ca, sa = math.cos(ang), -math.sin(ang)
        rib_pts = [((r + 0.008) * ca, y, (r + 0.008) * sa) for (r, y) in profile]
        m.tube(rib_pts, 0.010, 3, bamboo_gold, cap_start=False, cap_end=False)

    for r_h, y_h in [(0.408, cy - 0.175), (0.428, cy), (0.406, cy + 0.185)]:
        hoop = [(r_h * math.cos(TAU * i / n_mer), y_h, -r_h * math.sin(TAU * i / n_mer)) for i in range(n_mer)]
        m.tube(hoop, 0.009, 3, bamboo_gold, closed_loop=True)

    # Top bamboo rim collar & curled red-orange ribbon hook (reaches y = 1.60!)
    top_ring = [(0.180 * math.cos(TAU * i / 10), cy + 0.400, -0.180 * math.sin(TAU * i / 10)) for i in range(10)]
    m.tube(top_ring, 0.024, 5, bamboo_rim, closed_loop=True)
    m.box(0.0, cy + 0.420, 0.0, 0.09, 0.07, 0.08, hem_red)
    hook_pts = [
        ( 0.00, cy + 0.435, 0.00),
        (-0.04, cy + 0.56, 0.00),
        (-0.02, cy + 0.70, 0.00),
        ( 0.08, cy + 0.78, 0.00),
        ( 0.21, cy + 0.76, 0.00),
        ( 0.27, cy + 0.66, 0.00),
        ( 0.23, cy + 0.56, 0.00),
        ( 0.16, cy + 0.58, 0.00),
    ]
    hook_w = [0.070, 0.095, 0.105, 0.105, 0.095, 0.078, 0.055, 0.025]
    m.ribbon(hook_pts, hook_w, 0.022, paper_orange, up_hint=(0.0, 0.0, 1.0), edge_mat=hem_red)

    def lantern_r_at_y(y):
        for k in range(len(profile) - 1):
            r0, y0 = profile[k]
            r1, y1 = profile[k + 1]
            if y0 <= y <= y1:
                t = (y - y0) / (y1 - y0)
                return r0 * (1 - t) + r1 * t
        return 0.39

    def surf_pt(az, y, lift=0.016):
        r = lantern_r_at_y(y) + lift
        return (r * math.sin(az), y, r * math.cos(az))

    def surf_patch(az_y_poly, mat_c, lift=0.016):
        """Place a clean outward-facing curved polygon patch lifted off the lantern surface."""
        pts = [surf_pt(az, y, lift) for (az, y) in az_y_poly]
        cen_az = sum(a for a, _ in az_y_poly) / len(az_y_poly)
        cen_y = sum(y for _, y in az_y_poly) / len(az_y_poly)
        cen = surf_pt(cen_az, cen_y, lift + 0.008)
        # Auto-verify outward winding against radial direction from lantern center (0, cy, 0)!
        out_dir = (cen[0], cen[1] - cy, cen[2])
        from _a04_kit import v_cross, v_sub, v_dot
        n0 = v_cross(v_sub(pts[0], cen), v_sub(pts[1], cen))
        if v_dot(n0, out_dir) < 0:
            pts = list(reversed(pts))
        m.poly(pts, mat_c, center=cen)

    # 2. GLOWING HAPPY CLOSED CRESCENT EYES (^ ^) & HUGE SCALLOPED GLOWING GRIN (+Z FRONT!)
    for sx in (-1, 1):
        eye_pts = [
            surf_pt(sx * 0.20, cy + 0.140, 0.018),
            surf_pt(sx * 0.30, cy + 0.190, 0.018),
            surf_pt(sx * 0.42, cy + 0.200, 0.018),
            surf_pt(sx * 0.54, cy + 0.160, 0.018),
            surf_pt(sx * 0.62, cy + 0.110, 0.018),
        ]
        m.ribbon(eye_pts, [0.024, 0.054, 0.066, 0.050, 0.022], 0.016, glow_smile, up_hint=(sx * 0.3, 0.2, 0.9))
        brow_pts = [
            surf_pt(sx * 0.22, cy + 0.190, 0.014),
            surf_pt(sx * 0.38, cy + 0.240, 0.014),
            surf_pt(sx * 0.56, cy + 0.205, 0.014),
        ]
        m.ribbon(brow_pts, 0.020, 0.012, hem_red, up_hint=(sx * 0.3, 0.3, 0.9))

    # HUGE SCALLOPED GLOWING GRIN with crisp 3-wave jack-o-lantern teeth!
    n_grin = 12
    grin_top = []
    grin_bot = []
    for k in range(n_grin + 1):
        t = k / n_grin
        az = -0.74 + 1.48 * t
        curve = -0.070 * math.cos((t - 0.5) * PI)
        # 3 crisp scalloped upper dips + gentle scalloped lower waves
        top_wave = -0.036 * abs(math.sin(t * 3.0 * PI))
        bot_wave = -0.022 * abs(math.sin(t * 3.0 * PI))
        yt = cy + 0.095 + curve + top_wave
        yb = cy - 0.035 + curve * 1.40 + bot_wave
        if k in (0, n_grin):
            yb = yt - 0.014
        grin_top.append(surf_pt(az, yt, 0.020))
        grin_bot.append(surf_pt(az, yb, 0.020))
    for k in range(n_grin):
        m.quad(grin_bot[k], grin_bot[k + 1], grin_top[k + 1], grin_top[k], glow_smile)
    # Crisp scalloped red upper lip accent
    m.ribbon([surf_pt(-0.74 + 1.48 * (k / 12), cy + 0.105 - 0.070 * math.cos((k / 12 - 0.5) * PI) - 0.034 * abs(math.sin((k / 12) * 3.0 * PI)), 0.015) for k in range(13)], 0.016, 0.010, hem_red, up_hint=(0, 0, 1))

    # 3. GLOWING FLAME MOTIF ON LOWER BELLY + RED CLOUD SHAPES ON ORANGE PANELS (FRONT, SIDES & BACK!)
    flame_outer = [
        ( 0.00, cy - 0.33),
        ( 0.18, cy - 0.29),
        ( 0.23, cy - 0.19),
        ( 0.13, cy - 0.11),
        ( 0.04, cy - 0.05),
        (-0.04, cy - 0.14),
        (-0.15, cy - 0.12),
        (-0.22, cy - 0.21),
        (-0.16, cy - 0.30),
    ]
    surf_patch(flame_outer, glow_amber, lift=0.016)
    flame_inner = [
        ( 0.00, cy - 0.31),
        ( 0.11, cy - 0.27),
        ( 0.12, cy - 0.19),
        ( 0.03, cy - 0.11),
        (-0.08, cy - 0.19),
        (-0.10, cy - 0.27),
    ]
    surf_patch(flame_inner, glow_smile, lift=0.022)

    def add_cloud_motif(az_center, y_center, flip_x=1.0):
        lobes = [
            (0.00,  0.00, 0.15, 0.080),
            (0.14,  0.04, 0.11, 0.062),
            (-0.13, 0.02, 0.10, 0.056),
        ]
        for da, dy, ra, ry in lobes:
            poly = []
            for k in range(6):
                a = TAU * k / 6.0
                poly.append((az_center + flip_x * (da + ra * math.cos(a)), y_center + dy + ry * math.sin(a)))
            surf_patch(poly, hem_red, lift=0.015)
        c_pts = [surf_pt(az_center + flip_x * (-0.11 + 0.075 * k), y_center + 0.022 * math.sin(k * 1.4), 0.022) for k in range(4)]
        m.ribbon(c_pts, 0.017, 0.010, paper_warm, up_hint=(math.sin(az_center), 0.0, math.cos(az_center)))

    add_cloud_motif(-0.90, cy - 0.17, 1.0)
    add_cloud_motif( 0.90, cy - 0.17, -1.0)
    add_cloud_motif(PI - 0.52, cy - 0.14, 1.0)
    add_cloud_motif(PI + 0.52, cy - 0.14, -1.0)
    surf_patch([(PI + a, y) for (a, y) in flame_outer], glow_amber, lift=0.016)
    surf_patch([(PI + a, y) for (a, y) in flame_inner], glow_smile, lift=0.022)

    # 4. SCALLOPED CRIMSON & GOLD HEM AROUND BOTTOM OF LANTERN (y: 0.34 -> 0.44)
    n_sc = 12
    for i in range(n_sc):
        ang = TAU * (i + 0.5) / n_sc
        ca, sa = math.cos(ang), math.sin(ang)
        tan = (-sa, ca)
        r_top = 0.335
        r_bot = 0.355
        p_tl = (r_top * ca - tan[0] * 0.088, cy - 0.35, r_top * sa - tan[1] * 0.088)
        p_tr = (r_top * ca + tan[0] * 0.088, cy - 0.35, r_top * sa + tan[1] * 0.088)
        p_bl = (r_bot * ca - tan[0] * 0.056, cy - 0.435, r_bot * sa - tan[1] * 0.056)
        p_br = (r_bot * ca + tan[0] * 0.056, cy - 0.435, r_bot * sa + tan[1] * 0.056)
        p_tip = (r_bot * 1.02 * ca, cy - 0.465, r_bot * 1.02 * sa)
        # Front & back double-faced scalloped skirt petal with gold rim!
        m.quad(p_tl, p_bl, p_br, p_tr, hem_red)
        m.tri(p_bl, p_tip, p_br, bamboo_rim)
        m.quad(p_tr, p_br, p_bl, p_tl, hem_dark)
        m.tri(p_br, p_tip, p_bl, hem_dark)

    # 5. FOUR FOLDED-PAPER ORIGAMI FEET (y: 0.0 -> 0.38, cream paper folds + crimson tips!)
    foot_angles = [0.75, 2.39, -2.39, -0.75]
    for ang in foot_angles:
        ca, sa = math.cos(ang), math.sin(ang)
        hip = (ca * 0.25, 0.39, sa * 0.25)
        knee = (ca * 0.35, 0.23, sa * 0.35)
        tip = (ca * 0.33, 0.00, sa * 0.33)
        # Upper origami diamond fold (cream paper with distinct light/shade crease!)
        m.crystal(
            hip, knee, 0.085, segs=4, mid_t=0.55, mid_scale=1.15, base_scale=0.80,
            facet_mats=[paper_cream, paper_cream, paper_cream_shade, paper_cream_shade], cap_base=False,
        )
        # Lower origami folded foot tapering to a crimson-dipped paper point at Y = 0.0!
        m.spike(knee, tip, 0.088, segs=4, mat_base=paper_cream, mat_tip=hem_red, tip_frac=0.38)

    # 6. TWO KNOTTED TASSEL ARMS AT BOTH SIDES (±X, keeping W <= 1.61!)
    for sx in (-1, 1):
        # Gold grommet ring mounted on lantern side equator
        g_pts = [(sx * 0.435, cy + 0.04 + 0.062 * math.cos(TAU * k / 8), 0.062 * math.sin(TAU * k / 8)) for k in range(8)]
        m.tube(g_pts, 0.020, 4, bamboo_rim, closed_loop=True)
        # Braided red cord sweeping gracefully outward & down!
        cord = [
            (sx * 0.42, cy + 0.04, 0.00),
            (sx * 0.53, cy + 0.01, 0.00),
            (sx * 0.62, cy - 0.07, 0.00),
            (sx * 0.67, cy - 0.17, 0.00),
        ]
        m.tube(cord, 0.022, 5, hem_red, face_mat_fn=lambda ri, si, n: paper_red if ri % 2 == 0 else hem_red)

        # Upper gold bead
        m.icosphere((sx * 0.67, cy - 0.18, 0.00), 0.032, 0, bamboo_rim)
        # Sculpted 4-loop red Chinese mystic knot!
        kc = (sx * 0.69, cy - 0.255, 0.00)
        m.box(kc[0], kc[1], kc[2], 0.075, 0.075, 0.045, hem_red, rot=(0, 0, PI * 0.25))
        for ox, oy in [(-0.048, 0.0), (0.048, 0.0), (0.0, 0.048), (0.0, -0.048)]:
            m.box(kc[0] + ox, kc[1] + oy, kc[2], 0.038, 0.038, 0.036, paper_red, rot=(0, 0, PI * 0.25))
        # Lower gold tassel cap bead
        m.icosphere((sx * 0.70, cy - 0.33, 0.00), 0.034, 0, bamboo_rim)
        # Flared crimson silk tassel hanging cleanly below the knot!
        m.lathe(
            [(0.024, 0.0), (0.048, -0.07), (0.076, -0.18), (0.088, -0.27)],
            8, hem_red, pos=(sx * 0.70, cy - 0.35, 0.00), rot=(0, 0, sx * 0.08),
            face_mat_fn=lambda ri, si, n: paper_red if si % 2 == 0 else hem_red,
        )

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "lanterngrin.glb"
    mesh.export_glb(out, target_h=1.60, max_w=1.64, max_d=0.88, max_tris=2600)
