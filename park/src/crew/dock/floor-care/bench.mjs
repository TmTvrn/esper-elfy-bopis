// Wet-floor sign, workbench on the cart and the aisle light and markings of the floor-care bay.
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle} from '../../../core/lists.mjs'

export function buildFloorCareBench({
  S,
  face,
  marigold,
  gold,
  lemon,
  navy,
  teal,
  ink,
  orb,
  ice,
  milk,
  bar,
  block,
  violet,
  aqua,
  lilac,
  pink,
  mint,
  brass,
  paintOn,
  people,
  copper,
  spin,
  silver,
  royal,
  tau,
  obsidian,
  glint,
  sky,
  hard,
  pool,
  disk,
  graph,
  steel,
  quad,
}) {
  // ---- PROTECTED FREESTANDING FOLDED WET-FLOOR SIGN (-3.00, -1.15) --------------------------------------
  for (const s of S) {
    const p = (u, h, d = 0.148) => [-3 + u * cos(0.5) + s * d * sin(0.5), h - 0.035, -1.15 + u * sin(0.5) - s * d * cos(0.5)]
    face([p(-0.162, 0.048), p(0.162, 0.048), p(0.058, 0.585), p(-0.058, 0.585)], [marigold, gold, lemon, lemon])
    const f = (u, y) => p(u, y, 0.153)
    face([f(-0.092, 0.242), f(0.005, 0.398), f(0.058, 0.235), f(-0.018, 0.192)], [navy, teal, ink, navy])
    for (const u of [-0.04, 0.016]) orb(...p(u, 0.258, 0.161), 0.016, 0.025, 0.014, ice, milk, 5)
    for (const u of [-0.062, 0.036]) bar(f(u, 0.186), f(u + 0.042, 0.162), 0.013, ink)
    bar(f(-0.108, 0.122), f(0.114, 0.122), 0.01, ink)
  }

  // ---- FOREGROUND WORKBENCH / CART VIGNETTE (grounded cleanly on Cart 2 lid at ly=0.725 = world y=0.865!) -
  // Chamfered lavender/indigo workbench tray rim + warm honey-ochre top surface flush on Cart 2.
  const ty = 0.742
  block(0.1, 0.733, -3.1, 0.74, 0.024, 1.14, navy, '#6b5f9e', 0.018)
  block(0.1, 0.741, -3.1, 0.65, 0.012, 1.05, '#d9a252', '#ffd884', 0.012)
  for (const sx of [-0.25, 0.45]) block(sx, 0.746, -3.1, 0.035, 0.026, 1.14, violet, '#8a7cc4', 0.008)
  for (const sz of [-3.65, -2.55]) block(0.1, 0.746, sz, 0.74, 0.026, 0.035, violet, '#8a7cc4', 0.008)
  // Iridescent soap-bubble helper for Lather & loose tabletop bubble
  function bubble(x, y, z, r, n = 8) {
    const p = (u, v, d) => [x + r * u, y + r * v, z + r * d]
    const a = aroundCircle(n, t => p(0.76 * cos(t), -0.65, 0.76 * sin(t))),
      b = aroundCircle(n, t => p(cos(t), 0.05, sin(t))),
      c = aroundCircle(n, t => p(0.71 * cos(t), 0.71, 0.71 * sin(t)))
    const sheen = [aqua, lilac, pink, lemon, '#8dadff', pink, mint, lilac, brass, ice]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      face([p(0, -1, 0), a[i], a[j]], [pink, sheen[i], lemon])
      face([a[i], a[j], b[j], b[i]], [sheen[i], sheen[j], lilac, aqua])
      face([b[i], b[j], c[j], c[i]], [lilac, '#8492ed', sheen[j], ice])
      face([c[i], c[j], p(0, 1, 0)], [mint, sheen[j], ice])
    }
    face([p(0.66, 0.54, -0.5), p(0.89, 0.45, -0.17), p(0.87, 0.58, -0.1), p(0.625, 0.66, -0.431)], [ice])
  }
  // Adorable fluffy pearlescent-white/lilac alien service mascot Lather (inside peopleSweep0!)
  const bx = 0.02,
    bz = -3.26
  paintOn(people)
  face(
    aroundCircle(10, t => [bx + 0.088 * cos(t), ty + 0.004, bz + 0.08 * sin(t)]),
    [copper],
  )
  for (const s of S) {
    bubble(bx + s * 0.054, ty + 0.026, bz + s * 0.038, 0.024, 6)
    bar([bx + s * 0.054, ty + 0.032, bz + s * 0.038], [bx, ty + 0.096, bz], 0.013, pink, ice)
  }
  bubble(bx, ty + 0.142, bz, 0.072, 9)
  // Crossed aqua utility belt & pleated pearlescent-cream/gold scalloped skirt
  spin(bx, ty + 0.062, bz, [[0, 0.088, milk], [0.052, 0.065, silver], [0.064, 0.072, royal], [0.075, 0.07, aqua]], 10)
  for (let i = 0; i < 8; i++)
    bar(
      [bx + 0.064 * cos((i * tau) / 8), ty + 0.122, bz + 0.064 * sin((i * tau) / 8)],
      [bx + 0.092 * cos((i * tau) / 8), ty + 0.056, bz + 0.092 * sin((i * tau) / 8)],
      0.012,
      gold,
      milk,
      0.02,
    )
  bubble(bx + 0.018, ty + 0.268, bz + 0.008, 0.1, 10)
  for (const s of S) {
    const f = (u, v, d) => [bx + 0.018 + u * 0.425 + d * 0.906, ty + 0.268 + v, bz + 0.008 + u * 0.906 - d * 0.425]
    orb(...f(s * 0.038, 0.008, 0.092), 0.018, 0.023, 0.019, obsidian, royal, 7)
    orb(...f(s * 0.038, 0.017, 0.108), 0.007, 0.007, 0.007, ice, milk, 5)
    orb(...f(s * 0.062, -0.018, 0.082), 0.013, 0.01, 0.008, pink, '#ffa6c9', 5) // rosy bubble blush
    bar(f(s * 0.01, -0.15, 0.07), f(s * 0.04, -0.086, 0.042), 0.007, royal, aqua)
    for (let j = 0; j < 4; j++) bubble(...f(s * (0.066 + 0.022 * j), -0.128 + 0.014 * j, 0.014 * j), 0.016 + j * 0.002, 6)
    glint(bx + 0.055, ty + 0.318, bz + s * 0.064, 0.014)
  }
  for (let j = -2; j <= 2; j++) orb(bx + 0.108, ty + 0.242 + 0.0035 * j * j, bz - 0.032 + 0.015 * j, 0.0055, 0.0055, 0.0055, pink, ice, 4)
  // Extra-fluffy sculpted pearlescent-white & blush-lilac foam hair crown + rising bubbles
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39,
      r = 0.088 * Math.sqrt(i / 18)
    orb(
      bx + 0.01 + r * cos(a),
      ty + 0.362 - (0.034 * i) / 18 + 0.028 * sin(a),
      bz + r * sin(a),
      0.036,
      0.035,
      0.035,
      i % 3 === 0 ? '#e6d4ff' : i % 2 ? milk : '#ffd4e8',
      ice,
      6,
    )
  }
  for (let i = 0; i < 5; i++) bubble(bx + 0.006 + i * 0.018, ty + 0.39 + 0.045 * sin(i * 1.3), bz + 0.085 + i * 0.022, 0.021 - 0.003 * i, 6)
  // Royal-blue & gold polishing cloth held right in Lather's raised right hand against the spare brush disc!
  block(0.105, ty + 0.112, -3.12, 0.064, 0.118, 0.076, royal, sky, 0.022)
  block(0.105, ty + 0.086, -3.12, 0.067, 0.022, 0.079, gold, lemon, 0.006)
  paintOn(hard)
  // Workbench props (remain neatly on cart when people toggle is OFF):
  // (a) Spare yellow-and-navy rotary brush disc / keyed wheel hub
  pool(0.14, ty + 0.003, -3.0, 0.13, 0.16, ink, 0.75)
  disk(0.14, ty + 0.118, -3.0, 0.122, 0.078, obsidian, violet, 0, 10)
  disk(0.184, ty + 0.118, -3.0, 0.098, 0.016, ink, graph, 0, 10)
  for (let i = 0; i < 7; i++)
    bar(
      [0.196, ty + 0.118, -3.0],
      [0.196, ty + 0.118 + 0.098 * cos((i * tau) / 7), -3.0 + 0.098 * sin((i * tau) / 7)],
      0.013,
      marigold,
      lemon,
      0.013,
      5,
    )
  disk(0.208, ty + 0.118, -3.0, 0.034, 0.046, steel, silver, 0, 8)
  disk(0.234, ty + 0.118, -3.0, 0.017, 0.008, obsidian, brass, 0, 6)
  // (b) Neat stack of two folded royal-blue & marigold-striped cleaning cloths
  for (let i = 0; i < 2; i++) {
    block(-0.02, ty + 0.021 + i * 0.041, -3.5, 0.218, 0.038, 0.12, royal, sky, 0.014)
    block(-0.02, ty + 0.021 + i * 0.041, -3.5, 0.038, 0.042, 0.122, marigold, lemon)
  }
  // (c) Keyed spline coupling, brass open-end wrench & faceted socket organizer tray!
  disk(0.28, ty + 0.027, -2.9, 0.072, 0.052, navy, silver, 1, 8)
  disk(0.28, ty + 0.056, -2.9, 0.042, 0.009, obsidian, navy, 1, 8)
  for (const s of S) block(0.28 + 0.056 * s, ty + 0.038, -2.9, 0.022, 0.066, 0.042, brass, gold)
  // Brass mechanic wrench lying beside the hub
  bar([0.19, ty + 0.014, -3.24], [0.34, ty + 0.014, -3.12], 0.014, brass, lemon, 0.014, 6)
  disk(0.18, ty + 0.015, -3.25, 0.032, 0.014, gold, lemon, 1, 6)
  disk(0.35, ty + 0.015, -3.11, 0.028, 0.014, gold, lemon, 1, 6)
  // Compact dark-navy socket tray with 4 graduated gleaming brass/silver sockets
  block(0.34, ty + 0.015, -3.34, 0.09, 0.022, 0.22, obsidian, navy, 0.01)
  for (let i = 0; i < 4; i++)
    disk(0.34, ty + 0.036, -3.41 + i * 0.046, 0.019 - 0.002 * i, 0.034, i % 2 ? steel : brass, i % 2 ? silver : lemon, 1, 6)
  bubble(0.28, ty + 0.035, -3.16, 0.034, 7)

  // ---- DAYLIGHT SHAFTS, OPEN STOCK AISLE CHEVRONS & POLISHED TEAL WATER-GLINT REFLECTIONS ---------------
  // Keep complete cart-width stock route (-6.6..-4.0) 100% flat & unobstructed!
  for (let i = 0; i < 6; i++) {
    const a = -5.055 + i * 0.65,
      b = a + (i % 3 === 1 ? 0.17 : 0.534),
      c = i % 3 === 1 ? navy : '#ffb860'
    const ray = (x, v, h) => [x, h, v + 0.237 * (x + 6.3)]
    for (const [x, X, h, l, r] of [[-5.78, -4.4, -0.007, 0.48, 0.49], [-4.4, -1.008, -0.031, 0.49, 0]]) {
      face([ray(x, a, h), ray(x, b, h), ray(X, b, h), ray(X, a, h)], [c], [l, l, r, r])
    }
  }
  for (const x of [-4.115, -3.887])
    for (const s of S)
      quad(
        [x, -0.026, -2.384],
        [x + 0.126, -0.026, -2.384],
        [x + 0.382, -0.026, -2.384 + s * 0.336],
        [x + 0.256, -0.026, -2.384 + s * 0.336],
        lemon,
        brass,
      )
  for (const [x, z, w, d] of [
    [-2.61, 0.1, 0.944, 0.46],
    [-3, -1.154, 0.313, 0.221],
    [-1.35, -0.55, 0.42, 0.36],
    [-4.819, -0.026, 0.827, 0.417],
  ])
    pool(x, x < -4 ? -0.007 : -0.029, z, w, d)
  // Polished teal bay specular reflections (aqua, warm amber & lilac bounce pools + crisp wet-scrubbed swath)
  for (const [x, z, c] of [
    [-3.554, -0.603, mint],
    [-2.413, -0.69, lemon],
    [-1.622, -0.536, pink],
    [-0.18, -0.58, aqua],
    [0.48, -0.48, lemon],
  ]) {
    pool(x, -0.026, z, 0.3, 1.15, c, 0.3)
    for (let i = 0; i < 9; i++) {
      const u = x + 0.065 * sin(i * 11),
        v = z - i * 0.068
      face([[u, -0.023, v], [u + 0.15, -0.023, v + 0.019], [u + 0.068, -0.023, v + 0.028]], [c], [0.16, 0.18, 0.62])
    }
  }
  // Curving freshly-scrubbed wet specular ribbon sweeping from the rotary brush deck cleanly to the rear squeegee
  for (let i = 0; i < 20; i++) {
    const p = (j, w) => [0.48 - j * 0.068, 0.007, -0.36 - 0.055 * sin(j * 0.26) + w]
    face([p(i, 0), p(i + 1, 0), p(i + 1, 0.11), p(i, 0.11)], [ice, mint, aqua, lemon], [0.72, 0.34, 0, 0])
  }
  // Broken specular streaks below the task lamps. Stay inside the wet bay
  // and leave the floor stencil and the threshold markings untouched.
  for (const [x, c] of [[-3.62, aqua], [-2.51, lemon], [-1.69, lilac], [-0.24, gold]]) {
    for (let i = 0; i < 17; i++) {
      const z = -0.74 - i * 0.077,
        u = x + 0.15 * sin(i * 3.12 + x) + i * 0.017,
        w = 0.052 + 0.21 * cos(i * 7.1) ** 2
      face(
        [[u - w, -0.021, z], [u, -0.021, z + 0.023], [u + w, -0.021, z + 0.006], [u, -0.021, z - 0.027]],
        [c],
        [0, 0.39 - i * 0.019, 0, 0.13],
      )
    }
  }
}
