import {limb} from 'parts'

const BASE = '#473966'
const BASE_DARK = '#2e2445'
const TEAL = '#26848a'
const TEAL_DARK = '#24455c'
const BOARD = '#f5e7ca'
const BOARD_SH = '#d9c7a3'
const RING = '#eb6659'
const WHITE = '#faf7f0'
const ROPE = '#e0cfa6'
const BRASS = '#e6b43c'
const WAVE = '#349ca3'
const WAVE_HI = '#8bd4d6'
const FOAM = '#eef8f8'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // === WEIGHTED BASE & POST (floor at y = 0.00, top at y = 2.07 embedded inside wave roof) ===
  b.cyl(0.22, 0.14, 0, 0.07, 0, {r2: 0.15, n: 8, c: [BASE_DARK, BASE]})
  b.cyl(0.11, 0.08, 0, 0.16, 0, {r2: 0.085, n: 8, c: BASE})
  b.cyl(0.068, 1.89, 0, 1.125, 0, {r2: 0.056, n: 8, c: [TEAL_DARK, TEAL]})
  // Two angled structural roof braces connecting post solidly to wave roof underside
  b.box(0.045, 0.30, 0.045, -0.14, 1.86, 0, {c: TEAL_DARK, rz: 0.72})
  b.box(0.045, 0.32, 0.045, 0.14, 1.94, 0, {c: TEAL_DARK, rz: -0.62})

  // === BOARD WITH A CURVED ARCHED TOP (front & back designed) ===
  b.slab([
    [-0.36, 0.88],
    [0.36, 0.88],
    [0.36, 1.58],
    [0.26, 1.74],
    [0.0, 1.82],
    [-0.26, 1.74],
    [-0.36, 1.58],
  ], 0.052, 0, 0, -0.02, {c: BOARD})
  // Back vertical battens & rescue stripe so back view is designed
  b.box(0.54, 0.065, 0.020, 0, 1.52, 0.014, {c: TEAL})
  b.box(0.54, 0.065, 0.020, 0, 1.08, 0.014, {c: TEAL})
  b.box(0.28, 0.18, 0.018, 0, 1.30, 0.014, {c: BOARD_SH})

  // === LIFE-RING BUOY WITH FOUR ROPE LOOPS ===
  const ry = 1.32
  const rz = -0.105
  // Coral-red life ring (vertical in XY plane facing -z)
  b.ring(0.235, 0.068, 0, ry, rz, {n: 12, m: 5, c: RING})
  // 4 reflective cream strap bands at 45°, 135°, 225°, 315°
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4
    b.at(Math.cos(a) * 0.235, ry + Math.sin(a) * 0.235, rz, 0, () => {
      b.box(0.078, 0.148, 0.148, 0, 0, 0, {c: WHITE, rz: a})
    })
  }
  // 4 draped hemp grab-rope loops hanging between the 4 white straps
  for (let i = 0; i < 4; i++) {
    const a0 = (i * Math.PI) / 2 + Math.PI / 4
    const a1 = ((i + 1) * Math.PI) / 2 + Math.PI / 4
    const am = (a0 + a1) * 0.5
    const rA = 0.295
    const rM = 0.368
    limb(b, [
      [Math.cos(a0) * rA, ry + Math.sin(a0) * rA, rz],
      [Math.cos(am) * rM, ry + Math.sin(am) * rM - 0.028, rz - 0.012],
      [Math.cos(a1) * rA, ry + Math.sin(a1) * rA, rz],
    ], [0.017, 0.018, 0.017], {n: 4, c: ROPE})
  }
  // Top hanging hook & bottom support cradle
  b.box(0.055, 0.06, 0.09, 0, ry + 0.19, -0.06, {c: TEAL_DARK})
  b.box(0.26, 0.032, 0.07, 0, ry - 0.31, -0.08, {c: TEAL_DARK})

  // === SMALL BRASS RESCUE BELL (mounted on right side of post, top embedded in bracket) ===
  b.box(0.16, 0.026, 0.026, 0.37, 1.06, -0.05, {c: TEAL_DARK})
  b.cyl(0.072, 0.11, 0.43, 0.998, -0.05, {r2: 0.028, n: 8, c: BRASS})
  b.cyl(0.014, 0.09, 0.43, 0.905, -0.05, {n: 5, c: ROPE})

  // === ROOF LIKE A CURLING OCEAN WAVE (y = 1.82 to 2.18, wide 0.88, deep 0.84) ===
  const prof = [
    [-0.44, 1.86],
    [-0.24, 1.94],
    [-0.02, 2.09],
    [0.20, 2.17],
    [0.39, 2.10],
    [0.44, 1.97],
    [0.32, 1.93],
  ]
  const dz = 0.41
  const thick = 0.048
  for (let i = 0; i < prof.length - 1; i++) {
    const [x0, y0] = prof[i]
    const [x1, y1] = prof[i + 1]
    const colTop = i >= 3 ? FOAM : i >= 2 ? WAVE_HI : WAVE
    const colBot = WAVE
    // Top wave surface
    quad(b, [x0, y0, -dz], [x1, y1, -dz], [x1, y1, dz], [x0, y0, dz], colTop)
    // Underside wave surface
    quad(b, [x0, y0 - thick, -dz], [x0, y0 - thick, dz], [x1, y1 - thick, dz], [x1, y1 - thick, -dz], colBot)
    // Front (-dz) & back (+dz) curved wave edge thickness (facing outward!)
    quad(b, [x0, y0, -dz], [x0, y0 - thick, -dz], [x1, y1 - thick, -dz], [x1, y1, -dz], colTop)
    quad(b, [x1, y1, dz], [x1, y1 - thick, dz], [x0, y0 - thick, dz], [x0, y0, dz], colTop)
  }
  // End caps of wave ribbon
  quad(b, [prof[0][0], prof[0][1], -dz], [prof[0][0], prof[0][1] - thick, -dz], [prof[0][0], prof[0][1] - thick, dz], [prof[0][0], prof[0][1], dz], WAVE)
  const last = prof[prof.length - 1]
  quad(b, [last[0], last[1], dz], [last[0], last[1] - thick, dz], [last[0], last[1] - thick, -dz], [last[0], last[1], -dz], FOAM)
}
