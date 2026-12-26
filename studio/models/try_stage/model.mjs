// Try-it: Toy stage (try_stage) — excited, beaming royal magenta mini proscenium stage with joyful green alien puppet performer.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const FRAME = '#9c2c72',
  FRAME_LT = '#cc489a',
  VELVET = '#52143e',
  GOLD = '#ffd448',
  PUPPET = '#58c86c',
  PUPPET_LT = '#88e894',
  FLOOR = '#683062',
  INK = '#1a1026',
  WHITE = '#fffaf0',
  BLUSH = '#ff90a8'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.2)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(p, s, r, {c: GOLD, glow: true})
    b.tri(p, r, q, {c: GOLD, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: '#e48cc0'})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: VELVET})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: VELVET})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: GOLD, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.56, -0.22, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.56, -0.24, {c: FRAME})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.36, gy, -0.06], [0.36, gy + 0.02, -0.22]], 0.018, {n: 5, c: GOLD})
    b.ball(0.042, 0.36, gy + 0.03, -0.24, {c: GOLD, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Stage legs & boots planted solidly on mat
      for (const s of [-1, 1]) {
        b.box(0.14, 0.07, 0.22, s * 0.18, 0.035, -0.04, {c: INK})
        limb(b, [[s * 0.18, 0.06, -0.02], [s * 0.18, 0.72, 0]], [0.055, 0.06], {n: 6, c: VELVET})
      }
      // Mini proscenium theater box frame (y = 0.72..1.52)
      b.box(0.74, 0.09, 0.26, 0, 0.75, 0, {c: FRAME})
      b.box(0.74, 0.12, 0.26, 0, 1.48, 0, {c: FRAME_LT})
      for (const s of [-1, 1]) {
        b.box(0.11, 0.72, 0.26, s * 0.315, 1.12, 0, {c: FRAME})
        // Draped side curtains
        b.cyl(0.055, 0.64, s * 0.24, 1.12, -0.08, {n: 6, c: FRAME_LT})
      }
      // Dark velvet stage backdrop + back star emblem
      b.box(0.62, 0.72, 0.06, 0, 1.12, 0.10, {c: VELVET})
      b.ball(0.07, 0, 1.14, 0.15, {c: GOLD, glow: true, detail: 0})
      // Row of glowing marquee footlights & top marquee bulbs (reaches ~1.58 m)
      for (let i = -2; i <= 2; i++) {
        b.ball(0.026, i * 0.14, 1.56, -0.09, {c: GOLD, glow: true, detail: 0})
        b.ball(0.02, i * 0.14, 0.77, -0.13, {c: GOLD, glow: true, detail: 0})
      }
    },
  },
  move: {
    pivot: [0, 0.80, -0.02],
    build(b) {
      // EXCITED / BEAMING green alien puppet performer center-stage!
      b.lathe([
        [0.01, 0.79], [0.13, 0.80], [0.15, 1.00], [0.13, 1.24], [0.01, 1.28],
      ], 0, 0, -0.02, {n: 10, c: [PUPPET, PUPPET_LT]})
      // Cute puppet star hat
      b.cyl(0.06, 0.10, 0, 1.32, -0.02, {r2: 0.012, n: 6, c: GOLD})
      b.ball(0.032, 0, 1.38, -0.02, {c: '#fff088', glow: true, detail: 0})
      // Puppet waving arms raised in joy
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.13, 1.02, -0.02], [s * 0.20, 1.16, -0.06]], [0.032, 0.026], {n: 5, c: PUPPET_LT})
      }
      // BEAMING JOYFUL PUPPET FACE: big sparkling eyes, rosy cheeks, huge beaming open grin!
      const py = 1.14
      for (const s of [-1, 1]) {
        const ex = s * 0.054, ey = py + 0.02, ez = -0.145
        b.ball(0.036, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1.08, 0.65]})
        b.ball(0.02, ex, ey, ez - 0.018, {c: INK, detail: 0})
        b.box(0.012, 0.012, 0.008, ex + 0.01, ey + 0.01, ez - 0.034, {c: WHITE, glow: true})
        b.ball(0.022, s * 0.088, py - 0.022, -0.135, {c: BLUSH, detail: 0, s: [1.1, 0.7, 0.4]})
      }
      b.slab([[-0.05, 0], [0.05, 0], [0.038, -0.044], [0, -0.056], [-0.038, -0.044]], 0.02, 0, py - 0.026, -0.148, {c: INK})
      b.box(0.072, 0.015, 0.014, 0, py - 0.034, -0.158, {c: WHITE})
    },
  },
}
