import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#4ad4ba'
const SKIN_LIGHT = '#8cf2dc'
const SKIN_DARK = '#2a9c8a'
const SPOT = '#1d756f'
const HORN_BASE = '#7ee8d4'
const HORN_TIP = '#e3fff7'

const COAT = '#312e78'
const COAT_LIGHT = sunlit(COAT, 0.22)
const COAT_DARK = shaded(COAT, 0.28)
const BRAID = '#f2be35'
const BRAID_LIGHT = '#ffe585'
const BRAID_DARK = shaded(BRAID, 0.24)
const BOOT = '#1f1d4d'
const SOLE = '#14102b'

const LUNCH = '#e86e38'
const LUNCH_DARK = shaded(LUNCH, 0.22)
const LUNCH_RIM = '#f7ecd4'
const CARD = '#fcf4de'
const STAMP_A = '#d94878'
const STAMP_B = '#2ea399'
const INK = '#1b1030'

export default b => {
  // Brisk morning stride legs, sturdy boots planted cleanly on y = 0
  // Right leg (+x): slightly forward stride
  limb(
    b,
    [
      [0.125, 0.86, 0.0],
      [0.135, 0.48, -0.06],
      [0.13, 0.13, -0.07],
    ],
    [0.084, 0.07, 0.056],
    {n: 7, c: [COAT_DARK, COAT]},
  )
  shoe(b, 0.13, 0, -0.07, {s: 0.96, c: BOOT, sole: SOLE, cuff: BRAID, turn: -0.1})

  // Left leg (-x): trailing back slightly
  limb(
    b,
    [
      [-0.125, 0.86, 0.02],
      [-0.135, 0.48, 0.04],
      [-0.13, 0.13, 0.07],
    ],
    [0.084, 0.07, 0.056],
    {n: 7, c: [COAT_DARK, COAT]},
  )
  shoe(b, -0.13, 0, 0.07, {s: 0.96, c: BOOT, sole: SOLE, cuff: BRAID, turn: 0.14})

  // Tailored flared frock coat torso (distinct bell-waisted silhouette!)
  loft(
    b,
    [
      [0.72, 0.285, 0.21, 0.01],
      [0.86, 0.24, 0.18, 0.005],
      [1.04, 0.205, 0.16, 0.0],
      [1.24, 0.24, 0.175, 0.0],
      [1.38, 0.22, 0.16, 0.0],
      [1.44, 0.125, 0.11, 0.0],
    ],
    {n: 10, c: [BRAID_DARK, COAT_DARK, COAT, COAT, COAT_LIGHT]},
  )
  // Gold belt + front buckle
  b.lathe(
    [
      [0.195, 0],
      [0.222, 0],
      [0.222, 0.046],
      [0.195, 0.046],
    ],
    0,
    1.0,
    0,
    {n: 8, c: BRAID, s: [1.0, 1, 0.8]},
  )
  b.box(0.068, 0.058, 0.028, 0, 1.023, -0.172, {c: BRAID_LIGHT})

  // Coat with GOLD BRAID: diagonal ceremonial sash (front + back!) + 3 horizontal chest frogs + collar braid
  b.box(0.048, 0.44, 0.022, 0.0, 1.2, -0.18, {c: BRAID, rz: -0.62})
  b.box(0.048, 0.44, 0.022, 0.0, 1.2, 0.176, {c: BRAID, rz: 0.62})
  for (let i = 0; i < 3; i++) {
    b.box(0.18, 0.018, 0.02, 0, 1.13 + i * 0.085, -0.168, {c: BRAID_LIGHT})
  }
  // High braided collar & shoulder epaulettes
  b.lathe(
    [
      [0.1, 0],
      [0.135, 0],
      [0.14, 0.052],
      [0.105, 0.052],
    ],
    0,
    1.41,
    0,
    {n: 8, c: BRAID},
  )
  for (const s of [-1, 1]) {
    b.box(0.11, 0.028, 0.075, s * 0.195, 1.39, 0.0, {c: BRAID, rz: -s * 0.14})
  }
  // Designed back: flared coat-tail vent + twin brass tail buttons
  b.box(0.036, 0.25, 0.022, 0, 0.86, 0.195, {c: COAT_DARK, rx: -0.16})
  for (const s of [-1, 1]) {
    b.ball(0.017, s * 0.075, 0.99, 0.185, {c: BRAID_LIGHT, detail: 0})
  }

  // Slender neck
  limb(
    b,
    [
      [0, 1.43, 0.0],
      [0, 1.53, -0.01],
    ],
    [0.078, 0.072],
    {n: 6, c: SKIN_DARK},
  )

  // Alien head: crisp diamond-pear faceted skull (clean solid skin, zero speckle!)
  loft(
    b,
    [
      [1.51, 0.13, 0.125, -0.01],
      [1.61, 0.215, 0.2, -0.015],
      [1.74, 0.235, 0.215, -0.01],
      [1.86, 0.2, 0.19, 0.0],
      [1.92, 0.12, 0.12, 0.01],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT]},
  )

  // A few CLEAN deliberate spots on the skin (5 clean flat spots, never noisy!)
  const spots = [
    [-0.14, 1.81, -0.135, 0.036],
    [0.16, 1.63, -0.155, 0.032],
    [-0.18, 1.7, 0.08, 0.038],
    [0.15, 1.79, 0.12, 0.04],
    [-0.04, 1.72, 0.205, 0.042],
  ]
  for (const [sx, sy, sz, sr] of spots) {
    b.ball(sr, sx, sy, sz, {c: SPOT, detail: 0, s: [1.0, 0.85, 0.45]})
  }

  // TWO CURVED HORNS sweeping gracefully up & outward-back up to y ~ 2.18 m!
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.16, 1.82, 0.01],
        [s * 0.24, 1.97, 0.04],
        [s * 0.33, 2.1, 0.11],
        [s * 0.4, 2.18, 0.17],
      ],
      [0.056, 0.042, 0.025, 0.008],
      {n: 6, c: [SKIN_DARK, HORN_BASE, HORN_TIP]},
    )
  }

  // ASYMMETRIC FACE: ONE LARGE EYE (+x) AND ONE SMALL EYE (-x)!
  eye(b, 0.088, 1.725, -0.198, 0.075, {
    iris: '#ffe57a',
    rim: INK,
    turn: -0.26,
    look: [0.05, 0.05],
  })
  eye(b, -0.1, 1.715, -0.198, 0.04, {
    iris: '#ffe57a',
    rim: INK,
    turn: 0.3,
    look: [0.08, 0.05],
  })
  // Cheerful early-morning smile
  b.bar(
    [
      [-0.058, 1.61, -0.208],
      [0, 1.592, -0.218],
      [0.058, 1.61, -0.208],
    ],
    0.011,
    {n: 4, c: INK},
  )

  // Left arm (-x): relaxed down at side carrying a retro TIN LUNCH BOX!
  limb(
    b,
    [
      [-0.23, 1.33, 0.0],
      [-0.31, 1.13, 0.01],
      [-0.32, 0.94, -0.02],
    ],
    [0.056, 0.048, 0.042],
    {n: 6, c: [COAT, COAT_LIGHT, BRAID]},
  )
  hand(b, -0.32, 0.93, -0.02, -1, {
    s: 0.78,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.85,
    rx: 0.1,
    rz: -0.1,
  })

  // Retro tin LUNCH BOX hanging cleanly from the left hand (-x)!
  b.at(-0.34, 0.72, -0.03, 0.12, () => {
    // Handle arch connecting directly up into the gripping hand
    b.bar(
      [
        [0, 0.1, -0.07],
        [0, 0.18, -0.05],
        [0, 0.18, 0.05],
        [0, 0.1, 0.07],
      ],
      0.011,
      {n: 4, c: INK},
    )
    // Tin lunch box body + domed cream lid trim + brass clasp
    b.box(0.13, 0.18, 0.24, 0, 0, 0, {c: [LUNCH_DARK, LUNCH]})
    b.box(0.138, 0.032, 0.248, 0, 0.085, 0, {c: LUNCH_RIM})
    b.box(0.022, 0.04, 0.032, -0.068, 0.072, 0, {c: BRAID_LIGHT})
  })

  // Right arm (+x): raised eagerly forward holding up their MORNING STAMP CARD!
  limb(
    b,
    [
      [0.23, 1.33, 0.0],
      [0.32, 1.16, -0.08],
      [0.29, 1.24, -0.25],
    ],
    [0.056, 0.048, 0.042],
    {n: 6, c: [COAT, COAT_LIGHT, BRAID]},
  )
  hand(b, 0.29, 1.245, -0.26, 1, {
    s: 0.78,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.65,
    rx: -1.75,
    rz: -0.2,
  })

  // Morning TIME-CLOCK STAMP CARD held cleanly in right hand (+x)!
  b.at(0.28, 1.32, -0.32, -0.35, () => {
    // Cream card stock
    b.box(0.13, 0.18, 0.012, 0, 0, 0, {c: CARD})
    // Top header stripe
    b.box(0.115, 0.028, 0.015, 0, 0.065, 0, {c: STAMP_B})
    // Crisp morning stamp marks (front & back so it reads cleanly)
    b.box(0.036, 0.036, 0.015, -0.026, 0.015, 0, {c: STAMP_A})
    b.box(0.036, 0.036, 0.015, 0.026, 0.015, 0, {c: STAMP_A})
    b.box(0.036, 0.036, 0.015, -0.026, -0.035, 0, {c: STAMP_B})
  })
}
