import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#f2b138'
const SKIN_LIGHT = '#ffd86b'
const SKIN_DARK = '#cf8619'
const PETAL = '#9870cc'
const PETAL_LIGHT = '#c4a6ed'
const PETAL_DARK = '#6f48a3'
const SHAWL = '#f5ecd6'
const SHAWL_SHADE = shaded(SHAWL, 0.16)
const FRINGE_A = '#e3c798'
const FRINGE_B = '#d9577e'
const PANTS = '#d3c4eb'
const PANTS_DARK = '#a995cc'
const SLIPPER = '#e05b52'
const SOLE = '#4a2433'
const BASKET = '#965a36'
const BASKET_RIM = '#c98852'
const BASKET_DARK = shaded(BASKET, 0.25)
const YARN_A = '#cc386c'
const YARN_B = '#9870cc'
const YARN_C = '#f28752'
const NEEDLE = '#c7894a'
const SEAT = '#7a4528'
const INK = '#1b1030'

export default b => {
  // Low round wooden seat cushion pad at y ~ 0.43 (matching before seat height!)
  b.lathe(
    [
      [0, 0],
      [0.24, 0],
      [0.26, 0.025],
      [0.24, 0.048],
      [0, 0.052],
    ],
    0,
    0.42,
    0.04,
    {n: 8, c: [shaded(SEAT, 0.2), SEAT]},
  )

  // Seated legs in soft lavender pants + warm coral slippers resting cleanly on y = 0
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.105, 0.47, 0.03],
        [s * 0.115, 0.45, -0.2],
        [s * 0.11, 0.38, -0.26],
        [s * 0.105, 0.11, -0.25],
      ],
      [0.072, 0.062, 0.056, 0.048],
      {n: 6, c: [PANTS_DARK, PANTS, PANTS_DARK]},
    )
    shoe(b, s * 0.105, 0, -0.25, {s: 0.85, c: SLIPPER, sole: SOLE, cuff: SKIN_LIGHT, turn: -s * 0.1})
  }

  // Unique golden teardrop/conical alien body + head (single graceful organic silhouette!)
  loft(
    b,
    [
      [0.46, 0.21, 0.19, 0.04],
      [0.62, 0.23, 0.205, 0.03],
      [0.82, 0.215, 0.195, 0.015],
      [0.98, 0.19, 0.175, 0.0],
      [1.14, 0.165, 0.155, -0.005],
      [1.27, 0.11, 0.105, 0.0],
      [1.35, 0.045, 0.045, 0.01],
    ],
    {n: 8, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT, SKIN_LIGHT]},
  )

  // LOW FAN OF FIVE LAVENDER PETALS round the head (zero upright rabbit ears!)
  const fanAngles = [-2.2, -1.25, 0, 1.25, 2.2]
  for (let i = 0; i < 5; i++) {
    const ang = fanAngles[i]
    const dx = sin(ang)
    const dz = cos(ang)
    const r0 = 0.14
    const rMid = 0.27
    const rTip = 0.36
    const yBase = 1.16
    const yMid = 1.19 + (i === 2 ? 0.03 : 0.01)
    const yTip = 1.15 + (i === 2 ? 0.04 : -0.01)
    limb(
      b,
      [
        [dx * r0, yBase, dz * r0],
        [dx * rMid, yMid, dz * rMid],
        [dx * rTip, yTip, dz * rTip],
      ],
      [0.052, 0.068, 0.022],
      {n: 5, c: [PETAL_DARK, PETAL, PETAL_LIGHT], flat: 0.42},
    )
  }

  // Cozy knitted SHAWL draped over shoulders & upper back + FRINGE tassels all around!
  loft(
    b,
    [
      [0.74, 0.268, 0.242, 0.02],
      [0.82, 0.272, 0.245, 0.015],
      [0.91, 0.242, 0.222, 0.008],
      [0.97, 0.198, 0.184, 0.0],
    ],
    {n: 8, c: [SHAWL_SHADE, SHAWL, SHAWL]},
  )
  // Shawl front V-drape + back triangular shawl point tucked flush
  b.box(0.16, 0.14, 0.04, 0, 0.72, -0.21, {c: SHAWL, rx: 0.22, rz: 0.78})
  b.box(0.21, 0.19, 0.038, 0, 0.7, 0.225, {c: SHAWL_SHADE, rx: 0.14, rz: 0.78})
  // Fringe tassels hanging cleanly around the shawl hem
  for (let i = 0; i < 10; i++) {
    const a = (i * PI * 2) / 10 + 0.15
    const fx = sin(a) * 0.252
    const fz = -cos(a) * 0.225 + 0.02
    b.cyl(0.014, 0.075, fx, 0.71, fz, {
      r2: 0.008,
      n: 4,
      c: i % 2 === 0 ? FRINGE_A : FRINGE_B,
    })
  }

  // Warm cozy face (eyes looking softly down at the knitting, rosy cheeks, gentle smile)
  for (const s of [-1, 1]) {
    eye(b, s * 0.075, 1.07, -0.162, 0.038, {
      iris: '#ffe599',
      rim: INK,
      turn: -s * 0.28,
      look: [0, -0.35],
      lid: SKIN_DARK,
      shut: 0.38,
    })
    b.ball(0.028, s * 0.115, 1.015, -0.152, {c: '#f0788c', detail: 0, s: [1.1, 0.65, 0.5]})
  }
  b.bar(
    [
      [-0.035, 1.015, -0.172],
      [0, 1.003, -0.18],
      [0.035, 1.015, -0.172],
    ],
    0.009,
    {n: 4, c: INK},
  )

  // Arms reaching forward to work the knitting needles
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.22, 0.81, 0.0],
        [s * 0.27, 0.67, -0.1],
        [s * 0.15, 0.68, -0.25],
      ],
      [0.048, 0.042, 0.034],
      {n: 6, c: [SKIN_DARK, SKIN, SKIN_LIGHT]},
    )
    hand(b, s * 0.14, 0.68, -0.26, s, {
      s: 0.72,
      c: SKIN,
      tip: SKIN_LIGHT,
      curl: 0.7,
      rx: -1.45,
      rz: -s * 0.25,
    })
  }

  // Two crossed knitting needles held in the hands with coral bead stoppers
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.23, 0.65, -0.24],
        [-s * 0.08, 0.73, -0.3],
      ],
      [0.009, 0.006],
      {n: 4, c: NEEDLE},
    )
    b.ball(0.018, s * 0.24, 0.648, -0.238, {c: YARN_A, detail: 0})
  }

  // REAL STRIP OF KNITTING hanging from the needles down over the lap, with yarn trailing to the basket!
  limb(
    b,
    [
      [0.02, 0.7, -0.29],
      [0.0, 0.61, -0.32],
      [-0.04, 0.51, -0.31],
      [-0.14, 0.45, -0.26],
      [-0.28, 0.46, -0.18],
    ],
    [0.078, 0.085, 0.088, 0.082, 0.068],
    {n: 6, c: [YARN_A, SHAWL, YARN_A, FRINGE_B], flat: 0.28},
  )
  b.bar(
    [
      [-0.28, 0.46, -0.17],
      [-0.36, 0.49, -0.12],
      [-0.43, 0.57, -0.06],
    ],
    0.009,
    {n: 4, c: YARN_A},
  )

  // Woven basket of wool beside the knitter on -x (matching before's position!)
  b.at(-0.46, 0.39, -0.04, 0, () => {
    b.lathe(
      [
        [0, 0],
        [0.115, 0],
        [0.165, 0.16],
        [0.185, 0.195],
        [0.155, 0.2],
        [0.14, 0.15],
        [0, 0.14],
      ],
      0,
      0,
      0,
      {n: 8, c: [BASKET_DARK, BASKET, BASKET_RIM]},
    )
    b.ball(0.072, 0.045, 0.2, -0.025, {c: YARN_A, detail: 0})
    b.ball(0.068, -0.055, 0.2, -0.015, {c: YARN_B, detail: 0})
    b.ball(0.065, 0.0, 0.195, 0.055, {c: YARN_C, detail: 0})
  })
}
