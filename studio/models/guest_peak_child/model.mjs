// Peakhood child guest — snug sculpted hooded cloak wrapping closely around head and shoulders (zero loose floating arch), compact child proportions, facing -z.
import {limb} from 'parts'
import {shaded, sunlit} from 'kit'

const SKIN = '#4a2c68',
  SKIN_HI = '#6b4590',
  HOOD = '#f2ede4',
  HOOD_SH = '#d8d2c8',
  CLOAK = '#f4efe6',
  GOLD = '#f4b23c',
  SCARF = '#c94a3c',
  BOOT = '#2a2740',
  IRIS = '#ffe45c',
  PUPIL = '#181228',
  SMILE = '#ffd9b0'

const lowEye = (b, x, y, z, r) => {
  b.ball(r, x, y, z, {c: IRIS, detail: 0, s: [1, 1.05, 0.55]})
  b.ball(r * 0.52, x, y, z - r * 0.45, {c: PUPIL, detail: 0, s: [1, 1.05, 0.5]})
}

const lowShoe = (b, x, z, s = 0.72) => {
  b.box(0.105 * s, 0.028 * s, 0.175 * s, x, 0.014 * s, z - 0.025 * s, {c: GOLD})
  b.box(0.11 * s, 0.07 * s, 0.17 * s, x, 0.058 * s, z - 0.02 * s, {c: BOOT})
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      // Solid outward-wound compact child cloak with golden lower hem
      b.lathe([
        [0.01, 0.16],
        [0.24, 0.16],
        [0.235, 0.205],
        [0.20, 0.48],
      ], 0, 0, 0, {n: 6, c: [GOLD, CLOAK], s: [1.05, 1, 0.88]})
      b.lathe([
        [0.20, 0.46],
        [0.175, 0.65],
        [0.135, 0.73],
        [0.01, 0.73],
      ], 0, 0, 0, {n: 6, c: [HOOD_SH, CLOAK], s: [1.05, 1, 0.88]})
      // Snug crimson collar scarf with front tie & golden button
      b.lathe([
        [0.17, 0.65],
        [0.14, 0.72],
      ], 0, 0, 0, {n: 6, c: SCARF, s: [1.04, 1, 0.9]})
      b.box(0.05, 0.14, 0.028, -0.04, 0.60, -0.158, {c: shaded(SCARF, 0.1), rz: -0.14})
      b.box(0.03, 0.03, 0.025, 0.02, 0.65, -0.16, {c: GOLD})
    },
  },
  head: {
    pivot: [0, 0.73, 0],
    build(b) {
      const hy = 0.89
      // Solid snug child hood wrapping seamlessly from shoulders up around the head
      b.lathe([
        [0.01, 0.68],
        [0.19, 0.68],
        [0.19, 0.82],
        [0.185, 0.96],
        [0.135, 1.05],
        [0.01, 1.09],
      ], 0, 0, 0.048, {n: 6, c: [HOOD_SH, HOOD], s: [1.02, 1, 0.98]})

      // Gold-trimmed hood opening bezel seated flush around face
      b.ring(0.134, 0.02, 0, hy + 0.008, -0.112, {n: 6, m: 3, c: GOLD})

      // Cute child plum face nestled cleanly inside the hood
      b.ball(0.124, 0, hy, -0.07, {c: [SKIN, SKIN_HI], s: [0.96, 1.0, 0.92], detail: 0})

      for (const s of [-1, 1]) {
        lowEye(b, s * 0.048, hy + 0.015, -0.164, 0.038)
      }
      b.box(0.052, 0.014, 0.014, 0, hy - 0.046, -0.175, {c: SMILE})

      // Short curled peaked hood tail + attached golden tassel
      limb(b, [
        [0, 1.05, 0.05],
        [0, 1.12, 0.16],
        [0, 1.06, 0.26],
      ], [0.072, 0.04, 0.016], {n: 4, c: [HOOD_SH, HOOD]})
      b.cyl(0.024, 0.055, 0, 1.015, 0.26, {r2: 0.01, n: 4, c: sunlit(GOLD, 0.1)})
    },
  },
  arm_left: {
    pivot: [-0.17, 0.64, 0],
    build(b) {
      limb(b, [[-0.14, 0.65, 0], [-0.20, 0.52, -0.01]], [0.048, 0.038], {n: 4, c: [HOOD_SH, CLOAK]})
    },
  },
  fore_left: {
    pivot: [-0.20, 0.52, -0.01],
    on: 'arm_left',
    build(b) {
      limb(b, [[-0.20, 0.53, -0.01], [-0.21, 0.41, -0.03]], [0.038, 0.032], {n: 4, c: [GOLD, CLOAK]})
      b.box(0.05, 0.06, 0.045, -0.21, 0.38, -0.04, {c: SKIN})
    },
  },
  arm_right: {
    pivot: [0.17, 0.64, 0],
    build(b) {
      limb(b, [[0.14, 0.65, 0], [0.20, 0.52, -0.01]], [0.048, 0.038], {n: 4, c: [HOOD_SH, CLOAK]})
    },
  },
  fore_right: {
    pivot: [0.20, 0.52, -0.01],
    on: 'arm_right',
    build(b) {
      limb(b, [[0.20, 0.53, -0.01], [0.21, 0.41, -0.03]], [0.038, 0.032], {n: 4, c: [GOLD, CLOAK]})
      b.box(0.05, 0.06, 0.045, 0.21, 0.38, -0.04, {c: SKIN})
    },
  },
  leg_left: {
    pivot: [-0.08, 0.28, 0],
    build(b) {
      limb(b, [[-0.08, 0.29, 0], [-0.08, 0.15, 0]], [0.04, 0.035], {n: 4, c: BOOT})
    },
  },
  shin_left: {
    pivot: [-0.08, 0.15, 0],
    on: 'leg_left',
    build(b) {
      limb(b, [[-0.08, 0.16, 0], [-0.08, 0.06, 0]], [0.035, 0.032], {n: 4, c: BOOT})
      lowShoe(b, -0.08, 0, 0.72)
    },
  },
  leg_right: {
    pivot: [0.08, 0.28, 0],
    build(b) {
      limb(b, [[0.08, 0.29, 0], [0.08, 0.15, 0]], [0.04, 0.035], {n: 4, c: BOOT})
    },
  },
  shin_right: {
    pivot: [0.08, 0.15, 0],
    on: 'leg_right',
    build(b) {
      limb(b, [[0.08, 0.16, 0], [0.08, 0.06, 0]], [0.035, 0.032], {n: 4, c: BOOT})
      lowShoe(b, 0.08, 0, 0.72)
    },
  },
}
