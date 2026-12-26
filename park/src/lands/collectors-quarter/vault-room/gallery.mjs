// The rear gallery: the deck over the stocked shelf, seven turned pedestals that swell out over its edge, a brass hoop behind each figure,
// and flat brass rays behind the hero.
import {Set3, block, turned, tube, slab, ring, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, mold, stud, spark} from './parts.mjs'
export const ready = true
const {WINE, NIGHT, TIMBER, CLEAR, RED, BAYS, DECK} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}
/** Where figure i stands: its feet and how large it is made. */
export const stand = i => (i === 3 ? {at: [1.5, 2.36, -6.6], tall: 2.0} : {at: [BAYS[i], 2.46, -6.75], tall: [1.35, 1.35, 1.45, 0, 1.4, 1.35, 1.2][i]})
const Z = -6.75,
  FLAT = 0.75, // pedestals are flat from front to back
  LOW = 2.1 // their drums hang down over the edge of the deck

function pedestal(s, i) {
  const x = BAYS[i],
    r = i === 3 ? 0.8 : 0.52,
    top = stand(i).at[1],
    h = top - LOW,
    n = i === 3 ? 34 : 24,
    arc = PI * 1.24,
    half = {arc, start: -arc / 2},
    o = {at: [x, LOW, Z], size: [1, 1, FLAT]},
    y = [0, 0.05, 0.05 + (h - 0.05) * 0.4, 0.05 + (h - 0.05) * 0.62].map(v => v) // foot, wall, step, cap
  // foot: a rolled brass ring that carries the drum, closed below
  s.add('brass', turned([[0, 0.004], [r * 0.9, 0.004], [r * 0.93, 0], [r * 1.0, 0.004], [r * 1.02, 0.018], [r * 1.0, 0.034], [r * 0.965, 0.042], [r * 0.965, 0.056]], n, half), {...o, ...OLD_BRASS})
  // the wine-colored drum, and a second one stepping in
  s.add('enamel', turned([[r * 0.955, y[1]], [r * 0.955, y[2]], [r * 0.93, y[2] + 0.012], [r * 0.89, y[2] + 0.014], [r * 0.89, y[3]]], n, half), {...o, smooth: 35, ...WINE, gloss: 0.6})
  s.add('brass', turned([[r * 0.95, y[2] - 0.012], [r * 0.985, y[2] - 0.006], [r * 0.985, y[2] + 0.008], [r * 0.93, y[2] + 0.018]], n, half), {...o, ...BRASS})
  // the cap: rolled, stepped, worn flat where they stand
  const c = h - y[3]
  s.add('brass', turned([[r * 0.88, y[3] - 0.012], [r * 0.93, y[3] - 0.008], [r * 0.95, y[3] + c * 0.12], [r * 0.93, y[3] + c * 0.26], [r * 0.9, y[3] + c * 0.32], [r * 0.905, y[3] + c * 0.4], [r * 0.89, y[3] + c * 0.62], [r * 0.85, y[3] + c * 0.8], [r * 0.82, y[3] + c * 0.84], [r * 0.82, y[3] + c * 0.95], [r * 0.805, h]], n, half), {...o, ...BRASS})
  s.add('brass', turned([[r * 0.805, h], [r * 0.74, h], [r * 0.735, h - 0.006], [r * 0.7, h - 0.006], [r * 0.695, h], [0, h]], n + 6), {...o, ...OLD_BRASS})
  // beads round the drum, a blank plaque in the middle; one of them has lost a screw and hangs
  const at = (a, k, up) => [x + r * k * Math.sin(a), LOW + up, Z + r * k * FLAT * Math.cos(a)],
    turn = a => [0, Math.atan2(Math.sin(a) * FLAT, Math.cos(a)), 0]
  for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) s.add('brass', stud(0.014, 0.012), {at: at(k * 0.26, 0.952, (y[1] + y[2]) / 2 + 0.006), turn: [PI / 2, turn(k * 0.26)[1], 0], ...BRASS})
  const w = i === 3 ? 0.17 : 0.12,
    v = (y[2] - y[1]) * 0.34,
    tilt = i === 4 ? -0.22 : 0,
    p = {at: at(0, 0.955, (y[1] + y[2]) / 2 + 0.004 - (tilt ? 0.02 : 0)), turn: [0, 0, tilt]}
  s.add('brass', slab([[-w, -v * 0.6], [-w * 0.92, -v], [w * 0.92, -v], [w, -v * 0.6], [w, v * 0.6], [w * 0.92, v], [-w * 0.92, v], [-w, v * 0.6]], 0.014, 0.005), {...p, ...BRASS})
  s.add('enamel', slab([[-w * 0.8, -v * 0.6], [w * 0.8, -v * 0.6], [w * 0.8, v * 0.6], [-w * 0.8, v * 0.6]], 0.003, 0.001), {...p, at: [p.at[0], p.at[1], p.at[2] + 0.013], smooth: 35, ...NIGHT})
  for (const q of tilt ? [-1] : [-1, 1]) s.add('brass', stud(0.008, 0.006), {at: [p.at[0] + q * w * 0.9, p.at[1], p.at[2] + 0.013], turn: [PI / 2, 0, 0], ...OLD_BRASS})
}
/** The hoop behind a figure: a tall oval of two bars with thin glass in it, standing on a clamp. */
function hoop(s, i) {
  const x = BAYS[i],
    z = -7.0,
    [rx, ry] = [0.43, 0.62],
    y = 3.06,
    oval = (k, n = 32) => Array.from({length: n + 1}, (_, j) => [x + rx * k * Math.sin((j / n) * TAU), y + ry * (1 + (k - 1) * 0.7) * Math.cos((j / n) * TAU), z]),
    P = oval(1)
  s.add('brass', sweep([[-0.026, -0.012], [-0.014, -0.028], [0.014, -0.028], [0.03, -0.01], [0.03, 0.012], [0.016, 0.03], [-0.008, 0.032], [-0.026, 0.016]], P.slice(0, -1).map((p, j) => {
    const a = (j / 32) * TAU,
      u = [Math.sin(a) * ry, Math.cos(a) * rx],
      l = Math.hypot(...u)
    return {at: p, u: [u[0] / l, u[1] / l, 0], v: [0, 0, 1]}
  }), {closed: true}), BRASS)
  s.add('brass', tube(oval(0.9), 0.008, {n: 4, straight: true}), OLD_BRASS)
  const pane = new T.Shape(oval(0.96, 28).slice(0, -1).map(([a, b]) => new T.Vector2(a, b)))
  s.add('glass', new T.ShapeGeometry(pane).translate(0, 0, z), {...CLEAR, k: [0.035], gloss: 0.08}) // little gloss: seven lamps hang right before it
  for (const a of [-1.25, 1.25, -2.2, 2.2]) s.add('brass', turned([[0.034, 0], [0.034, 0.03], [0.024, 0.04], [0, 0.044]], 8), {at: [x + rx * 0.98 * Math.sin(a), y + ry * 0.98 * Math.cos(a), z + 0.01], turn: [PI / 2, 0, 0], ...OLD_BRASS})
  s.add('brass', spark(0.075, 0.03), {at: [x, y + ry + 0.012, z + 0.02], ...BRASS})
  s.add('brass', slab([[-0.12, 0], [0.12, 0], [0.12, 0.05], [0.05, 0.08], [0.04, 0.2], [-0.04, 0.2], [-0.05, 0.08], [-0.12, 0.05]], 0.07, 0.012), {at: [x, DECK, z - 0.035], ...OLD_BRASS})
}
/** The sun behind the hero: blades of beaten brass, long and short, around a ring. The upper ones end under the cornice. */
function sun(s) {
  const [x, y, z] = [1.5, 3.02, -7.02],
    n = 22
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU,
      long = i % 2 === 0,
      up = Math.cos(a),
      room = up > 0 ? 0.6 / up : 0.72 / -up,
      l = Math.min(long ? 1.12 : 0.84, room * (long ? 1 : 0.94)),
      w = long ? 0.115 : 0.085,
      k = [0, 0, 0.045]
    const [p, q, e, m] = [[-w * 0.5, 0.24, 0], [w * 0.5, 0.24, 0], [0, l, 0], [0, 0.24, k[2]]],
      [b, c] = [[-w, l * 0.62, 0], [w, l * 0.62, 0]],
      f = [0, l * 0.62, k[2]],
      tri = [p, m, b, m, f, b, b, f, e, m, q, c, m, c, f, f, c, e].flat()
    s.add(long ? 'enamel' : 'brass', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tri.map((v, j) => v), 3)), {at: [x, y, z - (long ? 0 : 0.018)], turn: [0, 0, -a], ...(long ? {a: '#d8942a', b: '#5a3010', c: '#a86a18', wear: 0.3, rough: 0.18, gloss: 0.9} : {...looks.OLD_BRASS, smooth: 35})})
  }
  s.add('lamp', ring(0.4, 0.02, {n: 40, m: 6}), {at: [x, y, z + 0.06], a: '#ffb040', c: '#ffe6a8', k: [1.2, 0, 0, 1]}) // the light that stands behind him
  s.add('brass', ring(0.5, 0.028, {n: 44, m: 8}), {at: [x, y, z + 0.035], ...BRASS})
  s.add('brass', turned([[0.3, 0], [0.3, 0.03], [0.26, 0.05], [0, 0.05]], 28), {at: [x, y, z], turn: [PI / 2, 0, 0], ...OLD_BRASS})
  for (let i = 0; i < 11; i++) s.add('brass', stud(0.018, 0.014), {at: [x + 0.5 * Math.sin((i / 11) * TAU + 0.14), y + 0.5 * Math.cos((i / 11) * TAU + 0.14), z + 0.058], turn: [PI / 2, 0, 0], ...OLD_BRASS})
}
function deck(s) {
  const [a, b] = [-2.78, 5.78],
    front = -6.55
  s.add('wood', block(b - a, 0.05, 0.72, 0.006), {at: [1.5, DECK - 0.026, -6.92], ...TIMBER})
  s.add('enamel', block(b - a, 0.13, 0.7, 0.006), {at: [1.5, 2.19, -6.925], smooth: 35, ...WINE, gloss: 0.6})
  s.add('brass', mold([[-0.06, 0], [0, 0], [0.014, 0.008], [0.022, 0.024], [0.016, 0.042], [0, 0.05], [-0.06, 0.05]], [a - 0.01, 2.238, front - 0.02], [b + 0.01, 2.238, front - 0.02]), BRASS)
  s.add('brass', mold([[-0.06, 0], [0.004, 0], [0.012, 0.01], [0.004, 0.022], [-0.06, 0.022]], [a - 0.01, 2.116, front - 0.02], [b + 0.01, 2.116, front - 0.02]), OLD_BRASS)
  // small frames, some with a red plate, most dark: names of stars that have moved on
  let k = 0
  for (let x = a + 0.07; x < b - 0.05; x += 0.118, k++) {
    if (BAYS.some((c, i) => Math.abs(x - c) < (i === 3 ? 0.68 : 0.42))) continue
    s.add('brass', slab([[-0.047, -0.042], [0.047, -0.042], [0.047, 0.042], [-0.047, 0.042]], 0.012, 0.004, {holes: [[[-0.034, -0.029], [-0.034, 0.029], [0.034, 0.029], [0.034, -0.029]]]}), {at: [x, 2.187, front - 0.026], ...OLD_BRASS})
    s.add('enamel', slab([[-0.035, -0.03], [0.035, -0.03], [0.035, 0.03], [-0.035, 0.03]], 0.004, 0.001), {at: [x, 2.187, front - 0.027], smooth: 35, ...(k % 3 ? NIGHT : RED)})
  }
  for (const q of [a, b]) {
    s.add('brass', block(0.05, 0.2, 0.76, 0.012), {at: [q, 2.2, -6.93], ...OLD_BRASS})
    s.add('brass', spark(0.07, 0.012), {at: [q + (q < 0 ? -0.025 : 0.025), 2.2, -6.75], turn: [0, q < 0 ? -PI / 2 : PI / 2, 0], ...BRASS})
  }
}
export function build() {
  const s = new Set3('gallery')
  deck(s)
  BAYS.forEach((_, i) => {
    pedestal(s, i)
    if (i !== 3) hoop(s, i)
  })
  sun(s)
  return {group: s.finish()}
}
