// Set 24 · Frozen parcel (parcel_frozen) — deeper insulated lid, two violet bands, sparkling ice crystals at one corner, shipping label, and a 6-point snow-star mark (distinct from chilled).
import {sunlit, shaded} from 'kit'

const {PI} = Math

const ICE_BODY = '#b8b6dc'
const ICE_LID = '#d0cef0'
const BAND_VIOLET = '#5c46a8'
const SEAM_DARK = '#726a9c'
const SNOW_MARK = '#4c3896'
const CRYSTAL = '#88f4ff'
const LABEL = '#f4efe2'

export default b => {
  // 1. Lower insulated base (y = 0..0.155) & DEEPER insulated beveled overhanging lid (y = 0.155..0.24)!
  b.box(0.322, 0.155, 0.254, 0, 0.0775, 0, {c: [shaded(ICE_BODY, 0.08), ICE_BODY]})
  b.chamfer(0.34, 0.085, 0.27, 0, 0.1975, 0, {r: 0.02, c: [ICE_BODY, ICE_LID]})

  // 2. Two deep-violet bands wrapping around the lower body
  b.box(0.33, 0.016, 0.262, 0, 0.038, 0, {c: BAND_VIOLET})
  b.box(0.33, 0.016, 0.262, 0, 0.066, 0, {c: BAND_VIOLET})

  // 3. Front shipping label (-z)
  b.box(0.105, 0.068, 0.008, -0.082, 0.112, -0.129, {c: LABEL})

  // 4. 6-point snow-star mark (3 slim crossed bars — clearly distinct from chilled's 4-petal frost flower!)
  const sx = 0.082, sy = 0.114, sz = -0.131
  for (let i = 0; i < 3; i++) {
    b.box(0.064, 0.011, 0.012, sx, sy, sz, {rz: (i * PI) / 3, c: SNOW_MARK})
  }

  // 5. Sparkling ice crystal cluster sprouting on the top-front-right corner!
  b.cyl(0.018, 0.052, 0.155, 0.224, -0.12, {r2: 0.003, n: 4, rx: 0.35, rz: -0.45, c: CRYSTAL, glow: true})
  b.cyl(0.014, 0.04, 0.136, 0.228, -0.124, {r2: 0.002, n: 4, rx: 0.2, rz: -0.15, c: sunlit(CRYSTAL, 0.15), glow: true})
}
