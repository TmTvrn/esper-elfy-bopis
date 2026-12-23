// The big SV-42 rotary floor scrubber in the dock floor-care bay.
import {cos, sin} from '../../../core/scene-context.mjs'
import * as T from 'three'

export function buildFloorScrubber({
  block,
  ink,
  navy,
  gold,
  lemon,
  teal,
  aqua,
  obsidian,
  floorPlane,
  svFloorPlate,
  top,
  pool,
  violet,
  bridge,
  steel,
  graph,
  S,
  face,
  badge,
  marigold,
  mint,
  unit,
  svPlate,
  line,
  bar,
  disk,
  rubber,
  tau,
  quad,
  silver,
  brass,
  orb,
  crimson,
  coral,
  ice,
  plum,
  lilac,
  glint,
  spin,
  crimsonL,
  tint,
  copper,
  milk,
  pink,
}) {
  // Indigo bay pad, crisp marigold boundary strips, aqua floor accent & yellow/black corner safety hatching.
  block(0.75, -0.022, 0.025, 3.096, 0.04, 0.946, ink, navy)
  block(0.75, -0.018, -0.48, 3.18, 0.012, 0.045, gold, lemon)
  block(0.75, -0.022, -0.56, 3.26, 0.008, 0.055, teal, aqua)
  for (let i = 0; i < 11; i++) block(-0.76 + i * 0.19, -0.017, -0.51, 0.1, 0.01, 0.055, i % 2 ? obsidian : gold, i % 2 ? ink : lemon)
  floorPlane(svFloorPlate(), -58.4 + 0.56, top - 0.022, 83.4 - 0.72, 0.62, 0.23, 0)
  pool(0.05, 0.003, 0, 1.08, 0.58, ink, 0.86)
  block(0.005, 0.294, 0, 1.06, 0.16, 0.48, obsidian, violet, 0.055)
  const hull = [
    [-0.435, 0.36],
    [-0.34, 0.302],
    [0.29, 0.304],
    [0.525, 0.358],
    [0.602, 0.478],
    [0.548, 0.716],
    [0.432, 0.868],
    [0.21, 0.988],
    [-0.195, 1.028],
    [-0.385, 0.988],
    [-0.455, 0.86],
  ]
  const flank = (s, k, d) => hull.map(([x, y]) => [x * k, 0.655 + (y - 0.655) * k, s * d])
  bridge(flank(-1, 1, 0.242), flank(1, 1, 0.242), violet, steel)
  // Faceted upper obsidian spine ridge + metallic deck collar
  block(-0.04, 1.015, 0, 0.52, 0.042, 0.36, obsidian, violet, 0.022)
  block(-0.22, 0.995, 0, 0.22, 0.045, 0.42, graph, steel, 0.02)
  for (const s of S) {
    const a = flank(s, 0.934, 0.306)
    bridge(flank(s, 1, 0.242), a, steel, violet)
    face(
      a,
      hull.map(([, h]) => (h > 0.88 ? '#6d628c' : h > 0.5 ? graph : obsidian)),
    )
    // Chamfered obsidian/violet recessed flank panel & beveled marigold cradle rail
    block(0.02, 0.52, 0.307 * s, 0.62, 0.28, 0.012, obsidian, navy, 0.038)
    badge(-0.018, 0.395, 0.321 * s, s, 0.861)
    block(-0.106, 0.799, 0.312 * s, 0.594, 0.205, 0.028, obsidian, steel, 0.028)
    // Three recessed charge windows follow the sloping nose.
    for (let i = 0; i < 3; i++) {
      const x = 0.24 + i * 0.062,
        y = 0.773 - i * 0.019
      block(x, y, 0.314 * s, 0.052, 0.082, 0.018, obsidian, graph, 0.008)
      block(x, y, 0.325 * s, 0.033, 0.061, 0.009, i < 2 ? teal : marigold, i < 2 ? mint : lemon, 0.005)
    }
    unit.plane(svPlate(), -0.106, 0.799, 0.328 * s, 0.573, 0.178, s)
    // Bold marigold lower cradle & swoosh trim rails framing the flank
    line(
      [[-0.42, 0.645, s * 0.316], [-0.4, 0.43, s * 0.316], [-0.325, 0.358, s * 0.316], [0.26, 0.338, s * 0.316], [0.48, 0.375, s * 0.316]],
      0.018,
      marigold,
      lemon,
    )
    // Flared obsidian wheel well / fender arch above each chunky drive wheel
    const x = -0.345,
      y = 0.182,
      z = s * 0.302
    for (let i = 0; i < 7; i++) {
      const t0 = -0.15 + i * 0.54,
        t1 = t0 + 0.54
      bar([x + 0.228 * cos(t0), y + 0.228 * sin(t0), z], [x + 0.228 * cos(t1), y + 0.228 * sin(t1), z], 0.028, obsidian, violet, 0.028, 6)
    }
    // Chunky 12-sided treaded drive wheel with deep lugs, beveled obsidian dish & 6-point golden sunburst hubcap
    disk(x, y, z, 0.182, 0.132, rubber, graph, 2, 12)
    for (let i = 0; i < 12; i++) {
      const t = (i * tau) / 12,
        p = (u, d, r) => [x + r * cos(t + u), y + r * sin(t + u), z + s * d]
      quad(p(-0.18, -0.062, 0.189), p(0.18, -0.062, 0.189), p(0.13, 0.06, 0.189), p(-0.23, 0.06, 0.189), obsidian, steel)
      if (i % 2 === 0) {
        face([p(0, 0.076, 0.122), p(-0.72, 0.076, 0.038), p(0.72, 0.076, 0.038)], [lemon, gold, marigold])
        bar(
          [x + 0.035 * cos(t), y + 0.035 * sin(t), z + s * 0.078],
          [x + 0.118 * cos(t), y + 0.118 * sin(t), z + s * 0.078],
          0.014,
          gold,
          lemon,
          0.007,
          5,
        )
      }
    }
    disk(x, y, z + s * 0.067, 0.134, 0.014, obsidian, rubber, 2, 12)
    disk(x, y, z + s * 0.082, 0.048, 0.026, marigold, lemon, 2, 8)
    disk(x, y, z + s * 0.098, 0.024, 0.014, steel, silver, 2, 6)
    // Folding operator yoke with brass slotted pivot bosses
    line([[-0.34, 0.82, s * 0.228], [-0.555, 1.015, s * 0.242], [-0.71, 1.072, s * 0.252]], 0.048, obsidian, steel)
    disk(-0.433, 0.902, s * 0.274, 0.056, 0.048, brass, gold, 2, 8)
    disk(-0.433, 0.902, s * 0.302, 0.025, 0.014, obsidian, navy, 2, 6)
  }
  // Thick marigold bumper swoosh wrapping cleanly around the prow
  line(
    [
      [0.352, 0.608, -0.318],
      [0.502, 0.608, -0.318],
      [0.582, 0.608, -0.245],
      [0.582, 0.608, 0.245],
      [0.502, 0.608, 0.318],
      [0.352, 0.608, 0.318],
    ],
    0.021,
    marigold,
    lemon,
  )
  // Three chunky sculpted yellow-and-obsidian control loop grips on the rear yoke
  for (const z of [-0.2, 0, 0.2]) {
    line(
      [
        [-0.54, 1.005, z - 0.066],
        [-0.65, 1.076, z - 0.07],
        [-0.748, 1.075, z - 0.07],
        [-0.762, 1.075, z + 0.07],
        [-0.62, 1.072, z + 0.07],
        [-0.54, 1.005, z + 0.066],
      ],
      0.034,
      obsidian,
      graph,
    )
    bar([-0.755, 1.084, z - 0.068], [-0.755, 1.084, z + 0.068], 0.028, gold, lemon)
  }
  // Angled operator dash console: glowing 4-bar battery charge meter, lime thumb throttle & red e-stop
  block(-0.548, 1.018, 0, 0.18, 0.078, 0.45, obsidian, violet, 0.026)
  orb(-0.53, 1.064, -0.04, 0.076, 0.028, 0.062, '#17be4a', mint, 8)
  for (let i = 0; i < 4; i++) block(-0.552, 1.061, 0.055 + i * 0.036, 0.065, 0.012, 0.022, i < 3 ? '#39f59d' : gold, i < 3 ? mint : lemon)
  disk(-0.555, 1.063, -0.15, 0.026, 0.024, crimson, coral, 1, 8)
  // Sleek glowing aqua translucent clean-water canopy/sight-dome set into the upper sloped nose cowl!
  {
    const domeX = 0.365,
      domeY = 0.855
    block(domeX, domeY - 0.015, 0, 0.28, 0.13, 0.38, obsidian, steel, 0.045)
    block(domeX + 0.022, domeY + 0.01, 0, 0.24, 0.105, 0.32, teal, aqua, 0.042)
    block(domeX + 0.048, domeY + 0.032, 0, 0.18, 0.055, 0.28, aqua, mint, 0.028)
    block(domeX + 0.07, domeY + 0.042, 0, 0.12, 0.018, 0.24, mint, ice, 0.01)
    disk(0.235, 0.995, 0, 0.048, 0.038, plum, lilac, 1, 8)
    glint(domeX + 0.105, domeY + 0.055, -0.13, 0.038)
  }
  // Glowing translucent amethyst/plum recovery sight tank on the rear flank with visible meniscus & tick marks
  {
    const rx = -0.485,
      ry = 0.575,
      rz = -0.185,
      H = 0.178,
      w = 0.112
    spin(
      rx,
      ry,
      rz,
      [
        [-H, w, obsidian],
        [-H + 0.026, w, steel],
        [-H + 0.034, w * 0.92, plum],
        [H * 0.34, w * 0.92, '#d946ef'],
        [H * 0.44, w * 0.92, ice],
        [H, w * 0.76, plum],
        [H + 0.02, w * 0.66, silver],
      ],
      10,
    )
    disk(rx, ry + H + 0.042, rz, w * 0.46, 0.048, obsidian, lilac)
    for (let i = 0; i < 4; i++) block(rx, ry + i * 0.034 - 0.068, rz - w * 0.94, 0.052 - i * 0.007, 0.007, 0.005, ice)
    glint(rx - 0.038, ry + H * 0.46, rz - w - 0.008, 0.034)
  }
  // Corrugated pleated return suction hose from rear tank to curved red-rubber vacuum squeegee
  const hose = new T.CatmullRomCurve3(
    [
      [-0.43, 0.86, -0.18],
      [-0.6, 0.79, -0.255],
      [-0.72, 0.52, -0.272],
      [-0.748, 0.26, -0.218],
      [-0.645, 0.13, -0.095],
    ].map(p => new T.Vector3(...p)),
  )
  for (let i = 0; i < 26; i++) {
    const p0 = hose.getPoint(i / 26).toArray(),
      p1 = hose.getPoint((i + 1) / 26).toArray()
    bar(p0, p1, i % 2 ? 0.066 : 0.052, obsidian, i % 2 ? steel : rubber, i % 2 ? 0.052 : 0.066, 8)
  }
  for (const s of S) {
    for (const [h, c] of [[0.036, coral], [0.088, steel]])
      line([[-0.635, h, 0], [-0.695, h, s * 0.27], [-0.755, h, s * 0.355]], 0.034, c, h < 0.05 ? crimsonL : silver)
    bar([-0.675, 0.096, s * 0.222], [-0.43, 0.27, s * 0.2], 0.034, steel, violet)
    disk(-0.735, 0.046, s * 0.29, 0.044, 0.032, obsidian, brass, 2, 8)
  }
  // Chunky multi-tuft 3D wedged spinning rotary brush decks (solid wedged tufts with radial depth!)
  function brushDeck(x, z, r, h, c1, c2, c3, n) {
    pool(x, 0.005, z, r * 1.2, r * 1.2, ink, 0.82)
    for (let i = 0; i < n; i++) {
      const a0 = ((i + 0.06) * tau) / n,
        a1 = ((i + 0.94) * tau) / n,
        am = ((i + 0.5) * tau) / n
      const ro = r,
        ri = r * 0.68,
        rt = r * 0.86
      const b0 = [x + ro * cos(a0), 0, z + ro * sin(a0)],
        b1 = [x + ro * cos(a1), 0, z + ro * sin(a1)]
      const t0 = [x + rt * cos(a0), h, z + rt * sin(a0)],
        t1 = [x + rt * cos(a1), h, z + rt * sin(a1)]
      const bi = [x + ri * cos(am), 0, z + ri * sin(am)],
        ti = [x + ri * cos(am), h, z + ri * sin(am)]
      const colA = i % 3 === 0 ? c2 : i % 3 === 1 ? c1 : c3,
        colTop = i % 2 ? c1 : ink
      quad(b0, b1, t1, t0, colA, colTop)
      quad(b1, bi, ti, t1, tint(colA, 0.78), colTop)
      quad(bi, b0, t0, ti, tint(colA, 0.86), colTop)
    }
    spin(
      x,
      h,
      z,
      [
        [0, r * 0.92, obsidian],
        [0.044, r * 0.92, violet],
        [0.054, r * 0.84, marigold],
        [0.072, r * 0.81, rubber],
        [0.102, r * 0.74, graph],
        [0.124, r * 0.58, steel],
      ],
      Math.max(10, Math.round(n / 2)),
    )
    disk(x, h + 0.132, z, r * 0.38, 0.05, obsidian, brass, 1, 10)
  }
  brushDeck(0.32, 0, 0.365, 0.114, gold, lemon, marigold, 28)
  brushDeck(0.62, -0.31, 0.135, 0.068, coral, '#ff9eb8', crimson, 16)
  // Articulated yellow/gold twin-link wishbone arm with brass pivot clevises
  for (const s of S) {
    const arm = [[0.313, 0.332, s * 0.222], [0.562, 0.258, s * 0.296], [0.62, 0.185, s * 0.31]]
    line(arm, 0.038, marigold, lemon)
    for (const [ax, ay, az] of arm) {
      disk(ax, ay, az, 0.048, 0.088, obsidian, silver, 2, 8)
      disk(ax, ay, az + s * 0.048, 0.025, 0.02, brass, lemon, 2, 6)
    }
  }
  // Ribbed mint polishing roller on a sprung steel fork
  for (let i = 0; i < 10; i++) disk(0.74, 0.095, 0.008 + i * 0.03, 0.098, 0.032, i % 2 ? teal : mint, mint, 2, 10)
  bar([0.62, 0.188, 0.31], [0.74, 0.095, 0.315], 0.034, steel, silver)
  disk(0.74, 0.095, -0.006, 0.054, 0.032, obsidian, brass, 2, 8)
  // Flared prow with glowing faceted amber headlamps & warm floor spill pools
  for (const [z, r] of [[-0.16, 0.068], [0.003, 0.054], [0.15, 0.042]]) {
    disk(0.584, 0.458, z, r * 1.2, 0.058, obsidian, copper, 0, 6)
    disk(0.618, 0.458, z, r * 0.84, 0.024, gold, milk, 0, 6)
    pool(0.72, 0.008, z, 0.24, 0.13, lemon, 0.48)
  }
  block(0.592, 0.572, 0, 0.034, 0.036, 0.31, obsidian, navy)
  // Fluffy faceted pearlescent-pink/ivory soap suds swirling off the edge brush
  for (let i = 0; i < 11; i++)
    orb(0.56 - i * 0.036, 0.018 + (i % 3) * 0.019, -0.42 + 0.024 * sin(i * 1.7), 0.04, 0.024, 0.028, i % 2 ? pink : lilac, ice, 6)
  glint(0.5, 0.085, -0.43, 0.048)
}
