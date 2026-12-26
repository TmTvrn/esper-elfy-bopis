import {loft, limb, eye, hand} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const SKIN = '#9c9cb8'
const SKIN_SH = '#7a7a99'
const HAIR = '#3c4052'
const HAIR_HI = '#565c73'
const HAIR_DK = '#272a38'
const COAT = '#f5c616'
const COAT_HI = '#ffe259'
const COAT_SH = '#cc950a'
const DRESS = '#24242e'
const DRESS_DK = '#17171f'
const BOOT = '#1c1c24'
const SOLE = '#101016'
const LACE = '#f5c616'
const DROP = '#bfe6ff'
const DROP_HI = '#ffffff'
const IRIS = '#5ae0ff'
const INK = '#161624'

export default b => {
  // Heavy combat boots with thick lug soles and bright yellow laces
  const combatBoot = (ankle, yBase, turn) => {
    b.at(ankle[0], yBase, ankle[2], turn, () => {
      b.chamfer(0.115, 0.055, 0.215, 0, 0.028, -0.035, {r: 0.012, c: SOLE})
      loft(b, [
        [0.050, 0.052, 0.098, -0.032],
        [0.105, 0.050, 0.088, -0.024],
        [0.165, 0.048, 0.054, 0.005],
        [0.245, 0.052, 0.054, 0.008],
      ], {n: 7, c: [BOOT, DRESS]})
      // Crisp yellow laces (3 neat bars + top bow)
      for (let i = 0; i < 3; i++) {
        const ly = 0.095 + i * 0.044
        const lz = -0.084 + i * 0.016
        b.box(0.052, 0.012, 0.014, 0, ly, lz, {c: LACE})
      }
      b.box(0.068, 0.014, 0.016, 0, 0.228, -0.046, {c: LACE})
    })
  }

  combatBoot([-0.03, 0, -0.02], 0.0, 0.18)
  combatBoot([-0.14, 0.10, 0.05], 0.10, 0.32)

  // Legs in dark charcoal tights
  limb(b, [[-0.03, 0.22, -0.01], [0.10, 0.44, -0.04], [0.02, 0.66, -0.01]], [0.048, 0.062, 0.078], {n: 6, c: DRESS_DK})
  limb(b, [[-0.13, 0.30, 0.05], [0.04, 0.47, 0.03], [-0.06, 0.66, 0.02]], [0.046, 0.058, 0.075], {n: 6, c: DRESS_DK})

  // Black knit sweater dress (front-centered so it never pokes through raincoat back)
  loft(b, [
    [0.58, 0.148, 0.105, -0.015, 0.0],
    [0.72, 0.138, 0.100, -0.018, 0.0],
    [0.86, 0.112, 0.088, -0.020, 0.0],
    [1.00, 0.130, 0.098, -0.022, 0.0],
    [1.10, 0.105, 0.078, -0.012, 0.0],
  ], {n: 8, c: [DRESS_DK, DRESS]})

  // Upper chest skin + choker + neck
  loft(b, [
    [1.08, 0.082, 0.052, -0.026, 0],
    [1.15, 0.050, 0.046, 0.0, 0],
    [1.23, 0.044, 0.044, 0.0, 0],
  ], {n: 7, c: [SKIN_SH, SKIN]})
  b.ring(0.052, 0.008, 0, 1.155, -0.005, {n: 8, m: 4, rx: PI / 2, c: INK})
  b.ball(0.012, 0, 1.132, -0.058, {c: DROP_HI, gem: true, s: [0.8, 1.35, 0.7]})

  // Open yellow raincoat: solid flaring back cape (100% solid yellow from side & back!)
  b.lathe([
    [0.32, 0.42],
    [0.27, 0.68],
    [0.20, 0.96],
    [0.15, 1.12],
    [0.10, 1.15],
  ], -0.02, 0, 0.045, {n: 12, arc: PI * 1.42, ry: PI * 0.79, c: [COAT_SH, COAT, COAT_HI]})
  // Solid inner lining behind dress so no gap from side/back
  b.chamfer(0.28, 0.66, 0.14, -0.02, 0.78, 0.095, {r: 0.03, top: [0.65, 0.65], c: [COAT_SH, COAT]})

  // Three clean sculptural fold ridges hugging the yellow coat back
  for (const fx of [-0.12, 0.0, 0.12]) {
    limb(b, [
      [fx * 0.6, 1.08, 0.14],
      [fx * 0.95 - 0.02, 0.76, 0.22],
      [fx * 1.20 - 0.02, 0.43, 0.29],
    ], [0.026, 0.034, 0.038], {n: 5, c: fx === 0 ? COAT_HI : COAT})
  }

  // Left (-x) flaring raincoat front flap with pocket
  b.slab([
    [-0.08, 1.12], [-0.16, 1.06], [-0.38, 0.60], [-0.26, 0.34], [-0.10, 0.56], [-0.07, 0.96],
  ], 0.036, 0, 0, -0.052, {c: COAT, ry: -0.22})
  limb(b, [[-0.12, 1.06, -0.092], [-0.23, 0.72, -0.102], [-0.26, 0.38, -0.088]], [0.024, 0.032, 0.024], {n: 4, c: COAT_HI, flat: 0.55})
  b.chamfer(0.11, 0.12, 0.03, -0.25, 0.58, -0.082, {r: 0.01, c: COAT_SH, rz: -0.28, ry: -0.25})

  // Right (+x) flaring raincoat front flap
  b.slab([
    [0.08, 1.12], [0.16, 1.04], [0.35, 0.66], [0.28, 0.42], [0.13, 0.64], [0.08, 0.96],
  ], 0.034, 0, 0, -0.048, {c: COAT, ry: 0.24})
  limb(b, [[0.11, 1.06, -0.085], [0.21, 0.76, -0.092], [0.27, 0.46, -0.078]], [0.022, 0.028, 0.020], {n: 4, c: COAT_HI, flat: 0.55})

  // Silver snap buttons down both open edges
  for (let i = 0; i < 3; i++) {
    b.ball(0.010, -0.10 - i * 0.045, 1.00 - i * 0.18, -0.108, {c: DROP_HI, gem: true})
    b.ball(0.010, 0.10 + i * 0.048, 1.00 - i * 0.18, -0.102, {c: DROP_HI, gem: true})
  }

  // Folded raincoat hood & collar around shoulders
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.06, 1.14, -0.05],
      [s * 0.15, 1.15, 0.02],
      [s * 0.14, 1.11, 0.12],
      [0, 1.09, 0.16],
    ], [0.032, 0.044, 0.046, 0.042], {n: 5, c: [COAT_SH, COAT_HI]})
  }

  // Arms: -x hand in pocket, +x arm raised pointing finger up
  limb(b, [[-0.14, 1.08, 0.02], [-0.25, 0.92, -0.01], [-0.19, 0.74, -0.06]], [0.055, 0.052, 0.046], {n: 5, c: [COAT_SH, COAT]})
  b.ball(0.032, -0.17, 0.72, -0.065, {c: SKIN, detail: 0})

  limb(b, [[0.14, 1.08, 0.02], [0.24, 0.94, 0.0], [0.30, 1.06, -0.03]], [0.054, 0.050, 0.052], {n: 5, c: [COAT_SH, COAT]})
  limb(b, [[0.29, 1.05, -0.03], [0.32, 1.13, -0.04]], [0.025, 0.023], {n: 5, c: SKIN})
  hand(b, 0.32, 1.14, -0.04, 1, {s: 0.60, c: SKIN, tip: SKIN_SH, curl: 0.85, rz: -PI})
  limb(b, [[0.325, 1.18, -0.042], [0.325, 1.275, -0.045]], [0.013, 0.008], {n: 4, c: [SKIN, INK]})

  // Ring of 6 water drops around the pointing finger (connected to fingertip)
  const dropC = [0.325, 1.32, -0.045]
  b.ring(0.098, 0.005, dropC[0], dropC[1], dropC[2], {n: 12, m: 4, c: DROP, glass: true})
  limb(b, [[0.325, 1.255, -0.045], [0.325, 1.225, -0.045]], [0.006, 0.006], {n: 4, c: DROP, glass: true})
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + PI / 2
    const dx = dropC[0] + cos(a) * 0.098
    const dy = dropC[1] + sin(a) * 0.098
    b.lathe([[0, 0], [0.020, 0.016], [0.016, 0.032], [0, 0.054]], dx, dy - 0.024, dropC[2], {n: 5, c: [DROP, DROP_HI], glass: true})
  }

  // Head
  loft(b, [
    [1.20, 0.045, 0.048, -0.01, 0],
    [1.25, 0.090, 0.088, -0.006, 0],
    [1.33, 0.104, 0.100, 0.0, 0],
    [1.40, 0.094, 0.094, 0.006, 0],
    [1.44, 0.062, 0.068, 0.010, 0],
  ], {n: 8, c: [SKIN_SH, SKIN, SKIN]})

  // Finned alien ears
  for (const s of [-1, 1]) {
    b.slab([
      [0, -0.025], [s * 0.045, -0.015], [s * 0.115, 0.025], [s * 0.095, -0.015],
      [s * 0.105, -0.042], [s * 0.065, -0.040], [0, -0.052],
    ], 0.014, s * 0.088, 1.32, 0.005, {c: SKIN_SH, ry: -s * 0.18})
  }

  // Face: one visible ice-cyan eye (+x), left (-x) eye covered by bangs
  eye(b, 0.042, 1.315, -0.092, 0.026, {iris: IRIS, white: true, turn: -0.22, look: [-0.08, 0.04], lid: SKIN_SH, shut: 0.28})
  limb(b, [[0.018, 1.348, -0.090], [0.050, 1.356, -0.082], [0.075, 1.344, -0.072]], [0.006, 0.007, 0.004], {n: 4, c: INK})
  b.ball(0.009, 0.004, 1.290, -0.098, {c: SKIN_SH, gem: true})
  limb(b, [[-0.018, 1.258, -0.092], [0.008, 1.256, -0.095], [0.032, 1.266, -0.088]], [0.005, 0.006, 0.005], {n: 4, c: INK})

  // Dark storm-cloud hair: crown, bangs over -x eye, big billowing cloud curls
  loft(b, [
    [1.24, 0.112, 0.108, 0.042, -0.015],
    [1.35, 0.128, 0.118, 0.030, -0.015],
    [1.44, 0.115, 0.108, 0.015, -0.010],
    [1.48, 0.068, 0.072, 0.012, -0.005],
  ], {n: 8, c: [HAIR_DK, HAIR]})

  // Sweeping bangs lock covering -x eye
  limb(b, [
    [0.01, 1.44, -0.04],
    [-0.045, 1.35, -0.098],
    [-0.075, 1.25, -0.082],
    [-0.10, 1.20, -0.04],
  ], [0.042, 0.052, 0.044, 0.018], {n: 5, c: [HAIR_HI, HAIR, HAIR_DK], flat: 0.65})

  // Big cloud curls cascading down the -x side and back
  const curls = [
    [[-0.06, 1.41, 0.02], [-0.22, 1.37, 0.04], [-0.36, 1.26, 0.05], [-0.42, 1.14, 0.02]],
    [[-0.08, 1.32, 0.05], [-0.26, 1.24, 0.08], [-0.42, 1.08, 0.08], [-0.46, 0.96, 0.04]],
    [[-0.06, 1.24, 0.08], [-0.22, 1.12, 0.12], [-0.36, 0.94, 0.12], [-0.32, 0.84, 0.08]],
    [[0.04, 1.36, 0.07], [0.02, 1.22, 0.14], [-0.08, 1.06, 0.16], [-0.14, 0.96, 0.13]],
    [[0.09, 1.36, 0.03], [0.16, 1.31, 0.06], [0.18, 1.24, 0.07]],
  ]
  const curlR = [
    [0.064, 0.078, 0.062, 0.022],
    [0.070, 0.088, 0.072, 0.024],
    [0.064, 0.080, 0.064, 0.026],
    [0.064, 0.078, 0.062, 0.026],
    [0.046, 0.048, 0.026],
  ]
  for (let i = 0; i < curls.length; i++) {
    limb(b, curls[i], curlR[i], {n: 5, c: [HAIR_DK, HAIR, HAIR_HI]})
  }

  // Small dark storm cloud hovering above head (anchored to top hair wisp)
  limb(b, [[-0.02, 1.46, 0.01], [-0.03, 1.52, 0.01]], [0.022, 0.018], {n: 4, c: HAIR_DK})
  const puffs = [
    [-0.14, 1.53, 0.01, 0.045],
    [-0.07, 1.56, 0.01, 0.056],
    [0.0, 1.58, 0.01, 0.064],
    [0.08, 1.56, 0.01, 0.054],
    [0.14, 1.535, 0.01, 0.042],
  ]
  for (const [px, py, pz, pr] of puffs) {
    b.ball(pr, px, py, pz, {c: [HAIR_DK, HAIR_HI], detail: 0, s: [1.1, 0.85, 0.9]})
  }
}
