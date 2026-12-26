// The corner by the great trunk: a coat stand full of things that guests forgot, and a lantern on a bracket.
import {Set3, T, tube, turned, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, GLOW, LEAF, DEEP_LEAF} from './looks.mjs'
import {star, sheet, some} from './parts.mjs'
import {plate} from './food.mjs'

export const ready = true
const {sin, cos} = Math, AT = [2.72, 0, 2.98]

export function build() {
  const s = new Set3('corner'), o = {at: AT}
  // the stand: a turned pole with arms that end in curls
  s.add('brass', turned([[0.22, 0], [0.23, 0.02], [0.1, 0.06], [0.045, 0.12], [0.05, 0.2], [0.03, 0.26], [0.026, 0.8], [0.045, 0.83], [0.03, 0.87], [0.022, 0.92], [0.022, 1.5], [0.042, 1.53], [0.048, 1.57], [0.03, 1.62], [0.02, 1.66], [0.02, 1.98], [0.04, 2.0], [0.03, 2.04], [0, 2.06]], 24), {...o, smooth: 38, ...RICH})
  const arm = (a, y, l, up) => { const p = (r, h) => [r * cos(a), h, r * sin(a)]; s.add('brass', tube([p(0.01, y), p(l * 0.5, y - 0.05), p(l * 0.92, y + up * 0.5), p(l, y + up), p(l * 0.86, y + up + 0.04), p(l * 0.8, y + up - 0.02)], t => 0.015 - 0.005 * t, {n: 8, steps: 26}), {...o, smooth: 50, ...GOLD}); s.add('brass', ball(0.02, 2), {at: [AT[0] + p(l * 0.8, 0)[0], y + up - 0.02, AT[2] + p(l * 0.8, 0)[2]], smooth: 60, ...RICH}); return p(l, y + up).map((v, i) => v + AT[i]) }
  const A = [[-2.6, 1.55, 0.36, 0.16], [-1.1, 1.62, 0.36, 0.2], [0.6, 1.55, 0.3, 0.14], [2.3, 1.62, 0.3, 0.18], [-1.9, 1.85, 0.22, 0.14]].map(q => arm(...q))
  // a felt hat like a cloud, a cap with ears of wool, a scarf, a shawl with stars, a toy planet
  const felt = (c, b) => ({a: c, b, c: '#e8b0a0', k: [300, 0.7], smooth: 60, side: 'both'})
  s.add('cloth', turned([[0.12, -0.03], [0.17, -0.035], [0.18, -0.02], [0.15, 0.0], [0.13, 0.05], [0.09, 0.1], [0.03, 0.115], [0, 0.112]], 30), {at: [A[0][0], A[0][1] + 0.02, A[0][2]], turn: [0.2, 0, 0.2], ...felt('#8c4438', '#40181c')})
  const cap = [A[3][0] - 0.02, A[3][1] + 0.0, A[3][2] - 0.02], cap2 = [A[1][0], A[1][1], A[1][2]]
  s.add('cloth', turned([[0.125, -0.05], [0.14, -0.03], [0.14, 0.02], [0.12, 0.05], [0.09, 0.11], [0, 0.135]], 26), {at: cap2, ...felt('#9c84c8', '#4c3878')})
  s.add('cloth', turned([[0.13, -0.05], [0.155, -0.035], [0.155, 0.0], [0.13, 0.015]], 26), {at: cap2, ...felt('#f0dce8', '#a88cac')})
  for (const d of [-1, 1]) { s.add('cloth', tube([[d * 0.13, -0.02, 0], [d * 0.15, -0.16, 0], [d * 0.13, -0.3, 0.01]], t => 0.055 - 0.02 * t, {n: 10, steps: 12}).scale(1, 1, 0.5), {at: cap2, turn: [0, 0.9, 0], ...felt('#9c84c8', '#4c3878')}); s.add('cloth', ball(0.05, 2), {at: [cap2[0] + d * 0.13 * cos(0.9), cap2[1] - 0.34, cap2[2] - d * 0.13 * sin(0.9)], ...felt('#f0a8c8', '#98507c')}) }
  s.add('vinyl', ball(0.115, 3), {at: [A[4][0] - 0.16, A[4][1] - 0.28, A[4][2] - 0.1], smooth: 60, tint: (x, y) => ['#5cb4d8', '#3c84b8', '#a8dcec', '#4c9cc8'][Math.floor((y + 0.115) * 26) % 4], a: '#ffffff', b: '#8090a8', c: '#ffffff', coat: 0.5})
  s.add('brass', turned([[0.15, 0.002], [0.15, -0.002], [0.215, -0.002], [0.22, 0], [0.215, 0.002], [0.15, 0.002]], 44), {at: [A[4][0] - 0.16, A[4][1] - 0.28, A[4][2] - 0.1], turn: [0.35, 0, 0.4], smooth: 40, ...RICH, a: '#f4d088'})
  s.add('rope', tube([[A[4][0], A[4][1], A[4][2]], [A[4][0] - 0.16, A[4][1] - 0.16, A[4][2] - 0.1]], 0.003, {n: 4, straight: true}), {a: '#f0d8a0'})
  // a cup somebody hung up in passing
  plate((m, g, q) => s.add(m, g, {...q, at: [AT[0], 2.06, AT[2]], size: 0.8})); s.add('ceramic', turned([[0.02, 0.012], [0.04, 0.02], [0.056, 0.06], [0.06, 0.08], [0.054, 0.08], [0, 0.065]], 26), {at: [AT[0], 2.06, AT[2]], smooth: 40, a: '#f0e4d0', b: '#b09470', c: '#ffffff'})
  for (const [x, z] of [[-0.02, 0.01], [0.02, -0.01]]) { s.add('brass', tube([[x, 0.05, z], [x * 2.4, 0.15, z * 2]], 0.003, {n: 4, straight: true}), {at: [AT[0], 2.06, AT[2]], ...GOLD}); s.add('vinyl', ball(0.012, 1), {at: [AT[0] + x * 2.4, 2.215, AT[2] + z * 2], smooth: 50, a: '#e05068', b: '#8c1c34'}) }
  coat(s, A[0], '#8c2c40', '#e8b860', 0.62, 2.6); coat(s, A[3], '#6c2850', '#f0c878', 0.52, -0.5)
  // the lantern
  const L = [2.02, 2.42, 2.92]
  s.add('brass', tube([[2.3, 2.95, 3.25], [2.2, 3.12, 3.05], [2.03, 3.05, 2.92], [L[0], L[1] + 0.4, L[2]]], 0.02, {n: 8, steps: 24}), {smooth: 50, ...OLD_GOLD})
  s.add('lamp', turned([[0, -0.2], [0.085, -0.19], [0.13, 0.13], [0.12, 0.15], [0, 0.15]], 6), {at: L, ...GLOW, k: [0.7]})
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6; s.add('brass', tube([[0.09 * cos(a), -0.2, 0.09 * sin(a)], [0.142 * cos(a), 0.15, 0.142 * sin(a)]], 0.012, {n: 6, straight: true}), {at: L, smooth: 50, ...RICH}) }
  s.add('brass', turned([[0.16, 0.13], [0.175, 0.15], [0.16, 0.175], [0.1, 0.23], [0.05, 0.27], [0.05, 0.3], [0.02, 0.33], [0.025, 0.37], [0, 0.4]], 6), {at: L, ...GOLD})
  s.add('brass', turned([[0, -0.33], [0.02, -0.31], [0.015, -0.28], [0.05, -0.25], [0.1, -0.215], [0.105, -0.19], [0, -0.19]], 6), {at: L, ...GOLD})
  for (let i = 0; i < 16; i++) { const a = i * 2.4; s.add('leaf', leaf(0.34 + 0.2 * some(i, 81), 0.13, 0.9, 5), {at: [L[0] + 0.03 * cos(a), L[1] + 0.42, L[2] + 0.03 * sin(a)], turn: [0.8 + 0.6 * some(i, 82), a, 0], side: 'both', ...(i % 3 ? LEAF : DEEP_LEAF), k: [0, 0.4]}) }
  return {group: s.finish()}
}
/** A cloak that hangs from a hook: folds that open toward the hem, a border of stars. */
function coat(s, [x, y, z], color, trim, long, turn) {
  const fn = (u, v) => { const a = (u - 0.5) * 4.6, r = 0.028 + 0.11 * v ** 0.8 + 0.026 * sin(u * 34) * v; return [r * sin(a) * 1.15, -0.03 - long * v - 0.06 * Math.abs(u - 0.5) * v, r * cos(a) * 0.75] }
  s.add('cloth', sheet(fn, 60, 14), {at: [x, y, z], turn: [0, turn, 0], side: 'both', smooth: 60, a: color, b: '#2c0a18', c: '#d88090', k: [360, 0.35]})
  s.add('brass', tube(Array.from({length: 40}, (_, i) => fn(i / 39, 0.965).map((v, k) => (k === 1 ? v : v * 1.03))), 0.006, {n: 4, steps: 80}), {at: [x, y, z], turn: [0, turn, 0], smooth: 50, a: trim, b: '#7c4c18', c: '#a88848'})
  for (let i = 0; i < 9; i++) { const u = 0.06 + i * 0.11, v = 0.45 + 0.4 * some(i, 91), [a, b, c] = fn(u, v), k = Math.atan2(a, c); s.add('brass', star(0.02, 0.009, 0.004, 5), {matrix: new T.Matrix4().makeRotationY(turn).setPosition(x, y, z), at: [a * 1.06, b, c * 1.06], turn: [0, k, 0], ...RICH}) }
}
