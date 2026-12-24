"""Low-poly GLB generator for Drizzle Bead (Night Gallery figure #10).

Reference: art-source/shelf-atlas/display-lab/casting/refs/drip_harpist.jpg
Target size: 1.30 x 1.50 x 0.89 m (stay <= W, D; match H = 1.50 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, v_add, v_scale, v_lerp, xform


def build() -> MeshBuilder:
    m = MeshBuilder("drizzle_bead")

    # Wet slate-blue drum body + pale silver rim + warm woven straw lid & fringe + bone bow + glowing water drops!
    slate_mid = m.mat("slate_mid", "#4e596b")
    slate_dark = m.mat("slate_dark", "#2f3745")
    slate_rim = m.mat("slate_rim", "#8797b0")

    straw_light = m.mat("straw_light", "#cfc0a2")
    straw_mid = m.mat("straw_mid", "#9e8e72")
    straw_dark = m.mat("straw_dark", "#6b5f4a")

    bone_cream = m.mat("bone_cream", "#f0e6cc")
    bone_shade = m.mat("bone_shade", "#c4b698")

    eye_black = m.mat("eye_black", "#10141c")
    eye_glint = m.mat("eye_glint", "#ffffff", glow=True)

    # Glistening cyan water droplets (glowing so they shimmer like wet beads in dark rooms!)
    drop_cyan = m.mat("drop_cyan", "#7ce0ff", glow=True)
    drop_core = m.mat("drop_core", "#e8fbff", glow=True)
    string_pale = m.mat("string_pale", "#b4cde0")

    # 1. WIDE FLATTENED SLATE DRUM BODY (y: 0.43 -> 0.72, rx ~ 0.35, rz ~ 0.32)
    cy = 0.58
    drum_prof = [
        (0.14, cy - 0.15),
        (0.27, cy - 0.11),
        (0.35, cy - 0.03),
        (0.365, cy + 0.06),
        (0.34, cy + 0.125),
        (0.28, cy + 0.140),
    ]
    m.lathe(
        drum_prof, 14, slate_mid, scale=(1.04, 1.0, 0.90),
        face_mat_fn=lambda ri, si, n: slate_rim if ri == 4 else (slate_dark if ri <= 1 else slate_mid),
    )

    # 2. WOVEN STRAW LID, CROSSED ROPE STRAPS & HANGING KNOTTED ROPE FRINGE!
    # Concentric stepped woven lid disc on top of drum
    lid_prof = [
        (0.325, cy + 0.128),
        (0.335, cy + 0.155),
        (0.270, cy + 0.172),
        (0.180, cy + 0.180),
        (0.080, cy + 0.184),
        (0.001, cy + 0.186),
    ]
    m.lathe(
        lid_prof, 14, straw_light, scale=(1.04, 1.0, 0.90),
        face_mat_fn=lambda ri, si, n: straw_light if (ri % 2 == 0) else straw_mid,
    )

    # Braided rope belt encircling the drum perimeter (y = cy - 0.025)
    belt_pts = [(0.378 * 1.04 * math.cos(TAU * i / 14), cy - 0.022, 0.378 * 0.90 * math.sin(TAU * i / 14)) for i in range(14)]
    m.tube(belt_pts, 0.018, 4, straw_light, closed_loop=True, face_mat_fn=lambda ri, si, n: straw_light if n[1] > 0 else straw_mid)

    # Two crossed rope straps arching over the woven lid down into the belt (matching portrait!)
    for sx in (-1, 1):
        strap = [
            (sx * 0.19, cy - 0.02,  0.295),
            (sx * 0.21, cy + 0.13,  0.265),
            (sx * 0.16, cy + 0.188, 0.12),
            (sx * 0.16, cy + 0.188, -0.12),
            (sx * 0.21, cy + 0.13, -0.265),
            (sx * 0.19, cy - 0.02, -0.295),
        ]
        m.tube(strap, 0.013, 4, straw_light)

    # 16 Hanging knotted rope fringe tassels all around the drum perimeter (front, sides & back!)
    for i in range(16):
        ang = TAU * i / 16.0
        ca, sa = math.cos(ang), math.sin(ang)
        rx, rz = 0.380 * 1.04, 0.380 * 0.90
        top = (rx * ca, cy - 0.025, rz * sa)
        # Small rope knot bead at belt
        m.box(top[0], top[1], top[2], 0.032, 0.028, 0.032, straw_light, rot=(0, -ang, 0))
        # Tapered hanging fringe tuft
        bot = (rx * 1.05 * ca, cy - 0.145, rz * 1.05 * sa)
        m.crystal(top, bot, 0.024, segs=3, mid_t=0.80, mid_scale=1.15, base_scale=0.65, facet_mats=[straw_light, straw_mid, straw_dark], cap_base=False)

    # 3. ROW OF 6 SMALL GLOSSY BEAD EYES (WITH CRISP WHITE GLINTS) & CALM SLIT MOUTH (+Z FRONT!)
    for k in range(6):
        t = (k - 2.5) / 2.5  # -1.0 .. +1.0
        az = t * 0.44
        ex = 0.365 * 1.04 * math.sin(az)
        ez = 0.365 * 0.90 * math.cos(az) + 0.008
        ey = cy + 0.072 - 0.008 * (t * t)
        # Glossy dark bead eye
        m.icosphere((ex, ey, ez), 0.024, 0, eye_black)
        # Crisp glowing white glint dot on upper-right of each bead eye so face reads at 4 m!
        m.box(ex + 0.006, ey + 0.007, ez + 0.022, 0.011, 0.011, 0.008, eye_glint)

    # Calm horizontal recessed slit mouth below eyes + subtle wet slate lower lip highlight
    m.ribbon([(-0.12, cy + 0.024, 0.326), (0.0, cy + 0.022, 0.336), (0.12, cy + 0.024, 0.326)], 0.016, 0.014, eye_black, up_hint=(0, 0, 1))
    m.ribbon([(-0.11, cy + 0.008, 0.326), (0.0, cy + 0.006, 0.336), (0.11, cy + 0.008, 0.326)], 0.012, 0.010, slate_rim, up_hint=(0, 0, 1))

    # 4. FIVE SLENDER JOINTED SLATE LEGS (all grounded cleanly at Y = 0.0, W <= 1.28, D <= 0.86!)
    # 5 legs: front-center, front-left, front-right, back-left, back-right (matching portrait!)
    leg_angles = [PI * 0.5, 0.32, PI - 0.32, -0.58, -(PI - 0.58)]
    for idx, ang in enumerate(leg_angles):
        ca, sa = math.cos(ang), math.sin(ang)
        hip = (ca * 0.25, cy - 0.09, sa * 0.22)
        knee = (ca * 0.46, 0.35, sa * 0.40)
        mid_s = (ca * 0.47, 0.19, sa * 0.41)
        foot = (ca * 0.43, 0.00, sa * 0.38)
        m.tube(
            [hip, knee, mid_s, foot],
            [0.044, 0.038, 0.026, 0.010], 5, slate_mid,
            face_mat_fn=lambda ri, si, n: slate_rim if n[1] > 0.35 else (slate_dark if n[1] < -0.3 else slate_mid),
        )

    # 5. TWO LONG SLENDER ARMS WITH CLEAR FINGERS, BONE BOW & SPOOL BRACELET (W <= 1.28!)
    # LEFT ARM (-X, viewer's left): sweeps wide out & high up to hold the curved bone harp bow!
    arm_l = [
        (-0.34, cy + 0.05, 0.00),
        (-0.48, cy + 0.22, 0.00),
        (-0.57, cy + 0.44, 0.01),
        (-0.52, cy + 0.63, 0.01),
        (-0.44, cy + 0.78, 0.02),
    ]
    m.tube(arm_l, [0.046, 0.038, 0.034, 0.030, 0.026], 6, slate_mid, face_mat_fn=lambda ri, si, n: slate_rim if n[1] > 0.2 or n[0] < -0.4 else slate_dark)

    # Left Hand (-X) with CLEAR FINGERS gripping the curved bone bow!
    lh = (-0.43, cy + 0.80, 0.02)
    m.box(lh[0] + 0.02, lh[1] + 0.02, lh[2], 0.068, 0.052, 0.042, slate_rim, rot=(0, 0, -0.35))
    # 3 distinct curved fingers wrapping over top of bow + thumb underneath!
    m.tube([lh, (-0.36, cy + 0.89, 0.03), (-0.28, cy + 0.86, 0.03)], [0.014, 0.011, 0.007], 4, slate_rim)
    m.tube([lh, (-0.37, cy + 0.86, 0.00), (-0.30, cy + 0.83, 0.00)], [0.013, 0.010, 0.007], 4, slate_mid)
    m.tube([lh, (-0.38, cy + 0.82, -0.02), (-0.32, cy + 0.78, -0.02)], [0.012, 0.009, 0.006], 4, slate_dark)
    m.tube([lh, (-0.36, cy + 0.76, 0.04), (-0.31, cy + 0.78, 0.04)], [0.014, 0.010, 0.007], 4, slate_rim)

    # RIGHT ARM (+X, viewer's right): sweeps out, wears bone spool bracelet, reaches up to pluck a drop!
    arm_r = [
        ( 0.34, cy + 0.05, 0.00),
        ( 0.50, cy + 0.16, 0.00),
        ( 0.58, cy + 0.32, 0.01),
        ( 0.50, cy + 0.48, 0.02),
        ( 0.38, cy + 0.58, 0.03),
    ]
    m.tube(arm_r, [0.046, 0.038, 0.034, 0.030, 0.026], 6, slate_mid, face_mat_fn=lambda ri, si, n: slate_rim if n[1] > 0.2 or n[0] > 0.4 else slate_dark)

    # Iconic Bone-and-Cord Spool Bracelet dangling neatly from the right forearm!
    sp_c = (0.50, cy + 0.18, 0.01)
    m.tube([(0.53, cy + 0.25, 0.01), (0.50, cy + 0.21, 0.01)], 0.009, 4, straw_light)
    m.lathe([(0.028, -0.05), (0.018, -0.035), (0.020, 0.035), (0.028, 0.05)], 6, bone_cream, pos=sp_c, rot=(0, 0, -0.55), face_mat_fn=lambda ri, si, n: straw_mid if ri == 1 else bone_cream)

    # Right Hand (+X) with CLEAR PINCHING FINGERS plucking a glowing cyan water bead!
    rh = (0.36, cy + 0.60, 0.03)
    m.box(rh[0] - 0.01, rh[1] + 0.01, rh[2], 0.062, 0.055, 0.040, slate_rim, rot=(0, 0, 0.30))
    m.tube([rh, (0.31, cy + 0.70, 0.03), (0.21, cy + 0.66, 0.03)], [0.014, 0.011, 0.007], 4, slate_rim)
    m.tube([rh, (0.29, cy + 0.58, 0.04), (0.21, cy + 0.61, 0.03)], [0.014, 0.011, 0.007], 4, slate_rim)
    m.tube([rh, (0.32, cy + 0.65, 0.00), (0.26, cy + 0.63, 0.00)], [0.012, 0.009, 0.006], 4, slate_mid)
    m.tube([rh, (0.33, cy + 0.61, -0.02), (0.28, cy + 0.58, -0.02)], [0.011, 0.008, 0.006], 4, slate_dark)
    # Hero glistening water bead pinched between fingertips!
    m.icosphere((0.185, cy + 0.635, 0.03), 0.025, 0, drop_cyan, face_mat_fn=lambda n, c: drop_core if n[1] > 0.35 else drop_cyan)

    # 6. CURVED BONE HARP BOW ARCING OVER THE TOP (y -> 1.50!)
    bow_pts = [
        (-0.48, cy + 0.75, 0.02),
        (-0.34, cy + 0.83, 0.02),
        (-0.16, cy + 0.89, 0.02),
        ( 0.02, cy + 0.915, 0.02),
        ( 0.16, cy + 0.895, 0.02),
        ( 0.27, cy + 0.835, 0.02),
    ]
    bow_rads = [0.019, 0.022, 0.023, 0.021, 0.015, 0.006]
    m.tube(bow_pts, bow_rads, 6, bone_cream, face_mat_fn=lambda ri, si, n: bone_cream if n[1] > 0 else bone_shade)

    # 7. SIX FALLING LINES OF GRADUATED WATER DROPS STRUNG FROM THE BOW!
    drop_strings = [
        ((-0.26, cy + 0.855, 0.02), (-0.42, cy + 0.36, 0.02)),
        ((-0.17, cy + 0.885, 0.02), (-0.31, cy + 0.31, 0.02)),
        ((-0.08, cy + 0.905, 0.02), (-0.20, cy + 0.28, 0.02)),
        (( 0.01, cy + 0.915, 0.02), (-0.09, cy + 0.27, 0.02)),
        (( 0.10, cy + 0.905, 0.02), ( 0.02, cy + 0.28, 0.02)),
        (( 0.19, cy + 0.880, 0.02), ( 0.12, cy + 0.32, 0.02)),
    ]
    for top_p, bot_p in drop_strings:
        m.tube([top_p, bot_p], 0.0055, 3, string_pale, cap_start=False, cap_end=False)
        for frac, rad, h_scale in [(0.34, 0.015, 1.3), (0.64, 0.023, 1.45), (0.94, 0.036, 1.55)]:
            dp = v_lerp(top_p, bot_p, frac)
            m.lathe(
                [(0.001, -rad * h_scale * 0.55), (rad * 0.95, -rad * 0.22), (rad * 0.72, rad * 0.32), (0.001, rad * h_scale * 0.95)],
                5, drop_cyan, pos=dp,
                face_mat_fn=lambda ri, si, n: drop_core if (si == 1 and ri in (1, 2)) else drop_cyan,
            )

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "drizzle_bead.glb"
    mesh.export_glb(out, target_h=1.50, max_w=1.30, max_d=0.89, max_tris=2600)
