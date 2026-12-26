import {loft, limb} from 'parts'

const BARK_DARK = '#4d2b43'
const BARK_MID = '#784866'
const BARK_LIGHT = '#965e7e'

const POD_TOP_DEEP = '#a8459e'
const POD_TOP_MID = '#d166c3'
const POD_LOWER_BRIGHT = '#ffd9fa'
const POD_LOWER_GLOW = '#ffe8fc'

export default b => {
  // 1. Bent trunk thickened cleanly at a flat y = 0 foot, arching gently at the crown
  loft(b, [
    [0.00, 0.35, 0.32,  0.00,  0.00],
    [0.70, 0.21, 0.20,  0.05, -0.07],
    [2.30, 0.16, 0.15,  0.12, -0.18],
    [4.10, 0.13, 0.12, -0.05,  0.02],
    [5.75, 0.09, 0.09, -0.12,  0.22],
    [6.74, 0.04, 0.04,  0.04,  0.14],
  ], {n: 5, c: [BARK_DARK, BARK_LIGHT]})

  // 2. Six hanging lilac lantern pods of different sizes suspended from short arms (brighter at lower edge!)
  const lanterns = [
    {root: [-0.14, 2.85,  0.08], tip: [-1.02, 3.30,  0.48], r: 0.64, h: 0.80, n: 5, top: POD_TOP_DEEP},
    {root: [-0.08, 3.45,  0.02], tip: [ 0.94, 3.85, -0.56], r: 0.58, h: 0.74, n: 5, top: POD_TOP_MID},
    {root: [-0.02, 4.15, -0.06], tip: [-0.62, 4.55, -0.90], r: 0.50, h: 0.66, n: 5, top: POD_TOP_DEEP},
    {root: [ 0.08, 4.75, -0.10], tip: [ 0.86, 5.10,  0.66], r: 0.54, h: 0.70, n: 5, top: POD_TOP_MID},
    {root: [ 0.18, 5.55, -0.12], tip: [-0.52, 5.88,  0.54], r: 0.42, h: 0.56, n: 5, top: POD_TOP_MID},
    {root: [ 0.20, 6.42, -0.04], tip: [ 0.12, 6.72,  0.10], r: 0.36, h: 0.50, n: 5, top: POD_TOP_MID},
  ]

  for (let i = 0; i < lanterns.length; i++) {
    const l = lanterns[i]
    const [tx, ty, tz] = l.tip

    limb(b, [
      l.root,
      [(l.root[0] + tx) * 0.5, ty + 0.14, (l.root[2] + tz) * 0.5],
      [tx, ty, tz],
    ], [0.09, 0.06, 0.035], {n: 3, c: [BARK_MID, BARK_LIGHT]})

    const botY = ty - l.h
    b.at(tx, 0, tz, i * 0.6, () => {
      loft(b, [
        [botY,              l.r * 0.68, l.r * 0.68],
        [botY + l.h * 0.24, l.r,        l.r],
        [botY + l.h * 0.70, l.r * 0.72, l.r * 0.72],
        [ty,                l.r * 0.14, l.r * 0.14],
      ], {n: l.n, c: [i % 2 === 0 ? POD_LOWER_BRIGHT : POD_LOWER_GLOW, l.top]})
    })
  }
}
