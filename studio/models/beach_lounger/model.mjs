import {limb} from 'parts'

const WOOD = '#ba7441'
const WOOD_DARK = '#874e26'
const SLING = '#fcf8f0'
const SLING_SH = '#ebe4d6'
const SLING_BACK = '#9c968d'
const LEG = '#3d455c'
const WHEEL = '#2a2e3d'
const BRASS = '#e0ad38'
const TOWEL = '#f7e4b2'
const STRIPE = '#eb8873'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // === BENT WOOD SIDE RAILS, LEGS & REAR WHEELS ===
  for (const s of [-1, 1]) {
    const x = s * 0.33
    limb(b, [
      [x, 0.33, -0.98],
      [x, 0.34, -0.48],
      [x, 0.32, 0.08],
      [x, 0.35, 0.38],
      [x, 0.65, 0.68],
      [x, 0.95, 0.95],
    ], [0.026, 0.028, 0.028, 0.028, 0.025, 0.023], {n: 4, c: [WOOD_DARK, WOOD]})

    // Bent front leg (sits on y = 0.00)
    limb(b, [
      [x, 0.32, -0.78],
      [x, 0.16, -0.82],
      [x, 0.0, -0.80],
    ], [0.026, 0.024, 0.022], {n: 4, c: LEG})

    // Rear wheel strut
    limb(b, [[x, 0.34, 0.36], [x, 0.11, 0.44]], [0.026, 0.024], {n: 4, c: LEG})

    // Backrest support strut
    limb(b, [[x * 0.88, 0.35, 0.44], [x * 0.88, 0.68, 0.72]], [0.018, 0.018], {n: 4, c: WOOD_DARK})

    // Wheel at rear end (radius 0.11 -> touches y = 0.00!)
    b.cyl(0.11, 0.042, s * 0.365, 0.11, 0.44, {n: 8, c: WHEEL, rz: Math.PI / 2})
    b.cyl(0.055, 0.048, s * 0.365, 0.11, 0.44, {n: 6, c: BRASS, rz: Math.PI / 2})
  }
  // Crossbars
  b.box(0.66, 0.036, 0.036, 0, 0.33, -0.97, {c: WOOD_DARK})
  b.box(0.66, 0.036, 0.036, 0, 0.95, 0.95, {c: WOOD_DARK})
  b.box(0.72, 0.028, 0.028, 0, 0.11, 0.44, {c: LEG})
  b.box(0.62, 0.032, 0.032, 0, 0.34, 0.44, {c: WOOD_DARK})

  // === SAGGING FABRIC SLING (bright cream top + underside with center sag!) ===
  const stations = [
    [-0.95, 0.355, 0.012],
    [-0.48, 0.362, 0.044],
    [0.02, 0.345, 0.052],
    [0.37, 0.372, 0.036],
    [0.67, 0.665, 0.044],
    [0.93, 0.955, 0.015],
  ]
  const hw = 0.305
  const thick = 0.020
  for (let i = 0; i < stations.length - 1; i++) {
    const [z0, y0, s0] = stations[i]
    const [z1, y1, s1] = stations[i + 1]

    const L0 = [-hw, y0, z0], C0 = [0, y0 - s0, z0], R0 = [hw, y0, z0]
    const L1 = [-hw, y1, z1], C1 = [0, y1 - s1, z1], R1 = [hw, y1, z1]

    const L0b = [-hw, y0 - thick, z0], C0b = [0, y0 - s0 - thick, z0], R0b = [hw, y0 - thick, z0]
    const L1b = [-hw, y1 - thick, z1], C1b = [0, y1 - s1 - thick, z1], R1b = [hw, y1 - thick, z1]

    const colTop = i === 0 || i === 4 ? SLING_SH : SLING
    quad(b, L0, C0, C1, L1, colTop)
    quad(b, C0, R0, R1, C1, colTop)
    quad(b, L0b, L1b, C1b, C0b, SLING_BACK)
    quad(b, C0b, C1b, R1b, R0b, SLING_BACK)
  }

  // === ROLLED STRIPED BEACH TOWEL AT THE HEAD ===
  b.cyl(0.072, 0.56, 0, 0.945, 0.87, {n: 8, c: TOWEL, rz: Math.PI / 2})
  for (const sx of [-0.17, 0.17]) {
    b.cyl(0.075, 0.055, sx, 0.945, 0.87, {n: 6, c: STRIPE, rz: Math.PI / 2})
  }
  b.box(0.50, 0.16, 0.022, 0, 0.86, 0.945, {c: TOWEL, rx: 0.28})
  b.box(0.50, 0.032, 0.024, 0, 0.80, 0.962, {c: STRIPE, rx: 0.28})
}
