import {limb} from 'parts'

const DECK = '#384c61'
const DECK_DARK = '#253342'
const BUMPER = '#f2953d'
const SKIRT = '#212630'
const GLOW = '#6bf0ff'
const WOOD = '#b8834b'
const WOOD_DARK = '#8c5f32'
const BOX = '#c4915a'
const BOX_DARK = '#a87845'
const TAPE = '#e6d3ab'
const LABEL = '#f5f2e9'
const NET = '#2eb5a5'
const STEEL = '#bfc8d4'
const PLUSH = '#b685e6'
const PLUSH_BELLY = '#7ae0cb'
const PLUSH_ACCENT = '#ff8599'
const GOLD = '#ffd24d'

function tapedBox(b, x, y, z, w, h, d, col = BOX, turn = 0, label = false) {
  b.at(x, y, z, turn, () => {
    b.box(w, h, d, 0, h * 0.5, 0, {c: col})
    b.box(0.055, h + 0.008, d + 0.008, 0, h * 0.5, 0, {c: TAPE})
    if (label) {
      b.box(w * 0.34, h * 0.22, 0.01, -w * 0.22, h * 0.45, -d * 0.505, {c: LABEL})
    }
  })
}

export default b => {
  // === FOUR GLOWING HOVER PADS WITH SKIRTS (lowest point at y = 0.05 m) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * 0.43, pz = sz * 0.40
      b.cyl(0.155, 0.095, px, 0.115, pz, {r2: 0.115, n: 6, c: SKIRT})
      b.cyl(0.125, 0.028, px, 0.064, pz, {n: 6, c: GLOW, glow: true})
    }
  }

  // === HOVER PLATFORM & WOODEN PALLET ===
  b.box(1.16, 0.085, 1.08, 0, 0.195, 0, {c: [DECK_DARK, DECK]})
  for (const sz of [-1, 1]) {
    b.box(1.26, 0.075, 0.075, 0, 0.195, sz * 0.54, {c: BUMPER})
    for (const sx of [-1, 1]) {
      b.box(0.048, 0.048, 0.025, sx * 0.54, 0.195, sz * 0.575, {c: GLOW, glow: true, rz: Math.PI / 4})
    }
  }
  for (const sx of [-0.46, 0, 0.46]) {
    b.box(0.10, 0.085, 0.98, sx, 0.28, 0, {c: WOOD_DARK})
  }
  b.box(1.08, 0.035, 1.00, 0, 0.335, 0, {c: WOOD})

  // === SLANTED TUBULAR PUSH BAR WITH 8-SIDED GRIP (at rear +z) ===
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.40, 0.22, 0.52], [s * 0.40, 0.98, 0.62]], [0.024, 0.022], {n: 6, c: STEEL})
  }
  b.cyl(0.022, 0.84, 0, 0.98, 0.62, {n: 8, c: STEEL, rz: Math.PI / 2})
  b.cyl(0.032, 0.36, 0, 0.98, 0.62, {n: 8, c: SKIRT, rz: Math.PI / 2})

  // === LOAD OF CARTONS UNDER A CRISS-CROSS CARGO NET ===
  tapedBox(b, -0.25, 0.35, -0.02, 0.50, 0.38, 0.86, BOX, 0.02, true)
  tapedBox(b, 0.27, 0.35, 0.02, 0.48, 0.38, 0.84, BOX_DARK, -0.02, false)
  tapedBox(b, -0.24, 0.73, 0.01, 0.48, 0.36, 0.80, BOX_DARK, -0.03, true)
  tapedBox(b, 0.26, 0.73, -0.01, 0.48, 0.36, 0.80, BOX, 0.02, false)
  tapedBox(b, -0.22, 1.09, 0.04, 0.42, 0.24, 0.54, BOX, 0.05, false)

  // Criss-crossing turquoise cargo net wrapping snugly over all cartons!
  for (const nx of [-0.26, 0.26]) {
    b.box(0.034, 0.765, 0.89, nx, 0.735, 0, {c: NET})
  }
  for (const nz of [-0.22, 0.22]) {
    b.box(1.045, 0.765, 0.034, 0, 0.735, nz, {c: NET})
  }

  // === SMALL THREE-EYED ALIEN PLUSH ON TOP-RIGHT (non-Earth lilac/mint alien plush!) ===
  b.at(0.25, 1.09, -0.10, -0.18, () => {
    b.ball(0.138, 0, 0.135, 0, {c: PLUSH, s: [1.05, 1.0, 0.95], detail: 0})
    b.ball(0.095, 0, 0.11, -0.068, {c: PLUSH_BELLY, s: [1.0, 0.88, 0.65], detail: 0})
    for (const s of [-1, 1]) {
      b.box(0.075, 0.052, 0.052, s * 0.145, 0.135, -0.01, {c: PLUSH, rz: -s * 0.35})
      b.box(0.068, 0.048, 0.085, s * 0.078, 0.025, -0.085, {c: PLUSH_BELLY})
    }
    // Three cute button alien eyes + coral smile
    for (const [ex, ey] of [[-0.055, 0.175], [0, 0.215], [0.055, 0.175]]) {
      b.box(0.028, 0.028, 0.022, ex, ey, -0.125, {c: SKIRT})
    }
    b.box(0.055, 0.016, 0.018, 0, 0.135, -0.130, {c: PLUSH_ACCENT})
    // Single curly golden-tipped alien antenna bobble on crown
    limb(b, [[0, 0.25, 0], [0.02, 0.31, -0.02], [-0.01, 0.34, -0.03]], [0.016, 0.012, 0.010], {n: 5, c: PLUSH_ACCENT})
    b.box(0.044, 0.044, 0.044, -0.01, 0.35, -0.03, {c: GOLD, ry: 0.5, rz: 0.4})
  })
}
