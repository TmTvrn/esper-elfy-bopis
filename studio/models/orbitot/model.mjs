import {limb} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const CREAM = '#f2ebd6'
const CREAM_SH = '#d4ccb4'
const ORANGE = '#e66816'
const ORANGE_HI = '#ff8c38'
const ORANGE_DK = '#b34608'
const OLIVE = '#7b9126'
const OLIVE_HI = '#9cb33e'
const CHROME = '#dce2e8'
const CHROME_M = '#9ca5b0'
const CHROME_DK = '#5e6670'
const DOME = '#6b401e'
const COIL = '#ffb81c'
const COIL_HI = '#fff078'
const MOUTH = '#2b201c'
const INK = '#1a1514'

export default b => {
  // Retro saucer pedestal foot on y = 0 + sleek flared chrome stem
  b.lathe([
    [0.20, 0.0],
    [0.21, 0.025],
    [0.19, 0.042],
    [0.14, 0.060],
    [0.08, 0.072],
  ], 0, 0, 0, {n: 14, c: [OLIVE, ORANGE, CREAM]})
  b.lathe([
    [0.085, 0.068],
    [0.048, 0.11],
    [0.036, 0.17],
    [0.065, 0.24],
    [0.095, 0.27],
  ], 0, 0, 0, {n: 12, c: [CHROME_DK, CHROME]})

  // Main retro cream egg body (y: 0.25..0.82)
  b.lathe([
    [0.0, 0.24],
    [0.17, 0.28],
    [0.29, 0.40],
    [0.34, 0.56],
    [0.33, 0.72],
    [0.28, 0.82],
    [0.0, 0.83],
  ], 0, 0, 0, {n: 16, c: [CREAM_SH, CREAM]})

  // Upper orange collar band around top of egg (below chrome dome rim)
  b.lathe([
    [0.326, 0.73],
    [0.312, 0.78],
    [0.288, 0.825],
  ], 0, 0, 0, {n: 16, c: [ORANGE, ORANGE_HI]})

  // Clean petal shapes wrapping around the lower belly (6 alternating orange & olive petals!)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + PI / 6
    const col = i % 2 === 0 ? ORANGE : OLIVE
    b.at(0, 0, 0, a, () => {
      // Curved raised petal hugging the lower egg contour
      limb(b, [
        [0, 0.28, -0.18],
        [0, 0.37, -0.29],
        [0, 0.48, -0.34],
        [0, 0.56, -0.345],
      ], [0.055, 0.088, 0.082, 0.048], {n: 6, c: col, flat: 0.35})
    })
  }

  // Retro starburst emblem on sides/back of egg
  for (const s of [-1, 1]) {
    b.ball(0.020, s * 0.335, 0.65, 0.04, {c: OLIVE_HI, gem: true})
    for (let k = 0; k < 3; k++) {
      const ang = (k * PI) / 3
      limb(b, [
        [s * 0.335, 0.65 - cos(ang) * 0.065, 0.04 - sin(ang) * 0.065],
        [s * 0.335, 0.65 + cos(ang) * 0.065, 0.04 + sin(ang) * 0.065],
      ], [0.006, 0.006], {n: 4, c: OLIVE})
    }
  }

  // Gleaming chrome collar ring at base of glass dome (y = 0.83)
  b.ring(0.285, 0.022, 0, 0.83, 0, {n: 16, m: 5, rx: PI / 2, c: [CHROME_DK, CHROME]})

  // Glowing golden heating coil inside the dome (helix + central post, glow: true!)
  b.cyl(0.022, 0.28, 0, 0.97, 0, {n: 8, c: CHROME_M})
  const coilPts = []
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    const a = t * tau * 3.2
    const r = 0.095 - t * 0.022
    coilPts.push([cos(a) * r, 0.85 + t * 0.24, sin(a) * r])
  }
  limb(b, coilPts, Array(coilPts.length).fill(0.015), {n: 5, c: [COIL, COIL_HI], glow: true})

  // Clear smoked-brown glass dome (y: 0.83..1.18, glass: true) + chrome finial knob on top
  b.lathe([
    [0.278, 0.83],
    [0.268, 0.94],
    [0.228, 1.05],
    [0.145, 1.13],
    [0.055, 1.165],
    [0.0, 1.175],
  ], 0, 0, 0, {n: 14, c: DOME, glass: true})
  b.cyl(0.028, 0.022, 0, 1.18, 0, {n: 8, c: CHROME})
  b.ball(0.020, 0, 1.195, 0, {c: CHROME, detail: 0})

  // Wide chrome grin on front of egg (y = 0.62) with pointed chrome teeth!
  b.ball(0.165, 0, 0.61, -0.315, {c: MOUTH, s: [1.18, 0.56, 0.34], detail: 0})
  // Upper & lower chrome lip rims
  limb(b, [
    [-0.19, 0.65, -0.29], [-0.09, 0.635, -0.345], [0, 0.63, -0.362],
    [0.09, 0.635, -0.345], [0.19, 0.65, -0.29],
  ], [0.018, 0.018, 0.018, 0.018, 0.018], {n: 5, c: CHROME})
  limb(b, [
    [-0.19, 0.65, -0.29], [-0.11, 0.56, -0.34], [0, 0.535, -0.362],
    [0.11, 0.56, -0.34], [0.19, 0.65, -0.29],
  ], [0.018, 0.018, 0.018, 0.018, 0.018], {n: 5, c: CHROME_M})
  // Five pointed chrome teeth hanging inside the grin
  for (let i = -2; i <= 2; i++) {
    const tx = i * 0.056
    const tz = -0.352 + Math.abs(i) * 0.014
    limb(b, [[tx, 0.63, tz], [tx, 0.558, tz - 0.008]], [0.022, 0.004], {n: 4, c: CHROME})
  }

  // Two bright orange eyes on curved chrome stalks with 4-point star pupils!
  for (const s of [-1, 1]) {
    // Chrome socket + stalk
    b.ball(0.030, s * 0.14, 0.77, -0.275, {c: CHROME_M, detail: 0})
    limb(b, [
      [s * 0.14, 0.77, -0.275],
      [s * 0.175, 0.87, -0.355],
      [s * 0.185, 0.96, -0.385],
    ], [0.020, 0.017, 0.022], {n: 6, c: CHROME})
    // Orange eye ball + white/cream rim + crisp 4-point star pupil
    const ex = s * 0.185, ey = 0.985, ez = -0.39
    b.ball(0.088, ex, ey, ez, {c: [ORANGE_DK, ORANGE_HI], detail: 1})
    b.at(ex, ey, ez - 0.082, 0, () => {
      // 4-point star pupil (two crossed stretched diamonds)
      b.ball(0.048, 0, 0, 0, {c: INK, gem: true, s: [0.32, 1.0, 0.25]})
      b.ball(0.048, 0, 0, 0, {c: INK, gem: true, s: [1.0, 0.32, 0.25]})
      // Small glossy highlight dot
      b.ball(0.014, 0.028, 0.032, -0.005, {c: '#ffffff', glow: true, gem: true})
    })
  }

  // Two articulated chrome pincer arms from orange shoulder sockets
  for (const s of [-1, 1]) {
    // Orange shoulder socket + chrome cuff
    b.ball(0.068, s * 0.32, 0.58, -0.02, {c: ORANGE, detail: 0})
    // Articulated arm
    limb(b, [
      [s * 0.33, 0.58, -0.02],
      [s * 0.39, 0.54, -0.14],
      [s * 0.38, 0.55, -0.26],
    ], [0.034, 0.028, 0.030], {n: 6, c: [CHROME_DK, CHROME]})
    // C-shaped chrome pincer claws
    limb(b, [
      [s * 0.38, 0.55, -0.26],
      [s * 0.39, 0.62, -0.33],
      [s * 0.36, 0.63, -0.40],
    ], [0.022, 0.018, 0.008], {n: 5, c: CHROME})
    limb(b, [
      [s * 0.38, 0.55, -0.26],
      [s * 0.39, 0.48, -0.33],
      [s * 0.36, 0.47, -0.40],
    ], [0.022, 0.018, 0.008], {n: 5, c: CHROME_M})
  }
}
