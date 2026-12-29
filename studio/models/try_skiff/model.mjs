// Try-it: Test tank (try_skiff) — breezy grinning terracotta-orange boat-belly alien creature with overhead water tank & miniature test skiff.
import {limb} from 'parts'
import {sunlit, shaded, PI, sin, cos} from 'kit'

const BODY = '#d46e38',
  BODY_LT = '#f09458',
  CREAM = '#f6ebd4',
  STEEL = '#8ea2b4',
  STEEL_DK = '#4a5a6c',
  WATER = '#44d4ec',
  SAIL = '#ffe278',
  FLOOR = '#5a788c',
  INK = '#1c1824',
  WHITE = '#fffaf0'

function baseStand(b) {
  const R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.008, Z], at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), {c: sunlit(FLOOR, 0.2)})
    const [p, q, r, s] = [at(R - 0.05, i, 0.01), at(R - 0.05, i + 1, 0.01), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(p, s, r, {c: WATER, glow: true})
    b.tri(p, r, q, {c: WATER, glow: true})
  }
  b.bar([
    [-0.57, 0, 0.02], [-0.57, 0.88, 0.04], [-0.46, 1.0, 0.14],
    [0, 1.01, 0.23], [0.46, 1.0, 0.14], [0.57, 0.88, 0.04], [0.57, 0, 0.02],
  ], 0.03, {n: 6, seg: 20, c: STEEL})
  b.bar([[0, 0.85, 0.02], [0, 1.01, 0.23]], 0.032, {n: 5, c: STEEL_DK})
  for (const s of [-1, 1]) {
    b.cyl(0.068, 0.03, s * 0.57, 0.015, 0.02, {n: 8, c: STEEL_DK})
    b.ball(0.046, s * 0.57, 0.99, 0.05, {c: BODY, detail: 0})
  }
  b.box(0.42, 0.13, 0.04, 0, 0.54, -0.34, {c: WHITE})
  b.box(0.36, 0.06, 0.02, 0, 0.54, -0.36, {c: BODY})
  for (const gy of [0.93, 0.68]) {
    b.bar([[0.34, gy, -0.10], [0.34, gy + 0.02, -0.26]], 0.018, {n: 5, c: STEEL})
    b.ball(0.042, 0.34, gy + 0.03, -0.28, {c: SAIL, detail: 1})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      baseStand(b)
      // Chunky little seafaring feet
      for (const s of [-1, 1]) {
        b.box(0.15, 0.08, 0.24, s * 0.18, 0.04, -0.04, {c: STEEL_DK})
        limb(b, [[s * 0.18, 0.07, -0.02], [s * 0.18, 0.32, 0]], [0.065, 0.08], {n: 6, c: shaded(BODY, 0.15)})
      }
      // Wide tubby boat-belly creature body holding up the steel test tank
      b.lathe([
        [0.01, 0.26], [0.28, 0.28], [0.36, 0.56], [0.37, 0.84],
        [0.35, 1.00], [0.01, 1.02],
      ], 0, 0, 0, {n: 10, c: [BODY, BODY_LT], s: [1.08, 1, 0.92]})
      // Brass porthole & rudder fin on back
      b.ring(0.12, 0.024, 0, 0.66, 0.33, {n: 10, m: 4, c: SAIL})
      b.cyl(0.10, 0.03, 0, 0.66, 0.32, {n: 10, rx: PI / 2, c: WATER, glow: true})
      // Arms raised proudly bracing the steel test tank rim
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.34, 0.78, 0], [s * 0.44, 0.94, 0], [s * 0.38, 1.06, 0]], [0.055, 0.048, 0.042], {n: 6, c: BODY_LT})
      }

      // BREEZY GRIN EXPRESSION on the wide terracotta face-belly (y ≈ 0.82): jaunty squinting-happy eyes + playful lopsided grin!
      const fy = 0.82
      for (const s of [-1, 1]) {
        const ex = s * 0.115, ey = fy + 0.03, ez = -0.325
        b.ball(0.046, ex, ey, ez, {c: WHITE, detail: 1, s: [1.05, 0.92, 0.6]})
        b.ball(0.025, ex + 0.008, ey + 0.004, ez - 0.024, {c: INK, detail: 0})
        b.box(0.014, 0.014, 0.008, ex + 0.018, ey + 0.014, ez - 0.042, {c: WHITE, glow: true})
        // Jaunty breezy brows (one slightly higher for playful character!)
        const lift = s > 0 ? 0.014 : 0
        b.bar([
          [ex - 0.04, ey + 0.05 + lift, ez - 0.01],
          [ex, ey + 0.064 + lift, ez - 0.016],
          [ex + 0.04, ey + 0.05 + lift, ez - 0.01],
        ], 0.009, {n: 4, seg: 4, c: shaded(BODY, 0.35)})
      }
      // Playful asymmetrical breezy grin with a cheeky tooth glint!
      b.bar([
        [-0.085, fy - 0.042, -0.325],
        [-0.015, fy - 0.074, -0.345],
        [0.065, fy - 0.062, -0.338],
        [0.105, fy - 0.024, -0.318],
      ], 0.013, {n: 4, seg: 6, c: INK})
      b.box(0.032, 0.024, 0.018, 0.035, fy - 0.056, -0.342, {c: WHITE})

      // Wide steel test-tank basin crowning the creature
      b.lathe([
        [0.36, 0.98], [0.40, 1.04], [0.40, 1.16], [0.36, 1.16], [0.35, 1.06], [0.01, 1.06],
      ], 0, 0, 0, {n: 12, c: [STEEL_DK, STEEL]})
      // Glowing cyan water surface inside tank
      b.cyl(0.35, 0.04, 0, 1.11, 0, {n: 12, c: WATER, glow: true})
    },
  },
  move: {
    pivot: [0, 1.14, 0],
    build(b) {
      // Bobbing miniature wooden/cream test skiff floating in the tank (reaches ~1.44 m)
      b.box(0.28, 0.09, 0.14, 0, 1.16, 0, {c: CREAM})
      b.box(0.32, 0.035, 0.16, 0, 1.20, 0, {c: BODY})
      b.cyl(0.014, 0.24, 0, 1.32, 0, {n: 5, c: STEEL_DK})
      b.slab([[0, 0], [0.15, 0.02], [0.02, 0.20]], 0.018, 0.01, 1.23, 0, {c: SAIL})
    },
  },
}
