import {loft, limb, shoe, cuff} from 'parts'

const SKIN = '#b380e0'
const SKIN_SH = '#8c5cb8'
const SKIN_DARK = '#6d4196'
const SHIRT = '#245d9e'
const PANTS = '#22497a'
const VEST = '#eb7d2d'
const YELLOW = '#f5cf38'
const BRACE = '#2d3242'
const BRACE_HI = '#464e63'
const PAD = '#f08b32'
const GLOVE = '#32384a'
const GLOVE_CUFF = '#f5cf38'
const BOOT = '#292d3b'
const SOLE = '#1b1d26'
const WHITE = '#fcfaf5'
const IRIS = '#288a96'
const PUPIL = '#1c1d2b'
const BLUSH = '#d96ba0'

function alienEye(b, x, y, z, r, ry) {
  b.at(x, y, z, ry, () => {
    b.ball(r, 0, 0, 0, {c: WHITE, s: [1.0, 1.0, 0.65], detail: 0})
    b.cyl(r * 0.56, r * 0.40, 0, 0, -r * 0.52, {n: 6, c: IRIS, rx: Math.PI / 2})
    b.cyl(r * 0.34, r * 0.48, 0, 0, -r * 0.58, {n: 6, c: PUPIL, rx: Math.PI / 2})
    b.box(r * 0.24, r * 0.24, r * 0.14, -r * 0.22, r * 0.22, -r * 0.78, {c: WHITE})
  })
}

export default b => {
  // === STURDY LOADER BOOTS & LEGS WITH KNEE PADS (floor at y = 0.00) ===
  shoe(b, -0.16, 0, -0.02, {w: 0.15, h: 0.12, l: 0.26, c: BOOT, sole: SOLE, ry: 0.16})
  shoe(b, 0.16, 0, 0.02, {w: 0.15, h: 0.12, l: 0.26, c: BOOT, sole: SOLE, ry: -0.16})
  // Yellow safety toe accents
  b.box(0.11, 0.036, 0.04, -0.175, 0.045, -0.13, {c: YELLOW, ry: 0.16})
  b.box(0.11, 0.036, 0.04, 0.175, 0.045, -0.09, {c: YELLOW, ry: -0.16})

  // Muscular loader legs
  limb(b, [
    [-0.16, 0.12, -0.01],
    [-0.17, 0.34, -0.03],
    [-0.14, 0.58, 0.0],
  ], [0.088, 0.098, 0.115], {n: 8, c: PANTS})
  limb(b, [
    [0.16, 0.12, 0.02],
    [0.17, 0.34, 0.00],
    [0.14, 0.58, 0.0],
  ], [0.088, 0.098, 0.115], {n: 8, c: PANTS})

  // Chunky strapped KNEE PADS on both knees
  for (const [kx, kz, ry] of [[-0.17, -0.03, 0.14], [0.17, 0.00, -0.14]]) {
    b.cyl(0.104, 0.056, kx, 0.34, kz, {n: 8, c: BRACE})
    b.box(0.115, 0.115, 0.055, kx, 0.34, kz - 0.095, {c: PAD, ry})
    b.box(0.080, 0.070, 0.024, kx, 0.34, kz - 0.118, {c: BRACE_HI, ry})
  }

  // === BROAD BARREL TORSO WITH SLOPING SHOULDERS (y = 0.56 to 1.09) ===
  b.ball(0.24, 0, 0.58, 0, {c: PANTS, s: [1.14, 0.58, 0.84], detail: 0})
  loft(b, [
    [0.58, 0.265, 0.205],
    [0.74, 0.295, 0.220],
    [0.92, 0.315, 0.225],
    [1.02, 0.265, 0.195],
    [1.09, 0.145, 0.135],
  ], {n: 12, c: [SHIRT, VEST]})

  // Clean yellow reflective safety vest straps (front & back)
  for (const s of [-1, 1]) {
    b.box(0.055, 0.26, 0.026, s * 0.13, 0.90, -0.215, {c: YELLOW, rx: -0.08})
    b.box(0.055, 0.26, 0.026, s * 0.13, 0.90, 0.215, {c: YELLOW, rx: 0.08})
  }
  b.cyl(0.315, 0.044, 0, 0.82, 0, {n: 12, c: YELLOW, s: [1.0, 1.0, 0.74]})

  // === HEAVY-DUTY LUMBAR BACK BRACE (y = 0.60 to 0.76) ===
  b.cyl(0.290, 0.135, 0, 0.67, 0, {n: 12, c: BRACE, s: [1.0, 1.0, 0.78]})
  // Front cinch strap & buckle
  b.box(0.14, 0.085, 0.032, 0, 0.67, -0.225, {c: BRACE_HI})
  b.box(0.075, 0.060, 0.038, 0, 0.67, -0.228, {c: YELLOW})
  // Reinforced lumbar support stays & cross-straps on the BACK (+z)
  for (const sx of [-0.14, -0.05, 0.05, 0.14]) {
    b.box(0.032, 0.148, 0.032, sx, 0.68, 0.218, {c: BRACE_HI})
  }
  b.box(0.34, 0.040, 0.036, 0, 0.68, 0.224, {c: PAD})

  // === THICK NECK & BROAD VIOLET HEAD WITH 4 EYES IN 2 PAIRS (y = 1.06 to 1.50) ===
  b.cyl(0.125, 0.12, 0, 1.11, 0, {n: 10, c: SKIN_SH})
  b.ball(0.205, 0, 1.29, -0.01, {c: SKIN, s: [1.14, 0.94, 0.96], detail: 1})
  // Swept-back violet head-crests (alien silhouette!)
  b.box(0.085, 0.090, 0.22, -0.09, 1.38, 0.13, {c: SKIN_DARK, rx: 0.35, ry: -0.22})
  b.box(0.085, 0.090, 0.22, 0.09, 1.38, 0.13, {c: SKIN_DARK, rx: 0.35, ry: 0.22})

  // FOUR EYES IN TWO PAIRS (-z front)
  // Upper pair (larger, wider) with friendly brows
  alienEye(b, -0.098, 1.350, -0.180, 0.042, 0.26)
  alienEye(b, 0.098, 1.350, -0.180, 0.042, -0.26)
  b.box(0.068, 0.016, 0.018, -0.098, 1.405, -0.172, {c: SKIN_DARK, ry: 0.26, rz: 0.14})
  b.box(0.068, 0.016, 0.018, 0.098, 1.405, -0.172, {c: SKIN_DARK, ry: -0.26, rz: -0.14})
  // Lower pair (smaller, slightly closer)
  alienEye(b, -0.056, 1.255, -0.194, 0.030, 0.16)
  alienEye(b, 0.056, 1.255, -0.194, 0.030, -0.16)
  // Friendly broad smile & cheeks
  b.box(0.044, 0.020, 0.014, -0.148, 1.23, -0.165, {c: BLUSH, ry: 0.55})
  b.box(0.044, 0.020, 0.014, 0.148, 1.23, -0.165, {c: BLUSH, ry: -0.55})
  b.box(0.095, 0.020, 0.018, 0, 1.190, -0.192, {c: PUPIL})
  b.box(0.072, 0.009, 0.020, 0, 1.196, -0.193, {c: WHITE})

  // === LEFT ARM & GLOVED HAND RESTING ON HIP ===
  b.ball(0.105, -0.31, 0.94, 0, {c: SHIRT, s: [1.05, 0.95, 0.95], detail: 0})
  limb(b, [
    [-0.31, 0.92, 0.00],
    [-0.42, 0.76, 0.02],
    [-0.32, 0.64, -0.06],
  ], [0.088, 0.080, 0.072], {n: 8, c: SKIN})
  cuff(b, -0.34, 0.66, -0.05, 0.078, 0.044, {c: GLOVE_CUFF, n: 8, rz: 0.55})
  b.ball(0.074, -0.30, 0.62, -0.08, {c: GLOVE, detail: 0})

  // === RIGHT ARM & GLOVED HAND GIVING A BIG THUMB UP! ===
  b.ball(0.105, 0.31, 0.94, 0, {c: SHIRT, s: [1.05, 0.95, 0.95], detail: 0})
  limb(b, [
    [0.31, 0.92, 0.00],
    [0.47, 0.84, -0.08],
    [0.48, 1.05, -0.20],
  ], [0.088, 0.080, 0.072], {n: 8, c: SKIN})
  // Heavy glove cuff & curled gloved fist
  cuff(b, 0.48, 1.00, -0.18, 0.078, 0.044, {c: GLOVE_CUFF, n: 8, rx: 0.35})
  b.at(0.48, 1.09, -0.22, -0.20, () => {
    // Curled fingers fist
    b.box(0.115, 0.105, 0.115, 0, 0, 0, {c: GLOVE})
    b.box(0.095, 0.085, 0.024, 0, 0, -0.056, {c: PAD})
    // BIG UNMISTAKABLE THUMB UP!
    b.cyl(0.034, 0.135, -0.032, 0.105, 0.005, {n: 8, c: GLOVE, rz: 0.16})
    b.ball(0.034, -0.042, 0.170, 0.005, {c: PAD, detail: 0})
  })
}
