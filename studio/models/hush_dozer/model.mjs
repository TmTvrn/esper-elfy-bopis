import {loft, limb, hand} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#52d4b8'
const SKIN_LIGHT = '#91f0d8'
const SKIN_DARK = '#2e9e8a'
const CHEEK = '#f06c8e'
const FRILL_A = '#7cebd0'
const FRILL_B = '#f79ab2'
const TUNIC = '#e85d4d'
const TUNIC_STRIPE = '#f5986e'
const TUNIC_DARK = shaded(TUNIC, 0.24)
const BLANKET_A = '#4cb8c9'
const BLANKET_B = '#7ee0e0'
const BLANKET_C = '#b8a8eb'
const BLANKET_DARK = shaded(BLANKET_A, 0.2)
const BLANKET_TRIM = '#f5d27a'
const MAT = '#2c2247'
const MAT_TOP = '#42356b'
const PILLOW = '#f5e4c8'
const PILLOW_SHADE = shaded(PILLOW, 0.18)
const BOOK_COVER = '#4d3a8a'
const BOOK_PAGE = '#faf1dc'
const INK = '#1b1030'

export default b => {
  // Padded oval sleeping mat resting cleanly on floor y = 0
  b.lathe(
    [
      [0, 0],
      [0.74, 0],
      [0.78, 0.025],
      [0.75, 0.055],
      [0.62, 0.062],
      [0, 0.052],
    ],
    0,
    0,
    0,
    {n: 12, c: [MAT, MAT_TOP], s: [1.08, 1, 0.68]},
  )

  // Plump bolster pillow propping up the shoulders & head (-x end, sinking into mat)
  b.ball(1, -0.52, 0.2, 0.0, {
    c: [PILLOW_SHADE, PILLOW],
    detail: 1,
    s: [0.28, 0.16, 0.36],
    rz: 0.22,
  })

  // Soft sleeping torso propped gently on pillow, sinking into mat at the hips
  b.at(-0.08, 0.25, 0.0, 0, () => {
    limb(
      b,
      [
        [-0.32, 0.11, 0],
        [-0.14, 0.05, 0],
        [0.05, 0.02, 0],
        [0.24, -0.01, 0],
      ],
      [0.19, 0.235, 0.24, 0.21],
      {n: 10, c: [TUNIC_DARK, TUNIC, TUNIC_STRIPE], flat: 0.72},
    )
    // Soft ruffled collar around neck
    b.lathe(
      [
        [0.12, 0],
        [0.2, 0.01],
        [0.19, 0.055],
        [0.12, 0.055],
      ],
      -0.34,
      0.13,
      0,
      {n: 8, c: PILLOW, rz: 1.25},
    )
  })

  // Solid soft under-blanket volume over the bent knees (no hollow gap under knees!)
  b.ball(1, 0.42, 0.24, 0.0, {
    c: [BLANKET_DARK, BLANKET_A],
    detail: 1,
    s: [0.34, 0.22, 0.29],
    rz: -0.15,
  })

  // Cozy draped blanket with 5 smooth sculpted undulating folds flowing over the knees to the mat!
  const folds = [
    [-0.23, 0.26, 0.41, 0.35, 0.13, 0.085, 0.115, 0.075, BLANKET_A],
    [-0.11, 0.31, 0.49, 0.41, 0.15, 0.09, 0.125, 0.082, BLANKET_B],
    [0.02, 0.32, 0.51, 0.42, 0.16, 0.092, 0.128, 0.082, BLANKET_C],
    [0.14, 0.29, 0.46, 0.38, 0.14, 0.088, 0.12, 0.078, BLANKET_B],
    [0.25, 0.22, 0.36, 0.3, 0.11, 0.078, 0.105, 0.07, BLANKET_A],
  ]
  for (const [z, y0, yPeak, yDrop, yEnd, r0, rPeak, rEnd, col] of folds) {
    limb(
      b,
      [
        [0.11, y0, z],
        [0.26, yPeak * 0.92, z * 0.96],
        [0.42, yPeak, z * 0.92],
        [0.6, yDrop, z * 0.88],
        [0.78, yEnd, z * 0.85],
      ],
      [r0, rPeak * 0.94, rPeak, rPeak * 0.85, rEnd],
      {n: 6, c: [col, sunlit(col, 0.14), col, BLANKET_DARK], flat: 0.72},
    )
  }
  // Folded blanket cuff rolled back across the tummy
  limb(
    b,
    [
      [0.13, 0.17, -0.28],
      [0.1, 0.35, -0.14],
      [0.09, 0.39, 0.01],
      [0.11, 0.34, 0.16],
      [0.14, 0.17, 0.29],
    ],
    [0.052, 0.066, 0.07, 0.066, 0.052],
    {n: 6, c: [BLANKET_B, BLANKET_TRIM, BLANKET_B]},
  )

  // Relaxed mint-teal arms draped lazily over the chest & mat
  limb(
    b,
    [
      [-0.31, 0.34, -0.2],
      [-0.17, 0.17, -0.32],
      [0.01, 0.37, -0.17],
    ],
    [0.056, 0.048, 0.04],
    {n: 6, c: [SKIN_DARK, SKIN]},
  )
  hand(b, 0.02, 0.38, -0.16, -1, {s: 0.76, c: SKIN, tip: SKIN_LIGHT, curl: 0.35, rx: 0.4, rz: 1.2})

  limb(
    b,
    [
      [-0.31, 0.34, 0.2],
      [-0.22, 0.17, 0.34],
      [-0.04, 0.29, 0.24],
    ],
    [0.056, 0.048, 0.04],
    {n: 6, c: [SKIN_DARK, SKIN]},
  )
  hand(b, -0.03, 0.3, 0.23, 1, {s: 0.76, c: SKIN, tip: SKIN_LIGHT, curl: 0.3, rx: -0.4, rz: 1.2})

  // Open storybook resting upside-down on the dozer's chest
  b.at(-0.08, 0.48, 0.01, 0.12, () => {
    for (const s of [-1, 1]) {
      b.box(0.18, 0.016, 0.13, 0, -0.015, s * 0.065, {c: BOOK_COVER, rx: s * 0.28})
      b.box(0.165, 0.018, 0.115, 0, -0.028, s * 0.06, {c: BOOK_PAGE, rx: s * 0.28})
    }
    b.box(0.18, 0.022, 0.035, 0, 0.008, 0, {c: BLANKET_TRIM})
  })

  // === FRILLED HEAD propped on bolster pillow (height up to ~0.96 m!) ===
  b.at(-0.56, 0.57, -0.01, 0, () => {
    // Neck connecting down into collar
    limb(
      b,
      [
        [0.18, -0.16, 0],
        [0.06, -0.05, 0],
      ],
      [0.09, 0.085],
      {n: 6, c: SKIN_DARK},
    )

    // Plump mint alien head propped up on pillow
    b.ball(1, 0, 0.02, 0, {
      c: [SKIN_DARK, SKIN],
      detail: 1,
      s: [0.27, 0.26, 0.26],
      rz: 0.38,
    })

    // DESIGNED TOP OF THE HEAD (guests look down at it!):
    // Radiating crown of 5 sculpted aquatic-botanical frills + central scalloped bud crest up to y ~ 0.96!
    const crownFrills = [
      [-0.14, 0.22, -0.16, -0.22, 0.33, -0.25, 0.062, FRILL_A],
      [-0.18, 0.25, -0.08, -0.28, 0.38, -0.11, 0.068, FRILL_B],
      [-0.19, 0.26, 0.0, -0.29, 0.41, 0.0, 0.072, FRILL_A],
      [-0.18, 0.25, 0.08, -0.28, 0.38, 0.11, 0.068, FRILL_B],
      [-0.14, 0.22, 0.16, -0.22, 0.33, 0.25, 0.062, FRILL_A],
    ]
    for (const [x0, y0, z0, x1, y1, z1, r, col] of crownFrills) {
      limb(
        b,
        [
          [x0 * 0.72, y0 * 0.72, z0 * 0.72],
          [(x0 + x1) * 0.5, (y0 + y1) * 0.53, (z0 + z1) * 0.5],
          [x1, y1, z1],
        ],
        [r * 0.82, r, r * 0.3],
        {n: 5, c: [SKIN_DARK, col], flat: 0.42},
      )
    }
    // Central soft crown ridge crest on top of head
    b.ball(0.095, -0.09, 0.27, 0.0, {c: SKIN_LIGHT, detail: 1, s: [1.15, 0.75, 0.9], rz: 0.35})

    // Cheek frills along the lower temples
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [-0.03, 0.04, s * 0.22],
          [-0.09, 0.06, s * 0.34],
        ],
        [0.048, 0.018],
        {n: 5, c: [SKIN, FRILL_A], flat: 0.4},
      )
    }

    // SLEEPING FACE (peaceful closed eyes, rosy cheeks, small open snoozing mouth):
    for (const s of [-1, 1]) {
      b.ball(0.056, 0.11, 0.11, s * 0.155 - 0.01, {c: CHEEK, detail: 0, s: [0.85, 0.7, 0.85]})
      // Curved closed sleeping eyes
      b.bar(
        [
          [0.08, 0.195, s * 0.08 - 0.015],
          [0.13, 0.2, s * 0.125 - 0.015],
          [0.105, 0.17, s * 0.17 - 0.015],
        ],
        0.014,
        {n: 4, c: INK},
      )
    }
    // Small open snoozing "o" mouth
    b.ball(0.034, 0.2, 0.11, -0.01, {c: INK, detail: 0, s: [0.8, 1.15, 0.75]})
    b.ball(0.022, 0.212, 0.104, -0.01, {c: CHEEK, detail: 0, s: [0.55, 0.65, 0.55]})
  })
}
