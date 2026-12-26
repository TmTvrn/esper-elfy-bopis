import {loft, limb} from 'parts'

const BASE_TEAL = '#247f86'
const BASE_DARK = '#195a63'
const GOLD = '#e8b339'
const GOLD_HI = '#ffd76a'
const SEA_DEEP = '#1b6d9e'
const SEA_MID = '#299bc7'
const SEA_CREST = '#49cde0'
const FOAM = '#f7fcff'
const CORAL = '#eb6554'
const CORAL_HI = '#ff9478'
const CORAL_YEL = '#f2b84b'
const SWIM_BODY = '#ff8766'
const SWIM_FIN = '#ffcf6e'
const SWIM_DARK = '#c94c3e'
const EYE = '#1c2438'
const GLASS = '#d6f2ff'

function coralSprig(b, x, y, z, ry, col) {
  b.at(x, y, z, ry, () => {
    b.cyl(0.0045, 0.022, 0, 0.011, 0, {n: 5, c: col, rx: -0.25})
    b.cyl(0.0038, 0.016, 0.007, 0.017, -0.004, {n: 5, c: col, rz: -0.55, rx: -0.2})
    b.cyl(0.0035, 0.015, -0.007, 0.015, -0.003, {n: 5, c: col, rz: 0.58, rx: -0.15})
  })
}

export default b => {
  // === STEPPED OCEAN-TEAL PEDESTAL BASE WITH GOLD COLLAR (y = 0.00 to 0.054) ===
  loft(b, [
    [0.000, 0.072, 0.072],
    [0.010, 0.070, 0.070],
    [0.016, 0.062, 0.062],
    [0.040, 0.058, 0.058],
    [0.044, 0.064, 0.064],
    [0.052, 0.064, 0.064],
    [0.054, 0.056, 0.056],
  ], {n: 12, c: [BASE_DARK, BASE_TEAL]})
  // Gold collar rim & front brass plaque
  b.cyl(0.066, 0.010, 0, 0.048, 0, {n: 12, c: GOLD})
  b.box(0.032, 0.014, 0.006, 0, 0.026, -0.061, {c: GOLD_HI, rx: -0.12})

  // === CORAL SPRIGS GROWING AROUND THE BASE ===
  coralSprig(b, -0.056, 0.006, -0.036, 0.55, CORAL)
  coralSprig(b, 0.054, 0.006, -0.038, -0.62, CORAL_HI)
  coralSprig(b, 0.060, 0.006, 0.026, -2.05, CORAL)
  coralSprig(b, -0.048, 0.006, 0.046, 2.35, CORAL_YEL)
  coralSprig(b, 0.004, 0.006, 0.064, 3.10, CORAL_HI)

  // === OCEAN WATER BASE INSIDE GLOBE ===
  b.cyl(0.066, 0.018, 0, 0.064, 0, {n: 12, c: SEA_DEEP})
  b.cyl(0.064, 0.006, 0, 0.074, 0, {n: 12, c: SEA_MID})

  // === CURLING WAVE RISING FROM LEFT & ARCHING OVER TO RIGHT ===
  const waveArc = [
    [-0.046, 0.074, 0.010, 0.024, 0.048, 0.00, SEA_DEEP],
    [-0.052, 0.094, 0.008, 0.024, 0.048, -0.25, SEA_MID],
    [-0.048, 0.118, 0.006, 0.022, 0.046, -0.58, SEA_MID],
    [-0.034, 0.142, 0.004, 0.020, 0.044, -1.02, SEA_CREST],
    [-0.010, 0.158, 0.002, 0.018, 0.042, -1.52, SEA_CREST],
    [0.016, 0.160, 0.000, 0.016, 0.040, -2.02, SEA_CREST],
    [0.034, 0.149, -0.002, 0.013, 0.036, -2.55, SEA_CREST],
  ]
  for (const [wx, wy, wz, wt, wd, rz, col] of waveArc) {
    b.box(wt, 0.026, wd, wx, wy, wz, {c: col, rz})
  }

  // === WHITE FOAM CRESTING THE CURLING TIP ===
  const foamPuffs = [
    [0.032, 0.156, -0.012, 0.012],
    [0.040, 0.146, 0.000, 0.013],
    [0.034, 0.144, 0.013, 0.011],
    [0.022, 0.165, -0.006, 0.010],
    [0.018, 0.164, 0.010, 0.010],
    [0.042, 0.136, -0.008, 0.008],
  ]
  for (const [fx, fy, fz, fr] of foamPuffs) {
    b.ball(fr, fx, fy, fz, {c: FOAM, detail: 0})
  }
  // Small white foam ripples at base of wave
  b.box(0.022, 0.004, 0.032, -0.022, 0.078, -0.016, {c: FOAM, ry: 0.25})
  b.box(0.018, 0.004, 0.026, 0.028, 0.078, -0.012, {c: FOAM, ry: -0.35})

  // === LONG-FINNED ALIEN SWIMMER GLIDING INSIDE THE CURL ===
  b.at(0.008, 0.112, -0.008, 0.22, () => {
    // Sleek tapered swimmer body (facing right-front)
    b.ball(0.018, 0.006, 0, 0, {c: SWIM_BODY, s: [1.55, 0.78, 0.72], detail: 1})
    // Eyes on both sides so readable from front & back
    b.box(0.005, 0.005, 0.004, 0.020, 0.003, -0.011, {c: EYE})
    b.box(0.005, 0.005, 0.004, 0.020, 0.003, 0.011, {c: EYE})
    // Long sweeping dorsal ribbon fin
    b.box(0.044, 0.020, 0.0035, -0.010, 0.016, 0, {c: SWIM_FIN, rz: -0.35})
    // Long sweeping ventral/pectoral ribbon fins
    b.box(0.036, 0.004, 0.026, -0.006, -0.009, -0.018, {c: SWIM_FIN, ry: 0.45, rx: 0.35})
    b.box(0.036, 0.004, 0.026, -0.006, -0.009, 0.018, {c: SWIM_FIN, ry: -0.45, rx: -0.35})
    // Forked flowing tail ribbons
    b.box(0.034, 0.013, 0.0035, -0.032, 0.010, 0, {c: SWIM_FIN, rz: 0.45})
    b.box(0.032, 0.011, 0.0035, -0.032, -0.010, 0, {c: SWIM_DARK, rz: -0.45})
  })

  // === CLEAR GLASS GLOBE DOME ===
  b.ball(0.088, 0, 0.124, 0, {c: GLASS, glass: true, detail: 2})
}
