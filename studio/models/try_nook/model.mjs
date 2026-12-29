// Try-it: Flip book (try_nook) — cozy smiling leafy green alien creature holding an open storybook stand.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#449852',
  BODY_LT = '#6ec474',
  LEAF = '#9ae06c',
  BOOK = '#b83842',
  PAGE = '#fff6e0',
  WOOD = '#8a5c3a',
  FLOOR = '#4c7654',
  INK = '#1c2420',
  WHITE = '#fffaf0',
  BLUSH = '#f49a8e'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.18)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(p, s, r, {c: LEAF, glow: true})
    b.tri(p, r, q, {c: LEAF, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: '#a4b8a8'})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: shaded(BODY, 0.25)})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: shaded(BODY, 0.25)})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: BOOK, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.58, -0.28, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.58, -0.30, {c: BOOK})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.28, gy, -0.12], [0.28, gy + 0.02, -0.26]], 0.018, {n: 5, c: WOOD})
    b.ball(0.042, 0.28, gy + 0.03, -0.28, {c: BOOK, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Sturdy cozy base & little feet
      for (const s of [-1, 1]) {
        b.box(0.15, 0.07, 0.22, s * 0.16, 0.035, -0.04, {c: WOOD})
      }
      b.lathe([
        [0.01, 0.06], [0.26, 0.08], [0.28, 0.36], [0.24, 0.72],
        [0.21, 1.05], [0.16, 1.24], [0.01, 1.28],
      ], 0, 0, 0.02, {n: 10, c: [BODY, BODY_LT], s: [1.05, 1, 0.92]})
      // Cozy red book-satchel strapped across the back
      b.box(0.28, 0.34, 0.12, 0, 0.68, 0.22, {c: BOOK})
      b.box(0.24, 0.05, 0.14, 0, 0.80, 0.22, {c: PAGE})

      // Cute sprouting leaf crown on top of head (reaches ~1.58 m)
      const hy = 1.24
      b.ball(0.20, 0, hy, 0, {c: [BODY, BODY_LT], s: [1.1, 0.95, 0.96], detail: 1})
      b.bar([[0, hy + 0.16, 0], [0, hy + 0.28, 0.02]], 0.02, {n: 5, c: BODY})
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.14, 0.08], [s * 0.22, 0.02], [s * 0.12, -0.06]], 0.024, 0, hy + 0.26, 0.02, {c: LEAF})
      }

      // COZY SMILE EXPRESSION: warm happy curved half-moon smiling eyes, rosy cheeks, sweet cozy smile!
      for (const s of [-1, 1]) {
        const ex = s * 0.075, ey = hy + 0.02, ez = -0.188
        // Happy upward-curved smiling eyes (cozy storybook warmth!)
        b.bar([
          [ex - 0.042, ey - 0.012, ez],
          [ex, ey + 0.022, ez - 0.014],
          [ex + 0.042, ey - 0.012, ez],
        ], 0.013, {n: 5, seg: 5, c: INK})
        b.ball(0.03, s * 0.118, hy - 0.032, -0.168, {c: BLUSH, detail: 0, s: [1.1, 0.72, 0.45]})
      }
      // Sweet cozy upward smile
      b.bar([
        [-0.052, hy - 0.046, -0.188],
        [0, hy - 0.074, -0.202],
        [0.052, hy - 0.046, -0.188],
      ], 0.011, {n: 4, seg: 5, c: INK})

      // Arms cradling the open flip-book lectern in front
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.22, 0.92, 0], [s * 0.26, 0.84, -0.14], [s * 0.18, 0.82, -0.22]], [0.048, 0.042, 0.036], {n: 6, c: BODY_LT})
      }
      // Open red book cover resting on arms
      b.box(0.42, 0.04, 0.26, 0, 0.80, -0.24, {c: BOOK, rx: 0.35})
      b.box(0.38, 0.03, 0.22, 0, 0.82, -0.24, {c: PAGE, rx: 0.35})
    },
  },
  move: {
    pivot: [0, 0.84, -0.24],
    build(b) {
      // Turning flip-book page in motion
      b.box(0.18, 0.20, 0.015, 0.08, 0.93, -0.24, {c: PAGE, rz: -0.28})
      b.box(0.12, 0.08, 0.02, 0.08, 0.94, -0.25, {c: LEAF, rz: -0.28})
    },
  },
}
