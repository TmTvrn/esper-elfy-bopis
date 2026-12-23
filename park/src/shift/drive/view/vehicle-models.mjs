// The things to ride besides the cart, as finished objects: the Zoomkin hover scooter, the hoverboard and the Radbug.
// Parked, each is one piece ('ride_scooter', 'ride_board', 'ride_radbug'); ridden, its moving parts are pieces of their own.
// Forward is +z in the kit here, so they drive along -z in the scene, like the cart.
import {define, mix, PI} from '../../../core/prop-kit.mjs'

const INK = '#18152d',
  HULL = '#202d4a',
  EDGE = '#344559',
  BLUE = '#2657b6',
  CYAN = '#50e8ff',
  ICE = '#c5fffd',
  ORANGE = '#ff7218',
  RED = '#ef263f',
  AMBER = '#ffc53d',
  STEEL = '#cfd8e2',
  CREAM = '#fff2d5'
const curve = (b, p, r, c, o = {}) => b.bar(p, r, {c, n: 10, seg: (p.length - 1) * 6, ...o})
const define_ = (name, build) => define(name, build, {ground: false})

// ---- Zoomkin ----
const DECK = [[-0.19, -0.62], [-0.215, -0.5], [-0.215, 0.34], [-0.12, 0.62], [0.12, 0.62], [0.215, 0.34], [0.215, -0.5], [0.19, -0.62]]
const board = (b, pts, depth, y, o) => b.slab(pts, depth, 0, y, 0, {rx: PI / 2, ...o}) // an outline on the ground plane: [right, forward]
function scooterDeck(b) {
  const big = k => DECK.map(([x, z]) => [x * k, z * k])
  board(b, big(0.97), 0.07, 0.235, {c: INK, bevel: 0.012})
  board(b, big(1), 0.018, 0.282, {c: RED, bevel: 0.006})
  board(b, big(0.95), 0.012, 0.3, {c: INK, bevel: 0.004})
  // grip pad with orange chevrons
  b.chamfer(0.2, 0.014, 0.72, 0, 0.312, -0.12, {c: '#262c44', r: 0.006})
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) b.box(0.1, 0.006, 0.022, s * 0.045, 0.32, -0.42 + i * 0.115, {c: i % 2 ? ORANGE : '#3d4c70', ry: s * 0.5})
  // kick tail and its lamp
  b.chamfer(0.34, 0.05, 0.16, 0, 0.34, -0.64, {c: [RED, ORANGE], r: 0.02, rx: 0.42})
  b.box(0.2, 0.018, 0.012, 0, 0.345, -0.722, {c: '#ff5a4a', glow: true})
  for (const s of [-1, 1]) {
    // the two lift rings: turned shells with a lit throat
    b.lathe(
      [[0.075, -0.05], [0.13, -0.085], [0.19, -0.07], [0.225, -0.02], [0.215, 0.035], [0.17, 0.06], [0.1, 0.045]],
      s * 0.36,
      0.23,
      -0.1,
      {c: [HULL, BLUE], n: 24},
    )
    b.cyl(0.115, 0.01, s * 0.36, 0.262, -0.1, {c: INK, n: 24})
    for (let i = 0; i < 6; i++) b.box(0.012, 0.012, 0.17, s * 0.36, 0.272, -0.1, {c: STEEL, ry: (i * PI) / 6})
    b.cyl(0.03, 0.022, s * 0.36, 0.276, -0.1, {c: ORANGE, n: 14})
    b.ring(0.13, 0.017, s * 0.36, 0.155, -0.1, {c: CYAN, glow: true, rx: PI / 2, n: 26})
    b.ring(0.085, 0.008, s * 0.36, 0.15, -0.1, {c: ICE, glow: true, rx: PI / 2, n: 22})
    curve(b, [[s * 0.18, 0.24, -0.02], [s * 0.26, 0.255, -0.05], [s * 0.3, 0.25, -0.08]], 0.03, EDGE)
    for (let i = 0; i < 3; i++) b.box(0.006, 0.045, 0.09, s * 0.213, 0.237, -0.35 + i * 0.14, {c: i % 2 ? AMBER : ORANGE, rx: 0.3})
  }
  // nose shroud and headlamp
  b.lathe([[0.001, 0.3], [0.07, 0.27], [0.12, 0.18], [0.135, 0.06], [0.11, 0]], 0, 0.33, 0.36, {c: [HULL, EDGE], n: 16, rx: -PI / 2 - 0.1})
  b.cyl(0.082, 0.03, 0, 0.36, 0.63, {c: AMBER, rx: PI / 2, n: 18})
  b.cyl(0.062, 0.036, 0, 0.36, 0.634, {c: '#fffcc7', rx: PI / 2, n: 18, glow: true})
}
function scooterBars(b) {
  // origin at the foot of the stem
  curve(b, [[0, 0, 0], [0, 0.32, -0.12], [0, 0.72, -0.27]], 0.036, HULL)
  curve(b, [[0.028, 0.05, 0.005], [0.028, 0.34, -0.1], [0.024, 0.7, -0.245]], 0.011, ORANGE)
  curve(b, [[-0.028, 0.05, 0.005], [-0.028, 0.34, -0.1], [-0.024, 0.7, -0.245]], 0.011, ORANGE)
  curve(
    b,
    [[-0.4, 0.74, -0.4], [-0.27, 0.755, -0.32], [-0.1, 0.74, -0.27], [0.1, 0.74, -0.27], [0.27, 0.755, -0.32], [0.4, 0.74, -0.4]],
    0.0165,
    STEEL,
  )
  for (const s of [-1, 1]) {
    b.bar([[s * 0.275, 0.755, -0.323], [s * 0.4, 0.74, -0.4]], 0.0245, {c: BLUE, n: 12, smooth: false})
    b.ring(0.026, 0.006, s * 0.275, 0.755, -0.323, {c: CYAN, glow: true, ry: s * 1.02, n: 16})
    b.ball(0.029, s * 0.405, 0.739, -0.404, {c: ORANGE, n: 12})
    // the mirrors sit on stout arms that grow out of the shield
    curve(b, [[s * 0.15, 0.845, -0.16], [s * 0.23, 0.885, -0.175], [s * 0.305, 0.93, -0.235]], 0.014, HULL)
    b.ball(0.022, s * 0.305, 0.93, -0.237, {c: ORANGE, n: 12})
    b.ball(0.062, s * 0.338, 0.95, -0.25, {c: [HULL, BLUE], n: 20, s: [1.25, 0.85, 0.42]})
    b.ring(0.056, 0.006, s * 0.338, 0.95, -0.281, {c: ORANGE, n: 24, m: 6, s: [1.25, 0.85, 1]})
    // brake lever
    curve(b, [[s * 0.24, 0.745, -0.29], [s * 0.3, 0.735, -0.285], [s * 0.38, 0.72, -0.335]], 0.006, STEEL, {n: 6})
  }
  // the dash: a rounded cowl with a lit lip, a round dial each side, and a dome in the middle for its passenger
  b.lathe(
    [[0.001, -0.03], [0.1, -0.03], [0.155, -0.005], [0.17, 0.035], [0.155, 0.06], [0.06, 0.066], [0.001, 0.066]],
    0,
    0.765,
    -0.235,
    {c: [INK, HULL], n: 28, rx: -0.42, s: [1.15, 1, 0.72]},
  )
  b.ring(0.158, 0.0075, 0, 0.82, -0.26, {c: ORANGE, n: 34, m: 6, rx: PI / 2 - 0.42, s: [1.15, 0.72, 1]})
  for (const s of [-1, 1]) {
    b.cyl(0.036, 0.012, s * 0.118, 0.831, -0.262, {c: CREAM, rx: -0.42, n: 22})
    b.ring(0.036, 0.005, s * 0.118, 0.836, -0.264, {c: STEEL, rx: PI / 2 - 0.42, n: 22, m: 5})
    for (let i = -2; i <= 2; i++)
      b.box(
        0.003,
        0.003,
        0.01,
        s * 0.118 + Math.sin(i * 0.8) * 0.026,
        0.8385 + Math.cos(i * 0.8) * 0.011,
        -0.265 + Math.cos(i * 0.8) * 0.024,
        {c: INK, rx: -0.42, ry: i * 0.8},
      )
  }
  b.cyl(0.056, 0.02, 0, 0.834, -0.265, {c: EDGE, n: 24, rx: -0.42})
  b.ring(0.055, 0.006, 0, 0.845, -0.27, {c: STEEL, n: 24, m: 6, rx: PI / 2 - 0.42})
  // front shield: a bent frame, clear in the middle
  const F = [
    [-0.19, 0.78, -0.13],
    [-0.2, 0.93, -0.14],
    [-0.15, 1.05, -0.17],
    [0, 1.09, -0.17],
    [0.15, 1.05, -0.17],
    [0.2, 0.93, -0.14],
    [0.19, 0.78, -0.13],
  ]
  curve(b, F, 0.0095, ORANGE, {n: 8})
  b.chamfer(0.34, 0.09, 0.035, 0, 0.775, -0.115, {c: [HULL, BLUE], r: 0.014, rx: -0.1})
  for (let i = 0; i < F.length - 1; i++) {
    const [p, q] = [F[i], F[i + 1]],
      m = [0, 0.85, -0.085]
    b.tri(p, q, m, {c: '#9fe4f5', glass: true})
  }
  // the lamp, on the other side of the glass
  b.lathe(
    [[0.001, -0.07], [0.04, -0.06], [0.062, -0.02], [0.066, 0.02], [0.058, 0.03]],
    0,
    0.845,
    -0.04,
    {c: [ORANGE, AMBER], n: 22, rx: PI / 2 - 0.12},
  )
  b.cyl(0.055, 0.012, 0, 0.843, -0.014, {c: '#fffcc7', rx: PI / 2 - 0.12, n: 22, glow: true})
  b.chamfer(0.05, 0.1, 0.045, 0, 0.715, -0.24, {c: EDGE, r: 0.012})
}
define_('ride_scooter_deck', scooterDeck)
define_('ride_scooter_bars', scooterBars)
define('ride_scooter', b => {
  scooterDeck(b)
  b.at(0, 0.3, 0.42, 0, scooterBars)
})

// ---- the hoverboard ----
const PLANK = [
  [-0.1, -0.52],
  [-0.165, -0.42],
  [-0.18, -0.2],
  [-0.165, 0.12],
  [-0.14, 0.36],
  [-0.07, 0.56],
  [0, 0.6],
  [0.07, 0.56],
  [0.14, 0.36],
  [0.165, 0.12],
  [0.18, -0.2],
  [0.165, -0.42],
  [0.1, -0.52],
]
define('ride_board', b => {
  const big = k => PLANK.map(([x, z]) => [x * k, z * k])
  board(b, big(1), 0.03, 0.2, {c: '#0c4660', bevel: 0.01})
  board(b, big(1.02), 0.008, 0.218, {c: '#fff2d5', bevel: 0.004})
  board(b, big(0.96), 0.01, 0.226, {c: '#13859e', bevel: 0.003})
  // a wave of three colors across the nose, and grip by the feet
  for (const [z, c, w] of [[0.44, '#ff775f', 0.2], [0.385, AMBER, 0.245], [0.33, '#fff2d5', 0.27]])
    b.chamfer(w, 0.006, 0.034, 0, 0.234, z, {c, r: 0.002})
  for (const z of [0.12, -0.28]) {
    b.chamfer(0.25, 0.012, 0.2, 0, 0.236, z, {c: '#19324a', r: 0.005})
    for (let i = -3; i <= 3; i++) b.box(0.22, 0.004, 0.008, 0, 0.244, z + i * 0.026, {c: '#2f5a78'})
  }
  // lifted nose and tail
  b.chamfer(0.13, 0.022, 0.1, 0, 0.243, 0.565, {c: '#ff775f', r: 0.009, rx: -0.5})
  b.chamfer(0.2, 0.024, 0.1, 0, 0.238, -0.51, {c: '#ff775f', r: 0.009, rx: 0.5})
  for (const z of [0.3, -0.32]) {
    b.lathe([[0.05, 0], [0.1, 0.012], [0.125, 0.045], [0.1, 0.07]], 0, 0.125, z, {c: [INK, HULL], n: 20})
    b.ring(0.085, 0.013, 0, 0.128, z, {c: CYAN, glow: true, rx: PI / 2, n: 22})
  }
  for (const s of [-1, 1])
    curve(
      b,
      [[s * 0.1, 0.18, -0.4], [s * 0.155, 0.178, -0.15], [s * 0.135, 0.178, 0.2], [s * 0.06, 0.18, 0.48]],
      0.009,
      CYAN,
      {glow: true, n: 6},
    )
})

// ---- the Radbug: the stunt buggy of Crawler Canyon, with a seat for you ----
const COBALT = '#2349e8',
  COBALT_LIT = '#568fff',
  COBALT_DARK = '#122782',
  LIME = '#b8ff2a',
  LIME_DARK = '#679702',
  GUN = '#3c3d4e',
  BLACK = '#17151f',
  WHEEL = '#ff8a1c'
/** The hood and what sits on it, hinged at the dash so it can shake. Origin on the hinge. */
function hood(b) {
  // a wedge that falls away to the nose, with a raised center and two slots
  const top = z => 0 - 0.21 * z,
    side = (x0, x1, z0, z1, h, c, lift = 0) => {
      const at = (x, z, d) => [x, top(z) + lift - d, z]
      const q = (p, r, s, t, col) => {
        b.tri(p, r, s, {c: col})
        b.tri(p, s, t, {c: col})
      }
      q(at(-x0, z0, 0), at(-x1, z1, 0), at(x1, z1, 0), at(x0, z0, 0), c)
      for (const s of [-1, 1]) {
        const p = [at(s * x0, z0, 0), at(s * x1, z1, 0), at(s * x1, z1, h), at(s * x0, z0, h)]
        if (s < 0) p.reverse()
        q(...p, COBALT_DARK)
      }
      q(at(-x1, z1, 0), at(-x1, z1, h), at(x1, z1, h), at(x1, z1, 0), COBALT_DARK)
    }
  side(0.33, 0.4, 0, 0.34, 0.14, COBALT)
  side(0.4, 0.2, 0.34, 0.76, 0.14, COBALT_LIT)
  side(0.17, 0.13, 0.08, 0.6, 0.05, COBALT_LIT, 0.035)
  for (const z of [0.2, 0.34, 0.48]) b.box(0.2, 0.012, 0.05, 0, top(z) + 0.036, z, {c: BLACK, rx: 0.205})
  for (const s of [-1, 1]) {
    b.box(0.03, 0.01, 0.5, s * 0.29, top(0.28) + 0.004, 0.28, {c: LIME, rx: 0.205, ry: s * 0.06})
    b.cyl(0.018, 0.02, s * 0.27, top(0.06) + 0.012, 0.06, {c: '#ffb52e', n: 10})
  }
  // the little antenna with a flag of its own color
  curve(b, [[-0.27, 0, 0.05], [-0.28, 0.24, 0.0], [-0.3, 0.42, -0.06]], 0.005, BLACK, {n: 5})
  b.ball(0.022, -0.302, 0.435, -0.065, {c: LIME, n: 10, glow: true})
}
function shell(b) {
  b.chamfer(0.52, 0.16, 1.5, 0, 0.44, 0, {c: BLACK, r: 0.05})
  b.chamfer(0.72, 0.09, 1.0, 0, 0.56, -0.02, {c: '#383546', r: 0.03})
  // sills and the open sides
  for (const s of [-1, 1]) {
    b.slab(
      [[-0.62, 0.56], [0.2, 0.52], [0.34, 0.6], [0.3, 0.72], [-0.5, 0.78], [-0.64, 0.7]],
      0.05,
      s * 0.4,
      0,
      0,
      {c: COBALT, ry: -PI / 2, bevel: 0.012},
    )
    for (const z of [-0.3, -0.12, 0.06]) b.chamfer(0.012, 0.1, 0.07, s * 0.435, 0.64, z, {c: BLACK, r: 0.004, rx: 0.3})
    // fenders
    b.lathe(
      [[0.4, -0.12], [0.45, -0.1], [0.45, 0.1], [0.4, 0.12]],
      s * 0.6,
      0.42,
      0.72,
      {c: [COBALT_DARK, COBALT], n: 10, arc: PI * 0.8, rz: PI / 2, ry: 0, rx: 0.3},
    )
    b.chamfer(0.27, 0.05, 0.46, s * 0.62, 0.9, 0.7, {c: [COBALT, COBALT_LIT], r: 0.02, rx: 0.1})
    b.chamfer(0.25, 0.04, 0.2, s * 0.62, 0.86, 0.98, {c: COBALT, r: 0.015, rx: 0.55})
    b.chamfer(0.28, 0.05, 0.5, s * 0.62, 0.91, -0.74, {c: [LIME_DARK, LIME], r: 0.02, rx: -0.12})
    b.chamfer(0.06, 0.05, 0.05, s * 0.52, 0.995, 0.93, {c: GUN, r: 0.01})
    // lamps on the wing
    for (const x of [0.43, 0.51]) {
      b.ball(0.042, s * x, 0.87, 1.0, {c: BLACK, n: 12})
      b.cyl(0.032, 0.02, s * x, 0.87, 1.036, {c: '#fff2ae', rx: PI / 2, n: 14, glow: true})
    }
    b.box(0.18, 0.08, 0.02, s * 0.32, 0.8, -1.0, {c: '#ff3a3a', glow: true})
    // the cage
    curve(
      b,
      [[s * 0.36, 0.78, 0.42], [s * 0.35, 1.2, 0.24], [s * 0.32, 1.62, 0.02], [s * 0.32, 1.64, -0.42], [s * 0.36, 0.86, -0.8]],
      0.026,
      GUN,
    )
    b.ball(0.04, s * 0.322, 1.62, 0.02, {c: BLACK, n: 10})
  }
  curve(b, [[-0.32, 1.64, 0.0], [0, 1.655, 0.02], [0.32, 1.64, 0.0]], 0.024, GUN)
  curve(b, [[-0.32, 1.645, -0.42], [0.32, 1.645, -0.42]], 0.024, GUN)
  b.chamfer(0.6, 0.04, 0.42, 0, 1.7, -0.2, {c: [LIME_DARK, LIME], r: 0.02})
  for (const s of [-1, 1]) {
    b.cyl(0.062, 0.07, s * 0.15, 1.775, 0.0, {c: BLACK, rx: PI / 2, n: 14})
    b.cyl(0.05, 0.012, s * 0.15, 1.775, 0.038, {c: '#ffb52e', rx: PI / 2, n: 14, glow: true})
  }
  // nose: grille and the lime lip
  b.chamfer(0.42, 0.22, 0.2, 0, 0.66, 0.98, {c: [BLACK, GUN], r: 0.04})
  for (let i = 0; i < 3; i++) b.box(0.24 + i * 0.03, 0.02, 0.012, 0, 0.61 + i * 0.05, 1.082, {c: BLACK})
  b.slab(
    [[-0.33, 0.12], [-0.24, 0.24], [0.24, 0.24], [0.33, 0.12], [0.18, -0.03], [-0.18, -0.03]],
    0.08,
    0,
    0.36,
    1.06,
    {c: LIME, bevel: 0.016},
  )
  b.chamfer(0.36, 0.045, 0.03, 0, 0.53, 1.115, {c: BLACK, r: 0.01})
  // seat
  b.chamfer(0.42, 0.1, 0.4, 0, 0.66, -0.2, {c: BLACK, r: 0.04})
  b.chamfer(0.42, 0.52, 0.11, 0, 0.95, -0.43, {c: ['#2b2836', GUN], r: 0.05, rx: -0.2})
  for (const s of [-1, 1]) b.chamfer(0.05, 0.4, 0.02, s * 0.1, 0.96, -0.366, {c: LIME, r: 0.006, rx: -0.2})
}
function dash(b) {
  // origin at the steering column's foot
  b.chamfer(0.68, 0.16, 0.14, 0, 0, 0.09, {c: [BLACK, '#2b2836'], r: 0.05})
  b.chamfer(0.72, 0.035, 0.1, 0, 0.09, 0.09, {c: GUN, r: 0.015})
  b.chamfer(0.2, 0.075, 0.02, 0, 0.022, 0.012, {c: '#0c2b33', r: 0.008})
  for (const s of [-1, 1]) {
    b.cyl(0.042, 0.02, s * 0.2, 0.015, 0.018, {c: BLACK, rx: PI / 2, n: 18})
    b.ring(0.042, 0.006, s * 0.2, 0.015, 0.007, {c: s < 0 ? LIME : WHEEL, n: 20})
    for (let i = 0; i < 2; i++) b.cyl(0.012, 0.03, s * (0.275 + i * 0.03), 0.02, 0.01, {c: i ? CREAM : '#ff3a3a', rx: PI / 2, n: 8})
  }
}
function wheel(b) {
  // axle along x
  b.lathe([[0.2, -0.13], [0.3, -0.135], [0.345, -0.1], [0.35, 0.1], [0.3, 0.135], [0.2, 0.13]], 0, 0, 0, {c: '#26242f', n: 20, rz: PI / 2})
  for (let i = 0; i < 14; i++)
    for (const r of [-1, 0, 1]) {
      const a = ((i + (r ? 0 : 0.5)) * 2 * PI) / 14
      b.box(0.075, 0.045, 0.085, r * 0.088, Math.cos(a) * 0.352, Math.sin(a) * 0.352, {c: r ? '#3d3a47' : '#302d39', rx: -a})
    }
  for (const s of [-1, 1]) {
    b.cyl(0.205, 0.02, s * 0.115, 0, 0, {c: '#b13a08', rz: PI / 2, n: 20})
    b.ring(0.2, 0.016, s * 0.13, 0, 0, {c: '#ffad36', ry: PI / 2, n: 22})
    for (let i = 0; i < 6; i++)
      b.box(0.03, 0.05, 0.17, s * 0.128, Math.cos((i * PI) / 3) * 0.11, Math.sin((i * PI) / 3) * 0.11, {
        c: WHEEL,
        rx: PI / 2 - (i * PI) / 3,
      })
    b.cyl(0.05, 0.05, s * 0.135, 0, 0, {c: BLACK, rz: PI / 2, n: 14})
  }
}
function steering(b) {
  b.ring(0.135, 0.017, 0, 0, 0, {c: BLACK, n: 26, m: 8})
  b.chamfer(0.24, 0.035, 0.016, 0, 0, 0, {c: GUN, r: 0.006})
  b.cyl(0.04, 0.03, 0, 0, -0.004, {c: LIME, rx: PI / 2, n: 16})
}
/** A spring between the body and an arm: origin at its foot, 0.3 m high. */
function spring(b) {
  const P = Array.from({length: 49}, (_, i) => [Math.cos(i * 0.785) * 0.058, 0.03 + i * 0.005, Math.sin(i * 0.785) * 0.058])
  b.bar(P, 0.012, {c: '#e8212a', n: 6, seg: 96})
  b.cyl(0.028, 0.3, 0, 0.15, 0, {c: STEEL, n: 10})
}
define_('radbug_hood', hood)
define_('radbug_shell', shell)
define_('radbug_dash', dash)
define_('radbug_wheel', wheel)
define_('radbug_steering', steering)
define_('radbug_spring', spring)
export const RADBUG = {
  wheels: [[-0.62, 0.4, 0.72], [0.62, 0.4, 0.72], [-0.62, 0.4, -0.74], [0.62, 0.4, -0.74]],
  hood: [0, 0.98, 0.34],
  dash: [0, 0.86, 0.24],
  steering: [0, 0.98, 0.12],
}
export const SCOOTER = {stem: [0, 0.3, 0.42], mirrors: [0.338, 0.95, -0.2815], dome: [0, 0.845, -0.27]}
define('ride_radbug', b => {
  shell(b)
  b.at(...RADBUG.hood, 0, hood)
  b.at(...RADBUG.dash, 0, dash)
  b.at(...RADBUG.steering, 0, () => b.at(0, 0, 0, 0, steering))
  for (const p of RADBUG.wheels) {
    b.at(...p, 0, wheel)
    b.at(p[0] * 0.62, 0.5, p[2] * 0.94, 0, spring)
  }
})
export const LIFT = mix(CYAN, ICE, 0.4)
