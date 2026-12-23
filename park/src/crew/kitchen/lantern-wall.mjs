// Back wall of the crew kitchen: indigo and copper slats round the split-seed lantern.
import {sin, cos} from '../../core/scene-context.mjs'
import {addScaled, mixPoints} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildLanternWall({
  quad,
  box,
  ink,
  brass,
  bark,
  paintInto,
  shade,
  tri,
  room,
  turn,
  ember,
  gold,
  silk,
  gem,
  cream,
  sides,
  line,
  blade,
  teal,
  aqua,
  rod,
  lantern,
}) {
  // ======================================================================================
  // 1. BACK-WALL INDIGO/COPPER SLAT WALL & MONUMENTAL 3D SPLIT-SEED LANTERN
  // ======================================================================================
  const wall = -52.395,
    axis = 3.02
  // Deep indigo-to-plum wall backing with a warm radial amber sunrise bounce behind the seed.
  for (let i = 0; i < 16; i++) {
    const z0 = 0.18 + i * 0.405,
      z1 = z0 + 0.405
    for (let j = 0; j < 8; j++) {
      const h0 = 0.05 + j * 0.62,
        h1 = h0 + 0.62
      const tint = (z, h) => {
        const d = Math.hypot((z - axis) * 0.68, (h - 2.85) * 0.82)
        return d < 1.25 ? '#6a294f' : d < 2.1 ? '#45204d' : d < 3.0 ? '#2e1c47' : '#21173b'
      }
      quad(
        [wall - 0.065, h0, z0],
        [wall - 0.065, h0, z1],
        [wall - 0.065, h1, z1],
        [wall - 0.065, h1, z0],
        tint(z0, h0),
        tint(z1, h0),
        tint(z1, h1),
        tint(z0, h1),
      )
    }
  }
  // Horizontal copper baseboard & cornice trim across the back wall.
  box(-52.42, 0.12, 3.4, 0.05, 0.24, 6.44, ink, true)
  box(-52.405, 0.24, 3.4, 0.04, 0.045, 6.44, brass, true)
  box(-52.405, 4.96, 3.4, 0.05, 0.07, 6.44, bark, true)
  // 21 vertical copper-and-plum architectural slats with sunlit amber inner bevels.
  for (let i = 0; i < 21; i++) {
    const z = 0.28 + i * 0.31
    box(-52.435, 2.52, z, 0.038, 4.92, 0.054, i % 2 ? '#99513c' : '#6e3447', true)
    box(-52.412, 2.52, z + 0.018, 0.013, 4.92, 0.014, i % 2 ? '#ffad5c' : '#df7d46', true)
  }
  // Soft radiant sunrise halo behind the suspended pearl cluster.
  paintInto(shade)
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14,
      b = (tau * (i + 1)) / 14
    tri(
      [wall + 0.04, 2.88, axis],
      [wall + 0.04, 2.88 + 1.52 * sin(a), axis + 1.35 * cos(a)],
      [wall + 0.04, 2.88 + 1.52 * sin(b), axis + 1.35 * cos(b)],
      '#ff884a',
      '#ff3e7a',
      '#ff3e7a',
      0.26,
    )
  }
  paintInto(room)
  // Central sculpted golden stem calyx anchoring the split-seed shell and sweeping leaves.
  turn(
    wall + 0.22,
    1.22,
    axis,
    [[0, 0.09, bark], [0.18, 0.22, ember], [0.38, 0.36, brass], [0.52, 0.29, gold], [0.62, 0.14, silk]],
    8,
    1.18,
  )
  gem(wall + 0.44, 1.56, axis, 0.12, 0.22, 0.16, ember, gold, cream, 6)
  // Two deeply carved honey-orange shell halves curling open around the pearl hollow.
  for (const s of sides) {
    const rows = [
      [1.14, 0.05, 0.035],
      [1.56, 0.46, 0.28],
      [2.06, 1.06, 0.48],
      [2.62, 1.38, 0.55],
      [3.16, 1.4, 0.52],
      [3.7, 1.18, 0.39],
      [4.14, 0.8, 0.22],
      [4.48, 0.41, 0.028],
    ]
    let lastOuter, lastInner
    const lip = [],
      outerRib = [],
      midRib = []
    const outerCols = ['#e05819', '#ff9d2e', '#fff39c', '#ffbe3c', '#a63317']
    const innerCols = ['#5a1d44', '#bd3c26', '#ff9836', '#ffe27a', '#fff5b3']
    for (const [j, [h, u, r]] of rows.entries()) {
      const ring = [-1, -0.64, 0.04, 0.64, 1].map((v, i) => [
        wall + 0.08 + r * [0.16, 0.56, 0.96, 0.58, 0.12][i],
        h + (i === 2 ? 0.06 : 0),
        axis + s * (u + v * r),
      ])
      // Concave luminous inner wall tucked toward the pearls.
      const inner = [
        ring[0],
        [wall + 0.12 + r * 0.42, h - 0.02, axis + s * (u - 0.56 * r)],
        [wall + 0.18 + r * 0.22, h - 0.01, axis + s * (u - 0.34 * r)],
        [wall + 0.09 + r * 0.12, h, axis + s * (u - 0.12 * r)],
      ]
      lip.push(ring[0])
      midRib.push(ring[2])
      outerRib.push(ring[3])
      if (lastOuter) {
        for (let i = 0; i < 4; i++) {
          const a = lastOuter[i],
            b = lastOuter[i + 1],
            c = ring[i + 1],
            d = ring[i]
          // Alternate chiseled facet brightness for crisp GameCube low-poly diamond relief.
          const k1 = (0.66 + 0.24 * sin(j * 0.55)) * (i === 2 ? 1.08 : 1)
          const k2 = (0.8 + 0.2 * sin(j * 0.55)) * (i === 1 ? 1.05 : 0.95)
          tri(a, b, c, outerCols[i], outerCols[i + 1], outerCols[i + 1], k1)
          tri(c, d, a, outerCols[i + 1], outerCols[i], outerCols[i], k2)
        }
        for (let i = 0; i < 3; i++) {
          quad(
            lastInner[i],
            lastInner[i + 1],
            inner[i + 1],
            inner[i],
            innerCols[4 - i],
            innerCols[3 - i],
            innerCols[3 - i],
            innerCols[4 - i],
          )
        }
      }
      lastOuter = ring
      lastInner = inner
    }
    // Beveled golden inner lip + raised copper meridian ribs curving along each shell half.
    line(lip, 0.042, '#ff9630', cream, 5)
    line(midRib, 0.03, brass, silk, 4)
    line(outerRib, 0.022, bark, gold, 4)
    // Five broad overlapping enamel blue-green leaves fanning wide outward with raised brass midribs.
    const fronds = [
      [1.24, 1.72, 0.21, -0.24, 0.54, 0.84, '#78e0a8'],
      [1.46, 2.42, 0.3, -0.14, 0.48, 0.52, '#2fb896'],
      [1.72, 3.06, 0.42, -0.26, 0.46, 0.42, '#36c49b'],
      [1.58, 2.62, 0.28, 0.22, 0.42, 0.34, '#1c9487'],
      [1.22, 2.14, 0.18, 0.38, 0.36, 0.28, '#68cf86'],
    ]
    for (const [i, [h, u, dy, dz, bx, by, midCol]] of fronds.entries()) {
      const p = [wall + 0.1, h, axis + s * 0.14],
        q = [wall + 0.16, h + 0.84 + dz, axis + s * u]
      blade(p, q, [0.024, dy, -s * 0.14], [bx, by, 0.08 * s], teal, midCol, i % 2 ? '#b9f492' : aqua)
      line(
        [p, addScaled(mixPoints(p, q, 0.38), [bx * 0.85, by * 0.85, 0]), addScaled(mixPoints(p, q, 0.7), [bx * 0.8, by * 0.74, 0]), q],
        0.022,
        brass,
        silk,
      )
    }
  }
  // Six faceted plum-to-hot-pink suspended pearls with lemon hearts on beaded brass rods.
  for (const [u, h, r, dx] of [
    [-0.22, 3.96, 0.29, 0.31],
    [0.29, 3.56, 0.38, 0.37],
    [-0.37, 2.98, 0.43, 0.41],
    [0.56, 2.76, 0.26, 0.34],
    [0.12, 2.24, 0.3, 0.36],
    [-0.23, 1.88, 0.16, 0.31],
  ]) {
    rod([wall + 0.09, h + r * 1.3, axis + u], [wall + 0.09, 4.96, axis + u], 0.013, brass, gold)
    gem(wall + 0.09, h + r * 1.75, axis + u, 0.034, 0.034, 0.034, bark, brass, silk, 5)
    lantern(wall + dx, h, axis + u, r)
  }
}
