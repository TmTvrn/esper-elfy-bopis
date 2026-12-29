// Set 24 · Ambient parcel (parcel_ambient) — kraft parcel with softened slightly bulging sides, one pressed-in corner, snug packing tape folding over both ends, and front shipping label.
import {sunlit, shaded} from 'kit'

const KRAFT = '#c8925a'
const KRAFT_TOP = '#d8a46c'
const KRAFT_DARK = '#9e6c3c'
const KRAFT_DENT = '#b6804a'
const TAPE = '#efe2be'
const LABEL = '#f4efe2'
const STAMP = '#8e5e34'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  // 1. Softened, slightly bulging kraft parcel body with ONE pressed-in top-front-right corner (44 tris!)
  const ring = (x, z, y, dent = false) => [
    [-x, y, -z],
    [dent ? x - 0.018 : x, dent ? y - 0.015 : y, dent ? -z + 0.014 : -z], // realistic pressed corner!
    [x, y, z],
    [-x, y, z],
  ]
  const B = ring(0.162, 0.128, 0.0, false)
  const M = ring(0.169, 0.134, 0.12, false) // subtly bulging belly
  const T = ring(0.164, 0.129, 0.224, true)
  const C = ring(0.15, 0.116, 0.238, true)  // softened top bevel

  quad(b, B[0], B[3], B[2], B[1], KRAFT_DARK)
  quad(b, C[0], C[1], C[2], C[3], KRAFT_TOP)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const sideCol = i % 2 === 0 ? KRAFT : shaded(KRAFT, 0.07)
    const upperCol = (i === 0 || i === 1) ? KRAFT_DENT : sideCol
    quad(b, B[i], B[j], M[j], M[i], shaded(sideCol, 0.05))
    quad(b, M[i], M[j], T[j], T[i], upperCol)
    quad(b, T[i], T[j], C[j], C[i], sunlit(KRAFT_TOP, 0.04))
  }

  // 2. Snug packing tape across the top folding cleanly over both front (-z) and back (+z) ends (36 tris)
  b.box(0.056, 0.014, 0.256, 0, 0.236, 0, {c: TAPE})
  b.box(0.056, 0.078, 0.016, 0, 0.198, -0.129, {rx: 0.06, c: shaded(TAPE, 0.04)})
  b.box(0.056, 0.078, 0.016, 0, 0.198, 0.129, {rx: -0.06, c: shaded(TAPE, 0.06)})

  // 3. Flush shipping label & small dark stamp on the front (-z, 24 tris)
  b.box(0.115, 0.086, 0.012, -0.082, 0.115, -0.131, {rz: 0.03, c: LABEL})
  b.box(0.046, 0.026, 0.012, 0.088, 0.095, -0.131, {c: STAMP})
}
