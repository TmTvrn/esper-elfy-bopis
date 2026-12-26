import {limb} from 'parts'

const TEAL = '#30ccb5'
const TEAL_DARK = '#1c857a'
const DECK = '#1a756e'
const HANDLE = '#f2c146'
const GRIP = '#2f2942'
const WHEEL = '#2c2440'
const FORK = '#5a6278'
const PLUM = '#9c2966'
const ORANGE = '#eb7b2d'
const KRAFT = '#cf8a42'
const CREAM = '#faf5e8'

function miniBow(b, x, y, z, c, turn = 0) {
  b.at(x, y, z, turn, () => {
    b.box(0.036, 0.026, 0.036, 0, 0.012, 0, {c})
    for (const s of [-1, 1]) {
      b.box(0.068, 0.032, 0.032, s * 0.044, 0.024, 0, {c, rz: s * 0.32})
    }
  })
}

export default b => {
  // === FOUR SWIVEL CASTERS (floor at y = 0.00) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 0.25
      const cz = sz * 0.31
      b.box(0.056, 0.125, 0.042, cx, 0.125, cz + 0.015, {c: FORK, rx: -0.22})
      b.cyl(0.068, 0.042, cx, 0.068, cz + 0.032, {n: 7, c: WHEEL, rz: Math.PI / 2})
    }
  }

  // === CURVED TURQUOISE GIFT BASKET ===
  b.box(0.62, 0.055, 0.80, 0, 0.215, 0.02, {c: DECK})
  b.box(0.63, 0.052, 0.048, 0, 0.215, -0.38, {c: TEAL_DARK})
  b.box(0.63, 0.052, 0.048, 0, 0.215, 0.42, {c: TEAL_DARK})

  // Curved arched side walls (dipping gracefully lower at handle -z and curving higher to meet rear wall +z!)
  for (const s of [-1, 1]) {
    b.at(s * 0.295, 0, 0, Math.PI / 2, () => {
      b.slab([
        [-0.37, 0.24],
        [0.42, 0.24],
        [0.42, 0.52],
        [0.14, 0.52],
        [-0.12, 0.45],
        [-0.37, 0.36],
      ], 0.032, 0, 0, 0, {c: TEAL})
    })
  }
  b.box(0.60, 0.28, 0.032, 0, 0.38, 0.405, {c: TEAL})
  b.box(0.60, 0.10, 0.032, 0, 0.29, -0.365, {c: TEAL_DARK})
  for (const s of [-1, 1]) {
    b.box(0.018, 0.026, 0.76, s * 0.312, 0.34, 0.02, {c: TEAL_DARK})
  }

  // === BENT GOLDEN PUSH HANDLE WITH DARK ERGONOMIC GRIPS ===
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.295, 0.24, -0.35],
      [s * 0.295, 0.66, -0.39],
      [s * 0.295, 0.96, -0.44],
      [s * 0.24, 1.00, -0.45],
    ], [0.022, 0.022, 0.021, 0.021], {n: 4, c: HANDLE})
  }
  // Top handle crossbar + twin dark-slate ergonomic grips
  b.cyl(0.021, 0.54, 0, 1.00, -0.45, {n: 6, c: HANDLE, rz: Math.PI / 2})
  for (const s of [-1, 1]) {
    b.cyl(0.028, 0.16, s * 0.16, 1.00, -0.45, {n: 6, c: GRIP, rz: Math.PI / 2})
  }

  // === THREE COLORFUL GIFT PARCELS WITH RIBBONS & BOWS ===
  // 1. Kraft-amber parcel (back-left)
  b.at(-0.11, 0.38, 0.14, 0.08, () => {
    b.box(0.28, 0.27, 0.28, 0, 0, 0, {c: KRAFT})
    b.box(0.048, 0.278, 0.288, 0, 0, 0, {c: CREAM})
    b.box(0.288, 0.278, 0.048, 0, 0, 0, {c: CREAM})
  })
  // 2. Berry-plum gift parcel (front-right) with turquoise ribbon & bow
  b.at(0.11, 0.36, -0.10, -0.10, () => {
    b.box(0.25, 0.23, 0.24, 0, 0, 0, {c: PLUM})
    b.box(0.046, 0.238, 0.248, 0, 0, 0, {c: TEAL})
    b.box(0.258, 0.238, 0.046, 0, 0, 0, {c: TEAL})
    miniBow(b, 0, 0.12, 0, TEAL, 0.2)
  })
  // 3. Bright tangerine-orange gift parcel stacked angled on top with bow!
  b.at(-0.01, 0.62, 0.08, 0.18, () => {
    b.box(0.24, 0.22, 0.23, 0, 0, 0, {c: ORANGE})
    b.box(0.046, 0.228, 0.238, 0, 0, 0, {c: HANDLE})
    b.box(0.248, 0.228, 0.046, 0, 0, 0, {c: HANDLE})
    miniBow(b, 0, 0.115, 0, HANDLE, -0.25)
  })
}
