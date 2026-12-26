import {loft, limb, shoe, cuff} from 'parts'

const SKIN = '#c58ee8'
const SKIN_SH = '#9e66c4'
const LEAF_A = '#9348cf'
const LEAF_B = '#7330ad'
const LEAF_VEIN = '#d6a8f5'
const SHIRT = '#2c71ba'
const SLEEVE_ROLL = '#6ea9e6'
const PANTS = '#224773'
const APRON = '#248296'
const APRON_WET = '#124959'
const STRAP = '#eb7d2e'
const BOOT = '#f0be35'
const BOOT_TOP = '#eb7d2e'
const SOLE = '#252936'
const SOAP_LIQ = '#e852a8'
const SOAP_FOAM = '#ffffff'
const SOAP_GLASS = '#d9f5ff'
const WHITE = '#fcfaf5'
const IRIS = '#248c8a'
const PUPIL = '#1c1d2b'
const BLUSH = '#e8789e'

export default b => {
  // === TALL WATERPROOF YELLOW RUBBER BOOTS (floor at y = 0.00 to 0.36) ===
  shoe(b, -0.12, 0, -0.02, {w: 0.13, h: 0.10, l: 0.24, c: BOOT, sole: SOLE, ry: 0.12})
  shoe(b, 0.12, 0, 0.02, {w: 0.13, h: 0.10, l: 0.24, c: BOOT, sole: SOLE, ry: -0.12})
  // Tall boot shafts & orange waterproof rims
  b.cyl(0.074, 0.26, -0.12, 0.22, -0.01, {n: 8, c: BOOT})
  b.cyl(0.074, 0.26, 0.12, 0.22, 0.02, {n: 8, c: BOOT})
  cuff(b, -0.12, 0.35, -0.01, 0.078, 0.036, {c: BOOT_TOP, n: 8})
  cuff(b, 0.12, 0.35, 0.02, 0.078, 0.036, {c: BOOT_TOP, n: 8})

  // Upper trouser legs above the tall boots
  limb(b, [[-0.12, 0.36, -0.01], [-0.11, 0.60, 0]], [0.068, 0.088], {n: 8, c: PANTS})
  limb(b, [[0.12, 0.36, 0.02], [0.11, 0.60, 0]], [0.068, 0.088], {n: 8, c: PANTS})
  b.ball(0.185, 0, 0.59, 0, {c: PANTS, s: [1.10, 0.62, 0.85], detail: 0})

  // === BLUE WORK SHIRT TORSO (y = 0.60 to 1.04) ===
  loft(b, [
    [0.60, 0.195, 0.155],
    [0.78, 0.205, 0.162],
    [0.96, 0.195, 0.152],
    [1.04, 0.095, 0.092],
  ], {n: 12, c: [SHIRT, SHIRT]})

  // === RUBBER APRON WITH A WET, DARKER HEM (y = 0.42 to 0.98) ===
  // Upper dry apron bib & body
  b.box(0.28, 0.44, 0.040, 0, 0.78, -0.155, {c: APRON})
  b.box(0.32, 0.16, 0.044, 0, 0.56, -0.152, {c: APRON, rx: -0.08})
  // Clearly WET, DARKER lower apron hem!
  b.box(0.33, 0.13, 0.046, 0, 0.45, -0.160, {c: APRON_WET, rx: -0.08})
  // Wet splash spots rising slightly onto the lower apron
  b.box(0.065, 0.045, 0.014, -0.08, 0.54, -0.174, {c: APRON_WET, rz: 0.2})
  b.box(0.055, 0.040, 0.014, 0.07, 0.53, -0.174, {c: APRON_WET, rz: -0.25})
  // Waterproof orange waist strap & back buckle
  b.cyl(0.212, 0.042, 0, 0.64, 0, {n: 12, c: STRAP, s: [1.0, 1.0, 0.80]})
  b.box(0.075, 0.055, 0.028, 0, 0.64, 0.172, {c: SOLE})
  b.box(0.048, 0.036, 0.032, 0, 0.64, 0.174, {c: BOOT})
  // Apron neck strap looping over shoulders
  limb(b, [
    [-0.10, 0.96, -0.15],
    [-0.11, 1.05, -0.02],
    [0.00, 1.04, 0.11],
    [0.11, 1.05, -0.02],
    [0.10, 0.96, -0.15],
  ], [0.018, 0.018, 0.018, 0.018, 0.018], {n: 4, c: STRAP})

  // === LAVENDER HEAD WITH ONE BIG EYE & VIOLET LEAF HAIR (y = 1.04 to 1.54) ===
  b.cyl(0.072, 0.10, 0, 1.08, 0, {n: 8, c: SKIN_SH})
  b.ball(0.185, 0, 1.26, -0.01, {c: SKIN, s: [1.06, 0.98, 0.98], detail: 1})

  // ONE BIG EXPRESSIVE EYE (glancing slightly right toward the soap bottle!)
  b.at(0.00, 1.27, -0.168, -0.14, () => {
    b.ball(0.082, 0, 0, 0, {c: WHITE, s: [1.05, 0.98, 0.62], detail: 1})
    b.cyl(0.048, 0.024, 0.014, 0.006, -0.042, {n: 10, c: IRIS, rx: Math.PI / 2})
    b.cyl(0.028, 0.028, 0.016, 0.006, -0.045, {n: 8, c: PUPIL, rx: Math.PI / 2})
    b.box(0.018, 0.018, 0.008, -0.006, 0.024, -0.060, {c: WHITE})
    // Expressive inspecting brow
    b.box(0.14, 0.020, 0.024, 0, 0.082, -0.012, {c: LEAF_B, rz: -0.08})
  })
  // Rosy cheeks & focused little inspect smile
  b.box(0.042, 0.020, 0.012, -0.115, 1.20, -0.152, {c: BLUSH, ry: 0.45})
  b.box(0.042, 0.020, 0.012, 0.115, 1.20, -0.152, {c: BLUSH, ry: -0.45})
  b.box(0.056, 0.013, 0.014, 0.006, 1.155, -0.175, {c: PUPIL, rz: 0.10})

  // VIOLET LEAF HAIR (5 sculpted overlapping leaf fronds fanning from crown & back)
  const leaves = [
    [-0.10, 1.44, 0.02, 0.11, 0.032, 0.21, LEAF_A, 0.42, 0.35, 0.35],
    [0.02, 1.46, 0.05, 0.12, 0.032, 0.22, LEAF_B, 0.55, 0.05, 0.00],
    [-0.17, 1.36, 0.07, 0.10, 0.030, 0.20, LEAF_B, 0.15, 0.65, 0.55],
    [0.11, 1.41, 0.07, 0.10, 0.030, 0.19, LEAF_A, 0.30, -0.42, -0.35],
    [-0.04, 1.31, 0.13, 0.11, 0.030, 0.18, LEAF_A, -0.35, 0.15, 0.10],
  ]
  for (const [lx, ly, lz, lw, lh, ld, lc, rx, ry, rz] of leaves) {
    b.box(lw, lh, ld, lx, ly, lz, {c: lc, rx, ry, rz})
    b.box(lw * 0.20, lh * 1.15, ld * 0.90, lx, ly, lz, {c: LEAF_VEIN, rx, ry, rz})
  }

  // === LEFT ARM WITH ROLLED SLEEVE (resting hand-on-hip) ===
  limb(b, [[-0.20, 0.96, 0], [-0.30, 0.84, 0.02]], [0.068, 0.062], {n: 7, c: SHIRT})
  cuff(b, -0.30, 0.84, 0.02, 0.068, 0.042, {c: SLEEVE_ROLL, n: 8, rz: -0.65})
  limb(b, [[-0.31, 0.82, 0.02], [-0.24, 0.68, -0.05]], [0.052, 0.046], {n: 7, c: SKIN})
  b.ball(0.052, -0.23, 0.66, -0.06, {c: SKIN, detail: 0})

  // === RIGHT ARM WITH ROLLED SLEEVE HOLDING UP SOAP BOTTLE TO CHECK IT ===
  limb(b, [[0.20, 0.96, 0], [0.34, 0.92, -0.04]], [0.068, 0.062], {n: 7, c: SHIRT})
  cuff(b, 0.34, 0.92, -0.04, 0.068, 0.042, {c: SLEEVE_ROLL, n: 8, rz: 1.25})
  limb(b, [[0.35, 0.93, -0.04], [0.36, 1.14, -0.12]], [0.052, 0.046], {n: 7, c: SKIN})
  b.ball(0.054, 0.36, 1.16, -0.13, {c: SKIN, detail: 0})

  // === TRANSLUCENT BOTTLE OF FOAMY SOAP HELD UP AT EYE LEVEL ===
  b.at(0.36, 1.28, -0.14, 0, () => {
    b.cyl(0.054, 0.145, 0, -0.025, 0, {n: 10, c: SOAP_LIQ})
    b.cyl(0.054, 0.042, 0, 0.065, 0, {n: 10, c: SOAP_FOAM})
    b.cyl(0.064, 0.22, 0, 0.01, 0, {n: 10, c: SOAP_GLASS, glass: true})
    b.cyl(0.028, 0.036, 0, 0.135, 0, {n: 8, c: SOAP_FOAM})
    b.cyl(0.036, 0.028, 0, 0.165, 0, {n: 8, c: STRAP})
  })
}
