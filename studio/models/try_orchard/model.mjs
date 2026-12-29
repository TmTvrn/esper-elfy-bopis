// Try-it: Sleepy bud (try_orchard) — cozy smiling botanical green alien creature with sunny blooming petal crown.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const STEM = '#428e50',
  STEM_LT = '#6ec26e',
  LEAF = '#9ae064',
  PETAL = '#ffd648',
  PETAL_HI = '#fff098',
  FLOOR = '#5c8256',
  INK = '#1e2c20',
  WHITE = '#fffaf0',
  BLUSH = '#f69e82'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.18)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(p, s, r, {c: PETAL, glow: true})
    b.tri(p, r, q, {c: PETAL, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: '#8ab886'})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: shaded(STEM, 0.2)})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: shaded(STEM, 0.2)})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: PETAL, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.60, -0.24, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.60, -0.26, {c: STEM})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.22, gy, -0.10], [0.22, gy + 0.02, -0.24]], 0.018, {n: 5, c: '#8ab886'})
    b.ball(0.042, 0.22, gy + 0.03, -0.26, {c: PETAL, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Rooted botanical stem-body with leafy side fronds
      b.lathe([
        [0.01, 0.01], [0.26, 0.02], [0.20, 0.18], [0.18, 0.58],
        [0.21, 0.96], [0.17, 1.18], [0.01, 1.22],
      ], 0, 0, 0, {n: 10, c: [STEM, STEM_LT]})
      for (const s of [-1, 1]) {
        for (const ly of [0.36, 0.68, 0.96]) {
          b.slab([[0, 0], [s * 0.16, 0.06], [s * 0.22, 0], [s * 0.14, -0.05]], 0.022, s * 0.15, ly, 0.02, {c: LEAF})
        }
      }
      // Cute bud-head nestled in sepal collar
      const hy = 1.24
      b.ball(0.20, 0, hy, 0, {c: [STEM_LT, LEAF], s: [1.05, 0.98, 0.96], detail: 1})

      // COZY SLEEPY-SWEET SMILE: drowsy-happy curved eyes with sunny golden upper lids, rosy cheeks, warm contented smile!
      for (const s of [-1, 1]) {
        const ex = s * 0.072, ey = hy + 0.015, ez = -0.184
        b.ball(0.04, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 0.85, 0.6]})
        b.ball(0.022, ex, ey - 0.008, ez - 0.02, {c: INK, detail: 0})
        // Cozy droopy-happy sunny golden eyelids (warm & sleepy, zero frown!)
        b.ball(0.045, ex, ey + 0.016, ez - 0.006, {c: PETAL, detail: 0, s: [1.08, 0.58, 0.8]})
        b.ball(0.028, s * 0.115, hy - 0.036, -0.165, {c: BLUSH, detail: 0, s: [1.1, 0.72, 0.45]})
      }
      // Cozy contented upward smile
      b.bar([
        [-0.048, hy - 0.048, -0.186],
        [0, hy - 0.072, -0.198],
        [0.048, hy - 0.048, -0.186],
      ], 0.01, {n: 4, seg: 5, c: INK})
    },
  },
  move: {
    pivot: [0, 1.40, 0],
    build(b) {
      // Sunny blooming flower-bud petals crowning the head (reaches ~1.56 m)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2
        b.slab([[0, 0], [0.07, 0.09], [0, 0.18], [-0.07, 0.09]], 0.025, cos(a) * 0.09, 1.38, sin(a) * 0.09, {
          c: i % 2 === 0 ? PETAL : PETAL_HI, ry: -a + PI / 2, rx: 0.35,
        })
      }
      b.ball(0.068, 0, 1.44, 0, {c: '#ffae28', glow: true, detail: 0})
    },
  },
}
