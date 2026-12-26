// Try-it: Marble drop (try_midway) — excited, beaming magenta carnival creature with zig-zag marble track belly.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#c43a8c',
  BODY_LT = '#e866b4',
  BELLY = '#241838',
  RAIL = '#f4a2c8',
  GOLD = '#ffd248',
  CYAN = '#48e8ff',
  FLOOR = '#663464',
  INK = '#1a102a',
  WHITE = '#fffaf0'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.2)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(p, s, r, {c: GOLD, glow: true})
    b.tri(p, r, q, {c: GOLD, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: RAIL})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: shaded(BODY, 0.2)})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: shaded(BODY, 0.2)})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: GOLD, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.58, -0.26, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.58, -0.28, {c: BODY})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.32, gy, -0.10], [0.32, gy + 0.02, -0.25]], 0.018, {n: 5, c: GOLD})
    b.ball(0.042, 0.32, gy + 0.03, -0.27, {c: CYAN, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      for (const s of [-1, 1]) {
        b.box(0.14, 0.07, 0.22, s * 0.16, 0.035, -0.04, {c: INK})
        limb(b, [[s * 0.16, 0.06, -0.02], [s * 0.15, 0.36, 0]], [0.06, 0.07], {n: 6, c: BODY})
      }
      // Big round carnival-drum belly housing the marble-drop chute
      b.cyl(0.32, 0.24, 0, 0.78, 0, {n: 12, rx: PI / 2, c: [BODY, BODY_LT]})
      b.cyl(0.26, 0.06, 0, 0.78, -0.11, {n: 12, rx: PI / 2, c: BELLY})
      b.ring(0.28, 0.032, 0, 0.78, -0.13, {n: 12, m: 4, c: GOLD})
      // Zig-zag marble chute rails inside belly window
      b.bar([[-0.18, 0.92, -0.14], [0.16, 0.84, -0.14]], 0.016, {n: 5, c: GOLD})
      b.bar([[0.16, 0.78, -0.14], [-0.16, 0.70, -0.14]], 0.016, {n: 5, c: CYAN})
      b.bar([[-0.16, 0.64, -0.14], [0.14, 0.58, -0.14]], 0.016, {n: 5, c: GOLD})
      // Back carnival star emblem
      b.cyl(0.18, 0.04, 0, 0.78, 0.13, {n: 8, rx: PI / 2, c: GOLD})
      b.cyl(0.10, 0.05, 0, 0.78, 0.14, {n: 8, rx: PI / 2, c: CYAN, glow: true})

      // Cheerful arms raised at sides
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.28, 0.84, 0], [s * 0.40, 1.02, -0.02], [s * 0.38, 1.18, -0.04]], [0.05, 0.042, 0.036], {n: 6, c: BODY_LT})
        b.ball(0.045, s * 0.38, 1.20, -0.04, {c: GOLD, detail: 0})
      }

      // Perky carnival head perched on top of the marble drum (reaches ~1.58 m with crest)
      const hy = 1.26
      b.ball(0.19, 0, hy, 0, {c: [BODY, BODY_LT], s: [1.08, 0.96, 0.95], detail: 1})
      // Festive carnival crest tufts on top
      b.cyl(0.06, 0.14, 0, hy + 0.22, 0, {r2: 0.015, n: 6, c: GOLD})
      b.ball(0.038, 0, hy + 0.30, 0, {c: CYAN, glow: true, detail: 0})
      for (const s of [-1, 1]) {
        b.cyl(0.035, 0.10, s * 0.13, hy + 0.16, 0, {r2: 0.01, n: 5, rz: -s * 0.48, c: GOLD})
      }

      // EXCITED / BEAMING EXPRESSION: big sparkling wide eyes, raised happy brows, beaming open D-smile!
      for (const s of [-1, 1]) {
        const ex = s * 0.072, ey = hy + 0.028, ez = -0.172
        b.ball(0.048, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1.06, 0.65]})
        b.ball(0.026, ex, ey, ez - 0.026, {c: INK, detail: 0})
        b.box(0.015, 0.015, 0.008, ex + 0.014, ey + 0.014, ez - 0.045, {c: WHITE, glow: true})
        b.box(0.01, 0.01, 0.008, ex - 0.012, ey - 0.012, ez - 0.045, {c: CYAN, glow: true})
        // Raised excited cheerful brows
        b.bar([
          [ex - 0.035, ey + 0.056, ez - 0.012],
          [ex, ey + 0.074, ez - 0.018],
          [ex + 0.035, ey + 0.056, ez - 0.012],
        ], 0.008, {n: 4, seg: 4, c: GOLD})
      }
      // Big beaming open happy D-grin
      b.slab([[-0.062, 0], [0.062, 0], [0.048, -0.052], [0, -0.068], [-0.048, -0.052]], 0.025, 0, hy - 0.038, -0.178, {c: INK})
      b.box(0.09, 0.018, 0.016, 0, hy - 0.048, -0.19, {c: WHITE})
    },
  },
  move: {
    pivot: [0, 0.78, -0.14],
    build(b) {
      // Glowing carnival marbles rolling down the zig-zag track
      b.ball(0.04, -0.08, 0.90, -0.15, {c: CYAN, glow: true, detail: 1})
      b.ball(0.04, 0.06, 0.76, -0.15, {c: GOLD, glow: true, detail: 1})
      b.ball(0.04, -0.04, 0.62, -0.15, {c: '#ff70c8', glow: true, detail: 1})
    },
  },
}
