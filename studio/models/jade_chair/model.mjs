import {limb} from 'parts'

const JADE_LIGHT = '#3da882'
const JADE_MID = '#298265'
const JADE_DARK = '#1b5c48'

const SEAT_TOP = '#f5b076'
const SEAT_SIDE = '#de7f57'

const LEG_WOOD = '#331d38'
const BRASS = '#d49a42'

export default b => {
  // 1. Thick beveled cushion seat (exact seat height y = 0.46 m, bottom y = 0.36 m)
  b.chamfer(0.46, 0.105, 0.43, 0, 0.41, 0, {
    r: 0.026,
    c: [SEAT_SIDE, SEAT_TOP],
  })

  // 2. Four tapered legs that lean outward, anchored cleanly inside seat bottom (y = 0.37) to brass feet on y = 0
  const corners = [
    [-1, -1],
    [ 1, -1],
    [-1,  1],
    [ 1,  1],
  ]
  for (const [sx, sz] of corners) {
    // Tapered dark wood leg leaning outward
    limb(b, [
      [sx * 0.155, 0.365, sz * 0.140],
      [sx * 0.215, 0.085, sz * 0.185],
    ], [0.036, 0.024], {n: 4, c: LEG_WOOD})
    // Tapered brass ferrule foot touching y = 0
    limb(b, [
      [sx * 0.215, 0.085, sz * 0.185],
      [sx * 0.230, 0.000, sz * 0.198],
    ], [0.025, 0.019], {n: 4, c: BRASS})
  }

  // 3. Closed sculptural jade leaf back that wraps forward around the sitter, with a central almond light slot!
  // Left & right thick solid leaf halves angled forward (ry = ±0.24) to cup the sitter's back
  // Upper-to-lower concave inner edges carve a crisp open teardrop/almond slot from y = 0.56 to 0.83
  b.at(0, 0, 0.19, 0, () => {
    // Left leaf wing (wraps forward on -x)
    b.slab([
      [ 0.005, 0.44],
      [-0.18,  0.45],
      [-0.24,  0.66],
      [-0.20,  0.86],
      [-0.08,  0.93],
      [ 0.005, 0.94],
      [ 0.005, 0.83],
      [-0.055, 0.70],
      [ 0.005, 0.56],
    ], 0.052, 0, 0, 0, {ry: -0.26, c: [JADE_DARK, JADE_LIGHT]})

    // Right leaf wing (wraps forward on +x)
    b.slab([
      [-0.005, 0.44],
      [-0.005, 0.56],
      [ 0.055, 0.70],
      [-0.005, 0.83],
      [-0.005, 0.94],
      [ 0.08,  0.93],
      [ 0.20,  0.86],
      [ 0.24,  0.66],
      [ 0.18,  0.45],
    ], 0.052, 0, 0, 0, {ry: 0.26, c: [JADE_DARK, JADE_MID]})

    // Brass mid-rib clasp at top & bottom of the light slot (adds front & back value accent)
    b.box(0.036, 0.09, 0.058, 0, 0.885, 0.004, {c: BRASS})
    b.box(0.036, 0.09, 0.058, 0, 0.505, 0.004, {c: BRASS})
  })
}
