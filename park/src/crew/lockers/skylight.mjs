// The towel attendant and the seedpod skylight of the changing hall.
import {times} from '../../core/lists.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {PI, SUN, AMBER, INK, IVORY, RUST, INDIGO, INDIGOD, GOLD, WHITE, BLUE, SIG, PLUMD, BRASS, AQUA, TEALD, TEAL} from '../room-kit.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildAttendantAndSkylight({use, crewBuf, facet, jewel, panel, spin, line, hallBuf, cx, box, Y, bronze, bx}) {
  // Friendly four-handed periwinkle alien attendant sorting towels at the far bench.
  // Built in crewBuf and added to group('people1') so Hide people toggles staff cleanly.
  {
    use(crewBuf)
    const x = -56.835,
      z = 24.58,
      skin = '#a99ff0',
      skinHi = '#d1cbff',
      navy = '#323272',
      lime = '#d8fa3d'
    // Painted contact shadow disc under grounded boots
    facet(
      times(10, i => [x - 0.01 + 0.22 * cos((i * PI) / 5), 0.014, z + 0.24 * sin((i * PI) / 5)]),
      '#2c2647',
    )
    for (const s of [-1, 1]) {
      const p = z + s * 0.104
      // Chunky orange work boots with dark charcoal lug soles & cream lace highlights
      jewel(x - 0.03, 0.076, p, 0.168, 0.076, 0.084, SUN, AMBER, 8)
      facet([[x - 0.18, 0.018, p - 0.07], [x + 0.11, 0.018, p - 0.07], [x + 0.11, 0.018, p + 0.07], [x - 0.18, 0.018, p + 0.07]], INK)
      panel(x - 0.115, 0.1, p, 0.042, 0.012, IVORY)
      // Indigo coverall legs with orange boot cuffs & side cargo-pocket stripes
      spin(
        x,
        p,
        [
          [0.112, 0.092, 0.08, RUST],
          [0.146, 0.104, 0.085, SUN],
          [0.182, 0.085, 0.079, navy],
          [0.38, 0.094, 0.088, INDIGO],
          [0.575, 0.118, 0.086, INDIGOD],
        ],
        8,
      )
      facet(
        [[x - 0.05, 0.31, p + s * 0.09], [x + 0.04, 0.31, p + s * 0.09], [x + 0.04, 0.37, p + s * 0.09], [x - 0.05, 0.37, p + s * 0.09]],
        SUN,
        SUN,
        AMBER,
        AMBER,
      )
    }
    // Tailored indigo coveralls torso with tangerine waist belt, gold buckle, collar & chest badge
    spin(
      x,
      z,
      [
        [0.455, 0.12, 0.176, navy],
        [0.535, 0.142, 0.184, INDIGO],
        [0.585, 0.138, 0.168, SUN],
        [0.628, 0.12, 0.148, INDIGOD],
        [0.84, 0.15, 0.18, navy, -0.052],
        [0.905, 0.122, 0.142, SUN, -0.086],
        [0.932, 0.086, 0.082, skin, -0.092],
      ],
      9,
    )
    jewel(x - 0.135, 0.585, z, 0.022, 0.038, 0.048, GOLD, IVORY, 6)
    jewel(x - 0.07, 0.81, z + 0.164, 0.054, 0.048, 0.018, GOLD, IVORY, 6)
    // Four expressive arms (upper & lower pairs) with orange cuffs reaching onto the towel stack
    for (const s of [-1, 1])
      for (const j of [0, 1]) {
        const p = z + s * 0.138,
          h = 0.835 - j * 0.152,
          d = -57.21 - j * 0.14
        const elbow = [-57.105, h + 0.03, p + 0.078 * s]
        line([[x - 0.058, h, p], elbow], 0.072, [INDIGO, navy, INDIGOD, INDIGO])
        line([elbow, [-57.14, h + 0.024, p + 0.065 * s]], 0.07, SUN)
        line([elbow, [d, 0.742, p + 0.078]], 0.04, skin)
        jewel(d, 0.728, p + 0.078, 0.064, 0.038, 0.052, skin, skinHi, 7)
      }
    // Expressive angled periwinkle head, 3 plump swept-back soft crown fins, big glossy eyes & lime spectacles
    const f = x - 0.132
    jewel(f, 1.085, z, 0.176, 0.198, 0.178, skin, skinHi, 9)
    for (const s of [-1, 0, 1]) {
      const p = z + s * 0.088
      spin(
        f,
        p,
        [
          [1.19, 0.054, 0.054, INDIGO],
          [1.292, 0.068, 0.065, skin, 0.024, s * 0.038],
          [1.39 + 0.06 * (1 - Math.abs(s)), 0.066, 0.058, skinHi, 0.086, s * 0.064],
          [1.442 + 0.05 * (1 - Math.abs(s)), 0, 0, WHITE, 0.135, s * 0.084],
        ],
        8,
      )
    }
    for (const s of [-1, 1]) {
      const p = z + 0.114 + s * 0.05,
        u = f - 0.118 + s * 0.05
      jewel(u, 1.1, p, 0.048, 0.06, 0.045, INK, BLUE, 8)
      jewel(u - 0.025, 1.116, p + 0.032, 0.015, 0.019, 0.015, WHITE)
      jewel(u - 0.014, 1.09, p + 0.036, 0.007, 0.009, 0.007, SIG)
      // Chunky lime-green round glasses rim
      line(
        times(13, j => [u - 0.032 + 0.054 * sin((j * PI) / 6), 1.098 + 0.07 * cos((j * PI) / 6), p + 0.032 + 0.054 * sin((j * PI) / 6)]),
        0.013,
        lime,
      )
    }
    // Glasses nose bridge + cheerful smile
    line([[f - 0.15, 1.102, z + 0.12], [f - 0.12, 1.102, z + 0.15]], 0.011, lime)
    line([[f - 0.178, 0.992, z + 0.052], [f - 0.14, 0.974, z + 0.098], [f - 0.088, 0.994, z + 0.14]], 0.009, PLUMD)
    use(hallBuf)
  }
  // An opening seedpod skylight. Backlit pink/peach/lime petals follow the four amber rails,
  // surrounding a glowing aquamarine caustic light well with a pointed golden cusp and the
  // upright little golden Pond pilot riding the curled pink leaf boat.
  {
    const x = cx,
      z = 25.883
    for (const s of [-1, 1]) {
      for (const r of [1.27, 2.19]) {
        box(x + s * r, Y + 3.966, 25.4, 0.105, 0.142, 8.8, PLUMD)
        box(x + s * r, Y + 3.891, 25.4, 0.053, 0.01, 8.8, AMBER, true)
        for (const p of [21.27, 27.97, 29.51]) box(x + s * r, Y + 4.565, p, 0.052, 1.22, 0.062, PLUMD)
      }
      // Graduated pearl lamp strings following both curving bronze seams
      for (let i = 0; i < 15; i++) {
        const t = i / 14,
          p = 21.365 + t * 7.353,
          u = x + s * (0.29 + 1.231 * sin(t * PI * 0.763)),
          h = 3.38 + 0.33 * t
        if (i < 14)
          line([[u, h, p], [x + s * (0.29 + 1.231 * sin((t + 1 / 14) * PI * 0.763)), h + 0.024, p + 0.526]], 0.036, bronze)
        jewel(u, h - 0.02, p, 0.028, 0.025, 0.028, BRASS, GOLD, 6)
        jewel(u, h - 0.086, p, 0.07, 0.086, 0.07, '#ffdda8', '#fffdf0', 8)
      }
    }
    // Deep mulberry vaulted ventilation fins / ceiling coffers behind the canopy
    for (let i = 0; i < 16; i++) box(x, Y + 4.109, 21.25 + i * 0.553, 5.6, 0.211, 0.216, i % 2 ? PLUMD : '#3c224c')
    // Luminous aquamarine caustic light well + sculpted golden rim + iconic downward-pointing finial cusp
    const well = (a, r) => [x + 1.42 * r * cos(a), 3.542 + 0.138 * (1 - r * r), z + 3.52 * r * sin(a)]
    for (let j = 0; j < 32; j++) {
      const a = (j * PI) / 16,
        b = a + PI / 16
      facet([well(a, 0), well(a, 0.54), well(b, 0.54)], '#5ff2ff', '#0d99cc', '#22c4dc')
      facet([well(a, 0.54), well(b, 0.54), well(b, 1), well(a, 1)], '#0d99cc', '#22c4dc', '#73ffe2', '#06b8c4')
      line([well(a, 1), well(b, 1)], 0.054, bronze, [0, 1, 0])
      // Layered swimming caustic web polygons suspended slightly below the glowing well
      const p = (ang, rad) => {
        const q = well(ang, rad)
        q[1] -= 0.026
        return q
      }
      const r1 = 0.32 + 0.19 * sin(5 * a),
        r2 = 0.62 + 0.16 * cos(7 * a)
      facet([p(a, r1), p(b, 0.32 + 0.19 * sin(5 * b)), p(a, r1 + 0.058)], '#92fcff', WHITE, SIG)
      facet([p(a, r2), p(b, 0.62 + 0.16 * cos(7 * b)), p(a, r2 + 0.046)], AQUA, '#d9ffff', SIG)
      if (j % 2 === 0) facet([p(a, r1 + 0.04), p(b, r2), p(a + 0.075, r1 + 0.11)], '#7ef8ff', WHITE, AQUA)
    }
    // Iconic pointed golden lotus finial cusp at the near (+z) tip of the medallion
    const cuspZ = z + 3.52
    facet([[x - 0.26, 3.53, cuspZ - 0.16], [x + 0.26, 3.53, cuspZ - 0.16], [x, 3.26, cuspZ + 0.18]], GOLD, GOLD, '#fff3b0')
    facet([[x - 0.16, 3.54, cuspZ - 0.12], [x + 0.16, 3.54, cuspZ - 0.12], [x, 3.34, cuspZ + 0.14]], AMBER, AMBER, IVORY)
    // Radiant backlit poppy-pink, peach & lime-emerald faceted canopy petals with raised bronze vein ribs
    for (const s of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const pt = (i, k) => {
          const t = i / 7,
            f = sin(t * PI),
            d = k * 0.5
          return [
            x + s * (0.08 + 1.34 * f + 0.11 * j + (j > 2 ? 0.55 : 0.28) * d * f),
            3.475 - 0.16 * f + 0.045 * j + 0.16 * d * f,
            z - 3.6 + 7.2 * t - 0.19 * j + 0.44 * d * f,
          ]
        }
        const tones = [
          ['#ffca74', '#ff4484', '#ffb275'],
          ['#ff9164', '#dc2d78', '#ffe09c'],
          ['#ff7266', '#ea2d7a', '#ffe082'],
          ['#fed65e', '#62bf7e', '#6cf0c2'],
          ['#68e0bc', '#137d8c', '#b8ffd0'],
          ['#9bc23e', '#107a84', '#4be69c'],
          ['#36798a', '#0c425e', '#90e5ac'],
        ][j]
        for (let i = 0; i < 7; i++)
          for (const k of [0, 1])
            facet([pt(i, k), pt(i, k + 1), pt(i + 1, k + 1), pt(i + 1, k)], tones[k], tones[k + 1], tones[k + 1], tones[k])
        line(
          times(8, i => pt(i, 0)),
          0.022,
          bronze,
          [0, 1, 0],
        )
      }
    // Curled poppy-pink & gold leaf boat suspended in relief inside the turquoise light well
    for (const s of [-1, 1]) {
      const p = (t, h) => [x + s * 0.7 * t, 3.18 + 0.28 * t * t + 0.075 * h, z + 0.1 + 0.38 * h + 0.12 * t]
      for (let i = 0; i < 6; i++) {
        const a = i / 6,
          b = (i + 1) / 6
        for (const d of [-1, 1]) facet([p(a, 0), p(b, 0), p(b, d * (1 - b)), p(a, d * (1 - a))], '#ff9d78', '#fff2ac', '#f22972', '#ff5c87')
        line([p(a, 1 - a), p(b, 1 - b)], 0.022, bronze)
      }
    }
    // Sweeping golden stern tendril curling up on the right (-x) tip of the leaf boat
    line([[x - 0.68, 3.44, z + 0.22], [x - 0.82, 3.56, z + 0.18], [x - 0.88, 3.68, z + 0.12], [x - 0.78, 3.72, z + 0.1]], 0.018, bronze)
    // Upright little golden Pond drop pilot seated inside the curled pink leaf boat, facing +z toward viewer
    jewel(x, 3.33, z + 0.12, 0.118, 0.125, 0.11, AMBER, GOLD, 8)
    jewel(x, 3.49, z + 0.14, 0.112, 0.132, 0.106, '#ffd963', IVORY, 8)
    for (const s of [-1, 1]) {
      jewel(x + s * 0.064, 3.595, z + 0.13, 0.028, 0.056, 0.024, GOLD, IVORY, 6)
      jewel(x + s * 0.044, 3.5, z + 0.236, 0.022, 0.029, 0.014, INK, WHITE, 6)
      jewel(x + s * 0.05, 3.51, z + 0.246, 0.007, 0.009, 0.006, WHITE, WHITE, 5)
    }
    // Lush overhanging botanical leaf cornice, reed fins & glowing faceted peach-rose fruits on left partition.
    bx(-56.486, -56.219, Y + 2.063, Y + 2.165, 21, 29.8, TEALD)
    for (let i = 0; i < 47; i++) {
      const p = 21.15 + i * 0.182,
        s = i % 2 ? 1 : -1,
        h = 0.32 + randomAt(52 + i) * 0.54
      const c = [TEAL, '#a9e354', '#8f3e84', '#1f88a3', '#52c7a8'][i % 5]
      const root = [-56.353, 2.125, p],
        mid = [-56.51, 2.14 + h * 0.52, p + s * 0.075],
        tip = [-56.59, 2.18 + h, p + s * 0.24]
      for (const d of [-1, 1]) {
        const e = [-56.42, 2.135 + h * 0.53, p + s * 0.072 + d * 0.172]
        facet([root, e, mid], INK, c, TEALD)
        facet([mid, e, tip], TEALD, c, d > 0 ? '#c7f776' : GOLD)
      }
      // Curved bronze stems suspending glowing faceted peach-rose seed drops (+ paired smaller buddy bud!)
      if (i % 5 === 1) {
        const end = [-56.76, 2.24, p + 0.16]
        line([root, [-56.53, 2.47, p + 0.045], [-56.71, 2.39, p + 0.12], end], 0.016, bronze)
        jewel(end[0], end[1] - 0.095, end[2], 0.085, 0.124, 0.086, '#f53576', '#ffe391', 7)
        jewel(end[0] + 0.09, end[1] - 0.02, end[2] - 0.12, 0.042, 0.062, 0.042, '#ff668c', '#ffea9f', 6)
      }
    }
  }
}
