"""Low-poly GLB generator for Chalkfiend (Night Gallery figure #4).

Reference: art-source/shelf-atlas/display-lab/casting/refs/chalkfiend.jpg
Target size: 1.63 x 1.35 x 0.47 m (stay <= W, D; match H = 1.35 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, xform


def build() -> MeshBuilder:
    m = MeshBuilder("chalkfiend")

    # Chalkboard slate body + crisp chalk pastel & white strips + light dusty rim
    slate_mid = m.mat("slate_mid", "#344640")
    slate_dark = m.mat("slate_dark", "#222f2b")
    slate_light = m.mat("slate_light", "#4c635b")
    slate_rim = m.mat("slate_rim", "#8da097")

    chalk_white = m.mat("chalk_white", "#f4f2e8")
    chalk_shade = m.mat("chalk_shade", "#d4d2c6")
    chalk_pink = m.mat("chalk_pink", "#ee8eac")
    chalk_yellow = m.mat("chalk_yellow", "#f2df6d")
    chalk_blue = m.mat("chalk_blue", "#7cc9e6")
    chalk_purple = m.mat("chalk_purple", "#b890e8")

    # 1. FACETED TRIANGULAR CHALKBOARD SLATE BOULDER (y: 0.21 -> 1.12, depth <= 0.42)
    # Build as a custom 5-ring lofted irregular boulder slab so front face is a clean slightly sloped plane!
    # Front face slope: z_front(y) = 0.205 - 0.085 * ((y - 0.22) / 0.90)
    def z_front(y: float) -> float:
        return 0.205 - 0.085 * ((y - 0.22) / 0.90)

    def z_back(y: float) -> float:
        return -0.205 + 0.075 * ((y - 0.22) / 0.90)

    # 5 horizontal cross-section rings from bottom bevel up to rocky crown
    # Each ring has 10 points around the perimeter: 3 across front (flat slate plane!), 2 right chamfer, 3 across back, 2 left chamfer
    def make_boulder_ring(y, half_w, zf, zb, side_bulge=0.0):
        fw = half_w * 0.78  # flat front chalkboard width
        sw = half_w + side_bulge
        zm = (zf + zb) * 0.5
        return [
            (-fw, y, zf),
            (0.0, y, zf + 0.004),
            ( fw, y, zf),
            ( sw, y, zf * 0.55),
            ( sw, y, zb * 0.55),
            ( fw, y, zb),
            (0.0, y, zb - 0.004),
            (-fw, y, zb),
            (-sw, y, zb * 0.55),
            (-sw, y, zf * 0.55),
        ]

    boulder_specs = [
        (0.21, 0.39, z_front(0.21) - 0.035, z_back(0.21) + 0.035, 0.00),
        (0.32, 0.52, z_front(0.32),         z_back(0.32),         0.04),
        (0.56, 0.45, z_front(0.56),         z_back(0.56),         0.03),
        (0.84, 0.31, z_front(0.84),         z_back(0.84),         0.02),
        (1.04, 0.19, z_front(1.04),         z_back(1.04),         0.01),
        (1.12, 0.12, z_front(1.12) - 0.03,  z_back(1.12) + 0.03,  0.00),
    ]
    rings = [make_boulder_ring(*sp) for sp in boulder_specs]

    def boulder_mat(ri, si, n):
        # Front chalkboard faces (si 0, 1) -> clean slate_mid so chalk art pops!
        if si in (0, 1):
            return slate_mid
        if si in (5, 6):
            return slate_dark if ri < 2 else slate_mid
        # Top crown bevel gets dusty chalk rim!
        if ri == 4:
            return slate_rim
        if ri == 0:
            return slate_dark
        # Side facets alternate light/rim for chiseled rock look
        return slate_light if (si in (2, 3, 8, 9)) else slate_dark

    m.loft(rings, slate_mid, cap_start=True, cap_end=True, face_mat_fn=boulder_mat, cap_start_mat=slate_dark, cap_end_mat=chalk_shade)

    # Crisp chalk dust edge highlight strips along the boulder's outer left/right silhouette edges!
    for sx in (-1, 1):
        edge_pts = [
            (sx * 0.53, 0.34, z_front(0.34) * 0.85),
            (sx * 0.45, 0.56, z_front(0.56) * 0.85),
            (sx * 0.31, 0.84, z_front(0.84) * 0.85),
            (sx * 0.18, 1.04, z_front(1.04) * 0.85),
        ]
        m.ribbon(edge_pts, 0.018, 0.014, slate_rim, up_hint=(sx * 0.5, 0.2, 0.8))

    # 2. THICK WHITE HEXAGONAL CHALK STUMP ON TOP (tilted right like portrait, y -> 1.35)
    # Dusty chalk collar around stump base
    m.lathe([(0.12, 0.0), (0.095, 0.035), (0.072, 0.05)], 8, chalk_shade, pos=(0.03, 1.07, 0.00))
    # Hexagonal white chalk stick jutting up-right
    m.lathe(
        [(0.068, 0.0), (0.066, 0.22), (0.056, 0.265), (0.001, 0.270)],
        6, chalk_white, pos=(0.03, 1.085, 0.01), rot=(0.06, 0.0, -0.34),
        face_mat_fn=lambda ri, si, n: chalk_white if (n[1] > 0.4 or n[2] > 0.2) else chalk_shade,
    )

    # Helper to place raised crisp chalk strips directly on front or back boulder face!
    def front_pt(x, y, lift=0.009):
        return (x, y, z_front(y) + lift)

    def back_pt(x, y, lift=0.009):
        return (x, y, z_back(y) - lift)

    def chalk_strip_front(pts_2d, width, mat_c, lift=0.009):
        pts3 = [front_pt(x, y, lift) for x, y in pts_2d]
        m.ribbon(pts3, width, 0.010, mat_c, up_hint=(0.0, 0.0, 1.0))

    def chalk_strip_back(pts_2d, width, mat_c, lift=0.009):
        pts3 = [back_pt(x, y, lift) for x, y in pts_2d]
        m.ribbon(pts3, width, 0.010, mat_c, up_hint=(0.0, 0.0, -1.0))

    # 3. FRONT CHALK ART AS REAL RAISED GEOMETRY (swirl eye, round eye, zigzag grin, star, rainbow, sparks!)
    # Left Eye (-X, viewer's left): BIG chalk SWIRL eye (outer circle + inner spiral!)
    ex1, ey1 = -0.095, 0.74
    swirl_pts = []
    for i in range(18):
        t = i / 17.0
        ang = 0.4 + t * TAU * 1.65
        r = 0.088 * (1.0 - 0.82 * t)
        swirl_pts.append((ex1 + r * math.cos(ang), ey1 + r * math.sin(ang)))
    chalk_strip_front(swirl_pts, 0.022, chalk_white)
    # Pupil dot inside left eye
    m.box(ex1, ey1, z_front(ey1) + 0.010, 0.022, 0.022, 0.012, chalk_white)

    # Right Eye (+X, viewer's right): crisp ROUND chalk eye + center pupil dot!
    ex2, ey2 = 0.115, 0.76
    round_pts = [(ex2 + 0.056 * math.cos(TAU * i / 12), ey2 + 0.056 * math.sin(TAU * i / 12)) for i in range(13)]
    chalk_strip_front(round_pts, 0.021, chalk_white)
    m.box(ex2, ey2, z_front(ey2) + 0.010, 0.022, 0.022, 0.012, chalk_white)

    # Yellow chalk excitement sparks above eyes
    for p0, p1 in [((-0.02, 0.87), (-0.04, 0.93)), ((0.05, 0.88), (0.06, 0.95)), ((0.14, 0.86), (0.18, 0.92))]:
        chalk_strip_front([p0, p1], 0.019, chalk_yellow)

    # Pink chalk X marks (upper-left & mid-right like portrait)
    for cx, cy, sz_x in [(-0.14, 0.92, 0.042), (0.26, 0.56, 0.040)]:
        chalk_strip_front([(cx - sz_x, cy - sz_x), (cx + sz_x, cy + sz_x)], 0.019, chalk_pink)
        chalk_strip_front([(cx - sz_x, cy + sz_x), (cx + sz_x, cy - sz_x)], 0.019, chalk_pink)

    # HUGE WHITE CHALK ZIGZAG GRIN (upper jagged lip + lower jagged jaw!)
    upper_grin = [
        (-0.22, 0.54), (-0.17, 0.58), (-0.10, 0.53), (-0.03, 0.59),
        ( 0.04, 0.54), ( 0.11, 0.61), ( 0.17, 0.57), ( 0.23, 0.65),
    ]
    lower_grin = [
        (-0.18, 0.56), (-0.10, 0.45), (-0.02, 0.39), ( 0.06, 0.46),
        ( 0.13, 0.42), ( 0.19, 0.52), ( 0.22, 0.63),
    ]
    chalk_strip_front(upper_grin, 0.024, chalk_white)
    chalk_strip_front(lower_grin, 0.024, chalk_white)

    # Purple 5-point chalk STAR on lower-left (-X)!
    sx_c, sy_c = -0.31, 0.47
    star_pts = []
    for i in range(11):
        ang = PI * 0.5 + TAU * i / 10.0
        r = 0.068 if (i % 2 == 0) else 0.029
        star_pts.append((sx_c + r * math.cos(ang), sy_c + r * math.sin(ang)))
    chalk_strip_front(star_pts, 0.016, chalk_purple)

    # Small 3-band RAINBOW on lower-left (pink outer, yellow mid, cyan inner!)
    rx_c, ry_c = -0.22, 0.25
    for rad, mat_r in [(0.165, chalk_pink), (0.132, chalk_yellow), (0.098, chalk_blue)]:
        arc = [(rx_c + rad * math.cos(a), ry_c + rad * math.sin(a)) for a in [0.15 + 2.75 * k / 8.0 for k in range(9)]]
        chalk_strip_front(arc, 0.017, mat_r)

    # Yellow chalk spiral on lower-right (+X) & white chalk cloud arc along bottom-right
    ys_c, yy_c = 0.33, 0.41
    yswirl = [(ys_c + (0.055 * (1 - 0.78 * i / 11)) * math.cos(TAU * 1.3 * i / 11), yy_c + (0.055 * (1 - 0.78 * i / 11)) * math.sin(TAU * 1.3 * i / 11)) for i in range(12)]
    chalk_strip_front(yswirl, 0.015, chalk_yellow)
    cloud = [(0.12, 0.25), (0.16, 0.30), (0.22, 0.29), (0.27, 0.33), (0.33, 0.30), (0.37, 0.26)]
    chalk_strip_front(cloud, 0.016, chalk_white)

    # 4. DESIGNED BACK FACE (-Z): Chalk doodles on the back of the slate!
    # Big chalk swirl + star + two X marks on back so 360-degree viewing is awesome
    b_swirl = [(-0.02 + (0.14 * (1 - 0.8 * i / 13)) * math.cos(TAU * 1.5 * i / 13), 0.64 + (0.14 * (1 - 0.8 * i / 13)) * math.sin(TAU * 1.5 * i / 13)) for i in range(14)]
    chalk_strip_back(b_swirl, 0.020, chalk_yellow)
    b_star = [(0.22 + (0.068 if i % 2 == 0 else 0.029) * math.cos(PI * 0.5 + TAU * i / 10), 0.44 + (0.068 if i % 2 == 0 else 0.029) * math.sin(PI * 0.5 + TAU * i / 10)) for i in range(11)]
    chalk_strip_back(b_star, 0.016, chalk_blue)
    b_zig = [(-0.26, 0.38), (-0.16, 0.44), (-0.06, 0.37), (0.04, 0.43), (0.12, 0.36)]
    chalk_strip_back(b_zig, 0.018, chalk_pink)

    # 5. BLOCKY RAISED SLATE ARMS & 3-FINGERED CLAW HANDS WITH CHALK EDGE TRIM (W <= 1.60!)
    for sx in (-1, 1):
        # Upper arm angling out from boulder shoulder
        ux, uy = sx * 0.455, 0.62
        urz = sx * 0.46
        m.box(ux, uy, 0.01, 0.25, 0.14, 0.16, slate_mid, rot=(0, 0, urz), face_mats={"+y": slate_light, "-y": slate_dark})
        # Forearm angling sharply UPWARD
        fx, fy = sx * 0.60, 0.79
        frz = -sx * 0.40
        m.box(fx, fy, 0.02, 0.16, 0.25, 0.17, slate_mid, rot=(0, 0, frz), face_mats={"+x": slate_light, "-x": slate_light, "+z": slate_mid})
        # White chalk cuff/outline stripes on arm edges
        m.box(fx + sx * 0.02, fy + 0.06, 0.108, 0.15, 0.018, 0.012, chalk_white, rot=(0, 0, frz))
        # Chunky 3-clawed blocky slate hand (thumb inward + 2 curved claws upward!)
        px, py = sx * 0.64, 0.94
        m.box(px, py, 0.03, 0.18, 0.14, 0.16, slate_mid, rot=(0, 0, -sx * 0.28), face_mats={"+y": slate_rim})
        # Inner thumb claw
        m.box(px - sx * 0.12, py + 0.02, 0.04, 0.12, 0.065, 0.085, slate_light, rot=(0, 0, sx * 0.48), face_mats={"+y": chalk_white})
        # Outer upper claw 1 (lower finger)
        m.box(px + sx * 0.085, py + 0.08, 0.03, 0.10, 0.13, 0.09, slate_mid, rot=(0, 0, -sx * 0.36), face_mats={"+y": chalk_white, "+z": slate_light})
        m.box(px + sx * 0.035, py + 0.15, 0.04, 0.11, 0.06, 0.085, slate_light, rot=(0, 0, sx * 0.22), face_mats={"+y": chalk_white})
        # Top claw 2 (index finger curving inward)
        m.box(px - sx * 0.02, py + 0.14, 0.03, 0.09, 0.12, 0.09, slate_mid, rot=(0, 0, sx * 0.18), face_mats={"+y": chalk_white})
        m.box(px - sx * 0.09, py + 0.19, 0.04, 0.10, 0.055, 0.085, slate_light, rot=(0, 0, sx * 0.65), face_mats={"+y": chalk_white})

    # 6. CHUNKY SLATE FEET WITH CRISP CHALK TOE LINES (y: 0.0 -> 0.22)
    for sx in (-1, 1):
        # Short sturdy slate ankle/leg post
        m.box(sx * 0.27, 0.17, 0.00, 0.18, 0.13, 0.18, slate_dark)
        # Wedge-shaped chunky foot facing slightly outward
        fx, fy, fz = sx * 0.29, 0.068, 0.045
        fry = -sx * 0.18
        m.wedge_box(fx, fy, fz, bot_w=0.23, top_w=0.19, h=0.136, bot_d=0.31, top_d=0.23, mat=slate_mid, rot=(0, fry, 0), face_mats={"+y": slate_light, "-y": slate_dark})
        # Chalk rim border & 2 toe-divider chalk stripes across each foot!
        for tx in (-0.045, 0.045):
            p_top = xform((tx, 0.072, 0.06), (fx, fy, fz), (0, fry, 0))
            p_toe = xform((tx * 1.12, 0.008, 0.158), (fx, fy, fz), (0, fry, 0))
            m.ribbon([p_top, p_toe], 0.017, 0.012, chalk_white, up_hint=(0, 0.6, 0.8))
        # Horizontal chalk ridge across top of foot
        p_l = xform((-0.092, 0.070, 0.112), (fx, fy, fz), (0, fry, 0))
        p_r = xform(( 0.092, 0.070, 0.112), (fx, fy, fz), (0, fry, 0))
        m.ribbon([p_l, p_r], 0.017, 0.012, chalk_white, up_hint=(0, 1, 0.3))

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "chalkfiend.glb"
    mesh.export_glb(out, target_h=1.35, max_w=1.63, max_d=0.47, max_tris=2600)
