// Geode wall, amethyst ledges, and the giant overhead automaton with its telescope arm above the Bolt Crew tables.
import {frame, PI, berry, ink, gold, sun, mint, steel, fire, neonPink} from './bolt-crew-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {coupler} from './bolt-crew-playsets.mjs'

// Looking south, the rail frame runs from the back of the stock wall toward the portal.
export function foundry() {
  const F = frame(0, 0, 69, -PI / 2),
    {box, beam, ball, cyl, put, face} = F
  const red = '#f03823',
    redHi = '#ff7633',
    oxide = '#9b1830',
    bone = '#ffe1bc',
    brass = '#c36520',
    hose = '#b32eda'
  const line = (pts, r, c, lit = false) => pts.slice(1).forEach((p, i) => beam(pts[i], p, r, c, lit))
  const rock = ['#491f4c', '#301b3e', '#6b2956', '#391a3f', '#5a295a', '#251732', '#451941']
  const gem = (x, y, z, r, halo = true) => {
    for (const [dx, dy, dz, s, c] of [
      [0, 2.18, 0, 0.4, '#b830ff'],
      [-0.82, 1.46, 0.36, 0.34, '#e445ff'],
      [0.84, 1.38, -0.28, 0.33, '#c938f8'],
      [-0.38, 1.22, -0.52, 0.28, '#8c24d8'],
      [0.44, 1.62, 0.48, 0.31, '#ff5ae8'],
    ]) {
      const v = [x + dx * r, y + dy * r, z + dz * r],
        p = [x, y, z]
      beam(p, v, r * s, c, false, 'gem')
      face(
        [
          v,
          [x + r * dx * 0.44 - r * 0.18, y + 0.48 * r, z + r * dz * 0.44 + 0.22 * r],
          [x + r * dx * 0.44 + r * 0.18, y + 0.58 * r, z + r * dz * 0.44 + 0.26 * r],
        ],
        ['#fff6ff', '#b12cf2', '#ff88fd'],
      )
    }
    if (halo) put('glowSeed', x, y + r * 1.05, z, r * 0.92, r * 1.18, r * 0.92, berry)
  }
  // Lava-cut geode wall, with shallow facets behind the existing wall signs (BOLT CREW & ODD remain 100% clear).
  box(-3.888, 2.85, 4.42, 0.022, 4.25, 8.86, rock[0])
  box(-1.474, 2.551, -0.777, 4.776, 4.942, 0.043, rock[1])
  box(-1, 4.995, 4.27, 5.77, 0.1, 8.87, rock[1])
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 5; i++) {
      const z = 0.39 + j * 0.643,
        y = 1.87 + i * 0.656,
        r = (17 * i + 3 * j) % 7
      put('stone', -3.875, y, z, i === 0 ? 0.01 : 0.034, 0.634, 0.571, rock[r], 0.41 * r)
      if (i === 4 || (i > 0 && (j > 10 || j < 2))) put('stone', -3.76, y + 0.04, z, 0.183, 0.49, 0.588, rock[(r + 3) % 7], 0.72 * r)
      if (j < 10) {
        put('stone', -3.406 + 0.542 * j, y - 0.102, -0.644, 0.567, 0.489, 0.196, rock[(r + 1) % 7], 0, 0, 0.71 * r)
        put('stone', -3.452 + 0.543 * j, 4.854, 1.05 + i * 1.54, 0.499, 0.24, 1.33, rock[(r + 2) % 7], 0, 0.028 * (r - 3))
      }
    }
  // Slotted warm-amber ceiling gantry channels + slanted warm sunlight shafts
  for (const x of [-3.54, -1.24, 0.9]) {
    box(x, 4.588, 4.45, 0.299, 0.204, 8.52, ink)
    box(x, 4.47, 4.45, 0.247, 0.055, 8.5, brass)
    for (let i = 0; i < 11; i++) {
      const z = 0.528 + i * 0.757
      box(x, 4.414, z, 0.16, 0.069, 0.63, gold, 0, 0, 0, true)
      box(x, 4.374, z, 0.098, 0.017, 0.523, sun, 0, 0, 0, true)
    }
  }
  for (const z of [2.1, 4.3, 6.4]) {
    face(
      [[-2.8, 4.36, z], [-2.25, 4.36, z + 0.48], [-1.15, 2.25, z + 0.95], [-1.75, 2.25, z + 0.42]],
      ['#ffcf64', '#ffcf64', '#1a0d04', '#1a0d04'],
      'glow',
    )
  }
  for (let j = 0; j < 7; j++) {
    box(-2.419, 4.59, 0.817 + j * 1.235, 2.89, 0.142, 0.12, '#613151')
    box(-3.688, 3.991, 0.817 + j * 1.235, 0.139, 1.01, 0.144, ink)
    beam([-3.69, 4.085, 0.817 + j * 1.235], [-3.096, 4.55, 0.817 + j * 1.235], 0.071, brass)
  }
  // Glowing purple-amethyst crystal ledges along upper west wall (clear of BOLT CREW & ODD)
  for (const [z, h, s] of [
    [0.52, 2.03, 0.14],
    [2.98, 1.93, 0.13],
    [4.56, 1.93, 0.15],
    [6.39, 1.87, 0.14],
    [7.42, 2.01, 0.15],
    [8.2, 1.86, 0.16],
  ]) {
    ball(-3.735, h, z, 0.171, 0.16, 0.36, rock[4], false, 'stone')
    gem(-3.651, h + 0.06, z, s)
  }
  // ---- GIANT OVERHEAD GEODE AUTOMATON (chunky armored torso/shoulders + curious porcelain-shell head) ----
  // Dark amethyst cutaway rock arch behind the automaton shoulders
  for (let i = 0; i < 7; i++) {
    const a = PI * 0.12 + (i * PI * 0.76) / 6
    put('stone', -0.41 + cos(a) * 2.15, 2.65 + sin(a) * 1.72, -0.24, 0.64, 0.56, 0.46, rock[i % 7], 0.3 * i, 0, a)
  }
  ball(-0.41, 2.91, 0.348, 1.38, 0.74, 0.74, oxide)
  // Layered red/copper armored pectoral collar & beveled gold rib plates
  put('stone', -0.41, 2.66, 0.88, 1.18, 0.42, 0.48, red, 0.12, 0, 0)
  box(-0.41, 2.92, 1.02, 0.88, 0.14, 0.22, brass)
  for (const d of [-1, 1]) {
    ball(-0.41 + d * 1.126, 2.951, 0.746, 0.88, 0.78, 0.74, red)
    put('stone', -0.446 + d * 1.2, 3.166, 0.782, 0.86, 0.69, 0.77, redHi, 0, 0, d * 0.31)
    // Faceted shoulder armor chevrons + bolted gold trim ribs
    box(-0.41 + d * 1.04, 3.52, 0.98, 0.74, 0.14, 0.32, gold, 0.14, d * -0.22, d * 0.34)
    box(-0.41 + d * 0.78, 2.62, 1.1, 0.56, 0.18, 0.26, redHi, 0.18, d * -0.18, -d * 0.26)
    cyl(-0.44 + d * 1.278, 2.956, 1.282, 0.3, 0.36, 'z', brass)
    cyl(-0.44 + d * 1.278, 2.956, 1.469, 0.18, 0.062, 'z', ink)
    cyl(-0.44 + d * 1.278, 2.956, 1.51, 0.092, 0.045, 'z', mint, true)
    put('glowSeed', -0.44 + d * 1.278, 2.956, 1.54, 0.16, 0.16, 0.08, mint)
  }
  // Giant expressive head tilted toward the workshop benches
  const H = frame(-0.535, 3.574, 67.85, -PI / 2 - 0.34)
  H.put('round', 0, 0, 0, 1.1, 0.86, 0.82, red, 0.1, 0, 0.32)
  H.put('round', 0, -0.022, 0.402, 0.96, 0.77, 0.65, '#652034', 0, 0, 0.34)
  H.put('round', -0.054, -0.104, 0.554, 0.84, 0.67, 0.61, bone, 0.14, 0, 0.277)
  // Chunky faceted copper/orange armored brow cowl & gold crest ribs
  H.put('stone', -0.099, 0.483, 0.41, 1.06, 0.46, 0.59, redHi, 0.09, 0, 0.215)
  H.put('stone', -0.37, 0.463, 0.687, 0.7, 0.26, 0.42, red, 0.02, 0.04, 0.28)
  H.box(-0.06, 0.56, 0.62, 0.92, 0.11, 0.24, gold, 0.14, 0, 0.22)
  H.box(-0.05, -0.58, 0.66, 0.54, 0.14, 0.28, brass, 0.2, 0, 0.22)
  // Three luminous diamond mint eyes in a triangle with glowing halos
  for (const [u, v] of [[-0.357, -0.196], [0.083, 0.061], [0.195, -0.321]]) {
    const z = 1.053 - 0.345 * (u * u + v * v)
    H.box(u, v, z, 0.33, 0.33, 0.16, brass, 0.193, -0.34, 0.97)
    H.box(u - 0.02, v - 0.013, z + 0.089, 0.275, 0.275, 0.11, ink, 0.193, -0.34, 0.97)
    H.put('seed', u - 0.046, v - 0.037, z + 0.153, 0.168, 0.192, 0.07, mint, 0.12, -0.18, 0.18, true)
    H.put('seed', u - 0.067, v - 0.016, z + 0.196, 0.092, 0.128, 0.042, '#f6fff5', 0, 0, 0.178, true)
    H.put('glowSeed', u - 0.058, v - 0.024, z + 0.21, 0.22, 0.25, 0.09, mint)
  }
  // Ear turbines & coiled copper wire antennae with glowing mint bulbs
  for (const d of [-1, 1]) {
    H.cyl(d * 0.947, 0.06, 0.143, 0.256, 0.256, 'x', ink)
    H.cyl(d * 1.078, 0.06, 0.143, 0.172, 0.11, 'x', gold)
    H.cyl(d * 1.14, 0.06, 0.143, 0.095, 0.05, 'x', brass)
    const start = [d * 0.534, 0.634, 0.244]
    H.cyl(...start, 0.152, 0.138, 'y', brass)
    H.cyl(start[0], start[1] + 0.09, start[2], 0.112, 0.045, 'y', gold)
    let p = start
    for (let i = 1; i <= 7; i++) {
      const t = i / 7,
        q = [d * (0.534 + 0.6 * t * t), 0.665 + 0.485 * sin(t * 2.52), 0.244 + 0.3 * t]
      H.beam(p, q, 0.041, gold)
      p = q
    }
    H.ball(...p, 0.112, 0.112, 0.112, mint, true)
    H.put('glowSeed', ...p, 0.21, 0.21, 0.21, mint)
  }
  // ---- GIANT ARTICULATED OVERHEAD COPPER/ORANGE/GOLD MECHANICAL ARM & HAND ----
  // Telescope arm follows ceiling gantry rail cleanly clear of BOLT CREW sign.
  const shoulder = [-1.439, 3.092, 1.199],
    elbow = [-1.582, 3.868, 3.943],
    palm = [-2.109, 3.319, 6.072]
  beam(shoulder, elbow, 0.448, red, false, 'flute')
  beam(elbow, palm, 0.382, redHi, false, 'tip')
  for (const [a, b] of [[shoulder, elbow], [elbow, palm]])
    for (let i = 0; i < 4; i++) {
      const P = t => a.map((v, k) => v + (b[k] - v) * t)
      beam(P(0.142 + i * 0.21), P(0.192 + i * 0.21), 0.472 - 0.034 * i, i % 2 ? gold : ink, false, 'post')
    }
  // Chunky armored elbow drum with steel ratchet gear teeth
  ball(...elbow, 0.57, 0.59, 0.56, red)
  cyl(-1.582, 3.868, 4.221, 0.505, 0.224, 'z', brass)
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7
    box(-1.582 + 0.51 * cos(a), 3.868 + 0.51 * sin(a), 4.228, 0.13, 0.105, 0.168, steel, 0, 0, a)
  }
  // Twin looping violet hydraulic flex hoses
  for (const d of [0, 0.18]) {
    const path = Array.from({length: 11}, (_, i) => [
      -1.433 + 0.51 * sin(0.1 + i * 0.41) + d,
      3.769 + 0.62 * cos(i * 0.41 + 0.1),
      3.49 + 0.165 * i,
    ])
    line(path, 0.052, hose)
  }
  // Golden-yellow lattice-cage parts trolley riding the ceiling rail with glowing amethyst crystal cargo
  box(-1.148, 3.901, 2.628, 0.8, 0.24, 0.78, gold)
  box(-1.148, 3.82, 2.628, 0.84, 0.08, 0.82, fire)
  for (const dx of [-0.36, 0, 0.36]) for (const dz of [-0.34, 0.34]) box(-1.148 + dx, 4.16, 2.628 + dz, 0.055, 0.32, 0.055, gold)
  box(-1.148, 4.31, 2.628, 0.78, 0.055, 0.74, gold)
  for (const d of [-1, 1]) {
    cyl(-1.148 + d * 0.25, 3.71, 2.628, 0.16, 0.86, 'z', ink)
    cyl(-1.148 + d * 0.25, 3.71, 3.06, 0.095, 0.05, 'z', gold)
    cyl(-1.148 + d * 0.25, 4.18, 2.628, 0.17, 0.58, 'z', ink)
    cyl(-1.148 + d * 0.25, 4.18, 2.93, 0.1, 0.05, 'z', gold)
  }
  gem(-1.1, 4.02, 2.62, 0.24)
  // Sculpted copper/orange/gold mechanical wrist cuff, bolted knuckle bridge & faceted dorsal hand shell
  const wrist = [-1.96, 3.49, 5.48]
  beam(wrist, palm, 0.41, brass, false, 'post')
  cyl(-2.01, 3.44, 5.68, 0.43, 0.16, 'z', ink)
  cyl(-2.05, 3.4, 5.84, 0.45, 0.12, 'z', gold)
  ball(...palm, 0.54, 0.39, 0.5, redHi)
  // Beveled orange-copper dorsal hand armor plate + gold spine ribs
  box(-2.14, 3.48, 6.12, 0.76, 0.22, 0.62, fire, 0.16, 0.18, 0.18)
  box(-2.12, 3.58, 6.14, 0.62, 0.1, 0.52, gold, 0.16, 0.18, 0.18)
  box(-2.1, 3.26, 6.16, 0.58, 0.14, 0.48, ink, 0.16, 0.18, 0.18)
  // Four chunky articulated mechanical fingers (thumb + index pinching core, dramatic curled middle & ring fingers)
  const core = [-2.341, 2.49, 6.536]
  for (const [a, b, c, pinch] of [
    [[-2.42, 3.31, 6.18], [-2.635, 2.84, 6.47], [-2.488, 2.548, 6.54], true],
    [[-1.86, 3.25, 6.02], [-1.965, 2.81, 6.33], [-2.196, 2.528, 6.518], true],
    [[-2.12, 3.38, 6.33], [-2.32, 2.94, 6.71], [-2.3, 2.68, 6.75], false],
    [[-2.58, 3.4, 6.06], [-2.74, 3.04, 6.32], [-2.66, 2.8, 6.42], false],
  ]) {
    // Brass knuckle housing + steel pivot bolt
    ball(...a, 0.235, 0.21, 0.22, brass)
    cyl(a[0], a[1], a[2] + 0.12, 0.09, 0.08, 'z', gold)
    // Upper faceted ivory phalanx + dorsal copper armor ridge
    beam(a, b, 0.192, bone, false, 'tip')
    const mid1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06, (a[2] + b[2]) / 2 + 0.04]
    box(mid1[0], mid1[1], mid1[2], 0.18, 0.16, 0.14, redHi, 0.2, 0.15, 0.22)
    // Middle gunmetal knuckle joint + brass pin
    ball(...b, 0.142, 0.146, 0.138, ink)
    cyl(b[0], b[1], b[2] + 0.09, 0.072, 0.06, 'z', brass)
    // Distal tapered ivory finger tip + mechanical pinch pad
    beam(b, c, 0.138, bone, false, 'tip')
    ball(...c, 0.086, 0.082, 0.082, pinch ? mint : steel, pinch, 'stone')
  }
  // Glowing translucent violet star core + crackling neon-pink/cyan energy spark between the fingertips!
  coupler(F, ...core, 0.205)
  put('glowSeed', core[0], core[1], core[2], 0.32, 0.32, 0.24, neonPink)
  put('glowSeed', core[0], core[1], core[2], 0.22, 0.22, 0.22, mint)
  // Sharp star-burst spark spikes crackling around the pinched core
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + 0.2,
      len = 0.26 + (i % 2) * 0.14
    beam(
      core,
      [core[0] + cos(a) * len, core[1] + sin(a) * len, core[2] + (i % 2 ? 0.05 : -0.05)],
      0.016,
      i % 2 ? neonPink : mint,
      true,
      'gem',
    )
  }
  // Luminous mint/cyan tractor beam landing precisely on the Twin Claws socket + sparkling motes
  const socket = [-3.32, 1.324, 6.9]
  beam(core, socket, 0.011, '#e6ffff', true)
  face(
    [[-2.321, 2.49, 6.54], [-2.365, 2.49, 6.54], [-3.372, 1.324, 6.905], [-3.275, 1.324, 6.905]],
    [mint, '#19fbb6', '#1ea5f9', mint],
    true,
  )
  face([[-2.3, 2.49, 6.55], [-2.38, 2.49, 6.55], [-3.4, 1.324, 6.91], [-3.24, 1.324, 6.91]], [neonPink, mint, mint, neonPink], 'glow')
  for (let i = 0; i < 14; i++) {
    const mx = -2.39 - 0.064 * i + 0.067 * sin(i * 14),
      my = 2.407 - 0.077 * i,
      mz = 6.581 + 0.023 * i
    ball(mx, my, mz, 0.014, 0.022, 0.014, i % 3 ? mint : neonPink, true, 'seed')
    if (i % 2 === 0) put('glowSeed', mx, my, mz, 0.034, 0.044, 0.034, i % 4 ? mint : neonPink)
  }
  // Mineral amethyst crystal border rising out of the Northern showcase crown, clear of the last table & sign.
  for (let j = 0; j < 9; j++) {
    const x = -1.88 + j * 0.43
    ball(x, 2.24, 0.04, 0.4, 0.22, 0.32, rock[j % 7], false, 'stone')
    if (j % 2 === 0) gem(x, 2.28, 0.16, 0.18)
  }
}
