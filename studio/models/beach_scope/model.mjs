import {limb} from 'parts'

const BASE = '#443a63'
const BASE_DARK = '#2c2442'
const RIM = '#dce0eb'
const TEAL = '#248085'
const TEAL_DARK = '#254259'
const BODY = '#dce1ed'
const BODY_SH = '#aab3c7'
const HOOD = '#4b5575'
const LENS = '#7ef2ff'
const GOLD = '#e0ad38'
const GRIP = '#2d3247'

export default b => {
  // === WEIGHTED PEDESTAL BASE WITH SILVER RIM (floor at y = 0.00) ===
  b.lathe([
    [0.29, 0.00],
    [0.29, 0.09],
    [0.24, 0.16],
    [0.10, 0.23],
  ], 0, 0, 0, {n: 8, c: [BASE_DARK, BASE]})
  b.cyl(0.285, 0.028, 0, 0.115, 0, {r2: 0.265, n: 8, c: RIM})

  // === BUILT-IN STEP FOR CHILDREN (viewer side +z, floor at y = 0.00) ===
  b.box(0.36, 0.052, 0.24, 0, 0.20, 0.27, {c: BASE})
  for (const s of [-1, 1]) {
    b.box(0.052, 0.19, 0.19, s * 0.145, 0.095, 0.27, {c: BASE_DARK})
  }
  for (const tz of [0.21, 0.27, 0.33]) {
    b.box(0.29, 0.014, 0.026, 0, 0.232, tz, {c: TEAL})
  }

  // === PEDESTAL COLUMN, COIN BOX & SWIVEL YOKE ===
  b.cyl(0.088, 0.84, 0, 0.65, 0, {r2: 0.074, n: 8, c: [TEAL_DARK, TEAL]})
  b.cyl(0.115, 0.045, 0, 1.07, 0, {r2: 0.085, n: 8, c: TEAL})
  // Coin box on side of column
  b.box(0.08, 0.16, 0.10, 0.105, 0.88, 0.02, {c: BASE})
  b.box(0.018, 0.08, 0.055, 0.145, 0.90, 0.02, {c: GOLD})
  b.box(0.022, 0.036, 0.010, 0.148, 0.90, 0.02, {c: GRIP})
  // Swivel yoke cradling the binocular head
  b.box(0.26, 0.042, 0.10, 0, 1.11, 0, {c: BASE_DARK})
  for (const s of [-1, 1]) {
    b.box(0.036, 0.14, 0.085, s * 0.13, 1.18, 0, {c: BASE})
  }

  // === CHARACTERFUL BINOCULAR HEAD (TWO LENSES LIKE EYES UNDER A HOOD!) ===
  b.box(0.30, 0.16, 0.36, 0, 1.24, -0.02, {c: [BODY_SH, BODY]})

  for (const s of [-1, 1]) {
    const ox = s * 0.105
    // Twin objective bezels + glowing cyan eye-like lenses (facing -z)
    b.cyl(0.095, 0.12, ox, 1.24, -0.23, {r2: 0.086, n: 8, c: HOOD, rx: Math.PI / 2})
    b.cyl(0.072, 0.024, ox, 1.24, -0.285, {n: 8, c: LENS, glow: true, rx: Math.PI / 2})
    // Eyepiece cup on viewer side (+z)
    b.cyl(0.052, 0.11, s * 0.082, 1.24, 0.21, {r2: 0.040, n: 6, c: BASE, rx: Math.PI / 2})

    // Curved grip handle on each side
    limb(b, [
      [s * 0.15, 1.26, 0.06],
      [s * 0.28, 1.26, 0.06],
      [s * 0.29, 1.16, 0.06],
      [s * 0.27, 1.11, 0.06],
    ], [0.018, 0.020, 0.024, 0.022], {n: 4, c: [RIM, GRIP]})
  }

  // Expressive overhanging sun-hood visor + brass crest
  b.box(0.39, 0.048, 0.27, 0, 1.352, -0.19, {c: HOOD, rx: 0.16})
  b.box(0.24, 0.022, 0.22, 0, 1.382, -0.14, {c: GOLD, rx: 0.16})
}
