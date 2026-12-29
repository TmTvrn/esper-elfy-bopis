import {loft, limb, eye, shoe} from 'parts'

const SKIN = '#7de0be'
const SKIN_DARK = '#54b896'
const TUNIC = '#ffdf40'
const TUNIC_SH = '#e3a61b'
const TEAL = '#268a82'
const TEAL_DARK = '#185e58'
const CAP = '#ffffff'
const CAP_SH = '#f2efe4'
const GILL = '#c5dcd2'
const MITT = '#faf8f2'
const BOOT = '#292238'
const BOOT_SOLE = '#191424'
const BEACON = '#ff5e8a'
const GOLD = '#e6b23a'
const BROW = '#1f2e38'

function paddedMitt(b, x, y, z, side) {
  b.at(x, y, z, side * 0.2, () => {
    b.cyl(0.036, 0.026, 0, 0.032, 0, {n: 7, c: TEAL})
    b.chamfer(0.088, 0.092, 0.072, 0, -0.022, -0.008, {r: 0.028, c: MITT})
    b.chamfer(0.042, 0.045, 0.042, -side * 0.045, -0.015, -0.025, {r: 0.016, c: CAP_SH})
  })
}

function buildBody(b) {
  // === STURDY LEGS WITH KNEEPADS & HEALER BOOTS (floor at y = 0) ===
  for (const s of [-1, 1]) {
    shoe(b, s * 0.125, 0, -0.02, {s: 0.88, c: BOOT, sole: BOOT_SOLE, cuff: TEAL, turn: -s * 0.14})
    limb(b, [
      [s * 0.125, 0.07, 0.01],
      [s * 0.125, 0.21, -0.015],
      [s * 0.125, 0.36, 0.01],
    ], [0.046, 0.044, 0.050], {n: 7, c: [TEAL_DARK, TEAL]})
    b.chamfer(0.086, 0.075, 0.042, s * 0.125, 0.21, -0.052, {r: 0.020, c: CAP})
    b.box(0.092, 0.018, 0.088, s * 0.125, 0.21, -0.01, {c: TEAL_DARK})
  }

  // === SMALL ROUND SUNNY YELLOW HEALER TUNIC ===
  loft(b, [
    [0.31, 0.15, 0.14, 0],
    [0.37, 0.24, 0.22, 0],
    [0.47, 0.275, 0.245, 0],
    [0.57, 0.245, 0.22, 0],
    [0.61, 0.18, 0.17, 0],
  ], {n: 12, c: [TUNIC_SH, TUNIC]})

  // Crisp narrow teal utility belt + brass buckle
  loft(b, [
    [0.392, 0.266, 0.236, 0],
    [0.410, 0.278, 0.248, 0],
    [0.428, 0.276, 0.246, 0],
  ], {n: 12, c: [TEAL_DARK, TEAL]})
  b.chamfer(0.068, 0.048, 0.024, 0, 0.410, -0.252, {r: 0.008, c: GOLD})

  // === CLEAR HEALER BADGE (NO RED CROSS — teal hexagon + crisp white diamond-star) ===
  b.cyl(0.066, 0.018, 0, 0.512, -0.248, {n: 6, c: TEAL, rx: Math.PI / 2 - 0.14})
  b.box(0.054, 0.054, 0.014, 0, 0.512, -0.260, {c: CAP, rx: -0.14, rz: Math.PI / 4})
  b.cyl(0.020, 0.016, 0, 0.512, -0.265, {n: 6, c: SKIN, rx: Math.PI / 2 - 0.14})

  // === BELT BAG WITH ROLLED BANDAGE ON HIP (+x, slightly back so arm clears cleanly) ===
  b.at(0.285, 0.41, 0.05, -0.35, () => {
    b.chamfer(0.092, 0.13, 0.135, 0, 0, 0, {r: 0.016, c: TEAL})
    b.chamfer(0.098, 0.048, 0.14, 0.005, 0.042, 0, {r: 0.012, c: TEAL_DARK})
    b.box(0.016, 0.028, 0.032, 0.054, 0.012, 0, {c: GOLD})
    // White rolled bandage tucked into top of pouch
    b.cyl(0.036, 0.125, -0.005, 0.072, 0.01, {n: 8, c: CAP, rx: Math.PI / 2, rz: 0.22})
    b.cyl(0.016, 0.132, -0.005, 0.072, 0.01, {n: 6, c: GILL, rx: Math.PI / 2, rz: 0.22})
    b.box(0.012, 0.072, 0.065, 0.036, 0.050, 0.01, {c: CAP, rz: -0.2})
  })

  // === BACK DESIGN: SPARE HEALER PACK & STRAPPED BANDAGE ROLL ===
  b.chamfer(0.19, 0.125, 0.072, 0, 0.435, 0.252, {r: 0.018, c: TEAL})
  b.box(0.20, 0.042, 0.078, 0, 0.475, 0.255, {c: TEAL_DARK})
  b.box(0.040, 0.040, 0.018, 0, 0.445, 0.292, {c: GOLD})
  b.cyl(0.032, 0.17, 0, 0.352, 0.248, {n: 8, c: CAP, rz: Math.PI / 2})

  // === ARMS WITH PADDED MITTS ===
  for (const s of [-1, 1]) {
    const sh = [s * 0.24, 0.54, -0.02]
    const el = [s * 0.34, 0.45, -0.05]
    const wr = [s * 0.37, 0.36, -0.10]
    limb(b, [sh, el, wr], [0.042, 0.036, 0.034], {n: 6, c: [SKIN_DARK, SKIN]})
    paddedMitt(b, wr[0], wr[1], wr[2], s)
  }
}

function buildHead(b) {
  // Closed mint-teal alien head dome
  loft(b, [
    [0.54, 0.17, 0.16, 0],
    [0.60, 0.23, 0.21, 0],
    [0.69, 0.24, 0.22, 0],
    [0.76, 0.21, 0.20, 0],
    [0.80, 0.14, 0.14, 0],
  ], {n: 12, c: [SKIN_DARK, SKIN]})

  // === EXPRESSIVE FACE & PRESSED MOUTH WHERE A MOUTH BELONGS ===
  for (const s of [-1, 1]) {
    eye(b, s * 0.078, 0.695, -0.205, 0.048, {iris: '#21a6d6', white: '#fcfaf5', lid: 0.16, turn: s * 0.14})
    limb(b, [
      [s * 0.036, 0.755, -0.202],
      [s * 0.078, 0.768, -0.200],
      [s * 0.118, 0.750, -0.186],
    ], [0.009, 0.012, 0.008], {n: 4, c: BROW})
  }
  // Gentle reassuring pressed healer mouth on lower face
  limb(b, [
    [-0.062, 0.625, -0.208],
    [-0.025, 0.614, -0.222],
    [0.025, 0.614, -0.222],
    [0.062, 0.625, -0.208],
  ], [0.010, 0.012, 0.012, 0.010], {n: 4, c: TEAL_DARK})

  // === MUSHROOM-LIKE CAP WITH CLEAN RADIAL GILLS ===
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    b.at(0, 0.782, 0, a, () => {
      b.box(0.014, 0.030, 0.15, 0, 0, 0.175, {c: GILL})
    })
  }
  loft(b, [
    [0.778, 0.295, 0.275, 0],
    [0.800, 0.308, 0.288, 0],
    [0.816, 0.295, 0.275, 0],
  ], {n: 12, c: TEAL})
  loft(b, [
    [0.810, 0.298, 0.278, 0],
    [0.865, 0.278, 0.258, 0],
    [0.925, 0.195, 0.185, 0],
    [0.962, 0.085, 0.085, 0],
  ], {n: 12, c: [CAP_SH, CAP]})

  // Glowing coral-pink healer beacon bobble on short teal stalk
  limb(b, [[0, 0.945, 0], [0, 1.015, 0]], [0.022, 0.016], {n: 6, c: TEAL})
  b.ball(0.048, 0, 1.035, 0, {c: BEACON, glow: true, detail: 1})
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 0.56, 0], build: buildHead},
}
