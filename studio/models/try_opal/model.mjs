// Try-it: Light prism (try_opal) — awestruck indigo-and-coral alien creature cradling a glowing rainbow prism.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#344088',
  BODY_LT = '#5464b8',
  CORAL = '#ea6c42',
  GOLD = '#f4c852',
  PRISM = '#92f4ff',
  PINK = '#ff9ae0',
  FLOOR = '#9a5448',
  INK = '#161430',
  WHITE = '#fffaf0'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.16)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(p, s, r, {c: PRISM, glow: true})
    b.tri(p, r, q, {c: PRISM, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: CORAL})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: shaded(CORAL, 0.2)})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: shaded(CORAL, 0.2)})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: GOLD, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.56, -0.26, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.56, -0.28, {c: CORAL})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.28, gy, -0.10], [0.28, gy + 0.02, -0.25]], 0.018, {n: 5, c: GOLD})
    b.ball(0.042, 0.28, gy + 0.03, -0.27, {c: PRISM, glow: true, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Pedestal cloak-base standing firmly on mat
      b.lathe([
        [0.01, 0.01], [0.28, 0.02], [0.25, 0.26], [0.22, 0.62],
        [0.24, 0.88], [0.18, 1.06], [0.01, 1.08],
      ], 0, 0, 0.02, {n: 10, c: [BODY, BODY_LT]})
      // Coral shoulder mantle & back opal jewel clasp
      b.lathe([[0.25, 0.82], [0.27, 0.92], [0.20, 1.00]], 0, 0, 0.02, {n: 10, c: CORAL})
      b.ball(0.08, 0, 0.74, 0.24, {c: PRISM, glow: true, detail: 0})
      b.ring(0.10, 0.018, 0, 0.74, 0.23, {n: 8, m: 4, c: GOLD})

      // Faceted jewel-crowned alien head (reaches ~1.44 m with halo crest)
      const hy = 1.16
      b.ball(0.20, 0, hy, 0, {c: [BODY, BODY_LT], s: [1.08, 0.96, 0.95], detail: 1})
      // Radiant opal tiara crest
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.34
        b.cyl(0.022, 0.14 - Math.abs(i) * 0.015, sin(a) * 0.16, hy + 0.19 + cos(a) * 0.04, 0, {
          r2: 0.008, n: 5, rz: -a, c: i % 2 === 0 ? GOLD : PRISM, glow: i === 0,
        })
      }

      // AWESTRUCK EXPRESSION: huge starry wonder eyes with dual sparkles + delighted little "o" mouth!
      for (const s of [-1, 1]) {
        const ex = s * 0.075, ey = hy + 0.024, ez = -0.182
        b.ball(0.054, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1.12, 0.65]})
        b.ball(0.032, ex, ey, ez - 0.026, {c: INK, detail: 0})
        // Dual starry highlight glints for genuine wonder!
        b.box(0.017, 0.017, 0.009, ex + 0.014, ey + 0.016, ez - 0.048, {c: WHITE, glow: true})
        b.box(0.011, 0.011, 0.009, ex - 0.014, ey - 0.014, ez - 0.048, {c: PRISM, glow: true})
        // High amazed arched brows
        b.bar([
          [ex - 0.035, ey + 0.062, ez - 0.01],
          [ex, ey + 0.08, ez - 0.016],
          [ex + 0.035, ey + 0.062, ez - 0.01],
        ], 0.008, {n: 4, seg: 4, c: GOLD})
      }
      // Delighted little "o" mouth of awe
      b.ring(0.028, 0.01, 0, hy - 0.056, -0.192, {n: 8, m: 4, c: PINK})
      b.ball(0.022, 0, hy - 0.056, -0.185, {c: INK, detail: 0})

      // Arms cradling the glowing light prism in front of chest
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.23, 0.90, 0], [s * 0.26, 0.80, -0.16], [s * 0.14, 0.78, -0.24]], [0.048, 0.04, 0.034], {n: 6, c: CORAL})
      }
    },
  },
  move: {
    pivot: [0, 0.82, -0.24],
    build(b) {
      // Rotating glowing multi-facet opal light prism
      b.lathe([[0.001, -0.11], [0.10, 0], [0.001, 0.11]], 0, 0.82, -0.24, {n: 6, c: PRISM, glow: true})
      b.ring(0.13, 0.014, 0, 0.82, -0.24, {n: 10, m: 4, rx: 0.5, c: GOLD})
    },
  },
}
