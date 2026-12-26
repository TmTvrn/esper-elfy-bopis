// The dig tray: a tilted timber frame full of real sand. Half freed in it lie a small rib cage whose ribs fork, a seal bone and the skull of the giant's child.
// It has three ringed sockets in a row and a jaw of three lobes. In its third socket a Snoozle is asleep, and nobody has noticed. Its tiny tracks lead across the sand to its bed.
import {Set3, T, block, slab, tube, turned, hull, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, bough, hoop, fuse, carve, lumpy} from '../../../style/pbr/sculpt.mjs'
import {TIMBER, FIXTURE, SAND, OLD_BONE, TUSK, TOOTH, EYE_GEM, BRASS, IRON, SLIDE, ROPE, BOARD, CANVAS, HAZARD, LACQUER, LEATHER, ROCK, SNOOZE} from './looks.mjs'
import {boulder, random, seal} from './rocks.mjs'
import {tooth} from './skull.mjs'
export const ready = true
const DARK_SAND = {...SAND, a: '#8a603a', c: '#a87e50'}
/** The tray's own frame: x to the right, y up the slope, z out of the sand. */
const TRAY = new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0.5646, -0.8253), new T.Vector3(0, 0.8253, 0.5646)).setPosition(-2.36, 1.47, -3.06)
const dice2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) }
const soft = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g)
  return (dice2(i, j) * (1 - a) + dice2(i + 1, j) * a) * (1 - b) + (dice2(i, j + 1) * (1 - a) + dice2(i + 1, j + 1) * a) * b
}
const dip = (u, v, cu, cv, a, b, deep, rim) => {
  // a brushed hollow with the sand that was pushed out of it lying round its edge
  const r = Math.hypot((u - cu) / a, (v - cv) / b)
  return r < 1 ? -deep * (1 - r * r) + rim * r ** 4 : rim * Math.exp(-(r - 1) * 7)
}
// the way the Snoozle came: from the lower left corner to its socket
const TRACKS = Array.from({length: 26}, (_, i) => { const k = i / 25; return [1.06 + 0.95 * k + (i % 2 ? 0.012 : -0.012), 0.1 + 0.16 * k + 0.05 * Math.sin(k * 7) + (i % 2 ? 0.014 : -0.014)] })
/** How high the sand lies. */
function sand(u, v) {
  const edge = Math.min(u, 2.6 - u, v, 1.12 - v)
  let h = 0.012 + 0.05 * (soft(u * 5 + 3, v * 5) - 0.45) + 0.026 * (soft(u * 13, v * 13 + 7) - 0.5) + 0.012 * (soft(u * 29, v * 29) - 0.5)
  h += 0.035 * Math.exp(-edge * 9)
  h += dip(u, v, 0.68, 0.62, 0.52, 0.42, 0.035, 0.03) + dip(u, v, 1.33, 0.5, 0.25, 0.25, 0.03, 0.035) + dip(u, v, 2.07, 0.62, 0.55, 0.42, 0.035, 0.02)
  h += dip(u, v, 1.66, 0.12, 0.13, 0.06, 0.02, 0.012) + dip(u, v, 2.2, 0.09, 0.2, 0.05, 0.02, 0.012) // where the chisel has been
  if (u < 0.5 && v < 0.5) h += 0.006 * Math.sin((u - v * 0.4) * 48) * (0.5 - u) * 3 // strokes of the brush
  return Math.min(0.085, h)
}
const field = (n, m, f, U = [0, 1], W = [0, 1]) => {
  const p = [], at = (i, j) => f(U[0] + ((U[1] - U[0]) * i) / n, W[0] + ((W[1] - W[0]) * j) / m)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if ((i + j) % 2) p.push(...a, ...b, ...c, ...a, ...c, ...d)
      else p.push(...a, ...b, ...d, ...b, ...c, ...d)
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
/** The three sockets of the child, all of one size: middle, and how far it leans. */
const SOCKETS = [[1.72, 0.68], [2.07, 0.735], [2.42, 0.68]]
/** The child's skull, lying on its back: a broad brow with three ringed sockets in a row, a comb of forked crests over them and a jaw of three lobes below. */
function childSkull() {
  const both = f => [f(-1), f(1)].flat(),
    ring = (u, v, w, a, b, r) => (x, y, z) => Math.hypot((Math.hypot((x - u) / a, (y - v) / b) - 1) * (a + b) * 0.5, z - w) - r
  const mass = fuse(
    0.05,
    orb([2.07, 0.67, 0.02], [0.5, 0.2, 0.085]),
    bough([[1.6, 0.56, 0.03, 0.055], [1.82, 0.5, 0.06, 0.06], [2.07, 0.52, 0.075, 0.065], [2.32, 0.5, 0.06, 0.06], [2.54, 0.56, 0.03, 0.055]]),
    // five crests that end in two prongs each
    ...[-2, -1, 0, 1, 2].flatMap(i => {
      const u = 2.07 + i * 0.19, v = 0.955 - 0.018 * i * i
      return [bough([[u - i * 0.012, v - 0.11, 0.05, 0.05], [u, v, 0.105, 0.04]]), bough([[u, v - 0.01, 0.1, 0.034], [u - 0.05, v + 0.06, 0.155, 0.026]]), bough([[u, v - 0.01, 0.1, 0.034], [u + 0.052, v + 0.05, 0.16, 0.025]])]
    }),
  )
  // the jaw: a broad tongue in the middle and two lobes that close in from the sides, each with a window
  const jaw = fuse(
    0.035,
    bough([[2.07, 0.5, 0.07, 0.07], [2.07, 0.39, 0.085, 0.085], [2.07, 0.27, 0.06, 0.07]]),
    ...both(e => [bough([[2.07 + e * 0.43, 0.54, 0.04, 0.06], [2.07 + e * 0.42, 0.4, 0.065, 0.075], [2.07 + e * 0.345, 0.27, 0.06, 0.066], [2.07 + e * 0.25, 0.225, 0.04, 0.04]])]),
  )
  const holes = [
    ...SOCKETS.map(([u, v]) => orb([u, v, 0.14], [0.122, 0.142, 0.2])),
    ...both(e => [orb([2.07 + e * 0.175, 0.535, 0.12], [0.02, 0.045, 0.06]), orb([2.07 + e * 0.395, 0.345, 0.14], [0.036, 0.042, 0.1])]),
    orb([2.07, 0.35, 0.17], [0.04, 0.046, 0.1]),
  ]
  const rims = SOCKETS.map(([u, v]) => ring(u, v, 0.1, 0.145, 0.168, 0.03))
  return sculpt(lumpy(0.004, 0.1, carve(0.016, fuse(0.022, mass, jaw, ...rims), ...holes), 2), {lo: [1.5, 0.15, -0.07], hi: [2.64, 1.08, 0.22], cell: 0.029, feel: 0.05})
}
// the small rib cage: [u, v, how high it stands out] along each rib, from the spine down
const RIBS = [
  [[0.33, 0.9, 0.05], [0.42, 0.84, 0.07], [0.41, 0.72, 0.075], [0.3, 0.63, 0.05], [0.14, 0.58, 0.0]],
  [[0.42, 0.93, 0.05], [0.53, 0.84, 0.09], [0.56, 0.68, 0.1], [0.47, 0.53, 0.07], [0.32, 0.42, 0.0]],
  [[0.53, 0.94, 0.05], [0.65, 0.84, 0.1], [0.7, 0.64, 0.115], [0.62, 0.45, 0.08], [0.45, 0.31, 0.0]],
  [[0.65, 0.93, 0.05], [0.77, 0.81, 0.1], [0.82, 0.62, 0.115], [0.79, 0.43, 0.08], [0.68, 0.27, 0.0]],
  [[0.79, 0.88, 0.05], [0.89, 0.76, 0.09], [0.93, 0.58, 0.1], [0.91, 0.42, 0.07], [0.83, 0.29, 0.0]],
  [[0.92, 0.81, 0.04], [1.0, 0.69, 0.07], [1.03, 0.55, 0.08], [1.01, 0.42, 0.05], [0.95, 0.33, 0.0]],
]
export function build() {
  const s = new Set3('tray'),
    r = random(515),
    matrix = TRAY,
    on = (u, v, w = 0) => new T.Vector3(u, v, w).applyMatrix4(TRAY).toArray(),
    put = (u, v, w, turn = [0, 0, 0]) => TRAY.clone().multiply(new T.Matrix4().makeTranslation(u, v, w)).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn, 'YXZ')))
  s.add('stone', field(60, 26, (u, v) => [u, v, sand(u, v)], [0, 2.6], [0, 1.12]), {matrix, smooth: 38, ...SAND})

  // the frame: four timbers, notched into each other, with brass corners
  const beam = (u, v, w, h, along) => s.add('wood', block(w, h, 0.17, 0.016), {matrix: put(u, v, 0.005), along, ...TIMBER})
  beam(1.3, -0.045, 2.8, 0.09, 'x')
  beam(1.3, 1.165, 2.8, 0.09, 'x')
  for (const u of [-0.047, 2.647]) beam(u, 0.56, 0.094, 1.13, 'z')
  for (const v of [0.012, 1.108]) s.add('wood', block(2.56, 0.026, 0.05, 0.008), {matrix: put(1.3, v, 0.055), along: 'x', ...TIMBER}) // the beading that keeps the sand in
  for (const u of [0.012, 2.588]) s.add('wood', block(0.026, 1.08, 0.05, 0.008), {matrix: put(u, 0.56, 0.055), along: 'z', ...TIMBER})
  for (const e of [-1, 1])
    for (const [v, k] of [[-0.045, 1], [1.165, 0.8]]) {
      const u = 1.3 + e * 1.347
      s.add('brass', block(0.13 * k, 0.106, 0.186, 0.012), {matrix: put(u + e * 0.005, v, 0.006), ...BRASS})
      s.add('brass', block(0.03, 0.108, 0.196, 0.008), {matrix: put(u - e * 0.066 * k, v, 0.006), ...BRASS})
      for (const [a, b] of [[-0.03, 0.022], [0.03, -0.022]]) s.add('brass', turned([[0.012, 0], [0.01, 0.007], [0, 0.009]], 8).rotateX(PI / 2), {matrix: put(u + a, v + b, 0.098), smooth: 60, ...BRASS})
      if (v < 0) s.add('brass', turned([[0.013, 0], [0.01, 0.007], [0, 0.009]], 8), {matrix: put(u, -0.097, 0.0, [PI, 0, 0]), smooth: 60, ...BRASS})
    }
  // the case under it: closed cheeks and back, standing on the shelf unit
  for (const x of [-2.4, 0.315]) s.add('paintedWood', slab([[2.99, 1.475], [3.99, 1.475], [3.99, 2.04]], 0.04, 0.008), {at: [x, 0, 0], turn: [0, PI / 2, 0], along: 'z', ...FIXTURE})
  s.add('paintedWood', block(2.72, 0.6, 0.04, 0.008), {at: [-1.06, 1.775, -3.99], along: 'x', ...FIXTURE})
  for (const x of [-2.2, -1.06, 0.08]) s.add('wood', block(0.07, 0.62, 0.03, 0.008), {at: [x, 1.785, -4.02], along: 'y', ...TIMBER})
  s.add('wood', block(2.62, 0.02, 1.14, 0.006), {matrix: put(1.3, 0.56, -0.066, [PI / 2, 0, 0]), along: 'x', ...TIMBER})

  // the rib cage and its little spine
  RIBS.forEach((rib, i) => {
    const k = 0.9 + 0.1 * Math.sin(i * 2)
    s.add('bone', tube(rib, q => (0.034 - 0.012 * q + (q < 0.08 ? 0.008 : 0) + (q > 0.93 ? -0.006 : 0)) * k, {n: 8, steps: 13}), {matrix, smooth: 55, ...TUSK})
    const [a, b] = [rib[2], rib[4]] // the second branch
    s.add('bone', tube([rib[3], [(rib[3][0] + b[0]) / 2 + 0.05, (rib[3][1] + b[1]) / 2 - 0.03, 0.05], [b[0] + 0.105, b[1] - 0.03, 0.0]], q => 0.023 - 0.009 * q, {n: 6, steps: 5}), {matrix, smooth: 55, ...TUSK})
  })
  s.add('bone', sculpt(lumpy(0.003, 0.05, fuse(0.02, ...RIBS.flatMap(([[u, v]], i) => [orb([u - 0.01, v + 0.005, 0.035], [0.05, 0.038, 0.042]), orb([u + 0.012, v + 0.045, 0.045], [0.022, 0.03, 0.03])]), bough(RIBS.map(([[u, v]]) => [u, v, 0.02, 0.022]))), 4), {lo: [0.24, 0.72, -0.04], hi: [1.02, 1.04, 0.12], cell: 0.026, feel: 0.04}), {matrix, smooth: 42, ...OLD_BONE.plain})

  // the seal bone: three plain lobes round a ring, half out of its bed
  s.add('bone', seal(0.185, 36, 0.36, 0.35), {matrix: put(1.3, 0.52, -0.002, [0.12, 0.1, 0.12]), smooth: 34, ...OLD_BONE.plain})

  // the child's skull
  s.add('bone', childSkull(), {matrix, smooth: 42, ...OLD_BONE.plain})
  // blunt teeth in the two gaps between the lobes
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) s.add('ivory', tooth(0.022, 0.08 - 0.01 * Math.abs(i - 1), 0.022), {matrix: put(2.07 + e * (0.155 + 0.06 * i), 0.455, 0.075, [0.2, 0, e * 0.06 * (i - 1)]), ...TOOTH})
  const gem = []
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; gem.push([0.118 * Math.cos(a), 0.138 * Math.sin(a), 0], [0.068 * Math.cos(a + 0.39), 0.08 * Math.sin(a + 0.39), 0.05], [0.05 * Math.cos(a), 0.05 * Math.sin(a), -0.04]) }
  s.add('crystal', hull(gem), {matrix: put(...SOCKETS[0], 0.055), ...EYE_GEM})
  // the other two sockets are empty and dark. In the middle one a splinter of green is left
  for (const [u, v] of SOCKETS.slice(1)) s.add('vinyl', turned([[0.136, 0.02], [0.1, 0.0], [0, 0.0]], 16).rotateX(PI / 2), {matrix: put(u, v, 0.022).multiply(new T.Matrix4().makeScale(1, 1.15, 1)), smooth: 60, ...LEATHER, coat: 0, rough: 0.8, wear: 0})
  s.add('crystal', hull([[-0.03, 0, 0], [0.03, 0.012, 0], [0.02, -0.03, 0], [-0.015, 0.03, 0.0], [0.004, 0, 0.05], [-0.01, 0.006, 0.045]]), {matrix: put(SOCKETS[1][0] + 0.045, SOCKETS[1][1] - 0.065, 0.022, [0.3, 0.2, 0]), ...EYE_GEM})

  // stones that came out of the sand
  for (const [u, v, q, look] of [[1.27, 0.99, 0.1, 'plum'], [0.12, 0.74, 0.1, 'pale'], [0.16, 0.6, 0.07, 'plum'], [0.1, 0.33, 0.075, 'plum'], [0.11, 0.1, 0.11, 'pale'], [0.24, 0.08, 0.055, 'plum'], [1.05, 0.13, 0.095, 'plum'], [1.12, 0.17, 0.05, 'pale'], [2.52, 0.12, 0.09, 'plum'], [1.52, 0.09, 0.045, 'pale'], [1.5, 0.86, 0.05, 'plum'], [0.62, 0.12, 0.05, 'plum'], [0.7, 0.09, 0.035, 'pale'], [1.47, 0.22, 0.045, 'plum'], [2.55, 1.02, 0.05, 'plum'], [1.08, 0.72, 0.04, 'plum']])
    s.add('stone', boulder(q, q * 0.8, q * 0.7, Math.round(u * 100)), {matrix: put(u, v, sand(u, v) + q * 0.12, [0, 0, u * 9]), ...ROCK[look]})
  for (let i = 0; i < 48; i++) {
    const u = 0.06 + 2.48 * r(), v = 0.05 + 1.02 * r(), q = 0.012 + 0.016 * r()
    s.add('stone', new T.TetrahedronGeometry(q, 0), {matrix: put(u, v, sand(u, v) + q * 0.2, [r() * 6, r() * 6, 0]), ...(i % 3 ? DARK_SAND : ROCK.pale)})
  }
  // the tracks of the Snoozle: pairs of small dents, drawn as dark sand
  for (const [u, v] of TRACKS) s.add('stone', turned([[0.0125, 0], [0.009, -0.0025], [0, -0.003]], 8).rotateX(PI / 2), {matrix: put(u, v, sand(u, v) + 0.0065).multiply(new T.Matrix4().makeScale(0.75, 1.2, 1)), smooth: 60, ...DARK_SAND})

  // the string grid on its pegs
  const PEG = [[0.1, 1.0], [0.42, 1.03], [0.98, 1.05], [1.47, 1.03], [2.5, 1.03], [0.3, 0.15], [0.63, 0.13], [1.2, 0.1], [1.6, 0.2]].map(([u, v]) => [u, v, sand(u, v)])
  for (const [u, v, w] of PEG) {
    const [x, y, z] = on(u, v, w)
    s.add('wood', turned([[0.004, -0.03], [0.0085, 0.0], [0.0085, 0.092], [0.011, 0.095], [0.009, 0.108], [0, 0.11]], 7), {at: [x, y, z], turn: [0.1, u, 0.06 * Math.sin(u * 9)], smooth: 50, along: 'y', ...BOARD})
  }
  const cord = (a, b, sag = 0.012) => {
    const [p, q] = [a, b].map(([u, v, w]) => { const o = on(u, v, w); return [o[0], o[1] + 0.082, o[2]] })
    s.add('rope', tube([0, 0.25, 0.5, 0.75, 1].map(k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - sag * 4 * k * (1 - k), p[2] + (q[2] - p[2]) * k]), 0.0036, {n: 4, steps: 8}), {smooth: 60, a: '#f0e2c4', b: '#a88a5c', c: '#fff6e0'})
  }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 7], [3, 8], [5, 6], [6, 7], [7, 8]]) cord(PEG[a], PEG[b])
  cord([0.2, 0.55, 0.03], [1.534, 0.62, 0.03], 0.008)

  // five pennants: brass poles, tin and cloth
  const pennant = (u, v, w, h, long, look) => {
    const [x, y, z] = on(u, v, w), R = h > 0.2 ? 0.0085 : 0.006
    s.add('brass', turned([[R, -0.04], [R, h], [R * 1.7, h + 0.004], [R * 1.2, h + 0.016], [0, h + 0.022]], 7), {at: [x, y, z], smooth: 50, ...BRASS})
    const H = long * 0.52,
      g = field(6, 2, (a, b) => [a * long, (b - 0.5) * H * (1 - a * 0.97) - 0.06 * long * a, 0.05 * long * Math.sin(a * 5 + u * 3)]),
      red = look === 'red',
      at = [x + R * 0.6, y + h - H * 0.55, z]
    s.add('cloth', g, {at, turn: [0, 0.12, 0], smooth: 60, ...(red ? CANVAS : {...CANVAS, a: '#f2b41c', b: '#a86410', c: '#ffe890'}), k: [160, 0, 0.5], side: 'both', wear: 0.2})
    if (long > 0.12) s.add('rope', tube([[at[0], at[1] + H / 2 + 0.004, z], [at[0], at[1] - H / 2 - 0.004, z]], 0.006, {n: 4, steps: 1}), {smooth: 60, a: '#f0e2c4', b: '#a88a5c', c: '#fff6e0'})
  }
  pennant(0.1, 1.165, 0.09, 0.24, 0.14, 'red')
  pennant(0.74, 1.165, 0.09, 0.32, 0.2, 'yellow')
  pennant(1.78, 1.165, 0.09, 0.22, 0.14, 'red')
  pennant(0.98, 0.98, 0.03, 0.2, 0.11, 'yellow')
  pennant(0.14, 0.45, 0.03, 0.14, 0.075, 'red')

  // the big brush, laid across the front lip
  {
    const a = new T.Vector3(-1.6, 1.592, -2.99), b = new T.Vector3(-0.72, 1.572, -2.965),
      m = new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new T.Vector3(1, 1, 1)),
      flat = new T.Matrix4().makeScale(1, 1, 0.62)
    s.add('paintedWood', turned([[0, 0.88], [0.022, 0.878], [0.03, 0.865], [0.031, 0.84], [0.027, 0.7], [0.022, 0.52], [0.024, 0.42], [0.03, 0.375], [0.03, 0.36]], 12), {matrix: m, smooth: 50, along: 'uv', ...LACQUER})
    s.add('brass', turned([[0.03, 0.385], [0.036, 0.38], [0.036, 0.362], [0.031, 0.358], [0.031, 0.348], [0.038, 0.344], [0.038, 0.322], [0.034, 0.316]].reverse(), 14), {matrix: m, smooth: 40, ...BRASS})
    s.add('steel', turned([[0.066, 0.2], [0.069, 0.206], [0.066, 0.215], [0.064, 0.24], [0.066, 0.25], [0.06, 0.262], [0.038, 0.32]], 16), {matrix: m.clone().multiply(flat), smooth: 50, ...IRON})
    s.add('wood', turned([[0, 0.02], [0.05, 0.03], [0.07, 0.1], [0.064, 0.205]], 12), {matrix: m.clone().multiply(flat), along: 'x', ...BOARD, a: '#e2c890', b: '#8a6232', c: '#fff0c8', wear: 0})
    for (let i = 0; i < 64; i++) {
      const t = i * 2.4, q = Math.sqrt((i + 0.5) / 64) * 0.062, k = 1.18 + 0.16 * r(), c = Math.cos(t) * q, d = Math.sin(t) * q * 0.62
      s.add('wood', tube([[c, 0.21, d], [c * 1.15, 0.12, d * 1.15], [c * k, -0.012 + 0.03 * r() + q * 0.35, d * k - 0.012 * r()]], h => 0.0085 - 0.0055 * h, {n: 3, steps: 2}), {matrix: m, along: 'x', ...BOARD, a: '#e2c890', b: '#8a6232', c: '#fff0c8', wear: 0})
    }
  }
  // the chisel, left in the sand
  {
    const a = new T.Vector3(...on(1.98, 0.06, 0.045)), b = new T.Vector3(...on(2.4, 0.12, 0.07)), L = a.distanceTo(b),
      m = new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new T.Vector3(1, 1, 1))
    s.add('steel', hull([[-0.03, 0, 0.004], [0.03, 0, 0.004], [-0.03, 0.03, -0.008], [0.03, 0.03, -0.008], [-0.026, 0.2, -0.008], [0.026, 0.2, -0.008], [-0.026, 0.2, 0.01], [0.026, 0.2, 0.01], [-0.03, 0.03, 0.01], [0.03, 0.03, 0.01]]), {matrix: m, along: 'x', ...SLIDE})
    s.add('brass', turned([[0.02, 0.19], [0.03, 0.195], [0.03, 0.222], [0.02, 0.228]], 12), {matrix: m, smooth: 40, ...BRASS})
    s.add('steel', turned([[0.02, 0.222], [0.021, 0.24], [0.025, L - 0.05], [0.03, L - 0.045], [0.031, L - 0.01], [0.026, L], [0, L]], 8), {matrix: m, along: 'x', ...SLIDE})
  }
  // a wine-red cloth with golden stitches, thrown over the lip
  {
    const at = (a, b) => {
      // a across, b from the sand over the timber and down
      const u = 0.62 + 0.5 * a, wide = 0.012 * Math.sin(a * 9 + 1) + 0.008 * Math.sin(a * 21)
      if (b < 0.36) { const k = b / 0.36; const o = on(u + 0.02 * (1 - k), 0.05 - 0.155 * k, 0.1 + 0.012 * Math.sin(k * PI) + wide * 0.4); return o }
      const k = (b - 0.36) / 0.64, o = on(u, -0.105, 0.1 + wide * 0.4), drop = 0.27 * (1 - 0.72 * Math.abs(a - 0.24) / 0.76)
      return [o[0] - 0.05 * k * (a - 0.3), o[1] - drop * k, o[2] + 0.02 * Math.sin(Math.min(1, k * 3) * PI * 0.5) + wide * k * 1.6]
    }
    s.add('cloth', field(16, 12, at), {smooth: 60, side: 'both', a: '#e83460', b: '#7a1234', c: '#ff88a0', k: [150, 0, 0.3], wear: 0.25})
    const GOLD = {a: '#e8b050', b: '#8a5620', c: '#ffe0a0'}
    const seam = f => { for (let i = 0; i < 26; i++) { const p = f((i + 0.15) / 26), q = f((i + 0.75) / 26); s.add('rope', tube([p, q].map(o => [o[0], o[1] + 0.003, o[2] + 0.004]), 0.0032, {n: 4, steps: 1}), {smooth: 60, ...GOLD}) } }
    seam(k => at(k, 0.94))
    seam(k => at(0.06, k))
    seam(k => at(0.94, k))
  }

  // the sleeper in the third socket
  const HOME = on(2.42, 0.675, 0.085), into = 'snoozle', bed = s.part(into, HOME),
    lie = TRAY.clone().setPosition(0, 0, 0).multiply(new T.Matrix4().makeRotationX(0.6)).multiply(new T.Matrix4().makeScale(0.86, 0.86, 0.86)) // turned to the guest
  const HEAD = [-0.095, -0.012, 0.055],
    bean = fuse(0.06, orb(HEAD, [0.08, 0.07, 0.068]), orb([0.035, 0.012, 0.06], [0.108, 0.085, 0.075]), orb([0.135, -0.022, 0.035], [0.052, 0.042, 0.036])),
    soft_ = {matrix: lie, into, smooth: 70}
  s.add('velvet', sculpt(bean, {lo: [-0.22, -0.13, -0.05], hi: [0.23, 0.14, 0.17], cell: 0.021}), {...soft_, ...SNOOZE.plum})
  // its stripes lie over the back only and run out to points
  for (const [c, w, lean] of [[-0.022, 0.018, 0.25], [0.045, 0.026, -0.05], [0.115, 0.015, -0.4]]) s.add('velvet', sculpt((x, y, z) => Math.max(bean(x, y, z) - 0.0045, Math.abs(x - c - lean * y) - w * Math.min(1, Math.max(0, (y + 0.055) / 0.07))), {lo: [c - 0.075, -0.075, -0.04], hi: [c + 0.07, 0.125, 0.165], cell: 0.014}), {...soft_, ...SNOOZE.stripe})
  const onHead = (x, y, up = 0.001) => [HEAD[0] + x, HEAD[1] + y, HEAD[2] + 0.068 * Math.sqrt(Math.max(0, 1 - (x / 0.08) ** 2 - (y / 0.07) ** 2)) + up],
    face = (x, y, z) => [HEAD[0] + x, HEAD[1] + y, HEAD[2] + z]
  for (const x of [-0.036, 0.016]) s.add('vinyl', tube([-1, -0.4, 0.4, 1].map(k => onHead(x + k * 0.013, 0.0 + 0.007 * k * k)), 0.0034, {n: 5, steps: 6}), {matrix: lie, into, ...LEATHER}) // two closed eyes
  s.add('vinyl', tube([-1, -0.3, 0.4, 1].map(k => onHead(-0.012 + k * 0.011, -0.029 + 0.005 * k * k)), 0.0028, {n: 5, steps: 6}), {matrix: lie, into, ...LEATHER})
  for (const x of [-0.05, 0.03]) s.add('velvet', ball(0.0085, 1), {matrix: lie.clone().multiply(new T.Matrix4().makeTranslation(...onHead(x, -0.02, -0.004))), into, smooth: 70, ...SNOOZE.stripe}) // warm cheeks
  for (const x of [-0.03, 0.014]) {
    const tip = face(x * 1.9 - 0.01, 0.105, 0.05)
    s.add('velvet', tube([face(x, 0.045, 0.02), face(x * 1.5, 0.085, 0.036), tip], 0.0055, {n: 5, steps: 5}), {matrix: lie, into, smooth: 70, ...SNOOZE.plum})
    s.add('velvet', ball(0.012, 1), {matrix: lie.clone().multiply(new T.Matrix4().makeTranslation(...tip)), into, smooth: 70, ...SNOOZE.stripe})
  }
  const drop = new T.Vector3(...onHead(-0.012, -0.034)).applyMatrix4(lie).add(new T.Vector3(...HOME)),
    bubble = s.part('bubble', drop.toArray())
  s.add('glass', ball(0.026, 2), {at: [-0.018, 0.0, 0.018], into: 'bubble', smooth: 70, a: '#c8e8ff', k: [0.35]})
  return {
    group: s.finish(),
    tick: t => {
      const breath = Math.sin(t * 1.4)
      bed.scale.setScalar(1 + 0.012 * breath)
      const k = (t + 4) % 9 // it grows with every breath, and pops
      bubble.scale.setScalar(k < 8.4 ? 0.55 + 0.055 * k + 0.08 * breath : 0.001)
    },
  }
}
