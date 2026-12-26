import {loft, limb, eye, hand} from 'parts'
import {PI} from 'kit'

const SKIN = '#4c7be8'
const SKIN_SH = '#3458b8'
const HAIR_W = '#f7f4ee'
const HAIR_M = '#f7d86e'
const HAIR_G = '#e5a218'
const JACKET = '#f2f0f5'
const JACKET_SH = '#d4d0dc'
const PINK = '#ef5ca8'
const PINK_DARK = '#c43b82'
const SHORTS = '#f28ac0'
const SHORTS_SH = '#d4639e'
const TIGHTS = '#e4e0eb'
const TIGHTS_SH = '#c8c2d4'
const BOOT = '#f5f2f7'
const BOOT_SH = '#d8d2e0'
const GOLD = '#f2be35'
const GOLD_SH = '#c79118'
const MOON = '#d6d4d0'
const MOON_SH = '#a6a39e'
const IRIS = '#ff36a3'
const INK = '#1d1536'

function starTip(b, x, y, z, r) {
  b.ball(r, x, y, z, {c: GOLD, glow: true, gem: true, s: [1.15, 1.15, 0.55]})
  b.ball(r, x, y, z, {c: GOLD, glow: true, gem: true, rz: PI / 4, s: [0.9, 0.9, 0.45]})
}

export default b => {
  // Legs in flight: knees drawn up toward +x, boots pointing down-left toward -x
  const bootLeg = (hip, knee, ankle, toe, isFront) => {
    limb(b, [hip, knee], [0.086, 0.064], {n: 6, c: [TIGHTS_SH, TIGHTS]})
    b.ball(0.060, knee[0], knee[1], knee[2], {c: TIGHTS, detail: 0})
    limb(b, [knee, ankle], [0.062, 0.042], {n: 6, c: [BOOT_SH, BOOT]})
    // Boot top fold
    const cuffA = [
      knee[0] + (ankle[0] - knee[0]) * 0.16,
      knee[1] + (ankle[1] - knee[1]) * 0.16,
      knee[2] + (ankle[2] - knee[2]) * 0.16,
    ]
    const cuffB = [
      knee[0] + (ankle[0] - knee[0]) * 0.25,
      knee[1] + (ankle[1] - knee[1]) * 0.25,
      knee[2] + (ankle[2] - knee[2]) * 0.25,
    ]
    limb(b, [cuffA, cuffB], [0.067, 0.065], {n: 6, c: BOOT_SH})
    // Foot + gold toe cap
    const midFoot = [
      ankle[0] + (toe[0] - ankle[0]) * 0.58,
      ankle[1] + (toe[1] - ankle[1]) * 0.58,
      ankle[2] + (toe[2] - ankle[2]) * 0.58,
    ]
    limb(b, [ankle, midFoot], [0.043, 0.036], {n: 6, c: BOOT})
    limb(b, [midFoot, toe], [0.036, 0.015], {n: 6, c: [GOLD_SH, GOLD]})
    b.box(0.026, 0.032, 0.028, ankle[0] + 0.014, ankle[1] - 0.018, ankle[2] + (isFront ? 0.020 : 0.026), {c: GOLD_SH})
  }

  // Lower leg touches floor at y = 0
  bootLeg([-0.05, 0.62, -0.02], [0.16, 0.44, -0.04], [-0.04, 0.14, -0.02], [-0.12, 0.015, -0.02], true)
  // Upper leg tucked slightly behind
  bootLeg([0.05, 0.63, 0.02], [0.22, 0.49, 0.02], [0.02, 0.22, 0.03], [-0.08, 0.10, 0.02], false)

  // High-waisted pink shorts
  loft(b, [
    [0.56, 0.150, 0.108, 0.005, -0.01],
    [0.64, 0.165, 0.118, 0.005, -0.01],
    [0.73, 0.142, 0.100, 0.0, 0.0],
    [0.80, 0.110, 0.084, 0.0, 0.0],
  ], {n: 10, c: [SHORTS_SH, SHORTS, SHORTS]})
  // Shorts waistband + gold button
  loft(b, [
    [0.77, 0.115, 0.088, 0, 0],
    [0.805, 0.112, 0.086, 0, 0],
  ], {n: 10, c: PINK})
  b.ball(0.013, 0.0, 0.79, -0.088, {c: GOLD, gem: true})

  // Thin gold sparkle ring orbiting hips (compact depth, touching shorts at back/sides)
  b.ring(0.162, 0.006, 0.0, 0.67, 0.0, {n: 14, m: 4, rx: PI / 2 + 0.16, rz: -0.18, c: GOLD, glow: true})

  // White crop top torso (front/mid)
  loft(b, [
    [0.79, 0.105, 0.074, -0.012, 0],
    [0.89, 0.118, 0.082, -0.016, 0],
    [0.97, 0.116, 0.078, -0.016, 0],
  ], {n: 8, c: [JACKET_SH, JACKET]})

  // Blue upper chest (front only, never poking out the back) and neck
  loft(b, [
    [0.95, 0.088, 0.048, -0.036, 0],
    [1.06, 0.084, 0.046, -0.024, 0],
    [1.10, 0.048, 0.046, 0.0, 0],
    [1.18, 0.042, 0.042, 0.0, 0],
  ], {n: 8, c: [SKIN_SH, SKIN]})

  // Cropped white jacket: solid chamfered back + side shell (no nested loft!)
  b.chamfer(0.255, 0.275, 0.125, 0, 0.96, 0.042, {r: 0.035, top: [0.92, 0.86], c: [JACKET_SH, JACKET]})
  // Back center seam detail on jacket
  limb(b, [[0, 0.83, 0.106], [0, 1.08, 0.098]], [0.008, 0.008], {n: 4, c: JACKET_SH})

  // Open jacket front panels, pink inner lining, and gold trim
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.078, 0.83, -0.088],
      [s * 0.096, 0.94, -0.095],
      [s * 0.086, 1.07, -0.080],
    ], [0.032, 0.034, 0.030], {n: 5, c: JACKET, flat: 0.55})
    limb(b, [
      [s * 0.064, 0.84, -0.086],
      [s * 0.082, 0.94, -0.092],
      [s * 0.074, 1.07, -0.078],
    ], [0.019, 0.021, 0.021], {n: 4, c: PINK, flat: 0.5})
    limb(b, [
      [s * 0.056, 0.83, -0.098],
      [s * 0.072, 0.94, -0.103],
      [s * 0.064, 1.06, -0.086],
    ], [0.007, 0.007, 0.007], {n: 4, c: GOLD})
  }
  // Popped dramatic collar (pink inner, white outer)
  for (const s of [-1, 1]) {
    b.slab([
      [0, 0], [s * 0.052, 0.01], [s * 0.128, 0.110], [s * 0.062, 0.106], [0, 0.048],
    ], 0.016, s * 0.018, 1.06, -0.018, {c: PINK, rx: -0.22, ry: s * 0.40})
    b.slab([
      [0, 0], [s * 0.056, 0.01], [s * 0.132, 0.114], [s * 0.066, 0.110], [0, 0.05],
    ], 0.012, s * 0.020, 1.06, -0.004, {c: JACKET, rx: -0.22, ry: s * 0.40})
  }
  // Back collar bridge
  loft(b, [
    [1.06, 0.110, 0.068, 0.036, 0],
    [1.14, 0.126, 0.076, 0.048, 0],
  ], {n: 8, c: [JACKET_SH, PINK]})

  // Arms: -x raised holding moon ring, +x waving open
  // Viewer's left (-x) arm
  limb(b, [[-0.12, 1.04, 0.01], [-0.24, 0.88, -0.01], [-0.30, 1.02, -0.03]], [0.046, 0.040, 0.034], {n: 6, c: [JACKET_SH, JACKET]})
  limb(b, [[-0.30, 1.02, -0.03], [-0.33, 1.08, -0.04]], [0.025, 0.023], {n: 5, c: SKIN})
  hand(b, -0.33, 1.08, -0.04, -1, {s: 0.68, c: PINK, tip: PINK_DARK, curl: 0.25, rx: -0.5, rz: 2.15})

  // Viewer's right (+x) arm
  limb(b, [[0.12, 1.04, 0.01], [0.22, 0.88, 0.0], [0.32, 0.99, -0.03]], [0.046, 0.040, 0.034], {n: 6, c: [JACKET_SH, JACKET]})
  limb(b, [[0.32, 0.99, -0.03], [0.36, 1.04, -0.04]], [0.025, 0.023], {n: 5, c: SKIN})
  hand(b, 0.36, 1.04, -0.04, 1, {s: 0.68, c: PINK, tip: PINK_DARK, curl: 0.12, rx: -0.15, rz: -2.45})

  // Ring of three moons above -x hand, anchored by thin gold stem
  const ringC = [-0.41, 1.24, -0.04]
  limb(b, [[-0.35, 1.12, -0.04], [-0.40, 1.18, -0.04]], [0.006, 0.006], {n: 4, c: GOLD, glow: true})
  b.ring(0.112, 0.007, ringC[0], ringC[1], ringC[2], {n: 12, m: 4, rx: 1.05, ry: 0.22, c: GOLD, glow: true})
  const moonPts = [
    [ringC[0] - 0.102, ringC[1] - 0.032, ringC[2] - 0.018],
    [ringC[0] - 0.01, ringC[1] + 0.072, ringC[2] - 0.028],
    [ringC[0] + 0.098, ringC[1] + 0.015, ringC[2] + 0.024],
  ]
  for (const [mx, my, mz] of moonPts) {
    b.ball(0.036, mx, my, mz, {c: [MOON_SH, MOON], detail: 0})
    b.ball(0.012, mx - 0.01, my + 0.01, mz - 0.028, {c: MOON_SH, gem: true})
  }

  // Head
  loft(b, [
    [1.15, 0.042, 0.045, -0.012, 0],
    [1.20, 0.084, 0.082, -0.006, 0],
    [1.28, 0.100, 0.096, 0.0, 0],
    [1.35, 0.092, 0.092, 0.006, 0],
    [1.39, 0.058, 0.064, 0.010, 0],
  ], {n: 10, c: [SKIN_SH, SKIN, SKIN]})

  // Pointed alien ears
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.088, 1.25, 0.005],
      [s * 0.145, 1.265, 0.012],
      [s * 0.180, 1.285, 0.018],
    ], [0.026, 0.018, 0.005], {n: 5, c: [SKIN_SH, SKIN], flat: 0.45})
  }

  // Face: refined magenta eyes, brows, cute nose, happy smile
  for (const s of [-1, 1]) {
    eye(b, s * 0.044, 1.262, -0.088, 0.025, {
      iris: IRIS,
      white: true,
      turn: -s * 0.24,
      look: [-0.08, 0.05],
    })
    limb(b, [
      [s * 0.024, 1.298, -0.086],
      [s * 0.054, 1.308, -0.080],
      [s * 0.078, 1.296, -0.070],
    ], [0.006, 0.007, 0.004], {n: 4, c: INK})
  }
  b.ball(0.010, 0.0, 1.234, -0.097, {c: SKIN_SH, gem: true})
  // Happy open grin
  b.ball(0.022, 0.0, 1.202, -0.082, {c: INK, s: [1.3, 0.78, 0.45], detail: 0})
  b.ball(0.014, 0.0, 1.196, -0.087, {c: PINK, s: [1.0, 0.55, 0.4], gem: true})

  // Two curved blue antennae with golden star tips
  for (const s of [-1, 1]) {
    const tipX = s * 0.072 + (s < 0 ? -0.028 : 0.01)
    const tipY = 1.448 + (s > 0 ? 0.012 : 0)
    limb(b, [
      [s * 0.030, 1.34, -0.048],
      [s * 0.054, 1.405, -0.048],
      [tipX, tipY, -0.040],
    ], [0.010, 0.008, 0.006], {n: 4, c: SKIN})
    starTip(b, tipX, tipY, -0.040, 0.024)
  }

  // Hair crown cap wrapping top and back
  loft(b, [
    [1.20, 0.104, 0.092, 0.042, 0.018],
    [1.30, 0.122, 0.108, 0.032, 0.018],
    [1.38, 0.114, 0.104, 0.018, 0.014],
    [1.42, 0.072, 0.072, 0.014, 0.010],
  ], {n: 8, c: [HAIR_W, HAIR_W]})

  // Left-side framing curl (-x)
  limb(b, [
    [-0.04, 1.37, -0.015],
    [-0.12, 1.33, 0.008],
    [-0.18, 1.28, 0.015],
    [-0.21, 1.32, 0.008],
  ], [0.044, 0.048, 0.032, 0.010], {n: 5, c: [HAIR_W, HAIR_W, HAIR_M], flat: 0.65})

  // Five sweeping S-curve locks flowing toward +x (white -> pale gold -> rich gold)
  const locks = [
    // Top cresting wave
    [[0.02, 1.39, 0.01], [0.19, 1.44, 0.02], [0.38, 1.41, 0.03], [0.54, 1.46, 0.01]],
    // Upper main wave
    [[0.06, 1.36, 0.00], [0.24, 1.40, 0.01], [0.44, 1.37, 0.02], [0.60, 1.42, 0.00]],
    // Mid-front wave
    [[0.08, 1.31, -0.01], [0.26, 1.34, 0.00], [0.45, 1.31, 0.01], [0.58, 1.36, -0.01]],
    // Mid-back wave (shapes the back view)
    [[0.04, 1.31, 0.05], [0.22, 1.35, 0.06], [0.40, 1.32, 0.06], [0.55, 1.37, 0.04]],
    // Lower sweeping wave
    [[0.06, 1.24, 0.02], [0.22, 1.25, 0.03], [0.39, 1.24, 0.03], [0.51, 1.29, 0.01]],
  ]
  const lockR = [
    [0.052, 0.058, 0.042, 0.011],
    [0.056, 0.062, 0.046, 0.012],
    [0.048, 0.054, 0.040, 0.010],
    [0.054, 0.060, 0.044, 0.012],
    [0.046, 0.050, 0.036, 0.010],
  ]
  for (let i = 0; i < locks.length; i++) {
    limb(b, locks[i], lockR[i], {n: 5, c: [HAIR_W, HAIR_M, HAIR_G], flat: 0.62})
  }
}
