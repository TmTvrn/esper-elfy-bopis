import {limb} from 'parts'

const PINK = '#f76d8d'
const PINK_DARK = '#d1496b'
const HI = '#ffe0e8'
const STRING = '#f7f1e1'
const STAR = '#f2bf38'
const STAR_SH = '#c7931c'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // === FIVE-POINTED STAR WEIGHT (floor at y = 0.00) ===
  const starN = 10
  const starTop = [0, 0.075, 0]
  const starBot = [0, 0.0, 0]
  for (let i = 0; i < starN; i++) {
    const a0 = (i / starN) * Math.PI * 2 - Math.PI / 2
    const a1 = ((i + 1) / starN) * Math.PI * 2 - Math.PI / 2
    const r0 = i % 2 === 0 ? 0.145 : 0.068
    const r1 = (i + 1) % 2 === 0 ? 0.145 : 0.068
    const t0 = [Math.cos(a0) * r0, 0.048, Math.sin(a0) * r0]
    const t1 = [Math.cos(a1) * r1, 0.048, Math.sin(a1) * r1]
    const b0 = [Math.cos(a0) * r0, 0.0, Math.sin(a0) * r0]
    const b1 = [Math.cos(a1) * r1, 0.0, Math.sin(a1) * r1]
    const col = i % 2 === 0 ? STAR : STAR_SH
    b.tri(starTop, t1, t0, {c: col})
    quad(b, t0, t1, b1, b0, STAR_SH)
    b.tri(starBot, b0, b1, {c: STAR_SH})
  }

  // === GENTLY CURLED RIBBON STRING ===
  limb(b, [
    [0.0, 0.065, 0.0],
    [0.032, 0.24, -0.022],
    [-0.026, 0.44, -0.030],
    [0.028, 0.64, 0.018],
    [-0.018, 0.82, 0.012],
    [0.008, 0.93, -0.006],
    [0.0, 1.00, 0.0],
  ], [0.009, 0.008, 0.008, 0.008, 0.008, 0.008, 0.009], {n: 4, c: STRING})

  // === BALLOON KNOT ===
  b.cyl(0.034, 0.046, 0, 1.012, 0, {r2: 0.014, n: 6, c: PINK_DARK})
  b.box(0.034, 0.015, 0.034, 0, 1.032, 0, {c: STRING})

  // === TEARDROP-SHAPED BALLOON WITH ONE LONG HIGHLIGHT AS TWO PALE FACES ===
  const segs = 10
  const rings = [
    [1.035, 0.022],
    [1.11, 0.120],
    [1.24, 0.208],
    [1.41, 0.258],
    [1.55, 0.228],
    [1.64, 0.130],
  ]
  const topApex = [0, 1.67, 0]
  const botApex = [0, 1.02, 0]

  const ringPts = rings.map(([y, r]) =>
    Array.from({length: segs}, (_, i) => {
      const a = (i / segs) * Math.PI * 2
      return [Math.cos(a) * r, y, Math.sin(a) * r]
    })
  )

  for (let i = 0; i < segs; i++) {
    const ni = (i + 1) % segs
    // Bottom cap (facing downward)
    b.tri(botApex, ringPts[0][i], ringPts[0][ni], {c: PINK_DARK})
    // Side bands (facing outward!)
    for (let j = 0; j < rings.length - 1; j++) {
      // One long highlight as two pale faces on the front-left upper shoulder (column i = 6, bands j = 3 and j = 4)
      const isHighlight = i === 6 && (j === 3 || j === 4)
      const col = isHighlight ? HI : j === 0 ? PINK_DARK : PINK
      const p00 = ringPts[j][i], p10 = ringPts[j][ni]
      const p01 = ringPts[j + 1][i], p11 = ringPts[j + 1][ni]
      quad(b, p00, p10, p11, p01, col)
    }
    // Top cap (facing upward!)
    b.tri(topApex, ringPts[rings.length - 1][ni], ringPts[rings.length - 1][i], {c: PINK})
  }
}
