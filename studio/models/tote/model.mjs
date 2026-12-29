// Set 24 · Stock tote (tote) — same family as order tote: tapered orange-terracotta body with heavier rolled rim, 4 stacking feet, framed front label plate, and side grip pads.
import {sunlit, shaded} from 'kit'

const BODY = '#d47c3c'
const BODY_DARK = '#a45a24'
const RIM_TOP = '#f0b682'
const RIM_SIDE = '#c26c2e'
const FOOT = '#88481c'
const FRAME = '#483428'
const LABEL = '#f0e6ce'
const GRIP = '#262e3a'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // 1. Four sturdy stacking feet under the corners (y = 0..0.025, 48 tris)
  for (const sx of [-0.22, 0.22]) {
    for (const sz of [-0.14, 0.14]) {
      b.box(0.09, 0.026, 0.08, sx, 0.013, sz, {c: FOOT})
    }
  }

  // 2. Tapered tote shell + heavier overhanging rolled rim + dark flat interior (52 tris total!)
  const y0 = 0.024, y1 = 0.28, y2 = 0.32
  const bx = 0.27, bz = 0.185 // bottom half-size
  const tx = 0.305, tz = 0.215 // upper wall half-size
  const rx = 0.325, rz = 0.235 // heavier rolled rim outer half-size
  const ix = 0.28, iz = 0.19   // inner cavity lip
  const ibx = 0.245, ibz = 0.165 // inner floor

  const ring = (x, z, y) => [[-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]]
  const B = ring(bx, bz, y0)
  const T = ring(tx, tz, y1)
  const RO = ring(rx, rz, y1)
  const RT = ring(rx, rz, y2)
  const RI = ring(ix, iz, y2)
  const IB = ring(ibx, ibz, y0 + 0.02)

  // Bottom face & inner floor (CCW outward!)
  quad(b, B[0], B[3], B[2], B[1], BODY_DARK)
  quad(b, IB[0], IB[1], IB[2], IB[3], shaded(BODY_DARK, 0.18))
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    // Outer tapered wall (CCW outward)
    quad(b, B[i], B[j], T[j], T[i], i % 2 === 0 ? BODY : shaded(BODY, 0.06))
    // Heavier overhanging rolled rim underside, outer face & top lip
    quad(b, T[i], T[j], RO[j], RO[i], RIM_SIDE)
    quad(b, RO[i], RO[j], RT[j], RT[i], RIM_SIDE)
    quad(b, RT[i], RT[j], RI[j], RI[i], RIM_TOP)
    // Inner tapered cavity wall (facing inward!)
    quad(b, RI[i], RI[j], IB[j], IB[i], BODY_DARK)
  }

  // 3. Label plate with a crisp dark frame on the front (-z, 24 tris)
  b.box(0.22, 0.115, 0.018, 0, 0.15, -0.205, {rx: -0.12, c: FRAME})
  b.box(0.185, 0.085, 0.022, 0, 0.15, -0.208, {rx: -0.12, c: LABEL})

  // 4. Two dark recessed side grip pads on left (-x) & right (+x, 24 tris)
  for (const s of [-1, 1]) {
    b.box(0.02, 0.06, 0.15, s * 0.298, 0.225, 0, {rz: -s * 0.12, c: GRIP})
  }
}
