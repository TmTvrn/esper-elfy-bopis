// The long shelf by the gate: velvet awnings with the sign of the Choir, boxed gates to take home, and three hop pods with their lamps on.
import {Set3, T, block, slab, turned, tube, ball, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, WALNUT, OCHER, PLUM, BLACK, FRINGE, ROCK, cry} from './looks.mjs'
import {WEST, ray, rivet, sheet, fringe, button, warpBall} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
/** x runs along the wall away from the entrance, +z stands out of it. */
const FRAME = new T.Matrix4().makeRotationY(PI / 2).setPosition(WEST - 0.02, 0, -2.62), L = 3.3
const some = i => { const v = sin(i * 45.3 + 2.1) * 43758.5; return v - Math.floor(v) }

export function build() {
  const s = new Set3('wares'), put = (k, g, o = {}) => s.add(k, g, {matrix: FRAME, ...o})
  // a foot of rock, a thick board, a board above it on struts
  for (let i = 0; i < 7; i++) put('stone', block(L / 7 - 0.01, 0.42, 0.54, 0.02).translate(((i + 0.5) * L) / 7, 0.21, 0.27), {...ROCK, a: ['#5e5068', '#544860', '#665870'][i % 3]})
  put('wood', block(L + 0.08, 0.08, 0.68, 0.014).translate(L / 2, 0.46, 0.34), {along: 'x', ...OAK})
  put('brass', block(L + 0.09, 0.018, 0.02, 0.005).translate(L / 2, 0.46, 0.685), {...GOLD})
  put('wood', block(L + 0.08, 0.075, 0.56, 0.014).translate(L / 2, 1.42, 0.28), {along: 'x', ...OAK})
  put('brass', block(L + 0.09, 0.022, 0.02, 0.005).translate(L / 2, 1.42, 0.565), {...GOLD})
  for (let i = 0; i <= 3; i++) {
    const x = 0.05 + (i / 3) * (L - 0.1)
    put('wood', block(0.09, 0.92, 0.09, 0.014).translate(x, 0.94, 0.05), {along: 'y', ...WALNUT})
    put('wood', slab([[0, 0], [0.09, 0], [0.5, 0.42], [0.5, 0.5], [0.4, 0.5], [0, 0.1]], 0.08, 0.012).rotateY(-PI / 2).translate(x + 0.04, 0.88, 0.02), {...WALNUT, side: 'both'})
    put('wood', block(0.09, 1.3, 0.09, 0.014).translate(x, 2.1, 0.05), {along: 'y', ...WALNUT})
    put('brass', rivet(0.02).translate(x, 1.42, 0.58), {...RICH})
  }
  for (let i = 0; i < 4; i++) {
    const x = ((i + 0.5) * L) / 4
    button(s, {matrix: FRAME, at: [x, 1.375, 0.3], turn: [PI, 0, 0]}, 0.075, 1.3)
    button(s, {matrix: FRAME, at: [x, 2.5, 0.34], turn: [PI, 0, 0]}, 0.085, 1.4)
  }
  hood(s, put)
  for (let i = 0; i < 4; i++) carton(put, ((i + 0.5) * L) / 4, i)
  pod(put, 0.62, '#4a50a8', 0)
  pod(put, 1.55, '#2e8a80', 1)
  pod(put, 2.42, '#c85a2c', 2)
  return {group: s.finish()}
}
/** The roof: a slope of plum velvet, over it runners in ocher with gold fringe. */
function hood(s, put) {
  put('wood', block(L + 0.1, 0.1, 0.62, 0.016).translate(L / 2, 2.55, 0.31), {along: 'x', ...WALNUT})
  put('brass', block(L + 0.12, 0.03, 0.03, 0.008).translate(L / 2, 2.55, 0.63), {...GOLD})
  const line = v => (v < 0.72 ? [3.12 - (v / 0.72) * 0.46, 0.06 + (v / 0.72) * 0.6] : [2.66 - ((v - 0.72) / 0.28) * 0.24, 0.66 + 0.02 * ((v - 0.72) / 0.28)])
  const cloth = (x0, x1, out, long, folds) => sheet((u, v) => { const [y, z] = line(v * long); return [x0 + (x1 - x0) * u, y + out * (v < 0.72 ? 0.8 : 0) + 0.006 * sin(u * folds), z + out + 0.012 * sin(u * folds + v * 3) * v] }, 26, 18)
  put('velvet', cloth(0, L, 0, 0.93, 60), {smooth: 60, side: 'both', ...PLUM, a: '#5e2068'})
  for (let i = 0; i < 4; i++) {
    const x0 = ((i + 0.5) * L) / 4 - 0.3, x1 = x0 + 0.6, g = cloth(x0, x1, 0.022, 1, 9)
    put('velvet', g, {smooth: 60, side: 'both', ...OCHER})
    const [y, z] = line(1), hem = Array.from({length: 7}, (_, k) => [x0 + (k / 6) * 0.6, y + 0.008, z + 0.024 + 0.012 * sin((k / 6) * 9 + 3)])
    put('cloth', fringe(hem, 0.06, 0.018), {...FRINGE})
    put('rope', tube(hem, 0.009, {n: 6, steps: 18}), {a: '#d8a040', b: '#5a3208', c: '#ffe090'})
    for (const x of [x0 + 0.02, x1 - 0.02]) put('rope', tube([0.02, 0.35, 0.7, 0.76, 0.98].map(v => { const [b, c] = line(v); return [x, b + 0.024, c + 0.03] }), 0.006, {n: 5, steps: 14}), {a: '#d8a040', b: '#5a3208', c: '#ffe090'})
    put('brass', ray(0.15, 0.12).rotateX(-0.92).translate((x0 + x1) / 2, 2.83, 0.49), {...RICH, a: '#ffe0a8'})
  }
}
/** A boxed gate: night blue card, a spiral of light, a pod that flies out of it, the name in gold. */
function carton(put, x, i) {
  const W = 0.66, H = 0.82, z = 0.4, y = 1.46, o = g => g.rotateY(-0.05 + 0.07 * (some(i) - 0.5)).translate(x, y, z)
  put('paper', o(block(W, H, 0.26, 0.008).translate(0, H / 2, -0.13)), {a: '#2c1c58', b: '#120a2a', c: '#5a3c98', coat: 1, rough: 0.25})
  put('brass', o(slab([[-W / 2 + 0.012, 0.012], [W / 2 - 0.012, 0.012], [W / 2 - 0.012, H - 0.012], [-W / 2 + 0.012, H - 0.012]], 0.004, 0.001, {holes: [[[-W / 2 + 0.024, 0.024], [W / 2 - 0.024, 0.024], [W / 2 - 0.024, H - 0.024], [-W / 2 + 0.024, H - 0.024]]]})), {...RICH})
  const c = [0.05, 0.5], hue = ['#5a7cff', '#a068ff', '#58c8ff', '#e08cff']
  put('enamel', o(turned([[0.23, 0], [0, 0.003]], 32).rotateX(PI / 2).translate(c[0], c[1], 0)), {a: '#1c1478', b: '#0a0634', c: '#3a30c0'})
  for (let k = 0; k < 4; k++) put('lamp', o(tube(Array.from({length: 14}, (_, q) => { const u = q / 13, r = 0.225 * (1 - 0.85 * u), t = k * 1.57 + u * 3.6; return [c[0] + r * cos(t), c[1] + r * sin(t), 0.004] }), u => 0.0105 * sin(PI * Math.min(1, u + 0.1)) + 0.001, {n: 4, steps: 26}).scale(1, 1, 0.4)), {a: hue[(k + i) % 4], c: '#f0e8ff', k: [0.5]})
  for (let k = 0; k < 14; k++) put('lamp', o(ball(0.0035 + 0.003 * some(k), 0).translate((some(k + i * 7) - 0.5) * W * 0.86, 0.26 + 0.5 * some(k * 3 + i), 0.003)), {a: '#fff0c8', c: '#ffffff', k: [0.8]})
  // the pod: a bean with a glass eye and a glowing tail
  const p = [-0.14, 0.42, 0.012]
  put('enamel', o(warpBall(0.085, p, [1.25, 0.72, 0.3], 2)), {smooth: 60, a: '#f07a34', b: '#8a3410', c: '#ffc080'})
  put('enamel', o(warpBall(0.04, [p[0] - 0.05, p[1] + 0.015, 0.03], [1, 0.8, 0.4], 2)), {smooth: 60, a: '#ffe8b8', b: '#c08a50'})
  put('brass', o(tube([[p[0] + 0.1, p[1] + 0.03, 0.01], [p[0] + 0.2, p[1] + 0.12, 0.01], [p[0] + 0.31, p[1] + 0.13, 0.008]], u => 0.008 * (1 - u) + 0.001, {n: 5})), {...RICH})
  // a gold wave with the name below it
  put('brass', o(tube([[-W / 2 + 0.03, 0.27, 0.003], [-0.16, 0.25, 0.003], [0.02, 0.29, 0.003], [0.2, 0.25, 0.003], [W / 2 - 0.03, 0.28, 0.003]], 0.004, {n: 5})), {...RICH})
  put('brass', o(lettering('GYREWAY', 0.09, 0.008, {lean: 0.16, thick: 0.23, thin: 0.11, gap: 0.09}).geo.translate(0, 0.115, 0)), {...RICH, a: '#ffe2a6', b: '#8a5418'})
  put('brass', o(block(0.42, 0.006, 0.006, 0.002).translate(0.02, 0.07, 0.002)), {...RICH})
}
/** A hop pod for small hands: a rounded shell on three brass spring feet, two lamp eyes, a bubble to look out of. Nothing with wheels. */
function pod(put, x, color, kind) {
  const look = {a: color, b: '#1c1428', wear: 0.6, rough: 0.2}, at = g => g.rotateY(0.5).translate(x, 0.5, 0.36), k = [1.08, 1, 0.86][kind]
  const body = (r, p, q) => at(warpBall(r, p, q, 3))
  put('enamel', body(0.2 * k, [0, 0.2 * k, 0], [1.5, 0.78, 0.95]), {smooth: 50, ...look})
  put('enamel', body(0.15 * k, [-0.09 * k, 0.33 * k, 0], [1.15, kind === 1 ? 0.95 : 0.8, 0.95]), {smooth: 50, ...look})
  put('brass', at(turned([[0.29, -0.012], [0.308, -0.008], [0.308, 0.008], [0.29, 0.012]], 32).scale(k, 1, 0.64 * k).translate(0, 0.2 * k, 0)), {...RICH})
  // the bubble and the seat in it
  put('crystal', body(0.12 * k, [-0.02 * k, 0.36 * k, 0], [1.05, 0.78, 1.0]), {smooth: 60, ...cry('ice', 0.5), k: [0.35, 0.6, 0]})
  put('brass', at(turned([[0.125, -0.01], [0.138, 0], [0.125, 0.01]], 26).scale(k, 1, k).rotateZ(-0.25).translate(-0.01 * k, 0.33 * k, 0)), {...GOLD})
  // eyes of light, a small round mouth to breathe through
  for (const d of [-1, 1]) {
    const e = g => at(g.rotateX(PI / 2).rotateY(PI / 2 - d * 0.32).translate(0.265 * k, 0.225 * k, d * 0.085 * k))
    put('brass', e(turned([[0.04, -0.03], [0.056, -0.01], [0.056, 0.014], [0.046, 0.02]], 18)), {smooth: 30, ...RICH})
    put('lamp', e(turned([[0.046, 0.01], [0.03, 0.024], [0, 0.03]], 16)), {smooth: 50, a: '#ffca68', c: '#fff4d8', k: [1.2]})
    // fins like folded ears
    put('enamel', at(hull([[-0.24, 0.24, d * 0.1], [-0.4, 0.38, d * 0.16], [-0.36, 0.26, d * 0.17], [-0.2, 0.16, d * 0.14], [-0.3, 0.26, d * 0.13]].map(p => p.map(v => v * k)))), {...look})
    put('brass', at(rivet(0.012).scale(1, 1, d).translate(-0.02 * k, 0.2 * k, d * 0.2 * k)), {...RICH})
  }
  put('enamel', at(turned([[0.026, 0], [0.018, 0.008], [0, 0.008]], 14).rotateZ(-PI / 2).translate(0.297 * k, 0.16 * k, 0)), {...BLACK})
  for (const [a, b] of [[0.17, 0.11], [0.17, -0.11], [-0.2, 0]]) {
    const n = 5, coil = Array.from({length: n * 9 + 1}, (_, i) => [a * k + 0.024 * cos((i / 9) * TAU), 0.02 + (i / (n * 9)) * 0.08 * k, b * k + 0.024 * sin((i / 9) * TAU)])
    put('brass', at(tube(coil, 0.005, {n: 5, straight: true})), {smooth: 50, ...OLD_GOLD})
    put('brass', at(turned([[0.045, 0], [0.05, 0.008], [0.036, 0.022], [0, 0.026]], 14).translate(a * k, 0, b * k)), {smooth: 40, ...GOLD})
  }
}
