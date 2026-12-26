import {caster} from 'parts'

const BASE = '#475563'
const BASE_DARK = '#2d3742'
const TUBE = '#c4cdd9'
const WIRE = '#8e99a6'
const STRAP = '#f28e35'
const YELLOW = '#f5c72c'
const BOX1 = '#c4915a'
const BOX2 = '#b07e4a'
const BOX3 = '#d4a36e'
const TAPE = '#e6d3ab'
const LABEL = '#f5f2e9'

// Open 3-sided prism wire (6 triangles, ends terminate inside frame tubes)
function wireBar(b, p0, p1, r, c) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2]
  const len = Math.hypot(dx, dy, dz)
  const ux = dx / len, uy = dy / len, uz = dz / len
  // Perpendicular basis
  const ax = Math.abs(uy) < 0.9 ? 0 : 1, ay = Math.abs(uy) < 0.9 ? 1 : 0, az = 0
  let bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax
  const bl = Math.hypot(bx, by, bz)
  bx /= bl; by /= bl; bz /= bl
  const cx = uy * bz - uz * by, cy = uz * bx - ux * bz, cz = ux * by - uy * bx
  const ring = p => [0, 1, 2].map(k => {
    const a = (k * Math.PI * 2) / 3
    const ca = Math.cos(a) * r, sa = Math.sin(a) * r
    return [p[0] + bx * ca + cx * sa, p[1] + by * ca + cy * sa, p[2] + bz * ca + cz * sa]
  })
  const r0 = ring(p0), r1 = ring(p1)
  for (let k = 0; k < 3; k++) {
    const nk = (k + 1) % 3
    b.tri(r0[k], r0[nk], r1[nk], {c})
    b.tri(r0[k], r1[nk], r1[k], {c})
  }
}

function crateBox(b, x, y, z, w, h, d, col, turn = 0, tape = true, label = false) {
  b.at(x, y, z, turn, () => {
    b.box(w, h, d, 0, h * 0.5, 0, {c: col})
    if (tape) b.box(0.048, h + 0.006, d + 0.006, 0, h * 0.5, 0, {c: TAPE})
    if (label) b.box(w * 0.34, h * 0.24, 0.01, -w * 0.2, h * 0.45, -d * 0.505, {c: LABEL})
  })
}

export default b => {
  // === FOUR SWIVEL CASTERS (floor at y = 0.00) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      caster(b, sx * 0.32, 0, sz * 0.26, 0.14)
    }
  }

  // === HEAVY STEEL BASE DECK ===
  b.box(0.80, 0.072, 0.68, 0, 0.176, 0, {c: [BASE_DARK, BASE]})

  // === THICK OUTER FRAME TUBES (clearly thicker than inner wires) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(0.038, 1.50, 0.038, sx * 0.38, 0.96, sz * 0.32, {c: TUBE})
    }
    b.box(0.036, 0.036, 0.66, sx * 0.38, 1.69, 0, {c: TUBE})
  }
  b.box(0.78, 0.036, 0.036, 0, 1.69, 0.32, {c: TUBE})

  // === WIRE MESH BARS (7 BARS PER SIDE — ONE VISIBLY BENT!) ===
  const wr = 0.0085
  for (const sx of [-1, 1]) {
    const x = sx * 0.38
    for (let i = 0; i < 3; i++) {
      const wz = -0.16 + i * 0.16
      // One visibly bent bar on the left side (middle bar)!
      if (sx < 0 && i === 1) {
        wireBar(b, [x, 0.21, wz], [x - 0.048, 0.95, wz], wr, WIRE)
        wireBar(b, [x - 0.048, 0.95, wz], [x, 1.69, wz], wr, WIRE)
      } else {
        wireBar(b, [x, 0.21, wz], [x, 1.69, wz], wr, WIRE)
      }
    }
    for (const wy of [0.46, 0.80, 1.14, 1.46]) {
      wireBar(b, [x, wy, -0.32], [x, wy, 0.32], wr, WIRE)
    }
  }
  // Back wall (+z): 3 vertical + 4 horizontal = 7 bars!
  for (const wx of [-0.19, 0, 0.19]) {
    wireBar(b, [wx, 0.21, 0.32], [wx, 1.69, 0.32], wr, WIRE)
  }
  for (const wy of [0.46, 0.80, 1.14, 1.46]) {
    wireBar(b, [-0.38, wy, 0.32], [0.38, wy, 0.32], wr, WIRE)
  }

  // Diagonal orange elastic retaining strap across open front (-z)
  b.box(0.84, 0.028, 0.014, 0, 0.76, -0.32, {c: STRAP, rz: -0.46})

  // === ROUTE LABEL HOLDER CLIPPED TO UPPER WIRE GRID ===
  b.box(0.24, 0.17, 0.018, 0.16, 1.46, 0.305, {c: BASE_DARK})
  b.box(0.21, 0.14, 0.022, 0.16, 1.46, 0.302, {c: YELLOW})

  // === VARIED STACK OF 5 WAREHOUSE CARTONS ===
  crateBox(b, -0.17, 0.21, -0.02, 0.34, 0.36, 0.44, BOX1, 0.04, true, false)
  crateBox(b, 0.18, 0.21, 0.03, 0.32, 0.42, 0.46, BOX2, -0.05, true, false)
  crateBox(b, -0.14, 0.57, 0.02, 0.36, 0.28, 0.42, BOX3, -0.04, false, false)
  crateBox(b, 0.18, 0.63, -0.02, 0.30, 0.26, 0.38, BOX1, 0.06, false, false)
  crateBox(b, 0.02, 0.89, 0.02, 0.42, 0.30, 0.40, BOX3, -0.07, true, true)
}
