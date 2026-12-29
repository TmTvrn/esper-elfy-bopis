import {PI, tau, sin, cos, sunlit, shaded} from 'kit'
import {limb} from 'parts'

const WOOD = '#b87d45',
  WOOD_DK = shaded(WOOD, 0.22),
  WOOD_LT = sunlit(WOOD, 0.16),
  WOOD_GROOVE = '#784822',
  CREAM = '#e8e1ce',
  CREAM_SH = '#c8bfa7',
  ORANGE = '#d85524',
  TEAL_CORE = '#114d54',
  TEAL_GLASS = '#2ba0a5',
  PLUM = '#442652',
  PLUM_DK = '#271332',
  GOLD = '#f7d548',
  GOLD_LT = '#fff19c'

// Sweeps an octagonal rounded cross-section along an arch curve in XY plane.
// Clamp y >= 0 so feet sit perfectly flat on floor y = 0.
function sweepArch(b, stations, c, o = {}) {
  const n = 8
  const prof = [
    [-1.0, -0.56],
    [-0.66, -1.0],
    [0.66, -1.0],
    [1.0, -0.56],
    [1.0, 0.56],
    [0.66, 1.0],
    [-0.66, 1.0],
    [-1.0, 0.56],
  ]

  const rings = stations.map((st, i) => {
    const prev = stations[Math.max(0, i - 1)]
    const next = stations[Math.min(stations.length - 1, i + 1)]
    let tx = next.x - prev.x,
      ty = next.y - prev.y
    const len = Math.hypot(tx, ty) || 1
    tx /= len
    ty /= len
    const nx = -ty,
      ny = tx
    const isEnd = i === 0 || i === stations.length - 1
    return prof.map(([u, v]) => [
      st.x + nx * u * st.rw,
      isEnd ? 0 : Math.max(0, st.y + ny * u * st.rw),
      v * st.rz,
    ])
  })

  const quad = (p0, p1, p2, p3, col) => {
    b.tri(p0, p2, p1, {...o, c: col})
    b.tri(p0, p3, p2, {...o, c: col})
  }

  for (let i = 0; i < rings.length - 1; i++) {
    const col = Array.isArray(c) ? c[Math.min(c.length - 1, Math.floor((i * c.length) / (rings.length - 1)))] : c
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      quad(rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j], col)
    }
  }
  for (const [ring, flip] of [[rings[0], true], [rings.at(-1), false]]) {
    const mid = ring.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0])
    const col = Array.isArray(c) ? c[0] : c
    for (let j = 0; j < n; j++) {
      const p = ring[j],
        q = ring[(j + 1) % n]
      b.tri(...(flip ? [mid, p, q] : [mid, q, p]), {...o, c: col})
    }
  }
}

export default b => {
  // 1. Main Carved Wood Arch — organic shouldered silhouette with raised asymmetric breathing crown
  const woodSpine = [
    {x: -1.16, y: 0.0, rw: 0.42, rz: 0.59},
    {x: -1.12, y: 0.40, rw: 0.38, rz: 0.55},
    {x: -1.06, y: 0.85, rw: 0.35, rz: 0.51},
    {x: -0.99, y: 1.32, rw: 0.33, rz: 0.48},
    {x: -0.90, y: 1.78, rw: 0.32, rz: 0.46},
    {x: -0.76, y: 2.16, rw: 0.31, rz: 0.45},
    {x: -0.46, y: 2.42, rw: 0.33, rz: 0.44},
    {x: -0.10, y: 2.60, rw: 0.39, rz: 0.44}, // raised breathing hump
    {x: 0.24, y: 2.62, rw: 0.38, rz: 0.44},  // slightly asymmetric right-leaning peak
    {x: 0.56, y: 2.38, rw: 0.32, rz: 0.45},  // distinct shoulder dip
    {x: 0.84, y: 2.08, rw: 0.32, rz: 0.46},
    {x: 0.96, y: 1.70, rw: 0.33, rz: 0.48},
    {x: 1.04, y: 1.26, rw: 0.35, rz: 0.51},
    {x: 1.11, y: 0.82, rw: 0.37, rz: 0.54},
    {x: 1.15, y: 0.38, rw: 0.40, rz: 0.57},
    {x: 1.18, y: 0.0, rw: 0.42, rz: 0.59},
  ]
  sweepArch(b, woodSpine, [WOOD_DK, WOOD, WOOD_LT, WOOD, WOOD_DK])

  // 2. Stepped Pale Cream Inner Lining — continuous all around the walkthrough opening
  const liningOuter = [
    {x: -0.76, y: 0.0, rw: 0.13, rz: 0.49},
    {x: -0.75, y: 0.52, rw: 0.12, rz: 0.47},
    {x: -0.74, y: 1.05, rw: 0.12, rz: 0.45},
    {x: -0.71, y: 1.56, rw: 0.12, rz: 0.44},
    {x: -0.60, y: 1.96, rw: 0.12, rz: 0.44},
    {x: -0.34, y: 2.15, rw: 0.13, rz: 0.45},
    {x: 0.02, y: 2.20, rw: 0.13, rz: 0.45},
    {x: 0.38, y: 2.12, rw: 0.13, rz: 0.45},
    {x: 0.62, y: 1.90, rw: 0.12, rz: 0.44},
    {x: 0.72, y: 1.50, rw: 0.12, rz: 0.44},
    {x: 0.75, y: 1.02, rw: 0.12, rz: 0.45},
    {x: 0.77, y: 0.50, rw: 0.12, rz: 0.47},
    {x: 0.78, y: 0.0, rw: 0.13, rz: 0.49},
  ]
  sweepArch(b, liningOuter, CREAM)

  const liningInner = liningOuter.map(st => ({
    x: st.x * 0.90,
    y: st.y === 0 ? 0 : st.y - 0.06,
    rw: 0.08,
    rz: st.rz - 0.10,
  }))
  sweepArch(b, liningInner, CREAM_SH)

  // 3. Three Bold Teal Glass Slots wrapping smoothly around each outer leg
  const slotSpecs = [
    {y: 0.56, xOut: 1.50, zFront: 0.49, dip: 0.14},
    {y: 1.02, xOut: 1.42, zFront: 0.46, dip: 0.15},
    {y: 1.48, xOut: 1.33, zFront: 0.43, dip: 0.16},
  ]
  for (const s of [-1, 1]) {
    for (const sl of slotSpecs) {
      const ptsCore = [
        [s * (sl.xOut - 0.34), sl.y - sl.dip, -sl.zFront],
        [s * (sl.xOut - 0.03), sl.y + 0.01, -sl.zFront * 0.80],
        [s * (sl.xOut + 0.04), sl.y + 0.03, 0],
        [s * (sl.xOut - 0.03), sl.y + 0.01, sl.zFront * 0.80],
        [s * (sl.xOut - 0.34), sl.y - sl.dip, sl.zFront],
      ]
      limb(b, ptsCore, [0.045, 0.095, 0.105, 0.095, 0.045], {n: 6, c: TEAL_CORE, flat: 0.85})
      const ptsGlass = ptsCore.map(([x, y, z]) => [x + s * 0.03, y + 0.008, z * 1.03])
      limb(b, ptsGlass, [0.03, 0.078, 0.088, 0.078, 0.03], {n: 6, c: TEAL_GLASS, glass: true, flat: 0.78})
      const ptsLip = ptsCore.map(([x, y, z]) => [x + s * 0.035, y - 0.125, z * 1.04])
      limb(b, ptsLip, [0.035, 0.06, 0.065, 0.06, 0.035], {n: 6, c: WOOD_LT, flat: 0.72})
    }

    // 4. Three long flowing carved wood grooves/ribs on each leg (front & back)
    for (const fz of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.94, 0.04, fz * 0.58],
          [s * 0.93, 0.62, fz * 0.54],
          [s * 0.90, 1.24, fz * 0.50],
          [s * 0.83, 1.80, fz * 0.48],
          [s * 0.68, 2.20, fz * 0.46],
        ],
        [0.04, 0.044, 0.042, 0.038, 0.028],
        {n: 5, c: WOOD_GROOVE, flat: 0.52},
      )
      limb(
        b,
        [
          [s * 1.12, 0.04, fz * 0.59],
          [s * 1.08, 0.68, fz * 0.55],
          [s * 1.03, 1.32, fz * 0.51],
          [s * 0.95, 1.86, fz * 0.48],
          [s * 0.82, 2.26, fz * 0.46],
        ],
        [0.042, 0.046, 0.044, 0.04, 0.028],
        {n: 5, c: WOOD_LT, flat: 0.55},
      )
      limb(
        b,
        [
          [s * 1.42, 0.06, fz * 0.56],
          [s * 1.28, 0.30, fz * 0.56],
          [s * 1.14, 0.50, fz * 0.55],
        ],
        [0.036, 0.042, 0.03],
        {n: 5, c: WOOD_GROOVE, flat: 0.52},
      )
    }
  }

  // 5. Burnt-orange carved brow border + Dark Plum Eye + Golden Organic Drop (front & back!)
  for (const fz of [-1, 1]) {
    const zBrow = fz * 0.445
    limb(
      b,
      [
        [-0.76, 1.94, zBrow + fz * 0.015],
        [-0.64, 2.26, zBrow],
        [-0.32, 2.58, zBrow - fz * 0.015],
        [0.06, 2.82, zBrow - fz * 0.02],
        [0.42, 2.74, zBrow - fz * 0.02],
        [0.62, 2.34, zBrow],
        [0.78, 1.96, zBrow + fz * 0.015],
      ],
      [0.026, 0.036, 0.038, 0.04, 0.038, 0.036, 0.026],
      {n: 5, c: ORANGE, flat: 0.55},
    )
    // Lower orange eyebrow arch framing the top of the cream lining
    limb(
      b,
      [
        [-0.78, 1.94, zBrow + fz * 0.015],
        [-0.54, 2.24, zBrow],
        [-0.04, 2.36, zBrow],
        [0.46, 2.28, zBrow],
        [0.80, 1.96, zBrow + fz * 0.015],
      ],
      [0.026, 0.034, 0.036, 0.034, 0.026],
      {n: 5, c: ORANGE, flat: 0.55},
    )

    // Dark plum oval eye basin + golden organic drop at the crown
    b.at(0.06, 2.63, fz * 0.44, 0, () => {
      b.cyl(0.30, 0.10, 0, 0, 0, {n: 14, rx: PI / 2, rz: 0.24, s: [1.38, 1, 0.72], c: PLUM_DK})
      b.cyl(0.25, 0.10, 0, 0, fz * 0.022, {n: 14, rx: PI / 2, rz: 0.24, s: [1.32, 1, 0.68], c: PLUM})
      // Golden organic 3-lobed drop nestled inside
      b.ball(0.105, -0.045, -0.005, fz * 0.065, {detail: 1, s: [1.18, 0.92, 0.58], c: GOLD, glow: true})
      b.ball(0.085, 0.075, 0.06, fz * 0.065, {detail: 1, s: [1.12, 0.85, 0.58], c: GOLD_LT, glow: true})
      b.ball(0.078, 0.055, -0.058, fz * 0.06, {detail: 1, s: [1.02, 0.85, 0.58], c: GOLD, glow: true})
    })
  }
}
