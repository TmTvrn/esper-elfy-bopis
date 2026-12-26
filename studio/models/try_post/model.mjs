// Try-it: Parcel scale (try_post) — friendly smiling teal postal-scale alien creature with twin antennae and tipping brass balance beam.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#2e8d9c',
  BODY_LT = '#52b8c6',
  BELLY = '#d6f2f0',
  BRASS = '#e6b244',
  STEEL = '#8aa0b2',
  FLOOR = '#3b6a7c',
  INK = '#162230',
  WHITE = '#fffaf0',
  BLUSH = '#f69a88'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.22)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(p, s, r, {c: BRASS, glow: true})
    b.tri(p, r, q, {c: BRASS, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: STEEL})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: shaded(BODY, 0.25)})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: shaded(BODY, 0.25)})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: BRASS, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.60, -0.26, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.60, -0.28, {c: BODY})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.28, gy, -0.10], [0.28, gy + 0.02, -0.26]], 0.018, {n: 5, c: BRASS})
    b.ball(0.042, 0.28, gy + 0.03, -0.28, {c: BRASS, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Sturdy brass-shod alien feet & legs
      for (const s of [-1, 1]) {
        b.box(0.14, 0.07, 0.22, s * 0.18, 0.035, -0.04, {c: BRASS})
        limb(b, [[s * 0.18, 0.06, -0.02], [s * 0.16, 0.36, 0]], [0.06, 0.072], {n: 6, c: shaded(BODY, 0.12)})
      }
      // Rounded teal postal-scale torso with dial belly & back stamp crest
      b.lathe([
        [0.01, 0.28], [0.26, 0.30], [0.29, 0.58], [0.26, 0.86],
        [0.20, 1.02], [0.01, 1.05],
      ], 0, 0, 0, {n: 10, c: [BODY, BODY_LT], s: [1.06, 1, 0.94]})
      // Brass-rimmed weight dial on belly
      b.ring(0.14, 0.022, 0, 0.78, -0.24, {n: 10, m: 4, c: BRASS})
      b.cyl(0.13, 0.03, 0, 0.78, -0.23, {n: 10, rx: PI / 2, c: BELLY})
      b.box(0.02, 0.09, 0.02, 0.02, 0.81, -0.25, {c: '#d84038', rz: -0.4})
      // Back postal star badge
      b.cyl(0.12, 0.04, 0, 0.72, 0.26, {n: 8, rx: PI / 2, c: BRASS})

      // Cheerful head with bobbing twin brass antennae (reaches ~1.48 m)
      const hy = 1.12
      b.ball(0.20, 0, hy, 0, {c: [BODY, BODY_LT], s: [1.1, 0.94, 0.96], detail: 1})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.08, hy + 0.16, 0], [s * 0.16, hy + 0.30, -0.02]], 0.014, {n: 5, c: BRASS})
        b.ball(0.038, s * 0.17, hy + 0.32, -0.02, {c: '#ffe468', glow: true, detail: 0})
      }

      // FRIENDLY SMILE EXPRESSION: bright welcoming eyes, lifted cheerful brows, rosy cheeks, warm wide smile!
      for (const s of [-1, 1]) {
        const ex = s * 0.076, ey = hy + 0.022, ez = -0.184
        b.ball(0.046, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1.04, 0.65]})
        b.ball(0.025, ex, ey, ez - 0.025, {c: INK, detail: 0})
        b.box(0.014, 0.014, 0.008, ex + 0.013, ey + 0.013, ez - 0.044, {c: WHITE, glow: true})
        // Lifted friendly brows
        b.bar([
          [ex - 0.036, ey + 0.05, ez - 0.012],
          [ex, ey + 0.064, ez - 0.018],
          [ex + 0.036, ey + 0.05, ez - 0.012],
        ], 0.008, {n: 4, seg: 4, c: shaded(BODY, 0.25)})
        b.ball(0.028, s * 0.12, hy - 0.034, -0.168, {c: BLUSH, detail: 0, s: [1.1, 0.72, 0.42]})
      }
      // Warm friendly wide smile
      b.bar([
        [-0.062, hy - 0.044, -0.184],
        [-0.025, hy - 0.070, -0.198],
        [0.025, hy - 0.070, -0.198],
        [0.062, hy - 0.044, -0.184],
      ], 0.011, {n: 4, seg: 6, c: INK})

      // Arms reaching out to support the scale pivots
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.26, 0.84, 0], [s * 0.38, 0.88, -0.02]], [0.048, 0.04], {n: 6, c: BODY_LT})
      }
    },
  },
  move: {
    pivot: [0, 0.90, -0.02],
    build(b) {
      // Tipping brass postal balance beam with hanging parcel trays
      b.bar([[-0.42, 0.92, -0.02], [0.42, 0.88, -0.02]], 0.02, {n: 6, c: BRASS})
      for (const [x, y] of [[-0.40, 0.92], [0.40, 0.88]]) {
        b.bar([[x, y, -0.02], [x, y - 0.16, -0.02]], 0.008, {n: 4, c: STEEL})
        b.cyl(0.10, 0.025, x, y - 0.17, -0.02, {n: 8, c: BRASS})
      }
      // Cute wrapped parcel sitting on the left scale pan
      b.box(0.11, 0.09, 0.11, -0.40, 0.80, -0.02, {c: '#e47a44'})
      b.box(0.115, 0.022, 0.025, -0.40, 0.81, -0.02, {c: '#ffe478'})
    },
  },
}
