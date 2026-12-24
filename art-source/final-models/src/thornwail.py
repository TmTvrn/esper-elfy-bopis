"""Low-poly GLB generator for Thornwail (Night Gallery figure #3).

Reference: art-source/shelf-atlas/display-lab/casting/refs/thornwail.jpg
Target size: 1.83 x 1.70 x 1.00 m (stay <= W, D; match H = 1.70 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, v_add, v_scale, v_lerp, xform


def spiral_points(center, radius_start, radius_end, turns, steps, plane="xy", dir_sign=1.0, z_drift=0.0):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        ang = dir_sign * turns * TAU * t
        r = radius_start * (1.0 - t) + radius_end * t
        u = r * math.cos(ang)
        v = r * math.sin(ang)
        if plane == "xy":
            pts.append((center[0] + u, center[1] + v, center[2] + z_drift * t))
        elif plane == "yz":
            pts.append((center[0] + z_drift * t, center[1] + v, center[2] + u))
        else:
            pts.append((center[0] + u, center[1] + z_drift * t, center[2] + v))
    return pts


def build() -> MeshBuilder:
    m = MeshBuilder("thornwail")

    # Palette with bright ivory mask/stripes and light ash-lavender vine rim for dark rooms
    mask_pale = m.mat("mask_pale", "#ece4d8")
    mask_shade = m.mat("mask_shade", "#c7bbb0")
    stripe_dark = m.mat("stripe_dark", "#3e2c48")
    vine_dark = m.mat("vine_dark", "#2a1f29")
    vine_mid = m.mat("vine_mid", "#4e3a50")
    vine_rim = m.mat("vine_rim", "#866b8a")
    crimson_deep = m.mat("crimson_deep", "#590c1e")
    crimson_bright = m.mat("crimson_bright", "#d91e36")
    tear_violet = m.mat("tear_violet", "#523564")
    eye_dark = m.mat("eye_dark", "#18111c")
    eye_glint = m.mat("eye_glint", "#fffaf0", glow=True)

    # 1. PALE WAILING MASK HEAD (centered around y=1.18, z=0.14)
    # Rounded oval pale mask dome + dark vine back-shell
    hx, hy, hz = 0.0, 1.18, 0.13
    def head_mat(nrm, cen):
        if cen[2] > hz + 0.01:
            return mask_pale if nrm[2] > 0.35 else mask_shade
        return vine_mid if nrm[1] > 0.2 else vine_dark

    m.icosphere((hx, hy, hz), 0.175, 1, mask_pale, scale=(1.02, 1.14, 0.88), face_mat_fn=head_mat)

    # Facial features on the pale mask (+Z front, surface ~ z = 0.28)
    # Two large terrified dark-ringed eyes with bright pale sclera, dark pupils, white glint, sad tilted brows & violet weeping tears
    for sx in (-1, 1):
        ex = hx + sx * 0.068
        ey = hy + 0.048
        ez = hz + 0.132
        # Dark hollow socket ring (8-sided disc slightly proud of mask)
        m.lathe([(0.001, 0.0), (0.048, 0.0), (0.048, 0.016), (0.036, 0.018)], 8, eye_dark, pos=(ex, ey, ez), rot=(PI * 0.5, 0, 0))
        # Pale eyeball inside socket
        m.lathe([(0.001, 0.0), (0.032, 0.014), (0.022, 0.024), (0.001, 0.026)], 8, mask_pale, pos=(ex, ey, ez + 0.002), rot=(PI * 0.5, 0, 0))
        # Dark pupil
        m.lathe([(0.001, 0.0), (0.015, 0.022), (0.001, 0.028)], 6, eye_dark, pos=(ex, ey, ez + 0.006), rot=(PI * 0.5, 0, 0))
        # Tiny bright specular eye glint (glowing so face reads at 4m in dark rooms!)
        m.box(ex + 0.007, ey + 0.008, ez + 0.034, 0.010, 0.010, 0.008, eye_glint)
        # Sad downturned brow bar
        m.box(ex + sx * 0.006, ey + 0.052, ez + 0.004, 0.072, 0.018, 0.020, eye_dark, rot=(0, 0, -sx * 0.36))
        # Dark purple weeping tear streak down cheek
        m.ribbon(
            [(ex - sx * 0.005, ey - 0.040, ez + 0.002), (ex - sx * 0.010, ey - 0.085, ez - 0.004), (ex - sx * 0.016, ey - 0.135, ez - 0.022)],
            [0.026, 0.020, 0.012], 0.012, tear_violet, up_hint=(0, 0, 1),
        )

    # Small triangular dark nose notch
    m.tri((0.0, hy + 0.015, hz + 0.156), (-0.016, hy - 0.012, hz + 0.154), (0.016, hy - 0.012, hz + 0.154), eye_dark)

    # Wide-open wailing crimson mouth (tall dramatic arch!)
    my, mz = hy - 0.082, hz + 0.125
    mouth_outer = []
    mouth_inner = []
    n_m = 10
    for i in range(n_m):
        ang = TAU * i / n_m
        ca, sa = math.cos(ang), math.sin(ang)
        # Wider at bottom, peaked arch at top like portrait
        w_scale = 0.064 * (1.0 - 0.18 * sa)
        h_scale = 0.088
        mouth_outer.append((ca * w_scale * 1.15, my + sa * h_scale * 1.12, mz + 0.016 - 0.020 * (ca * ca)))
        mouth_inner.append((ca * w_scale * 0.82, my + sa * h_scale * 0.80, mz - 0.010))
    for i in range(n_m):
        j = (i + 1) % n_m
        m.quad(mouth_outer[i], mouth_outer[j], mouth_inner[j], mouth_inner[i], eye_dark if i in (1, 2, 3) else crimson_bright)
    m.poly(mouth_inner, crimson_deep, center=(0.0, my, mz - 0.025))
    # Bright crimson wailing tongue streak + small jagged pale fangs
    m.box(0.0, my - 0.030, mz + 0.006, 0.056, 0.055, 0.018, crimson_bright)
    for tx in (-0.026, 0.0, 0.026):
        m.tri((tx - 0.011, my + 0.068, mz + 0.016), (tx + 0.011, my + 0.068, mz + 0.016), (tx, my + 0.042, mz + 0.018), mask_pale)

    # Forehead stitch mark
    m.box(0.0, hy + 0.145, hz + 0.095, 0.070, 0.012, 0.014, eye_dark)
    for sx in (-0.020, 0.0, 0.020):
        m.box(sx, hy + 0.145, hz + 0.098, 0.009, 0.032, 0.014, eye_dark)

    # 2. THICK WREATH OF THORN VINES AROUND MASK + CURLY SPIRAL TENDRILS
    wreath_pts = []
    for i in range(11):
        ang = TAU * i / 11
        wreath_pts.append((
            hx + 0.215 * math.cos(ang),
            hy + 0.235 * math.sin(ang),
            hz + 0.025 + 0.026 * math.sin(ang * 3.0),
        ))
    m.tube(wreath_pts, 0.030, 4, vine_dark, closed_loop=True, face_mat_fn=lambda ri, si, n: vine_rim if n[1] > 0.45 or n[2] > 0.5 else vine_dark)

    # Second outer twisted wreath loop slightly behind for volume
    wreath2 = []
    for i in range(10):
        ang = TAU * i / 10 + 0.2
        wreath2.append((
            hx + 0.245 * math.cos(ang),
            hy + 0.260 * math.sin(ang),
            hz - 0.045 + 0.02 * math.cos(ang * 2.0),
        ))
    m.tube(wreath2, 0.026, 4, vine_mid, closed_loop=True, face_mat_fn=lambda ri, si, n: vine_rim if n[1] > 0.5 else vine_mid)

    # Iconic curly-q spiral vine tendrils (top crown, side cheek, waist!)
    spirals = [
        ((hx - 0.03, hy + 0.30, hz + 0.01), 0.09, 0.016, 1.35, 8, "xy", 1.0, 0.02),
        ((hx + 0.24, hy + 0.02, hz + 0.04), 0.065, 0.014, 1.25, 7, "xy", -1.0, 0.01),
        ((hx - 0.26, hy - 0.28, hz - 0.02), 0.070, 0.014, 1.25, 7, "xy", 1.0, -0.01),
        ((hx + 0.24, hy - 0.42, hz - 0.02), 0.068, 0.014, 1.20, 7, "xy", -1.0, -0.01),
    ]
    for cen, rs, re, turns, steps, pl, ds, zd in spirals:
        pts = spiral_points(cen, rs, re, turns, steps, pl, ds, zd)
        rads = [0.020 * (1.0 - 0.55 * (i / steps)) for i in range(steps + 1)]
        m.tube(pts, rads, 3, vine_rim)

    # 3. DRAMATIC FAN OF RED-TIPPED SPIKES BEHIND HEAD & BACK (silhouette hero!)
    fan_angles = [-1.42, -1.14, -0.86, -0.58, -0.29, 0.0, 0.29, 0.58, 0.86, 1.14, 1.42]
    for ang in fan_angles:
        length = 0.53 - 0.08 * abs(ang)
        bx = 0.14 * math.sin(ang)
        by = 1.04 + 0.14 * math.cos(ang)
        bz = -0.02
        tx = bx + length * math.sin(ang) * 0.94
        ty = by + length * math.cos(ang) * 0.92
        tz = bz - 0.28 - 0.08 * math.cos(ang)
        m.spike((bx, by, bz), (tx, ty, tz), 0.045, segs=4, mat_base=vine_dark, mat_tip=crimson_bright, tip_frac=0.42)

    # Second rear row of 5 medium dorsal spikes for rich side & back silhouette!
    for ang in (-0.88, -0.44, 0.0, 0.44, 0.88):
        bx = 0.10 * math.sin(ang)
        by = 0.88 + 0.08 * math.cos(ang)
        bz = -0.10
        tx = bx + 0.35 * math.sin(ang)
        ty = by + 0.28 * math.cos(ang)
        tz = bz - 0.32
        m.spike((bx, by, bz), (tx, ty, tz), 0.036, segs=4, mat_base=vine_mid, mat_tip=crimson_bright, tip_frac=0.45)

    # 4. OPEN RIB CAGE + DARK CRIMSON INNER CHEST + THICK VINE CAGE (y: 0.52 -> 1.02)
    m.lathe(
        [(0.075, 0.54), (0.105, 0.68), (0.125, 0.84), (0.115, 0.98), (0.075, 1.06)],
        6, crimson_deep, pos=(0.0, 0.0, -0.03), scale=(0.95, 1.0, 0.82),
        face_mat_fn=lambda ri, si, n: crimson_bright if (ri in (1, 2) and n[2] > 0.5) else crimson_deep,
    )
    m.box(0.0, 0.80, 0.115, 0.042, 0.38, 0.032, mask_pale)
    m.box(0.0, 0.80, -0.145, 0.046, 0.42, 0.038, mask_shade)
    for sy in (0.68, 0.76, 0.84, 0.92):
        m.box(0.0, sy, 0.132, 0.056, 0.012, 0.010, eye_dark)

    # 4 pairs of open curved pale ribs wrapping from spine around the crimson core to sternum!
    for r_idx, ry in enumerate((0.67, 0.76, 0.85, 0.94)):
        rw = 0.175 + 0.025 * math.sin(r_idx * 0.9)
        for sx in (-1, 1):
            rib_pts = [
                (sx * 0.02, ry + 0.01, -0.13),
                (sx * rw * 0.85, ry + 0.015, -0.07),
                (sx * rw, ry, 0.01),
                (sx * rw * 0.78, ry - 0.02, 0.095),
                (sx * 0.02, ry - 0.015, 0.115),
            ]
            m.tube(rib_pts, 0.018, 4, mask_pale)

    # Fewer, thicker wrapping thorn vines binding torso
    m.tube([(-0.22, 0.99, 0.05), (0.0, 1.03, 0.14), (0.22, 0.99, 0.05), (0.19, 0.96, -0.12), (0.0, 0.99, -0.15), (-0.19, 0.96, -0.12)], 0.028, 4, vine_rim, closed_loop=True)
    m.tube([(-0.18, 0.56, 0.04), (0.0, 0.52, 0.10), (0.18, 0.56, 0.04), (0.16, 0.57, -0.10), (0.0, 0.55, -0.13), (-0.16, 0.57, -0.10)], 0.028, 4, vine_mid, closed_loop=True)
    m.tube([(-0.22, 0.98, 0.05), (-0.16, 0.78, 0.13), (0.08, 0.62, 0.12), (0.18, 0.56, -0.02)], 0.024, 4, vine_dark)
    m.tube([(0.22, 0.98, -0.02), (0.18, 0.78, -0.14), (-0.06, 0.62, -0.14), (-0.18, 0.56, 0.02)], 0.024, 4, vine_rim)

    # 5. STRIPED ARMS & TWO HUGE SPIKED-BALL FISTS (W <= 1.78!)
    arm_cfgs = [
        (-1, [(-0.20, 0.96, 0.02), (-0.32, 0.87, 0.02), (-0.44, 0.77, 0.03), (-0.53, 0.85, 0.06), (-0.61, 0.94, 0.09)]),
        ( 1, [( 0.20, 0.96, 0.02), ( 0.32, 0.89, 0.02), ( 0.43, 0.81, 0.03), ( 0.52, 0.92, 0.06), ( 0.60, 1.04, 0.08)]),
    ]
    for sx, raw_pts in arm_cfgs:
        sub_pts = []
        for k in range(len(raw_pts) - 1):
            sub_pts.append(raw_pts[k])
            sub_pts.append(v_lerp(raw_pts[k], raw_pts[k + 1], 0.5))
        sub_pts.append(raw_pts[-1])
        r_mats = [stripe_dark if (i % 2 == 0) else mask_pale for i in range(len(sub_pts) - 1)]
        m.tube(sub_pts, 0.040, 5, mask_pale, ring_mats=r_mats)
        elb = raw_pts[2]
        m.spike(elb, (elb[0] + sx * 0.02, elb[1] - 0.10, elb[2] - 0.03), 0.022, 4, vine_dark, crimson_bright, 0.5)

        # HUGE SPIKED-BALL FIST (faceted icosphere subdiv 0 = 20 crisp chunky tris + knuckle band + 6 bold spikes!)
        fc = v_add(raw_pts[-1], (sx * 0.065, 0.06, 0.03))
        m.icosphere(fc, 0.118, 0, vine_dark, scale=(1.05, 1.12, 1.02), face_mat_fn=lambda n, c: vine_rim if n[1] > 0.35 else (vine_mid if n[2] > 0.15 else vine_dark))
        m.box(fc[0], fc[1], fc[2], 0.23, 0.052, 0.23, vine_rim, rot=(0.2, sx * 0.3, sx * 0.4))
        spike_dirs = [
            (sx * 0.90,  0.38,  0.15),
            (sx * 0.85, -0.45,  0.20),
            (sx * 0.35,  0.90,  0.15),
            (sx * 0.20, -0.88,  0.25),
            (sx * 0.55,  0.15,  0.82),
            (sx * 0.55,  0.25, -0.78),
        ]
        for dx, dy, dz in spike_dirs:
            bpt = (fc[0] + dx * 0.09, fc[1] + dy * 0.09, fc[2] + dz * 0.09)
            tpt = (fc[0] + dx * 0.21, fc[1] + dy * 0.21, fc[2] + dz * 0.21)
            m.spike(bpt, tpt, 0.024, 4, vine_dark, crimson_bright, 0.55)

    # 6. STRIPED BENT DIGITIGRADE LEGS & 3-CLAWED FEET (grounded at Y = 0.0)
    for sx in (-1, 1):
        leg_raw = [
            (sx * 0.13, 0.55, 0.00),
            (sx * 0.28, 0.47, 0.08),
            (sx * 0.37, 0.39, 0.12),
            (sx * 0.29, 0.24, 0.02),
            (sx * 0.32, 0.12, 0.02),
            (sx * 0.35, 0.03, 0.05),
        ]
        leg_sub = []
        for k in range(len(leg_raw) - 1):
            leg_sub.append(leg_raw[k])
            leg_sub.append(v_lerp(leg_raw[k], leg_raw[k + 1], 0.5))
        leg_sub.append(leg_raw[-1])
        l_mats = [stripe_dark if (i % 2 == 0) else mask_pale for i in range(len(leg_sub) - 1)]
        l_rads = [0.044 - 0.010 * (i / len(leg_sub)) for i in range(len(leg_sub))]
        m.tube(leg_sub, l_rads, 5, mask_pale, ring_mats=l_mats)

        ankle = (sx * 0.35, 0.042, 0.05)
        m.box(ankle[0], 0.032, ankle[2], 0.085, 0.055, 0.095, vine_mid)
        claws = [
            (ankle[0] - sx * 0.03, 0.00, ankle[2] + 0.17),
            (ankle[0] + sx * 0.09, 0.00, ankle[2] + 0.14),
            (ankle[0] - sx * 0.02, 0.00, ankle[2] - 0.12),
        ]
        for tip in claws:
            m.spike((ankle[0], 0.035, ankle[2]), tip, 0.024, 4, vine_dark, vine_rim, 0.35)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "thornwail.glb"
    mesh.export_glb(out, target_h=1.70, max_w=1.83, max_d=1.00, max_tris=2600)
