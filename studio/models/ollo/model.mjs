import {PI, tau, sin, cos} from 'kit'
import {loft, limb} from 'parts'

const TEAL = '#1e5e6d',
  TEAL_DK = '#123e49',
  TEAL_LT = '#2a7687',
  PLUM = '#633660',
  PLUM_DK = '#422142',
  GOLD = '#dcb342',
  GOLD_DK = '#a68226',
  ORANGE = '#e56f46',
  ORANGE_DK = '#b84928',
  ORANGE_IN = '#f28e68',
  ORANGE_MID = '#cc5232',
  THROAT_DK = '#631d16',
  THROAT_DEEP = '#24090a',
  YELLOW = '#f7dd72',
  YELLOW_SH = '#d6b64c',
  CHEEK = '#f5eab0',
  INK = '#14111c',
  GLINT = '#fffef6'

const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k],
  cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
  unit = p => {
    const l = Math.hypot(p[0], p[1], p[2]) || 1
    return [p[0] / l, p[1] / l, p[2] / l]
  }

// Curved coral-orange horn with 6 clean scalloped petals, thick yellow rim, and deep dark throat
function petalHorn(b) {
  const n = 24 // 6 clean petals x 4 steps per petal
  // Spine curving up from pear top (y=0.68, z=0.06) and forward toward -z; top reaches y ~ 1.49 m
  const spine = [
    {p: [0, 0.66, 0.08], t: [0, 0.96, -0.28], r: 0.21, petal: 0.02, c: ORANGE_DK},
    {p: [0, 0.83, 0.03], t: [0, 0.84, -0.54], r: 0.19, petal: 0.04, c: ORANGE},
    {p: [0, 0.97, -0.08], t: [0, 0.62, -0.78], r: 0.20, petal: 0.06, c: ORANGE},
    {p: [0, 1.05, -0.22], t: [0, 0.38, -0.92], r: 0.27, petal: 0.09, c: ORANGE},
    {p: [0, 1.09, -0.36], t: [0, 0.26, -0.96], r: 0.345, petal: 0.11, c: ORANGE},
    // Thick smooth yellow rim (outer lip -> rounded crest -> inner lip)
    {p: [0, 1.105, -0.42], t: [0, 0.24, -0.97], r: 0.365, petal: 0.11, c: YELLOW_SH},
    {p: [0, 1.115, -0.455], t: [0, 0.24, -0.97], r: 0.37, petal: 0.11, c: YELLOW},
    {p: [0, 1.11, -0.46], t: [0, 0.24, -0.97], r: 0.325, petal: 0.105, c: YELLOW},
    // Inner petal bell descending cleanly into deep dark throat
    {p: [0, 1.09, -0.39], t: [0, 0.26, -0.96], r: 0.28, petal: 0.09, c: ORANGE_IN},
    {p: [0, 1.05, -0.27], t: [0, 0.36, -0.93], r: 0.195, petal: 0.055, c: ORANGE_MID},
    {p: [0, 0.99, -0.15], t: [0, 0.56, -0.83], r: 0.125, petal: 0.02, c: THROAT_DK},
    {p: [0, 0.89, -0.04], t: [0, 0.78, -0.62], r: 0.075, petal: 0.0, c: THROAT_DEEP},
  ]

  const rings = spine.map(st => {
    const t = unit(st.t)
    const side = [1, 0, 0]
    const up = unit(cross(t, side))
    return Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n + PI / 2
      const wave = cos(6 * (a - PI / 2))
      const rr = st.r * (1 + st.petal * wave)
      return add(add(st.p, side, rr * cos(a)), up, rr * sin(a))
    })
  })

  // Outward-facing winding (matching builder's z-negation)
  for (let i = 0; i < rings.length - 1; i++) {
    const st = spine[i + 1]
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      const isCrease = j % 4 === 2 || j % 4 === 1
      let col = st.c
      if (i === 7 && isCrease) col = ORANGE
      if (i === 8 && isCrease) col = ORANGE_DK
      const p = rings[i][j], q = rings[i][k], r = rings[i + 1][k], s = rings[i + 1][j]
      b.tri(p, r, q, {c: col}).tri(p, s, r, {c: col})
    }
  }

  // Close deep dark throat facing outward toward the bell mouth
  const lastRing = rings.at(-1)
  const capPt = [0, 0.84, 0.01]
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(capPt, lastRing[k], lastRing[j], {c: THROAT_DEEP})
  }
}

// Cute glossy bead eye with white glint (low-poly sphere)
function beadEye(b, x, y, z, r) {
  b.ball(r, x, y, z, {n: 8, s: [1, 1, 0.75], c: INK})
  b.ball(r * 0.34, x - r * 0.28, y + r * 0.28, z - r * 0.62, {detail: 0, c: GLINT, glow: true})
}

export default b => {
  // 1. Teal Pear Body (y = 0.14 .. 0.84)
  loft(
    b,
    [
      [0.14, 0.25, 0.27, 0.02],
      [0.24, 0.36, 0.37, 0.01],
      [0.38, 0.39, 0.40, 0.0],
      [0.54, 0.34, 0.35, 0.01],
      [0.68, 0.27, 0.28, 0.03],
      [0.80, 0.22, 0.23, 0.06],
      [0.84, 0.17, 0.18, 0.07],
    ],
    {n: 14, c: [TEAL_DK, TEAL, TEAL, TEAL_LT, TEAL, TEAL]},
  )

  // Subtle decorative ridge seam on back of pear body
  limb(
    b,
    [
      [0, 0.26, 0.38],
      [0, 0.44, 0.38],
      [0, 0.64, 0.31],
      [0, 0.78, 0.25],
    ],
    [0.018, 0.022, 0.02, 0.016],
    {n: 5, c: TEAL_DK, flat: 0.6},
  )

  // 2. Four Plump Dark-Plum Round Feet standing solidly on y = 0
  const feet = [
    [-0.24, -0.21, 0.35],
    [0.24, -0.21, -0.35],
    [-0.24, 0.24, 2.55],
    [0.24, 0.24, -2.55],
  ]
  for (const [fx, fz, turn] of feet) {
    // Plump purple foot standing flat on y = 0
    b.at(fx, 0, fz, turn, () => {
      loft(
        b,
        [
          [0.0, 0.105, 0.135, -0.025],
          [0.055, 0.12, 0.145, -0.02],
          [0.14, 0.105, 0.115, 0.0],
          [0.22, 0.095, 0.095, 0.01],
        ],
        {n: 10, c: [PLUM_DK, PLUM, PLUM]},
      )
      // Cute rounded toe puffs (low-poly)
      for (const sx of [-1, 1]) {
        b.ball(0.042, sx * 0.044, 0.042, -0.135, {detail: 0, c: PLUM})
      }
    })
  }

  // 3. Three Gold Buttons down each side of the pear body
  const btns = [
    [0.375, 0.38, -0.04],
    [0.35, 0.50, -0.01],
    [0.30, 0.62, 0.02],
  ]
  for (const s of [-1, 1]) {
    for (const [bx, by, bz] of btns) {
      b.ball(0.042, s * bx, by, bz, {n: 8, s: [0.75, 1, 1], c: [GOLD_DK, GOLD]})
    }
  }

  // 4. Cute Face: 3 eyes in a triangle, oval cream cheeks, small smile
  beadEye(b, -0.115, 0.50, -0.365, 0.046)
  beadEye(b, 0.115, 0.50, -0.365, 0.046)
  beadEye(b, 0.0, 0.575, -0.348, 0.040)

  for (const s of [-1, 1]) {
    b.ball(0.036, s * 0.175, 0.435, -0.36, {n: 8, s: [1.3, 0.72, 0.45], c: CHEEK})
  }

  limb(
    b,
    [
      [-0.052, 0.455, -0.385],
      [0.0, 0.432, -0.395],
      [0.052, 0.455, -0.385],
    ],
    [0.011, 0.013, 0.011],
    {n: 5, c: INK},
  )

  // 5. Six-petaled Coral-Orange Horn with Yellow Rim & Deep Dark Throat
  petalHorn(b)
}
