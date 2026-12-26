// Try-it: Show turntable (try_vault) — awestruck emerald-green showcase alien creature with overhead brass arch & spinning jewel turntable.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#2e7d52',
  BODY_LT = '#4ead74',
  VELVET = '#18442e',
  BRASS = '#e6b446',
  GEM = '#68f0ff',
  GEM_B = '#ff7ad8',
  FLOOR = '#3c6a52',
  INK = '#14241c',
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
  ], 0.03, {n: 6, seg: 20, c: BRASS})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: VELVET})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: VELVET})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: GEM, glow: true, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.56, -0.28, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.56, -0.30, {c: BODY})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.32, gy, -0.10], [0.32, gy + 0.02, -0.26]], 0.018, {n: 5, c: BRASS})
    b.ball(0.042, 0.32, gy + 0.03, -0.28, {c: GEM, glow: true, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Sturdy collector-cabinet feet & pedestal body
      for (const s of [-1, 1]) {
        b.box(0.15, 0.07, 0.22, s * 0.18, 0.035, -0.04, {c: BRASS})
        limb(b, [[s * 0.18, 0.06, -0.02], [s * 0.18, 0.30, 0]], [0.06, 0.072], {n: 6, c: VELVET})
      }
      b.lathe([
        [0.01, 0.26], [0.28, 0.28], [0.32, 0.60], [0.30, 0.96],
        [0.28, 1.08], [0.01, 1.10],
      ], 0, 0, 0, {n: 10, c: [VELVET, BODY, BODY_LT], s: [1.08, 1, 0.94]})
      // Brass cabinet trim bands & back vault seal
      b.ring(0.30, 0.02, 0, 1.06, 0, {n: 12, m: 4, rx: PI / 2, c: BRASS})
      b.ring(0.13, 0.022, 0, 0.72, 0.29, {n: 10, m: 4, c: BRASS})
      b.cyl(0.10, 0.03, 0, 0.72, 0.28, {n: 10, rx: PI / 2, c: VELVET})

      // AWESTRUCK EXPRESSION on the emerald vault creature's front (y ≈ 0.84): wide starry eyes, raised brows, amazed "o" mouth!
      const fy = 0.84
      for (const s of [-1, 1]) {
        const ex = s * 0.10, ey = fy + 0.03, ez = -0.285
        b.ball(0.052, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1.1, 0.65]})
        b.ball(0.03, ex, ey, ez - 0.026, {c: INK, detail: 0})
        b.box(0.016, 0.016, 0.008, ex + 0.014, ey + 0.015, ez - 0.046, {c: WHITE, glow: true})
        b.box(0.01, 0.01, 0.008, ex - 0.012, ey - 0.012, ez - 0.046, {c: GEM, glow: true})
        // High amazed brows
        b.bar([
          [ex - 0.036, ey + 0.06, ez - 0.01],
          [ex, ey + 0.078, ez - 0.016],
          [ex + 0.036, ey + 0.06, ez - 0.01],
        ], 0.008, {n: 4, seg: 4, c: BRASS})
        b.ball(0.028, s * 0.145, fy - 0.022, -0.265, {c: BLUSH, detail: 0, s: [1.1, 0.7, 0.4]})
      }
      // Delighted awestruck "o" mouth
      b.ring(0.03, 0.01, 0, fy - 0.054, -0.292, {n: 8, m: 4, c: GEM_B})
      b.ball(0.022, 0, fy - 0.054, -0.285, {c: INK, detail: 0})

      // Overhead brass showcase dome arch framing the turntable (reaches ~1.58 m)
      b.bar([
        [-0.30, 1.06, 0], [-0.28, 1.44, 0], [0, 1.56, 0], [0.28, 1.44, 0], [0.30, 1.06, 0],
      ], 0.024, {n: 6, seg: 16, c: BRASS})
      b.ball(0.038, 0, 1.56, 0, {c: GEM, glow: true, detail: 0})
    },
  },
  move: {
    pivot: [0, 1.12, 0],
    build(b) {
      // Spinning velvet showcase turntable with glowing faceted collector's gem
      b.cyl(0.22, 0.05, 0, 1.12, 0, {n: 12, c: BRASS})
      b.cyl(0.19, 0.03, 0, 1.15, 0, {n: 12, c: VELVET})
      b.lathe([[0.001, 1.17], [0.11, 1.30], [0.07, 1.40], [0.001, 1.44]], 0, 0, 0, {n: 6, c: GEM, glow: true})
      b.ring(0.13, 0.012, 0, 1.30, 0, {n: 10, m: 4, rx: 0.4, c: GEM_B})
    },
  },
}
