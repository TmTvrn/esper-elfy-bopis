import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#f59c42'
const SKIN_LIGHT = '#ffc670'
const SKIN_DARK = '#cf7221'
const CAP = '#e66c22'
const CAP_TOP = '#f79139'
const CAP_DARK = '#b84812'
const GILLS = '#f0d8ad'
const SPOT = '#fff4db'
const SPROUT = '#62c949'
const SPROUT_LIGHT = '#95e864'

const NAVY = '#2e2c70'
const NAVY_LIGHT = sunlit(NAVY, 0.22)
const NAVY_DARK = shaded(NAVY, 0.28)
const GOLD = '#f5be35'
const GOLD_LIGHT = '#ffe484'
const GOLD_DARK = shaded(GOLD, 0.24)
const BOOT = '#1e1c4a'
const SOLE = '#14102b'

const FOLDER = '#52b846'
const FOLDER_DARK = shaded(FOLDER, 0.24)
const PAPER = '#fcf5e3'
const PENCIL = '#f5c236'
const ERASER = '#f07c98'
const WOOD = '#e3b078'
const INK = '#1b1030'

export default b => {
  // Standing legs — eager, slightly stiff first-day posture, boots firmly on y = 0
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.105, 0.84, 0.0],
        [s * 0.115, 0.48, -0.015],
        [s * 0.11, 0.13, 0.0],
      ],
      [0.078, 0.068, 0.056],
      {n: 7, c: [NAVY_DARK, NAVY]},
    )
    shoe(b, s * 0.11, 0, 0.0, {s: 0.94, c: BOOT, sole: SOLE, cuff: GOLD, turn: s * 0.08})
  }

  // New stiff starched crew uniform torso (slightly boxy & upright!)
  loft(
    b,
    [
      [0.8, 0.215, 0.155, 0.0],
      [0.94, 0.2, 0.145, 0.0],
      [1.06, 0.19, 0.14, 0.0],
      [1.26, 0.225, 0.155, 0.0],
      [1.36, 0.22, 0.15, 0.0],
      [1.41, 0.13, 0.11, 0.0],
    ],
    {n: 8, square: 0.35, c: [GOLD_DARK, GOLD, NAVY_DARK, NAVY, NAVY_LIGHT]},
  )
  // Stiff starched standing collar
  b.lathe(
    [
      [0.095, 0],
      [0.125, 0],
      [0.132, 0.055],
      [0.098, 0.055],
    ],
    0,
    1.375,
    0,
    {n: 8, c: NAVY_LIGHT},
  )
  // Crisp gold belt + front buckle + back uniform box-pleat & tag
  b.lathe(
    [
      [0.185, 0],
      [0.214, 0],
      [0.214, 0.045],
      [0.185, 0.045],
    ],
    0,
    0.985,
    0,
    {n: 8, c: GOLD, s: [1.0, 1, 0.78]},
  )
  b.box(0.065, 0.056, 0.026, 0, 1.008, -0.155, {c: GOLD_LIGHT})
  // Back box-pleat + shiny new name-tag / collar tab
  b.box(0.055, 0.3, 0.024, 0, 1.18, 0.155, {c: NAVY_DARK})
  b.box(0.08, 0.028, 0.028, 0, 1.33, 0.158, {c: GOLD})

  // Crisp gold V-chevron & stiff squared epaulettes
  for (const s of [-1, 1]) {
    b.box(0.028, 0.145, 0.02, s * 0.048, 1.26, -0.158, {c: GOLD, rz: -s * 0.4})
    b.box(0.11, 0.028, 0.075, s * 0.185, 1.37, 0.0, {c: GOLD, rz: -s * 0.05})
  }

  // Slender neck
  limb(
    b,
    [
      [0, 1.4, 0],
      [0, 1.49, 0],
    ],
    [0.072, 0.068],
    {n: 6, c: SKIN_DARK},
  )

  // Small, earnest mushroom-stem alien head tucked under the oversized cap
  loft(
    b,
    [
      [1.46, 0.125, 0.12, 0.0],
      [1.54, 0.178, 0.168, -0.008],
      [1.64, 0.182, 0.172, -0.008],
      [1.72, 0.155, 0.15, 0.0],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN_LIGHT]},
  )

  // Oversized mushroom cap — vibrant tangerine dome with separate cream gills underneath!
  b.at(0, 1.66, 0.015, 0, () => {
    // Cream gills disc underneath
    b.lathe(
      [
        [0.14, 0.018],
        [0.375, 0.0],
        [0.375, 0.018],
        [0.14, 0.03],
      ],
      0,
      0,
      0,
      {n: 12, c: GILLS, rx: -0.1, s: [1.03, 1, 0.88]},
    )
    // Vibrant tangerine-orange domed mushroom cap
    b.lathe(
      [
        [0.375, 0.014],
        [0.39, 0.042],
        [0.355, 0.115],
        [0.245, 0.205],
        [0.115, 0.245],
        [0, 0.255],
      ],
      0,
      0,
      0,
      {n: 12, c: [CAP, CAP_TOP], rx: -0.1, s: [1.03, 1, 0.88]},
    )
    // 6 clean cream mushroom spots embedded on the tangerine dome
    const spots = [
      [-0.22, 0.135, -0.13, 0.052],
      [0.02, 0.205, -0.175, 0.048],
      [0.23, 0.13, -0.125, 0.054],
      [-0.2, 0.145, 0.15, 0.05],
      [0.18, 0.155, 0.16, 0.052],
      [0.0, 0.225, 0.1, 0.046],
    ]
    for (const [sx, sy, sz, sr] of spots) {
      b.ball(sr, sx, sy, sz, {c: SPOT, detail: 0, s: [1.15, 0.45, 1.15]})
    }
    // Two green sprout leaves rooted at the very top of the cap
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [0, 0.245, 0.01],
          [s * 0.042, 0.295, 0.02],
          [s * 0.095, 0.315, 0.045],
        ],
        [0.016, 0.03, 0.009],
        {n: 4, c: [SPROUT, SPROUT_LIGHT], flat: 0.35},
      )
    }

    // PENCIL tucked snugly behind the mushroom cap, peeking clearly out past the rim!
    b.at(0.24, 0.055, 0.155, 0.15, () => {
      b.cyl(0.016, 0.32, 0, 0, 0, {n: 6, c: PENCIL, rz: 1.05, rx: 0.15})
      // Sharpened wood cone + graphite tip (+x/up end peeking out clearly)
      b.cyl(0.016, 0.055, 0.16, -0.092, 0.022, {r2: 0.003, n: 6, c: [WOOD, INK], rz: 1.05, rx: 0.15})
      // Brass ferrule + pink eraser (-x/up end peeking out behind cap)
      b.cyl(0.017, 0.028, -0.145, 0.084, -0.02, {n: 6, c: GOLD, rz: 1.05, rx: 0.15})
      b.cyl(0.016, 0.032, -0.172, 0.1, -0.024, {n: 6, c: ERASER, rz: 1.05, rx: 0.15})
    })
  })

  // Earnest, eager first-day face
  for (const s of [-1, 1]) {
    eye(b, s * 0.082, 1.595, -0.165, 0.046, {
      iris: '#ffe285',
      rim: INK,
      turn: -s * 0.28,
      look: [0.05, 0.12],
    })
  }
  b.bar(
    [
      [-0.034, 1.52, -0.175],
      [0, 1.51, -0.182],
      [0.034, 1.52, -0.175],
    ],
    0.009,
    {n: 4, c: INK},
  )

  // Left arm (-x): holding the orientation folder tightly against the ribs/chest
  limb(
    b,
    [
      [-0.22, 1.32, 0.0],
      [-0.28, 1.13, -0.05],
      [-0.22, 1.07, -0.19],
      [-0.14, 1.12, -0.24],
    ],
    [0.052, 0.046, 0.044, 0.036],
    {n: 6, c: [NAVY, NAVY_LIGHT, SKIN]},
  )
  hand(b, -0.13, 1.12, -0.25, -1, {
    s: 0.74,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.65,
    rx: -1.4,
    rz: 0.35,
  })

  // Bright green orientation folder held tight under left arm, angled slightly forward
  b.at(-0.21, 1.14, -0.15, 0.78, () => {
    b.box(0.048, 0.3, 0.25, 0, 0, 0, {c: [FOLDER_DARK, FOLDER]})
    b.box(0.026, 0.28, 0.225, 0, 0.025, 0.005, {c: PAPER})
    b.box(0.018, 0.044, 0.052, 0, 0.17, -0.062, {c: '#ff8db8'})
    b.box(0.018, 0.044, 0.052, 0, 0.17, 0.0, {c: GOLD_LIGHT})
    b.box(0.018, 0.044, 0.052, 0, 0.17, 0.062, {c: '#6dc8ff'})
    b.box(0.008, 0.08, 0.08, -0.026, 0.01, -0.01, {c: GOLD_LIGHT, rx: 0.78})
  })

  // Right arm (+x): politely half-raised with an open eager mitten hand!
  limb(
    b,
    [
      [0.22, 1.32, 0.0],
      [0.32, 1.24, -0.04],
      [0.38, 1.38, -0.1],
    ],
    [0.052, 0.046, 0.038],
    {n: 6, c: [NAVY, NAVY_LIGHT, SKIN]},
  )
  hand(b, 0.385, 1.39, -0.105, 1, {
    s: 0.78,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.18,
    rx: -2.8,
    rz: -0.25,
  })
}
