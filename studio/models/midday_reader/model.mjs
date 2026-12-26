import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#f59530'
const SKIN_LIGHT = '#ffc857'
const SKIN_DARK = '#cf6b19'
const RUFFLE = '#eb722d'
const RUFFLE_TOP = '#ffb84d'
const SWEATER = '#186f73'
const SWEATER_LIGHT = sunlit(SWEATER, 0.2)
const SWEATER_DARK = shaded(SWEATER, 0.26)
const PANTS = '#135059'
const PANTS_DARK = shaded(PANTS, 0.25)
const SHOE_C = '#c95c2b'
const SOLE = '#1b1030'
const COVER = '#7a2545'
const COVER_DARK = shaded(COVER, 0.25)
const PAGE = '#fbf3de'
const PAGE_SHADE = '#e3d2b0'
const RIBBON = '#f2b830'
const INK = '#1b1030'

export default b => {
  // Slim, slightly forward-leaning seated torso (seat height y ~ 0.44)
  loft(
    b,
    [
      [0.42, 0.17, 0.16, 0.08],
      [0.52, 0.195, 0.18, 0.06],
      [0.68, 0.188, 0.172, 0.03],
      [0.84, 0.17, 0.155, 0.01],
      [0.95, 0.135, 0.125, -0.01],
    ],
    {n: 8, c: [SWEATER_DARK, SWEATER, SWEATER, SWEATER_LIGHT]},
  )
  // Sweater bottom hem band (hugging waist cleanly)
  b.lathe(
    [
      [0.165, 0],
      [0.19, 0],
      [0.19, 0.045],
      [0.165, 0.045],
    ],
    0,
    0.45,
    0.072,
    {n: 8, c: SWEATER_DARK, s: [0.98, 1, 0.92]},
  )
  // Designed back: cardigan placket + three warm buttons flush along the spine
  b.box(0.038, 0.34, 0.024, 0, 0.7, 0.182, {c: SWEATER_DARK, rx: 0.22})
  for (let i = 0; i < 3; i++) {
    b.ball(0.015, 0, 0.6 + i * 0.095, 0.214 - i * 0.022, {c: RUFFLE_TOP, detail: 0})
  }

  // Thick pleated neck ruffle with real double-walled thickness
  b.lathe(
    [
      [0.105, 0.075],
      [0.245, 0.01],
      [0.255, 0.048],
      [0.22, 0.088],
      [0.14, 0.11],
      [0.105, 0.105],
    ],
    0,
    0.89,
    -0.005,
    {n: 8, c: [RUFFLE, RUFFLE_TOP], s: [1.02, 1, 0.95]},
  )
  for (let i = 0; i < 6; i++) {
    const a = (i * PI * 2) / 6 + 0.25
    b.ball(0.052, sin(a) * 0.205, 0.935, -cos(a) * 0.19 - 0.005, {
      c: i % 2 === 0 ? RUFFLE : RUFFLE_TOP,
      detail: 0,
      s: [1.2, 0.55, 1.2],
    })
  }

  // Seated legs — ONE LEG CROSSED OVER THE OTHER
  // Supporting leg (-x): hip -> knee -> ankle -> shoe planted on y = 0
  limb(
    b,
    [
      [-0.1, 0.48, 0.04],
      [-0.11, 0.47, -0.2],
      [-0.11, 0.4, -0.26],
      [-0.1, 0.11, -0.25],
    ],
    [0.072, 0.062, 0.055, 0.044],
    {n: 6, c: [PANTS_DARK, PANTS, PANTS_DARK]},
  )
  shoe(b, -0.1, 0, -0.25, {s: 0.88, c: SHOE_C, sole: SOLE, cuff: RUFFLE_TOP, turn: 0.12})

  // Crossed leg (+x crossing over -x knee, dangling comfortably)
  limb(
    b,
    [
      [0.1, 0.49, 0.04],
      [0.04, 0.56, -0.12],
      [-0.08, 0.57, -0.24],
      [-0.16, 0.46, -0.33],
      [-0.22, 0.22, -0.35],
    ],
    [0.072, 0.064, 0.058, 0.05, 0.042],
    {n: 6, c: [PANTS_DARK, PANTS, PANTS, PANTS_DARK]},
  )
  b.at(-0.22, 0.145, -0.35, 0.35, () => {
    shoe(b, 0, 0, 0, {s: 0.86, c: SHOE_C, sole: SOLE, cuff: RUFFLE_TOP, turn: 0.15})
  })

  // Short neck
  limb(
    b,
    [
      [0, 0.97, -0.01],
      [0, 1.05, -0.025],
    ],
    [0.078, 0.072],
    {n: 6, c: SKIN_DARK},
  )

  // Orange petal-head: wide, warm blossom-bulb
  loft(
    b,
    [
      [1.02, 0.135, 0.125, -0.02],
      [1.1, 0.225, 0.195, -0.032],
      [1.2, 0.255, 0.215, -0.035],
      [1.3, 0.225, 0.192, -0.025],
      [1.36, 0.15, 0.14, -0.015],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT]},
  )

  // Plump sculpted blossom petals fanning smoothly across the crown (matching warm organic silhouette)
  const petalSpecs = [
    [-0.12, 1.37, 0.02, -0.18, 0.42, 0.09, 0.125, 0.065],
    [-0.03, 1.4, 0.01, -0.05, 0.22, 0.095, 0.145, 0.072],
    [0.065, 1.41, 0.02, 0.1, 0.18, 0.1, 0.15, 0.074],
    [0.15, 1.36, 0.04, 0.26, 0.32, 0.088, 0.12, 0.064],
  ]
  for (const [px, py, pz, rz, rx, sx, sy, sz] of petalSpecs) {
    b.ball(1, px, py, pz, {
      c: [SKIN_DARK, SKIN_LIGHT],
      detail: 1,
      s: [sx, sy, sz],
      rx,
      rz,
    })
  }

  // Face: warm eyes nestled into the rounded cheeks, glancing down at the book
  for (const s of [-1, 1]) {
    eye(b, s * 0.115, 1.19, -0.205, 0.048, {
      iris: '#ffe078',
      rim: INK,
      turn: -s * 0.38,
      look: [0, -0.35],
      lid: SKIN_DARK,
      shut: 0.25,
    })
  }
  b.bar(
    [
      [-0.052, 1.115, -0.222],
      [-0.018, 1.098, -0.232],
      [0.018, 1.098, -0.232],
      [0.052, 1.115, -0.222],
    ],
    0.01,
    {n: 4, c: INK},
  )

  // Arms reaching forward to hold the open book
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.17, 0.86, 0.01],
        [s * 0.25, 0.74, -0.09],
        [s * 0.23, 0.74, -0.22],
        [s * 0.19, 0.79, -0.33],
      ],
      [0.054, 0.048, 0.044, 0.036],
      {n: 6, c: [SWEATER, SWEATER_LIGHT, SWEATER_DARK]},
    )
    hand(b, s * 0.185, 0.8, -0.34, s, {
      s: 0.78,
      c: SKIN,
      tip: SKIN_LIGHT,
      curl: 0.55,
      rx: -1.55,
      rz: -s * 0.2,
    })
  }

  // Open book held between hands: hardcover + spine + two angled pages + gold bookmark ribbon
  b.at(0, 0.82, -0.36, 0, () => {
    b.box(0.034, 0.23, 0.028, 0, 0, 0.018, {c: COVER_DARK, rx: -0.45})
    limb(
      b,
      [
        [0, -0.09, -0.02],
        [0.01, -0.17, -0.04],
        [0.025, -0.23, -0.03],
      ],
      [0.012, 0.012, 0.008],
      {n: 4, c: RIBBON, flat: 0.35},
    )
    for (const s of [-1, 1]) {
      b.box(0.185, 0.23, 0.014, s * 0.096, 0, -0.012, {
        c: COVER,
        rx: -0.45,
        ry: s * 0.36,
      })
      b.box(0.168, 0.212, 0.022, s * 0.09, 0.008, -0.024, {
        c: [PAGE_SHADE, PAGE],
        rx: -0.45,
        ry: s * 0.36,
      })
      b.box(0.155, 0.205, 0.006, s * 0.084, 0.018, -0.032, {
        c: PAGE,
        rx: -0.45,
        ry: s * 0.44,
      })
    }
  })
}
