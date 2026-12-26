import {limb} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const FOIL_W = '#f5f7fa'
const FOIL_1 = '#d4d9e2'
const FOIL_2 = '#a4acb8'
const FOIL_3 = '#767e8c'
const FOIL_4 = '#4d535e'
const GREEN = '#45d929'
const GREEN_HI = '#9dff6b'
const GREEN_DK = '#216316'
const RED = '#e02028'
const RED_HI = '#ff6363'
const RED_DK = '#960e16'
const VIOLET = '#cf2894'
const GOLD = '#ebb822'
const MOUTH = '#262930'

// Crumpled faceted foil clump: overlapping low-poly octahedra/icosahedra in 4 crisp grays + white edges
function foilMass(b, x, y, z, r, s = [1, 1, 1]) {
  b.ball(r, x, y, z, {c: [FOIL_3, FOIL_1], detail: 1, s})
  b.ball(r * 0.88, x + r * 0.14, y + r * 0.10, z - r * 0.08, {c: [FOIL_2, FOIL_W], detail: 0, ry: 0.7, rx: 0.4, s})
  b.ball(r * 0.86, x - r * 0.14, y - r * 0.08, z + r * 0.10, {c: [FOIL_4, FOIL_2], detail: 0, ry: -0.6, rz: 0.5, s})
}

export default b => {
  // Four pointed crumpled-foil legs standing on y = 0
  const legs = [
    [[0.0, 0.36, -0.05], [0.0, 0.18, -0.09], [0.0, 0.004, -0.10]],
    [[-0.14, 0.38, 0.0], [-0.24, 0.22, -0.02], [-0.28, 0.04, -0.03]],
    [[0.14, 0.38, 0.0], [0.24, 0.22, -0.02], [0.28, 0.04, -0.03]],
    [[0.0, 0.36, 0.08], [0.0, 0.18, 0.13], [0.0, 0.02, 0.14]],
  ]
  for (let i = 0; i < legs.length; i++) {
    limb(b, legs[i], [0.082, 0.056, 0.010], {n: 5, c: [FOIL_3, FOIL_1, FOIL_W]})
  }

  // Crumpled foil lower torso / belly (y ~ 0.44)
  foilMass(b, 0, 0.45, 0, 0.22, [1.05, 0.88, 0.82])
  // Extra white crinkle ridge on belly & back
  b.ball(0.080, 0.04, 0.46, -0.15, {c: FOIL_W, gem: true, ry: 0.4})
  b.ball(0.085, -0.05, 0.46, 0.14, {c: FOIL_1, gem: true, rx: 0.5})

  // One patch of GOLD foil on -x hip and one patch of VIOLET foil on +x hip
  b.ball(0.072, -0.18, 0.46, -0.09, {c: GOLD, gem: true, s: [1.1, 0.55, 0.85], rz: -0.4})
  b.ball(0.072, 0.18, 0.46, -0.09, {c: VIOLET, gem: true, s: [1.1, 0.55, 0.85], rz: 0.4})

  // Big crumpled foil head (y ~ 0.80)
  foilMass(b, 0, 0.80, 0, 0.29, [1.08, 0.96, 0.84])
  // Bright white crumpled edge facets around head & back
  b.ball(0.10, 0.0, 0.96, -0.14, {c: FOIL_W, gem: true, s: [1.3, 0.6, 0.75]})
  b.ball(0.11, 0.14, 0.84, 0.15, {c: FOIL_1, gem: true, s: [1.0, 1.1, 0.75]})
  b.ball(0.11, -0.14, 0.78, 0.16, {c: FOIL_3, gem: true, s: [1.0, 1.0, 0.75]})

  // Second violet foil patch on top-left (-x) brow (matching ref!)
  b.ball(0.085, -0.17, 1.01, -0.09, {c: VIOLET, gem: true, s: [1.25, 0.48, 0.8], rz: 0.55})

  // Two big glowing faceted emerald-green gem eyes
  for (const s of [-1, 1]) {
    b.at(s * 0.125, 0.84, -0.228, -s * 0.30, () => {
      b.lathe([[0.090, 0], [0.094, 0.020], [0.076, 0.036], [0, 0.036]], 0, 0, 0.015, {n: 7, rx: PI / 2, c: GREEN_DK})
      b.lathe([[0.078, 0], [0.068, 0.028], [0.036, 0.044], [0, 0.048]], 0, 0, -0.018, {n: 7, rx: PI / 2, c: [GREEN, GREEN_HI], glow: true})
    })
  }

  // Wide toothy crinkled grin mouth
  b.ball(0.165, 0, 0.70, -0.215, {c: MOUTH, s: [1.22, 0.58, 0.38], detail: 0})
  // Crumpled foil lower jaw lip & upper cheek ridge
  limb(b, [
    [-0.19, 0.72, -0.205],
    [-0.09, 0.63, -0.255],
    [0.0, 0.61, -0.265],
    [0.09, 0.63, -0.255],
    [0.19, 0.72, -0.205],
  ], [0.026, 0.032, 0.034, 0.032, 0.026], {n: 5, c: [FOIL_2, FOIL_W, FOIL_1]})
  // Small foil cheek crinkle under eyes
  limb(b, [
    [-0.18, 0.74, -0.215],
    [0.0, 0.72, -0.265],
    [0.18, 0.74, -0.215],
  ], [0.020, 0.024, 0.020], {n: 4, c: [FOIL_1, FOIL_W]})

  // Two arms with big crumpled-foil C-shaped claw hands!
  for (const s of [-1, 1]) {
    // Arm
    limb(b, [
      [s * 0.20, 0.56, 0.0],
      [s * 0.34, 0.62, -0.02],
      [s * 0.44, 0.70, -0.04],
    ], [0.056, 0.048, 0.046], {n: 5, c: [FOIL_3, FOIL_1, FOIL_W]})
    // Upper pincer claw
    limb(b, [
      [s * 0.43, 0.70, -0.04],
      [s * 0.47, 0.80, -0.05],
      [s * 0.55, 0.84, -0.06],
    ], [0.044, 0.038, 0.016], {n: 5, c: [FOIL_1, FOIL_W]})
    // Lower pincer claw
    limb(b, [
      [s * 0.43, 0.69, -0.04],
      [s * 0.53, 0.68, -0.05],
      [s * 0.58, 0.75, -0.06],
    ], [0.044, 0.038, 0.016], {n: 5, c: [FOIL_3, FOIL_1]})
  }

  // Two twisted foil feelers topped with crinkly bright RED foil balls!
  for (const s of [-1, 1]) {
    const tipX = s * 0.25, tipY = 1.31, tipZ = -0.02
    limb(b, [
      [s * 0.09, 1.03, -0.02],
      [s * 0.14, 1.14, -0.04],
      [s * 0.18, 1.24, -0.01],
      [tipX, tipY, tipZ],
    ], [0.028, 0.022, 0.020, 0.018], {n: 5, c: [FOIL_2, FOIL_W, FOIL_3]})
    // Faceted crinkly red foil ball
    b.ball(0.082, tipX, tipY + 0.02, tipZ, {c: [RED_DK, RED_HI], detail: 1})
    b.ball(0.065, tipX + s * 0.02, tipY + 0.04, tipZ - 0.03, {c: RED_HI, gem: true})
  }
}
