import {loft, limb, eye} from 'parts'

const BODY_LIGHT = '#e387cc'
const BODY_MID = '#c25fb0'
const BODY_DARK = '#8c3a80'
const BODY_DEEP = '#5e2357'
const BELLY_CREAM = '#f5dce8'

const FLAP_LIGHT = '#d674c6'
const FLAP_DARK = '#993f8d'

const FRINGE_LIGHT = '#f2b872'
const FRINGE_MID = '#d98f4a'
const TOE_DARK = '#59335c'
const TOE_PAD = '#8f5a8c'

export default b => {
  // 1. Plush drop-shaped body, wide and low at the base, tapering to a soft rounded dome crown (no comb, no beak)
  loft(b, [
    [0.04, 0.22, 0.24, 0.01],
    [0.16, 0.28, 0.28, 0.00],
    [0.32, 0.27, 0.27, -0.01],
    [0.50, 0.23, 0.24, -0.02],
    [0.68, 0.18, 0.19, -0.01],
    [0.83, 0.12, 0.13, 0.00],
    [0.91, 0.06, 0.07, 0.01],
    [0.94, 0.02, 0.02, 0.01],
  ], {n: 10, c: [BODY_MID, BODY_LIGHT]})

  // Soft cream belly cushion on the lower front
  loft(b, [
    [0.10, 0.15, 0.08, -0.21],
    [0.25, 0.18, 0.09, -0.23],
    [0.40, 0.14, 0.07, -0.21],
    [0.50, 0.08, 0.04, -0.18],
  ], {n: 7, c: BELLY_CREAM})

  // 2. Folded blanket-like side flaps wrapping snugly around the belly
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.21, 0.44, 0.08],
      [s * 0.27, 0.31, -0.03],
      [s * 0.25, 0.21, -0.17],
      [s * 0.13, 0.18, -0.28],
      [s * 0.04, 0.20, -0.29],
    ], [0.080, 0.092, 0.086, 0.068, 0.042], {n: 5, flat: 0.45, c: [FLAP_DARK, FLAP_LIGHT]})
  }

  // 3. Three sleepy eyes with heavy drowsy lids (alien triad: 1 upper-center, 2 lower-side) + tiny serene smile
  const eyes = [
    {x:  0.00, y: 0.67, z: -0.19, r: 0.058, turn:  0.00, lid: 0.52},
    {x: -0.11, y: 0.54, z: -0.22, r: 0.050, turn: -0.34, lid: 0.50},
    {x:  0.11, y: 0.54, z: -0.22, r: 0.050, turn:  0.34, lid: 0.50},
  ]
  for (const e of eyes) {
    // Soft low-poly sleepy brow hood over each eye
    b.at(e.x, e.y + e.r * 0.45, e.z - 0.015, e.turn, () => {
      b.box(e.r * 2.1, e.r * 0.65, e.r * 0.95, 0, 0, 0, {
        rx: 0.20,
        c: BODY_DARK,
      })
    })
    eye(b, e.x, e.y, e.z, e.r, {
      iris: '#4f1f52',
      white: '#fff7e0',
      turn: e.turn,
      lid: e.lid,
    })
  }

  // Tiny serene sleeping smile (definitely NOT a beak!)
  limb(b, [
    [-0.042, 0.45, -0.255],
    [ 0.000, 0.435, -0.264],
    [ 0.042, 0.45, -0.255],
  ], [0.010, 0.012, 0.010], {n: 4, c: BODY_DEEP})

  // 4. Soft velvety fringe cascading down the BACK ridge (NO comb on top of head!)
  const fringeDrops = [
    {p: [0.00, 0.78, 0.14], tip: [0.00, 0.76, 0.24], r: 0.036},
    {p: [0.00, 0.64, 0.20], tip: [0.00, 0.60, 0.31], r: 0.044},
    {p: [0.00, 0.48, 0.24], tip: [0.00, 0.42, 0.36], r: 0.048},
    {p: [0.00, 0.32, 0.26], tip: [0.00, 0.26, 0.36], r: 0.046},
    {p: [0.00, 0.18, 0.26], tip: [0.00, 0.12, 0.34], r: 0.040},
  ]
  for (let i = 0; i < fringeDrops.length; i++) {
    const f = fringeDrops[i]
    limb(b, [f.p, f.tip], [f.r, f.r * 0.25], {n: 4, flat: 0.55, c: i % 2 === 0 ? FRINGE_LIGHT : FRINGE_MID})
    if (i === 2 || i === 3) {
      for (const s of [-1, 1]) {
        limb(b, [
          [s * 0.07, f.p[1] - 0.01, f.p[2] + 0.02],
          [s * 0.11, f.tip[1] - 0.03, f.tip[2] - 0.01],
        ], [f.r * 0.62, f.r * 0.22], {n: 4, flat: 0.55, c: FRINGE_MID})
      }
    }
  }

  // 5. Edge-gripping toes at y = 0 (curled downward as if clinging to a shelf edge)
  for (const s of [-1, 1]) {
    b.box(0.11, 0.055, 0.12, s * 0.12, 0.04, -0.15, {c: TOE_PAD})
    for (const t of [-1, 0, 1]) {
      const tx = s * 0.12 + t * 0.045
      const tz = -0.20 - (t === 0 ? 0.02 : 0.00)
      limb(b, [
        [tx, 0.055, tz],
        [tx + t * 0.012, 0.048, tz - 0.07],
        [tx + t * 0.016, 0.014, tz - 0.10],
      ], [0.022, 0.019, 0.014], {n: 4, c: [TOE_DARK, TOE_PAD]})
    }
  }
}
