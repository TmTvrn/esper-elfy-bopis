import {loft, limb, shoe, cuff} from 'parts'

const SKIN = '#57d4b3'
const SKIN_SH = '#3fb093'
const SHIRT = '#f2c73d'
const DUNG = '#255894'
const DUNG_HI = '#346eb0'
const DUNG_CUFF = '#4c88c9'
const CAP = '#eb7828'
const CAP_DARK = '#c45b18'
const YELLOW = '#f5cf38'
const SHOE = '#262b38'
const SOLE = '#f2be38'
const BOX = '#c99050'
const BOX_IN = '#8c5d2c'
const BOX_FLAP = '#dba565'
const ITEM_A = '#eb5972'
const ITEM_B = '#42c4b8'
const ITEM_C = '#f5cf38'
const TOOL = '#cfd7e3'
const WHITE = '#fcfaf5'
const IRIS = '#2b5e8a'
const PUPIL = '#1c1d2b'

function alienEye(b, x, y, z, r, ry) {
  b.at(x, y, z, ry, () => {
    b.ball(r, 0, 0, 0, {c: WHITE, s: [1.0, 1.0, 0.65], detail: 0})
    b.cyl(r * 0.56, r * 0.40, 0, 0, -r * 0.52, {n: 6, c: IRIS, rx: Math.PI / 2})
    b.cyl(r * 0.34, r * 0.48, 0, 0, -r * 0.58, {n: 6, c: PUPIL, rx: Math.PI / 2})
    b.box(r * 0.24, r * 0.24, r * 0.14, -r * 0.22, r * 0.22, -r * 0.78, {c: WHITE})
  })
}

export default b => {
  // === WORK BOOTS & SCULPTED DUNGAREE LEGS (floor at y = 0.00) ===
  shoe(b, -0.14, 0, -0.02, {w: 0.13, h: 0.10, l: 0.24, c: SHOE, sole: SOLE, ry: 0.12})
  shoe(b, 0.14, 0, 0.02, {w: 0.13, h: 0.10, l: 0.24, c: SHOE, sole: SOLE, ry: -0.12})
  // Rolled lighter-denim ankle cuffs
  cuff(b, -0.14, 0.12, -0.01, 0.072, 0.044, {c: DUNG_CUFF, n: 8})
  cuff(b, 0.14, 0.12, 0.02, 0.072, 0.044, {c: DUNG_CUFF, n: 8})

  limb(b, [
    [-0.14, 0.14, -0.01],
    [-0.145, 0.48, -0.02],
    [-0.12, 0.84, 0.00],
  ], [0.068, 0.078, 0.092], {n: 8, c: DUNG})
  limb(b, [
    [0.14, 0.14, 0.02],
    [0.145, 0.48, 0.00],
    [0.12, 0.84, 0.00],
  ], [0.068, 0.078, 0.092], {n: 8, c: DUNG})

  // === DUNGAREE HIPS & YELLOW WORK SHIRT TORSO (y = 0.82 to 1.44) ===
  b.ball(0.20, 0, 0.84, 0, {c: DUNG, s: [1.10, 0.65, 0.84], detail: 0})
  b.cyl(0.215, 0.14, 0, 0.94, 0, {n: 12, c: DUNG, s: [1.0, 1.0, 0.82]})
  loft(b, [
    [1.00, 0.205, 0.165],
    [1.22, 0.212, 0.168],
    [1.38, 0.195, 0.150],
    [1.45, 0.090, 0.088],
  ], {n: 12, c: [SHIRT, SHIRT]})

  // Front dungaree bib, pocket & brass strap buttons
  b.box(0.24, 0.34, 0.036, 0, 1.18, -0.160, {c: DUNG_HI})
  b.box(0.14, 0.11, 0.024, 0, 1.19, -0.178, {c: DUNG})
  for (const s of [-1, 1]) {
    b.box(0.044, 0.16, 0.032, s * 0.10, 1.38, -0.12, {c: DUNG, rx: 0.42})
    b.ball(0.018, s * 0.10, 1.33, -0.180, {c: YELLOW, detail: 0})
  }

  // === STRAPS CROSS AT THE BACK OVER A TOOL LOOP (+z) ===
  b.box(0.046, 0.48, 0.028, 0, 1.21, 0.166, {c: DUNG_HI, rz: 0.46})
  b.box(0.046, 0.48, 0.028, 0, 1.21, 0.166, {c: DUNG_HI, rz: -0.46})
  b.box(0.064, 0.064, 0.034, 0, 1.21, 0.170, {c: YELLOW}) // brass cross-buckle
  // Back denim tool loop & tucked silver/orange wrench
  b.box(0.11, 0.032, 0.036, 0.02, 0.94, 0.178, {c: DUNG_CUFF})
  b.box(0.028, 0.17, 0.018, 0.02, 0.92, 0.188, {c: TOOL, rz: 0.14})
  b.box(0.046, 0.044, 0.022, 0.008, 1.00, 0.188, {c: CAP, rz: 0.14})

  // === THREE-EYED MINT ALIEN HEAD & ORANGE CAP (y = 1.44 to 1.90) ===
  b.cyl(0.074, 0.11, 0, 1.50, 0, {n: 8, c: SKIN_SH})
  b.ball(0.185, 0, 1.67, -0.01, {c: SKIN, s: [1.06, 0.96, 0.98], detail: 1})

  // THREE EXPRESSIVE EYES (two lower + one upper center!)
  alienEye(b, -0.078, 1.655, -0.174, 0.040, 0.22)
  alienEye(b, 0.078, 1.655, -0.174, 0.040, -0.22)
  alienEye(b, 0.000, 1.725, -0.172, 0.036, 0)
  // Thoughtful counting 'o' mouth
  b.cyl(0.022, 0.016, 0.012, 1.585, -0.182, {n: 8, c: PUPIL, rx: Math.PI / 2})

  // ORANGE CREW CAP WITH FORWARD VISOR BRIM (lifted cleanly above third eye)
  b.ball(0.188, 0, 1.785, 0.01, {c: CAP, s: [1.06, 0.60, 1.04], detail: 1})
  b.ball(0.022, 0, 1.90, 0.01, {c: YELLOW, detail: 0}) // top cap button
  b.box(0.26, 0.022, 0.17, 0, 1.805, -0.16, {c: CAP_DARK, rx: -0.22})

  // === LEFT ARM HOLDING AN OPEN CARDBOARD BOX ===
  b.ball(0.068, -0.21, 1.35, 0, {c: SHIRT, detail: 0})
  limb(b, [
    [-0.22, 1.34, 0.00],
    [-0.31, 1.12, -0.08],
    [-0.24, 1.02, -0.24],
  ], [0.056, 0.048, 0.044], {n: 7, c: SKIN})
  b.ball(0.048, -0.22, 1.02, -0.26, {c: SKIN, detail: 0})

  // Open kraft stock box with splayed flaps & 3 colorful stock items inside!
  b.at(-0.07, 1.08, -0.32, 0.20, () => {
    b.box(0.24, 0.16, 0.20, 0, 0, 0, {c: BOX})
    b.box(0.21, 0.02, 0.17, 0, 0.075, 0, {c: BOX_IN})
    b.box(0.24, 0.014, 0.09, 0, 0.105, -0.125, {c: BOX_FLAP, rx: 0.65})
    b.box(0.24, 0.014, 0.09, 0, 0.105, 0.125, {c: BOX_FLAP, rx: -0.65})
    b.box(0.09, 0.014, 0.20, -0.145, 0.105, 0, {c: BOX_FLAP, rz: -0.65})
    b.box(0.09, 0.014, 0.20, 0.145, 0.105, 0, {c: BOX_FLAP, rz: 0.65})
    b.box(0.065, 0.085, 0.065, -0.055, 0.095, -0.02, {c: ITEM_A, ry: 0.25})
    b.cyl(0.032, 0.095, 0.020, 0.100, 0.02, {n: 8, c: ITEM_B})
    b.box(0.055, 0.075, 0.055, 0.062, 0.090, -0.03, {c: ITEM_C, ry: -0.3})
  })

  // === RIGHT ARM COUNTING WITH ONE FINGER! ===
  b.ball(0.068, 0.21, 1.35, 0, {c: SHIRT, detail: 0})
  limb(b, [
    [0.22, 1.34, 0.00],
    [0.33, 1.18, -0.10],
    [0.24, 1.24, -0.26],
  ], [0.056, 0.048, 0.044], {n: 7, c: SKIN})
  // Hand fist + ONE clearly raised counting finger!
  b.at(0.22, 1.25, -0.28, -0.25, () => {
    b.ball(0.048, 0, 0, 0, {c: SKIN, detail: 0})
    b.cyl(0.019, 0.115, -0.018, 0.080, -0.012, {n: 6, c: SKIN, rz: 0.22})
    b.ball(0.019, -0.030, 0.135, -0.012, {c: SKIN, detail: 0})
  })
}
