"""Low-poly GLB generator for Dahl Ironbloom (Night Gallery figure #5).

Reference: art-source/shelf-atlas/display-lab/casting/refs/jet_knuckle.jpg
Target size: 1.50 x 1.70 x 0.56 m (stay <= W, D; match H = 1.70 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, v_add, v_scale, v_lerp, xform


def build() -> MeshBuilder:
    m = MeshBuilder("dahl_ironbloom")

    # Alien blue skin + bright white mohawk crest
    skin_blue = m.mat("skin_blue", "#4b76c9")
    skin_shade = m.mat("skin_shade", "#315194")
    skin_light = m.mat("skin_light", "#759fe8")
    crest_white = m.mat("crest_white", "#f4f6fc")
    crest_shade = m.mat("crest_shade", "#cfd8ea")
    horn_dark = m.mat("horn_dark", "#24376e")

    # Expressive face
    eye_orange = m.mat("eye_orange", "#ff7a14", glow=True)
    eye_dark = m.mat("eye_dark", "#14131d")
    mouth_dark = m.mat("mouth_dark", "#2a1220")

    # Cropped orange jacket + cream collar + 3-gray dark trousers (reads clearly in dark rooms!)
    jacket_orange = m.mat("jacket_orange", "#f26816")
    jacket_dark = m.mat("jacket_dark", "#be460c")
    collar_cream = m.mat("collar_cream", "#eee4d0")
    collar_shade = m.mat("collar_shade", "#cfc1a8")

    cloth_dark = m.mat("cloth_dark", "#22262e")
    cloth_mid = m.mat("cloth_mid", "#3c4354")
    cloth_light = m.mat("cloth_light", "#616c82")

    # Metallic jet gauntlet + glowing cyan jets & rings
    metal_dark = m.mat("metal_dark", "#363c48")
    metal_mid = m.mat("metal_mid", "#647082")
    metal_rim = m.mat("metal_rim", "#9aa9bf")
    jet_cyan = m.mat("jet_cyan", "#30b8ff", glow=True)
    jet_core = m.mat("jet_core", "#dff6ff", glow=True)

    # 1. STRONG ATHLETIC LEGS, CARGO PANTS (3 GRAYS), ORANGE KNEE PLATES & HEAVY BOOTS (y: 0.0 -> 0.88)
    # Pelvis / waist utility belt
    m.lathe(
        [(0.18, 0.74), (0.21, 0.82), (0.19, 0.90), (0.16, 0.96)],
        8, cloth_dark, pos=(0.0, 0.0, 0.0), scale=(1.12, 1.0, 0.82),
        face_mat_fn=lambda ri, si, n: cloth_light if ri == 2 else (cloth_mid if n[2] > 0.25 else cloth_dark),
    )
    # Belt buckle accent
    m.box(0.0, 0.87, 0.165, 0.09, 0.055, 0.03, metal_rim)

    for sx in (-1, 1):
        # Wide brawler stance: hip -> angled knee -> ankle
        hip = (sx * 0.14, 0.82, 0.00)
        knee = (sx * 0.28, 0.48, 0.05)
        shin_mid = (sx * 0.34, 0.31, -0.01)
        ankle = (sx * 0.37, 0.16, 0.00)

        # Muscular thigh (cloth_mid front/outer, cloth_dark inner/back)
        m.tube(
            [hip, v_lerp(hip, knee, 0.5), knee],
            [0.125, 0.118, 0.092], 7, cloth_mid,
            face_mat_fn=lambda ri, si, n, s=sx: cloth_light if (n[0] * s > 0.45 and ri == 0) else (cloth_mid if n[2] > -0.1 else cloth_dark),
        )
        # Distinct lighter gray cargo pocket on outer thigh (breaks up dark legs cleanly!)
        m.box(sx * 0.27, 0.65, 0.03, 0.075, 0.15, 0.13, cloth_light, rot=(0, 0, sx * 0.34), face_mats={"+y": metal_rim})

        # Bloused lower pant leg (knee -> ankle)
        m.tube(
            [knee, shin_mid, ankle],
            [0.094, 0.102, 0.072], 7, cloth_dark,
            face_mat_fn=lambda ri, si, n: cloth_mid if (n[2] > 0.2 or ri == 0) else cloth_dark,
        )

        # BRIGHT ORANGE HEXAGONAL KNEE ARMOR PLATE!
        kx, ky, kz = knee[0], knee[1], knee[2] + 0.092
        m.lathe(
            [(0.074, 0.0), (0.068, 0.025), (0.044, 0.038), (0.001, 0.040)],
            6, jacket_orange, pos=(kx, ky, kz), rot=(PI * 0.5, sx * 0.22, 0.0),
            face_mat_fn=lambda ri, si, n: jacket_orange if ri > 0 else jacket_dark,
        )
        # Knee strap in light steel-gray
        m.box(knee[0], knee[1], knee[2], 0.19, 0.038, 0.18, cloth_light)

        # Heavy combat boot (y: 0.0 -> 0.18) with orange sole & 3 orange toe-claws!
        bx, bz = sx * 0.38, 0.04
        bry = -sx * 0.24
        # Boot cuff collar in cloth_light
        m.box(sx * 0.37, 0.165, 0.005, 0.155, 0.055, 0.165, cloth_light, rot=(0, bry, 0))
        # Boot upper
        m.wedge_box(bx, 0.095, bz, bot_w=0.16, top_w=0.145, h=0.11, bot_d=0.28, top_d=0.19, mat=cloth_dark, rot=(0, bry, 0), face_mats={"+y": cloth_mid, "+x": cloth_mid, "-x": cloth_mid})
        # Bright orange lugged boot sole (grounded cleanly at y = 0.0!)
        m.box(bx, 0.020, bz + 0.005, 0.175, 0.040, 0.30, jacket_orange, rot=(0, bry, 0), face_mats={"-y": jacket_dark})
        # 3 orange toe-claw bumper ribs at the front of the boot
        for tc in (-0.045, 0.0, 0.045):
            pt = xform((tc, 0.055, 0.145), (bx, 0.0, bz), (0, bry, 0))
            m.box(pt[0], pt[1], pt[2], 0.026, 0.062, 0.032, jacket_orange, rot=(0.25, bry, 0))

    # 2. ATHLETIC TORSO, DARK FITTED TOP, CROPPED ORANGE JACKET & CREAM COLLAR (y: 0.90 -> 1.37)
    # Inner fitted dark bodysuit torso
    m.lathe(
        [(0.145, 0.92), (0.140, 1.03), (0.178, 1.18), (0.170, 1.30), (0.095, 1.37)],
        8, cloth_dark, pos=(0.0, 0.0, 0.0), scale=(1.10, 1.0, 0.78),
        face_mat_fn=lambda ri, si, n: skin_blue if ri == 3 else (cloth_mid if (ri == 1 and n[2] > 0.3) else cloth_dark),
    )
    # Sculpted chest contour
    for sx in (-1, 1):
        m.box(sx * 0.072, 1.185, 0.115, 0.125, 0.115, 0.085, cloth_mid, rot=(0.15, -sx * 0.18, 0), face_mats={"-y": cloth_dark})

    # CROPPED VIBRANT ORANGE JACKET (open in front, full wrapped panels on sides & back!)
    # Back jacket panel (y: 1.03 -> 1.35)
    m.wedge_box(0.0, 1.19, -0.095, bot_w=0.34, top_w=0.44, h=0.32, bot_d=0.14, top_d=0.16, mat=jacket_orange, face_mats={"-z": jacket_orange, "+y": collar_cream, "-y": jacket_dark})
    # Jacket back vertical seam & belt hem detail (designed back!)
    m.box(0.0, 1.18, -0.172, 0.055, 0.28, 0.018, jacket_dark)
    m.box(0.0, 1.035, -0.115, 0.36, 0.042, 0.13, cloth_light)
    # Left & right open front jacket lapels + front pockets
    for sx in (-1, 1):
        m.box(sx * 0.165, 1.17, 0.06, 0.135, 0.28, 0.16, jacket_orange, rot=(0, -sx * 0.18, 0), face_mats={"-y": jacket_dark, "+x": jacket_orange, "-x": jacket_orange})
        # Chest pocket flap on jacket
        m.box(sx * 0.155, 1.14, 0.142, 0.082, 0.075, 0.025, jacket_dark, rot=(0, -sx * 0.18, 0))
        # Silver zipper trim strip along inner jacket opening
        m.box(sx * 0.102, 1.16, 0.138, 0.016, 0.25, 0.020, metal_rim)

    # THICK FLUFFY CREAM SHEARLING COLLAR wrapping around neck & upper chest!
    collar_pts = [
        (-0.11, 1.29,  0.14),
        (-0.19, 1.33,  0.08),
        (-0.19, 1.35, -0.06),
        (-0.08, 1.37, -0.14),
        ( 0.08, 1.37, -0.14),
        ( 0.19, 1.35, -0.06),
        ( 0.19, 1.33,  0.08),
        ( 0.11, 1.29,  0.14),
    ]
    m.tube(collar_pts, 0.056, 6, collar_cream, face_mat_fn=lambda ri, si, n: collar_cream if n[1] > -0.1 else collar_shade)

    # 3. ALIEN BLUE HEAD, WHITE MOHAWK CREST, HORNS & EXPRESSIVE FACE (y: 1.35 -> 1.70)
    # Blue neck
    m.lathe([(0.068, 1.32), (0.060, 1.40)], 6, skin_shade, pos=(0.0, 0.0, 0.01))
    # Sculpted alien head (slight confident chin & cheek taper)
    hx, hy, hz = 0.0, 1.49, 0.02
    m.lathe(
        [(0.025, -0.105), (0.072, -0.068), (0.104, -0.010), (0.112, 0.048), (0.095, 0.095), (0.045, 0.118)],
        8, skin_blue, pos=(hx, hy, hz), scale=(0.94, 1.0, 1.04),
        face_mat_fn=lambda ri, si, n: skin_light if (n[1] > 0.35 or n[2] > 0.6) else (skin_shade if n[1] < -0.2 else skin_blue),
    )
    # Pointed alien ears
    for sx in (-1, 1):
        m.spike((hx + sx * 0.095, hy + 0.005, hz - 0.005), (hx + sx * 0.145, hy + 0.042, hz - 0.03), 0.024, 4, skin_shade, skin_blue, 0.5)

    # TWO CURVED DARK-BLUE HORNS flanking the white crest!
    for sx in (-1, 1):
        h_pts = [
            (hx + sx * 0.065, hy + 0.085, hz + 0.015),
            (hx + sx * 0.115, hy + 0.125, hz + 0.005),
            (hx + sx * 0.130, hy + 0.175, hz - 0.015),
        ]
        m.tube(h_pts, [0.026, 0.018, 0.006], 5, horn_dark)

    # SWEPT-BACK SPIKY WHITE MOHAWK CREST (reaches y = 1.70!)
    crest_spikes = [
        ((hx, hy + 0.095, hz + 0.065), (hx, hy + 0.210, hz + 0.035), 0.042),
        ((hx, hy + 0.098, hz + 0.025), (hx, hy + 0.212, hz - 0.025), 0.048),
        ((hx, hy + 0.085, hz - 0.025), (hx, hy + 0.190, hz - 0.095), 0.046),
        ((hx, hy + 0.055, hz - 0.065), (hx, hy + 0.145, hz - 0.155), 0.042),
        ((hx, hy + 0.010, hz - 0.085), (hx, hy + 0.085, hz - 0.175), 0.036),
        # Side volume tufts of mohawk
        ((hx - 0.025, hy + 0.092, hz + 0.02), (hx - 0.055, hy + 0.190, hz - 0.02), 0.032),
        ((hx + 0.025, hy + 0.092, hz + 0.02), (hx + 0.055, hy + 0.190, hz - 0.02), 0.032),
    ]
    for bpt, tpt, rad in crest_spikes:
        m.crystal(bpt, tpt, rad, segs=4, mid_t=0.35, facet_mats=[crest_white, crest_white, crest_shade, crest_shade], cap_base=False)

    # EXPRESSIVE FACE THAT READS AT 4 M!
    for sx in (-1, 1):
        ex = hx + sx * 0.044
        ey = hy + 0.018
        ez = hz + 0.104
        # Dark lash / fierce angled brow ridge
        m.box(ex + sx * 0.004, ey + 0.022, ez + 0.004, 0.048, 0.012, 0.016, eye_dark, rot=(0, -sx * 0.22, sx * 0.28))
        # Glowing bright orange slanted alien eye
        m.box(ex, ey + 0.004, ez + 0.006, 0.040, 0.020, 0.014, eye_orange, rot=(0, -sx * 0.22, sx * 0.26))
        # Sharp vertical dark slit pupil
        m.box(ex, ey + 0.004, ez + 0.014, 0.009, 0.018, 0.006, eye_dark, rot=(0, -sx * 0.22, 0))
        # Twin white cheek war-stripes!
        m.box(hx + sx * 0.068, hy - 0.022, hz + 0.088, 0.044, 0.011, 0.010, crest_white, rot=(0, -sx * 0.48, sx * 0.18))
        m.box(hx + sx * 0.065, hy - 0.042, hz + 0.084, 0.038, 0.010, 0.010, crest_white, rot=(0, -sx * 0.48, sx * 0.12))

    # Confident grinning mouth with white teeth strip
    m.box(hx, hy - 0.048, hz + 0.095, 0.064, 0.026, 0.016, mouth_dark)
    m.box(hx, hy - 0.042, hz + 0.102, 0.056, 0.011, 0.008, crest_white)

    # 4. RIGHT ARM (-X, VIEWER'S LEFT): HERO GIANT JET GAUNTLET WITH 3 BLUE JETS & 2 GLOWING RINGS!
    # Blue upper shoulder with white war-stripe + rolled orange sleeve
    sh_r = (-0.23, 1.28, 0.00)
    elb_r = (-0.37, 1.15, 0.02)
    m.tube([sh_r, elb_r], [0.082, 0.078], 6, skin_blue, face_mat_fn=lambda ri, si, n: crest_white if si in (1, 2) else skin_blue)
    # Rolled orange jacket cuff around elbow
    m.tube([v_lerp(sh_r, elb_r, 0.42), elb_r, (-0.43, 1.17, 0.05)], [0.098, 0.102, 0.092], 6, jacket_orange, face_mat_fn=lambda ri, si, n: jacket_dark if n[1] < -0.3 else jacket_orange)

    # GIANT METALLIC JET-KNUCKLE GAUNTLET angled forward-upward! (staying within W <= 1.48!)
    # Gauntlet axis points from rear thrusters (-0.61, 1.19, -0.02) -> massive fist (-0.35, 1.30, 0.16)
    g_back = (-0.58, 1.19, -0.02)
    g_mid = (-0.47, 1.24, 0.06)
    g_fist = (-0.36, 1.29, 0.14)
    # Heavy octagonal gunmetal gauntlet body
    m.tube(
        [g_back, g_mid, g_fist],
        [0.118, 0.132, 0.115], 8, metal_mid,
        face_mat_fn=lambda ri, si, n: metal_rim if n[1] > 0.45 else (metal_mid if n[2] > 0.0 else metal_dark),
    )
    # 3 distinct cylindrical piston thruster barrels mounted around the rear of the gauntlet
    thruster_offs = [
        ( 0.00,  0.075, -0.03),
        (-0.02,  0.000, -0.07),
        ( 0.00, -0.072, -0.03),
    ]
    for ox, oy, oz in thruster_offs:
        tb_start = (g_back[0] + ox + 0.07, g_back[1] + oy + 0.03, g_back[2] + oz + 0.04)
        tb_end = (g_back[0] + ox - 0.02, g_back[1] + oy - 0.01, g_back[2] + oz - 0.02)
        m.tube([tb_start, tb_end], [0.040, 0.044], 6, metal_dark, face_mat_fn=lambda ri, si, n: metal_rim if n[1] > 0.4 else metal_dark)
        # GLOWING CYAN JET FLAME shooting out the back/side (-X, -Z)!
        flame_tip = (tb_end[0] - 0.16, tb_end[1] - 0.06, tb_end[2] - 0.09)
        m.crystal(tb_end, flame_tip, 0.038, segs=5, mid_t=0.28, mid_scale=1.05, base_scale=0.85, mat=jet_cyan, cap_base=False)
        core_tip = (tb_end[0] - 0.11, tb_end[1] - 0.04, tb_end[2] - 0.06)
        m.crystal(tb_end, core_tip, 0.020, segs=4, mid_t=0.25, mat=jet_core, cap_base=False)

    # Armored knuckle plates & curled steel fist at front of gauntlet
    m.chamfer_box(g_fist[0] + 0.03, g_fist[1] + 0.01, g_fist[2] + 0.03, 0.16, 0.16, 0.15, 0.025, metal_dark, rot=(0.2, 0.55, 0.35), face_mats={"+y": metal_rim, "+z": metal_mid})
    # Armored thumb
    m.box(g_fist[0] + 0.08, g_fist[1] - 0.05, g_fist[2] + 0.06, 0.065, 0.085, 0.07, metal_rim, rot=(0.2, 0.5, 0.3))

    # TWO GLOWING CYAN ENERGY RINGS orbiting cleanly around the gauntlet!
    # Gauntlet axis approx dir_g = (0.72, 0.33, 0.61) normalized
    ax_g = (0.72, 0.33, 0.61)
    u_g = (-0.58, 0.78, 0.24)
    v_g = (-0.38, -0.52, 0.76)
    for rc_pt, r_rad in [(v_lerp(g_back, g_mid, 0.55), 0.172), (v_lerp(g_mid, g_fist, 0.45), 0.168)]:
        ring_pts = []
        for k in range(12):
            a = TAU * k / 12.0
            ca, sa = math.cos(a) * r_rad, math.sin(a) * r_rad
            ring_pts.append((
                rc_pt[0] + u_g[0] * ca + v_g[0] * sa,
                rc_pt[1] + u_g[1] * ca + v_g[1] * sa,
                rc_pt[2] + u_g[2] * ca + v_g[2] * sa,
            ))
        m.tube(ring_pts, 0.017, 4, jet_cyan, closed_loop=True)

    # 5. LEFT ARM (+X, VIEWER'S RIGHT): SLEEK VAMBRACE & GESTURING BLUE HAND WITH CLEAR FINGERS!
    sh_l = (0.23, 1.28, 0.00)
    elb_l = (0.41, 1.12, 0.03)
    wr_l = (0.58, 1.23, 0.08)
    # Blue shoulder with white stripe
    m.tube([sh_l, v_lerp(sh_l, elb_l, 0.50)], [0.076, 0.072], 6, skin_blue, face_mat_fn=lambda ri, si, n: crest_white if si in (1, 2) else skin_blue)
    # Rolled orange sleeve around elbow
    m.tube([v_lerp(sh_l, elb_l, 0.42), elb_l], [0.094, 0.092], 6, jacket_orange, face_mat_fn=lambda ri, si, n: jacket_dark if n[1] < -0.3 else jacket_orange)
    # Sleek armored gunmetal forearm vambrace
    m.tube([elb_l, wr_l], [0.082, 0.068], 6, metal_mid, face_mat_fn=lambda ri, si, n: metal_rim if n[1] > 0.35 else metal_dark)
    # Blue palm & clear gesturing fingers (beckoning pose like portrait!)
    palm = (0.63, 1.28, 0.10)
    m.box(palm[0], palm[1], palm[2], 0.085, 0.095, 0.065, skin_blue, rot=(0.0, -0.35, -0.45), face_mats={"+y": skin_light})
    # Thumb + 3 distinct fingers
    m.tube([palm, (0.71, 1.32, 0.11)], [0.020, 0.014], 4, skin_blue)
    m.tube([(0.64, 1.32, 0.11), (0.62, 1.41, 0.13)], [0.019, 0.012], 4, skin_light)
    m.tube([(0.61, 1.31, 0.12), (0.58, 1.37, 0.15)], [0.018, 0.012], 4, skin_blue)
    m.tube([(0.66, 1.30, 0.08), (0.68, 1.36, 0.08)], [0.017, 0.011], 4, skin_shade)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "dahl_ironbloom.glb"
    mesh.export_glb(out, target_h=1.70, max_w=1.50, max_d=0.56, max_tris=2600)
