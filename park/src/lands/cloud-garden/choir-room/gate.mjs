// The Gyreway turn gate: a ring of plates, vents and lamps around a door of turning light, fed by two ribbed hoses.
import {Set3, T, block, slab, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {GOLD, RICH, OLD_GOLD, BLACK} from './looks.mjs'
import {ray, rivet, star, button} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
const CREAM = {a: '#e6dcd4', b: '#7a6a66', c: '#fff6ea', wear: 0.3, rough: 0.3}, RUST = {a: '#d06a2a', b: '#5a2410', c: '#ff9c50', wear: 0.28, rough: 0.28}, STEEL = {a: '#5a5668', b: '#221e2c', c: '#8a7468'}, NIGHT = {a: '#2a2848', b: '#0c0a1c', wear: 0.2, rough: 0.25}
const AQUA = {a: '#36d8ff', c: '#d0fbff', k: [0.7]}, AMBER = {a: '#ffae38', c: '#ffe9b0', k: [1.0]}
const some = i => { const v = sin(i * 78.2 + 0.7) * 43758.5; return v - Math.floor(v) }
/** Built from the front: x runs along the wall away from the entrance, +z looks into the aisle. */
const FRAME = new T.Matrix4().makeRotationY(PI / 2).setPosition(-3.1, 0, -6.5), MID = 1.5
/** A plate of the ring from angle a to b, between two radii. */
const plate = (a, b, r0, r1, deep, bevel = 0.022) => {
  const n = 4, p = (r, i) => { const t = a + ((b - a) * i) / n; return [r * cos(t), r * sin(t)] }
  return slab([...Array.from({length: n + 1}, (_, i) => p(r1, i)), ...Array.from({length: n + 1}, (_, i) => p(r0, n - i))], deep, bevel)
}
export function build() {
  const s = new Set3('gate'), put = (k, g, o = {}) => s.add(k, g, {matrix: FRAME, ...o}), up = (k, g, o = {}) => put(k, g.translate(0, MID, 0), o)
  base(put)
  // the ring: a dark core, then plates in two rows, no two alike
  up('steel', turned([[0.84, -0.27], [1.05, -0.29], [1.1, -0.2], [1.1, 0.2], [1.05, 0.27], [0.86, 0.25], [0.84, 0.2]], 40).rotateX(PI / 2), {smooth: 30, ...STEEL})
  up('steel', turned([[0.84, 0.2], [0.8, 0.1], [0.8, -0.27], [0.84, -0.27]], 40).rotateX(PI / 2), {smooth: 30, ...STEEL})
  const N = 16
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + 0.02, b = ((i + 1) / N) * TAU - 0.02, m = (a + b) / 2, look = [CREAM, RUST, CREAM, NIGHT, RUST, CREAM, NIGHT, RUST][(i * 3) % 8], r1 = 1.2 + 0.035 * (i % 3), wide = 0.6 + 0.05 * (i % 2)
    // over the back of the ring, seen from the entrance
    up('enamel', plate(a, b, 1.06, r1, wide).translate(0, 0, -wide / 2 - 0.02), {...look, smooth: 24})
    // on its face, cut in two
    const cut = 0.93 + 0.05 * (i % 2), other = [NIGHT, CREAM, RUST][(i * 5) % 3]
    up('enamel', plate(a, b, cut + 0.012, 1.11, 0.1 + 0.03 * (i % 2)).translate(0, 0, 0.22), {...look, smooth: 24})
    up('enamel', plate(a, b, 0.84, cut - 0.012, 0.07).translate(0, 0, 0.22), {...other, smooth: 24})
    const at = (r, z) => new T.Matrix4().makeRotationZ(m - PI / 2).setPosition(r * cos(m), MID + r * sin(m), z), on = (r, z) => ({matrix: FRAME.clone().multiply(at(r, z))})
    const face = 0.32 + 0.03 * (i % 2)
    if (i % 4 === 0) button(s, {matrix: on(1.03, face).matrix.multiply(new T.Matrix4().makeRotationX(PI / 2))}, 0.05, 1.1)
    if (i % 4 === 1) for (const d of [-0.05, 0, 0.05]) s.add('lamp', block(0.026, 0.085, 0.016, 0.005), {...on(1.03, face), at: [d, 0, 0.002], ...AQUA})
    if (i % 4 === 2) for (const d of [-0.075, -0.025, 0.025, 0.075]) s.add('enamel', block(0.02, 0.1, 0.012, 0.004), {...on(1.03, face), at: [d, 0, 0.001], ...BLACK})
    if (i % 4 === 3) s.add('brass', star(0.05, 0.02, 0.02, 4), {...on(1.03, face), ...RICH})
    for (const [u, v] of [[-0.16, 0.05], [0.16, 0.05], [-0.15, -0.05], [0.15, -0.05]]) s.add('brass', rivet(0.012), {...on(1.03, face), at: [u, v, 0], ...OLD_GOLD})
    // the outer side of the ring
    const back = FRAME.clone().multiply(new T.Matrix4().makeTranslation(0, MID, 0)).multiply(new T.Matrix4().makeRotationZ(m - PI / 2)).multiply(new T.Matrix4().makeTranslation(0, r1, -0.02)).multiply(new T.Matrix4().makeRotationX(-PI / 2)), q = {matrix: back}
    for (const [u, v] of [[-0.17, 0.24], [0.17, 0.24], [-0.17, -0.24], [0.17, -0.24]]) s.add('brass', rivet(0.014), {...q, at: [u, v, 0], ...OLD_GOLD})
    if (i % 3 === 0) for (const d of [-0.09, -0.03, 0.03, 0.09]) s.add('enamel', block(0.24, 0.026, 0.012, 0.004), {...q, at: [0, d, 0.002], ...BLACK})
    if (i % 3 === 1) { s.add('enamel', block(0.3, 0.2, 0.03, 0.01), {...q, at: [0, 0.04, 0.004], ...NIGHT}); for (const d of [-0.08, 0, 0.08]) s.add('lamp', block(0.046, 0.13, 0.02, 0.006), {...q, at: [d, 0.04, 0.014], ...AQUA}) }
    if (i % 3 === 2) s.add('enamel', block(0.22, 0.3, 0.03, 0.01), {...q, at: [0.04, 0, 0.004], ...(i % 2 ? CREAM : RUST)})
    // a joint between two plates
    if (i % 2) up('brass', plate(b - 0.004, b + 0.044, 0.83, 1.14, 0.36, 0.01), {...OLD_GOLD})
  }
  up('brass', turned([[0.83, 0.2], [0.865, 0.24], [0.865, 0.3], [0.83, 0.32], [0.81, 0.28]], 48).rotateX(PI / 2), {smooth: 24, ...RICH})
  up('lamp', new T.TorusGeometry(0.8, 0.016, 6, 64), {...AQUA, k: [1.1]})
  door(s)
  // hoses: from the top to the wall, from the foot along the wall
  hose(s, [[0.1, 2.72, -0.2], [-0.3, 2.86, -0.5], [-0.8, 2.6, -0.95], [-1.0, 2.0, -1.2], [-0.95, 1.3, -1.36]], 0.085)
  hose(s, [[0.35, 2.68, -0.16], [-0.05, 2.98, -0.6], [-0.6, 2.9, -1.1], [-1.12, 2.5, -1.5]], 0.055)
  hose(s, [[-1.24, 0.17, -0.2], [-1.6, 0.13, -0.3], [-1.75, 0.12, -0.75], [-1.7, 0.2, -1.3], [-1.7, 0.4, -1.55]], 0.095)
  put('brass', turned([[0.16, 0], [0.18, 0.02], [0.18, 0.08], [0.12, 0.1]], 16).translate(0.12, 2.68, -0.18), {smooth: 24, ...GOLD})
  const group = s.finish(), g = [0, 1, 2, 3].map(i => group.getObjectByName('turn' + i)), axis = new T.Vector3(1, 0, 0), q = new T.Quaternion(), mid = new T.Vector3(-3.1, MID, -6.5)
  return {group, tick: t => g.forEach((e, i) => { e.quaternion.copy(q.setFromAxisAngle(axis, t * [0.5, 0.32, -0.2, 0.75][i])); e.position.copy(mid).sub(mid.clone().applyQuaternion(e.quaternion)) })}
}
/** What turns in the ring: a deep blue bowl, arms of light, small bright grains. */
function door(s) {
  const put = (into, k, g, o) => s.add(k, g.translate(0, MID, 0), {into, matrix: FRAME, ...o})
  for (let i = 0; i < 4; i++) s.part('turn' + i)
  const bowl = [['#3a48e0', 0.8, 0.66, 0.0], ['#4a34d8', 0.66, 0.5, -0.05], ['#5a2cc8', 0.5, 0.33, -0.1], ['#7a3ce0', 0.33, 0.16, -0.15], ['#d8b8ff', 0.16, 0, -0.2]]
  bowl.forEach(([a, r1, r0, z], i) => s.add('lamp', turned([[r1, z], [r0, z - 0.05]], 40).rotateX(PI / 2).translate(0, MID, 0), {matrix: FRAME, a, c: a, k: [0.12 + 0.1 * i]}))
  const arms = [['#7adcff', 0.76, 3.6, 0], ['#a880ff', 0.7, 3.2, 1.3], ['#ff9cf0', 0.62, 3.8, 2.5], ['#6a9cff', 0.77, 2.6, 3.4], ['#e8d8ff', 0.5, 4.2, 4.4], ['#58c0ff', 0.72, 3.0, 5.4], ['#c890ff', 0.78, 2.2, 0.7]]
  arms.forEach(([a, r, w, t0], i) => put('turn' + (i % 3), 'lamp', tube(Array.from({length: 26}, (_, k) => { const u = k / 25, q = r * (1 - 0.86 * u), t = t0 + w * u; return [q * cos(t), q * sin(t), 0.02 - 0.2 * u] }), u => 0.021 * sin(PI * Math.min(1, 0.05 + u)) ** 0.8 + 0.002, {n: 5, steps: 50}), {a, c: '#f4f0ff', k: [0.95]}))
  for (let i = 0; i < 34; i++) { const r = 0.14 + 0.62 * Math.sqrt(some(i)), t = some(i + 50) * TAU; put('turn3', 'lamp', ball(0.006 + 0.008 * some(i + 9), 0).translate(r * cos(t), r * sin(t), 0.06 - 0.16 * (1 - r)), {a: i % 3 ? '#cfe8ff' : '#ffd0f8', c: '#ffffff', k: [1.2]}) }
  put('turn2', 'lamp', tube(Array.from({length: 20}, (_, k) => [0.6 * cos((k / 20) * TAU), 0.6 * sin((k / 20) * TAU) * 0.94, 0.06 * sin((k / 20) * TAU)]), 0.008, {n: 5, steps: 60, closed: true}), {a: '#ffa468', c: '#ffe0b0', k: [0.9]})
}
function hose(s, points, r) {
  const c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), n = Math.round(c.getLength() / (r * 0.52))
  s.add('vinyl', tube(points, r * 0.86, {n: 12, steps: 50}), {matrix: FRAME, smooth: 50, a: '#3a3240', b: '#17131c', c: '#6a5e70'})
  const up = new T.Vector3(0, 0, 1)
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), q = new T.Quaternion().setFromUnitVectors(up, c.getTangentAt(i / n)), end = i < 2 || i > n - 2
    s.add(end ? 'brass' : 'vinyl', new T.TorusGeometry(r, r * (end ? 0.24 : 0.17), 6, 14), {matrix: FRAME.clone().multiply(new T.Matrix4().compose(p, q, new T.Vector3(1, 1, 1))), smooth: 50, ...(end ? GOLD : {a: '#4a4250', b: '#1c1820', c: '#8a7c90'})})
  }
}
/** The plinth: 2.54 by 1.04 m as ever, corners cut, lights in its ends, the name on its side. */
function base(put) {
  const deck = (w, d, y0, y1, bevel = 0.02) => slab([[-w + 0.24, -d], [w - 0.24, -d], [w, -d + 0.24], [w, d - 0.24], [w - 0.24, d], [-w + 0.24, d], [-w, d - 0.24], [-w, -d + 0.24]], y1 - y0, bevel).rotateX(-PI / 2).translate(0, y0, 0)
  put('steel', deck(1.27, 0.52, 0, 0.07), {...STEEL})
  put('enamel', deck(1.22, 0.49, 0.06, 0.3, 0.012), {...NIGHT})
  put('steel', deck(1.27, 0.52, 0.29, 0.37), {a: '#a8a0ac', b: '#4a4450', c: '#8a6a58'})
  put('lamp', deck(1.235, 0.5, 0.275, 0.292, 0.002), {...AQUA, k: [0.6]})
  put('enamel', deck(0.92, 0.42, 0.36, 0.44), {...RUST})
  put('steel', deck(0.72, 0.38, 0.43, 0.52), {...STEEL})
  put('brass', deck(0.93, 0.43, 0.42, 0.445, 0.004), {...GOLD})
  // the cradle on both sides of the ring
  for (const d of [-1, 1]) {
    put('steel', slab([[0, 0], [0.44, 0], [0.4, 0.2], [0.24, 0.42], [0.1, 0.36], [0, 0.12]].map(([x, y]) => [d * (0.42 + x), 0.44 + y]), 0.6, 0.02).translate(0, 0, -0.3), {...STEEL, side: 'both'})
    put('enamel', block(0.2, 0.3, 0.68, 0.03).rotateZ(-d * 0.75).translate(d * 0.72, 0.66, 0), {...(d < 0 ? RUST : CREAM)})
    // lit bays at both ends
    for (const z of [-0.2, 0, 0.2]) { put('steel', block(0.03, 0.17, 0.19, 0.01).translate(d * 1.225, 0.18, z), {...STEEL}); put('lamp', block(0.03, 0.115, 0.145, 0.008).translate(d * 1.234, 0.18, z), {...AQUA, k: [0.55]}) }
    put('brass', ray(0.1, 0.14).rotateY(d * PI / 4).translate(d * 1.12, 0.18, 0.395), {...RICH})
  }
  for (const z of [1, -1]) {
    const o = z > 0 ? 0 : PI, W = 0.82, frame = k => [[-W + k + 0.07, -0.115 + k], [W - k - 0.07, -0.115 + k], [W - k, 0], [W - k - 0.07, 0.115 - k], [-W + k + 0.07, 0.115 - k], [-W + k, 0]], at = g => g.rotateY(o).translate(0, 0.18, z * 0.49)
    put('enamel', at(slab(frame(0.024), 0.05, 0.004)), {...BLACK, a: '#141028'})
    put('brass', at(slab(frame(0), 0.042, 0.01)), {...RICH})
    put('brass', at(lettering('GYREWAY', 0.15, 0.03, {lean: 0.16, thick: 0.24, thin: 0.12, gap: 0.12}).geo.translate(-0.01, -0.075, 0.05)), {...RICH, a: '#ffe0a0', b: '#8a5418'})
  }
}
