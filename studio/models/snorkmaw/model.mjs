import {limb} from 'parts'
import {PI, sin, cos} from 'kit'

const SKIN = '#597a26'
const SKIN_DK = '#3c5418'
const MOSS = '#8cb530'
const BELLY = '#b8aa74'
const BELLY_SH = '#8f8254'
const PAW = '#594f47'
const PAW_DK = '#3b332d'
const YELLOW = '#f5c618'
const BLACK = '#212226'
const STEEL = '#52575e'
const PIPE = '#565c4a'
const PIPE_DK = '#363b2e'
const MAW = '#4a181c'
const TUSK = '#e6dec4'
const EYE_Y = '#ffe226'

export default b => {
  // Two thick stubby brute legs with 3-toed brown-grey feet standing squarely on y = 0
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.25, 0.54, 0.08],
      [s * 0.32, 0.32, 0.05],
      [s * 0.34, 0.10, 0.02],
    ], [0.16, 0.14, 0.12], {n: 6, c: [SKIN_DK, SKIN]})
    // Foot pad touching y = 0
    b.chamfer(0.22, 0.10, 0.26, s * 0.34, 0.05, -0.02, {r: 0.02, c: [PAW_DK, PAW]})
    for (const tx of [-0.07, 0, 0.07]) {
      b.ball(0.044, s * 0.34 + tx, 0.042, -0.15, {c: PAW, detail: 0})
    }
  }

  // Heavy hunched brute torso (wide rounded back + distinct 3 greens: dark skin, lime moss, khaki belly)
  b.ball(0.45, 0, 0.78, 0.06, {c: [SKIN_DK, SKIN], detail: 1, s: [1.14, 0.96, 1.02]})
  // Lime-moss patches on upper back, shoulders & flanks
  b.ball(0.28, 0, 0.96, 0.24, {c: MOSS, detail: 0, s: [1.3, 0.95, 0.75]})
  for (const s of [-1, 1]) {
    b.ball(0.20, s * 0.32, 0.86, 0.16, {c: MOSS, detail: 0})
  }
  // Distinct pale khaki-green belly panel on lower front
  b.ball(0.32, 0, 0.62, -0.14, {c: [BELLY_SH, BELLY], detail: 0, s: [1.05, 0.85, 0.85]})

  // Massive forward-jutting underbite jaw & head (y: 0.56..1.04)
  // Upper brow dome & furrowed angry brow ridge
  b.ball(0.26, 0, 0.96, -0.26, {c: [SKIN, MOSS], detail: 0, s: [1.15, 0.72, 0.92]})
  b.chamfer(0.38, 0.10, 0.18, 0, 0.96, -0.44, {r: 0.025, c: SKIN_DK})
  // Two small fierce glowing yellow squinted eyes under the heavy brow
  for (const s of [-1, 1]) {
    b.box(0.075, 0.036, 0.04, s * 0.095, 0.905, -0.48, {c: EYE_Y, glow: true, rz: -s * 0.24})
  }
  // Dark open maw cavity
  b.ball(0.24, 0, 0.80, -0.34, {c: MAW, detail: 0, s: [1.12, 0.65, 0.72]})
  // Huge chunky protruding khaki underbite jaw!
  b.chamfer(0.46, 0.22, 0.30, 0, 0.69, -0.42, {r: 0.055, top: [1.08, 1.05], c: [BELLY_SH, BELLY]})
  // Four thick upward-jutting tusks along the lower jaw rim
  for (const [tx, th, tr] of [[-0.17, 0.13, 0.032], [-0.07, 0.08, 0.024], [0.07, 0.08, 0.024], [0.17, 0.13, 0.032]]) {
    limb(b, [[tx, 0.78, -0.51], [tx * 1.06, 0.78 + th, -0.53]], [tr, 0.006], {n: 5, c: TUSK})
  }

  // Gunmetal harness & black-and-yellow hazard-striped shoulder plates!
  for (const s of [-1, 1]) {
    // Harness straps front & back
    limb(b, [
      [s * 0.22, 1.16, 0.05],
      [s * 0.32, 0.96, -0.24],
      [s * 0.34, 0.68, -0.18],
    ], [0.048, 0.048, 0.044], {n: 4, c: STEEL, flat: 0.45})
    limb(b, [
      [s * 0.22, 1.16, 0.12],
      [s * 0.30, 0.88, 0.42],
      [s * 0.26, 0.62, 0.38],
    ], [0.048, 0.048, 0.044], {n: 4, c: STEEL, flat: 0.45})

    // Hazard-striped shoulder pauldron (alternating yellow & black sloped armor plates)
    b.at(s * 0.46, 1.04, 0.02, 0, () => {
      for (let k = 0; k < 5; k++) {
        const col = k % 2 === 0 ? YELLOW : BLACK
        const offset = (k - 2) * 0.075
        b.box(0.24, 0.065, 0.072, 0, -Math.abs(k - 2) * 0.012, offset, {c: col, rz: -s * 0.45})
      }
    })
  }

  // Two heavy exhaust snorkel pipes rising from shoulder mounts with bright yellow rims!
  for (const s of [-1, 1]) {
    // Riveted steel collar base on shoulder
    b.cyl(0.145, 0.12, s * 0.23, 1.18, 0.08, {n: 8, r2: 0.115, c: [BLACK, STEEL]})
    // Hazard stripe collar accents
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2
      b.box(0.04, 0.09, 0.04, s * 0.23 + cos(a) * 0.12, 1.18, 0.08 + sin(a) * 0.12, {c: k % 2 === 0 ? YELLOW : BLACK})
    }
    // Curved ribbed snorkel pipe bending forward-outward
    const tipX = s * 0.34, tipY = 1.56, tipZ = -0.08
    limb(b, [
      [s * 0.23, 1.22, 0.08],
      [s * 0.25, 1.42, 0.07],
      [s * 0.29, 1.54, 0.01],
      [tipX, tipY, tipZ],
    ], [0.090, 0.082, 0.080, 0.086], {n: 8, c: [PIPE_DK, PIPE]})
    // Bright yellow flared pipe rim + dark recessed grill opening
    b.ring(0.098, 0.026, tipX, tipY, tipZ - 0.01, {n: 10, m: 5, ry: -s * 0.28, c: YELLOW})
    b.cyl(0.078, 0.04, tipX, tipY, tipZ, {n: 8, rx: PI / 2, ry: -s * 0.28, c: BLACK})
  }

  // Left arm (+x): massive brute arm planted solidly on the ground (y = 0)!
  limb(b, [
    [0.44, 0.96, 0.02],
    [0.58, 0.64, -0.06],
    [0.52, 0.22, -0.14],
  ], [0.18, 0.155, 0.145], {n: 6, c: [MOSS, SKIN, PAW]})
  // Big 4-fingered ground hand planted flat on y = 0
  b.chamfer(0.26, 0.11, 0.26, 0.50, 0.055, -0.18, {r: 0.025, c: [PAW_DK, PAW]})
  for (const fx of [-0.095, -0.032, 0.032, 0.095]) {
    limb(b, [[0.50 + fx, 0.075, -0.28], [0.50 + fx * 1.15, 0.035, -0.38]], [0.032, 0.024], {n: 5, c: PAW})
  }

  // Right arm (-x): bent elbow raised with chunky hand beckoning!
  limb(b, [
    [-0.44, 0.96, 0.02],
    [-0.60, 0.72, -0.04],
    [-0.62, 0.86, -0.22],
  ], [0.18, 0.15, 0.135], {n: 6, c: [MOSS, SKIN, PAW]})
  // Chunky palm + 3 curled beckoning fingers + thumb
  b.chamfer(0.18, 0.18, 0.14, -0.63, 0.92, -0.26, {r: 0.035, c: PAW})
  for (const [fx, fy] of [[-0.05, 0.08], [0.01, 0.10], [0.06, 0.07]]) {
    limb(b, [
      [-0.63 + fx, 0.98 + fy * 0.5, -0.28],
      [-0.63 + fx, 1.07 + fy * 0.5, -0.32],
      [-0.60 + fx, 1.08 + fy * 0.3, -0.24],
    ], [0.030, 0.026, 0.020], {n: 5, c: [PAW, PAW_DK]})
  }
  limb(b, [[-0.55, 0.90, -0.26], [-0.51, 0.95, -0.34]], [0.030, 0.022], {n: 5, c: PAW})
}
