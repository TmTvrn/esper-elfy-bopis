import {wheel} from 'parts'

const FRAME = '#f2953d'
const DECK = '#3e5266'
const DECK_DARK = '#293847'
const TIRE = '#232833'
const HUB = '#bfc8d4'
const YELLOW = '#f2c12e'
const CRATE = '#36b5a5'
const CRATE_RIM = '#238277'
const STRAP = '#2d3340'
const BOX = '#c4935e'
const TAPE = '#e3cfa6'
const LABEL = '#f5f2e9'

function crispCarton(b, x, y, z, w, h, d, turn = 0) {
  b.at(x, y, z, turn, () => {
    b.box(w, h, d, 0, h * 0.5, 0, {c: BOX})
    b.box(0.06, h + 0.008, d + 0.008, 0, h * 0.5, 0, {c: TAPE})
  })
}

export default b => {
  // === FOUR TIRES WITH HUBS ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      wheel(b, sx * 0.40, 0.05, sz * 0.44, 0.125, 0.095, {tire: TIRE, hub: HUB, n: 6})
    }
  }

  // === STEEL TRAY WITH RAISED LIP ===
  b.box(0.96, 0.095, 1.34, 0, 0.23, 0.08, {c: DECK_DARK})
  b.box(0.88, 0.065, 1.26, 0, 0.255, 0.08, {c: DECK})

  // === FRONT A-FRAME DRAWBAR WITH TOW EYE ===
  for (const s of [-1, 1]) {
    b.box(0.036, 0.036, 0.34, s * 0.11, 0.23, -0.71, {c: DECK_DARK, ry: -s * 0.62, rx: -0.10})
  }
  b.cyl(0.064, 0.032, 0, 0.25, -0.89, {n: 6, c: YELLOW})

  // === FOUR BENT ORANGE CORNER POSTS & SIDE RAILS ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * 0.44
      const z = sz < 0 ? -0.55 : 0.71
      b.box(0.044, 0.32, 0.044, x * 1.02, 0.41, z, {c: FRAME, rz: -sx * 0.12})
      b.box(0.042, 0.36, 0.042, x * 1.05, 0.73, z, {c: FRAME})
      b.box(0.072, 0.068, 0.072, x * 1.05, 0.925, z, {c: TIRE})
    }
    b.box(0.028, 0.036, 1.24, sx * 0.46, 0.84, 0.08, {c: FRAME})
  }
  b.box(0.88, 0.036, 0.028, 0, 0.84, 0.71, {c: FRAME})

  // === TWO CARTONS AND A TEAL CRATE HELD TIGHTLY BY ONE STRAP ===
  crispCarton(b, -0.02, 0.26, -0.24, 0.56, 0.40, 0.44, 0.04)
  crispCarton(b, -0.18, 0.26, 0.34, 0.38, 0.34, 0.42, -0.05)
  b.at(0.20, 0.26, 0.32, 0.04, () => {
    b.box(0.36, 0.30, 0.40, 0, 0.15, 0, {c: CRATE})
    b.box(0.39, 0.042, 0.43, 0, 0.295, 0, {c: CRATE_RIM})
  })

  // ONE taut cargo strap hugging the front carton & anchoring down to the tray lips
  b.box(0.58, 0.022, 0.052, -0.02, 0.67, -0.24, {c: STRAP})
  for (const s of [-1, 1]) {
    b.box(0.022, 0.41, 0.052, -0.02 + s * 0.37, 0.47, -0.24, {c: STRAP, rz: s * 0.38})
  }
  b.box(0.095, 0.038, 0.068, 0.06, 0.685, -0.24, {c: YELLOW})
}
