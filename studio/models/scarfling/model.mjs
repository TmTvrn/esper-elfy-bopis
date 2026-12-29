import {loft, limb, eye, cuff} from 'parts'

const BODY_LIGHT = '#95f5e6'
const BODY_MID = '#6bdcc9'
const BODY_DARK = '#42a89c'
const BODY_DEEP = '#246b65'
const CABLE_HI = '#b5faf0'

const HOOK_MAIN = '#e0f6f8'
const HOOK_SHADE = '#9ac2cc'

const SCARF_MAIN = '#e05344'
const SCARF_LIGHT = '#f27868'
const SCARF_DARK = '#ad332c'
const YARN_PINK = '#e85b9b'
const YARN_PINK_DARK = '#b63973'

const BASKET_DARK = '#251e4a'
const BASKET_MID = '#3a3070'
const BASKET_RIM = '#574a9e'

const EYE_GOLD = '#fad03c'
const EYE_IRIS = '#b8680a'

export default b => {
  // 1. Woven basket base sitting solidly on y = 0
  loft(b, [
    [0.00, 0.88, 0.84],
    [0.08, 0.96, 0.92],
    [0.24, 1.04, 1.00],
    [0.37, 1.07, 1.03],
    [0.44, 1.03, 0.99],
    [0.45, 0.90, 0.86],
    [0.34, 0.85, 0.81],
  ], {n: 12, c: [BASKET_DARK, BASKET_MID]})

  // Basket top rim with clear value separation
  loft(b, [
    [0.37, 1.05, 1.01],
    [0.41, 1.09, 1.05],
    [0.46, 1.04, 1.00],
    [0.46, 0.94, 0.90],
  ], {n: 12, c: BASKET_RIM})

  // Woven vertical ribs around the basket
  b.around(12, i => {
    const a = (i / 12) * Math.PI * 2
    b.box(0.065, 0.34, 0.055, Math.sin(a) * 1.03, 0.21, Math.cos(a) * 0.99, {
      ry: a,
      c: i % 2 ? BASKET_RIM : BASKET_DARK,
    })
  })

  // 2. Yarn & folded scarf mound inside the basket
  loft(b, [
    [0.34, 0.88, 0.84],
    [0.47, 0.93, 0.89],
    [0.56, 0.78, 0.74],
    [0.62, 0.56, 0.54],
  ], {n: 10, c: [YARN_PINK_DARK, YARN_PINK]})

  // Soft folded scarf coils piling around the basket interior
  limb(b, [
    [0.52, 0.54, -0.52],
    [0.18, 0.60, -0.76],
    [-0.22, 0.57, -0.74],
    [-0.56, 0.52, -0.48],
  ], [0.11, 0.13, 0.12, 0.10], {n: 6, c: [SCARF_MAIN, SCARF_LIGHT]})
  limb(b, [
    [-0.58, 0.52, -0.34],
    [-0.74, 0.55, 0.10],
    [-0.52, 0.52, 0.58],
    [-0.10, 0.56, 0.74],
  ], [0.10, 0.12, 0.12, 0.10], {n: 6, c: [YARN_PINK_DARK, YARN_PINK]})
  limb(b, [
    [0.60, 0.53, -0.26],
    [0.75, 0.56, 0.18],
    [0.50, 0.53, 0.62],
    [0.08, 0.55, 0.74],
  ], [0.10, 0.12, 0.11, 0.10], {n: 6, c: [YARN_PINK_DARK, YARN_PINK]})

  // Draped scarf tail hugging the basket rim as it spills over to the floor
  limb(b, [
    [-0.24, 0.74, -0.52],
    [-0.40, 0.62, -0.74],
    [-0.48, 0.45, -0.92],
    [-0.42, 0.24, -0.98],
    [-0.28, 0.08, -0.96],
  ], [0.15, 0.17, 0.18, 0.16, 0.13], {n: 6, flat: 0.42, c: [SCARF_DARK, SCARF_MAIN]})
  // Scarf fringe tassels resting on the floor
  for (let i = -2; i <= 2; i++) {
    b.box(0.028, 0.09, 0.025, -0.28 + i * 0.045, 0.045, -0.99, {
      rx: 0.25,
      c: SCARF_LIGHT,
    })
  }

  // Draped scarf fold hugging the back-right rim (back design)
  limb(b, [
    [0.24, 0.74, 0.50],
    [0.42, 0.58, 0.74],
    [0.48, 0.38, 0.90],
    [0.40, 0.14, 0.92],
  ], [0.14, 0.16, 0.15, 0.12], {n: 6, flat: 0.42, c: [SCARF_DARK, SCARF_MAIN]})

  // 3. Wrapped knitted scarf collar around the lower body (broad ribbed folds, lower so face breathes)
  loft(b, [
    [0.54, 0.64, 0.61],
    [0.60, 0.68, 0.65],
    [0.66, 0.61, 0.58],
    [0.72, 0.66, 0.63],
    [0.78, 0.59, 0.56],
    [0.83, 0.63, 0.60],
    [0.88, 0.54, 0.52],
  ], {n: 12, c: [SCARF_DARK, SCARF_LIGHT]})

  // Ribbed stitch bars on scarf collar
  b.around(12, i => {
    const a = (i / 12) * Math.PI * 2
    b.box(0.04, 0.28, 0.045, Math.sin(a) * 0.64, 0.71, Math.cos(a) * 0.61, {
      ry: a,
      c: i % 2 ? SCARF_DARK : SCARF_MAIN,
    })
  })

  // 4. Main soft knitted body with broad raised horizontal knit bands
  loft(b, [
    [0.82, 0.52, 0.50],
    [0.91, 0.60, 0.56], // broad knit band 1
    [0.98, 0.55, 0.52], // groove
    [1.07, 0.62, 0.58], // broad knit band 2
    [1.16, 0.56, 0.53], // groove
    [1.26, 0.61, 0.56], // broad knit band 3 (eye band)
    [1.35, 0.54, 0.50], // groove
    [1.44, 0.52, 0.46], // shoulder saddle
    [1.52, 0.36, 0.34],
    [1.57, 0.18, 0.20],
  ], {n: 12, c: [BODY_MID, BODY_LIGHT]})

  // Subtle dark-teal purl stitch accent bands in the torso grooves
  loft(b, [
    [0.95, 0.58, 0.55],
    [0.98, 0.59, 0.56],
    [1.01, 0.58, 0.55],
  ], {n: 12, c: BODY_DARK})
  loft(b, [
    [1.13, 0.59, 0.56],
    [1.16, 0.60, 0.57],
    [1.19, 0.59, 0.56],
  ], {n: 12, c: BODY_DARK})

  // 5. Two thick knitted arms rising out of the shoulders with built-in raised knit rows
  for (const s of [-1, 1]) {
    // Sculpted knitted arm: alternating broad raised bands and recessed grooves
    limb(b, [
      [s * 0.34, 1.28, 0.02],
      [s * 0.48, 1.38, 0.01], // band 1
      [s * 0.58, 1.46, 0.00], // groove
      [s * 0.68, 1.56, -0.01], // band 2
      [s * 0.74, 1.66, -0.02], // groove
      [s * 0.79, 1.78, -0.02], // band 3
      [s * 0.78, 1.88, -0.03], // groove
      [s * 0.74, 1.98, -0.04], // band 4
      [s * 0.66, 2.08, -0.05], // wrist taper
      [s * 0.58, 2.14, -0.06],
    ], [0.27, 0.28, 0.24, 0.27, 0.23, 0.25, 0.21, 0.22, 0.16, 0.11], {
      n: 9,
      c: [BODY_MID, BODY_LIGHT],
    })

    // Back-of-arm interwoven cable knit braid snugly hugging the +z side of each arm
    const cableA = [
      [s * 0.36, 1.28, 0.23],
      [s * 0.56, 1.44, 0.22],
      [s * 0.68, 1.62, 0.19],
      [s * 0.80, 1.78, 0.16],
      [s * 0.70, 1.96, 0.14],
      [s * 0.60, 2.08, 0.08],
    ]
    const cableB = [
      [s * 0.46, 1.26, 0.22],
      [s * 0.50, 1.46, 0.22],
      [s * 0.76, 1.60, 0.18],
      [s * 0.68, 1.80, 0.17],
      [s * 0.76, 1.94, 0.13],
      [s * 0.56, 2.08, 0.08],
    ]
    limb(b, cableA, [0.038, 0.042, 0.040, 0.038, 0.034, 0.026], {n: 5, c: CABLE_HI})
    limb(b, cableB, [0.038, 0.042, 0.040, 0.038, 0.034, 0.026], {n: 5, c: BODY_DEEP})

    // Giant crochet hook emerging from the arm wrist as the hand
    limb(b, [
      [s * 0.58, 2.13, -0.06],
      [s * 0.46, 2.27, -0.07],
      [s * 0.29, 2.39, -0.07],
      [s * 0.14, 2.35, -0.07],
      [s * 0.12, 2.20, -0.07],
      [s * 0.22, 2.13, -0.07],
    ], [0.062, 0.050, 0.044, 0.042, 0.036, 0.018], {n: 7, c: [HOOK_SHADE, HOOK_MAIN]})

    // Hook metal ferrule cuff where hook meets knit arm
    b.cyl(0.115, 0.065, s * 0.58, 2.13, -0.06, {
      r2: 0.085,
      n: 8,
      rz: s * 0.62,
      c: HOOK_SHADE,
    })
  }

  // Active yarn loop stretched between the two crochet hooks
  limb(b, [
    [-0.14, 2.22, -0.07],
    [0.00, 2.14, -0.11],
    [0.14, 2.22, -0.07],
  ], [0.030, 0.032, 0.030], {n: 6, c: YARN_PINK})
  // Yarn stitch wrapped around the right hook
  b.ring(0.062, 0.026, 0.22, 2.34, -0.07, {n: 7, m: 5, ry: 0.35, c: SCARF_MAIN})
  // Working yarn hugging the outer left arm down to the scarf collar (clear of face, no float)
  limb(b, [
    [-0.22, 2.16, -0.07],
    [-0.50, 2.08, -0.14],
    [-0.76, 1.76, -0.22],
    [-0.66, 1.38, -0.26],
    [-0.56, 0.80, -0.34],
  ], [0.024, 0.024, 0.024, 0.024, 0.026], {n: 5, c: SCARF_LIGHT})

  // 6. Back torso braided cable spine (rich back design)
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.09, 0.88, 0.55],
      [s * 0.16, 1.06, 0.59],
      [s * 0.07, 1.24, 0.57],
      [s * 0.14, 1.40, 0.48],
    ], [0.044, 0.048, 0.044, 0.038], {n: 5, c: s < 0 ? CABLE_HI : BODY_DEEP})
  }

  // 7. Face: three big gold eyes under heavy knitted lids + warm stitched smile
  const eyeSpecs = [
    {x: -0.26, y: 1.22, z: -0.56, r: 0.102, turn: -0.28, lid: 0.34},
    {x:  0.00, y: 1.24, z: -0.60, r: 0.118, turn:  0.00, lid: 0.36},
    {x:  0.26, y: 1.22, z: -0.56, r: 0.102, turn:  0.28, lid: 0.34},
  ]
  for (const e of eyeSpecs) {
    // Heavy knitted hooded eyelid arching over the top of each gold eye
    b.at(e.x, e.y + e.r * 0.52, e.z - 0.01, e.turn, () => {
      b.ball(e.r * 1.08, 0, 0, 0, {
        s: [1.15, 0.52, 0.85],
        detail: 1,
        c: BODY_DARK,
      })
    })
    eye(b, e.x, e.y, e.z, e.r, {
      white: EYE_GOLD,
      iris: EYE_IRIS,
      turn: e.turn,
      lid: e.lid,
    })
  }

  // Gentle stitched mouth below the central eye
  limb(b, [
    [-0.13, 1.03, -0.58],
    [-0.04, 0.99, -0.61],
    [ 0.04, 0.99, -0.61],
    [ 0.13, 1.03, -0.58],
  ], [0.022, 0.026, 0.026, 0.022], {n: 5, c: BODY_DEEP})

  // Spare knitting needle tucked into the basket rim on the left
  limb(b, [
    [-0.58, 0.72, -0.18],
    [-0.90, 0.96, -0.14],
  ], [0.026, 0.020], {n: 6, c: HOOK_SHADE})
  b.ball(0.055, -0.93, 0.98, -0.13, {c: YARN_PINK, detail: 1})
}
