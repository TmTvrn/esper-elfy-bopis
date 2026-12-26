// Set 24 · Litter bag (bag_litter) — full heavy sack with sagging folds, one distinct corner bulge poking out, twisted cinched neck, orange tie cord with tails, and crinkled tied top.
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const BAG_DARK = '#2c384a'
const BAG_MID = '#3d4c64'
const BAG_LIGHT = '#526480'
const TIE_ORANGE = '#ec8838'

export default b => {
  // 1. Custom sculpted full plastic sack with sagging folds, twisted neck & one poking bulge (120 tris!)
  const N = 10
  const rings = [
    {y: 0.0, r: 0.0, twist: 0, fold: 0, bulge: 0},
    {y: 0.03, r: 0.125, twist: 0.0, fold: 0.09, bulge: 0.0},
    {y: 0.12, r: 0.162, twist: 0.06, fold: 0.08, bulge: 0.025}, // heavy slumped base + bulge
    {y: 0.22, r: 0.148, twist: 0.14, fold: 0.06, bulge: 0.048}, // something pokes out here!
    {y: 0.30, r: 0.082, twist: 0.32, fold: 0.07, bulge: 0.0},   // gathering into twisted neck
    {y: 0.34, r: 0.042, twist: 0.58, fold: 0.05, bulge: 0.0},   // cinched twisted neck
    {y: 0.41, r: 0.085, twist: 0.72, fold: 0.18, bulge: 0.0},   // crinkled tied-top fan!
  ]
  const pt = (ri, i) => {
    const lv = rings[ri]
    const a = (i / N) * PI * 2 + lv.twist
    const foldWave = 1 + sin(i * 3.1 + ri * 0.7) * lv.fold
    // One distinct bulge poking out on the front-right side (i === 1 or 2)
    const poke = (i === 1 ? lv.bulge : i === 2 ? lv.bulge * 0.55 : 0)
    const rad = lv.r * foldWave + poke
    return [sin(a) * rad, lv.y, cos(a) * rad * 0.96]
  }
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  for (let ri = 0; ri < rings.length - 1; ri++) {
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N
      const p00 = pt(ri, i), p01 = pt(ri, ni)
      const p10 = pt(ri + 1, i), p11 = pt(ri + 1, ni)
      const col = ri < 2 ? BAG_DARK : ri === 2 ? BAG_MID : ri === 3 ? sunlit(BAG_MID, 0.08) : ri === 4 ? BAG_MID : BAG_LIGHT
      if (ri === 0) {
        b.tri(p00, p10, p11, {c: BAG_DARK})
      } else {
        quad(p00, p10, p11, p01, col)
      }
    }
  }
  // Close top crinkled opening with a dark recessed center point
  const topRi = rings.length - 1
  const centerTop = [0, 0.385, 0]
  for (let i = 0; i < N; i++) {
    const ni = (i + 1) % N
    b.tri(pt(topRi, i), centerTop, pt(topRi, ni), {c: BAG_DARK})
  }

  // 2. Orange tie cord cinching the twisted neck + two dangling knot tails (64 tris)
  b.ring(0.048, 0.014, 0, 0.338, 0, {n: 8, m: 4, rx: PI / 2, c: TIE_ORANGE})
  b.box(0.045, 0.014, 0.014, 0.055, 0.328, -0.032, {ry: 0.4, rz: -0.5, c: sunlit(TIE_ORANGE, 0.12)})
  b.box(0.042, 0.014, 0.014, 0.038, 0.324, -0.052, {ry: 0.9, rz: -0.65, c: TIE_ORANGE})
}
