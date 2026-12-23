// One checkout lane of Star Post: counter, clerk side and fascia.
import {ctx, sin, cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {
  PI,
  shadow,
  compass,
  deep,
  teal,
  shine,
  amber,
  bronze,
  CREAM,
  GOLD,
  W,
  face,
  candyJar,
  CAP,
  wings,
  turn,
  giftBox,
} from './star-post-shapes.mjs'
import {sundry} from './dispatch-clerk.mjs'
import {pack} from './postmaster.mjs'

export function lane(b, glass, prints, x0, i, addFascia, addLacquer) {
  const {box, put} = ctx,
    x = x0 + 0.35,
    px = x0 + 1.475,
    now = ctx.P.streets
  // Thin carrying handles need four sides, with the ends buried in the rim.
  const beam = (a, d, r, c) => {
    const v = new T.Vector3(...d).sub(new T.Vector3(...a)).normalize()
    const side = new T.Vector3(1, 0, 0).cross(v).normalize(),
      up = side.clone().cross(v)
    const p = (o, i) =>
      new T.Vector3(...o).addScaledVector(side, r * sin((i * PI) / 2)).addScaledVector(up, r * cos((i * PI) / 2)).toArray()
    for (let i = 0; i < 4; i++) b.quad(p(a, i), p(a, i + 1), p(d, i + 1), p(d, i), c, 0.8, 1, 1.31, 1)
  }
  // Painted floor contact shadow under each checkout counter pod (flat inlay, zero barrier).
  shadow(b, x, 4.5, 0.74, 3.04, 0.08)
  // Inset stripes end short of the existing JOIN arrows.
  for (const s of [-1, 1]) {
    for (const [off, w] of [[0.57, 0.023], [0.63, 0.04]])
      box(px + s * off, 0.117, 7.3, w, 0.003, 2.5, '#dd893a')
    for (const [z, d] of [[6.101, 0.025], [6.046, 0.047], [8.55, 0.024]])
      box(px + s * 0.283, 0.117, z, 0.567, 0.003, d, '#dd893a')
  }
  compass(b, (u, v, d) => [px + v, 0.119 + d, 7.3 - u], 0.259, 0.143, 0.003)
  // Clipped cornice, brass bump strip, dark toe kick and the lit shelf reveal.
  const body = (y, w, l, k = 0.064) =>
    [
      [-w, -l + k],
      [-w + k, -l],
      [w - k, -l],
      [w, -l + k],
      [w, l - k],
      [w - k, l],
      [-w + k, l],
      [-w, l - k],
    ].map(([a, c]) => [x + a, y, 4.5 + c])
  const edge = [
    [0.08, 0.36, 1.513],
    [0.126, 0.358, 1.515, deep],
    [0.297, 0.358, 1.515, teal],
    [0.317, 0.368, 1.519, shine],
    [0.358, 0.367, 1.518, amber],
    [0.371, 0.357, 1.509, bronze],
    [0.977, 0.357, 1.509, '#ed6848'],
    [1.054, 0.364, 1.517, '#fb784e'],
    [1.08, 0.371, 1.52, amber],
    [1.178, 0.367, 1.515, '#ffc482'],
    [1.198, 0.344, 1.488, CREAM],
  ]
  for (let j = 1; j < edge.length; j++) {
    const a = body(...edge[j - 1].slice(0, 3)),
      d = body(...edge[j].slice(0, 3))
    let perim = 0
    for (let k = 0; k < 8; k++) {
      const t = (k + 1) % 8
      const seg = Math.hypot(a[t][0] - a[k][0], a[t][2] - a[k][2])
      const u0 = perim / 0.6,
        u1 = (perim + seg) / 0.6
      perim += seg
      if (j === 6 && (k === 3 || k === 7)) continue
      // North (k=5, z=6.009) & South (k=1, z=2.991) till fascia bays (0.586 m x 0.606 m, 1x1 star repeat).
      if (j === 6 && (k === 1 || k === 5)) {
        addFascia(a[k], a[t], d[t], d[k], 0, 0, k === 1 ? 1 : -1)
        continue
      }
      // Quiet peacock lacquer cabinet surround — lower plinth skirt (j=2), 45° returns flanking M14 enamel (j=6 k=0,2,4,6), and upper rail (j=7).
      if (j === 2 || j === 7 || (j === 6 && k % 2 === 0)) {
        addLacquer(
          a[k],
          a[t],
          d[t],
          d[k],
          u0,
          u1,
          edge[j - 1][0] / 0.6,
          edge[j][0] / 0.6,
          k % 2 ? 0.86 : 0.94,
          0.9,
          k % 2 ? 1.02 : 1.08,
          1.04,
        )
        continue
      }
      b.quad(a[k], a[t], d[t], d[k], edge[j][3], k % 2 ? 0.56 : 0.84, 0.72, k % 2 ? 0.94 : 1.28, 1)
    }
  }
  // End-panel brass bump-guards & corner rivets on north and south faces of each counter pod.
  for (const t of [-1, 1]) {
    box(x, 0.208, 4.5 + t * 1.516, 0.48, 0.045, 0.018, bronze)
    for (const s of [-1, 1]) put('stone', x + s * 0.24, 0.208, 4.5 + t * 1.52, 0.02, 0.024, 0.018, GOLD, 0, 0, 0, true)
  }
  for (const s of [-1, 1]) {
    const fx = x + s * 0.333,
      dir = s < 0 ? W : PI / 2
    box(fx, 0.678, 4.5, 0.01, 0.596, 2.649, '#371932', 0, 0, 0, true)
    box(fx + s * 0.007, 0.434, 4.5, 0.024, 0.036, 2.637, '#ecac78')
    for (const t of [-1, 1]) {
      box(x + s * 0.351, 0.677, 4.5 + t * 1.362, 0.014, 0.604, 0.145, '#0b5261')
      put('stone', x + s * 0.362, 0.208, 4.5 + t * 1.303, 0.018, 0.027, 0.027, GOLD, 0, 0, 0, true)
      put('stone', x + s * 0.362, 0.208, 4.5 + t * 0.58, 0.015, 0.022, 0.022, GOLD, 0, 0, 0, true)
    }
    {
      for (let j = 0; j < 5; j++) {
        const z = 4.5 + (2 - j) * 0.509
        sundry(b, face(fx + s * 0.017, 0.453, z, dir), (j + i + (s > 0 ? 2 : 0)) % 5, i + j)
        box(fx + s * 0.01, 0.955, z, 0.022, 0.015, 0.149, '#fff7a0', 0, 0, 0, true)
      }
      continue
    }
    if (i === 7 && s < 0) continue // bespoke double-deck display in postmaster
    for (let j = 0; j < 5; j++) {
      const z = 4.5 + (2 - j) * 0.509,
        id = [3, 0, 1, 4, 5][(j + i + 4) % 5]
      // Alternate slots show a glass candy jar.
      if (s < 0 && j === 0 && i % 2 === 1) {
        candyJar(b, glass, fx - 0.01, 0.453, z, 0.128, 0.415, CAP[(i + j) % 6], i * 5 + j, 0.026)
      } else {
        pack(b, prints, face(fx + s * 0.017, 0.453, z, dir), id, 0.449, id === 4 ? 0.425 : 0.47, 0.012)
      }
      box(fx + s * 0.01, 0.955, z, 0.022, 0.015, 0.149, '#fff7a0', 0, 0, 0, true)
      // Crisp brass price-rail tick & tiny hanging blind-box charm accent on alternating slots.
      if (j < 4) box(fx + s * 0.02, 0.435, z - 0.255, 0.016, 0.042, 0.016, GOLD)
      if ((i + j) % 3 === 1) put('stone', fx + s * 0.026, 0.905, z + 0.17, 0.022, 0.028, 0.022, CAP[(i + j) % 6][j % 4], 0, 0, 0, true)
    }
  }
  // Tactile conveyor brass trim rails, glowing scanner pad bezel, crimson upright scanner, and POS visor hood.
  for (const s of [-1, 1]) {
    box(x + s * 0.282, 1.205, 4.5, 0.028, 0.031, 2.856, bronze)
    box(x + s * 0.282, 1.224, 4.5, 0.016, 0.009, 2.82, shine, 0, 0, 0, true)
    for (const tz of [3.12, 4.35, 5.15, 5.88]) put('stone', x + s * 0.282, 1.228, tz, 0.018, 0.014, 0.018, GOLD, 0, 0, 0, true)
    // Glowing scanner pad brass/navy collar & status corner LEDs around z 4.961.
    box(x + s * 0.198, 1.218, 4.961, 0.026, 0.024, 0.43, deep)
    box(x + s * 0.198, 1.232, 4.961, 0.014, 0.008, 0.41, amber)
    for (const tz of [4.76, 5.16]) put('stone', x + s * 0.198, 1.238, tz, 0.014, 0.01, 0.014, '#6ef8e2', 0, 0, 0, true)
  }
  // Crimson upright barcode scanner beside the receipt slot (matches lane 7 & 8 red scanner silhouette).
  box(x + 0.135, 1.275, 4.765, 0.115, 0.135, 0.095, '#b81e3b')
  box(x + 0.135, 1.345, 4.765, 0.122, 0.028, 0.102, '#e63452')
  box(x + 0.135, 1.305, 4.815, 0.085, 0.048, 0.012, '#ff829c', 0, 0, 0, true)
  // POS monitor beveled navy-and-brass visor hood (keeps both cyan screens 100% clear).
  box(x, 1.824, 4.5, 0.555, 0.046, 0.165, deep)
  box(x, 1.85, 4.5, 0.568, 0.018, 0.155, amber)
  put('stone', x - 0.22, 1.855, 4.5, 0.016, 0.016, 0.016, '#43e963', 0, 0, 0, true)

  // Celestial brass-and-navy lane header frame, fluted mast collars, and glowing star-orb finial.
  // Preserves BOTH original seven-segment faces (|dx|<=.29, |dy|<=.28, z=5.456±.077) completely clear.
  for (const s of [-1, 1]) {
    wings(b, face(x, 2.53, 5.456 + s * 0.072, s < 0 ? 0 : PI), 0.328, 0.257, 0.128)
    box(x + s * 0.318, 2.53, 5.456, 0.033, 0.557, 0.178, amber)
    box(x + s * 0.336, 2.53, 5.456, 0.016, 0.58, 0.15, shine, 0, 0, 0, true)
    box(x, 2.53 + s * 0.332, 5.456, 0.71, 0.048, 0.195, deep)
    box(x, 2.53 + s * 0.352, 5.456, 0.735, 0.022, 0.182, amber)
    for (const t of [-1, 1]) put('stone', x + t * 0.338, 2.53 + s * 0.325, 5.456, 0.024, 0.024, 0.095, shine, 0, 0, 0, true)
  }
  // Single lathed mast sleeve and cut emerald cabochon. The original
  // numeral faces, green lamp height and four retaining ribs stay in place.
  const stem = (t, u, v) => [x + u, t, 5.456 + v]
  turn(b, stem, [[1.207, 0.104], [1.286, 0.104, GOLD], [1.299, 0.087, shine], [1.38, 0.052, deep]], 8)
  turn(b, stem, [[1.757, 0.058], [1.795, 0.058, GOLD]], 8)
  turn(b, stem, [[2.116, 0.052], [2.194, 0.095, deep], [2.221, 0.105, GOLD]], 8)
  turn(b, stem, [[2.851, 0.116], [2.895, 0.116, bronze], [2.914, 0.104, shine], [2.914, 0.095, GOLD]], 8)
  for (let j = 0; j < 8; j++) {
    const p = (k, y, r) => stem(y, r * cos((k * PI) / 4), r * sin((k * PI) / 4))
    const a = p(j, 2.914, 0.094),
      d = p(j + 1, 2.914, 0.094),
      e = p(j + 0.5, 3.017, 0.108)
    b.tri(a, d, e, j % 2 ? '#2ee762' : '#aaff23', 0.52, 0.88, 1.72)
    b.tri(a, e, p(j - 0.5, 3.017, 0.108), j % 2 ? '#77ff68' : '#22d865')
    b.tri(e, p(j - 0.5, 3.017, 0.108), stem(3.127, 0, 0), j % 2 ? '#cbff47' : CREAM, 0.75, 1, 1.5)
    if (j % 2) beam(a, p(j, 3.016, 0.105), 0.009, amber)
  }
  // A curled ticket with separate printed fines, feeding out beside the screen.
  if (i % 3 === 0) {
    const paper = [[4.53, 1.369], [4.632, 1.451], [4.694, 1.443], [4.731, 1.399], [4.783, 1.259], [4.848, 1.232], [4.912, 1.244]]
    const p = (j, s) => [x - 0.15 + s * 0.066, paper[j][1], paper[j][0]]
    for (let j = 1; j < paper.length; j++) b.quad(p(j - 1, -1), p(j - 1, 1), p(j, 1), p(j, -1), CREAM, 0.83, 0.91, 1, 1)
    for (let j = 0; j < 4; j++) box(x - 0.15, 1.384 - j * 0.023, 4.742 + j * 0.009, 0.093, 0.009, 0.004, '#a1604c')
  }
  // Bag-well props (strictly inside counter footprint x±.26, z=3.15..4.10, zero aisle overhang).
  if (i === 6) {
    box(x, 1.414, 3.34, 0.409, 0.389, 0.441, deep)
    box(x, 1.414, 3.34, 0.416, 0.045, 0.448, amber)
    put('post', x, 1.635, 3.34, 0.207, 0.063, 0.207, GOLD)
    compass(b, face(x - 0.206, 1.434, 3.34, W), 0.12, 0.126, 0.018)
  }
  if (i % 3 === 0 || i === 8) {
    const F = face(x, 1.228, 3.889, W)
    const p = (s, t, y) => F(s * (0.221 - y * 0.038), y * 0.419, t * (0.155 - y * 0.04))
    for (const s of [-1, 1]) {
      b.quad(p(-1, s, 0), p(1, s, 0), p(1, s, 1), p(-1, s, 1), '#ffbc70', 0.73, 0.87, 1.2, 1)
      for (const t of [-1, 1]) b.tri(p(s, t, 0), p(s, t, 1), F(s * 0.161, 0.37, 0), '#d3814d', 0.62, 1, 0.67)
      b.tri(p(s, -1, 0), p(s, 1, 0), F(s * 0.161, 0.37, 0), '#eb985e')
      let prev
      for (let j = 0; j < 7; j++) {
        const q = F(0.105 * cos((j * PI) / 6), 0.41 + 0.162 * sin((j * PI) / 6), s * 0.079)
        if (prev) beam(prev, q, 0.009, amber)
        prev = q
      }
    }
    // Pastel tissue paper peek tucked inside the shopping bag.
    b.tri(F(-0.12, 0.41, 0), F(0.04, 0.52, 0.03), F(0.11, 0.41, -0.02), CAP[i % 6][0], 1.1, 1.2, 1)
    b.tri(F(-0.08, 0.41, -0.02), F(-0.04, 0.5, 0.04), F(0.13, 0.41, 0.02), CAP[i % 6][2], 1, 1.15, 1.05)
    compass(b, (u, v, d) => F(u, 0.192 + v, 0.14 - v * 0.096 + d), 0.107, 0.134, 0.018)
  } else if (i % 3 === 1) {
    // Colorful reusable Esper Elfy shopping tote + compact woven basket at the bag well.
    const tc = ['#16b5a8', '#ff627e', '#7b4ae2', '#f7a828'][i % 4]
    const F = face(x, 1.228, 3.66, W)
    const p = (s, t, y) => F(s * (0.195 - y * 0.02), y * 0.34, t * (0.145 - y * 0.02))
    for (const s of [-1, 1]) {
      b.quad(p(-1, s, 0), p(1, s, 0), p(1, s, 1), p(-1, s, 1), tc, 0.76, 0.9, 1.18, 1.04)
      b.quad(p(s, -1, 0), p(s, 1, 0), p(s, 1, 1), p(s, -1, 1), tc, 0.64, 0.78, 0.98, 0.85)
      let prev
      for (let j = 0; j < 6; j++) {
        const q = F(0.085 * cos((j * PI) / 5), 0.335 + 0.12 * sin((j * PI) / 5), s * 0.075)
        if (prev) beam(prev, q, 0.011, CREAM)
        prev = q
      }
    }
    compass(b, (u, v, d) => F(u, 0.165 + v, 0.138 - v * 0.05 + d), 0.085, 0.095, 0.014)
    // Compact stacked woven basket on the south end of the bag well (including Lane 8!).
    const bx = x,
      bz = 3.26,
      by = 1.228
    box(bx, by + 0.09, bz, 0.34, 0.18, 0.26, i === 7 ? '#ff6b7c' : '#1a9c9a')
    box(bx, by + 0.185, bz, 0.36, 0.024, 0.28, CREAM)
    box(bx, by + 0.09, bz, 0.35, 0.03, 0.27, GOLD)
    for (const s of [-1, 1]) beam([bx + s * 0.13, by + 0.195, bz - 0.11], [bx + s * 0.13, by + 0.195, bz + 0.11], 0.012, amber)
  } else {
    // Pair of colorful reusable baskets holding a tiny wrapped blind-box purchase.
    const bc = ['#8e4ce8', '#1db8a6', '#ff6482', '#ff9e36'][i % 4]
    const bx = x,
      bz = 3.52,
      by = 1.228
    box(bx, by + 0.095, bz, 0.36, 0.19, 0.32, bc)
    box(bx, by + 0.195, bz, 0.385, 0.026, 0.345, shine)
    box(bx, by + 0.095, bz, 0.37, 0.035, 0.33, deep)
    for (const s of [-1, 1]) beam([bx + s * 0.14, by + 0.21, bz - 0.13], [bx + s * 0.14, by + 0.21, bz + 0.13], 0.012, GOLD)
    giftBox(b, face(bx, by + 0.22, bz, W), 0.18, 0.15, 0.18, CAP[i % 6][0], GOLD)
  }
}
