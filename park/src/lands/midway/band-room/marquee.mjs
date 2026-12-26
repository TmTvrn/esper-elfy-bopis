// The bowed board over the stage: MIDWAY in cast brass, scrolls, and two rows of jewel lamps, two of them out.
import {Set3, T, V, block, turned, tube, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, PLUM, IRON} from './looks.mjs'
import {FLOOR, BACK, cut, gemLook, gem, rivet, globe, star, cog, brilliant} from './parts.mjs'

export const ready = true
const {sin, cos, abs} = Math
const MID = 0.36, HALF = 3.62
const t = x => (x - MID) / 3.72,
  top = x => 4.4 - 0.66 * t(x) ** 2, foot = x => 3.22 - 0.2 * t(x) ** 2,
  face = x => BACK + 1.05 - 0.5 * t(x) ** 2
/** A place on the board: x in the room, k from its foot 0 to its top 1, out from its face. */
const on = (x, k, out = 0) => [x, foot(x) + (top(x) - foot(x)) * k, face(x) + out]
const lean = (x, k) => Math.atan(((on(x + 0.01, k)[1] - on(x - 0.01, k)[1]) / 0.02))
const side = x => -Math.atan((face(x + 0.01) - face(x - 0.01)) / 0.02)

/** A band along the board from k0 to k1, `out` before its face and `deep` thick. */
function band(k0, k1, out, deep, n = 36, from = MID - HALF, to = MID + HALF) {
  const pos = [], uv = [], p = (i, k, o) => on(from + ((to - from) * i) / n, k, o)
  const quad = (a, b, c, d, u0, u1, v0, v1) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1) }
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [i, i + 1].map(j => ((to - from) * j) / n), h = 1.18 * (k1 - k0), o = out - deep
    quad(p(i, k0, out), p(i + 1, k0, out), p(i + 1, k1, out), p(i, k1, out), u0, u1, 0, h)
    quad(p(i + 1, k0, o), p(i, k0, o), p(i, k1, o), p(i + 1, k1, o), u0, u1, 0, h)
    quad(p(i, k1, out), p(i + 1, k1, out), p(i + 1, k1, o), p(i, k1, o), u0, u1, 0, deep)
    quad(p(i, k0, o), p(i + 1, k0, o), p(i + 1, k0, out), p(i, k0, out), u0, u1, 0, deep)
  }
  quad(p(0, k0, out - deep), p(0, k0, out), p(0, k1, out), p(0, k1, out - deep), 0, deep, 0, 1)
  quad(p(n, k0, out), p(n, k0, out - deep), p(n, k1, out - deep), p(n, k1, out), 0, deep, 0, 1)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
// letters one unit high, cut like old fairground type
const TYPE = {
  M: [1.2, [[0, 0], [0.42, 0], [0.42, 0.1], [0.33, 0.15], [0.33, 0.6], [0.52, 0.12], [0.66, 0.12], [0.86, 0.6], [0.86, 0.15], [0.77, 0.1], [0.77, 0], [1.2, 0], [1.2, 0.1], [1.1, 0.15], [1.1, 0.85], [1.2, 0.9], [1.2, 1], [0.86, 1], [0.6, 0.44], [0.33, 1], [0, 1], [0, 0.9], [0.1, 0.85], [0.1, 0.15], [0, 0.1]]],
  I: [0.5, [[0, 0], [0.5, 0], [0.5, 0.1], [0.39, 0.16], [0.39, 0.43], [0.46, 0.5], [0.39, 0.57], [0.39, 0.84], [0.5, 0.9], [0.5, 1], [0, 1], [0, 0.9], [0.11, 0.84], [0.11, 0.57], [0.04, 0.5], [0.11, 0.43], [0.11, 0.16], [0, 0.1]]],
  D: [0.98, [[0, 0], [0.55, 0], [0.78, 0.08], [0.92, 0.26], [0.98, 0.5], [0.92, 0.74], [0.78, 0.92], [0.55, 1], [0, 1], [0, 0.9], [0.1, 0.85], [0.1, 0.57], [0.04, 0.5], [0.1, 0.43], [0.1, 0.15], [0, 0.1]], [[0.36, 0.17], [0.52, 0.17], [0.64, 0.27], [0.69, 0.5], [0.64, 0.73], [0.52, 0.83], [0.36, 0.83]]],
  W: [1.22, [[0, 1], [0, 0.9], [0.08, 0.86], [0.31, 0], [0.43, 0], [0.61, 0.5], [0.79, 0], [0.91, 0], [1.14, 0.86], [1.22, 0.9], [1.22, 1], [0.84, 1], [0.84, 0.9], [0.94, 0.86], [0.83, 0.4], [0.69, 0.86], [0.53, 0.86], [0.41, 0.4], [0.3, 0.86], [0.39, 0.9], [0.39, 1]].reverse()],
  A: [1.02, [[0, 0], [0.36, 0], [0.36, 0.1], [0.28, 0.14], [0.33, 0.28], [0.65, 0.28], [0.7, 0.14], [0.62, 0.1], [0.62, 0], [1.02, 0], [1.02, 0.1], [0.94, 0.14], [0.64, 1], [0.38, 1], [0.08, 0.14], [0, 0.1]], [[0.39, 0.42], [0.59, 0.42], [0.49, 0.74]]],
  Y: [1, [[0.28, 0], [0.74, 0], [0.74, 0.1], [0.63, 0.15], [0.63, 0.42], [0.92, 0.86], [1, 0.9], [1, 1], [0.6, 1], [0.6, 0.9], [0.68, 0.86], [0.51, 0.58], [0.33, 0.86], [0.42, 0.9], [0.42, 1], [0, 1], [0, 0.9], [0.08, 0.86], [0.39, 0.42], [0.39, 0.15], [0.28, 0.1]]],
}
/** One letter of height h, standing on 0, its middle at x 0. */
export function letter(c, h, deep) {
  const [w, out, hole] = TYPE[c], f = p => p.map(([x, y]) => [(x - w / 2) * h, y * h])
  return slab(f(out), deep, h * 0.045, {holes: hole ? [f(hole)] : [], curve: 1})
}
export const widthOf = c => TYPE[c][0]
/** A scroll of brass that thins out: points on the board, thickest in the middle. */
const scroll = (points, r) => tube(points, q => r * (0.25 + 0.75 * sin(PI * Math.min(1, 0.12 + q * 0.94)) ** 0.8), {n: 8, steps: points.length * 5})
const curl = (x, y, r, from, turns, way) => Array.from({length: 11}, (_, i) => { const q = i / 10, a = from + way * turns * TAU * q, R = r * (1 - 0.72 * q); return [x + R * cos(a), y + R * sin(a)] })

export function build() {
  const s = new Set3('marquee')
  // the board, planks with seams, then its brass
  for (let i = 0; i < 4; i++) s.add('wood', band(0.02 + i * 0.24, 0.255 + i * 0.24, 0, 0.3), {along: 'uv', ...PLUM, a: ['#5c2138', '#521c34', '#5a2436', '#4e1a30'][i], coat: 0.25})
  for (const [k0, k1] of [[0.865, 1.0], [0, 0.15]]) {
    s.add('wood', band(k0, k1, 0.035, 0.36), {along: 'uv', ...PLUM, a: '#4a2224', coat: 0.3})
    s.add('brass', band(k1 - 0.028, k1 + 0.012, 0.06, 0.4), {along: 'uv', ...GOLD})
    s.add('brass', band(k0 - 0.012, k0 + 0.028, 0.06, 0.4), {along: 'uv', ...GOLD})
  }
  // jewel lamps. The picture lets two of them be out
  const COLORS = ['aqua', 'red', 'yellow', 'aqua', 'yellow', 'pink', 'pink', 'aqua', 'yellow', 'yellow', 'blue', 'yellow', 'red', 'aqua', 'red', 'yellow', 'pink', 'yellow', 'aqua']
  const lamps = [[], [], []]
  for (const [row, k, n, half] of [[0, 0.933, 27, 3.36], [1, 0.075, 23, 2.66]])
    for (let i = 0; i < n; i++) {
      const x = MID - half + (2 * half * i) / (n - 1), p = on(x, k, 0.04), dark = (row ? [3, 16] : [21, 22]).includes(i), c = COLORS[(i * (row ? 5 : 1) + row * 3) % 19], turn = [0, side(x), lean(x, k)]
      s.add('brass', turned([[0.056, 0], [0.058, 0.012], [0.044, 0.024], [0.036, 0.012]], 12).rotateX(PI / 2), {at: p, turn, smooth: 30, ...RICH})
      s.add('crystal', turned([[0.04, 0], [0.043, 0.014], [0.028, 0.044], [0, 0.052]], 6, {start: PI / 6}).rotateX(PI / 2).scale(0.92, 1.1, 1), {at: [p[0], p[1], p[2] + 0.008], turn, ...(dark ? {a: '#4a2420', b: '#120808', c: '#2a1010', k: [0.05, 1, 1]} : gemLook(c, 1.5))})
      if (i < n - 1) s.add('brass', rivet(0.009), {at: on(x + half / (n - 1), k, 0.036), ...RICH})
      if (!dark) lamps[(i + row) % 3].push(p)
    }
  // MIDWAY, every letter leaning with the board, cast in two steps
  const word = 'MIDWAY', h = 0.6, gap = 0.075, sum = [...word].reduce((a, c) => a + widthOf(c) * h * 0.86 + gap, -gap)
  let x = MID - 0.28 - sum / 2
  for (const c of word) {
    const w = widthOf(c) * h * 0.86, m = x + w / 2, k = 0.27, o = {turn: [0, side(m), lean(m, 0.5)], size: [0.86, 1, 1]}
    s.add('brass', letter(c, h * 1.05, 0.05), {at: on(m, k - 0.012, 0.0), ...o, size: [0.95, 1, 1], ...OLD_GOLD, a: '#5a3018'})
    s.add('brass', letter(c, h, 0.07), {at: on(m, k + 0.002, 0.045), ...o, ...RICH, a: '#ffc878', b: '#7a4418'})
    x += w + gap
  }
  const flat = (pts, out) => pts.map(([u, v]) => on(u, v, out))
  const w0 = MID - 0.28 - sum / 2, w1 = w0 + sum
  // the tails of the first and the last letter
  for (const [e, d] of [[w0, -1], [w1, 1]]) {
    s.add('brass', scroll(flat([[e + d * 0.02 - d * 0.05, 0.75], ...curl(e + d * 0.09, 0.67, 0.075, PI / 2, 0.8, d > 0 ? -1 : 1).map(([a, b]) => [a, 0.67 + (b - 0.67) / 1.15])], 0.075), 0.024), {smooth: 50, ...RICH})
    s.add('brass', scroll(flat([[e - d * 0.03, 0.3], [e + d * 0.06, 0.27], ...curl(e + d * 0.09, 0.35, 0.075, -PI / 2, 0.8, d > 0 ? 1 : -1).map(([a, b]) => [a, 0.35 + (b - 0.35) / 1.15])], 0.075), 0.026), {smooth: 50, ...RICH})
  }
  // scrolls to both sides: a long wave with a curl at each end, and a smaller leaf below it
  for (const d of [-1, 1]) {
    const X = q => MID + d * (1.72 + q * 1.5)
    s.add('brass', scroll(flat([...curl(X(0.05), 0.62, 0.1, d > 0 ? PI : 0, 0.85, d > 0 ? -1 : 1).reverse().map(([a, b]) => [a, 0.62 + (b - 0.62) / 1.1]), [X(0.0), 0.5], [X(0.12), 0.42], [X(0.3), 0.47], [X(0.5), 0.6], [X(0.72), 0.62], [X(0.92), 0.5], [X(1.08), 0.36]], 0.03), 0.036), {smooth: 50, ...RICH})
    s.add('brass', scroll(flat([[X(0.98), 0.5], [X(0.8), 0.52], [X(0.68), 0.42], ...curl(X(0.6), 0.36, 0.085, d > 0 ? 0 : PI, 0.85, d > 0 ? -1 : 1).map(([a, b]) => [a, 0.36 + (b - 0.36) / 1.1])], 0.03), 0.026), {smooth: 50, ...RICH})
    s.add('brass', scroll(flat([[X(0.76), 0.52], [X(0.62), 0.55], ...curl(X(0.53), 0.42, 0.07, d > 0 ? 0 : PI, 0.8, d > 0 ? -1 : 1).map(([a, b]) => [a, 0.42 + (b - 0.42) / 1.1])], 0.028), 0.022), {smooth: 50, ...RICH})
  }
  // what holds it: two iron straps to the loft
  for (const u of [-2.2, 0.36, 2.9]) s.add('brass', tube([[u, top(u), face(u) - 0.18], [u, 5.1, face(u) - 0.18]], 0.035, {n: 6, straight: true}), {...OLD_GOLD})

  // the two lamp posts
  const C = cut(300, 220, 2)
  for (const [u, v, r, xx] of [[87, 95, 62, WESTPOST], [1716, 148, 56, EASTPOST]]) {
    const z = BACK + 0.5, y = C.at(u, v, z)[1], R = 0.24
    globe(s, [xx, y, z], R, 1.1)
    s.add('brass', turned([[0.1, FLOOR], [0.17, FLOOR], [0.17, FLOOR + 0.12], [0.1, FLOOR + 0.2], [0.075, FLOOR + 0.3], [0.066, 2.4], [0.1, 2.44], [0.1, 2.5], [0.066, 2.54], [0.07, y - R * 2.5], [0.13, y - R * 2.4], [0.13, y - R * 2.2], [0.085, y - R * 2.05], [0.1, y - R * 1.5], [0.2, y - R * 1.35], [0.21, y - R * 1.12], [0.17, y - R * 1.0], [0.14, y - R * 0.86]], 16), {at: [xx, 0, z], smooth: 30, ...GOLD})
  }
  // the lamps take turns, a soft light runs along the rows
  const runner = lamps.map((list, i) => {
    const g = new T.InstancedMesh(new T.OctahedronGeometry(0.062, 0), new T.MeshBasicMaterial({color: '#000', transparent: true, blending: T.AdditiveBlending, depthWrite: false}), list.length)
    list.forEach((p, k) => g.setMatrixAt(k, new T.Matrix4().makeTranslation(p[0], p[1], p[2] + 0.03)))
    g.userData.moving = true
    g.name = 'running light ' + i
    s.own(g)
    return g
  })
  return {group: s.finish(), tick: time => runner.forEach((g, i) => g.material.color.setRGB(0.42, 0.26, 0.12).multiplyScalar(time > 0 ? Math.max(0, sin(time * 3.2 - (i * TAU) / 3)) ** 3 : 0))}
}
const WESTPOST = -3.32, EASTPOST = 4.04
