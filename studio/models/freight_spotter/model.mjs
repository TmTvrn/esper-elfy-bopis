import {loft, limb, shoe} from 'parts'

const SKIN = '#9659a6'
const SKIN_SH = '#753f85'
const FIN_A = '#3ca8b5'
const FIN_B = '#64cfd9'
const VEST = '#eb7d2e'
const YELLOW = '#f5cf38'
const CAPE = '#245c96'
const CAPE_DARK = '#194370'
const BOOT = '#292e3b'
const SOLE = '#f2be38'
const BINO = '#2c3242'
const BINO_TRIM = '#e3b23c'
const LENS = '#72f2ff'
const BOOK = '#f2c244'
const PAPER = '#fcfaf2'
const CORD = '#e8dfd1'
const MOUTH = '#211c2e'

export default b => {
  // === STURDY YARD BOOTS (floor at y = 0.00) ===
  shoe(b, -0.16, 0, -0.02, {w: 0.16, h: 0.12, l: 0.28, c: BOOT, sole: SOLE, ry: 0.14})
  shoe(b, 0.16, 0, 0.02, {w: 0.16, h: 0.12, l: 0.28, c: BOOT, sole: SOLE, ry: -0.14})
  // Short sturdy barrel legs
  b.cyl(0.092, 0.18, -0.16, 0.20, -0.01, {n: 8, c: SKIN_SH})
  b.cyl(0.092, 0.18, 0.16, 0.20, 0.02, {n: 8, c: SKIN_SH})

  // === CHUNKY PLUM-VIOLET BARREL BODY (y = 0.26 to 1.48) ===
  loft(b, [
    [0.24, 0.22, 0.20],
    [0.44, 0.31, 0.27],
    [0.74, 0.33, 0.29],
    [1.04, 0.29, 0.26],
    [1.30, 0.25, 0.23],
    [1.44, 0.18, 0.17],
    [1.50, 0.06, 0.06],
  ], {n: 12, c: [SKIN_SH, SKIN]})

  // === TWO SWEPT-BACK ALIEN FINS (NO LEAF CROWN!) ===
  for (const s of [-1, 1]) {
    // Sleek swept-back hydrodynamic head fins flaring back-and-out
    b.box(0.055, 0.15, 0.34, s * 0.22, 1.44, 0.14, {c: FIN_A, rx: 0.38, ry: s * 0.32, rz: -s * 0.24})
    b.box(0.036, 0.08, 0.26, s * 0.25, 1.49, 0.20, {c: FIN_B, rx: 0.44, ry: s * 0.34, rz: -s * 0.26})
  }

  // === HIGH-VIS SAFETY VEST WITH TWO CLEAN YELLOW BANDS (y = 0.44 to 1.02) ===
  loft(b, [
    [0.44, 0.325, 0.282],
    [0.74, 0.345, 0.302],
    [1.00, 0.305, 0.270],
  ], {n: 12, c: [VEST, VEST]})
  // Two crisp horizontal reflective yellow bands hugging the barrel vest flush
  b.cyl(0.338, 0.050, 0, 0.56, 0, {n: 12, c: YELLOW, s: [1.0, 1.0, 0.87]})
  b.cyl(0.349, 0.050, 0, 0.78, 0, {n: 12, c: YELLOW, s: [1.0, 1.0, 0.87]})
  // Front vest zipper & brass cape clasp at throat
  b.box(0.022, 0.52, 0.024, 0, 0.72, -0.295, {c: CAPE_DARK})
  b.cyl(0.032, 0.024, 0, 1.02, -0.275, {n: 8, c: BINO_TRIM, rx: Math.PI / 2})

  // === FLOWING BLUE RAIN CAPE OVER SHOULDERS & BACK (+z) ===
  b.cyl(0.285, 0.055, 0, 1.03, 0.02, {n: 12, c: CAPE, s: [1.02, 1.0, 0.94]})
  b.box(0.50, 0.62, 0.048, 0, 0.74, 0.34, {c: CAPE, rx: 0.24})
  b.box(0.52, 0.048, 0.052, 0, 0.44, 0.41, {c: YELLOW, rx: 0.24})
  for (const s of [-1, 1]) {
    b.box(0.20, 0.56, 0.044, s * 0.29, 0.76, 0.23, {c: CAPE_DARK, rx: 0.20, ry: -s * 0.68, rz: s * 0.14})
    b.box(0.21, 0.044, 0.048, s * 0.33, 0.49, 0.29, {c: YELLOW, rx: 0.20, ry: -s * 0.68, rz: s * 0.14})
  }

  // === NOTEBOOK ON A STRING HANGING AT LEFT HIP (-x) ===
  limb(b, [
    [-0.14, 1.01, -0.24],
    [-0.29, 0.87, -0.22],
    [-0.36, 0.70, -0.15],
  ], [0.011, 0.010, 0.010], {n: 4, c: CORD})
  b.at(-0.37, 0.59, -0.14, 0.65, () => {
    b.box(0.14, 0.18, 0.032, 0, 0, 0, {c: BOOK, rz: 0.12})
    b.box(0.125, 0.165, 0.022, 0.008, 0, 0, {c: PAPER, rz: 0.12})
    b.box(0.022, 0.185, 0.038, -0.062, 0, 0, {c: BINO, rz: 0.12})
  })

  // === BOTH ARMS HOLDING FIELD GLASSES (BINOCULARS) UP TO EYES ===
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.31, 0.96, 0.00],
      [s * 0.38, 1.06, -0.18],
      [s * 0.21, 1.24, -0.34],
    ], [0.072, 0.062, 0.054], {n: 7, c: SKIN})
    b.ball(0.060, s * 0.19, 1.25, -0.36, {c: SKIN, detail: 0})
  }

  // === CHUNKY FIELD GLASSES (BINOCULARS) WITH GLOWING CYAN LENSES ===
  b.at(0, 1.26, -0.36, 0, () => {
    // Twin optical barrels
    for (const s of [-1, 1]) {
      b.cyl(0.064, 0.24, s * 0.088, 0, 0, {n: 10, c: BINO, rx: Math.PI / 2})
      // Brass focus ring & lens bezel
      b.cyl(0.072, 0.026, s * 0.088, 0, -0.11, {n: 10, c: BINO_TRIM, rx: Math.PI / 2})
      // Cyan optical glass objective lens
      b.cyl(0.056, 0.016, s * 0.088, 0, -0.122, {n: 10, c: LENS, glow: true, rx: Math.PI / 2})
    }
    // Center bridge & focus wheel
    b.box(0.10, 0.044, 0.09, 0, 0.01, 0.02, {c: BINO})
    b.cyl(0.028, 0.042, 0, 0.045, 0.02, {n: 8, c: BINO_TRIM, rx: Math.PI / 2})
  })

  // Focused little spotter mouth peeking right under the field glasses
  b.box(0.068, 0.018, 0.018, 0, 1.135, -0.265, {c: MOUTH})
}
