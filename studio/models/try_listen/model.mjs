// Try-it: Chime bars (try_listen) — attentive, serene acoustic green alien creature under a curved chime arch.
import {limb} from 'parts'
import {mix, sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#4a9e6c',
  BODY_LT = '#72c890',
  BELLY = '#cdecd4',
  METAL = '#c8d4dc',
  METAL_DK = '#6e7c8a',
  ACCENT = '#f2b844',
  CHIME = '#8ae4f0',
  FLOOR = '#567c6a',
  INK = '#1e2436',
  WHITE = '#fffaf0',
  BLUSH = '#f0948c'

function baseStand(b) {
  // Round floor mat (r = 0.72, z = -0.14) with glowing rim and alien footprints
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.18)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(p, s, r, {c: CHIME, glow: true})
    b.tri(p, r, q, {c: CHIME, glow: true})
  }
  // Curved waiting rail behind creature
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: METAL})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: METAL_DK})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: METAL_DK})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: ACCENT, detail: 0})
  }
  // Verb plate & two grips (0.93 m & 0.68 m)
  b.box(0.42, 0.13, 0.04, 0, 0.62, -0.25, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.62, -0.27, {c: BODY})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.22, gy, -0.14], [0.22, gy + 0.02, -0.28]], 0.018, {n: 5, c: METAL})
    b.ball(0.042, 0.22, gy + 0.03, -0.30, {c: ACCENT, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Sturdy alien feet & legs planted firmly on mat
      for (const s of [-1, 1]) {
        b.box(0.14, 0.07, 0.22, s * 0.16, 0.035, -0.04, {c: shaded(BODY, 0.2)})
        limb(b, [[s * 0.16, 0.06, -0.02], [s * 0.15, 0.34, 0]], [0.065, 0.075], {n: 6, c: BODY})
      }
      // Plump pear-shaped acoustic creature torso
      b.lathe([
        [0.01, 0.26], [0.24, 0.28], [0.27, 0.52], [0.24, 0.78],
        [0.19, 0.96], [0.16, 1.06], [0.01, 1.08],
      ], 0, 0, 0, {n: 10, c: [BODY, BODY_LT], s: [1.05, 1, 0.92]})
      // Soft cream acoustic belly resonator & back shell detail
      b.ball(0.17, 0, 0.56, -0.13, {c: BELLY, s: [0.95, 1.15, 0.55], detail: 1})
      b.box(0.22, 0.34, 0.12, 0, 0.64, 0.19, {c: shaded(BODY, 0.15)})
      b.cyl(0.07, 0.04, 0, 0.64, 0.26, {n: 8, rx: PI / 2, c: ACCENT})

      // Rounded friendly head with large perked acoustic listening ears
      const hy = 1.04
      b.ball(0.20, 0, hy, -0.01, {c: [BODY, BODY_LT], s: [1.08, 0.94, 0.96], detail: 1})
      for (const s of [-1, 1]) {
        // Perked cup-like alien listening ears
        b.lathe([[0.03, 0], [0.08, 0.08], [0.10, 0.17], [0.01, 0.19]], s * 0.22, hy + 0.03, -0.01, {
          n: 7, c: [BODY, BODY_LT], rz: -s * 0.85,
        })
        b.ball(0.055, s * 0.27, hy + 0.08, -0.04, {c: BELLY, detail: 0, s: [0.6, 0.9, 0.6]})
      }

      // ATTENTIVE / SERENE EXPRESSION: calm luminous eyes with gentle curved upper lids, rosy cheeks, serene smile
      for (const s of [-1, 1]) {
        const ex = s * 0.078, ey = hy + 0.02, ez = -0.185
        b.ball(0.044, ex, ey, ez, {c: WHITE, detail: 1, s: [1, 1, 0.65]})
        b.ball(0.025, ex, ey - 0.004, ez - 0.024, {c: INK, detail: 0})
        b.box(0.012, 0.012, 0.008, ex + 0.012, ey + 0.012, ez - 0.042, {c: WHITE, glow: true})
        // Soft curved attentive upper eyelid (calm, NOT frowning!)
        b.bar([
          [ex - 0.042, ey + 0.026, ez - 0.024],
          [ex, ey + 0.044, ez - 0.032],
          [ex + 0.042, ey + 0.026, ez - 0.024],
        ], 0.009, {n: 4, seg: 4, c: shaded(BODY, 0.22)})
        // Warm rosy cheek dot
        b.ball(0.026, s * 0.12, hy - 0.035, -0.165, {c: BLUSH, detail: 0, s: [1.1, 0.7, 0.4]})
      }
      // Gentle serene closed-lip smile
      b.bar([
        [-0.048, hy - 0.052, -0.188],
        [0, hy - 0.072, -0.202],
        [0.048, hy - 0.052, -0.188],
      ], 0.009, {n: 4, seg: 5, c: INK})

      // Raised arms holding the curved overhead chime arch
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.21, 0.84, 0], [s * 0.34, 1.06, -0.02], [s * 0.34, 1.24, -0.02]], [0.05, 0.042, 0.038], {n: 6, c: BODY_LT})
        b.ball(0.044, s * 0.34, 1.25, -0.02, {c: BELLY, detail: 0})
      }
      // Curved chime arch overhead (reaches ~1.58 m)
      b.bar([
        [-0.36, 1.22, -0.02], [-0.30, 1.46, -0.02], [0, 1.56, -0.02], [0.30, 1.46, -0.02], [0.36, 1.22, -0.02],
      ], 0.022, {n: 6, seg: 16, c: METAL})
    },
  },
  move: {
    pivot: [0, 1.54, -0.02],
    build(b) {
      // Hanging iridescent chime bars suspended from the arch
      const cols = ['#7ef0e8', '#a6f49e', '#ffe47a', '#ffb088', '#d2a8ff']
      for (let i = 0; i < 5; i++) {
        const x = -0.20 + i * 0.10
        const len = 0.22 - Math.abs(i - 2) * 0.03
        const topY = 1.54 - Math.abs(i - 2) * 0.035
        b.bar([[x, topY, -0.02], [x, topY - 0.04, -0.02]], 0.006, {n: 4, c: METAL_DK})
        b.cyl(0.022, len, x, topY - 0.04 - len / 2, -0.02, {n: 7, c: cols[i], glow: i === 2})
      }
    },
  },
}
