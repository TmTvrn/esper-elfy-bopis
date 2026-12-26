import {PI, tau, sin, cos, sunlit, shaded} from 'kit'

const TEAL = '#1e6e7c',
  TEAL_DK = '#103e47',
  TEAL_MID = '#185966',
  TEAL_LT = '#2a8594',
  CREAM = '#f2ecda',
  CREAM_FLUTE = '#dfd7c0',
  GOLD = '#dcb96a',
  GOLD_DK = '#a6853f',
  BAND_BLUE = '#326a9c',
  BAND_MINT = '#78ba9f',
  BAND_DOT = '#d47c38',
  MOUTH_BLUE = '#2a2666',
  MOUTH_DEEP = '#120f2e'

const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k],
  sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
  cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
  unit = p => {
    const l = Math.hypot(p[0], p[1], p[2]) || 1
    return [p[0] / l, p[1] / l, p[2] / l]
  }

// Deeply tufted plump velvet teal cushion (12 rounded lobes with deep valleys) standing on y = 0
function tuftedCushion(b, rx, ry, rz) {
  const lobes = 12,
    perLobe = 3, // valley -> plump lobe shoulder -> plump lobe shoulder
    n = lobes * perLobe
  const rows = [
    {y: 0.0, s: 0.78, pinch: 0.02},
    {y: ry * 0.14, s: 0.94, pinch: 0.09},
    {y: ry * 0.42, s: 1.05, pinch: 0.15},
    {y: ry * 0.74, s: 1.00, pinch: 0.16},
    {y: ry * 0.94, s: 0.84, pinch: 0.13},
    {y: ry * 1.02, s: 0.60, pinch: 0.08},
  ]
  const rings = rows.map(row =>
    Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n
      const slot = j % perLobe
      const m = row.s * (slot === 0 ? 1 - row.pinch : 1 + row.pinch * 0.42)
      return [rx * m * cos(a), row.y, rz * m * sin(a)]
    }),
  )
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      const slot = j % perLobe
      let col = TEAL
      if (i === 0) col = TEAL_DK
      else if (slot === 0) col = TEAL_DK
      else if (slot === 1) col = i >= 2 && i <= 3 ? TEAL_LT : TEAL
      else col = TEAL_MID
      const p = rings[i][j], q = rings[i][k], r = rings[i + 1][k], s = rings[i + 1][j]
      b.tri(p, q, r, {c: col}).tri(p, r, s, {c: col})
    }
  }
  const bot = [0, 0, 0], top = [0, ry * 0.96, 0]
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(bot, rings[0][k], rings[0][j], {c: TEAL_DK})
    b.tri(top, rings.at(-1)[j], rings.at(-1)[k], {c: j % perLobe === 0 ? TEAL_DK : TEAL})
  }
}

// One fluted creamy porcelain horn with bulbous belly, zigzag collar, gold rim, and deep dark blue mouth
function horn(b, pts, radii, mouthTilt = [0, 0, -0.85]) {
  const n = 12 // 6 crisp flutes
  const last = pts.length - 1
  const tangents = pts.map((p, i) => {
    if (i === last) return unit(add(sub(pts[last], pts[last - 1]), mouthTilt, 0.85))
    return unit(sub(pts[Math.min(last, i + 1)], pts[Math.max(0, i - 1)]))
  })
  let side = unit(cross(tangents[0], [0, 0, 1]))
  const frames = pts.map((p, i) => {
    const t = tangents[i]
    side = unit(add(side, t, -(side[0] * t[0] + side[1] * t[1] + side[2] * t[2])))
    const other = cross(t, side)
    return {p, t, side, other}
  })

  const topF = frames[last]
  const topR = radii[last]

  const makeRing = (f, r, {flute = 0, zig = 0, axial = 0, oval = 1} = {}) =>
    Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n
      const isPeak = j % 2 === 0
      const rf = r * (1 + (isPeak ? flute : -flute))
      const az = axial + (isPeak ? zig : -zig)
      const pt = add(f.p, f.t, az)
      return add(add(pt, f.side, rf * cos(a)), f.other, rf * oval * sin(a))
    })

  const atU = u => {
    const i = Math.min(last - 1, Math.floor(u))
    const t = u - i
    const f0 = frames[i], f1 = frames[i + 1]
    return {
      p: add(f0.p, sub(f1.p, f0.p), t),
      t: unit(add(f0.t, sub(f1.t, f0.t), t)),
      side: unit(add(f0.side, sub(f1.side, f0.side), t)),
      other: unit(add(f0.other, sub(f1.other, f0.other), t)),
      r: radii[i] + (radii[i + 1] - radii[i]) * t,
    }
  }

  const uCollar = last - 0.88
  const fCol0 = atU(uCollar)
  const fCol1 = atU(uCollar + 0.22)
  const fCol2 = atU(uCollar + 0.44)
  const fCuff = atU(last - 0.14)

  const rings = [
    ...frames.slice(0, last - 1).map((f, i) => makeRing(f, radii[i], {flute: i === 0 ? 0.045 : 0.08})),
    makeRing(fCol0, fCol0.r, {flute: 0.03, zig: 0.048}),
    makeRing(fCol1, fCol1.r * 1.02, {flute: 0.015, zig: 0.048}),
    makeRing(fCol2, fCol2.r * 1.03, {flute: 0.01, zig: 0.048}),
    makeRing(fCuff, fCuff.r * 1.04, {flute: 0}),
    makeRing(topF, topR * 1.12, {axial: 0.035, oval: 1.12}),
    makeRing(topF, topR * 0.86, {axial: 0.055, oval: 1.08}),
    makeRing(topF, topR * 0.66, {axial: -0.28, oval: 1.0}),
  ]

  const bandStartCollar = last - 1
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      let col = CREAM
      if (i < bandStartCollar) col = j % 2 === 0 ? CREAM : CREAM_FLUTE
      else if (i === bandStartCollar) col = BAND_BLUE
      else if (i === bandStartCollar + 1) col = BAND_MINT
      else if (i === bandStartCollar + 2) col = CREAM
      else if (i === bandStartCollar + 3) col = GOLD
      else if (i === bandStartCollar + 4) col = GOLD_DK
      else col = MOUTH_BLUE
      const p = rings[i][j], q = rings[i][k], r = rings[i + 1][k], s = rings[i + 1][j]
      b.tri(p, r, q, {c: col}).tri(p, s, r, {c: col})
    }
  }

  const throatRing = rings.at(-1)
  const throatMid = add(topF.p, topF.t, -0.34)
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(throatMid, throatRing[k], throatRing[j], {c: MOUTH_DEEP})
  }

  // Decorative mint & warm ochre studs above the zigzag collar
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    const dir = add(add([0, 0, 0], fCol2.side, cos(a)), fCol2.other, sin(a))
    const pDot = add(add(fCol2.p, fCol2.t, 0.07), dir, fCol2.r * 1.03)
    b.box(0.034, 0.034, 0.034, pDot[0], pDot[1], pDot[2], {c: j % 2 === 0 ? BAND_MINT : BAND_DOT})
  }
}

export default b => {
  // 1. Deeply tufted teal cushion base (y = 0 .. 0.74)
  tuftedCushion(b, 0.98, 0.72, 0.82)

  // 2. Seven fluted creamy horns of different heights with juicy bulbous bases & graceful S-curves
  // (1) Center tallest horn
  horn(
    b,
    [
      [0.0, 0.42, 0.08],
      [0.0, 0.98, 0.07],
      [0.0, 1.56, 0.03],
      [0.0, 2.18, -0.02],
      [0.0, 2.82, -0.07],
    ],
    [0.26, 0.34, 0.21, 0.20, 0.24],
    [0, 0.08, -0.88],
  )

  // (2) Inner-left tall horn
  horn(
    b,
    [
      [-0.36, 0.44, -0.04],
      [-0.50, 0.94, -0.05],
      [-0.52, 1.48, -0.08],
      [-0.62, 1.98, -0.10],
      [-0.75, 2.42, -0.16],
    ],
    [0.22, 0.27, 0.18, 0.18, 0.22],
    [-0.30, 0.08, -0.85],
  )

  // (3) Inner-right medium-tall horn
  horn(
    b,
    [
      [0.34, 0.44, -0.02],
      [0.46, 0.90, -0.03],
      [0.48, 1.40, -0.06],
      [0.54, 1.86, -0.09],
      [0.62, 2.24, -0.14],
    ],
    [0.21, 0.26, 0.17, 0.17, 0.21],
    [0.28, 0.08, -0.85],
  )

  // (4) Mid-left horn (behind)
  horn(
    b,
    [
      [-0.52, 0.46, 0.28],
      [-0.72, 0.86, 0.26],
      [-0.82, 1.30, 0.22],
      [-0.95, 1.66, 0.18],
      [-1.08, 1.96, 0.10],
    ],
    [0.19, 0.22, 0.16, 0.16, 0.195],
    [-0.40, 0.08, -0.78],
  )

  // (5) Mid-right horn (behind)
  horn(
    b,
    [
      [0.50, 0.46, 0.30],
      [0.68, 0.82, 0.28],
      [0.78, 1.20, 0.24],
      [0.88, 1.52, 0.20],
      [0.98, 1.76, 0.12],
    ],
    [0.18, 0.21, 0.15, 0.155, 0.185],
    [0.40, 0.08, -0.78],
  )

  // (6) Outer-left short horn
  horn(
    b,
    [
      [-0.64, 0.44, -0.24],
      [-0.84, 0.70, -0.26],
      [-0.98, 0.98, -0.30],
      [-1.12, 1.24, -0.34],
      [-1.22, 1.44, -0.40],
    ],
    [0.17, 0.19, 0.14, 0.15, 0.18],
    [-0.50, 0.08, -0.75],
  )

  // (7) Outer-right short horn
  horn(
    b,
    [
      [0.62, 0.44, -0.20],
      [0.82, 0.68, -0.22],
      [0.96, 0.94, -0.26],
      [1.08, 1.18, -0.30],
      [1.18, 1.36, -0.36],
    ],
    [0.17, 0.19, 0.14, 0.15, 0.18],
    [0.50, 0.08, -0.75],
  )
}
