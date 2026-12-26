// The stand of Fuzzy Theory: a round chest of wood with a sign of cream enamel, a striped awning, and the plush that is made of four balls of yarn.
import {Set3, T, slab, turned, tube, ball, block, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {RICH, OAK, WALNUT, WINE_CLOTH, BLACK, PLUM} from './looks.mjs'
import {star, yarn, sheet, tassel, warpBall} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, X = -6.1, Z = -6.55, TOP = 0.42

export function build() {
  const s = new Set3('stand')
  s.add('wood', turned([[1.12, 0], [1.14, 0.06], [1.06, 0.08], [1.05, TOP - 0.08], [1.12, TOP - 0.05], [1.13, TOP - 0.01], [1.1, TOP], [0, TOP]], 40).scale(1, 1, 0.86), {at: [X, 0, Z], smooth: 30, ...WALNUT, a: '#74483a'})
  const on = (a, r, y) => [X + r * sin(a), y, Z + r * 0.86 * cos(a)]
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; s.add('wood', block(0.35, TOP - 0.15, 0.03, 0.008), {at: on(a, 1.055, TOP / 2), turn: [0, Math.atan2(sin(a), 0.86 * cos(a)), 0], along: 'y', ...(i % 2 ? WALNUT : {...OAK, a: '#7c5048'})}) }
  for (const y of [0.075, TOP - 0.06]) s.add('brass', tube(Array.from({length: 40}, (_, i) => on((i / 40) * TAU, 1.1, y)), 0.016, {n: 6, steps: 90, closed: true}), {smooth: 50, ...RICH})
  for (const a of [0.35, -0.5, 1.2, -1.3]) { s.add('brass', star(0.09, 0.04, 0.016), {at: on(a, 1.09, 0.21), turn: [0, a, 0], ...RICH}) }
  s.add('cloth', turned([[0.86, 0], [0.88, 0.01], [0.84, 0.02], [0, 0.02]], 40).scale(1, 1, 0.86), {at: [X, TOP, Z], smooth: 30, ...PLUM, a: '#5c3c7c'})
  // the plush: a body of four skeins, two eyes and a blush
  const Y = [[0, 0.3, 0.02, 0.29, '#5c50c8', '#241c70', '#a8a0ff'], [0.4, 0.24, -0.05, 0.24, '#4c9cc8', '#1c4c74', '#a4dcf8'], [-0.36, 0.26, -0.06, 0.24, '#8cb048', '#3c5414', '#d0ec90'], [0.14, 0.15, 0.36, 0.15, '#c85438', '#641c0c', '#ffa080']]
  for (const [x, y, z, r, a, b, c] of Y) { s.add('velvet', ball(r * 0.93, 3), {at: [X + x, TOP + y, Z + z], smooth: 60, a, b, c}); s.add('rope', yarn(r), {at: [X + x, TOP + y, Z + z], turn: [x * 3, z * 4, 0], smooth: 50, a, b, c}) }
  const head = [X + 0.02, TOP + 0.72, Z], ORANGE = {a: '#e07850', b: '#7c2c14', c: '#ffbc90', k: [0.8]}
  s.add('velvet', warpBall(0.23, [0, 0, 0], [1.15, 0.86, 1], 4), {at: head, smooth: 60, ...ORANGE})
  for (const d of [-1, 1]) {
    s.add('eye', ball(0.062, 3), {at: [head[0] + d * 0.1, head[1] + 0.03, head[2] + 0.2], smooth: 60, a: '#3c2418', b: '#180c08', c: '#8c6040'})
    s.add('lamp', ball(0.014, 1), {at: [head[0] + d * 0.1 - 0.02, head[1] + 0.055, head[2] + 0.254], a: '#ffffff', c: '#ffffff', k: [0.9]})
    s.add('velvet', tube([[d * 0.14, 0.13, 0], [d * 0.24, 0.27, 0], [d * 0.36, 0.24, 0.03]], q => 0.045 - 0.012 * q, {n: 9}), {at: head, smooth: 60, ...ORANGE})
    s.add('rope', yarn(0.055), {at: [head[0] + d * 0.37, head[1] + 0.22, head[2] + 0.03], smooth: 50, a: '#d8a040', b: '#6c4410', c: '#ffe090'})
  }
  s.add('enamel', tube([[-0.05, -0.05, 0.222], [0, -0.075, 0.226], [0.05, -0.05, 0.222]], 0.008, {n: 5}), {at: head, ...BLACK})
  // two posts, an awning of plum and gold, the sign
  const back = Z - 0.42
  for (const d of [-1, 1]) {
    s.add('wood', tube([[X + d * 0.86, TOP, back], [X + d * 0.86, 2.3, back]], 0.04, {n: 10, straight: true}), {smooth: 40, along: 'y', ...OAK})
    for (const y of [TOP + 0.05, 1.3, 2.25]) s.add('brass', turned([[0.05, -0.03], [0.062, 0], [0.05, 0.03]], 14), {at: [X + d * 0.86, y, back], smooth: 40, ...RICH})
    s.add('brass', star(0.1, 0.045, 0.03), {at: [X + d * 0.86, 2.45, back], ...RICH})
    s.add('brass', tube([[X + d * 0.86, 2.3, back], [X + d * 0.86, 2.38, back]], 0.014, {n: 6, straight: true}), {...RICH})
  }
  for (let i = 0; i < 6; i++) {
    const u0 = -1.02 + i * 0.34, P = (u, v) => { const x = u0 + 0.34 * u, w = 4 * u * (1 - u); return v < 0.7 ? [X + x, 2.28 - 0.34 * (v / 0.7) ** 1.4, back - 0.04 + 0.62 * (v / 0.7)] : [X + x, 1.94 - ((v - 0.7) / 0.3) * (0.1 + 0.09 * w ** 0.6), back + 0.58 + 0.012 * sin(u * 12)] }
    s.add('cloth', sheet(P, 10, 12), {side: 'both', smooth: 50, ...(i % 2 ? {a: '#5a3478', b: '#28123c', c: '#9c70bc'} : WINE_CLOTH), k: [300]})
    s.add('rope', tube([0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(u => P(u, 1)), 0.011, {n: 5}), {smooth: 50, a: '#d8a040', b: '#6c4410', c: '#ffe090'})
    s.add('brass', star(0.05, 0.022, 0.01), {at: [X + u0 + 0.17, 1.87, back + 0.592], ...RICH})
    tassel(s, {at: [X + u0, 1.85, back + 0.59]}, 0.1)
  }
  sign(s, [X, 1.52, back + 0.34], 0.72, 0.19, 'FUZZY THEORY', 0.13)
  for (const d of [-1, 1]) s.add('brass', tube([[X + d * 0.55, 1.68, back + 0.34], [X + d * 0.55, 1.98, back + 0.42]], 0.008, {n: 5, straight: true}), {...RICH})
  return {group: s.finish()}
}
/** A sign with the edge of a cloud: gold rim, cream enamel, letters of dark wood. */
export function sign(s, at, w, h, text, size, turn = 0) {
  const m = new T.Matrix4().makeRotationY(turn).setPosition(...at), edge = k => Array.from({length: 72}, (_, i) => { const a = (i / 72) * TAU, c = cos(a), q = sin(a), n = 0.06 * Math.abs(sin(a * 5)) ** 0.7; return [(w * k + n * k) * Math.sign(c) * Math.abs(c) ** 0.6, (h * k + n) * Math.sign(q) * Math.abs(q) ** 0.75] })
  s.add('brass', slab(edge(1.06), 0.05, 0.012), {matrix: m, ...RICH})
  s.add('enamel', slab(edge(1), 0.02, 0.006), {matrix: m, at: [0, 0, 0.044], a: '#f4e4c8', b: '#b89c78', wear: 0.2})
  const {geo, wide} = lettering(text, size, 0.018, {thick: 0.2, thin: 0.13, gap: 0.16}), k = Math.min(1, (1.72 * w) / wide)
  s.add('wood', geo, {matrix: m, at: [0, (-size * k) / 2, 0.066], size: [k, k, 1], ...WALNUT, a: '#5a2c44', b: '#28101c'})
}
