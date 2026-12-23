// Rear wall of the floor-care bay: scrubber wall, utility sink, pegboard and detergent shelf.
import {sin, cos} from '../../../core/scene-context.mjs'

export function buildFloorCareWall({
  block,
  navy,
  violet,
  obsidian,
  copper,
  S,
  disk,
  brass,
  face,
  lemon,
  bar,
  steel,
  spin,
  orb,
  gold,
  milk,
  line,
  teal,
  mint,
  plum,
  lilac,
  ice,
  glint,
  tau,
  silver,
  coral,
  graph,
  royal,
  sky,
  aqua,
  crimson,
  pink,
}) {
  // ---- REAR FLOOR CARE • SV-42 WALL, UTILITY SINK, PEGBOARD & DETERGENT SHELF ---------------------------
  // Keep the RH access panel (lx=+0.15..+1.25, ly=2.11..2.69), FLOOR CARE sign, tube lights, hanging tools
  // and stainless utility sink in art-crew.mjs 100% protected and unobstructed.
  block(-2.59, 2.52, 0.583, 7.66, 5.12, 0.026, navy, '#1d4f68')
  for (let i = 0; i < 8; i++) block(-6.32 + i * 1.033, 2.483, 0.553, 0.044, 4.974, 0.042, navy, violet)
  // Sign surround bezel & warm under-sign light fixtures
  block(-3.6, 3.16, 0.529, 2.78, 0.56, 0.042, obsidian, violet, 0.07)
  for (const x of [-4.6, -2.2]) {
    block(x, 2.81, 0.523, 1.62, 0.14, 0.08, copper, navy, 0.042)
    for (const s of S) disk(x + s * 0.751, 2.81, 0.481, 0.068, 0.182, brass, navy, 2)
    face([[x - 0.72, 2.76, 0.39], [x + 0.72, 2.76, 0.39], [x + 1.1, 0.9, -0.08], [x - 1.1, 0.9, -0.08]], [lemon], [0.14, 0.14, 0, 0])
  }
  // Warm overhead industrial hooded work-lamps cleanly above the bay & sign!
  for (const lx of [-4.2, -2.0]) {
    bar([lx, 4.65, -0.3], [lx, 3.82, -0.3], 0.024, obsidian, steel)
    spin(lx, 3.58, -0.3, [[0, 0.34, obsidian], [0.04, 0.34, brass], [0.16, 0.24, navy], [0.24, 0.1, brass]], 10)
    orb(lx, 3.55, -0.3, 0.15, 0.08, 0.15, gold, milk, 8)
    // Soft warm downward lamp cone
    face([[lx - 0.28, 3.55, -0.3], [lx + 0.28, 3.55, -0.3], [lx + 0.95, 1.15, -0.3], [lx - 0.95, 1.15, -0.3]], [lemon], [0.12, 0.12, 0, 0])
  }
  // Heavy recovery riser routed cleanly ABOVE and PAST the RH access panel (turns down at lx=+1.36, clear of panel!)
  line(
    [[-5.71, 0.22, 0.241], [-5.71, 3.89, 0.241], [-5.53, 4.07, 0.241], [1.16, 4.07, 0.241], [1.36, 3.85, 0.241], [1.36, 1.35, 0.241]],
    0.116,
    violet,
    steel,
  )
  for (let i = 0; i < 9; i++) disk(-5.26 + i * 0.78, 4.07, 0.241, 0.144, 0.082, copper, brass, 0, 10)
  line(
    [
      [-2.6, 0.36, 0.42],
      [-3.65, 0.36, 0.42],
      [-3.65, 1.84, 0.42],
      [-4.61, 1.84, 0.42],
      [-4.61, 1.57, 0.42],
      [-5.18, 1.57, 0.42],
      [-5.36, 1.75, 0.42],
      [-5.36, 3.529, 0.42],
      [-5.174, 3.715, 0.42],
      [-2.25, 3.715, 0.42],
      [-2.08, 3.526, 0.42],
      [-2.08, 3.423, 0.42],
    ],
    0.048,
    copper,
    brass,
  )
  // Glowing turquoise spiral sight glass & amethyst sediment trap
  for (const [x, y, h, w, c, C] of [[-5.36, 2.412, 0.62, 0.265, teal, mint], [-4.309, 1.85, 0.305, 0.168, plum, lilac]]) {
    spin(
      x,
      y,
      0.334,
      [[-h, w, obsidian], [-h + 0.08, w, brass], [-h + 0.095, w * 0.83, c], [h - 0.082, w * 0.83, c], [h - 0.06, w, brass], [h, w, steel]],
      10,
    )
    for (const s of S) bar([x + s * w * 0.695, y - h + 0.085, 0.194], [x + s * w * 0.695, y + h - 0.062, 0.194], 0.014, C, ice)
    const spiral = Array.from({length: 26}, (_, i) => [
      x + sin(i * 0.545) * w * 0.585,
      y - h + 0.089 + (i * (2 * h - 0.166)) / 25,
      0.105 + w * 0.235 * cos(i * 0.545),
    ])
    line(spiral, 0.044, C, ice)
    for (let i = 0; i < 6; i++) orb(x + w * 0.45 * cos(i * 8), y + (h * (i - 2.5)) / 4, 0.042, 0.019, 0.02, 0.019, C, ice, 4)
    glint(x + 0.14, y + 0.12, 0.044, 0.062)
  }
  // 3-lobed golden shutoff valves
  for (const [x, y] of [[-5.69, 2.62], [-4.6, 1.853], [-3.65, 1.37]]) {
    disk(x, y, 0.27, 0.082, 0.28, navy, gold, 2)
    for (let i = 0; i < 3; i++) disk(x + 0.086 * sin((i * tau) / 3), y + 0.086 * cos((i * tau) / 3), 0.112, 0.064, 0.044, gold, lemon, 2, 6)
    disk(x, y, 0.082, 0.038, 0.022, obsidian, navy, 2)
  }
  // Mint-tiled splashback, clean-water header tank & brass pressure dial
  block(-2.638, 1.64, 0.513, 1.74, 1.98, 0.086, obsidian, violet, 0.199)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++)
      block(-3.26 + i * 0.314, 1.15 + j * 0.287, 0.452, 0.305, 0.278, 0.022, j % 2 ? teal : '#319e9f', j === 3 ? mint : '#54c3b0')
  block(-2.396, 2.327, 0.332, 0.97, 0.44, 0.34, teal, mint, 0.074)
  block(-2.396, 2.379, 0.155, 0.854, 0.03, 0.022, mint, ice)
  glint(-2.096, 2.399, 0.135, 0.068)
  disk(-3.175, 2.332, 0.287, 0.192, 0.23, brass, obsidian, 2, 12)
  disk(-3.175, 2.332, 0.159, 0.148, 0.036, milk, silver, 2, 12)
  bar([-3.22, 2.247, 0.122], [-3.109, 2.451, 0.122], 0.018, obsidian, coral)
  // Deep stainless utility sink apron, folded blue-and-gold towel, sparkling aqua stream, suds & coral soap pump!
  block(-2.6, 0.697, 0.264, 1.417, 0.319, 0.578, graph, silver, 0.04)
  block(-2.27, 0.719, -0.052, 0.236, 0.404, 0.048, royal, sky, 0.033)
  block(-2.27, 0.588, -0.081, 0.234, 0.045, 0.009, gold, lemon)
  for (const x of [-3.23, -1.968]) block(x, 0.259, 0.017, 0.048, 0.593, 0.061, graph, silver)
  block(-2.6, 0.907, 0.256, 0.803, 0.012, 0.339, teal, mint)
  line([[-2.6, 0.889, 0.472], [-2.6, 1.483, 0.472], [-2.6, 1.591, 0.381], [-2.6, 1.591, 0.274], [-2.6, 1.481, 0.185]], 0.028, copper, brass)
  for (const s of [-1, 0, 1]) bar([-2.6 + s * 0.011, 1.243, 0.19], [-2.6 + s * 0.054, 0.914, 0.191], 0.008, ice, aqua, 0.019)
  for (let i = 0; i < 12; i++)
    orb(-2.6 + 0.15 * cos(i * 2.41), 0.912 + 0.028 * (i % 3), 0.209 + 0.088 * sin(i), 0.025, 0.023, 0.022, aqua, ice, 5)
  // Cute faceted coral-pink soap pump dispenser on left rim of stainless sink
  spin(
    -3.12,
    0.905,
    0.16,
    [[0, 0.048, crimson], [0.02, 0.054, pink], [0.12, 0.052, '#ff8fab'], [0.14, 0.024, milk], [0.18, 0.018, silver]],
    8,
  )
  bar([-3.12, 1.08, 0.16], [-3.06, 1.08, 0.16], 0.012, milk, silver)
  block(-2.83, -0.032, -0.237, 0.753, 0.005, 0.192, navy)
  for (let i = 0; i < 12; i++) block(-3.174 + i * 0.062, -0.027, -0.237, 0.022, 0.004, 0.157, steel)
  // Wringer jaws snapped accurately onto art-crew.mjs's yellow mop bucket (-1.637, -0.639)
  block(-1.637, 0.545, -0.639, 0.315, 0.046, 0.382, gold, lemon, 0.012)
  for (const x of [-1.71, -1.564]) disk(x, 0.612, -0.645, 0.044, 0.292, navy, steel, 2)
  // Organized framed dark-indigo pegboard with brass drip ledge, coiled hose reel, mops, squeegee, broom & star wheel
  block(-0.94, 1.62, 0.528, 1.88, 1.58, 0.038, obsidian, navy, 0.06)
  block(-0.94, 2.45, 0.425, 1.94, 0.078, 0.205, obsidian, brass, 0.018)
  block(-0.94, 0.86, 0.455, 1.86, 0.055, 0.15, navy, steel, 0.014)
  for (const [z, r, c] of [[0.38, 0.308, navy], [0.265, 0.274, aqua], [0.172, 0.252, gold], [0.128, 0.118, brass], [0.066, 0.07, obsidian]])
    disk(-1.58, 2.08, z, r, 0.096, c, c, 2, 12)
  line(
    [[-1.535, 2.06, 0.008], [-1.645, 1.55, 0.05], [-1.38, 1.34, 0.072], [-1.24, 1.46, 0.08], [-1.3, 2.05, 0.275]],
    0.023,
    obsidian,
    graph,
  )
  for (const x of [-1.14, -0.82, -0.46, -0.16]) {
    disk(x, 2.34, 0.35, 0.054, 0.145, gold, navy, 2)
    line([[x, 2.36, 0.225], [x + 0.042, 2.23, 0.225], [x - 0.028, x < -0.95 ? 0.99 : x < -0.65 ? 1.18 : 1.78, 0.225]], 0.021, silver, gold)
  }
  // Twisted ivory rope mop
  for (let i = 0; i < 9; i++)
    bar(
      [-1.17 + 0.055 * cos(i), 1.28, 0.232 + 0.04 * sin(i)],
      [-1.16 + 0.12 * sin(i * 4), 0.89 + 0.026 * sin(i), 0.23 + 0.1 * cos(i * 4)],
      0.019,
      silver,
      milk,
      0.026,
    )
  // Colorful angled bristle broom on peg 2
  block(-0.85, 1.22, 0.222, 0.28, 0.075, 0.07, obsidian, gold, 0.015)
  for (let i = 0; i < 7; i++)
    bar([-0.96 + i * 0.036, 1.18, 0.222], [-0.98 + i * 0.042, 0.95, 0.222], 0.018, i % 2 ? coral : gold, i % 2 ? pink : lemon, 0.022)
  // Broad yellow split-blade squeegee on peg 3
  block(-0.48, 1.76, 0.22, 0.36, 0.078, 0.078, steel, gold, 0.015)
  for (const s of S) block(-0.48 + s * 0.092, 1.692, 0.22, 0.168, 0.065, 0.058, obsidian, lilac)
  // Turquoise star-cut scouring wheel on peg 4
  for (let i = 0; i < 8; i++)
    bar([-0.18, 1.675, 0.236], [-0.18 + 0.162 * cos((i * tau) / 8), 1.675 + 0.162 * sin((i * tau) / 8), 0.235], 0.026, teal, mint, 0.042)
  disk(-0.18, 1.675, 0.208, 0.082, 0.088, brass, obsidian, 2)
  // Vented dry cubby column beside lockers (cleanly below RH access panel): folded coral/mint cloths + 2 spare rotary brush pads!
  block(0.09, 1.22, 0.43, 0.3, 1.56, 0.26, obsidian, navy, 0.025)
  for (const sy of [0.52, 0.98, 1.44, 1.74, 1.98]) block(0.09, sy, 0.38, 0.28, 0.026, 0.22, steel, silver)
  for (let i = 0; i < 2; i++) {
    block(0.09, 1.81 + i * 0.06, 0.34, 0.22, 0.048, 0.16, coral, '#ff9a76', 0.015)
    block(0.09, 1.51 + i * 0.06, 0.34, 0.22, 0.048, 0.16, teal, mint, 0.015)
  }
  for (const [py, c, C] of [[1.21, teal, mint], [0.75, silver, milk]]) {
    disk(0.09, py, 0.34, 0.18, 0.085, c, C, 2, 12)
    disk(0.09, py, 0.295, 0.058, 0.02, obsidian, brass, 2, 8)
  }
  // Two arched dry-store lockers below RH access panel with trefoil brass latches
  for (const x of [0.48, 0.976]) {
    block(x, 1.065, 0.442, 0.477, 1.793, 0.211, graph, '#edb597', 0.104)
    for (let i = 0; i < 3; i++) {
      block(x, 0.521 + i * 0.064, 0.328, 0.212, 0.029, 0.018, obsidian, steel)
      disk(x + 0.056 * cos((i * tau) / 3), 1.161 + 0.056 * sin((i * tau) / 3), 0.299, 0.053, 0.041, brass, milk, 2, 6)
    }
    disk(x, 1.161, 0.277, 0.041, 0.027, navy, obsidian, 2)
  }
  // Top detergent shelf — stops cleanly at lx=+0.12 (100% clear of RH access panel & duct!)
  // 8 glowing magenta, lime-green, cyan & violet detergent jugs/sprayers with distinct handles & emblems.
  block(-1.03, 2.64, 0.335, 2.3, 0.092, 0.43, obsidian, silver, 0.03)
  for (let i = 0; i < 8; i++) {
    const x = -2.02 + i * 0.282,
      t = i < 2 ? 0 : i < 5 ? 1 : i < 7 ? 2 : 3
    const c = [plum, '#4d8c0a', navy, teal][t],
      C = [pink, '#daff42', lilac, mint][t]
    const h = [0.315, 0.275, 0.415, 0.365][t],
      y = 2.69 + h
    block(x, 2.69 + h * 0.5, 0.285, 0.226, h, 0.205, c, C, 0.044)
    disk(x - 0.04, y + 0.04, 0.285, 0.058, 0.098, C, c)
    if (t === 0)
      line([[x - 0.054, y + 0.018, 0.285], [x + 0.095, y + 0.058, 0.285], [x + 0.098, y - 0.168, 0.285]], 0.024, pink, '#ff8fab')
    if (t === 1)
      line([[x - 0.04, y, 0.285], [x - 0.052, y + 0.122, 0.285], [x - 0.136, y + 0.178, 0.285]], 0.034, lemon, milk)
    if (t >= 2) glint(x, y - 0.19, 0.168, 0.066)
    else
      for (let j = 0; j < (t ? 1 : 3); j++)
        disk(x + 0.042 * sin((j * tau) / 3), y - 0.155 + 0.035 * cos((j * tau) / 3), 0.172, t ? 0.044 : 0.021, 0.016, milk, ice, 2, 6)
  }
}
