// The clock-face bandstand of the Clockwork Quintet against the north screen wall.
import {bandApron} from '../../style/land-paintings.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'

export function buildBandstand(kit) {
  const {
    FL,
    COB,
    TAN,
    PINK,
    YEL,
    VIO,
    CORAL,
    TEAL,
    ST,
    fS,
    gold,
    sun,
    ink,
    bronze,
    rose,
    jade,
    X,
    Y,
    Z,
    sides,
    tint,
    glow,
    face,
    quad,
    spin,
    bar,
    gem,
    halo,
    inkBlack,
    lamp,
    block,
    cog,
    shadowDisc,
    PI,
  } = kit
  // Clock deck with radiating parquet, brass inlay rings, painted contact shadows, access plates and grounded front drive.
  block([0, -0.2, 1.89], 7.6, 0.4, 3.78, '#331634')
  for (let i = 0; i < 32; i++) {
    const x = i * 0.2375 - 3.8,
      k = i % 2 ? 0.86 : 1
    quad(
      [x * 0.48, 0.005, 0],
      [(x + 0.234) * 0.48, 0.005, 0],
      [x + 0.234, 0.005, 3.76],
      [x, 0.005, 3.76],
      tint('#1d0c28', k),
      tint('#531c46', k),
    )
  }
  // Inlaid concentric brass stage arcs & dark border seam framing center stage.
  for (const [R, w, c] of [[1.48, 0.026, gold], [2.38, 0.022, bronze]]) {
    const pts = []
    for (let i = 0; i <= 24; i++) {
      const a = -PI * 0.88 + (i * PI * 0.88) / 12,
        px = 0.1 + R * cos(a),
        pz = 2.85 + R * sin(a)
      if (pz >= 0.22 && pz <= 3.52 && Math.abs(px) <= 3.65) pts.push([px, 0.009, pz])
    }
    for (let i = 1; i < pts.length; i++)
      quad(addScaled(pts[i - 1], Z, -w), addScaled(pts[i], Z, -w), addScaled(pts[i], Z, w), addScaled(pts[i - 1], Z, w), c, sun)
  }
  quad([-3.78, 0.008, 3.49], [3.78, 0.008, 3.49], [3.78, 0.008, 3.75], [-3.78, 0.008, 3.75], '#230e2a', '#3c1638')
  for (const s of sides) {
    shadowDisc([2.69 * s, 0, 2.82], 0.5, 0.3, 0.008, 10)
    block([2.69 * s, 0.012, 2.82], 0.84, 0.017, 0.44, jade)
    for (const sx of sides) for (const sz of sides) gem([2.69 * s + sx * 0.38, 0.022, 2.82 + sz * 0.18], 0.018, gold, sun)
    for (let j = 0; j < 6; j++) block([2.69 * s + (j - 2.5) * 0.1, 0.023, 2.82], 0.05, 0.013, 0.32, ink)
  }
  // Scalloped carnival stage apron with dark backing recesses, double brass molding & lower plinth rail.
  block([0, -0.385, 3.79], 7.6, 0.04, 0.07, bronze)
  block([0, -0.368, 3.82], 7.6, 0.016, 0.024, gold)
  for (let i = 0; i < 20; i++) {
    const x = -3.61 + i * 0.38
    fS.part('half', x, -0.4, 3.792, 0.39, 0.37, 0.03, ink)
    fS.part('half', x, -0.4, 3.8, 0.38, 0.36, 0.04, gold, 0, 0, true)
    fS.part('half', x, -0.4, 3.814, 0.344, 0.334, 0.03, [CORAL, TEAL, YEL, VIO, PINK][i % 5])
    gem([x - 0.19, -0.355, 3.824], 0.024, gold, sun)
  }
  gem([3.8, -0.355, 3.824], 0.024, gold, sun)
  bandApron({x: 31.4, y: FL + ST, z: 34.88 - 3.78, block})
  block([0, 0.004, 3.78], 7.6, 0.048, 0.075, gold)
  block([0, -0.018, 3.816], 7.6, 0.014, 0.026, sun)
  block([0, -0.046, 3.802], 7.6, 0.026, 0.044, bronze)
  for (let i = 0; i < 16; i++) {
    const p = [-3.5 + i * 0.466, 0.015, 3.675]
    shadowDisc(p, 0.13, 0.11, 0.01, 10)
    spin(p, Y, [[0, 0.084, ink], [0.01, 0.08, bronze], [0.044, 0.072, gold], [0.056, 0.056, sun]], 10)
    lamp(addScaled(p, Y, 0.072), 0.062, i % 2 ? '#ffe68a' : '#ffad4d')
    halo(addScaled(p, Y, 0.012), 0.28, TAN, Y, 0.38)
    // Hooded footlight: a folded brass visor behind the bulb and a warm upward wash fanning over the players.
    const wc = i % 2 ? '#ffb86a' : '#ff8fb0'
    quad(
      addScaled(p, [-0.075, 0.05, -0.07]),
      addScaled(p, [0.075, 0.05, -0.07]),
      addScaled(p, [0.065, 0.19, -0.03]),
      addScaled(p, [-0.065, 0.19, -0.03]),
      bronze,
      gold,
    )
    face(
      [
        addScaled(p, [-0.17, 0.07, 0.03]),
        addScaled(p, [0.17, 0.07, 0.03]),
        addScaled(p, [0.3, 0.8, -0.45]),
        addScaled(p, [-0.3, 0.8, -0.45]),
      ],
      [tint(wc, 0.045), tint(wc, 0.045), inkBlack, inkBlack],
      glow,
    )
  }
  // Grounded front brass drive-shaft rail with bolted pillow-block brackets, jeweled cogs & beveled keyhole escutcheon.
  bar([-3.55, 0.147, 3.39], [3.55, 0.147, 3.39], 0.048, gold, 0.048, gold, 10, true)
  for (const sx of [-2.45, -1.55, -0.15, 0.72, 2.15, 3.45]) {
    shadowDisc([sx, 0, 3.39], 0.12, 0.11, 0.01, 8)
    spin([sx, 0.012, 3.39], Y, [[0, 0.082, ink], [0.02, 0.075, bronze], [0.045, 0.052, gold]], 8)
    bar([sx, 0.035, 3.39], [sx, 0.147, 3.39], 0.034, bronze, 0.028, gold, 6)
    spin([sx, 0.147, 3.39], X, [[-0.042, 0.064, bronze], [-0.018, 0.074, sun], [0.018, 0.074, gold], [0.042, 0.064, bronze]], 8)
  }
  for (const [x, hc] of [[-0.84, PINK], [1.47, rose], [2.88, COB]]) {
    shadowDisc([x, 0, 3.39], 0.24, 0.15, 0.01, 10)
    cog([x, 0.156, 3.34], 0.215, 10, Z, 0.108, gold, hc)
    for (const s of sides)
      spin([x + s * 0.35, 0.147, 3.39], X, [[-0.052, 0.064, bronze], [-0.024, 0.078, gold], [0.027, 0.078, sun], [0.052, 0.058, bronze]], 8)
  }
  // Far-left iconic oversized brass keyhole medallion.
  shadowDisc([-3.12, 0, 3.41], 0.3, 0.18, 0.01, 10)
  cog([-3.12, 0.175, 3.335], 0.275, 12, Z, 0.112, gold, bronze)
  spin([-3.12, 0.175, 3.452], Z, [[0, 0.172, bronze], [0.028, 0.168, gold], [0.044, 0.145, sun], [0.048, 0.134, gold]], 12)
  block([-3.12, 0.148, 3.504], 0.042, 0.106, 0.014, ink)
  gem([-3.12, 0.198, 3.512], 0.044, ink, ink)
}
