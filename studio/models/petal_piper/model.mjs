// Set 14 · Tally Bloom, the petal piper — flat plate-like head with two mismatched brass-rimmed lenses, slender neck, round olive belly on 3 stubby feet, plum capelet with gold clasp, bandolier sash with whistles, wooden flute, and swirling stream of 10 large pink petals.
import {limb, cuff, leaf} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const SKIN = '#a6b062'
const SKIN_LIGHT = '#bec878'
const SKIN_DARK = '#7c8644'
const TIP_DARK = '#3d352a'
const CAPE = '#6c425e'
const CAPE_DARK = '#4c2c42'
const SASH = '#dcd2ba'
const WHISTLE = '#a86a3c'
const GOLD = '#ddb44a'
const BRASS = '#8c7240'
const LENS_GLASS = '#c6dde0'
const FLUTE = '#c89254'
const PETAL_A = '#f486b2'
const PETAL_B = '#fca8ca'

export default b => {
  // 1. Three stubby little olive tripod feet resting cleanly on y = 0 with dark tips!
  for (const [fx, fz, tx, tz] of [[0.0, -0.15, 0.0, -0.05], [-0.15, 0.1, -0.04, 0.04], [0.15, 0.1, 0.04, 0.04]]) {
    limb(b, [[fx * 0.8, 0.22, fz * 0.8], [fx, 0.09, fz], [fx + tx, 0.015, fz + tz]], [0.072, 0.048, 0.022], {n: 6, c: [SKIN, TIP_DARK]})
  }

  // 2. Plump round pear-shaped olive belly (y = 0.16..0.82)
  b.lathe([
    [0.0, 0.16],
    [0.18, 0.2],
    [0.27, 0.34],
    [0.29, 0.48],
    [0.26, 0.64],
    [0.17, 0.77],
    [0.09, 0.83],
    [0, 0.84],
  ], 0, 0, 0, {n: 12, c: [SKIN_DARK, SKIN_LIGHT]})

  // 3. Diagonal cream bandolier sash wrapped around the belly with 6 tiny wooden whistles!
  b.at(0, 0.5, 0, 0, () => {
    b.ring(0.282, 0.042, 0, 0, 0, {n: 12, m: 4, rx: PI / 2 - 0.52, rz: 0.22, c: SASH})
    for (let i = 0; i < 6; i++) {
      const a = -0.78 + i * 0.26
      const wx = sin(a) * 0.295
      const wz = -cos(a) * 0.295
      const wy = -0.12 + i * 0.052
      b.cyl(0.015, 0.11, wx, wy, wz, {n: 5, rx: 0.15, rz: 0.28, c: WHISTLE})
    }
  })

  // 4. Plum-purple draped shoulder capelet with raised collar & round gold brooch clasp!
  b.lathe([
    [0.34, 0.58],
    [0.31, 0.68],
    [0.24, 0.78],
    [0.14, 0.86],
    [0.13, 0.94],
    [0.09, 0.95],
  ], 0, 0, 0.03, {n: 14, s: [1.05, 1.0, 1.16], c: [CAPE_DARK, CAPE]})
  // Round gold brooch clasp at the front throat
  b.ball(0.052, 0.04, 0.77, -0.22, {c: GOLD, detail: 1})

  // 5. Slender olive neck rising to the wide flat saucer/plate-like head (y = 0.84..1.20)
  limb(b, [
    [0.0, 0.82, 0.0],
    [-0.01, 0.99, -0.02],
    [-0.02, 1.16, -0.03],
  ], [0.068, 0.04, 0.046], {n: 8, c: [SKIN_DARK, SKIN_LIGHT]})

  // Wide flat plate-like alien head tilted slightly up toward the petals!
  b.at(-0.02, 1.2, -0.04, 0, () => {
    b.lathe([
      [0.0, -0.032],
      [0.17, -0.02],
      [0.24, 0.005],
      [0.22, 0.038],
      [0.13, 0.052],
      [0, 0.056],
    ], 0, 0, 0, {n: 14, s: [1.06, 1.0, 0.82], rx: -0.1, c: [SKIN, SKIN_LIGHT]})

    // TWO brass-rimmed glass lenses of dramatically DIFFERENT sizes perched on top!
    // Big left lens (-x)
    b.cyl(0.098, 0.062, -0.082, 0.095, -0.03, {n: 12, rx: PI / 2 - 0.14, c: BRASS})
    b.ball(0.082, -0.082, 0.095, -0.048, {c: LENS_GLASS, s: [1.0, 1.0, 0.55], detail: 1})
    b.ball(0.026, -0.058, 0.115, -0.094, {c: '#ffffff', detail: 0})
    // Smaller right lens (+x)
    b.cyl(0.052, 0.042, 0.082, 0.08, -0.04, {n: 10, rx: PI / 2 - 0.14, c: BRASS})
    b.ball(0.042, 0.082, 0.08, -0.052, {c: LENS_GLASS, s: [1.0, 1.0, 0.55], detail: 1})
    b.ball(0.014, 0.092, 0.092, -0.078, {c: '#ffffff', detail: 0})

    // Small focused piper mouth on the front rim of the plate head
    b.box(0.06, 0.018, 0.018, 0.01, 0.004, -0.185, {rz: 0.15, c: TIP_DARK})
  })

  // 6. Slender arms with plum cuffs: right arm (-x) holds flute, left arm (+x) catches petals!
  limb(b, [
    [-0.18, 0.78, -0.02],
    [-0.08, 0.76, -0.22],
    [0.08, 0.86, -0.28],
  ], [0.042, 0.034, 0.032], {n: 6, c: SKIN_LIGHT})
  cuff(b, 0.04, 0.83, -0.26, 0.048, 0.065, {c: CAPE})
  b.ball(0.042, 0.1, 0.88, -0.29, {c: SKIN_LIGHT, detail: 0})

  limb(b, [
    [0.2, 0.75, 0.0],
    [0.34, 0.68, -0.08],
    [0.44, 0.75, -0.16],
  ], [0.042, 0.034, 0.032], {n: 6, c: SKIN_LIGHT})
  cuff(b, 0.39, 0.71, -0.12, 0.048, 0.065, {c: CAPE})
  b.ball(0.048, 0.46, 0.76, -0.17, {c: SKIN_LIGHT, s: [1.2, 0.55, 1.1], detail: 0})
  for (const dz of [-0.03, 0, 0.03]) {
    b.cyl(0.01, 0.045, 0.51, 0.78, -0.17 + dz, {r2: 0.004, n: 4, rz: -0.9, c: TIP_DARK})
  }

  // 7. Slender wooden flute angled up from the piper's hand (+x)
  limb(b, [
    [0.06, 0.84, -0.3],
    [0.18, 1.08, -0.26],
    [0.3, 1.32, -0.22],
  ], [0.02, 0.02, 0.018], {n: 6, c: FLUTE})
  for (let i = 0; i < 4; i++) {
    const t = 0.25 + i * 0.18
    b.box(0.012, 0.012, 0.026, 0.06 + t * 0.24, 0.84 + t * 0.48, -0.3 + t * 0.08, {c: TIP_DARK})
  }

  // 8. Swirling stream of 11 large pink petals starting at the flute and arching over the head & down to the open palm!
  const petals = [
    [0.28, 1.24, -0.2, 0.43, 1.16, -0.16],
    [0.42, 1.1, -0.14, 0.56, 0.98, -0.1],
    [0.54, 0.94, -0.12, 0.46, 0.82, -0.16],
    [0.44, 0.82, -0.16, 0.5, 0.79, -0.18],
    [0.32, 1.34, -0.2, 0.45, 1.44, -0.16],
    [0.4, 1.46, -0.16, 0.26, 1.55, -0.12],
    [0.22, 1.55, -0.12, 0.07, 1.59, -0.08],
    [0.05, 1.59, -0.08, -0.11, 1.57, -0.06],
    [-0.13, 1.56, -0.06, -0.28, 1.5, -0.04],
    [0.16, 1.2, -0.22, 0.31, 1.27, -0.18],
    [0.36, 1.06, -0.18, 0.49, 1.14, -0.14],
  ]
  petals.forEach(([x0, y0, z0, x1, y1, z1], i) => {
    leaf(b, [x0, y0, z0], [x1, y1, z1], 0.105, {c: i % 2 === 0 ? PETAL_A : PETAL_B, sag: -0.032})
  })
}
