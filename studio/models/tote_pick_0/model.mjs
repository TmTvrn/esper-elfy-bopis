// Set 24 · Order tote (tote_pick_0) — tapered yellow tote with rolled rim, two real cut-through side handles, 4 corner ribs, flat interior, and front metal clip holding the order card.
import {sunlit, shaded} from 'kit'

const TOTE = '#e8bc44'
const TOTE_RIM = '#f4d268'
const TOTE_IN = '#b88c28'
const TOTE_RIB = '#d4a434'
const CLIP_DARK = '#343c48'
const CARD_CREAM = '#f2e6c8'

export default b => {
  // 1. Flat bottom floor (solid inside & out)
  b.box(0.22, 0.022, 0.31, 0, 0.011, 0, {c: [shaded(TOTE, 0.18), TOTE_IN]})

  // 2. Front (-z) and back (+z) tapered walls
  for (const s of [-1, 1]) {
    b.box(0.23, 0.235, 0.018, 0, 0.13, s * 0.16, {rx: s * 0.08, c: [shaded(TOTE, 0.12), TOTE]})
  }

  // 3. Left (-x) and right (+x) walls WITH real cut-through handle openings near the top!
  for (const s of [-1, 1]) {
    const wx = s * 0.118
    // Lower solid wall below handle slot (y = 0.01..0.175)
    b.box(0.018, 0.165, 0.32, wx, 0.092, 0, {rz: -s * 0.08, c: [shaded(TOTE, 0.12), TOTE]})
    // Left & right piers flanking the cut-through handle slot (y = 0.175..0.235)
    for (const sz of [-0.115, 0.115]) {
      b.box(0.018, 0.068, 0.095, s * 0.124, 0.205, sz, {rz: -s * 0.08, c: TOTE})
    }
  }

  // 4. Four vertical corner reinforcement ribs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(0.026, 0.23, 0.026, sx * 0.116, 0.125, sz * 0.156, {rx: sz * 0.08, rz: -sx * 0.08, c: TOTE_RIB})
    }
  }

  // 5. Thick rolled rim framing all 4 top edges (also forms the solid top handle bridge!)
  for (const s of [-1, 1]) {
    b.box(0.28, 0.028, 0.032, 0, 0.246, s * 0.168, {c: [TOTE, TOTE_RIM]})
    b.box(0.032, 0.028, 0.368, s * 0.124, 0.246, 0, {c: [TOTE, TOTE_RIM]})
  }

  // 6. Front metal card clip & cream order card rising to y = 0.40m
  b.box(0.165, 0.14, 0.016, 0, 0.33, -0.165, {c: [shaded(CARD_CREAM, 0.06), CARD_CREAM]})
  // Twin dark spring-clip jaws gripping the card onto the front rim
  for (const cx of [-0.048, 0.048]) {
    b.box(0.018, 0.075, 0.034, cx, 0.268, -0.165, {c: CLIP_DARK})
  }
  b.box(0.115, 0.018, 0.028, 0, 0.265, -0.172, {c: CLIP_DARK})
}
