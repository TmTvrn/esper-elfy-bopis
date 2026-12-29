// Set 24 · Stack of cartons (cartonstack) — 6 cartons of varied shapes & turns, one with a crushed corner, one with a navy strapping band, and one with a sideways label.
import {sunlit, shaded} from 'kit'

const KRAFT_A = '#c9945c'
const KRAFT_B = '#b27a46'
const KRAFT_C = '#d8a670'
const TAPE = '#efe2be'
const LABEL = '#f4efe2'
const STRAP = '#2d445c'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

// Carton with one visibly crushed top-front-right corner (12 tris!)
function crushedCarton(b, x, y, z, w, h, d, ry, col) {
  b.at(x, y, z, ry, () => {
    const hw = w * 0.5, hd = d * 0.5
    const B = [[-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd]]
    const T = [[-hw, h, -hd], [hw - 0.055, h - 0.055, -hd + 0.045], [hw, h, hd], [-hw, h, hd]]
    quad(b, B[0], B[3], B[2], B[1], shaded(col, 0.16))
    quad(b, T[0], T[1], T[2], T[3], sunlit(col, 0.08))
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad(b, B[i], B[j], T[j], T[i], i % 2 === 0 ? col : shaded(col, 0.08))
    }
    b.box(0.055, 0.012, d - 0.02, -0.02, h + 0.002, 0, {c: TAPE})
    b.box(0.14, 0.09, 0.01, -0.08, h * 0.45, -hd - 0.004, {c: LABEL})
  })
}

// Standard taped carton with optional label angle & strap
function tapedCarton(b, x, y, z, w, h, d, ry, col, {strap = false, labelTilt = 0} = {}) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, 0, h * 0.5, 0, {c: [shaded(col, 0.08), col]})
    b.box(0.055, 0.012, d + 0.006, 0, h + 0.002, 0, {c: TAPE})
    b.box(0.055, 0.075, 0.01, 0, h - 0.036, -d * 0.5 - 0.004, {c: shaded(TAPE, 0.04)})
    b.box(0.135, 0.08, 0.01, -w * 0.22, h * 0.42, -d * 0.5 - 0.005, {rz: labelTilt, c: LABEL})
    if (strap) {
      b.box(0.032, h + 0.014, d + 0.014, 0.12, h * 0.5, 0, {c: STRAP})
    }
  })
}

export default b => {
  // 1. Bottom-left: large wide kraft carton with a navy strapping band!
  tapedCarton(b, -0.26, 0, 0.06, 0.56, 0.4, 0.48, 0.04, KRAFT_A, {strap: true})

  // 2. Mid-left: darker carton with ONE CRUSHED CORNER!
  crushedCarton(b, -0.28, 0.4, 0.05, 0.48, 0.34, 0.42, -0.09, KRAFT_B)

  // 3. Top-left: smaller cube-ish carton turned slightly (reaches y = 0.98m!)
  tapedCarton(b, -0.24, 0.74, 0.06, 0.32, 0.24, 0.3, 0.14, KRAFT_C)

  // 4. Bottom-right: stout medium carton with a SIDEWAYS/tilted shipping label!
  tapedCarton(b, 0.28, 0, 0.08, 0.46, 0.36, 0.44, -0.07, KRAFT_B, {labelTilt: 1.48})

  // 5. Mid-right: tallish tan carton turned neatly on top of bottom-right
  tapedCarton(b, 0.27, 0.36, 0.07, 0.36, 0.28, 0.34, 0.11, KRAFT_C)

  // 6. Front-right on floor: little low parcel turned casually in front
  tapedCarton(b, 0.36, 0, -0.26, 0.28, 0.18, 0.22, -0.22, KRAFT_A)
}
