// The two shelves that hold the goods: oak boards with brass edges, lamps under the hood, and on the long one a ridge of grown rock.
import {Set3, T, V, block, slab, turned, tube, ball, hull, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, WALNUT, PLUM, ROCK, MARBLE, LILAC, cry} from './looks.mjs'
import {ray, rivet, star, button, toward, sheet, fringe} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
const some = i => { const v = sin(i * 61.7 + 8.3) * 43758.5; return v - Math.floor(v) }

export function build() {
  const s = new Set3('racks')
  long(s)
  middle(s)
  ridge(s)
  horn(s)
  emblem(s)
  vines(s)
  return {group: s.finish()}
}
/** The shelf on the right, open to the aisle at x 3.54. */
function long(s) {
  const Z0 = -7.5, Z1 = 0.5, L = Z1 - Z0, m = (Z0 + Z1) / 2, X = 3.55, B = 4.12
  s.add('wood', block(0.05, 2.1, L, 0.008), {at: [B, 1.05, m], along: 'z', ...WALNUT, a: '#4c2c3c'})
  for (const [y, h] of [[0.075, 0.05], [0.525, 0.045], [0.975, 0.045], [1.43, 0.045]]) {
    s.add('wood', block(B - X, h, L, 0.006), {at: [(B + X) / 2, y, m], along: 'z', ...OAK})
    s.add('brass', block(0.02, h + 0.012, L, 0.005), {at: [X, y, m], ...GOLD})
  }
  s.add('stone', block(0.5, 0.06, L, 0.008), {at: [3.84, 0.03, m], ...LILAC, a: '#4a3c58'})
  // posts that split it into bays, each with a foot, two rolls and a head
  const n = 5
  for (let i = 0; i <= n; i++) {
    const z = Z0 + 0.03 + (i / n) * (L - 0.06), end = i === 0 || i === n
    if (end) s.add('wood', block(B - X, 2.05, 0.05, 0.01), {at: [(B + X) / 2, 1.02, z], along: 'y', ...OAK})
    s.add('brass', turned([[0.055, 0], [0.058, 0.06], [0.04, 0.09], [0.048, 0.12], [0.03, 0.15], [0.027, 0.98], [0.042, 1.0], [0.042, 1.04], [0.027, 1.06], [0.026, 1.92], [0.045, 1.96], [0.036, 1.99], [0.05, 2.03], [0, 2.03]], 14), {at: [X - 0.03, 0, z], smooth: 35, ...RICH})
  }
  // the hood with its lamps
  s.add('wood', block(0.72, 0.075, L + 0.12, 0.012), {at: [3.82, 2.07, m], along: 'z', ...WALNUT})
  s.add('brass', block(0.05, 0.13, L + 0.14, 0.014), {at: [3.45, 2.09, m], ...GOLD})
  s.add('brass', block(0.075, 0.03, L + 0.16, 0.01), {at: [3.445, 2.165, m], ...RICH})
  s.add('brass', block(0.7, 0.13, 0.05, 0.014), {at: [3.8, 2.09, Z1 + 0.07], ...GOLD})
  for (let i = 0; i < 12; i++) button(s, {at: [3.6, 2.03, Z0 + ((i + 0.5) / 12) * L], turn: [PI, 0, 0]}, 0.075, 1.4)
  for (let i = 0; i < 26; i++) s.add('brass', rivet(0.013), {at: [3.422, 2.09, Z0 + ((i + 0.5) / 26) * L], turn: [0, -PI / 2, 0], ...RICH})
  // crests along the front: slate in brass, some worn away
  for (let i = 0; i < 6; i++) {
    const z = Z0 + 0.55 + i * 1.32, w = 0.5, h = i % 2 ? 0.24 : 0.17, line = Array.from({length: 13}, (_, k) => { const u = k / 12; return [-w + 2 * w * u, 0.02 + h * sin(u * PI) ** (i % 2 ? 2.2 : 0.8)] }), at = {at: [3.5, 2.17, z], turn: [0, -PI / 2, 0]}
    s.add('stone', slab([[w, 0], ...line.slice().reverse(), [-w, 0]].reverse(), 0.03, 0.006), {...at, ...ROCK, a: '#3e4a68'})
    s.add('brass', tube(line.map(([x, y]) => [x, y, 0.018]), 0.014, {n: 6, steps: 24}), {...at, smooth: 40, ...RICH})
  }
  // a runner of plum velvet over the end, with the sign of the Choir
  const cloth = sheet((u, v) => [3.62 + 0.42 * u, 1.98 - 1.25 * v + (Math.abs(u - 0.5) - 0.5) * 0.22 * v, Z1 + 0.05 + 0.02 * sin(u * 9 + v * 2) * v], 14, 12)
  s.add('velvet', cloth, {side: 'both', smooth: 60, ...PLUM})
  s.add('cloth', fringe(Array.from({length: 7}, (_, i) => { const u = i / 6; return [3.62 + 0.42 * u, 0.73 + (Math.abs(u - 0.5) - 0.5) * 0.22, Z1 + 0.055 + 0.02 * sin(u * 9 + 2)] }), 0.08, 0.018), {a: '#d09a3c', b: '#5a3208', c: '#ffe090'})
  s.add('brass', ray(0.15), {at: [3.83, 1.45, Z1 + 0.085], ...RICH})
}
/** The shelf in the middle, open on both sides. */
function middle(s) {
  const Z0 = -7.22, Z1 = -4.26, L = Z1 - Z0, m = (Z0 + Z1) / 2, X = -0.25, w = 0.47
  s.add('wood', block(0.04, 1.5, L, 0.006), {at: [X, 0.75, m], along: 'z', ...WALNUT})
  for (const y of [0.075, 0.43, 0.78]) {
    s.add('wood', block(2 * w - 0.02, 0.045, L, 0.006), {at: [X, y, m], along: 'z', ...OAK})
    for (const d of [-1, 1]) s.add('brass', block(0.02, 0.056, L, 0.005), {at: [X + d * (w - 0.01), y, m], ...GOLD})
  }
  for (const z of [Z0, m, Z1]) {
    if (z !== m) s.add('wood', block(2 * w, 1.46, 0.05, 0.01), {at: [X, 0.73, z], along: 'y', ...OAK})
    for (const d of [-1, 1]) s.add('brass', turned([[0.045, 0], [0.045, 0.06], [0.025, 0.1], [0.024, 1.36], [0.04, 1.4], [0.04, 1.44], [0, 1.44]], 12), {at: [X + d * (w + 0.005), 0, z], smooth: 35, ...RICH})
  }
  s.add('stone', block(2 * w + 0.12, 0.07, L + 0.18, 0.016), {at: [X, 1.515, m], ...MARBLE, a: '#8a7890'})
  s.add('brass', block(2 * w + 0.15, 0.035, L + 0.21, 0.01), {at: [X, 1.46, m], ...GOLD})
}
/** Rock that grew behind the shelf, as high as a door, with crystals and moss in its folds. */
function ridge(s) {
  const lump = (x, y, z, r, i, look = {}, h = 1) => s.add('stone', hull(Array.from({length: 13}, (_, k) => { const a = some(i * 13 + k) * TAU, b = Math.acos(2 * some(i * 7 + k * 3) - 1), q = r * (0.8 + 0.35 * some(i * 3 + k)); return [q * 0.62 * sin(b) * cos(a), q * h * cos(b), q * sin(b) * sin(a)] })), {at: [x, y, z], ...ROCK, a: ['#4c4258', '#5a4e66', '#403850'][i % 3], ...look})
  const top = z => 3.0 + 1.05 * Math.max(0, sin(((z + 7.2) / 5.9) * PI)) ** 0.7 + 0.25 * sin(z * 2.3)
  let i = 0
  for (let z = -7.1; z < -1.3; z += 0.42) for (let y = 2.3; y < top(z); y += 0.52) lump(4.42 + 0.16 * some(i + 5), y, z + 0.2 * (some(i) - 0.5), 0.44, i++, {}, 0.85)
  // a terrace in front, low, to stand things on
  for (let z = -7.0; z < -1.2; z += 0.5) lump(4.02, 2.2, z, 0.36, i++, {a: '#544a60'}, 0.45)
  const cluster = (x, y, z, n, R, k, c = 'blush') => { for (let j = 0; j < n; j++) { const q = some(k + j * 5), a = (j / n) * TAU + q, l = j ? 0.25 + 0.5 * q : 0.8, t = j ? 0.75 : 0.12; s.add('crystal', turned([[0, 0], [0.17, 0.02], [0.2, 0.62], [0, 1]], 6), {matrix: toward([x, y, z], [x + t * cos(a), y + 1, z + t * sin(a)]).multiply(new T.Matrix4().makeScale(R * (0.6 + 0.4 * l), R * l * 1.35, R * (0.6 + 0.4 * l))), ...cry(j % 3 === 2 ? 'violet' : c, 1.3)}) } }
  cluster(3.86, 2.26, -6.45, 6, 0.42, 3)
  cluster(3.95, 2.34, -4.35, 8, 0.52, 21)
  cluster(3.8, 2.26, -1.55, 9, 0.62, 47)
  cluster(4.25, 3.35, -6.1, 5, 0.35, 77, 'violet')
  cluster(4.2, 2.3, -7.0, 5, 0.4, 91, 'violet')
  for (const [x, y, z, r] of [[3.82, 2.34, -4.75, 0.17], [3.75, 2.27, -2.0, 0.15], [4.08, 3.1, -5.2, 0.2], [3.85, 2.33, -6.1, 0.13], [4.1, 3.5, -3.9, 0.18]]) s.add('moss', ball(r, 2).scale(1.0, 0.42, 1.5), {at: [x, y, z], smooth: 60, a: '#6a7c34', b: '#1f2a18', c: '#a09a4c'})
  // a bell of brass, lid down
  s.add('brass', turned([[0.3, 0], [0.31, 0.03], [0.27, 0.06], [0.25, 0.13], [0.2, 0.15], [0.18, 0.22], [0.12, 0.25], [0.1, 0.31], [0.05, 0.33], [0, 0.33]], 28), {at: [3.78, 2.18, -2.5], smooth: 30, ...RICH})
}
/** A horn wound like a spring, cut from pale stone and bound in brass: the oldest instrument of the house. */
function horn(s) {
  const n = 60, turns = 2.35, C = V(3.92, 2.84, -5.45), line = Array.from({length: n + 1}, (_, i) => { const u = i / n, r = 0.045 + 0.4 * u ** 1.35, a = u * turns * TAU + 2.7; return [C.x - 0.1 * (1 - u), C.y + r * sin(a), C.z + r * cos(a)] })
  s.add('stone', tube(line, u => 0.024 + 0.118 * u ** 1.2, {n: 10, steps: 90}), {smooth: 40, ...MARBLE, a: '#e0c8a8', b: '#8a6248', c: '#fff0d8', rough: 0.3, coat: 0.6})
  const c = new T.CatmullRomCurve3(line.map(p => V(p)))
  for (let i = 1; i < 15; i++) { const u = 1 - (i / 15) ** 1.15 * 0.8, p = c.getPoint(u), r = 0.026 + 0.12 * u ** 1.2; s.add('brass', new T.TorusGeometry(r, 0.009 + 0.006 * u, 6, 20), {matrix: new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(V(0, 0, 1), c.getTangent(u)), V(1, 1, 1)), smooth: 50, ...RICH}) }
  // its mouth
  const e = c.getPoint(1), d = c.getTangent(1)
  s.add('brass', turned([[0.13, -0.05], [0.15, 0.0], [0.21, 0.1], [0.23, 0.13], [0.21, 0.135], [0.13, 0.03], [0.05, -0.04]], 24), {matrix: new T.Matrix4().compose(e, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1)), smooth: 40, side: 'both', ...RICH})
  // a cradle with two arms
  for (const z of [-0.22, 0.2]) s.add('brass', tube([[3.9, 2.2, C.z + z * 1.5], [3.78, 2.36, C.z + z * 1.3], [3.8, 2.5, C.z + z]], 0.02, {n: 7}), {smooth: 40, ...OLD_GOLD})
}
/** The great diamond: a star with four points on plum velvet. */
function emblem(s) {
  const m = new T.Matrix4().makeRotationY(-PI / 2 + 0.35).setPosition(3.72, 3.05, -3.3).multiply(new T.Matrix4().makeRotationX(-0.06)).multiply(new T.Matrix4().makeScale(0.85, 0.85, 1)), q = {matrix: m}, D = (w, h) => [[0, -h], [w, 0], [0, h], [-w, 0]]
  s.add('brass', slab(D(0.62, 0.8), 0.07, 0.016), {...q, ...GOLD})
  s.add('velvet', slab(D(0.5, 0.65), 0.012, 0.003), {...q, at: [0, 0, 0.066], ...PLUM, a: '#5a1e64'})
  for (const [a, b] of [[[0, -0.72], [0.56, 0]], [[0.56, 0], [0, 0.72]], [[0, 0.72], [-0.56, 0]], [[-0.56, 0], [0, -0.72]]]) s.add('brass', tube([[...a, 0.075], [...b, 0.075]], 0.026, {n: 8, straight: true}), {...q, smooth: 40, ...RICH})
  s.add('stone', star(0.44, 0.13, 0.1, 4).scale(0.82, 1, 1), {...q, at: [0, 0, 0.08], ...MARBLE, a: '#f0d8b0', b: '#a87c50', c: '#fff4dc', rough: 0.3})
  s.add('brass', turned([[0.13, 0], [0.13, 0.04], [0.05, 0.07], [0.045, 0.3], [0.07, 0.33]], 16), {at: [3.75, 2.17, -3.3], smooth: 30, ...RICH})
}
/** Vines over a brass rail, with soft bells of rose. They sway with nothing, so they stay still. */
function vines(s) {
  const rail = [[4.3, 4.35, -7.35], [4.18, 4.72, -5.6], [4.12, 4.86, -3.6], [4.16, 4.76, -1.4]]
  s.add('brass', tube(rail, 0.035, {n: 8, steps: 24}), {smooth: 40, ...GOLD})
  for (const [x, y, z] of rail.slice(1)) s.add('brass', tube([[x, y, z], [x + 0.02, 5.75, z]], 0.012, {n: 6, straight: true}), {...OLD_GOLD})
  const vine = (z, long, k) => {
    const c = new T.CatmullRomCurve3(rail.map(p => V(p))), p0 = c.getPoint((z + 7.35) / 5.95), n = Math.round(long / 0.085)
    const p = Array.from({length: n + 1}, (_, i) => [p0.x - 0.06 - 0.05 * sin(i * 0.7 + k), p0.y + 0.05 - i * 0.085, p0.z + 0.07 * sin(i * 0.55 + k * 2)])
    s.add('leaf', tube(p, u => 0.012 * (1 - 0.7 * u), {n: 5, steps: n * 2}), {a: '#6a7a30', b: '#3a3418', c: '#a8b04c'})
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + k, d = [-0.6 - 0.4 * some(i + k * 9), -0.35, sin(a) * 1.2], size = 0.13 + 0.06 * some(i * 3 + k), to = p[i].map((v, j) => v + d[j])
      if (i % 5 === 3) s.add('crystal', turned([[0, -0.09], [0.04, -0.06], [0.05, -0.01], [0.022, 0.035], [0, 0.05]], 7), {at: [p[i][0] - 0.05, p[i][1] - 0.05, p[i][2] + 0.04 * sin(a)], ...cry('rose', 1.1)})
      else s.add('leaf', leaf(size, size * 0.95, 0.5, 5), {matrix: toward(p[i], to, some(i + k) * 0.8), side: 'both', ...(i % 3 ? {a: '#8aa83a', b: '#3c5a20', c: '#dcf07c'} : {a: '#5f9a4c', b: '#28502c', c: '#b8e87c'})})
    }
  }
  ;[[-6.6, 0.9], [-5.9, 0.5], [-4.9, 0.7], [-4.2, 1.3], [-3.95, 0.8], [-3.7, 1.0], [-2.0, 1.1], [-1.75, 0.7]].forEach(([z, l], k) => vine(z, l, k + 1))
}
