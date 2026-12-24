"""Low-poly GLB generator for Buzzglow (Night Gallery figure #8).

Reference: art-source/shelf-atlas/display-lab/casting/refs/neon_box.jpg
Target size: 1.26 x 1.30 x 0.44 m (stay <= W, D; match H = 1.30 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, PI, xform


def build() -> MeshBuilder:
    m = MeshBuilder("buzzglow")

    # Open metal cage frame + warm industrial light rim + dark inner box + real bent glowing neon tubes!
    frame_dark = m.mat("frame_dark", "#2a2d36")
    frame_mid = m.mat("frame_mid", "#484d5c")
    frame_rim = m.mat("frame_rim", "#8f98ad")
    box_black = m.mat("box_black", "#12141c")
    wire_red = m.mat("wire_red", "#c42c36")
    cable_dark = m.mat("cable_dark", "#1c1f26")

    # Glowing neon tubes (all linear max > 0.31 so baker marks them as glow!)
    neon_cyan = m.mat("neon_cyan", "#28f2ff", glow=True)
    neon_teal = m.mat("neon_teal", "#2ba89e", glow=True)    # dimmer second spiral! (0xa8 -> lin 0.39 > 0.31)
    neon_pink = m.mat("neon_pink", "#ff36b8", glow=True)
    neon_yellow = m.mat("neon_yellow", "#ffe630", glow=True)

    # Jaunty slight tilt for the box body (around center bc)
    bc = (-0.07, 0.67, 0.00)
    tilt = (0.0, 0.0, -0.07)

    def bx(p):
        return xform(p, bc, tilt)

    # 1. OPEN METAL CAGE FRAME AROUND RECESSED DARK INNER BOX (w=0.72, h=0.56, d=0.34)
    fw, fh, fd = 0.72, 0.56, 0.34
    hw, hh, hd = fw * 0.5, fh * 0.5, fd * 0.5
    bar = 0.044

    # 4 front/back horizontal bars
    for sy in (-1, 1):
        for sz in (-1, 1):
            p = bx((0.0, sy * hh, sz * hd))
            m.box(p[0], p[1], p[2], fw + bar, bar, bar, frame_dark, rot=tilt, face_mats={"+y": frame_rim, "+z": frame_mid})
    # 4 vertical corner bars
    for sx in (-1, 1):
        for sz in (-1, 1):
            p = bx((sx * hw, 0.0, sz * hd))
            m.box(p[0], p[1], p[2], bar, fh, bar, frame_dark, rot=tilt, face_mats={"+x": frame_rim, "-x": frame_rim, "+z": frame_mid})
    # 4 depth connector bars (leaving open space between front/back cage rails!)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p = bx((sx * hw, sy * hh, 0.0))
            m.box(p[0], p[1], p[2], bar, bar, fd, frame_mid, rot=tilt, face_mats={"+y": frame_rim})

    # Corner gusset rivet bolts on front & back of cage
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                p = bx((sx * (hw - 0.01), sy * (hh - 0.01), sz * (hd + 0.026)))
                m.box(p[0], p[1], p[2], 0.036, 0.036, 0.018, frame_rim, rot=tilt)

    # Recessed DARK INNER SIGNBOARD BOX floating inside the open metal frame (visible gap on top & sides!)
    inner_c = bx((0.0, -0.02, -0.01))
    m.box(inner_c[0], inner_c[1], inner_c[2], 0.61, 0.45, 0.21, box_black, rot=tilt, face_mats={"+y": frame_dark, "-z": frame_dark})
    # Designed BACK PANEL on the dark box (-Z): power transformer plate, cooling fins, and 2 glowing status LEDs!
    bp = bx((0.0, -0.02, -0.125))
    m.box(bp[0], bp[1], bp[2], 0.48, 0.34, 0.026, frame_mid, rot=tilt, face_mats={"-z": frame_dark})
    for gy in (-0.09, -0.03, 0.03, 0.09):
        vp = bx((0.0, gy, -0.142))
        m.box(vp[0], vp[1], vp[2], 0.36, 0.020, 0.016, frame_rim, rot=tilt)
    # Two glowing rear power indicator dots
    for lx, lmat in [(-0.14, neon_cyan), (-0.08, neon_pink)]:
        lp = bx((lx, 0.13, -0.144))
        m.box(lp[0], lp[1], lp[2], 0.030, 0.024, 0.014, lmat, rot=tilt)

    # Side junction box on +X cage rail
    jb = bx((hw + 0.025, 0.02, 0.00))
    m.box(jb[0], jb[1], jb[2], 0.065, 0.15, 0.11, frame_mid, rot=tilt, face_mats={"+x": frame_rim})

    # Visible red & black insulated wires looping through the open top and right side of the cage!
    w1 = [bx(p) for p in [(-0.20, 0.28, 0.02), (-0.06, 0.25, -0.06), (0.14, 0.27, 0.04), (0.28, 0.22, -0.02), (0.35, 0.08, 0.01)]]
    m.tube(w1, 0.012, 4, wire_red)
    w2 = [bx(p) for p in [(-0.18, 0.26, -0.04), (0.04, 0.29, 0.05), (0.22, 0.25, -0.05), (0.35, 0.12, -0.03)]]
    m.tube(w2, 0.011, 4, cable_dark)

    # 2. REAL BENT GLOWING NEON TUBES ON FRONT (+Z, sitting cleanly proud of dark box at local z = +0.135)
    # LEFT EYE (-X): BIG BLAZING BRIGHT CYAN SPIRAL NEON TUBE!
    l_eye_pts = []
    for i in range(20):
        t = i / 19.0
        ang = 2.8 - t * TAU * 2.15
        r = 0.132 * (1.0 - 0.84 * t)
        l_eye_pts.append(bx((-0.145 + r * math.cos(ang), 0.072 + r * math.sin(ang), 0.140)))
    m.tube(l_eye_pts, 0.021, 5, neon_cyan)
    # Steel mounting clips holding the big cyan spiral
    for cx_o in (-0.27, -0.02):
        cp = bx((cx_o, 0.072, 0.132))
        m.box(cp[0], cp[1], cp[2], 0.036, 0.026, 0.036, frame_rim, rot=tilt)

    # RIGHT EYE (+X): SMALLER DIMMER TEAL SPIRAL NEON TUBE!
    r_eye_pts = []
    for i in range(16):
        t = i / 15.0
        ang = 1.2 - t * TAU * 1.85
        r = 0.095 * (1.0 - 0.82 * t)
        r_eye_pts.append(bx((0.155 + r * math.cos(ang), 0.078 + r * math.sin(ang), 0.138)))
    m.tube(r_eye_pts, 0.018, 5, neon_teal)
    for cx_o in (0.06, 0.245):
        cp = bx((cx_o, 0.078, 0.130))
        m.box(cp[0], cp[1], cp[2], 0.032, 0.022, 0.034, frame_rim, rot=tilt)

    # HOT-PINK ZIGZAG NEON MOUTH TUBE!
    mouth_raw = [
        (-0.265, -0.055, 0.142),
        (-0.195, -0.165, 0.142),
        (-0.100, -0.065, 0.142),
        ( 0.000, -0.170, 0.142),
        ( 0.100, -0.065, 0.142),
        ( 0.195, -0.165, 0.142),
        ( 0.265, -0.065, 0.142),
    ]
    m.tube([bx(p) for p in mouth_raw], 0.022, 5, neon_pink)
    # Lower mounting clips on zigzag
    for mx_o in (-0.195, 0.195):
        cp = bx((mx_o, -0.172, 0.130))
        m.box(cp[0], cp[1], cp[2], 0.028, 0.044, 0.036, frame_rim, rot=tilt)

    # 3. TWO GLOWING YELLOW LIGHTNING-BOLT ANTLER NEON TUBES ON TOP (y -> 1.30!)
    # Left lightning bolt (-X)
    ant_l = [bx(p) for p in [(-0.21, 0.28, 0.04), (-0.21, 0.37, 0.04), (-0.31, 0.48, 0.02), (-0.21, 0.59, 0.00), (-0.12, 0.62, -0.01)]]
    m.tube(ant_l, 0.027, 5, neon_yellow)
    # Right lightning bolt (+X)
    ant_r = [bx(p) for p in [( 0.19, 0.28, 0.04), ( 0.23, 0.42, 0.03), ( 0.37, 0.44, 0.01), ( 0.33, 0.57, -0.01), ( 0.28, 0.61, -0.02)]]
    m.tube(ant_r, 0.027, 5, neon_yellow)
    # Metal antler sockets & clamping collars (below glowing yellow tips!)
    for ax_o in (-0.21, 0.19):
        sp = bx((ax_o, 0.295, 0.04))
        m.box(sp[0], sp[1], sp[2], 0.075, 0.045, 0.075, frame_rim, rot=tilt)
    for cp_raw, crot in [((-0.20, 0.57, 0.00), (0.0, 0.0, -0.8)), ((0.33, 0.55, -0.01), (0.0, 0.0, 0.4))]:
        cp = bx(cp_raw)
        m.box(cp[0], cp[1], cp[2], 0.064, 0.028, 0.064, frame_mid, rot=crot)

    # 4. ARTICULATED ANGLED METAL LEGS & GLOWING CYAN-RIMMED SHOES (y: 0.0 -> 0.40)
    leg_specs = [
        (-0.25, -0.34, -0.24,  0.18),
        ( 0.11,  0.22,  0.14, -0.22),
    ]
    for hx_l, kx_l, fx_l, fry in leg_specs:
        # Angled Z-shaped metal strut leg
        hip = (hx_l, 0.40, 0.00)
        knee = (kx_l, 0.26, -0.04)
        ankle = (fx_l, 0.12, 0.00)
        m.tube([hip, knee, ankle], [0.046, 0.042, 0.040], 4, frame_dark, face_mat_fn=lambda ri, si, n: frame_rim if n[2] > 0.3 else frame_dark)
        # Mechanical circular ankle rivet joint
        m.box(ankle[0], ankle[1], ankle[2], 0.105, 0.065, 0.075, frame_rim, rot=(0, fry, 0))
        # Chunky dark metal shoe grounded at Y = 0.0
        m.wedge_box(fx_l, 0.055, 0.055, bot_w=0.17, top_w=0.14, h=0.11, bot_d=0.28, top_d=0.20, mat=frame_dark, rot=(0, fry, 0), face_mats={"+y": frame_mid})
        # GLOWING CYAN NEON RIM STRIP wrapping the front & sides of each shoe!
        shoe_neon = [
            xform((-0.078, 0.062, -0.05), (fx_l, 0.0, 0.055), (0, fry, 0)),
            xform((-0.078, 0.052,  0.118), (fx_l, 0.0, 0.055), (0, fry, 0)),
            xform(( 0.078, 0.052,  0.118), (fx_l, 0.0, 0.055), (0, fry, 0)),
            xform(( 0.078, 0.062, -0.05), (fx_l, 0.0, 0.055), (0, fry, 0)),
        ]
        m.tube(shoe_neon, 0.015, 4, neon_cyan)

    # 5. COILED POWER CABLE TAIL WITH 2-PRONG GLOWING PLUG (+X side, keeping W <= 1.24!)
    tail_pts = [
        bx(( 0.34, -0.18, -0.03)),
        ( 0.39, 0.50, -0.04),
        ( 0.50, 0.56, -0.03),
        ( 0.59, 0.52, -0.01),
        ( 0.62, 0.42,  0.02),
        ( 0.58, 0.33,  0.04),
    ]
    m.tube(tail_pts, 0.028, 6, cable_dark, face_mat_fn=lambda ri, si, n: frame_rim if ri in (2, 4) else cable_dark)
    # Chunky riveted plug block at end of tail
    plug_c = (0.55, 0.28, 0.05)
    plug_rot = (0.1, 0.0, -0.58)
    m.box(plug_c[0], plug_c[1], plug_c[2], 0.125, 0.11, 0.105, frame_mid, rot=plug_rot, face_mats={"+z": frame_rim, "+y": frame_dark})
    # TWO GLOWING YELLOW PLUG PRONGS sticking out of the plug!
    for pz_o in (-0.028, 0.028):
        p0 = xform((-0.055, -0.045, pz_o), plug_c, plug_rot)
        p1 = xform((-0.055, -0.135, pz_o), plug_c, plug_rot)
        m.tube([p0, p1], 0.014, 4, neon_yellow)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "buzzglow.glb"
    mesh.export_glb(out, target_h=1.30, max_w=1.26, max_d=0.44, max_tris=2600)
