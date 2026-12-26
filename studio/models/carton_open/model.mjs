// Set 24 · Open carton (carton_open) — cardboard box with dark interior, four thick flaps at different organic angles, and torn packing tape remains.
import {sunlit, shaded} from 'kit'

const KRAFT = '#c8925a'
const KRAFT_IN = '#6e4a28'
const KRAFT_FLAP = '#d6a066'
const TAPE = '#efe2be'

export default b => {
  // 1. Solid bottom & 4 walls (0.37 x 0.23 x 0.29 m body, 60 tris)
  const w = 0.37, h = 0.23, d = 0.29, t = 0.014
  b.box(w, 0.018, d, 0, 0.009, 0, {c: [shaded(KRAFT, 0.14), KRAFT_IN]})
  // Front (-z) & back (+z) walls
  b.box(w, h, t, 0, h * 0.5, -d * 0.5 + t * 0.5, {c: [shaded(KRAFT, 0.08), KRAFT]})
  b.box(w, h, t, 0, h * 0.5, d * 0.5 - t * 0.5, {c: [shaded(KRAFT, 0.08), KRAFT]})
  // Left (-x) & right (+x) walls
  b.box(t, h, d - t * 2, -w * 0.5 + t * 0.5, h * 0.5, 0, {c: [shaded(KRAFT, 0.12), shaded(KRAFT, 0.04)]})
  b.box(t, h, d - t * 2, w * 0.5 - t * 0.5, h * 0.5, 0, {c: [shaded(KRAFT, 0.12), shaded(KRAFT, 0.04)]})

  // 2. Four THICK flaps hinged cleanly upward & outward at four different angles (48 tris)!
  // Front flap (-z): splayed open ~37 deg upward & outward, hinge meets wall top (y 0.23, z -0.138)
  b.at(0, h, -d * 0.5 + t * 0.5, 0, () => {
    b.box(w - 0.01, 0.012, 0.13, 0, 0.039, -0.052, {rx: -0.65, c: [KRAFT_FLAP, KRAFT_IN]})
  })
  // Back flap (+z): lifted steeper ~54 deg upward & outward, hinge meets wall top (y 0.23, z 0.138)
  b.at(0, h, d * 0.5 - t * 0.5, 0, () => {
    b.box(w - 0.01, 0.012, 0.13, 0, 0.053, 0.038, {rx: 0.95, c: [KRAFT_FLAP, KRAFT_IN]})
  })
  // Left flap (-x): wide open ~33 deg
  b.at(-w * 0.5 + t * 0.5, h, 0, 0, () => {
    b.box(0.13, 0.012, d - 0.014, -0.054, 0.036, 0, {rz: -0.58, c: [KRAFT_FLAP, KRAFT_IN]})
  })
  // Right flap (+x): drooped lower ~20 deg
  b.at(w * 0.5 - t * 0.5, h, 0, 0, () => {
    b.box(0.13, 0.012, d - 0.014, 0.058, 0.022, 0, {rz: 0.34, c: [KRAFT_FLAP, KRAFT_IN]})
  })

  // 3. Torn packing-tape remains clinging cleanly to front wall & back flap (24 tris)
  b.box(0.046, 0.068, 0.008, 0.01, 0.19, -d * 0.5 - 0.002, {rz: 0.08, c: TAPE})
  b.box(0.046, 0.016, 0.058, -0.01, h + 0.055, d * 0.5 - t * 0.5 + 0.042, {rx: 0.95, rz: -0.08, c: TAPE})
}
