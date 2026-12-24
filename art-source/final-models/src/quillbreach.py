"""Low-poly GLB generator for Quillbreach (Night Gallery figure #6).

Reference: art-source/shelf-atlas/display-lab/casting/refs/quillbreach.jpg
Target size: 1.37 x 1.45 x 1.32 m (stay <= W, D; match H = 1.45 m), <= 2600 tris.
"""

from __future__ import annotations

import math
from pathlib import Path
from _a04_kit import MeshBuilder, TAU, v_add, v_sub, v_scale, v_norm, v_cross, v_dot, v_lerp


def build() -> MeshBuilder:
    m = MeshBuilder("quillbreach")

    # Weathered bone-tan husk with light rim + deep crimson-brown organic cracks + glowing orange sockets + bone quills
    husk_light = m.mat("husk_light", "#dcc9aa")
    husk_mid = m.mat("husk_mid", "#b59d7a")
    husk_dark = m.mat("husk_dark", "#7d684d")
    socket_bark = m.mat("socket_bark", "#9e8767")

    crack_red = m.mat("crack_red", "#611c1f")
    crack_dark = m.mat("crack_dark", "#360e12")

    glow_orange = m.mat("glow_orange", "#ff9014", glow=True)
    glow_core = m.mat("glow_core", "#ffe054", glow=True)

    quill_bone = m.mat("quill_bone", "#f2eadb")
    quill_shade = m.mat("quill_shade", "#cab99c")

    # 1. ROUND FACETED BARK HUSK WITH INSET DARK CRIMSON CRACKS (centered at y = 0.90)
    cx, cy, cz = -0.05, 0.89, 0.00
    husk_r = 0.43

    # Build a subdiv-1 icosphere directly so we can bevel/inset crisp crimson cracks along the plate borders!
    phi = (1.0 + math.sqrt(5.0)) * 0.5
    iverts = [
        v_norm(p)
        for p in [
            (-1, phi, 0), (1, phi, 0), (-1, -phi, 0), (1, -phi, 0),
            (0, -1, phi), (0, 1, phi), (0, -1, -phi), (0, 1, -phi),
            (phi, 0, -1), (phi, 0, 1), (-phi, 0, -1), (-phi, 0, 1),
        ]
    ]
    ifaces = [
        (0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11),
        (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
        (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9),
        (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1),
    ]
    # Subdivide once -> 80 clean triangular bark plates!
    cache = {}
    def mid_v(i, j):
        k = (i, j) if i < j else (j, i)
        if k not in cache:
            cache[k] = len(iverts)
            iverts.append(v_norm(v_add(iverts[i], iverts[j])))
        return cache[k]
    sfaces = []
    for a, b, c in ifaces:
        ab, bc, ca = mid_v(a, b), mid_v(b, c), mid_v(c, a)
        sfaces.extend([(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)])

    # Inner dark-crimson cracked core sphere (slightly inset beneath the raised bark plates!)
    for a, b, c in sfaces:
        pa = v_add((cx, cy, cz), v_scale(iverts[a], husk_r * 0.945))
        pb = v_add((cx, cy, cz), v_scale(iverts[b], husk_r * 0.945))
        pc = v_add((cx, cy, cz), v_scale(iverts[c], husk_r * 0.945))
        m.tri(pa, pb, pc, crack_red)

    # Raised beveled bark plates on top of the crimson core -> creates REAL physical inset dark-crimson crack grooves all around the husk!
    for idx, (a, b, c) in enumerate(sfaces):
        va, vb, vc = iverts[a], iverts[b], iverts[c]
        cen_dir = v_norm(v_add(v_add(va, vb), vc))
        # Shrink each plate inward by 16% toward its centroid to leave crisp crimson crack grooves!
        shrink = 0.16
        ia = v_norm(v_lerp(va, cen_dir, shrink))
        ib = v_norm(v_lerp(vb, cen_dir, shrink))
        ic = v_norm(v_lerp(vc, cen_dir, shrink))
        # Outer raised plate vertices
        p0 = v_add((cx, cy, cz), v_scale(ia, husk_r))
        p1 = v_add((cx, cy, cz), v_scale(ib, husk_r))
        p2 = v_add((cx, cy, cz), v_scale(ic, husk_r))
        # Base of bevel seated into crimson core
        b0 = v_add((cx, cy, cz), v_scale(va, husk_r * 0.945))
        b1 = v_add((cx, cy, cz), v_scale(vb, husk_r * 0.945))
        b2 = v_add((cx, cy, cz), v_scale(vc, husk_r * 0.945))
        # Light/mid/dark bark plate shading based on normal (gives strong top/front rim separation in dark rooms!)
        pmat = husk_light if cen_dir[1] > 0.35 else (husk_mid if cen_dir[1] > -0.25 else husk_dark)
        m.tri(p0, p1, p2, pmat)
        # Beveled crimson-stained crack walls around plate edges
        m.quad(b0, b1, p1, p0, crack_red)
        m.quad(b1, b2, p2, p1, crack_red)
        m.quad(b2, b0, p0, p2, crack_red)

    # 2. SIXTEEN RAISED HEXAGONAL BARK SOCKETS + GLOWING ORANGE RINGS + LONG BONE QUILLS!
    # Longer quills sweep dynamically toward +X (viewer's right, matching portrait & before sheet!),
    # medium quills on front/top/back, short emerging quills on -X side!
    def add_socket_quill(direction, quill_len, sock_rad=0.088, sock_len=0.095, quill_rad=0.036):
        d = v_norm(direction)
        ref = (0.0, 1.0, 0.0) if abs(d[1]) < 0.9 else (1.0, 0.0, 0.0)
        u = v_norm(v_cross(d, ref))
        v = v_norm(v_cross(d, u))

        base_c = v_add((cx, cy, cz), v_scale(d, husk_r * 0.88))
        rim_c = v_add((cx, cy, cz), v_scale(d, husk_r + sock_len))
        glow_c = v_add((cx, cy, cz), v_scale(d, husk_r + sock_len - 0.012))

        segs = 6
        r_base, r_rim, r_in, r_core = [], [], [], []
        for i in range(segs):
            ang = TAU * i / segs
            rad_v = v_add(v_scale(u, math.cos(ang)), v_scale(v, math.sin(ang)))
            r_base.append(v_add(base_c, v_scale(rad_v, sock_rad * 1.18)))
            r_rim.append(v_add(rim_c, v_scale(rad_v, sock_rad * 0.94)))
            r_in.append(v_add(rim_c, v_scale(rad_v, sock_rad * 0.78)))
            r_core.append(v_add(glow_c, v_scale(rad_v, sock_rad * 0.30)))

        # Check outward winding on socket barrel
        n0 = v_cross(v_sub(r_base[1], r_base[0]), v_sub(r_rim[1], r_base[0]))
        if v_dot(n0, v_sub(r_base[0], base_c)) < 0:
            r_base.reverse()
            r_rim.reverse()
            r_in.reverse()
            r_core.reverse()

        for i in range(segs):
            j = (i + 1) % segs
            # Raised bark socket walls (light top rim, mid sides, crimson-stained base)
            smat = husk_light if i in (0, 1) else (socket_bark if i in (2, 5) else husk_dark)
            m.quad(r_base[i], r_base[j], r_rim[j], r_rim[i], smat)
            # Crisp front bark lip -> wide glowing orange inner ring!
            m.quad(r_rim[i], r_rim[j], r_in[j], r_in[i], husk_light)
            m.quad(r_in[i], r_in[j], r_core[j], r_core[i], glow_orange if i % 2 == 0 else glow_core)

        # Long tapered bone quill erupting straight out of the glowing orange ring!
        q_base = v_add((cx, cy, cz), v_scale(d, husk_r + sock_len - 0.022))
        q_tip = v_add(q_base, v_scale(d, quill_len))
        m.crystal(
            q_base, q_tip, quill_rad, segs=4, mid_t=0.18, mid_scale=0.92, base_scale=1.0,
            facet_mats=[quill_bone, quill_bone, quill_shade, quill_shade], cap_base=False,
        )

    # 16 carefully placed sockets (staying cleanly inside W <= 1.35, D <= 1.29!)
    sockets = [
        # HERO long quills sweeping out to +X / front-right / back-right!
        (( 1.00,  0.10,  0.10), 0.48, 0.090, 0.10, 0.038),
        (( 0.85,  0.42,  0.20), 0.46, 0.088, 0.095, 0.036),
        (( 0.88, -0.22,  0.24), 0.43, 0.086, 0.095, 0.036),
        (( 0.80,  0.15,  0.52), 0.42, 0.088, 0.095, 0.036),
        (( 0.82,  0.12, -0.48), 0.42, 0.088, 0.095, 0.036),
        (( 0.68,  0.55, -0.35), 0.40, 0.084, 0.090, 0.034),
        (( 0.70, -0.30, -0.42), 0.38, 0.084, 0.090, 0.034),
        # Crown & Front/Back medium quills (trimmed ~3cm along Z so D <= 1.29m!)
        (( 0.30,  0.92,  0.10), 0.38, 0.086, 0.095, 0.035),
        (( 0.28,  0.50,  0.76), 0.30, 0.085, 0.090, 0.034),
        (( 0.25, -0.15,  0.88), 0.28, 0.084, 0.088, 0.034),
        (( 0.22,  0.48, -0.78), 0.30, 0.085, 0.090, 0.034),
        (( 0.25, -0.18, -0.86), 0.28, 0.084, 0.088, 0.034),
        # Opposite flank (-X) shorter emerging quills (still glowing orange rings!)
        ((-0.45,  0.82, -0.05), 0.24, 0.082, 0.085, 0.032),
        ((-0.65,  0.35,  0.58), 0.21, 0.080, 0.085, 0.030),
        ((-0.68,  0.32, -0.54), 0.21, 0.080, 0.085, 0.030),
        ((-0.92,  0.18,  0.04), 0.16, 0.082, 0.085, 0.030),
    ]
    for sdir, qlen, srad, slen, qrad in sockets:
        add_socket_quill(sdir, qlen, srad, slen, qrad)

    # 3. FOUR STURDY ANGULAR FACETED BARK LEGS (grounded cleanly at Y = 0.0!)
    # Wide stable 4-legged seed-walker stance matching portrait
    leg_angles = [0.72, 2.38, -2.38, -0.72]  # front-right, front-left, back-left, back-right
    for ang in leg_angles:
        ca, sa = math.cos(ang), math.sin(ang)
        hip = (cx + ca * 0.24, cy - 0.30, cz + sa * 0.24)
        knee = (cx + ca * 0.44, 0.42, cz + sa * 0.44)
        ankle = (cx + ca * 0.41, 0.22, cz + sa * 0.41)
        foot = (cx + ca * 0.47, 0.00, cz + sa * 0.47)

        # Upper bark thigh (light bone-tan upper facets, crimson-cracked underside!)
        m.tube(
            [hip, v_lerp(hip, knee, 0.55), knee],
            [0.095, 0.082, 0.092], 5, husk_mid,
            face_mat_fn=lambda ri, si, n: husk_light if n[1] > 0.3 else (crack_red if n[1] < -0.25 else husk_mid),
        )
        # Angular faceted lower shin tapering to a sharp bark point at Y = 0.0!
        m.tube(
            [knee, ankle, foot],
            [0.094, 0.056, 0.016], 5, husk_mid,
            face_mat_fn=lambda ri, si, n: husk_light if (ri == 0 and n[1] > -0.1) else (crack_red if n[1] < -0.3 else husk_dark),
        )
        # Sharp knee crest spur
        k_tip = (knee[0] + ca * 0.075, knee[1] + 0.055, knee[2] + sa * 0.075)
        m.crystal(knee, k_tip, 0.052, segs=4, mid_t=0.45, facet_mats=[husk_light, husk_mid, crack_red, husk_dark], cap_base=False)

    return m


if __name__ == "__main__":
    mesh = build()
    out = Path(__file__).resolve().parents[1] / "quillbreach.glb"
    mesh.export_glb(out, target_h=1.45, max_w=1.37, max_d=1.32, max_tris=2600)
