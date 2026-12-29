import {limb, eye} from 'parts'
import {PI} from 'kit'

const TEAL = '#34b5c4'
const TEAL_HI = '#8eeaf2'
const TEAL_DK = '#1b7a87'
const AMBER = '#f2a61c'
const AMBER_HI = '#ffd45c'
const PINK = '#eb4486'
const PINK_HI = '#ff7eb0'
const VIOLET = '#6e24b5'
const VIOLET_HI = '#9b4ee0'
const WHITE = '#f5f2eb'
const WHITE_SH = '#d6d0c4'
const GOLD = '#f0b822'
const GOLD_DK = '#b38110'

export default b => {
  // Standing right leg (-x, touching y = 0 in white bootie sock!)
  b.lathe([
    [0.0, 0.0],
    [0.042, 0.005],
    [0.048, 0.055],
    [0.040, 0.135],
    [0.046, 0.165],
    [0.0, 0.17],
  ], -0.02, 0, -0.01, {n: 8, c: [WHITE_SH, WHITE]})
  b.ball(0.016, -0.02, 0.145, -0.055, {c: TEAL, gem: true})
  // Standing leg in crisp stratified jelly bands (violet calf -> pink thigh -> violet knee!)
  limb(b, [[-0.02, 0.16, -0.01], [-0.03, 0.34, -0.01]], [0.036, 0.042], {n: 7, c: [VIOLET, PINK]})
  limb(b, [[-0.03, 0.34, -0.01], [-0.05, 0.56, 0.0]], [0.044, 0.056], {n: 7, c: [PINK, VIOLET_HI]})

  // Lifted bent left leg (+x, gracefully kicked up in dancer pose!)
  limb(b, [[0.05, 0.56, 0.0], [0.07, 0.38, -0.02]], [0.054, 0.042], {n: 7, c: [VIOLET, PINK]})
  limb(b, [[0.07, 0.38, -0.02], [0.16, 0.39, 0.03]], [0.040, 0.034], {n: 7, c: [PINK_HI, AMBER]})
  b.lathe([
    [0.0, 0.0],
    [0.042, 0.02],
    [0.044, 0.08],
    [0.038, 0.13],
    [0.0, 0.14],
  ], 0.18, 0.34, 0.04, {n: 8, rz: -0.45, c: [WHITE_SH, WHITE]})

  // Slender jelly dancer torso in FOUR CRISP HORIZONTAL BANDS (violet -> pink -> amber -> teal!)
  // Band 1: Violet hips (0.53..0.63)
  b.lathe([[0.0, 0.53], [0.105, 0.56], [0.115, 0.63]], 0, 0, 0, {n: 12, c: [VIOLET, VIOLET_HI]})
  // Band 2: Pink lower waist (0.63..0.73)
  b.lathe([[0.115, 0.63], [0.088, 0.73]], 0, 0, 0, {n: 12, c: [PINK, PINK_HI]})
  // Band 3: Amber upper torso (0.73..0.85)
  b.lathe([[0.088, 0.73], [0.095, 0.85]], 0, 0, 0, {n: 12, c: [AMBER, AMBER_HI]})
  // Band 4: Teal shoulders & neck (0.85..1.00)
  b.lathe([[0.095, 0.85], [0.082, 0.91], [0.038, 0.94], [0.034, 1.00], [0.0, 1.00]], 0, 0, 0, {n: 12, c: [TEAL_HI, TEAL]})

  // White draped dancer wrap/sarong + diagonal bodice sash + silver/teal waist clasp!
  b.lathe([
    [0.185, 0.44],
    [0.165, 0.56],
    [0.130, 0.68],
    [0.096, 0.74],
  ], -0.01, 0, 0.01, {n: 10, arc: PI * 1.45, ry: PI * 0.42, c: [WHITE_SH, WHITE]})
  limb(b, [
    [-0.06, 0.91, -0.04],
    [0.0, 0.82, -0.095],
    [0.08, 0.73, -0.075],
    [0.06, 0.74, 0.085],
    [-0.05, 0.88, 0.075],
  ], [0.024, 0.030, 0.028, 0.026, 0.022], {n: 5, c: WHITE, flat: 0.45})
  b.ring(0.098, 0.014, 0, 0.72, 0, {n: 12, m: 4, rx: PI / 2, c: WHITE_SH})
  b.ring(0.032, 0.011, 0.102, 0.71, -0.03, {n: 8, m: 4, ry: -0.5, c: TEAL_HI})

  // Graceful dancer arms: -x raised holding hanging layered glass drop; +x extended out!
  limb(b, [
    [-0.08, 0.89, 0.0],
    [-0.17, 1.02, -0.02],
    [-0.24, 1.22, -0.02],
  ], [0.034, 0.028, 0.022], {n: 6, c: [TEAL, AMBER, PINK]})
  limb(b, [[-0.24, 1.22, -0.02], [-0.28, 1.24, -0.02], [-0.31, 1.21, -0.02]], [0.020, 0.018, 0.012], {n: 5, c: TEAL_HI})

  // Hanging layered glass drop with the EXACT SAME 4 CLEAN HORIZONTAL BANDS (violet -> pink -> amber -> teal!)
  const dx = -0.31, dz = -0.02
  limb(b, [[dx, 1.21, dz], [dx, 1.14, dz]], [0.008, 0.012], {n: 5, c: TEAL_HI})
  b.lathe([[0.0, 0.84], [0.052, 0.90]], dx, 0, dz, {n: 10, c: [VIOLET, VIOLET_HI]})
  b.lathe([[0.052, 0.90], [0.080, 0.96]], dx, 0, dz, {n: 10, c: [PINK, PINK_HI]})
  b.lathe([[0.080, 0.96], [0.084, 1.03]], dx, 0, dz, {n: 10, c: [AMBER, AMBER_HI]})
  b.lathe([[0.084, 1.03], [0.068, 1.09], [0.032, 1.14], [0.0, 1.18]], dx, 0, dz, {n: 10, c: [WHITE, TEAL]})
  // Outer clear glass sheen shell around the drop
  b.lathe([
    [0.0, 0.835],
    [0.058, 0.90],
    [0.088, 0.96],
    [0.092, 1.03],
    [0.074, 1.09],
    [0.036, 1.14],
    [0.0, 1.19],
  ], dx, 0, dz, {n: 10, c: TEAL_HI, glass: true})

  // +x arm (extended outward gracefully)
  limb(b, [
    [0.08, 0.89, 0.0],
    [0.18, 0.77, -0.02],
    [0.31, 0.72, -0.03],
  ], [0.034, 0.028, 0.022], {n: 6, c: [TEAL, AMBER, PINK]})
  limb(b, [[0.31, 0.72, -0.03], [0.36, 0.74, -0.03]], [0.018, 0.009], {n: 4, c: TEAL_HI})
  limb(b, [[0.31, 0.72, -0.03], [0.36, 0.70, -0.03]], [0.016, 0.008], {n: 4, c: PINK_HI})

  // Luminous teal jelly head (teardrop-oval, y: 0.98..1.21)
  b.lathe([
    [0.0, 0.98],
    [0.072, 1.01],
    [0.096, 1.07],
    [0.092, 1.14],
    [0.058, 1.19],
    [0.0, 1.21],
  ], 0, 0, 0, {n: 12, c: [TEAL_DK, TEAL_HI]})

  // Cute round GOLD eyes & gentle smile!
  for (const s of [-1, 1]) {
    eye(b, s * 0.044, 1.075, -0.088, 0.024, {iris: GOLD, rim: GOLD_DK, turn: -s * 0.35})
  }
  limb(b, [[-0.020, 1.032, -0.088], [0, 1.026, -0.092], [0.020, 1.032, -0.088]], [0.005, 0.005, 0.005], {n: 4, c: TEAL_DK})

  // Hair as ONE long sleek teal jelly drop rising from a gold cuff on top of head and drooping down +x!
  b.ring(0.034, 0.014, 0.06, 1.20, 0.02, {n: 8, m: 4, rz: -0.65, c: GOLD})
  limb(b, [
    [0.04, 1.18, 0.02],
    [0.12, 1.25, 0.03],
    [0.19, 1.22, 0.04],
    [0.21, 1.10, 0.05],
    [0.19, 1.00, 0.05],
  ], [0.026, 0.032, 0.038, 0.052, 0.060], {n: 8, c: [TEAL_HI, TEAL, TEAL_DK, TEAL_HI]})
  b.ball(0.062, 0.19, 0.98, 0.05, {c: [TEAL, TEAL_HI], detail: 1, s: [0.95, 1.15, 0.95]})
}
