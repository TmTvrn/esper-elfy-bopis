"""Low-poly GLB generator for Shardling (Night Gallery figure #2).

Reference: art-source/shelf-atlas/display-lab/casting/refs/amethyst_crawler.jpg
Target size: 0.99 x 1.20 x 0.90 m (stay <= W, D; match H = 1.20 m), <= 2400 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, v_add, v_scale, v_norm


def build() -> MeshBuilder:
    m = MeshBuilder("shardling")

    # Crystal facets: bright lavender rim + light, mid, dark violet
    c_rim = m.mat("c_rim", "#e6c2ff")
    c_light = m.mat("c_light", "#c46cff")
    c_mid = m.mat("c_mid", "#882ad6")
    c_dark = m.mat("c_dark", "#4c1488")
    c_deep = m.mat("c_deep", "#2c0b52")

    # Geode mouth cavity + bold golden crystalline rim & jagged gold teeth
    cavity = m.mat("cavity", "#140912")
    gold_rim = m.mat("gold_rim", "#ffe15c")
    gold_mid = m.mat("gold_mid", "#e69e1c")
    gold_dark = m.mat("gold_dark", "#995c0c")
    gold_glow = m.mat("gold_glow", "#ffd94a", glow=True)

    # Glowing orange eyes inside dark geode mouth
    eye_orange = m.mat("eye_orange", "#ff7f0e", glow=True)
    eye_core = m.mat("eye_core", "#fff266", glow=True)

    # Facet order puts light & rim facets prominently on front/upper faces and dark on shadow faces!
    facets_hero = [c_dark, c_mid, c_light, c_rim, c_light, c_deep]
    facets_side = [c_mid, c_dark, c_deep, c_light, c_rim, c_mid]
    facets_leg = [c_dark, c_mid, c_rim, c_light, c_mid, c_deep]

    # 1. CENTRAL FACETED GEODE BODY CORE (recessed behind mouth cavity so eyes are 100% unoccluded!)
    def body_face_mat(nrm, cen):
        if nrm[1] > 0.50:
            return c_rim
        if nrm[1] > 0.12 or nrm[0] > 0.40:
            return c_light
        if nrm[1] < -0.35:
            return c_deep
        return c_mid if nrm[2] > -0.1 else c_dark

    m.icosphere((0.0, 0.47, -0.08), 0.24, 1, c_mid, scale=(1.02, 0.94, 1.05), face_mat_fn=body_face_mat)

    # 2. GEODE MOUTH CAVITY + BOLD GOLD RIM & JAGGED GOLD CRYSTAL TEETH (Front, +Z)
    # Placed clearly forward of the body icosphere (cavity back at z=+0.15, eyes at z=+0.24, gold rim at z=+0.30!)
    mcx, mcy, mcz = 0.0, 0.49, 0.20
    rx_m, ry_m = 0.215, 0.185
    n_rim = 14
    ring_outer_purple = []
    ring_gold_front = []
    ring_gold_inner = []
    ring_cavity_back = []
    for i in range(n_rim):
        ang = TAU * i / n_rim
        ca, sa = math.cos(ang), math.sin(ang)
        # Angular crystal geode hexagonal/octagonal brow outline
        bump = 1.0 + 0.09 * math.cos(ang * 2.0) + 0.05 * math.sin(ang * 3.0)
        ox = mcx + ca * rx_m * 1.24 * bump
        oy = mcy + sa * ry_m * 1.24 * bump
        gx = mcx + ca * rx_m * 1.02 * bump
        gy = mcy + sa * ry_m * 1.02 * bump
        ix = mcx + ca * rx_m * 0.78 * bump
        iy = mcy + sa * ry_m * 0.78 * bump
        bx = mcx + ca * rx_m * 0.55
        by = mcy + sa * ry_m * 0.55
        ring_outer_purple.append((ox, oy, mcz - 0.02))
        ring_gold_front.append((gx, gy, mcz + 0.095))
        ring_gold_inner.append((ix, iy, mcz + 0.070))
        ring_cavity_back.append((bx, by, mcz - 0.03))

    for i in range(n_rim):
        j = (i + 1) % n_rim
        # Crisp faceted amethyst outer hood (light on top, mid on sides, dark underneath)
        y_mid = (ring_outer_purple[i][1] + ring_outer_purple[j][1]) * 0.5
        pm = c_light if y_mid > mcy + 0.06 else (c_mid if y_mid > mcy - 0.06 else c_dark)
        m.quad(ring_outer_purple[i], ring_outer_purple[j], ring_gold_front[j], ring_gold_front[i], pm)
        # Prominent golden bevel collar
        gm = gold_rim if (i % 2 == 0) else gold_mid
        m.quad(ring_gold_front[i], ring_gold_front[j], ring_gold_inner[j], ring_gold_inner[i], gm)
        # Dark recessed interior wall
        m.quad(ring_gold_inner[i], ring_gold_inner[j], ring_cavity_back[j], ring_cavity_back[i], cavity)
    m.poly(ring_cavity_back, cavity, center=(mcx, mcy, mcz - 0.04))

    # 14 Sharp jagged golden crystal teeth erupting inward around the entire geode mouth!
    for i in range(n_rim):
        ang = TAU * (i + 0.5) / n_rim
        ca, sa = math.cos(ang), math.sin(ang)
        bump = 1.0 + 0.09 * math.cos(ang * 2.0) + 0.05 * math.sin(ang * 3.0)
        base = (mcx + ca * rx_m * 1.00 * bump, mcy + sa * ry_m * 1.00 * bump, mcz + 0.085)
        tooth_len = 0.072 if abs(sa) > 0.45 else 0.052
        tip = (mcx + ca * (rx_m * 1.00 * bump - tooth_len), mcy + sa * (ry_m * 1.00 * bump - tooth_len), mcz + 0.105)
        tmats = [gold_glow, gold_rim, gold_mid, gold_dark] if i % 2 == 0 else [gold_rim, gold_mid, gold_dark, gold_rim]
        m.crystal(base, tip, 0.030, segs=4, mid_t=0.42, mid_scale=0.95, base_scale=1.0, facet_mats=tmats, cap_base=False)

    # TWO BIG GLOWING ORANGE FACETED EYES CLEARLY VISIBLE INSIDE THE DARK GEODE MOUTH!
    for sx in (-1, 1):
        ex = mcx + sx * 0.080
        ey = mcy + 0.008
        ez = mcz + 0.044  # cleanly inside dark cavity, facing +Z!
        tilt = sx * 0.34
        def ept(lx, ly, lz):
            ct, st = math.cos(tilt), math.sin(tilt)
            rx = lx * ct - ly * st
            ry = lx * st + ly * ct
            return (ex + rx, ey + ry, ez + lz)
        # CCW in XY when viewed from +Z so normals point toward +Z!
        outer = [
            ept(-0.058,  0.000, 0.000),
            ept(-0.024, -0.036, 0.008),
            ept( 0.024, -0.040, 0.008),
            ept( 0.058,  0.002, 0.000),
            ept( 0.026,  0.038, 0.008),
            ept(-0.022,  0.044, 0.008),
        ]
        inner = [
            ept(-0.030,  0.000, 0.024),
            ept(-0.012, -0.018, 0.028),
            ept( 0.012, -0.020, 0.028),
            ept( 0.030,  0.001, 0.024),
            ept( 0.014,  0.019, 0.028),
            ept(-0.011,  0.022, 0.028),
        ]
        tip_eye = ept(0.0, 0.002, 0.038)
        for k in range(6):
            nk = (k + 1) % 6
            m.quad(outer[k], outer[nk], inner[nk], inner[k], eye_orange)
            m.tri(inner[k], inner[nk], tip_eye, eye_core)

    # 3. DORSAL AMETHYST CRYSTAL CLUSTER (6-sided prisms with light/mid/dark/rim sides!)
    crystals = [
        # HERO central spire (reaches y = 1.20!)
        ((0.00, 0.56, -0.06), (0.02, 1.20, -0.26), 0.145, 0.62, facets_hero, 0.35),
        # Sharp faceted crystal brow crest right above the geode mouth
        ((0.00, 0.60, 0.06), (0.00, 0.85, 0.25), 0.110, 0.56, facets_hero, 0.50),
        # Upper-left & upper-right flanking spires
        ((-0.12, 0.56, -0.08), (-0.27, 0.98, -0.24), 0.100, 0.64, facets_hero, 0.20),
        (( 0.12, 0.56, -0.08), ( 0.28, 0.96, -0.22), 0.102, 0.64, facets_hero, 0.65),
        # Brow horn crystals flanking the top of the geode hood
        ((-0.16, 0.57, 0.08), (-0.29, 0.78, 0.17), 0.070, 0.60, facets_side, 0.10),
        (( 0.16, 0.57, 0.08), ( 0.29, 0.77, 0.18), 0.070, 0.60, facets_hero, 0.40),
        # Cheek/side crystal flares framing the gold mouth
        ((-0.18, 0.48, 0.10), (-0.33, 0.55, 0.21), 0.058, 0.60, facets_side, 0.20),
        (( 0.18, 0.48, 0.10), ( 0.33, 0.54, 0.21), 0.058, 0.60, facets_hero, 0.50),
        # Mid-back radiating crystals (strong rear & side silhouette!)
        ((-0.13, 0.46, -0.16), (-0.33, 0.72, -0.36), 0.088, 0.62, facets_hero, 0.30),
        (( 0.13, 0.46, -0.16), ( 0.34, 0.70, -0.34), 0.090, 0.62, facets_side, 0.60),
        (( 0.00, 0.48, -0.18), ( 0.00, 0.78, -0.45), 0.098, 0.62, facets_hero, 0.45),
        # Lower rear guard crystals
        ((-0.11, 0.38, -0.20), (-0.24, 0.48, -0.41), 0.066, 0.60, facets_side, 0.15),
        (( 0.11, 0.38, -0.20), ( 0.24, 0.48, -0.41), 0.066, 0.60, facets_hero, 0.55),
    ]
    for bpt, tpt, rad, mt, fm, ph in crystals:
        m.crystal(bpt, tpt, rad, segs=6, mid_t=mt, mid_scale=1.06, base_scale=0.82, facet_mats=fm, phase=ph, cap_base=False)

    # Small golden geode crystal seam on back base
    m.crystal((0.0, 0.38, -0.24), (0.0, 0.44, -0.34), 0.046, segs=5, mid_t=0.55, facet_mats=[gold_rim, gold_mid, gold_dark, gold_rim, gold_mid], cap_base=False)

    # 4. FIVE ARTICULATED 6-SIDED CRYSTAL LEGS (strictly within W <= 0.96, D <= 0.87!)
    legs = [
        # Front-left leg
        ((-0.16, 0.36, 0.08), (-0.36, 0.36, 0.23), (-0.28, 0.00, 0.31), 0.082, 0.088),
        # Front-right leg
        (( 0.16, 0.36, 0.08), ( 0.36, 0.36, 0.23), ( 0.28, 0.00, 0.31), 0.082, 0.088),
        # Mid-left leg
        ((-0.18, 0.38, -0.09), (-0.40, 0.39, -0.10), (-0.34, 0.00, -0.05), 0.080, 0.086),
        # Mid-right leg
        (( 0.18, 0.38, -0.09), ( 0.40, 0.39, -0.10), ( 0.34, 0.00, -0.05), 0.080, 0.086),
        # Rear 5th crystal leg (center-back)
        (( 0.00, 0.37, -0.20), ( 0.00, 0.38, -0.40), ( 0.00, 0.00, -0.32), 0.082, 0.088),
    ]
    for idx, (hip, knee, foot, r_up, r_lo) in enumerate(legs):
        dir_hk = v_norm((knee[0] - hip[0], knee[1] - hip[1], knee[2] - hip[2]))
        knee_crest = v_add(knee, v_scale(dir_hk, 0.052))
        m.crystal(hip, knee_crest, r_up, segs=6, mid_t=0.68, mid_scale=1.02, base_scale=0.82, facet_mats=facets_leg, phase=0.25 + idx * 0.2, cap_base=False)
        knee_top = v_add(knee, (0.0, 0.048, 0.0))
        m.crystal(knee_top, foot, r_lo, segs=6, mid_t=0.38, mid_scale=1.08, base_scale=0.72, facet_mats=facets_hero, phase=0.50 + idx * 0.2, cap_base=True)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "shardling.glb"
    mesh.export_glb(out, target_h=1.20, max_w=0.99, max_d=0.90, max_tris=2400)
