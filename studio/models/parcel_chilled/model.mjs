// Set 24 · Chilled parcel (parcel_chilled) — rounded cool box with recessed lid line, two inset blue bands, shipping label, and a raised 4-petal frost flower mark.
import {sunlit, shaded} from 'kit'

const {PI} = Math

const COOL_BODY = '#9ed2e0'
const COOL_LID = '#b8e2ee'
const BAND_BLUE = '#3282b8'
const SEAM_DARK = '#5a94a8'
const FROST = '#2874a8'
const LABEL = '#f4efe2'

export default b => {
  // 1. Rounded lower cool-box body (y = 0..0.184) & slightly overhanging lid (y = 0.184..0.24) forming a crisp lid line!
  b.chamfer(0.326, 0.184, 0.258, 0, 0.092, 0, {r: 0.022, c: [shaded(COOL_BODY, 0.08), COOL_BODY]})
  b.chamfer(0.338, 0.056, 0.27, 0, 0.212, 0, {r: 0.018, c: [COOL_BODY, COOL_LID]})

  // 2. Two set-in blue cooling bands wrapping around the lower body
  b.box(0.332, 0.016, 0.264, 0, 0.044, 0, {c: BAND_BLUE})
  b.box(0.332, 0.016, 0.264, 0, 0.072, 0, {c: BAND_BLUE})

  // 3. Front shipping label (-z)
  b.box(0.11, 0.075, 0.008, -0.082, 0.128, -0.13, {c: LABEL})

  // 4. Raised 4-petal frost flower mark on front-right (-z)
  const fx = 0.082, fy = 0.132, fz = -0.132
  b.box(0.062, 0.018, 0.014, fx, fy, fz, {rz: PI / 4, c: FROST})
  b.box(0.062, 0.018, 0.014, fx, fy, fz, {rz: -PI / 4, c: FROST})
  b.box(0.026, 0.026, 0.018, fx, fy, fz - 0.002, {c: sunlit(COOL_LID, 0.12)})
}
