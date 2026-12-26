// Peakhood adult guest — snug sculpted hooded cloak wrapping closely around head and shoulders (zero loose floating arch), facing -z.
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
  b.box(r * 0.28, r * 0.28, r * 0.16, x + r * 0.22, y + r * 0.22, z - r * 0.72, {c: '#ffffff', glow: true})
}

const lowShoe = (b, x, z, s = 1) => {
  b.box(0.105 * s, 0.03 * s, 0.18 * s, x, 0.015 * s, z - 0.03 * s, {c: GOLD})
  b.box(0.11 * s, 0.075 * s, 0.175 * s, x, 0.062 * s, z - 0.025 * s, {c: BOOT})
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      // Solid outward-wound A-line bell cloak with golden lower hem trim
      b.lathe([
        [0.01, 0.25],
        [0.32, 0.25],
        [0.315, 0.31],
        [0.26, 0.68],
      ], 0, 0, 0, {n: 7, c: [GOLD, CLOAK], s: [1.05, 1, 0.88]})
      b.lathe([
        [0.26, 0.66],
        [0.22, 1.02],
        [0.215, 1.18],
        [0.15, 1.25],
        [0.01, 1.25],
      ], 0, 0, 0, {n: 7, c: [HOOD_SH, CLOAK], s: [1.05, 1, 0.88]})
      // Snug crimson neck scarf with hanging front tie & golden clasp
      b.lathe([
        [0.21, 1.15],
        [0.185, 1.21],
        [0.155, 1.27],
      ], 0, 0, 0, {n: 7, c: SCARF, s: [1.04, 1, 0.9]})
      b.box(0.062, 0.20, 0.035, -0.055, 1.07, -0.195, {c: shaded(SCARF, 0.1), rz: -0.14})
      b.box(0.036, 0.036, 0.03, 0.02, 1.15, -0.20, {c: GOLD})
    },
  },
  head: {
    pivot: [0, 1.24, 0],
    build(b) {
      const hy = 1.43
      // Solid snug white hood wrapping closely around back, crown, cheeks & down onto shoulders (zero loose arch!)
      b.lathe([
        [0.01, 1.19],
        [0.225, 1.19],
        [0.22, 1.32],
        [0.225, 1.46],
        [0.19, 1.59],
        [0.11, 1.68],
        [0.01, 1.72],
      ], 0, 0, 0.055, {n: 7, c: [HOOD_SH, HOOD], s: [1.02, 1, 0.98]})

      // Gold-trimmed hood opening bezel seated flush around the face
      b.ring(0.154, 0.024, 0, hy + 0.01, -0.132, {n: 8, m: 3, c: GOLD})

      // Sculpted plum alien face nestled snugly inside the hood opening
      b.ball(0.144, 0, hy, -0.072, {c: [SKIN, SKIN_HI], s: [0.95, 1.0, 0.92], detail: 1})

      // Big expressive luminous yellow eyes & warm smile
      for (const s of [-1, 1]) {
        lowEye(b, s * 0.058, hy + 0.018, -0.184, 0.043)
      }
      b.bar([
        [-0.036, hy - 0.052, -0.184],
        [0, hy - 0.066, -0.194],
        [0.036, hy - 0.052, -0.184],
      ], 0.01, {n: 3, seg: 3, c: SMILE})

      // Signature curled peaked hood tail + solidly attached golden tassel
      limb(b, [
        [0, 1.66, 0.07],
        [0, 1.77, 0.18],
        [0, 1.78, 0.29],
        [0, 1.70, 0.36],
      ], [0.088, 0.056, 0.034, 0.016], {n: 5, c: [HOOD_SH, HOOD]})
      b.cyl(0.03, 0.075, 0, 1.645, 0.36, {r2: 0.014, n: 5, c: sunlit(GOLD, 0.1)})
    },
  },
  arm_left: {
    pivot: [-0.22, 1.10, 0],
    build(b) {
      limb(b, [[-0.19, 1.11, 0], [-0.27, 0.92, -0.01]], [0.065, 0.052], {n: 5, c: [HOOD_SH, CLOAK]})
    },
  },
  fore_left: {
    pivot: [-0.27, 0.92, -0.01],
    on: 'arm_left',
    build(b) {
      limb(b, [[-0.27, 0.93, -0.01], [-0.29, 0.74, -0.04]], [0.052, 0.042], {n: 5, c: [GOLD, CLOAK]})
      b.box(0.06, 0.075, 0.055, -0.29, 0.70, -0.05, {c: SKIN})
    },
  },
  arm_right: {
    pivot: [0.22, 1.10, 0],
    build(b) {
      limb(b, [[0.19, 1.11, 0], [0.27, 0.92, -0.01]], [0.065, 0.052], {n: 5, c: [HOOD_SH, CLOAK]})
    },
  },
  fore_right: {
    pivot: [0.27, 0.92, -0.01],
    on: 'arm_right',
    build(b) {
      limb(b, [[0.27, 0.93, -0.01], [0.29, 0.74, -0.04]], [0.052, 0.042], {n: 5, c: [GOLD, CLOAK]})
      b.box(0.06, 0.075, 0.055, 0.29, 0.70, -0.05, {c: SKIN})
    },
  },
  leg_left: {
    pivot: [-0.11, 0.42, 0],
    build(b) {
      limb(b, [[-0.11, 0.43, 0], [-0.11, 0.24, 0]], [0.05, 0.044], {n: 5, c: BOOT})
    },
  },
  shin_left: {
    pivot: [-0.11, 0.24, 0],
    on: 'leg_left',
    build(b) {
      limb(b, [[-0.11, 0.25, 0], [-0.11, 0.09, 0]], [0.044, 0.04], {n: 5, c: BOOT})
      lowShoe(b, -0.11, 0, 1)
    },
  },
  leg_right: {
    pivot: [0.11, 0.42, 0],
    build(b) {
      limb(b, [[0.11, 0.43, 0], [0.11, 0.24, 0]], [0.05, 0.044], {n: 5, c: BOOT})
    },
  },
  shin_right: {
    pivot: [0.11, 0.24, 0],
    on: 'leg_right',
    build(b) {
      limb(b, [[0.11, 0.25, 0], [0.11, 0.09, 0]], [0.044, 0.04], {n: 5, c: BOOT})
      lowShoe(b, 0.11, 0, 1)
    },
  },
}
