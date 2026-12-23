// The two crew at the floor-care bay, painted into the people batch so Hide guests removes them.
import {aroundCircle} from '../../../core/lists.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'

export function buildFloorCareCrew({
  orb,
  obsidian,
  aqua,
  silver,
  ice,
  ink,
  navy,
  milk,
  paintOn,
  people,
  face,
  S,
  block,
  brass,
  bar,
  steel,
  disk,
  gold,
  lemon,
  spin,
  teal,
  plum,
  lilac,
  violet,
  mint,
  glint,
  crimson,
  crimsonL,
  line,
  hard,
}) {
  // ---- CREW CHARACTERS (ALL INSIDE group('peopleSweep0') — HIDE CLEANLY WITH PEOPLE TOGGLE!) ------------
  function eye(x, y, z, r) {
    orb(x, y, z, r * 1.2, r * 1.2, r * 0.85, obsidian, aqua, 8)
    orb(x + 0.012, y, z - r * 0.42, r, r, r * 0.78, silver, ice, 8)
    orb(x + 0.022, y - 0.01, z - r * 1.02, r * 0.58, r * 0.68, r * 0.34, ink, navy, 7)
    orb(x + 0.028, y + r * 0.24, z - r * 1.32, r * 0.21, r * 0.21, r * 0.11, ice, milk, 5)
  }
  paintOn(people)
  // (1) Standing lavender alien crew technician at the left edge of the stainless sink (-3.54, -0.14),
  //     inspecting a glowing amethyst filter jar — clear of both the far scrubber nose and the sink!
  {
    const x = -3.54,
      z = -0.14,
      y = 1.275,
      w = 0.165,
      X = x + 0.052,
      Z = z - 0.038
    face(
      aroundCircle(10, t => [x + 0.23 * cos(t), -0.031, z + 0.15 * sin(t)]),
      [ink],
    )
    for (const s of S) {
      const u = x + s * 0.102
      block(u + 0.024, 0.032, z - 0.016, 0.172, 0.135, 0.268, obsidian, brass, 0.032)
      bar([u, 0.064, z], [u, 0.548, z], 0.068, navy, steel, 0.085)
      disk(u, 0.149, z, 0.09, 0.082, gold, lemon)
    }
    spin(
      x,
      0,
      z,
      [
        [0.306, w * 1.22, navy],
        [0.36, w * 1.22, gold],
        [0.385, w * 1.22, teal],
        [0.705, w * 0.74, navy],
        [0.96, w, teal],
        [1.05, w * 0.64, aqua],
      ],
      10,
    )
    disk(x, 0.745, z, w * 0.9, 0.048, brass, lemon, 1, 10)
    block(x + 0.035, 0.64, z - 0.12, 0.14, 0.16, 0.04, teal, gold, 0.018) // front apron tool pocket
    bar([x, 0.995, z], [X, y - 0.13, Z], 0.082, plum, lilac)
    orb(X, y, Z, w * 1.32, 0.195, w * 1.12, plum, lilac, 10)
    // Dramatic swept-back 3-fin lavender crest + aqua splash goggles
    for (let i = 0; i < 3; i++) {
      const p = [X - 0.04, y + 0.118 - 0.072 * i, Z - 0.065]
      bar(p, [X - 0.235, y + 0.175 - 0.118 * i, Z - 0.058], 0.088, lilac, '#f0c4ff', 0.076, 6)
      bar(
        [X - 0.235, y + 0.175 - 0.118 * i, Z - 0.058],
        [X - 0.46 + i * 0.06, y + 0.082 - 0.118 * i, Z - 0.058],
        0.076,
        lilac,
        plum,
        0.003,
        6,
      )
    }
    eye(X + 0.112, y + 0.01, Z - 0.128, 0.082)
    block(X + 0.09, y + 0.012, Z - 0.148, 0.16, 0.095, 0.055, violet, aqua, 0.028) // sleek splash goggles bridge
    for (const s of S) {
      const hand = [x + 0.365, 1.045 + s * 0.05, z - 0.082 + s * 0.03],
        elbow = [x + s * 0.175, 0.818, z - 0.13]
      bar([x + s * 0.115, 0.93, z], elbow, 0.07, lilac, plum, 0.052, 6)
      bar(elbow, hand, 0.048, lilac, teal, 0.058, 6)
      orb(...hand, 0.076, 0.078, 0.086, teal, aqua, 7)
      for (let j = 0; j < 3; j++) orb(hand[0] - 0.046 + 0.042 * j, hand[1] - 0.012, hand[2] - 0.06, 0.022, 0.045, 0.032, teal, mint, 5)
    }
    // Glowing translucent amethyst filter canister raised up to the light
    spin(
      x + 0.382,
      1.238,
      z - 0.088,
      [
        [-0.18, 0.09, steel],
        [-0.14, 0.095, milk],
        [-0.12, 0.08, plum],
        [0.045, 0.08, '#e57bff'],
        [0.06, 0.08, ice],
        [0.145, 0.08, teal],
        [0.15, 0.1, milk],
        [0.182, 0.1, brass],
      ],
      10,
    )
    glint(x + 0.418, 1.295, z - 0.18, 0.06)
  }
  // (2) Expressive crimson-shell 3-eyed alien mechanic leaning right over the SV-42 hood!
  //     Stands cleanly on the wall side (lx=-0.34, lz=+0.40), torso pitched forward over the machine spine,
  //     head peering eagerly down at the spinning brushes, teal-gloved hands gripping the throttle & hood.
  {
    const fx = -0.34,
      fz = 0.4,
      hx = 0.02,
      hy = 1.245,
      hz = -0.07
    face(
      aroundCircle(10, t => [fx + 0.24 * cos(t), 0.004, fz + 0.15 * sin(t)]),
      [ink],
    )
    for (const s of S) {
      const u = fx + s * 0.115
      block(u + 0.03, 0.058, fz - 0.02, 0.18, 0.13, 0.27, obsidian, brass, 0.032)
      bar([u, 0.09, fz], [u + 0.06, 0.56, fz - 0.04], 0.074, navy, steel, 0.09, 6)
      disk(u, 0.16, fz, 0.094, 0.082, gold, lemon, 1, 8)
    }
    // Pitched torso + indigo/gold harness + faceted teal-and-brass back shell leaning over SV-42 hood
    bar([fx + 0.06, 0.54, fz - 0.04], [-0.08, 1.11, 0.08], 0.195, navy, teal, 0.215, 8)
    bar([-0.22, 0.82, 0.24], [-0.06, 1.14, 0.08], 0.225, teal, aqua, 0.195, 8) // curved back shell
    bar([-0.24, 0.88, 0.28], [-0.04, 1.18, 0.12], 0.07, gold, lemon, 0.06, 6) // shell gold ridge trim
    for (const s of S) bar([-0.22, 0.78, 0.24 + s * 0.12], [-0.02, 1.08, 0.04 + s * 0.12], 0.038, gold, lemon, 0.035, 5) // harness straps
    // Broad expressive crimson alien head angled forward & slightly down
    bar([-0.06, 1.12, 0.06], [hx, hy - 0.05, hz + 0.04], 0.095, crimson, crimsonL, 0.095, 6)
    orb(hx, hy, hz, 0.275, 0.198, 0.235, crimson, crimsonL, 12)
    // Pointed swept crimson side ear-fins
    for (const s of S) {
      bar([hx + s * 0.23, hy + 0.01, hz + 0.02], [hx + s * 0.36, hy + 0.07, hz + 0.09], 0.055, crimsonL, crimson, 0.012, 5)
      bar([hx + s * 0.2, hy - 0.04, hz + 0.02], [hx + s * 0.3, hy - 0.02, hz + 0.07], 0.042, crimson, plum, 0.008, 5)
    }
    // Three big wide-set glossy eyes with sculpted brow ridges & catchlights
    for (const i of [-1, 0, 1]) {
      const ex = hx + 0.132 * i,
        ey = hy + 0.014 + 0.022 * (1 - Math.abs(i)),
        ez = hz - 0.195 + 0.042 * i * i
      eye(ex, ey, ez, i === 0 ? 0.074 : 0.066)
      bar([ex - 0.05, ey + 0.068, ez - 0.02], [ex + 0.05, ey + 0.056 + 0.018 * Math.abs(i), ez - 0.02], 0.024, crimson, crimsonL, 0.022, 5)
    }
    // Pale butter-cream bumpy crown spots + focused determined grin
    for (let i = 0; i < 7; i++) {
      const a = i * 2.35,
        r = 0.05 + (0.13 * (i % 3)) / 2
      orb(hx + r * cos(a), hy + 0.155 - 0.025 * r, hz - 0.03 + r * 0.7 * sin(a), 0.028, 0.022, 0.026, lemon, milk, 5)
    }
    line(
      [[hx - 0.07, hy - 0.085, hz - 0.205], [hx + 0.005, hy - 0.108, hz - 0.215], [hx + 0.082, hy - 0.082, hz - 0.202]],
      0.011,
      obsidian,
      ink,
    )
    // Expressive crimson arms & chunky teal grip-gloves: right hand on rear yoke, left propped on front hood
    const arms = [
      [[-0.18, 1.08, 0.05], [-0.34, 1.15, -0.06], [-0.42, 1.06, -0.12]],
      [[0.16, 1.09, 0.06], [0.31, 1.14, -0.04], [0.25, 1.03, -0.14]],
    ]
    for (const [sh, el, ha] of arms) {
      bar(sh, el, 0.086, crimson, crimsonL, 0.072, 7)
      bar(el, ha, 0.068, crimsonL, teal, 0.064, 7)
      orb(...ha, 0.084, 0.076, 0.092, teal, aqua, 8)
      for (let j = 0; j < 3; j++) orb(ha[0] - 0.042 + 0.042 * j, ha[1] - 0.022, ha[2] - 0.058, 0.024, 0.038, 0.034, teal, mint, 5)
    }
  }
  paintOn(hard)
}
