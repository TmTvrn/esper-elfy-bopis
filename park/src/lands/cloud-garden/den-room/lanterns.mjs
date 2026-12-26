// What hangs from the vault: moon lanterns, sleeping stars, and ribbons of glass behind the throne.
import {Set3, turned, tube, slab, leaf, PI} from '../../../style/pbr/kit.mjs'
import {RICH, ROPE, GLOW} from './looks.mjs'
import {lantern, crescent, softStar, some} from './parts.mjs'

export const ready = true
const {sin} = Math
/** [x, y of its hat, z, radius, side of the moon]. The three great ones hang where they always hung. */
const LAMPS = [[-2.2, 3.52, -4.25, 0.36, -1], [3.05, 3.42, -4.25, 0.35, 1], [0.72, 2.98, -5.55, 0.2, -1], [-3.3, 3.05, -8.0, 0.22, 1], [3.4, 2.9, -7.4, 0.2, 1], [-5.2, 3.3, -5.6, 0.22, -1], [-4.4, 3.4, -2.0, 0.26, 1], [2.9, 3.0, -11.2, 0.2, -1], [-1.9, 3.0, -11.4, 0.2, 1]]
const STARS = [[-1.1, 2.78, -4.7, 0.24], [-0.66, 2.55, -4.6, 0.21], [-0.3, 2.72, -5.0, 0.17], [2.1, 2.72, -5.0, 0.16], [2.42, 2.78, -4.9, 0.18], [-3.6, 3.0, -3.4, 0.2], [4.2, 3.0, -2.4, 0.2]]

export function build() {
  const s = new Set3('lanterns')
  LAMPS.forEach(([x, y, z, R, side], i) => {
    s.part('lamp' + i, [x, 5.7, z])
    const o = {into: 'lamp' + i, at: [0, y - 5.7, 0]}
    lantern(s, o, R, i < 3 ? 0.72 : 0.62)
    s.add('brass', tube([[0, y - 5.7 + 0.4 * R, 0], [0, 0, 0]], 0.012, {n: 6, straight: true}), {into: o.into, ...RICH})
    if (i < 2) for (const d of [-0.05, 0.05]) s.add('brass', tube([[d, y - 5.7 + 0.3 * R, 0.02], [d * 0.6, 0, 0.02]], 0.008, {n: 5, straight: true}), {into: o.into, ...RICH})
    // the moon it wears on one side, pitted like cheese
    s.add('ceramic', crescent(R * 1.22, R * 0.5, 0.36).rotateZ(side < 0 ? 0.12 : PI - 0.12), {into: o.into, at: [side * R * 0.95, y - 5.7 - R * 1.0, R * 0.35], smooth: 30, a: '#e8b450', b: '#8a5418', c: '#ffe8a8'})
    for (let k = 0; k < 6; k++) { const a = PI * (0.65 + 0.7 * some(i, k)) + (side < 0 ? 0 : PI); s.add('brass', turned([[R * 0.05, 0], [R * 0.07, R * 0.015], [R * 0.04, R * 0.02]], 10).rotateX(PI / 2), {into: o.into, at: [side * R * 0.95 + R * 0.95 * Math.cos(a), y - 5.7 - R * 1.0 + R * 0.95 * sin(a), R * 0.35 + R * 0.36], smooth: 40, a: '#c88c34', b: '#6a3c10'}) }
  })
  STARS.forEach(([x, y, z, r], i) => {
    const into = 'star' + i
    s.part(into, [x, y + 0.9, z])
    s.add('rope', tube([[0, 0.9, 0], [0, -0.9 + r, 0]], 0.007, {n: 5, straight: true}), {into, ...ROPE})
    const m = (k, g, o) => s.add(k, g, {into, at: [0, -0.9, 0], turn: [0, -x * 0.12, 0], smooth: 60, ...o})
    m('lamp', softStar(r, r * 0.6), {a: '#ffd890', c: '#fff4d4', k: [0.34]})
    for (const d of [-1, 1]) {
      m('leaf', leaf(r * 0.62, r * 0.42, 0.5, 4).rotateZ(-d * 0.95).translate(0, r * 0.86, 0), {smooth: 0, side: 'both', a: '#4fae9a', b: '#1c5a54', c: '#a8ecd4'})
      m('enamel', tube([[d * r * 0.42, r * 0.02, r * 0.27], [d * r * 0.28, -r * 0.06, r * 0.31], [d * r * 0.14, r * 0.02, r * 0.32]], r * 0.024, {n: 5}), {a: '#5a2c3c', b: '#2a1018'})
      m('enamel', turned([[r * 0.09, 0], [0, r * 0.02]], 10).rotateX(PI / 2).translate(d * r * 0.42, -r * 0.13, r * 0.262), {a: '#f08c80', b: '#c05c5c', rough: 0.8})
    }
    m('enamel', tube([[-r * 0.09, -r * 0.13, r * 0.31], [0, -r * 0.18, r * 0.31], [r * 0.09, -r * 0.13, r * 0.31]], r * 0.022, {n: 5}), {a: '#5a2c3c', b: '#2a1018'})
  })
  // ribbons of glass on a cord, z -7.7, as wide as the throne and more
  const hue = ['#a86cf0', '#58c8d8', '#f08cc0', '#7a8cf4', '#f0b060', '#68d0a8', '#c890f8']
  s.add('rope', tube([[-1.5, 3.12, -7.7], [-0.4, 2.98, -7.75], [0.7, 2.94, -7.75], [1.8, 2.98, -7.75], [2.9, 3.12, -7.7]], 0.016, {n: 6}), {...ROPE})
  for (let i = 0; i < 22; i++) {
    const x = -1.4 + i * 0.2, long = 0.42 + 0.3 * some(i, 5), y = 2.94 + 0.05 * ((x - 0.7) / 2) ** 2 * 3
    s.add('crystal', slab([[-0.045, 0], [0.045, 0], [0.045, long], [-0.045, long]].map(([a, b]) => [a, b - long]), 0.03, 0.01), {at: [x, y - 0.05, -7.76], turn: [0, some(i, 2) - 0.5, 0], a: hue[i % 7], b: '#2a1450', c: '#fff0ff', k: [0.6, 1, 0.6]})
    s.add('brass', turned([[0.014, 0], [0.022, -0.02], [0, -0.06]], 8), {at: [x, y - 0.05 - long, -7.745], ...RICH})
  }
  for (const [x, y, z, r] of [[1.5, 2.9, -7.2, 0.1], [-0.9, 2.95, -7.3, 0.09], [-3.9, 3.0, -6.8, 0.12], [4.4, 3.05, -9.4, 0.13]]) { s.add('lamp', turned([[0, -r], [r * 0.7, -r * 0.7], [r, 0], [r * 0.7, r * 0.7], [0.03, r]], 16), {at: [x, y, z], smooth: 60, a: '#c088f0', c: '#fbe8ff', k: [0.6]}); s.add('brass', turned([[0.05, 0], [0.06, 0.02], [0.02, 0.05], [0, 0.07]], 12), {at: [x, y + r * 0.96, z], ...RICH}); s.add('rope', tube([[x, y + r, z], [x, 5.4, z]], 0.007, {n: 4, straight: true}), {...ROPE}) }
  const group = s.finish(), all = [...LAMPS.map((_, i) => ['lamp' + i, 0.018]), ...STARS.map((_, i) => ['star' + i, 0.035])].map(([n, a], i) => [group.getObjectByName(n), a, i])
  return {group, tick: t => { for (const [g, a, i] of all) { g.rotation.z = a * sin(t * 0.7 + i * 1.7); g.rotation.x = a * 0.7 * sin(t * 0.53 + i * 2.3) } }}
}
