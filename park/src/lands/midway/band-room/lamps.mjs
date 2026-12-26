// What hangs over the stage: four theater lamps with their doors, cables, and paper stars on long threads.
import {Set3, T, V, block, turned, tube, rope, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, IRON} from './looks.mjs'
import {cut, star, toward, rivet, swing} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, P = cut(0, 0, 1), LOFT = 5.18
/** The four lamps: where they hang, where they look, their light. light.mjs lets the beams begin there. */
export const SPOTS = [
  {p: P.at(256, 104, -3.86), d: [0.34, -1, 0.36], amber: true},
  {p: P.at(360, 34, -3.3), d: [0.2, -1, 0.42], amber: false},
  {p: P.at(1246, 124, -3.5), d: [-0.3, -1, 0.36], amber: false},
  {p: P.at(1304, 196, -3.95), d: [-0.34, -1, 0.42], amber: true},
]
function lampOf(s, {p, d, amber}, n) {
  const m = toward(p, p.map((v, i) => v + d[i])), o = {matrix: m}, k = 1.0
  // y runs along the light: a ribbed barrel, its hood, the lens
  s.add('steel', turned([[0, -0.2], [0.09, -0.2], [0.15, -0.16], [0.165, -0.06], [0.17, 0.12], [0.2, 0.16], [0.2, 0.2], [0.17, 0.2], [0.15, 0.13]], 20), {...o, smooth: 28, ...IRON, a: '#5a4a48'})
  for (const [y, r] of [[-0.09, 0.172], [0.05, 0.18]]) s.add('brass', turned([[r * 0.95, y - 0.025], [r * 1.04, y - 0.02], [r * 1.04, y + 0.02], [r * 0.95, y + 0.025]], 20), {...o, ...GOLD})
  s.add('brass', turned([[0.2, 0.15], [0.215, 0.158], [0.215, 0.2], [0.19, 0.212], [0.165, 0.2]], 24), {...o, smooth: 28, ...RICH})
  s.add('lamp', turned([[0, 0.15], [0.1, 0.16], [0.158, 0.175]].reverse(), 20), {...o, side: 'both', ...(amber ? {a: '#ff9a30', c: '#ffe8b0'} : {a: '#30d8c8', c: '#d0fff8'}), k: [1.5]})
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * PI + 0.5, q = m.clone().multiply(new T.Matrix4().makeRotationY(a))
    s.add('steel', block(0.2, 0.17, 0.008, 0.003), {matrix: q.clone().multiply(new T.Matrix4().compose(V(0, 0.28, 0.25), new T.Quaternion().setFromEuler(new T.Euler(0.55, 0, 0)), V(1, 1, 1))), ...IRON, a: '#5a3a2c'})
    s.add('brass', tube([[-0.09, 0.205, 0.206], [0.09, 0.205, 0.206]], 0.011, {n: 6, straight: true}), {matrix: q, ...GOLD})
    for (let j = 0; j < 3; j++) s.add('brass', rivet(0.01), {matrix: q.clone().multiply(new T.Matrix4().makeRotationY(j * 0.5).setPosition(0.18 * sin(j * 0.5), 0.05, 0.18 * cos(j * 0.5))), ...OLD_GOLD})
  }
  // the yoke and its hook on the pole
  const top = [p[0], p[1] + 0.34, p[2]]
  s.add('brass', tube([[p[0] - 0.205, p[1] - 0.0, p[2]], [p[0] - 0.225, p[1] + 0.2, p[2]], [p[0] - 0.12, p[1] + 0.32, p[2]], [p[0] + 0.12, p[1] + 0.32, p[2]], [p[0] + 0.225, p[1] + 0.2, p[2]], [p[0] + 0.205, p[1], p[2]]], 0.02 * k, {n: 6}), {smooth: 40, ...GOLD})
  for (const e of [-1, 1]) s.add('brass', turned([[0.045, 0], [0.045, 0.02], [0.02, 0.05], [0, 0.05]], 10).rotateZ(-e * PI / 2), {at: [p[0] + e * 0.2, p[1], p[2]], ...RICH})
  s.add('brass', tube([top, [p[0], LOFT, p[2]]], 0.026, {n: 8, straight: true}), {...OLD_GOLD})
  s.add('brass', turned([[0.03, -0.05], [0.05, -0.03], [0.05, 0.03], [0.03, 0.05]], 10), {at: [p[0], p[1] + 0.36, p[2]], ...RICH})
  // its cable
  s.add('rope', rope([p[0] + 0.05, p[1] + 0.2, p[2] - 0.1], [p[0] + (n < 2 ? -0.9 : 0.9), LOFT - 0.04, p[2] - 0.3 + 0.2 * (n % 2)], 0.3, 0.014), {a: '#6a4028', b: '#1c0e08', c: '#c89050'})
}
const STARS = [[82, 54, 9, 0, -3.4], [152, 122, 14, 1, -3.3], [403, 204, 9, 0, -4.4], [491, 191, 14, 2, -4], [541, 217, 9, 2, -4.4], [1131, 215, 10, 2, -4.3], [1090, 245, 8, 3, -4.6], [1474, 122, 10, 2, -3.6], [1545, 98, 9, 0, -4], [1517, 178, 8, 3, -4.6], [1520, 216, 8, 0, -5], [1575, 292, 9, 0, -5], [1628, 88, 18, 4, -3.4], [1567, 178, 27, 4, -3.4], [36, 200, 43, 4, -2.75], [118, 390, 10, 4, -5.2], [204, 388, 11, 2, -5.1], [640, 214, 8, 1, -4.6], [980, 226, 9, 0, -4.5]]
const PAPER = [['#ff9c5c', '#8a3a14'], ['#48d8c8', '#0c4a4c'], ['#ff6a8c', '#701c38'], ['#e8dcd8', '#7a6470'], ['#ffbe58', '#8a4a10']]
export function build() {
  const s = new Set3('lamps')
  SPOTS.forEach((l, i) => lampOf(s, l, i))
  STARS.forEach(([u, v, r, c, z], i) => {
    const p = P.at(u, v, z), R = P.wide(r, u, v, z) * 1.05, into = 'star' + (i % 4), t = i * 1.9
    if (i < 4) s.part(into)
    if (r > 15) {
      s.add('lamp', star(R, R * 0.46, R * 0.34), {into, at: p, turn: [0, 0.25 * sin(t), 0.2 * cos(t)], a: '#ffae3c', c: '#ffdf94', k: [0.42]})
      s.add('brass', star(R * 1.03, R * 0.47, R * 0.25), {into, at: [p[0], p[1], p[2] - 0.012], turn: [0, 0.25 * sin(t), 0.2 * cos(t)], ...RICH})
    } else s.add('paper', star(R, R * 0.45, R * 0.4), {into, at: p, turn: [0, 0.4 * sin(t), 0.3 * cos(t)], a: PAPER[c][0], b: PAPER[c][1], wear: 0.3})
    s.add('brass', tube([[p[0], p[1] + R * 0.95, p[2]], [p[0], LOFT, p[2]]], r > 15 ? 0.007 : 0.0035, {n: 4, straight: true}), {into, ...OLD_GOLD})
  })
  // the star on the crooked arm over the gallery
  const E = cut(1160, 160, 3), z = -5.35, q = E.at(905, 368, z), arm = [[652, 500], [652, 412], [782, 368], [782, 290], [882, 238], [900, 225]].map(([u, v]) => E.at(u, v, z - 0.1))
  s.add('brass', tube(arm, 0.032, {n: 4, straight: true}), {...GOLD})
  s.add('brass', turned([[0.03, -0.22], [0.045, -0.2], [0.045, 0.12], [0.06, 0.14], [0.06, 0.2], [0.035, 0.24], [0.05, 0.28], [0.02, 0.36], [0, 0.38]], 10), {at: E.at(890, 170, z), smooth: 30, ...RICH})
  const R = E.wide(92, 905, 368, z)
  s.add('lamp', star(R, R * 0.46, R * 0.34), {at: q, turn: [0, -0.2, 0.08], a: '#ffae3c', c: '#ffdf94', k: [0.42]})
  s.add('brass', star(R * 1.03, R * 0.47, R * 0.25), {at: [q[0], q[1], q[2] - 0.012], turn: [0, -0.2, 0.08], ...RICH})
  const group = s.finish(), g = [0, 1, 2, 3].map(i => group.getObjectByName('star' + i))
  return {group, tick: t => g.forEach((o, i) => swing(o, [0.5, LOFT, -4], 0.012 * sin(t * 0.7 + i), 0, 0.014 * sin(t * 0.55 + i * 1.7)))}
}
