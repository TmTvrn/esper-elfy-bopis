import {loft, limb} from 'parts'

const SAUCER = '#fcf5e3'
const SAUCER_SH = '#e3d5ba'
const CUP = '#d94c73'
const CUP_DARK = '#a83256'
const GOLD = '#edb83b'
const WATER = '#8ae0e6'
const FOAM = '#ffffff'
const CACTUS = '#52b554'
const CACTUS_HI = '#72cf67'
const CACTUS_DARK = '#3b8c40'
const SPINE = '#f7edd2'
const PETAL = '#ff6b8b'
const PETAL_HI = '#ff9cb2'
const STAMEN = '#ffd447'
const BISCUIT = '#d6974f'
const BISCUIT_JAM = '#b8354b'
const EYE = '#242230'
const BLUSH = '#f28594'

export default b => {
  // === CREAM PORCELAIN SAUCER WITH DELICATE GOLD RIM (floor at y = 0.00) ===
  b.cyl(0.056, 0.006, 0, 0.003, 0, {n: 12, c: SAUCER_SH})
  b.cyl(0.083, 0.006, 0, 0.011, 0, {n: 14, c: GOLD})
  b.cyl(0.078, 0.008, 0, 0.0125, 0, {n: 14, c: SAUCER})

  // === TEA BISCUIT RESTING ON THE CREAM SAUCER (front-left) ===
  b.at(-0.052, 0.0165, -0.044, 0.42, () => {
    b.cyl(0.019, 0.007, 0, 0.0035, 0, {n: 8, c: BISCUIT})
    b.cyl(0.008, 0.003, 0, 0.0075, 0, {n: 6, c: BISCUIT_JAM})
  })

  // === ROSE-BERRY TEACUP WITH GOLD RIM & CURVED HANDLE ===
  loft(b, [
    [0.014, 0.036, 0.036],
    [0.026, 0.050, 0.050],
    [0.054, 0.064, 0.064],
    [0.086, 0.068, 0.068],
    [0.092, 0.070, 0.070],
  ], {n: 14, c: [CUP_DARK, CUP]})
  // Gold rim lip
  b.cyl(0.071, 0.006, 0, 0.091, 0, {n: 14, c: GOLD})
  // Curved teacup ear handle on right (+x)
  limb(b, [
    [0.062, 0.078, 0],
    [0.088, 0.076, 0],
    [0.096, 0.056, 0],
    [0.086, 0.036, 0],
    [0.056, 0.032, 0],
  ], [0.006, 0.0065, 0.0065, 0.006, 0.0055], {n: 5, c: CUP})

  // === SPA BATHWATER & BUBBLY WHITE FOAM ===
  b.cyl(0.065, 0.006, 0, 0.0925, 0, {n: 12, c: WATER})
  const bubbles = [
    [-0.040, 0.096, -0.028, 0.013],
    [-0.020, 0.098, -0.044, 0.012],
    [0.018, 0.096, -0.045, 0.013],
    [0.042, 0.095, -0.026, 0.011],
    [-0.044, 0.095, 0.024, 0.012],
    [0.000, 0.097, 0.044, 0.013],
    [0.040, 0.095, 0.028, 0.012],
    [-0.004, 0.100, -0.052, 0.009],
  ]
  for (const [fx, fy, fz, fr] of bubbles) {
    b.ball(fr, fx, fy, fz, {c: FOAM, detail: 0})
  }

  // === SMALL THORNY CACTUS BEING WITH FAT RIBS (y = 0.088 to 0.180) ===
  b.ball(0.042, 0, 0.132, 0, {c: CACTUS_DARK, s: [1.0, 1.15, 1.0], detail: 0})
  // 6 fat rounded cactus ribs around the body
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6
    const rx = Math.cos(a) * 0.024
    const rz = Math.sin(a) * 0.024
    const col = i % 2 === 0 ? CACTUS : CACTUS_HI
    b.ball(0.024, rx, 0.134, rz, {c: col, s: [0.85, 1.75, 0.85], detail: 0})
    // Small cream thorns along each rib (skip the front-most face area)
    if (rz > -0.015) {
      b.box(0.014, 0.0028, 0.0028, rx * 1.85, 0.150, rz * 1.85, {c: SPINE, ry: -a})
      b.box(0.014, 0.0028, 0.0028, rx * 1.85, 0.126, rz * 1.85, {c: SPINE, ry: -a})
    }
  }

  // === ARMS DRAPED RELAXED OVER THE TEACUP RIM ===
  // Left arm resting over left rim
  limb(b, [
    [-0.036, 0.118, -0.004],
    [-0.056, 0.112, -0.010],
    [-0.072, 0.098, -0.012],
    [-0.074, 0.086, -0.012],
  ], [0.012, 0.0115, 0.0105, 0.009], {n: 6, c: CACTUS_HI})
  // Right arm resting over right rim (near front-right, clear of handle)
  limb(b, [
    [0.036, 0.118, -0.008],
    [0.054, 0.112, -0.020],
    [0.068, 0.098, -0.026],
    [0.070, 0.086, -0.028],
  ], [0.012, 0.0115, 0.0105, 0.009], {n: 6, c: CACTUS_HI})

  // === PEACEFUL CLOSED EYES, ROSY CHEEKS & BLISSFUL SMILE ===
  // Closed happy eye arcs
  for (const s of [-1, 1]) {
    b.box(0.014, 0.0038, 0.004, s * 0.017, 0.146, -0.044, {c: EYE, rz: s * 0.22, ry: -s * 0.25})
    b.box(0.011, 0.006, 0.004, s * 0.024, 0.135, -0.041, {c: BLUSH, ry: -s * 0.35})
  }
  // Content tiny bath smile
  b.box(0.012, 0.0035, 0.004, 0, 0.130, -0.045, {c: EYE})

  // === OPENING FLOWER ON THE CROWN (y = 0.174 to 0.200) ===
  b.ball(0.011, 0, 0.180, 0, {c: STAMEN, detail: 0})
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    b.at(0, 0.178, 0, a, () => {
      b.box(0.014, 0.005, 0.024, 0, 0.006, -0.015, {c: i % 2 === 0 ? PETAL : PETAL_HI, rx: -0.45})
    })
  }
}
