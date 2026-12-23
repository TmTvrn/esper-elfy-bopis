// Tiara bands on the Calyx boxes, six velvet bays of busts and mirrors, and the arched dress-up alcoves on the north run.
import {ctx, cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle, eachPairAround} from '../../../core/lists.mjs'

const PI = Math.PI

export function buildJewelBays(kit) {
  const {
    tau,
    cream,
    shine,
    gold,
    bronze,
    plum,
    berry,
    deepPlum,
    royal,
    emerald,
    rose,
    opal,
    tri,
    quad,
    box,
    bead,
    rod,
    fan,
    strip,
    circle,
    base,
    drop,
    star,
    star8,
    stanchion,
    vial,
    ringBox,
    front,
    wall,
    floor,
  } = kit
  // Tiara bands wrap around each of the three Calyx presentation boxes.
  // The rear boxes stay open to view and all three nameplates stay in place.
  const tones = [['#ff712c', '#ffb326', '#fff58c'], ['#139797', '#21e2de', '#afffee'], ['#8738cf', '#d87fff', '#ffc4ef']]
  for (let k = 0; k < 3; k++) {
    const z = 30.11 - k * 0.46,
      [deep, c, light] = tones[k]
    base(39.247, 0.958, z, 0.132, 0.194, 0.016, deepPlum, bronze)
    base(39.247, 0.974, z, 0.124, 0.185, 0.058, '#d49b88', '#fff4d8')
    const wrap = (a, h) => [39.338 - 0.216 * cos(a), 1.032 + h + 0.027 * (1 - cos(a)), z - 0.179 * sin(a)]
    for (let j = 0; j < 12; j++) {
      const a = -PI / 2 + (j * PI) / 12,
        b = a + PI / 12
      const h = i => 0.062 + 0.106 * Math.abs(cos((i * PI) / 4))
      quad(wrap(a, 0), wrap(b, 0), wrap(b, 0.036), wrap(a, 0.036), bronze, gold, cream, gold)
      quad(wrap(a, 0.036), wrap(b, 0.036), wrap(b, h(j + 1)), wrap(a, h(j)), deep, c, light, c)
      quad(wrap(a, h(j)), wrap(b, h(j + 1)), wrap(b, h(j + 1) + 0.023), wrap(a, h(j) + 0.023), bronze, gold, cream, gold)
      if (!(j % 4)) {
        const u = wrap(a, h(j) + 0.028)
        drop(...u, 0.029, 0.052, [c, light, shine, opal[k * 2], cream, c])
      }
      if (j % 2 === 1) {
        const u = wrap((a + b) / 2, 0.02)
        bead(u[0] - 0.008, u[1], u[2], 0.011, 0.011, 0.011, j === 5 ? shine : light)
      }
    }
    // Dramatic triple-spire crystal crown peak (central prism flanked by angled twin crystal shards)
    drop(39.146, 1.182, z, 0.042, 0.162, [c, light, deep, gold, cream, c], 0.088)
    drop(39.131, 1.192, z, 0.046, 0.138, [deep, light, c, cream, shine, c], 0.064)
    for (const s of [-1, 1]) drop(39.142, 1.148, z + s * 0.082, 0.026, 0.094, [light, shine, c, opal[(k + 2) % 6], cream, deep], 0.036)
    star(wall(39.088, 1.235, z + 0.012), 0.04, 4, shine)
  }
  // Accent jewels and brass counter fascia moldings strictly clear of bay nameplates.
  for (const z of [28.99, 30.31, 30.5, 31.8, 32, 33.3]) star(wall(39.079, 0.51, z), 0.072)
  box(39.091, 0.803, 31.15, 0.024, 0.04, 4.5, gold)
  box(39.093, 0.764, 31.15, 0.016, 0.04, 4.5, plum)
  box(39.091, 0.22, 31.15, 0.018, 0.024, 4.5, gold)

  // Faceted plum busts, glowing spotlights, arched gold niche frames, brass stanchions,
  // luxury necklaces, miniature shelf ring boxes/vials, and 2 gold-framed vanity mirrors across 6 velvet bays.
  for (let i = 0; i < 6; i++) {
    const z = 29.265 + i * 0.751,
      x = 39.685,
      p = wall(39.874, 1.641, z)
    const [deep, c, light] = tones[i % 3]
    const corners = [p(-0.36, -0.39), p(0.36, -0.39), p(0.36, 0.37), p(-0.36, 0.37)]
    eachPairAround(corners, (a, b) => tri(a, b, p(0, 0.22), deepPlum, '#602255', '#f0a4b8'))
    // arched gold niche molding framing the top of each velvet bay
    const arch = aroundCircle(9, a => {
      const t = a / tau - 0.5
      return p(t * 0.66, 0.26 + 0.095 * cos(t * PI), 0.012)
    })
    for (let k = 0; k < 8; k++) {
      const a = arch[k],
        b = arch[k + 1]
      quad(a, b, [b[0], b[1] + 0.018, b[2]], [a[0], a[1] + 0.018, a[2]], bronze, gold, cream, gold)
    }
    box(x, 1.312, z, 0.42, 0.052, 0.74, gold)
    box(39.82, 1.644, z - 0.368, 0.13, 0.739, 0.017, gold)
    // sculpted mini brass divider stanchion on the front lip of each bay partition
    stanchion(39.5, 1.338, 1.98, z - 0.368, 0.011)
    box(x, 2.015, z, 0.406, 0.035, 0.742, bronze)
    // warm glowing brass showcase spotlight puck
    base(x, 1.968, z, 0.084, 0.084, 0.032, cream, gold)
    bead(x, 1.958, z, 0.054, 0.014, 0.054, shine)
    base(x, 1.339, z, 0.124, 0.19, 0.052, '#935684', '#ffd3be')
    const contour = (r, h) => circle(x, h, z, r * 0.57, r, 8)
    const rings = [[0.128, 1.389], [0.165, 1.572], [0.23, 1.732], [0.13, 1.831], [0.113, 1.902]]
    for (let j = 1; j < rings.length; j++) {
      const A = contour(...rings[j - 1]),
        B = contour(...rings[j])
      eachPairAround(A, (a, b, n) => quad(a, b, B[(n + 1) % 8], B[n], plum, '#461735', n === 4 ? '#ad5288' : '#66284f', '#883566'))
    }
    fan([x, 1.902, z], contour(0.113, 1.902), '#62214e', '#d989af')
    // Beaded pearl & gold necklace + second delicate chain on alternate busts + faceted pendant
    for (let t = -8; t <= 8; t++) {
      const u = t / 8
      bead(x - 0.138 + 0.069 * u * u, 1.635 + 0.168 * u * u, z + u * 0.176, 0.017, 0.021, 0.019, t % 2 ? gold : light)
      if (i % 2 === 0 && Math.abs(t) <= 5) bead(x - 0.145 + 0.06 * u * u, 1.585 + 0.145 * u * u, z + u * 0.138, 0.012, 0.014, 0.012, cream)
    }
    drop(x - 0.149, 1.558, z, 0.044, 0.114, [deep, c, light, shine, light, gold], 0.078)
    star(wall(x - 0.2, 1.565, z), 0.028, 4, shine)
    // Tiny readable shelf story flanking each bust: alternating mini velvet ring boxes & crystal vials
    if (i % 2 === 0) {
      ringBox(39.62, 1.338, z + 0.245, 0.046, -PI / 2, i === 0 ? berry : royal, i === 2 ? emerald : rose, true)
      vial(39.64, 1.338, z - 0.235, 0.105, light, c)
    } else {
      vial(39.63, 1.338, z + 0.235, 0.115, c, shine)
      if (i === 5) ringBox(39.63, 1.338, z - 0.24, 0.044, -PI / 2, plum, opal[i % 6], false)
    }
  }
  // Symmetric closing brass stanchion on the north edge of bay 5
  stanchion(39.5, 1.338, 1.98, 33.388, 0.011)
  // Two ornate gold-framed oval tabletop vanity mirrors perched cleanly in bays 1 and 3 (clear of stanchions & busts).
  for (const mz of [29.77, 31.27]) {
    base(39.63, 1.338, mz, 0.058, 0.075, 0.024, bronze, gold)
    rod([39.63, 1.36, mz], [39.63, 1.43, mz], 0.01, gold)
    const mp = (a, b, v = 0) => [39.62 - v, 1.56 + b, mz + a]
    const mo = aroundCircle(16, a => mp(0.086 * cos(a), 0.122 * sin(a), 0)),
      mi = aroundCircle(16, a => mp(0.068 * cos(a), 0.104 * sin(a), 0.006))
    strip(mo, mi, gold, cream)
    eachPairAround(mi, (a, b, k) =>
      tri(mp(0, 0, 0.008), a, b, k % 3 === 0 ? shine : k % 2 ? opal[0] : opal[2], k % 2 ? '#d6f8ff' : '#e8d4ff', shine),
    )
    star((u, v, d = 0) => mp(0.02 + u, 0.045 + v, 0.012 + d), 0.032, 4, shine)
  }
  // Upper JEWELRY sign gold bevel trim rails & flanking stars (clear of JEWELRY lettering).
  for (const y of [2.04, 2.54]) box(39.88, y, 31.15, 0.03, 0.026, 4.52, gold)
  for (const s of [-1, 1]) star8(wall(39.856, 2.29, 31.15 + s * 1.62), 0.108, gold)

  // Three gothic-arched dress-up alcoves and jeweled wardrobe boxes on the north stock run.
  // Pointed spire finials, inner gold arch trim, corner velvet drapery swags, warm halos & grounded mannequins.
  const cape = [['#ff675c', '#ffba94', '#9f3159'], ['#42d5c2', '#c3ffd0', '#1f6385'], ['#9780fa', '#e1dbff', '#584097']]
  for (let j = 0; j < 3; j++) {
    const x = 36.1 + j * 0.96,
      [c, l, d] = cape[j]
    const outline = [[-0.465, 0.16], [-0.465, 2.172], [-0.324, 2.406], [0, 2.66], [0.324, 2.406], [0.465, 2.172], [0.465, 0.16]]
    const P = (a, b, v = 0) => [x + a, b, 34.026 - v]
    const points = outline.map(([a, b]) => P(a, b))
    eachPairAround(points, (a, b) => {
      tri(a, b, P(0, 1.608, 0.002), deepPlum, '#5c2452', '#c4769e')
      rod(a, b, 0.022, gold)
    })
    // Inner gold gothic arch border & finial spire crowning the pointed apex
    const innerArch = [[-0.395, 2.14], [-0.268, 2.35], [0, 2.565], [0.268, 2.35], [0.395, 2.14]].map(([a, b]) => P(a, b, 0.018))
    for (let k = 0; k < 4; k++) rod(innerArch[k], innerArch[k + 1], 0.011, cream)
    drop(x, 2.74, 34.01, 0.045, 0.095, [gold, cream, shine, gold, bronze, cream])
    // Deep velvet corner drapery swags tucked under the arch shoulders
    for (const s of [-1, 1]) {
      tri(P(s * 0.455, 2.17, 0.012), P(s * 0.18, 2.44, 0.012), P(s * 0.455, 1.88, 0.026), deepPlum, berry, plum)
      rod(P(s * 0.18, 2.44, 0.018), P(s * 0.455, 1.88, 0.03), 0.008, gold)
    }
    for (const y of [0.17, 0.51, 0.877, 2.135]) box(x, y, 34, 0.919, 0.034, 0.076, gold)
    // 4 jeweled ribbon-wrapped wardrobe boxes per alcove (12 total)
    for (const y of [0.344, 0.695])
      for (const s of [-1, 1]) {
        const X = x + s * 0.218
        box(X, y, 33.99, 0.389, 0.296, 0.072, d)
        quad([X - 0.18, y - 0.13, 33.95], [X + 0.18, y - 0.13, 33.95], [X + 0.18, y + 0.13, 33.95], [X - 0.18, y + 0.13, 33.95], d, c, l, c)
        // crossed horizontal + vertical gold satin ribbons, tiny bow loops & faceted clasp gem
        box(X, y + 0.028, 33.943, 0.38, 0.022, 0.015, gold)
        box(X, y, 33.943, 0.022, 0.28, 0.015, gold)
        for (const b of [-1, 1])
          tri([X, y + 0.032, 33.934], [X + b * 0.062, y + 0.068, 33.93], [X + b * 0.054, y + 0.012, 33.93], gold, cream, gold)
        star(front(X, y + 0.028, 33.924), 0.058, 4, cream)
      }
    star8(front(x, 2.322, 34.012), 0.162, gold)
    // Grounded miniature gold-trimmed velvet plinth + sculpted fairy mannequin
    base(x, 0.893, 33.92, 0.145, 0.085, 0.036, deepPlum, gold)
    rod(P(0, 0.91, 0.084), P(0, 1.85, 0.084), 0.024, gold)
    bead(x, 1.86, 33.915, 0.166, 0.184, 0.112, l)
    // Sculpted pointed fairy ears + tiny crystal tiara + eyes with white catchlights
    for (const s of [-1, 1]) {
      tri([x + s * 0.13, 1.87, 33.92], [x + s * 0.255, 1.93, 33.93], [x + s * 0.14, 1.815, 33.92], l, c, cream)
      ctx.put('stone', x + s * 0.064, floor + 1.856, 33.826, 0.045, 0.067, 0.019, plum, 0, 0, -0.53 * s, true)
      bead(x + s * 0.054, 1.872, 33.808, 0.012, 0.014, 0.008, shine)
    }
    drop(x, 2.035, 33.885, 0.034, 0.055, [c, shine, l, gold, cream, c])
    for (let k = 0; k < 2; k++)
      for (let n = -3; n <= 3; n++) {
        const w = 1 - k * 0.24,
          b = n * 0.104 * w,
          h = 1.024 + Math.abs(n) * 0.064 + k * 0.215
        const a = P(0, 1.686, 0.134),
          B = P(b - 0.07, h + 0.147, 0.142 + 0.066 * k),
          C = P(b, h, 0.178 + 0.066 * k),
          D = P(b + 0.071, h + 0.147, 0.142 + 0.066 * k)
        tri(a, B, C, l, d, c)
        tri(a, C, D, cream, l, c)
        // delicate gold scalloped hem piping on outer petal tips
        rod(B, C, 0.005, gold)
        rod(C, D, 0.005, gold)
      }
    drop(x, 1.665, 33.844, 0.056, 0.09, [c, shine, l, opal[j * 2], cream, gold])
  }
}
