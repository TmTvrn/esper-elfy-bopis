// The merchant's corner: wine-red curtains with gold fringe, an arch of shelves with bottled notes, and Ossiby, who sells them.
import {Set3, T, block, slab, turned, tube, ball, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, WALNUT, WINE, FRINGE, BLACK, cry} from './looks.mjs'
import {sheet, fringe, button, warpBall, swing} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, X = -2.08, some = i => { const v = sin(i * 33.1 + 5.1) * 43758.5; return v - Math.floor(v) }

export function build() {
  const s = new Set3('alcove')
  curtains(s)
  arch(s)
  bottles(s)
  merchant(s)
  const group = s.finish(), arm = group.getObjectByName('arm'), head = group.getObjectByName('head')
  return {group, tick(t) { swing(arm, SHOULDER, 0.05 * sin(t * 1.1), 0, 0.04 * sin(t * 0.8)); swing(head, NECK, 0.03 * sin(t * 0.9), 0.22 * sin(t * 0.37), 0.03 * sin(t * 0.7)) }}
}
function curtains(s) {
  const wave = (u, n) => 0.055 * sin(u * n) + 0.02 * sin(u * n * 2.3 + 1)
  s.add('velvet', sheet((u, v) => [-3.62 + 3.0 * u, 5.6 - 5.5 * v, -11.25 + 0.6 * wave(u, 64)], 110, 4), {side: 'both', smooth: 60, ...WINE, a: '#5e0f2a'})
  // two halves, drawn aside
  for (const d of [-1, 1]) {
    const edge = v => 0.1 + 1.02 * sin(Math.min(1, v * 1.12) * PI / 2) ** 1.5, line = (u, v) => { const inner = X + d * edge(v), outer = X + d * 1.52; return [inner + (outer - inner) * u, 5.55 - 5.42 * v - 0.12 * (1 - u) * sin(v * PI), -11.02 + (0.5 + 0.5 * v) * wave(u + v * 0.12, 26) * (0.5 + 0.5 * (1 - v * 0.4))] }
    s.add('velvet', sheet((u, v) => line(d > 0 ? u : 1 - u, v), 34, 26), {side: 'both', smooth: 60, ...WINE})
    const hem = Array.from({length: 22}, (_, i) => { const p = line(0, 0.06 + (i / 21) * 0.62); return [p[0], p[1], p[2] + 0.02] })
    s.add('cloth', fringe(hem, 0.15, 0.03), {...FRINGE})
    s.add('rope', tube(hem, 0.018, {n: 6, steps: 44}), {a: '#d8a040', b: '#5a3208', c: '#ffe090'})
    // a cord with a tassel holds it
    const q = line(0.5, 0.7)
    s.add('rope', tube([[q[0] - 0.36, q[1] + 0.05, q[2] + 0.05], [q[0], q[1] - 0.06, q[2] + 0.12], [q[0] + 0.36, q[1] + 0.05, q[2] + 0.05]], 0.022, {n: 6}), {a: '#d8a040', b: '#5a3208', c: '#ffe090'})
    s.add('cloth', turned([[0.05, -0.3], [0.045, -0.06], [0.02, -0.03], [0.035, 0], [0, 0.04]], 12), {at: [q[0], q[1] - 0.1, q[2] + 0.13], smooth: 40, ...FRINGE})
  }
  s.add('brass', tube([[-3.66, 5.5, -10.95], [-0.56, 5.5, -10.95]], 0.035, {n: 10}), {smooth: 40, ...GOLD})
}
const R = 1.13, SPRING = 1.9
function arch(s) {
  const put = (k, g, o = {}) => s.add(k, g, o)
  // a dais of wood with a lit edge
  const step = (w, d, y0, y1) => slab([[-w, -d], [w, -d], [w, d * 0.5], [w - 0.24, d], [-w + 0.24, d], [-w, d * 0.5]].map(([x, z]) => [x, -z]).reverse(), y1 - y0, 0.012).rotateX(-PI / 2).translate(X, y0, -10.78)
  put('wood', step(1.36, 0.62, 0, 0.12), {along: 'x', ...WALNUT})
  put('brass', step(1.385, 0.645, 0.075, 0.105), {...GOLD})
  // the frame: two posts and an arch, lamps on its inner side
  const ring = (a, b) => { const n = 20, p = (r, i) => [r * cos((i / n) * PI), SPRING + r * sin((i / n) * PI)]; return [[a, 0.12], ...Array.from({length: n + 1}, (_, i) => p(a, i)), [-a, 0.12], [-b, 0.12], ...Array.from({length: n + 1}, (_, i) => p(b, n - i)), [b, 0.12]] }
  put('wood', slab(ring(R + 0.07, R - 0.05), 0.36, 0.014).translate(X, 0, -11.26), {along: 'y', ...OAK, a: '#7a4a34'})
  put('brass', slab(ring(R + 0.095, R + 0.045), 0.04, 0.012).translate(X, 0, -10.91), {...RICH})
  put('brass', slab(ring(R - 0.03, R - 0.062), 0.04, 0.01).translate(X, 0, -10.91), {...GOLD})
  for (let i = 1; i < 8; i++) { const a = (i / 8) * PI; button(s, {at: [X + (R - 0.04) * cos(a), SPRING + (R - 0.04) * sin(a), -11.0], turn: [0, 0, a + PI / 2]}, 0.05, 1.7) }
  for (const y of [0.78, 1.3, 1.82, 2.32]) {
    const half = y > SPRING ? Math.sqrt(R * R - (y - SPRING) ** 2) - 0.05 : R - 0.05, gap = y < 1.4
    for (const d of gap ? [-1, 1] : [0]) { const w = gap ? 0.56 : 2 * half, x = X + d * (R - 0.05 - 0.28); put('wood', block(w, 0.045, 0.32, 0.008), {at: [x, y, -11.1], along: 'x', ...OAK}); put('brass', block(w, 0.02, 0.016, 0.004), {at: [x, y, -10.935], ...RICH}) }
  }
}
/** Notes kept in glass: every bottle holds one color of light. */
function bottles(s) {
  const spots = []
  for (const x of [-0.92, -0.72, -0.5, 0.52, 0.74, 0.95]) spots.push([x, 0.805], [x, 1.325])
  for (let x = -0.95; x < 1; x += 0.23) spots.push([x, 1.845])
  for (const x of [-0.78, -0.55, -0.32, 0.34, 0.55, 0.78]) spots.push([x, 2.345])
  const hue = ['violet', 'amber', 'ice', 'blush', 'amber', 'sea', 'violet', 'ice', 'rose']
  spots.forEach(([dx, y], i) => {
    const q = 0.75 + 0.45 * some(i), at = [X + dx, y, -11.06 + 0.06 * (some(i + 40) - 0.5)], kind = i % 4, r = 0.055 * q
    const body = [[[r, 0], [r * 1.05, 0.02], [r, 0.13 * q], [r * 0.4, 0.16 * q], [r * 0.4, 0.2 * q]], [[r * 0.7, 0], [r * 1.35, 0.06 * q], [r * 1.2, 0.11 * q], [r * 0.35, 0.16 * q], [r * 0.35, 0.21 * q]], [[r * 0.9, 0], [r * 0.9, 0.17 * q], [r * 0.5, 0.2 * q], [r * 0.5, 0.22 * q]], [[r * 1.1, 0], [r * 0.6, 0.1 * q], [r * 1.0, 0.15 * q], [r * 0.4, 0.2 * q], [r * 0.4, 0.23 * q]]][kind], top = body.at(-1)
    s.add('crystal', turned(body, kind === 2 ? 6 : 14), {at, smooth: 30, ...cry(hue[(i * 5) % 9], 1.0), k: [1.1, 1, 0]})
    s.add('brass', turned([[top[0] * 1.25, -0.012], [top[0] * 1.35, 0.01], [top[0] * 0.8, 0.02], [top[0] * 1.1, 0.045], [0, 0.065]], 10), {at: [at[0], y + top[1], at[2]], smooth: 40, ...RICH})
    s.add('brass', turned([[r * 1.12, 0], [r * 1.14, 0.012], [r * 0.9, 0.014]], 14), {at, smooth: 40, ...OLD_GOLD})
  })
  // a fan of pearl in the middle of the top shelf
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.24; s.add('ivory', slab([[-0.018, 0.05], [0.018, 0.05], [0.036, 0.3], [0, 0.32], [-0.036, 0.3]], 0.012, 0.003).rotateZ(-a), {at: [X, 2.42, -11.05], a: '#f6e2cc', b: '#c89a7c', c: '#fff8ec'}) }
  s.add('brass', turned([[0.07, 0], [0.075, 0.012], [0.02, 0.03], [0.02, 0.08], [0.05, 0.1], [0, 0.13]], 14), {at: [X, 2.345, -11.05], smooth: 40, ...RICH})
  // a stand of wire with a small brass flyer on it, on the dais
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.add('brass', tube([[X - 0.82 + 0.17 * cos(a), 0.12, -10.72 + 0.17 * sin(a)], [X - 0.82 + 0.05 * cos(a), 0.45, -10.72 + 0.05 * sin(a)], [X - 0.82 + 0.13 * cos(a), 0.66, -10.72 + 0.13 * sin(a)]], 0.009, {n: 5}), {smooth: 40, ...RICH}) }
  s.add('brass', turned([[0.15, 0], [0.155, 0.015], [0, 0.02]], 20), {at: [X - 0.82, 0.655, -10.72], ...GOLD})
  s.add('enamel', warpBall(0.09, [X - 0.82, 0.76, -10.72], [1.5, 0.7, 0.8], 2), {smooth: 60, a: '#d8482c', b: '#5a1408', wear: 0.2})
  for (const d of [-1, 1]) s.add('brass', hull([[0, 0, 0], [0.12, 0.03, d * 0.16], [-0.02, 0.05, d * 0.18], [-0.06, 0.0, 0.0], [0.02, 0.03, d * 0.02]]), {at: [X - 0.82, 0.77, -10.72], ...RICH})
}
const M = [-1.72, 0.12, -10.5], at = (x, y, z) => [M[0] + x, M[1] + y, M[2] + z], SHOULDER = at(-0.16, 0.98, 0.02), NECK = at(0.02, 1.12, 0)
/** Ossiby: a neck like a stalk, a head as flat as a hat, a coat with one button for every sale. */
function merchant(s) {
  const COAT = {a: '#e6d0a4', b: '#8a6a40', c: '#fff2d4'}, SKIN = {a: '#8a5cc8', b: '#40247c', c: '#c89cf0'}, put = (k, g, o = {}) => s.add(k, g, {at: M, smooth: 50, ...o})
  for (const d of [-1, 1]) {
    put('vinyl', warpBall(0.1, [0.03 + d * 0.11, 0.05, 0.05], [0.85, 0.6, 1.35], 2), {a: '#2c2438', b: '#0e0a14', c: '#5a4c70'})
    put('cloth', tube([[0.02 + d * 0.1, 0.06, 0], [0.02 + d * 0.09, 0.34, 0]], 0.062, {n: 10}), {a: '#3a2c50', b: '#181024', c: '#5c4a78'})
  }
  put('cloth', turned([[0.31, 0.24], [0.3, 0.27], [0.24, 0.5], [0.185, 0.72], [0.19, 0.86], [0.175, 0.99], [0.09, 1.07], [0.075, 1.1]], 22).scale(1, 1, 0.76), {side: 'both', ...COAT})
  put('cloth', turned([[0.105, 1.06], [0.125, 1.1], [0.11, 1.16], [0.09, 1.13]], 18), {side: 'both', ...COAT, a: '#d0b480'})
  put('cloth', tube(Array.from({length: 13}, (_, i) => { const y = 0.26 + (i / 12) * 0.8, r = 0.305 - 0.13 * Math.min(1, (y - 0.24) / 0.48); return [-0.03, y, r * 0.79] }), 0.012, {n: 5}), {...COAT, a: '#b89a68'})
  put('rope', tube(Array.from({length: 25}, (_, i) => [0.197 * cos((i / 24) * TAU), 0.73, 0.155 * sin((i / 24) * TAU)]), 0.016, {n: 6}), {a: '#8a5a30', b: '#3a2010', c: '#d8a060'})
  for (let i = 0; i < 5; i++) put('brass', ball(0.022, 1), {at: at(0.03, 0.5 + i * 0.115, 0.158 + 0.02 * Math.abs(i - 2)), ...RICH})
  // the other arm on the back
  put('cloth', tube([[0.15, 0.98, 0], [0.31, 0.84, -0.02], [0.24, 0.68, -0.1], [0.1, 0.66, -0.17]], q => 0.075 - 0.012 * q, {n: 12}), {...COAT})
  // the arm that shows the wares: a note that shines
  s.part('arm')
  const arm = (k, g, o = {}) => put(k, g, {into: 'arm', ...o}), hand = [-0.5, 0.86, 0.2]
  arm('cloth', tube([[-0.13, 0.98, 0], [-0.31, 0.78, 0.06], [-0.42, 0.8, 0.15]], q => 0.075 + 0.022 * q, {n: 12}), {...COAT})
  arm('skin', tube([[-0.38, 0.79, 0.13], [-0.45, 0.83, 0.17], hand], 0.03, {n: 8}), {...SKIN})
  for (const [x, z] of [[-0.07, 0.03], [-0.03, 0.07], [0.05, 0.06], [0.05, -0.03]]) arm('skin', tube([hand, [hand[0] + x * 0.8, hand[1] - 0.004, hand[2] + z * 0.8], [hand[0] + x * 1.5, hand[1] + 0.055, hand[2] + z * 1.4]], q => 0.017 - 0.007 * q, {n: 6}), {...SKIN})
  const c = [hand[0], hand[1] + 0.2, hand[2] + 0.02]
  arm('brass', new T.TorusGeometry(0.115, 0.017, 8, 32).translate(...c), {...RICH})
  arm('lamp', turned([[0.1, -0.012], [0.1, 0.012], [0, 0.03]], 24).rotateX(PI / 2).translate(...c), {a: '#ffb030', c: '#fff4c0', k: [1.1]})
  arm('brass', new T.TorusGeometry(0.055, 0.007, 6, 24).translate(c[0], c[1], c[2] + 0.03), {...RICH})
  // neck and head
  s.part('head')
  const head = (k, g, o = {}) => put(k, g, {into: 'head', ...o})
  head('skin', tube([[0.02, 1.08, 0], [0.03, 1.24, 0.005], [0.03, 1.4, 0.01], [0.0, 1.5, 0.02]], q => 0.052 - 0.012 * sin(q * PI) + 0.02 * q * q, {n: 14}), {...SKIN})
  head('skin', warpBall(0.13, [-0.03, 1.55, 0.03], [1.5, 0.62, 1.12], 4), {...SKIN})
  head('skin', warpBall(0.13, [0.02, 1.615, 0.0], [1.95, 0.42, 1.3], 4), {...SKIN, a: '#9a6cd8'}) // the brim it was born with
  head('skin', warpBall(0.055, [0.1, 1.67, 0], [1.6, 0.45, 1.3], 2), {...SKIN, a: '#a87ce4'})
  for (let i = 0; i < 5; i++) head('skin', ball(0.014 + 0.006 * some(i), 1).translate(-0.14 + i * 0.07, 1.655 - 0.01 * Math.abs(i - 2), 0.06 + 0.02 * some(i + 4)), {a: '#d8b0ff', b: '#8a5cc8', c: '#ffe4ff'})
  for (const [x, z] of [[-0.1, 0.13], [0.055, 0.145]]) {
    head('eye', warpBall(0.034, [x, 1.565, z], [1, 1, 0.7], 3), {a: '#fff4dc', b: '#d8b890'})
    head('enamel', warpBall(0.017, [x - 0.008, 1.565, z + 0.02], [0.7, 1.15, 0.5], 2), {...BLACK})
    head('eye', ball(0.005, 1).translate(x, 1.577, z + 0.03), {a: '#ffffff', b: '#ffffff'})
    head('skin', turned([[0.04, 0], [0.037, 0.016], [0, 0.03]], 12).scale(1, 0.8, 0.8).rotateX(0.35).translate(x, 1.572, z - 0.003), {...SKIN, a: '#7a4cb8'})
  }
  head('enamel', tube([[-0.13, 1.525, 0.135], [-0.06, 1.497, 0.168], [0.02, 1.497, 0.17], [0.07, 1.52, 0.15]], q => 0.011 * sin(PI * Math.min(1, 0.15 + q * 0.8)), {n: 6}), {a: '#3a1448', b: '#1c0624'})
}
