import {loft, limb} from 'parts'

const BASE = '#3b3566'
const BASE_HI = '#524a87'
const BRASS = '#ebb842'
const BELL_GLASS = '#e5c4ff'
const SCALLOP = '#e8b0ff'
const CORE_GLOW = '#ffa3e8'
const RIB_GLOW = '#8cf7ff'
const ARM_A = '#d296f5'
const ARM_B = '#e8a8f7'
const EYE = '#232038'
const WHITE = '#ffffff'
const BLUSH = '#ff7da8'

export default b => {
  // === TWILIGHT-INDIGO NIGHT-LAMP BASE WITH BRASS SWITCH (floor at y = 0.00) ===
  b.cyl(0.058, 0.016, 0, 0.008, 0, {n: 12, c: BASE})
  b.cyl(0.050, 0.010, 0, 0.020, 0, {n: 12, c: BASE_HI})
  b.cyl(0.024, 0.006, 0, 0.028, 0, {n: 10, c: BRASS})
  // Tiny brass toggle switch on front-right of lamp base
  b.box(0.008, 0.008, 0.012, 0.036, 0.024, -0.040, {c: BRASS, ry: -0.65, rx: 0.35})

  // === FIVE THICK ARMS CURLING ROUND THE BASE ===
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * Math.PI * 2 - Math.PI / 2 + 0.32
    const a1 = a0 + 0.24
    const a2 = a0 + 0.56
    const a3 = a0 + 0.92
    const pts = [
      [Math.cos(a0) * 0.026, 0.112, Math.sin(a0) * 0.026],
      [Math.cos(a1) * 0.036, 0.078, Math.sin(a1) * 0.036],
      [Math.cos(a2) * 0.048, 0.044, Math.sin(a2) * 0.048],
      [Math.cos(a3) * 0.058, 0.024, Math.sin(a3) * 0.058],
      [Math.cos(a3 + 0.38) * 0.060, 0.016, Math.sin(a3 + 0.38) * 0.060],
    ]
    limb(b, pts, [0.012, 0.011, 0.010, 0.0085, 0.0065], {n: 5, c: i % 2 === 0 ? ARM_A : ARM_B})
  }

  // === GLOWING INNER NIGHT-LAMP CORE ===
  b.ball(0.036, 0, 0.144, 0, {c: CORE_GLOW, glow: true, s: [1.05, 0.95, 1.05], detail: 1})

  // === SCALLOPED HEM AROUND THE BELL SKIRT ===
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    b.ball(0.017, Math.cos(a) * 0.056, 0.110, Math.sin(a) * 0.056, {
      c: SCALLOP,
      s: [1.15, 0.72, 1.15],
      detail: 0,
    })
  }

  // === SIX GLOWING BIOLUMINESCENT RIBS ARCHING OVER THE BELL ===
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const ca = Math.cos(a), sa = Math.sin(a)
    limb(b, [
      [ca * 0.004, 0.196, sa * 0.004],
      [ca * 0.042, 0.184, sa * 0.042],
      [ca * 0.064, 0.152, sa * 0.064],
      [ca * 0.066, 0.118, sa * 0.066],
    ], [0.0038, 0.0042, 0.0042, 0.0036], {n: 4, c: RIB_GLOW, glow: true})
  }

  // === SHY FACE ON FRONT (-z) OF THE JELLY BELL ===
  for (const s of [-1, 1]) {
    // Sweet wide-set shy eyes with sparkle
    b.cyl(0.0085, 0.005, s * 0.020, 0.144, -0.062, {n: 8, c: EYE, rx: Math.PI / 2, ry: -s * 0.28})
    b.box(0.0035, 0.0035, 0.003, s * 0.018, 0.146, -0.065, {c: WHITE})
    // Bashful upper-slant brows
    b.box(0.012, 0.003, 0.004, s * 0.021, 0.156, -0.060, {c: BASE_HI, rz: -s * 0.25, ry: -s * 0.28})
    // Rosy shy cheeks
    b.box(0.012, 0.006, 0.004, s * 0.029, 0.134, -0.058, {c: BLUSH, ry: -s * 0.42})
  }
  // Tiny shy 'u' smile
  b.box(0.010, 0.0035, 0.004, 0, 0.132, -0.064, {c: EYE})

  // === TRANSLUCENT DOMED JELLY BELL SHELL ===
  loft(b, [
    [0.106, 0.064, 0.064],
    [0.126, 0.068, 0.068],
    [0.156, 0.063, 0.063],
    [0.180, 0.044, 0.044],
    [0.194, 0.018, 0.018],
    [0.198, 0.004, 0.004],
  ], {n: 12, c: BELL_GLASS, glass: true})
}
