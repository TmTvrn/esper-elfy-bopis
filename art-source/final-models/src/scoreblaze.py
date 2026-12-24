"""Low-poly GLB generator for Scoreblaze (Night Gallery figure #1).

Reference: art-source/shelf-atlas/display-lab/casting/refs/scoreblaze.jpg
Target size: 1.65 x 1.50 x 0.55 m (stay <= W, D; match H = 1.50 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, xform


def build() -> MeshBuilder:
    m = MeshBuilder("scoreblaze")

    # Dark chassis + strong light rim for dark-room wall separation
    body_dark = m.mat("body_dark", "#222630")
    body_mid = m.mat("body_mid", "#373d4c")
    rim_light = m.mat("rim_light", "#7d8aa2")
    screen_bg = m.mat("screen_bg", "#10131a")
    joint = m.mat("joint", "#485062")

    # Glowing LEDs & white pixel screen face
    g_white = m.mat("g_white", "#ffffff", glow=True)
    g_red = m.mat("g_red", "#ff3b3b", glow=True)
    g_green = m.mat("g_green", "#38f066", glow=True)
    g_blue = m.mat("g_blue", "#388bff", glow=True)
    g_yellow = m.mat("g_yellow", "#ffe038", glow=True)
    g_cyan = m.mat("g_cyan", "#38e8ff", glow=True)
    led_palette = [g_red, g_green, g_blue, g_yellow, g_cyan]

    def add_led_grid(center, u_axis, v_axis, n_axis, cols, rows, span_u, span_v, pad=0.22, color_fn=None, lift=0.004):
        """Place a clean grid of glowing flat LED squares (2 tris each) on a face."""
        du = span_u / cols
        dv = span_v / rows
        hu = du * (0.5 - pad * 0.5)
        hv = dv * (0.5 - pad * 0.5)
        for r in range(rows):
            for c in range(cols):
                cu = -span_u * 0.5 + (c + 0.5) * du
                cv = -span_v * 0.5 + (r + 0.5) * dv
                mat_k = color_fn(c, r) if color_fn else led_palette[(c + r * 2) % len(led_palette)]
                if mat_k is None:
                    continue
                def pt(uu, vv):
                    return (
                        center[0] + u_axis[0] * uu + v_axis[0] * vv + n_axis[0] * lift,
                        center[1] + u_axis[1] * uu + v_axis[1] * vv + n_axis[1] * lift,
                        center[2] + u_axis[2] * uu + v_axis[2] * vv + n_axis[2] * lift,
                    )
                p0 = pt(cu - hu, cv - hv)
                p1 = pt(cu + hu, cv - hv)
                p2 = pt(cu + hu, cv + hv)
                p3 = pt(cu - hu, cv + hv)
                m.quad(p0, p1, p2, p3, mat_k)

    # 1. UPPER HEAD / DISPLAY SCREEN HOUSING (y: 0.68 -> 1.12)
    # Tapered slightly wider at top like the scoreboard in the portrait
    m.wedge_box(
        0.0, 0.90, 0.0,
        bot_w=0.74, top_w=0.80, h=0.44, bot_d=0.38, top_d=0.40,
        mat=body_dark,
        face_mats={"+z": screen_bg, "+y": body_mid, "+x": body_mid, "-x": body_mid, "-z": body_dark},
    )
    # Light steel rim collar framing the outer head silhouette (front & back edges)
    # Front screen bezel frame (top, bottom, left, right strips)
    # Compute front surface tilt: z goes from +0.19 at y=0.68 to +0.20 at y=1.12 (very slight tilt)
    # Bezel strips in rim_light outside the glowing red frame
    m.box(0.0, 1.125, 0.0, 0.83, 0.028, 0.43, rim_light)
    m.box(0.0, 0.675, 0.0, 0.77, 0.024, 0.41, rim_light)
    # Side vertical rim accents on head
    for sx in (-1, 1):
        m.box(sx * 0.395, 0.90, 0.17, 0.026, 0.43, 0.055, rim_light, rot=(0, 0, -sx * 0.068))
        m.box(sx * 0.395, 0.90, -0.17, 0.026, 0.43, 0.055, rim_light, rot=(0, 0, -sx * 0.068))

    # Glowing RED LED frame around the black screen (+Z face, z ~ 0.198)
    # Top & bottom red LED bars, left & right red LED bars
    def screen_pt(x, y, z_off=0.005):
        t = (y - 0.68) / 0.44
        z_surf = 0.19 + 0.01 * t
        return (x, y, z_surf + z_off)

    # Red border squares: 10 across top/bottom, 6 up each side
    for i in range(10):
        x = -0.315 + i * (0.63 / 9.0)
        for y in (1.088, 0.712):
            p0 = screen_pt(x - 0.024, y - 0.013)
            p1 = screen_pt(x + 0.024, y - 0.013)
            p2 = screen_pt(x + 0.024, y + 0.013)
            p3 = screen_pt(x - 0.024, y + 0.013)
            m.quad(p0, p1, p2, p3, g_red)
    for j in range(6):
        y = 0.758 + j * (0.284 / 5.0)
        t = (y - 0.68) / 0.44
        xw = 0.322 + 0.022 * t
        for sx in (-1, 1):
            x = sx * xw
            p0 = screen_pt(x - 0.014, y - 0.020)
            p1 = screen_pt(x + 0.014, y - 0.020)
            p2 = screen_pt(x + 0.014, y + 0.020)
            p3 = screen_pt(x - 0.014, y + 0.020)
            m.quad(p0, p1, p2, p3, g_red)

    # CRISP GLOWING WHITE PIXEL EYES & HUGE GRIN on black screen!
    # Designed on an 18 x 11 pixel grid spanning x in [-0.295, +0.295], y in [0.735, 1.065]
    # 1 = bright white pixel block, 0 = dark screen
    FACE_GRID = [
        # top row (row 0 = y top)
        "001100000000001100",
        "001111000000111100",
        "000101100001101000",
        "000111100001111000",
        "000000000000000000",
        "100000000000000001",
        "110110110011011011",
        "011111111111111110",
        "001101101101101100",
        "000111111111111000",
        "000001111111100000",
    ]
    rows_f = len(FACE_GRID)
    cols_f = len(FACE_GRID[0])
    gx0, gx1 = -0.295, 0.295
    gy0, gy1 = 0.735, 1.065
    dx_f = (gx1 - gx0) / cols_f
    dy_f = (gy1 - gy0) / rows_f
    for r, row_str in enumerate(FACE_GRID):
        for c, ch in enumerate(row_str):
            if ch != "1":
                continue
            cx = gx0 + (c + 0.5) * dx_f
            cy = gy1 - (r + 0.5) * dy_f
            hw = dx_f * 0.42
            hh = dy_f * 0.41
            p0 = screen_pt(cx - hw, cy - hh, 0.006)
            p1 = screen_pt(cx + hw, cy - hh, 0.006)
            p2 = screen_pt(cx + hw, cy + hh, 0.006)
            p3 = screen_pt(cx - hw, cy + hh, 0.006)
            m.quad(p0, p1, p2, p3, g_white)

    # Back of head: designed scoreboard power-core panel with rim & LED status rows
    m.box(0.0, 0.90, -0.205, 0.62, 0.34, 0.025, body_mid)
    m.box(0.0, 0.90, -0.218, 0.56, 0.28, 0.015, screen_bg)
    add_led_grid(
        (0.0, 0.90, -0.226), (-1, 0, 0), (0, 1, 0), (0, 0, -1),
        cols=6, rows=3, span_u=0.48, span_v=0.22, pad=0.30,
        color_fn=lambda c, r: [g_red, g_yellow, g_green, g_cyan, g_blue, g_red][(c + r) % 6],
        lift=0.004,
    )
    # Head sides LED columns
    for sx in (-1, 1):
        add_led_grid(
            (sx * 0.388, 0.90, 0.0), (0, 0, -sx), (0, 1, 0), (sx, 0, 0),
            cols=3, rows=4, span_u=0.26, span_v=0.32, pad=0.28,
            color_fn=lambda c, r, s=sx: [g_blue, g_green, g_red, g_yellow][(c + r + (0 if s > 0 else 1)) % 4],
            lift=0.008,
        )

    # 2. LOWER BELLY / TORSO (y: 0.38 -> 0.67)
    m.wedge_box(
        0.0, 0.525, 0.0,
        bot_w=0.54, top_w=0.74, h=0.29, bot_d=0.32, top_d=0.38,
        mat=body_dark,
        face_mats={"+z": body_dark, "-z": body_dark, "+x": body_mid, "-x": body_mid, "-y": body_mid},
    )
    # Light rim waist belt
    m.box(0.0, 0.38, 0.0, 0.56, 0.026, 0.34, rim_light)

    # Belly front angled LED matrix (diagonal RGB+yellow stripes like portrait!)
    # Front face goes from (z=0.16 at y=0.38) to (z=0.19 at y=0.67), normal tilted slightly down
    b_rows, b_cols = 4, 7
    for r in range(b_rows):
        t = (r + 0.5) / b_rows
        y = 0.405 + t * 0.24
        z = 0.16 + ((y - 0.38) / 0.29) * 0.03 + 0.006
        row_w = 0.46 + t * 0.18
        du = row_w / b_cols
        for c in range(b_cols):
            x = -row_w * 0.5 + (c + 0.5) * du
            col_mat = [g_blue, g_green, g_yellow, g_red, g_red, g_blue, g_green][(c + r * 2) % 7]
            hw, hh = du * 0.35, 0.021
            m.quad((x - hw, y - hh, z), (x + hw, y - hh, z), (x + hw, y + hh, z + 0.004), (x - hw, y + hh, z + 0.004), col_mat)
            # Back belly LEDs too!
            zb = -(0.16 + ((y - 0.38) / 0.29) * 0.03 + 0.006)
            m.quad((x + hw, y - hh, zb), (x - hw, y - hh, zb), (x - hw, y + hh, zb - 0.004), (x + hw, y + hh, zb - 0.004), col_mat)

    # 3. THREE CROWN FINS ON TOP (center tallest to y=1.50, two side fins tilted)
    fins = [
        (0.0, 1.31, 0.0, 0.20, 0.13, 0.38, 0.19, 0.13, 0.0, 4, 2),
        (-0.26, 1.24, 0.0, 0.16, 0.10, 0.27, 0.16, 0.11, 0.16, 3, 2),
        (0.26, 1.24, 0.0, 0.16, 0.10, 0.27, 0.16, 0.11, -0.16, 3, 2),
    ]
    for idx, (fx, fy, fz, bw, tw, fh, bd, td, rz, lrows, lcols) in enumerate(fins):
        m.wedge_box(fx, fy, fz, bw, tw, fh, bd, td, body_dark, rot=(0, 0, rz), face_mats={"+y": rim_light})
        # Front & back LED columns on each crown fin
        for side_z in (1, -1):
            for r in range(lrows):
                t = (r + 0.5) / lrows
                ly = -fh * 0.42 + t * fh * 0.84
                lw = (bw * (1 - t) + tw * t) * 0.72
                ld = (bd * (1 - t) + td * t) * 0.5 + 0.005
                du = lw / lcols
                for c in range(lcols):
                    lx = -lw * 0.5 + (c + 0.5) * du
                    hw, hh = du * 0.34, (fh / lrows) * 0.30
                    mat_c = [g_red, g_blue, g_green, g_yellow][(r + c + idx) % 4]
                    if side_z > 0:
                        pts = [
                            xform((lx - hw, ly - hh, ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx + hw, ly - hh, ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx + hw, ly + hh, ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx - hw, ly + hh, ld), (fx, fy, fz), (0, 0, rz)),
                        ]
                    else:
                        pts = [
                            xform((lx + hw, ly - hh, -ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx - hw, ly - hh, -ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx - hw, ly + hh, -ld), (fx, fy, fz), (0, 0, rz)),
                            xform((lx + hw, ly + hh, -ld), (fx, fy, fz), (0, 0, rz)),
                        ]
                    m.quad(*pts, mat_c)

    # 4. FLEXING BLOCKY ARMS & BIG FISTS (staying cleanly within W <= 1.62, D <= 0.54)
    arm_specs = [
        (-1, 0.05),   # viewer's left: higher flex
        ( 1, -0.05),  # viewer's right: lower flex
    ]
    for sx, dy in arm_specs:
        # Shoulder joint connector
        m.box(sx * 0.42, 0.72 + dy * 0.4, 0.0, 0.14, 0.18, 0.22, joint)
        # Upper arm block angling outward
        ux, uy = sx * 0.52, 0.70 + dy * 0.6
        urz = sx * 0.22
        m.box(ux, uy, 0.0, 0.22, 0.22, 0.24, body_dark, rot=(0, 0, urz), face_mats={"+y": rim_light})
        # Elbow joint connector
        m.box(sx * 0.61, 0.75 + dy * 0.8, 0.015, 0.12, 0.13, 0.18, joint)
        # Upper arm front & back LEDs (2x2)
        for sz_dir in (1, -1):
            for r in range(2):
                for c in range(2):
                    lx = (c - 0.5) * 0.075
                    ly = (r - 0.5) * 0.075
                    lz = sz_dir * 0.125
                    hw, hh = 0.025, 0.025
                    mat_c = [g_red, g_blue, g_green, g_yellow][(r * 2 + c + (0 if sx < 0 else 1)) % 4]
                    corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)] if sz_dir > 0 else [(hw, -hh), (-hw, -hh), (-hw, hh), (hw, hh)]
                    pts = [xform((lx + ox, ly + oy, lz), (ux, uy, 0.0), (0, 0, urz)) for ox, oy in corners]
                    m.quad(*pts, mat_c)

        # Forearm flexing sharply upward
        fx, fy = sx * 0.65, 0.86 + dy
        frz = -sx * 0.18
        m.wedge_box(fx, fy, 0.025, 0.21, 0.23, 0.26, 0.24, 0.25, body_dark, rot=(0, 0, frz), face_mats={"+y": rim_light})
        # Wrist joint connector
        m.box(sx * 0.64, 0.99 + dy, 0.045, 0.13, 0.08, 0.15, joint, rot=(0, 0, frz))
        # Forearm LEDs on front, outer side, and back
        for sz_dir in (1, -1):
            for r in range(3):
                for c in range(2):
                    lx = (c - 0.5) * 0.078
                    ly = (r - 1.0) * 0.072
                    lz = sz_dir * 0.128
                    hw, hh = 0.025, 0.024
                    mat_c = [g_green, g_red, g_blue, g_yellow, g_cyan][(r + c * 2 + (0 if sx < 0 else 2)) % 5]
                    corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)] if sz_dir > 0 else [(hw, -hh), (-hw, -hh), (-hw, hh), (hw, hh)]
                    pts = [xform((lx + ox, ly + oy, lz), (fx, fy, 0.025), (0, 0, frz)) for ox, oy in corners]
                    m.quad(*pts, mat_c)
        # Outer forearm LEDs
        for r in range(3):
            for c in range(2):
                lx = sx * 0.118
                ly = (r - 1.0) * 0.072
                lz = (c - 0.5) * 0.082
                hw, hh = 0.025, 0.024
                mat_c = [g_blue, g_yellow, g_red, g_green][(r + c) % 4]
                corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)] if sx > 0 else [(hw, -hh), (-hw, -hh), (-hw, hh), (hw, hh)]
                pts = [xform((lx, ly + oy, lz - ox), (fx, fy, 0.025), (0, 0, frz)) for ox, oy in corners]
                m.quad(*pts, mat_c)

        # Big flexing robot fist with curled fingers & thumb snugly seated on wrist!
        hx, hy, hz = sx * 0.62, 1.08 + dy, 0.06
        hrz = sx * 0.30
        m.chamfer_box(hx, hy, hz, 0.20, 0.18, 0.20, 0.024, body_mid, rot=(0, 0, hrz), face_mats={"+y": rim_light})
        # Curled thumb block facing inward
        m.box(hx - sx * 0.085, hy - 0.02, hz + 0.045, 0.078, 0.095, 0.085, joint, rot=(0, 0, hrz))
        # Glowing knuckle LEDs on front & top of fist
        for k in range(3):
            lx = (k - 1) * 0.050
            mat_c = [g_red, g_green, g_blue][k]
            pts = [xform((lx + ox, oy, 0.104), (hx, hy, hz), (0, 0, hrz)) for ox, oy in [(-0.017, -0.024), (0.017, -0.024), (0.017, 0.024), (-0.017, 0.024)]]
            m.quad(*pts, mat_c)
            pts_t = [xform((lx + ox, 0.094, oz), (hx, hy, hz), (0, 0, hrz)) for ox, oz in [(-0.017, 0.024), (0.017, 0.024), (0.017, -0.024), (-0.017, -0.024)]]
            m.quad(*pts_t, [g_yellow, g_cyan, g_red][k])

    # 5. CHUNKY LEGS & BIG BLOCKY SCOREBOARD FEET (y: 0.0 -> 0.38)
    for sx in (-1, 1):
        # Upper leg block angled slightly out
        lx, ly = sx * 0.22, 0.29
        lrz = -sx * 0.14
        m.box(lx, ly, 0.0, 0.22, 0.20, 0.24, body_dark, rot=(0, 0, lrz), face_mats={"+x": body_mid, "-x": body_mid})
        # Ankle joint
        m.box(sx * 0.25, 0.185, 0.02, 0.15, 0.06, 0.18, joint)
        # Front & back leg LEDs (2x2)
        for sz_dir in (1, -1):
            for r in range(2):
                for c in range(2):
                    px = (c - 0.5) * 0.075
                    py = (r - 0.5) * 0.072
                    pz = sz_dir * 0.125
                    hw, hh = 0.025, 0.024
                    mat_c = [g_red, g_green, g_blue, g_white][(r * 2 + c + (0 if sx < 0 else 1)) % 4]
                    corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)] if sz_dir > 0 else [(hw, -hh), (-hw, -hh), (-hw, hh), (hw, hh)]
                    pts = [xform((px + ox, py + oy, pz), (lx, ly, 0.0), (0, 0, lrz)) for ox, oy in corners]
                    m.quad(*pts, mat_c)

        # Big blocky foot (y: 0.0 -> 0.175)
        fx, fy, fz = sx * 0.27, 0.088, 0.045
        fry = -sx * 0.16
        m.box(fx, fy, fz, 0.25, 0.175, 0.34, body_dark, rot=(0, fry, 0), face_mats={"+y": rim_light})
        # Front toe glowing white/RGB square grid (3x2) like portrait!
        for r in range(2):
            for c in range(3):
                px = (c - 1) * 0.064
                py = (r - 0.5) * 0.056
                pz = 0.175
                hw, hh = 0.022, 0.020
                mat_c = g_white if c == 1 else ([g_red, g_blue][r] if c == 0 else [g_green, g_yellow][r])
                pts = [xform((px + ox, py + oy, pz), (fx, fy, fz), (0, fry, 0)) for ox, oy in [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)]]
                m.quad(*pts, mat_c)
        # Outer foot side LEDs (3x2)
        for r in range(2):
            for c in range(3):
                px = sx * 0.130
                py = (r - 0.5) * 0.056
                pz = (c - 1) * 0.085
                hw, hh = 0.026, 0.020
                mat_c = [g_red, g_yellow, g_green, g_blue][(c + r) % 4]
                corners = [(-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh)] if sx > 0 else [(hw, -hh), (-hw, -hh), (-hw, hh), (hw, hh)]
                pts = [xform((px, py + oy, pz - ox), (fx, fy, fz), (0, fry, 0)) for ox, oy in corners]
                m.quad(*pts, mat_c)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "scoreblaze.glb"
    mesh.export_glb(out, target_h=1.50, max_w=1.65, max_d=0.55, max_tris=2600)
