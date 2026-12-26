import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#42c4d6'
const SKIN_LIGHT = '#89edf7'
const SKIN_DARK = '#218c9e'
const TENTACLE_TIP = '#a8f6ff'

const DRESS = '#d12c48'
const DRESS_LIGHT = '#eb4b65'
const DRESS_DARK = shaded(DRESS, 0.26)
const CREAM = '#faf2df'
const CREAM_SHADE = shaded(CREAM, 0.14)
const GOLD_HEM = '#f5b83d'
const TIGHTS = '#1e234d'
const SHOE_C = '#3bb5c9'
const SOLE = '#1b1030'

const CONE = '#d99648'
const CONE_DARK = shaded(CONE, 0.22)
const SCOOP_PINK = '#f57da6'
const SCOOP_MINT = '#7de6b8'
const SCOOP_VANILLA = '#fff6df'
const CHERRY = '#e0243d'
const STEEL = '#b8c4d4'
const STEEL_DARK = '#6c7a8f'
const INK = '#1b1030'

export default b => {
  // Graceful standing legs in dark navy tights + turquoise parlor shoes on y = 0
  // Left leg (-x): weight-bearing
  limb(
    b,
    [
      [-0.095, 0.68, 0.0],
      [-0.1, 0.38, -0.01],
      [-0.095, 0.12, 0.0],
    ],
    [0.068, 0.056, 0.044],
    {n: 7, c: TIGHTS},
  )
  shoe(b, -0.095, 0, 0.0, {s: 0.9, c: SHOE_C, sole: SOLE, cuff: CREAM, turn: 0.14})

  // Right leg (+x): lively slight step forward-out
  limb(
    b,
    [
      [0.095, 0.68, 0.0],
      [0.12, 0.38, -0.04],
      [0.125, 0.12, -0.05],
    ],
    [0.068, 0.056, 0.044],
    {n: 7, c: TIGHTS},
  )
  shoe(b, 0.125, 0, -0.05, {s: 0.9, c: SHOE_C, sole: SOLE, cuff: CREAM, turn: -0.22})

  // Flared red Melt House parlor dress with cream yoke bodice & golden hem trim
  loft(
    b,
    [
      [0.55, 0.295, 0.245, 0.01],
      [0.585, 0.292, 0.242, 0.01],
      [0.82, 0.225, 0.19, 0.005],
      [1.02, 0.165, 0.14, 0.0],
      [1.19, 0.195, 0.155, 0.0],
      [1.33, 0.175, 0.14, 0.0],
      [1.38, 0.105, 0.095, 0.0],
    ],
    {n: 10, c: [GOLD_HEM, DRESS_DARK, DRESS, DRESS_LIGHT, CREAM, CREAM]},
  )
  // Crisp white apron waist sash wrapping around the waist
  b.lathe(
    [
      [0.16, 0],
      [0.184, 0],
      [0.184, 0.046],
      [0.16, 0.046],
    ],
    0,
    1.0,
    0,
    {n: 10, c: CREAM, s: [1.0, 1, 0.86]},
  )
  // Front cherry-red sweetheart apron bib & tiny parlor name badge
  b.box(0.18, 0.16, 0.032, 0, 1.15, -0.145, {c: DRESS_LIGHT, rx: -0.1})
  b.box(0.065, 0.035, 0.018, 0.065, 1.24, -0.152, {c: GOLD_HEM})

  // DESIGNED BACK: prominent WHITE BOW with plump knot, two flared loops, and two trailing ribbons!
  b.ball(0.042, 0, 1.02, 0.178, {c: CREAM, detail: 0})
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [0, 1.02, 0.18],
        [s * 0.09, 1.055, 0.215],
        [s * 0.155, 1.035, 0.225],
      ],
      [0.025, 0.056, 0.042],
      {n: 5, c: [CREAM_SHADE, CREAM], flat: 0.4},
    )
    limb(
      b,
      [
        [s * 0.02, 1.0, 0.182],
        [s * 0.075, 0.84, 0.225],
        [s * 0.105, 0.66, 0.255],
      ],
      [0.024, 0.028, 0.018],
      {n: 4, c: [CREAM, CREAM_SHADE], flat: 0.35},
    )
  }

  // Slender neck
  limb(
    b,
    [
      [0, 1.37, 0.0],
      [0, 1.47, -0.005],
    ],
    [0.066, 0.062],
    {n: 6, c: SKIN_DARK},
  )

  // Alien head: sleek inverted-pear aquamarine head (completely free, unobstructed face!)
  loft(
    b,
    [
      [1.45, 0.115, 0.11, -0.005],
      [1.54, 0.185, 0.175, -0.01],
      [1.66, 0.21, 0.195, -0.005],
      [1.76, 0.175, 0.17, 0.005],
      [1.82, 0.11, 0.11, 0.01],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT]},
  )

  // Small sculpted round cheek-fin discs
  for (const s of [-1, 1]) {
    b.ball(0.042, s * 0.205, 1.6, 0.015, {c: SKIN_LIGHT, detail: 0, s: [0.45, 1.0, 1.0]})
  }

  // CURLED TENTACLE HAIR spilling out from under the paper hat (5 lively curled locks!)
  const tentacles = [
    [-0.17, 1.72, 0.04, -0.28, 1.6, 0.1, -0.27, 1.48, 0.08, -0.32, 1.5, 0.03],
    [-0.12, 1.74, 0.13, -0.21, 1.61, 0.22, -0.19, 1.47, 0.23, -0.24, 1.49, 0.18],
    [0.0, 1.75, 0.16, 0.0, 1.6, 0.26, 0.0, 1.46, 0.26, 0.0, 1.49, 0.21],
    [0.12, 1.74, 0.13, 0.21, 1.61, 0.22, 0.19, 1.47, 0.23, 0.24, 1.49, 0.18],
    [0.17, 1.72, 0.04, 0.28, 1.6, 0.1, 0.27, 1.48, 0.08, 0.32, 1.5, 0.03],
  ]
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3] of tentacles) {
    limb(
      b,
      [
        [x0, y0, z0],
        [x1, y1, z1],
        [x2, y2, z2],
        [x3, y3, z3],
      ],
      [0.042, 0.036, 0.028, 0.014],
      {n: 5, c: [SKIN_DARK, SKIN, TENTACLE_TIP]},
    )
  }

  // Crisp vintage CREAM PAPER HAT perched jauntily on top of the tentacle hair (up to y ~ 1.96 m!)
  b.at(0, 1.79, 0.015, 0, () => {
    loft(
      b,
      [
        [0, 0.145, 0.155, 0],
        [0.04, 0.155, 0.165, 0],
        [0.12, 0.178, 0.195, 0.01],
        [0.165, 0.15, 0.17, 0.01],
      ],
      {n: 8, c: [DRESS, CREAM, CREAM_SHADE]},
    )
    b.box(0.035, 0.02, 0.28, 0, 0.168, 0.01, {c: CREAM_SHADE})
  })

  // Cheerful, completely unobstructed Melt House server face!
  for (const s of [-1, 1]) {
    eye(b, s * 0.085, 1.64, -0.185, 0.046, {
      iris: '#ffd95e',
      rim: INK,
      turn: -s * 0.28,
      look: [0.1, 0.08],
    })
  }
  b.bar(
    [
      [-0.055, 1.545, -0.185],
      [-0.018, 1.525, -0.196],
      [0.018, 1.525, -0.196],
      [0.055, 1.545, -0.185],
    ],
    0.011,
    {n: 4, c: INK},
  )

  // Puffed cream parlor sleeves at both shoulders
  for (const s of [-1, 1]) {
    b.ball(0.078, s * 0.2, 1.29, 0.0, {c: [CREAM_SHADE, CREAM], detail: 0, s: [1.05, 0.92, 1.0]})
  }

  // RIGHT ARM (+x): raised proudly out & up to hold the TALL CONE LIKE A PRIZE (face stays 100% free!)
  limb(
    b,
    [
      [0.21, 1.27, 0.0],
      [0.32, 1.2, -0.05],
      [0.37, 1.37, -0.15],
    ],
    [0.044, 0.038, 0.034],
    {n: 6, c: [SKIN_DARK, SKIN, SKIN_LIGHT]},
  )
  hand(b, 0.37, 1.38, -0.16, 1, {
    s: 0.76,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.78,
    rx: -2.0,
    rz: -0.25,
  })

  // TALL PRIZE ICE-CREAM CONE held proudly up in right hand (+x)!
  b.at(0.38, 1.36, -0.19, -0.1, () => {
    b.lathe(
      [
        [0.004, 0],
        [0.068, 0.21],
        [0.078, 0.235],
        [0.062, 0.235],
      ],
      0,
      -0.06,
      0,
      {n: 8, c: [CONE_DARK, CONE]},
    )
    b.ball(0.072, 0, 0.21, 0, {c: SCOOP_PINK, detail: 1})
    b.ball(0.064, 0.008, 0.31, -0.005, {c: SCOOP_MINT, detail: 1})
    b.ball(0.056, -0.005, 0.4, 0.005, {c: SCOOP_VANILLA, detail: 1})
    b.ball(0.022, 0, 0.462, 0, {c: CHERRY, detail: 0})
  })

  // LEFT ARM (-x): bent comfortably out-forward holding a gleaming ICE-CREAM SCOOP!
  limb(
    b,
    [
      [-0.21, 1.27, 0.0],
      [-0.31, 1.12, -0.03],
      [-0.29, 1.11, -0.15],
    ],
    [0.044, 0.038, 0.034],
    {n: 6, c: [SKIN_DARK, SKIN, SKIN_LIGHT]},
  )
  hand(b, -0.29, 1.11, -0.16, -1, {
    s: 0.76,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.75,
    rx: -1.4,
    rz: 0.25,
  })

  // Gleaming steel ICE-CREAM SCOOP held in left hand (-x), angled gracefully outward
  b.at(-0.29, 1.11, -0.18, 0.72, () => {
    limb(
      b,
      [
        [0, -0.02, 0.07],
        [0, 0.01, -0.05],
        [0, 0.025, -0.13],
      ],
      [0.016, 0.013, 0.01],
      {n: 5, c: [DRESS, STEEL_DARK, STEEL]},
    )
    b.ball(0.044, 0, 0.035, -0.165, {c: STEEL, detail: 1, s: [1.0, 0.8, 1.0]})
    b.ball(0.03, 0, 0.055, -0.165, {c: SCOOP_PINK, detail: 0})
  })
}
