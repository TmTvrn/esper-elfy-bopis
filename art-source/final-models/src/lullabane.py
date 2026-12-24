"""Low-poly GLB generator for Lullabane (Night Gallery figure #7).

Reference: art-source/shelf-atlas/display-lab/casting/refs/moon_harlequin.jpg
Target size: 1.34 x 1.75 x 0.91 m (stay <= W, D; match H = 1.75 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, v_add, v_lerp, xform


def build() -> MeshBuilder:
    m = MeshBuilder("lullabane")

    # Gothic midnight-indigo & antique moon-cream + gleaming gold bells + lavender rim
    moon_cream = m.mat("moon_cream", "#eee2c2")
    moon_shade = m.mat("moon_shade", "#c8b792")
    indigo_dark = m.mat("indigo_dark", "#252348")
    indigo_mid = m.mat("indigo_mid", "#424078")
    indigo_rim = m.mat("indigo_rim", "#7270b3")
    spiral_violet = m.mat("spiral_violet", "#5c4d94")
    eye_dark = m.mat("eye_dark", "#161224")
    eye_gold = m.mat("eye_gold", "#f5cd47", glow=True)
    bell_gold = m.mat("bell_gold", "#ffd238", glow=True)
    bell_brass = m.mat("bell_brass", "#c9921a")

    # 1. CRESCENT-MOON HEAD IN PROFILE (y: 1.08 -> 1.46, smiling gracefully toward +X / front-right!)
    # Build a crisp beveled 3D crescent moon in XY (extruded along Z with beveled front/back faces)
    # Outer arc from upper brow horn down around cheek to sweeping chin tip + inner profile (forehead, nose, cheek, smile, curled tip!)
    hx, hy, hz = 0.02, 1.24, 0.04
    # Crescent body built by lofting 4 Z-slices (back rim -> back cheek -> front cheek -> front rim) of an 11-point closed profile?
    # Better yet: build crescent as a thick tapering curved tube along the moon spine + sharp nose + curled spiral chin tip!
    # Moon spine from top horn -> back of cheek -> lower jaw -> sweeping upward chin -> tight spiral tip!
    crescent_pts = [
        (hx + 0.04, hy + 0.22, hz),
        (hx - 0.04, hy + 0.14, hz),
        (hx - 0.07, hy + 0.03, hz),
        (hx - 0.03, hy - 0.08, hz),
        (hx + 0.06, hy - 0.13, hz),
        (hx + 0.17, hy - 0.12, hz),
        (hx + 0.25, hy - 0.07, hz),
        (hx + 0.28, hy - 0.01, hz),
        (hx + 0.25, hy + 0.03, hz),
        (hx + 0.21, hy + 0.01, hz),
        (hx + 0.23, hy - 0.02, hz),
    ]
    crescent_rads = [0.024, 0.078, 0.108, 0.098, 0.078, 0.056, 0.034, 0.022, 0.017, 0.013, 0.008]
    m.tube(
        crescent_pts, crescent_rads, 7, moon_cream, scale_xy=(0.88, 1.05),
        face_mat_fn=lambda ri, si, n: moon_cream if (n[2] > -0.15 or n[0] > 0.3) else moon_shade,
    )
    # Crisp pointed moon nose jutting out from the inner crescent curve (+X)
    m.crystal(
        (hx + 0.03, hy + 0.03, hz), (hx + 0.135, hy + 0.015, hz + 0.01),
        0.042, segs=4, mid_t=0.35, facet_mats=[moon_cream, moon_cream, moon_shade, moon_shade], cap_base=False,
    )

    # SLY HEAVY-LIDDED EYE, CHEEK SPIRAL & STITCHED SLY SMILE ON BOTH FRONT (+Z) AND BACK (-Z) SIDES OF CRESCENT!
    # Front (+Z) is the hero face; adding subtle mirrored moon features on (-Z) makes the 360 profile look awesome from behind too!
    for sz in (1, -1):
        # Heavy-lidded sleepy-sly eye socket
        ex, ey, ez = hx + 0.005, hy + 0.042, hz + sz * 0.084
        # Purple eye shadow rim
        m.box(ex, ey, ez, 0.082, 0.068, 0.016, indigo_mid, rot=(0, 0, -0.12))
        # Glowing sly golden eye lower half
        m.box(ex + 0.006, ey - 0.010, ez + sz * 0.010, 0.060, 0.030, 0.012, eye_gold, rot=(0, 0, -0.08))
        # Dark pupil tucked under the heavy lid
        m.box(ex + 0.012, ey - 0.010, ez + sz * 0.017, 0.020, 0.022, 0.008, eye_dark)
        # Heavy drooping indigo-rim upper eyelid
        m.box(ex, ey + 0.014, ez + sz * 0.014, 0.078, 0.028, 0.016, indigo_rim, rot=(0, 0, -0.18))
        # Dark lash border line across lid
        m.box(ex, ey + 0.001, ez + sz * 0.020, 0.076, 0.008, 0.008, eye_dark, rot=(0, 0, -0.14))

        # Sly curving stitched smile running from below nose all the way into the curled chin tip!
        smile_pts = [
            (hx + 0.04, hy - 0.035, hz + sz * 0.072),
            (hx + 0.09, hy - 0.085, hz + sz * 0.064),
            (hx + 0.16, hy - 0.105, hz + sz * 0.046),
            (hx + 0.23, hy - 0.072, hz + sz * 0.028),
            (hx + 0.27, hy - 0.015, hz + sz * 0.018),
        ]
        m.ribbon(smile_pts, 0.012, 0.010, eye_dark, up_hint=(0, 0, sz))

        # Raised violet cheek spiral!
        sp_pts = []
        for k in range(9):
            t = k / 8.0
            a = t * TAU * 1.25
            r = 0.034 * (1.0 - 0.78 * t)
            sp_pts.append((hx - 0.025 + r * math.cos(a), hy - 0.042 + r * math.sin(a), hz + sz * 0.088))
        m.ribbon(sp_pts, 0.010, 0.008, spiral_violet, up_hint=(0, 0, sz))

    # 2. INDIGO HOOD BACK & CURLING STRIPED JESTER CAP (y: 1.05 -> 1.75!)
    # Indigo hood hugging the back/left side of the crescent moon
    hood_pts = [
        (hx - 0.04, hy - 0.16, hz - 0.01),
        (hx - 0.11, hy - 0.04, hz - 0.01),
        (hx - 0.12, hy + 0.09, hz - 0.01),
        (hx - 0.06, hy + 0.21, hz - 0.01),
        (hx + 0.02, hy + 0.27, hz - 0.01),
    ]
    m.tube(hood_pts, [0.115, 0.120, 0.115, 0.100, 0.075], 7, indigo_mid, face_mat_fn=lambda ri, si, n: indigo_rim if n[1] > 0.35 or n[0] < -0.5 else indigo_dark)

    # Curling striped jester cap tail arching gracefully up & curling to viewer's left (-X)!
    cap_pts = [
        (hx - 0.02, hy + 0.25, hz - 0.01),
        (hx - 0.07, hy + 0.36, hz - 0.01),
        (hx - 0.16, hy + 0.44, hz - 0.01),
        (hx - 0.27, hy + 0.43, hz - 0.01),
        (hx - 0.35, hy + 0.35, hz - 0.01),
        (hx - 0.35, hy + 0.24, hz - 0.01),
        (hx - 0.27, hy + 0.18, hz - 0.01),
        (hx - 0.19, hy + 0.21, hz - 0.01),
        (hx - 0.17, hy + 0.29, hz - 0.01),
        (hx - 0.22, hy + 0.32, hz - 0.01),
        (hx - 0.25, hy + 0.28, hz - 0.01),
    ]
    cap_rads = [0.088, 0.078, 0.066, 0.056, 0.048, 0.040, 0.033, 0.026, 0.020, 0.015, 0.008]
    cap_mats = [indigo_dark if i % 2 == 0 else moon_cream for i in range(len(cap_pts) - 1)]
    m.tube(cap_pts, cap_rads, 6, indigo_dark, ring_mats=cap_mats)

    # 3. FLARED SCALLOPED HARLEQUIN COLLAR / CAPE WITH SPIRALS & 8 GOLD BELLS (y: 0.65 -> 1.12)
    # 8 scalloped points -> 16 angular vertices around circumference (even = outer peaks, odd = recessed notches!)
    n_skirt = 16
    sk_rings = []
    # 4 rings from tight neck collar down to wide flared scalloped hem
    ring_cfgs = [
        (1.10, 0.105, 0.105, 0.00),
        (0.97, 0.185, 0.175, 0.00),
        (0.82, 0.340, 0.285, 0.02),
        (0.68, 0.440, 0.310, 0.08),  # dramatic scalloped zigzag hem!
    ]
    for y_r, r_peak, r_notch, y_dip in ring_cfgs:
        ring = []
        for i in range(n_skirt):
            ang = TAU * i / n_skirt
            is_peak = (i % 2 == 0)
            rad = r_peak if is_peak else r_notch
            yy = (y_r - y_dip) if is_peak else (y_r + y_dip * 0.45)
            # Slight dynamic dance sway
            ring.append((rad * math.cos(ang), yy, rad * math.sin(ang) * 0.90))
        sk_rings.append(ring)

    def skirt_mat(ri, si, n):
        # Alternate indigo and moon-cream gores (each gore spans 2 segments = 1 peak!)
        gore = (si // 2) % 2
        if gore == 0:
            return indigo_rim if ri == 2 else indigo_mid
        else:
            return moon_cream if (n[1] > -0.1 or ri > 0) else moon_shade

    m.loft(sk_rings, indigo_mid, cap_start=True, cap_end=False, face_mat_fn=skirt_mat, cap_start_mat=indigo_dark)
    # Inner dark underside cone so looking up from cart height shows clean closed dark lining (no hollow shell!)
    inner_hem = [(p[0] * 0.92, p[1] + 0.02, p[2] * 0.92) for p in sk_rings[-1]]
    inner_top = [(0.09 * math.cos(TAU * i / n_skirt), 0.92, 0.09 * math.sin(TAU * i / n_skirt)) for i in range(n_skirt)]
    m.loft([inner_top, inner_hem], indigo_dark, cap_start=True, cap_end=False)
    # Stitch rim thickness between outer hem & inner hem
    for i in range(n_skirt):
        j = (i + 1) % n_skirt
        m.quad(sk_rings[-1][i], sk_rings[-1][j], inner_hem[j], inner_hem[i], indigo_rim if i % 2 == 0 else moon_shade)

    # 8 GLEAMING GOLD JESTER BELLS hanging from each scalloped hem point!
    for i in range(0, n_skirt, 2):
        tip = sk_rings[-1][i]
        # Short striped cord drop
        cord_end = (tip[0] * 1.04, tip[1] - 0.055, tip[2] * 1.04)
        m.tube([tip, cord_end], 0.011, 4, indigo_dark)
        # Faceted glowing gold jester bell!
        bc = (cord_end[0], cord_end[1] - 0.036, cord_end[2])
        m.icosphere(bc, 0.040, 0, bell_gold, face_mat_fn=lambda n, c: bell_gold if n[1] > -0.25 else bell_brass)

    # Raised decorative SPIRAL motifs on front and back indigo gores of the flared collar!
    for gore_ang in (PI * 0.5, -PI * 0.5, 0.12, PI - 0.12):
        # Spiral lying gently on the sloped collar surface around y=0.84, r=0.31
        ca, sa = math.cos(gore_ang), math.sin(gore_ang)
        rad_dir = (ca, 0.35, sa * 0.90)
        tan_dir = (-sa, 0.0, ca)
        up_dir = (-ca * 0.35, 0.92, -sa * 0.35)
        sp_center = (ca * 0.305, 0.83, sa * 0.275)
        spts = []
        for k in range(10):
            t = k / 9.0
            a = t * TAU * 1.25
            r = 0.068 * (1.0 - 0.78 * t)
            u_o, v_o = r * math.cos(a), r * math.sin(a)
            spts.append((
                sp_center[0] + tan_dir[0] * u_o + up_dir[0] * v_o + ca * 0.016,
                sp_center[1] + tan_dir[1] * u_o + up_dir[1] * v_o + 0.008,
                sp_center[2] + tan_dir[2] * u_o + up_dir[2] * v_o + sa * 0.016,
            ))
        m.ribbon(spts, 0.015, 0.010, moon_cream if abs(sa) > 0.5 else indigo_rim, up_hint=(ca, 0.35, sa))

    # 4. STRIPED ARMS (>= 4.2 cm THICK!) & ELONGATED THEATRICAL HANDS WITH CLEAR FINGERS (W <= 1.31!)
    # Left arm (-X, viewer's left): extends out, sharp bend, graceful downward-splayed hand
    arm_l_raw = [(-0.12, 1.03, 0.00), (-0.23, 0.99, 0.01), (-0.33, 0.94, 0.02), (-0.42, 1.00, 0.03), (-0.48, 1.05, 0.04)]
    # Right arm (+X, viewer's right): sweeps up high in a dramatic harlequin flourish!
    arm_r_raw = [( 0.12, 1.03, 0.00), ( 0.24, 1.05, 0.01), ( 0.35, 1.09, 0.02), ( 0.41, 1.22, 0.03), ( 0.46, 1.35, 0.04)]

    for sx, raw_pts in [(-1, arm_l_raw), (1, arm_r_raw)]:
        sub = []
        for k in range(len(raw_pts) - 1):
            sub.append(raw_pts[k])
            sub.append(v_lerp(raw_pts[k], raw_pts[k + 1], 0.5))
        sub.append(raw_pts[-1])
        # Radius 0.025 -> 5.0 cm thick (strictly >= 3 cm thick as required!)
        rads = [0.027 - 0.005 * (i / len(sub)) for i in range(len(sub))]
        amats = [indigo_dark if i % 2 == 0 else moon_cream for i in range(len(sub) - 1)]
        m.tube(sub, rads, 5, moon_cream, ring_mats=amats)

        # Pale expressive harlequin hand with 3 clear curved fingers!
        wr = raw_pts[-1]
        palm = (wr[0] + sx * 0.040, wr[1] + 0.018, wr[2] + 0.005)
        m.box(palm[0], palm[1], palm[2], 0.064, 0.040, 0.032, moon_cream, rot=(0, 0, sx * 0.25))
        finger_offs = [
            ((sx * 0.06,  0.042,  0.010), (sx * 0.105,  0.024,  0.015)),
            ((sx * 0.07,  0.015,  0.000), (sx * 0.115, -0.024,  0.000)),
            ((sx * 0.05, -0.020, -0.010), (sx * 0.090, -0.060, -0.012)),
        ]
        for mid_o, tip_o in finger_offs:
            f_pts = [palm, v_add(palm, mid_o), v_add(palm, tip_o)]
            m.tube(f_pts, [0.014, 0.011, 0.006], 4, moon_cream, ring_mats=[moon_cream, indigo_rim])

    # 5. STRIPED DANCING LEGS & CURLED-TOE JESTER SLIPPERS (standing leg + kicked-up dancing leg!)
    # Standing leg (right leg, planted cleanly at Y = 0.0!)
    leg_stand_raw = [(0.02, 0.74, 0.00), (0.00, 0.54, 0.01), (-0.02, 0.34, 0.01), (-0.03, 0.14, 0.00)]
    ls_sub = []
    for k in range(len(leg_stand_raw) - 1):
        ls_sub.append(leg_stand_raw[k])
        ls_sub.append(v_lerp(leg_stand_raw[k], leg_stand_raw[k + 1], 0.33))
        ls_sub.append(v_lerp(leg_stand_raw[k], leg_stand_raw[k + 1], 0.67))
    ls_sub.append(leg_stand_raw[-1])
    ls_rads = [0.048 - 0.020 * (i / len(ls_sub)) for i in range(len(ls_sub))]
    ls_mats = [indigo_dark if i % 2 == 0 else moon_cream for i in range(len(ls_sub) - 1)]
    m.tube(ls_sub, ls_rads, 6, moon_cream, ring_mats=ls_mats)

    # Standing curled-toe indigo jester slipper (grounded firmly at Y = 0.0!)
    slip1 = [
        (-0.04, 0.14, 0.00),
        (-0.02, 0.05, 0.02),
        ( 0.04, 0.018, 0.04),
        ( 0.13, 0.024, 0.05),
        ( 0.18, 0.075, 0.05),
        ( 0.15, 0.115, 0.05),
        ( 0.11, 0.095, 0.05),
    ]
    m.tube(slip1, [0.038, 0.044, 0.038, 0.028, 0.018, 0.013, 0.008], 5, indigo_dark, face_mat_fn=lambda ri, si, n: indigo_rim if n[1] > 0.3 else indigo_dark)
    # Flat heel/sole contact pad at Y=0.0
    m.box(0.01, 0.012, 0.03, 0.12, 0.024, 0.07, indigo_dark)

    # Kicked-up dancing leg (-X side, playful ballet/harlequin kick!)
    leg_kick_raw = [(-0.06, 0.72, -0.02), (-0.15, 0.56, 0.03), (-0.28, 0.60, -0.02), (-0.39, 0.64, -0.05)]
    lk_sub = []
    for k in range(len(leg_kick_raw) - 1):
        lk_sub.append(leg_kick_raw[k])
        lk_sub.append(v_lerp(leg_kick_raw[k], leg_kick_raw[k + 1], 0.5))
    lk_sub.append(leg_kick_raw[-1])
    lk_rads = [0.042 - 0.014 * (i / len(lk_sub)) for i in range(len(lk_sub))]
    lk_mats = [indigo_dark if i % 2 == 0 else moon_cream for i in range(len(lk_sub) - 1)]
    m.tube(lk_sub, lk_rads, 5, moon_cream, ring_mats=lk_mats)

    # Kicked-up curled-toe indigo slipper!
    slip2 = [
        (-0.39, 0.64, -0.05),
        (-0.46, 0.59, -0.06),
        (-0.48, 0.51, -0.06),
        (-0.43, 0.45, -0.06),
        (-0.38, 0.47, -0.06),
        (-0.40, 0.51, -0.06),
    ]
    m.tube(slip2, [0.034, 0.036, 0.028, 0.020, 0.014, 0.009], 5, indigo_dark, face_mat_fn=lambda ri, si, n: indigo_rim if n[1] > 0.3 else indigo_dark)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "lullabane.glb"
    mesh.export_glb(out, target_h=1.75, max_w=1.34, max_d=0.91, max_tris=2600)
