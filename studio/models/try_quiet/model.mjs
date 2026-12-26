// Try-it: Pebble bowl (try_quiet) — attentive, serene lavender stacked-stone alien creature holding a zen pebble basin.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const STONE = '#a896c8',
  STONE_LT = '#cfc2e6',
  STONE_DK = '#6e5c92',
  MOON = '#ffe89c',
  BOWL = '#e6ddf4',
  PEBBLE_A = '#78c4c0',
  PEBBLE_B = '#f2b884',
  FLOOR = '#6c5c8a',
  INK = '#221c34',
  WHITE = '#fffaf0',
  BLUSH = '#e8a2c8'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.22)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(p, s, r, {c: MOON, glow: true})
    b.tri(p, r, q, {c: MOON, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: STONE_LT})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: STONE_DK})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: STONE_DK})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: MOON, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.56, -0.28, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.56, -0.30, {c: STONE_DK})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.28, gy, -0.10], [0.28, gy + 0.02, -0.26]], 0.018, {n: 5, c: STONE_LT})
    b.ball(0.042, 0.28, gy + 0.03, -0.28, {c: PEBBLE_A, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Stacked zen-stone cairn torso planted solidly on mat
      b.lathe([
        [0.01, 0.01], [0.32, 0.02], [0.34, 0.18], [0.28, 0.34],
        [0.32, 0.52], [0.28, 0.72], [0.22, 0.96], [0.16, 1.12], [0.01, 1.14],
      ], 0, 0, 0.02, {n: 10, c: [STONE_DK, STONE, STONE_LT]})
      // Smooth wide pebble bowl cradled in front of belly
      b.lathe([
        [0.01, 0.72], [0.20, 0.74], [0.28, 0.84], [0.26, 0.86], [0.18, 0.78], [0.01, 0.77],
      ], 0, 0, -0.14, {n: 10, c: BOWL})
      // Arms gently hugging the pebble bowl
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.24, 0.90, 0.02], [s * 0.28, 0.82, -0.12], [s * 0.20, 0.80, -0.22]], [0.048, 0.042, 0.036], {n: 6, c: STONE_LT})
      }

      // Smooth serene alien head with glowing crescent moon crest (reaches ~1.56 m)
      const hy = 1.24
      b.ball(0.19, 0, hy, 0, {c: [STONE, STONE_LT], s: [1.08, 0.96, 0.96], detail: 1})
      b.ring(0.10, 0.022, 0, hy + 0.22, 0, {n: 10, m: 4, arc: PI * 1.35, rz: 0.6, c: MOON, glow: true})

      // ATTENTIVE / SERENE EXPRESSION: peaceful curved resting eyes, soft blush, tiny tranquil smile!
      for (const s of [-1, 1]) {
        const ex = s * 0.072, ey = hy + 0.018, ez = -0.178
        // Calm gentle curved eyelids (serene & meditative, zero frown!)
        b.bar([
          [ex - 0.04, ey + 0.008, ez],
          [ex, ey - 0.012, ez - 0.012],
          [ex + 0.04, ey + 0.008, ez],
        ], 0.011, {n: 4, seg: 5, c: INK})
        b.ball(0.028, s * 0.114, hy - 0.028, -0.16, {c: BLUSH, detail: 0, s: [1.1, 0.7, 0.4]})
      }
      // Tiny tranquil upward smile
      b.bar([
        [-0.038, hy - 0.048, -0.18],
        [0, hy - 0.064, -0.19],
        [0.038, hy - 0.048, -0.18],
      ], 0.009, {n: 4, seg: 4, c: INK})
    },
  },
  move: {
    pivot: [0, 0.80, -0.14],
    build(b) {
      // Smooth colorful zen pebbles resting & rocking inside the basin
      b.ball(0.065, -0.07, 0.82, -0.14, {c: PEBBLE_A, s: [1.1, 0.65, 0.95], detail: 1})
      b.ball(0.058, 0.07, 0.81, -0.16, {c: PEBBLE_B, s: [1.05, 0.6, 0.9], detail: 1})
      b.ball(0.048, 0.0, 0.86, -0.12, {c: MOON, glow: true, s: [1.0, 0.7, 0.9], detail: 1})
    },
  },
}
