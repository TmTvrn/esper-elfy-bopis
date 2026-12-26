// The vault of the den: lengths of thin cloth gathered on gold cords, apricot over the pit and lilac toward the walls, with lace along the hems.
import {Set3, T, V, block, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {RICH, ROPE, GAUZE, LILAC, CREAM, JADE, GLOW, PATCH} from './looks.mjs'
import {PIT, WEST, EAST, BACK, FRONT, sheet, softStar, stitches} from './parts.mjs'

export const ready = true
const {sin, cos, min, max} = Math
const N = 14, C = [PIT[0], -3.3], RIM = 4.1
/** How high the cloth hangs at distance r from the middle, on a cord: high over the steps, low behind the throne. */
const low = a => 3.95 - 0.85 * max(0, -cos(a)) ** 1.5 + 0.55 * max(0, cos(a))
const lift = (a, r) => { const t = min(1, r / RIM); return 4.62 + (low(a) - 4.62) * t ** 1.6 }
const at = (a, r, y = 0) => [C[0] + r * sin(a), lift(a, r) + y, C[1] + r * cos(a)]

export function build() {
  const s = new Set3('canopy')
  sail(s)
  drapes(s)
  cords(s)
  s.add('brass', turned([[0, -0.34], [0.05, -0.32], [0.035, -0.26], [0.12, -0.22], [0.1, -0.17], [0.26, -0.11], [0.36, -0.02], [0.38, 0.05], [0.24, 0.12], [0.1, 0.2], [0.04, 0.5], [0, 0.5]], 28), {at: [C[0], 4.5, C[1]], smooth: 34, ...RICH, a: '#c08c50'})
  return {group: s.finish()}
}
/** How far a gore sags at u between its two cords. */
const sagAt = (u, r) => -0.62 * (4 * u * (1 - u)) ** 0.75 * (0.12 + 0.88 * min(1, r / RIM))
/** Twelve gores between the cords. Each sags between them and is gathered in fine folds. */
function sail(s) {
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * TAU, a1 = ((i + 1) / N) * TAU, warm = i % 2
    const g = sheet((u, v) => { const r = 0.16 + (RIM - 0.16) * v, a = a0 + (a1 - a0) * u, w = 4 * u * (1 - u), fold = v ** 0.7 * 0.03 * sin(u * 30 + v * 2.5 * sin(i * 2.1)) * (0.35 + 0.65 * sin(v * PI)) + v * 0.01 * sin(u * 47 + i + v * 2); return at(a, r, sagAt(u, r) + fold) }, 30, 12)
    s.add('cloth', g, {side: 'both', smooth: 60, ...GAUZE, a: warm ? '#ffcfa8' : '#f2bcc0', b: warm ? '#e0a080' : '#c890a4', c: '#fff4e4', k: [300, 0, 1.1]})
  }
  // a hem of lace where the sail ends
  for (let i = 0; i < N; i++) { const a0 = (i / N) * TAU, a1 = ((i + 1) / N) * TAU; lace(s, Array.from({length: 9}, (_, k) => { const u = k / 8; return at(a0 + (a1 - a0) * u, RIM, sagAt(u, RIM)) }), 0.12) }
  // patches sewn on from below
  for (const [a, r, k, q] of [[-0.55, 1.5, 5, 0.17], [0.42, 2.2, 0, 0.16], [2.4, 1.6, 2, 0.15], [-2.0, 2.3, 4, 0.17], [0.2, 0.95, 2, 0.12]]) {
    const u = (((a / TAU) * N) % 1 + 1) % 1, sag = sagAt(u, r), p = V(at(a, r, sag - 0.045)), e = V(at(a, r + 0.1, sag - 0.045)).sub(p).normalize(), x = V(cos(a), 0, -sin(a)), n = x.clone().cross(e).normalize(), m = new T.Matrix4().makeBasis(x, e, n).setPosition(p).multiply(new T.Matrix4().makeRotationZ(0.7 + k))
    s.add('cloth', block(2 * q, 2 * q, 0.012, 0.004), {matrix: m, ...PATCH[k]})
    const c = [[-q, -q], [q, -q], [q, q], [-q, q]].map(([X, Y]) => [X * 0.88, Y * 0.88])
    for (const z of [-0.009, 0.009]) for (let j = 0; j < 4; j++) stitches(s, [c[j], c[(j + 1) % 4]].map(([X, Y]) => V(X, Y, z).applyMatrix4(m).toArray()), {step: 0.045, r: 0.005})
  }
}
/** Lace: a band and a row of loops below it. */
function lace(s, points, h) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p))), L = c.getLength(), n = Math.round(L / 0.07), P = c.getSpacedPoints(n)
  s.add('cloth', sheet((u, v) => { const p = c.getPointAt(u); return [p.x, p.y - v * h * 0.5, p.z] }, 12, 1), {side: 'both', ...CREAM})
  for (let i = 0; i < n; i++) { const [a, b] = [P[i], P[i + 1]], m = a.clone().add(b).multiplyScalar(0.5); s.add('cloth', tube([[a.x, a.y - h * 0.5, a.z], [m.x, m.y - h, m.z], [b.x, b.y - h * 0.5, b.z]], 0.009, {n: 3, steps: 4}), {...CREAM}) }
}
/** Outside the ring: lilac lengths from the ring to the walls, in deep bows. They leave the lamps of the park free. */
function drapes(s) {
  const edge = a => { const d = [sin(a), cos(a)], t = []; if (d[0] > 0.01) t.push((EAST - 0.15 - C[0]) / d[0]); if (d[0] < -0.01) t.push((WEST + 0.15 - C[0]) / d[0]); if (d[1] > 0.01) t.push((FRONT - 0.1 - C[1]) / d[1]); if (d[1] < -0.01) t.push((BACK + 0.1 - C[1]) / d[1]); return min(...t) }
  const M = 24
  for (let i = 0; i < M; i++) {
    const a0 = (i / M) * TAU, a1 = ((i + 1) / M) * TAU, f = a => { const e = edge(a); return [C[0] + e * sin(a), C[1] + e * cos(a), e] }
    // a corner of the room inside the piece is reached by going along both walls
    const g = sheet((u, v) => { const a = a0 + (a1 - a0) * u, r0 = RIM - 0.25, [x1, z1, e] = f(a), x0 = C[0] + r0 * sin(a), z0 = C[1] + r0 * cos(a), h = lift(a, r0) + 0.25, w = 4 * u * (1 - u), long = max(0, e - r0), bow = sin(v * PI); return [x0 + (x1 - x0) * v, h + (5.5 - h) * v - (0.1 + 0.08 * long) * bow - 0.16 * w ** 0.8 * (0.4 + 0.6 * bow) + 0.028 * sin(u * 26 + v * 3 + i) + 0.015 * sin(u * 59), z0 + (z1 - z0) * v] }, 18, 8)
    s.add('cloth', g, {side: 'both', smooth: 60, ...LILAC, a: ['#b49ccc', '#c8b0d8', '#a48cbc'][i % 3], k: [300, 0, 0.5]})
  }
  // shorter swags in front of them, lace along their hems
  for (const [x0, z0, x1, z1, y, deep] of [[WEST + 0.3, -3.2, -3.1, -1.2, 5.0, 0.62], [WEST + 0.3, -7.8, WEST + 0.6, -3.2, 5.1, 0.55], [-3.1, -1.2, 1.0, -0.4, 5.1, 0.5], [1.0, -0.4, 5.1, -1.6, 5.1, 0.5], [5.1, -1.6, 5.0, -7.6, 5.2, 0.42], [WEST + 0.6, -7.8, -4.2, -11.6, 5.0, 0.5], [-4.2, -11.6, 0.8, -12.4, 4.9, 0.55], [0.8, -12.4, 5.0, -11.4, 4.9, 0.5]]) {
    const nx = -(z1 - z0), nz = x1 - x0, l = Math.hypot(nx, nz), P = (u, v) => { const w = (4 * u * (1 - u)) ** 0.8, k = 0.12 * sin(v * 9 + u * 3) * w; return [x0 + (x1 - x0) * u + (nx / l) * k, y + 0.5 * (1 - v) - deep * w * (0.35 + 0.65 * v), z0 + (z1 - z0) * u + (nz / l) * k] }
    s.add('cloth', sheet(P, 20, 8), {side: 'both', smooth: 60, ...LILAC, a: '#b8a0cc', k: [300, 0, 0.5]})
    lace(s, Array.from({length: 13}, (_, i) => P(i / 12, 1)), 0.13)
  }
}
/** Gold cords under the seams, beads of jade on the bows between them, small stars and drops of light. */
function cords(s) {
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU, b = ((i + 1) / N) * TAU
    s.add('rope', tube([0.2, 0.7, 1.3, 1.9, 2.5, 3.1, 3.7, RIM].map(r => at(a, r, -0.035)), 0.021, {n: 6, steps: 30}), {smooth: 50, ...ROPE})
    s.add('brass', turned([[0, -0.1], [0.05, -0.09], [0.1, -0.05], [0.12, 0], [0.09, 0.05], [0, 0.08]], 14), {at: at(a, 2.7, -0.06), smooth: 40, ...RICH})
    // bows from boss to boss
    const p = V(at(a, 2.7, -0.1)), q = V(at(b, 2.7, -0.1)), m = p.clone().lerp(q, 0.5).sub(V(0, 0.52, 0)), bow = new T.CatmullRomCurve3([p, p.clone().lerp(m, 0.55).add(V(0, -0.1, 0)), m, q.clone().lerp(m, 0.55).add(V(0, -0.1, 0)), q])
    s.add('rope', tube(bow.getPoints(12).map(v => v.toArray()), 0.013, {n: 6, steps: 26}), {smooth: 50, ...ROPE})
    s.add('ceramic', turned([[0, -0.12], [0.05, -0.1], [0.085, 0], [0.05, 0.1], [0, 0.12]], 10), {at: [m.x, m.y - 0.05, m.z], smooth: 24, ...JADE})
    s.add('rope', tube([[m.x, m.y - 0.16, m.z], [m.x, m.y - 0.4, m.z]], 0.005, {n: 4, straight: true}), {...ROPE})
    if (i % 2) s.add('lamp', softStar(0.12), {at: [m.x, m.y - 0.5, m.z], smooth: 60, ...GLOW, a: '#ffc860', k: [0.8]})
    else s.add('lamp', ball(0.045, 2), {at: [m.x, m.y - 0.43, m.z], smooth: 60, ...GLOW})
    s.add('rope', tube([[p.x, p.y + 0.1, p.z], [p.x, 5.8, p.z]], 0.012, {n: 5, straight: true}), {...ROPE})
  }
}
