// The echo horn: a drum of silver ribs round a blue light, and a scalloped bell of red lacquer that sings what the light hears.
import {Set3, T, V, turned, tube, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, RED, gemLook} from './looks.mjs'
import {FLOOR, cut, rivet, facing, sheet, star, mixP} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, {at, wide} = cut(900, 440, 3), Z = -4.12
export function build() {
  const s = new Set3('horn'), c = at(1112, 486, Z), R = wide(192, 1112, 486, Z), M = facing(c, [c[0] + 0.22, c[1] + 0.02, c[2] + 1]), o = {matrix: M}
  // the drum, ribs of silver between brass seams, seen half from the side
  s.add('steel', turned([[R * 0.5, -0.26], [R * 0.86, -0.22], [R * 0.99, -0.1], [R, 0.02], [R * 0.9, 0.11], [R * 0.7, 0.135]], 18).rotateX(PI / 2), {...o, a: '#e6dcd0', b: '#6e6a74', c: '#8a7a68', wear: 0.3, rough: 0.3})
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU, p = (r, z) => [r * sin(a), r * cos(a), z]
    s.add('brass', tube([p(R * 0.5, -0.265), p(R * 0.87, -0.225), p(R * 1.005, -0.1), p(R * 1.015, 0.02), p(R * 0.91, 0.118), p(R * 0.7, 0.142)], 0.011, {n: 6, steps: 14}), {...o, smooth: 40, ...RICH})
  }
  const turn = (p, look, kind = 'brass', n = 32) => s.add(kind, turned(p, n).rotateX(PI / 2), {...o, smooth: 26, ...look})
  turn([[R * 0.72, 0.12], [R * 0.74, 0.15], [R * 0.68, 0.165], [R * 0.64, 0.14]], RICH)
  turn([[R * 0.66, 0.13], [R * 0.48, 0.09]], {...OLD_GOLD, a: '#a06a3c'})
  turn([[R * 0.52, 0.08], [R * 0.52, 0.13], [R * 0.45, 0.14], [R * 0.43, 0.1]], RICH)
  turn([[R * 0.45, 0.11], [R * 0.3, 0.07]], {a: '#5a78c8', b: '#141c48', wear: 0.2, rough: 0.14}, 'enamel')
  turn([[R * 0.32, 0.06], [R * 0.32, 0.11], [R * 0.27, 0.115], [R * 0.25, 0.08]], {a: '#c8c8d8', b: '#4a4a5c'}, 'steel')
  s.add('crystal', turned([[R * 0.27, 0.07], [R * 0.2, 0.13], [0, 0.16]], 8).rotateX(PI / 2), {...o, ...gemLook('blue', 1.3), a: '#5aa8ff'})
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.add('brass', rivet(0.012), {...o, at: [R * 0.58 * sin(a), R * 0.58 * cos(a), 0.113], ...RICH}) }

  // the bell: traced rim, a thin throat that opens late
  const z0 = Z + 0.24, throat = at(1172, 480, z0), axis = V(0.08, 0.4, 0.91).normalize(), RIM = [[1262, 215], [1304, 128], [1372, 82], [1462, 74], [1528, 142], [1598, 186], [1624, 268], [1656, 348], [1628, 432], [1566, 500], [1470, 458], [1372, 452], [1306, 386], [1270, 300]],
    mid = [1462, 288], zc = z0 + 0.5, cm = at(...mid, zc),
    rim = RIM.map(([u, v]) => { let p = at(u, v, zc); for (let k = 0; k < 6; k++) { const dz = -((p[0] - cm[0]) * axis.x + (p[1] - cm[1]) * axis.y) / axis.z; p = at(u, v, zc + dz * 0.8) } return V(p) }),
    edge = new T.CatmullRomCurve3(rim, true, 'centripetal'), N = 84, side = V(0, 1, 0).cross(axis).normalize(), up = axis.clone().cross(side)
  const off = Array.from({length: N + 1}, (_, i) => edge.getPoint((i % N) / N).sub(V(cm))), start = off.map(p => { const a = Math.atan2(p.dot(up), p.dot(side)); return side.clone().multiplyScalar(cos(a)).addScaledVector(up, sin(a)).multiplyScalar(0.056) })
  const bell = (u, v, thin = 0) => { const i = Math.round(u * N), g = 0.1 * v + 0.9 * v ** 2.5, m = mixP(throat, cm, v), k = 1 - thin; return [0, 1, 2].map(j => m[j] + (start[i].getComponent(j) * (1 - g) + off[i].getComponent(j) * g) * k) }
  // outside brass, inside red lacquer with dark seams
  const outside = sheet((u, v) => bell(u, v), N, 22), inside = sheet((u, v) => bell(1 - u, v, 0.035), N, 22)
  s.add('brass', outside, {smooth: 50, ...GOLD})
  s.add('enamel', inside, {smooth: 50, ...RED, a: '#c81e34', b: '#4a0610', wear: 0.15, rough: 0.2})
  s.add('brass', tube(Array.from({length: N}, (_, i) => bell(i / N, 1)), 0.021, {n: 8, steps: 170, closed: true}), {smooth: 50, ...RICH})
  RIM.forEach((_, i) => {
    const u = Math.round((i / RIM.length) * N) / N
    s.add('enamel', tube([0.25, 0.4, 0.55, 0.7, 0.85, 0.99].map(v => bell(u, v, 0.045)), 0.0065, {n: 5, steps: 14}), {smooth: 40, a: '#6a0c18', b: '#28040a', wear: 0})
  })
  // gold sparks painted on the red
  for (const [u, v, r] of [[0.2, 0.84, 0.06], [0.33, 0.8, 0.055], [0.47, 0.84, 0.065], [0.6, 0.86, 0.06], [0.08, 0.86, 0.05]]) {
    const i = Math.round(u * N) / N, p = V(bell(i, v, 0.05)), a = V(bell(i + 2 / N, v, 0.05)).sub(p).normalize(), b = V(bell(i, v + 0.04, 0.05)).sub(p).normalize(), n = a.clone().cross(b).normalize()
    const m = new T.Matrix4().makeBasis(a, n.clone().cross(a), n).setPosition(p)
    for (let k = 0; k < 4; k++) s.add('brass', tube([[-r * cos(k * 0.785), -r * sin(k * 0.785), 0], [0, 0, 0.004], [r * cos(k * 0.785), r * sin(k * 0.785), 0]], q => 0.0065 * (0.25 + sin(q * PI)), {n: 5, steps: 8}), {matrix: m, smooth: 40, ...RICH, a: '#ffd070'})
  }
  const tm = facing(throat, V(throat).add(axis).toArray())
  for (const [z, r] of [[-0.03, 0.07], [0.05, 0.068], [0.2, 0.076]]) s.add('brass', turned([[r * 0.8, -0.02], [r * 1.05, -0.014], [r * 1.05, 0.014], [r * 0.8, 0.02]], 18).rotateX(PI / 2), {matrix: tm, at: [0, 0, z], smooth: 30, ...RICH})

  // the cradle it swings in, with curled ends
  const q = (u, v, d = 0.16) => at(u, v, Z + d)
  s.add('brass', tube([q(862, 548), q(880, 530), q(900, 562), q(926, 640), q(1000, 722), q(1110, 752), q(1222, 716), q(1290, 646), q(1300, 598), q(1268, 584), q(1236, 598)], t => 0.05 * (0.42 + 0.58 * sin(PI * Math.min(1, Math.max(0, 0.06 + t * 0.9))) ** 0.6), {n: 10, steps: 70}), {smooth: 50, ...RICH})
  for (const [u, v] of [[926, 640], [1000, 722], [1110, 752], [1222, 716]]) { const p = q(u, v), e = q(u + 4, v + (u < 1110 ? 4 : u > 1110 ? -4 : 0)); s.add('brass', turned([[0.048, -0.022], [0.062, -0.018], [0.062, 0.018], [0.048, 0.022]], 16).rotateX(PI / 2), {matrix: facing(p, e), smooth: 30, ...GOLD}) }
  // foot: a neck, a lantern of colored panes, a round plate
  const fx = c[0] + 0.01, fz = Z + 0.06, y = v => at(1120, v, fz)[1], f = {at: [fx, 0, fz], smooth: 28}
  s.add('brass', turned([[0.09, y(790)], [0.12, y(782)], [0.12, y(772)], [0.05, y(765)], [0.04, y(700)], [0.06, y(690)], [0.06, y(660)], [0.03, y(650)]], 18), {...f, ...GOLD})
  const y1 = y(786), y0 = y(896)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + PI / 6, b = a + TAU / 6, p = (r, h, t) => [fx + r * sin(t), h, fz + r * cos(t)], quad = (A, B, C, D) => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D], 3))
    s.add('brass', tube([p(0.235, y0, a), p(0.13, y1, a)], 0.018, {n: 6, straight: true}), {...GOLD})
    const [A, B, C, D] = [p(0.226, y0, a), p(0.226, y0, b), p(0.124, y1, b), p(0.124, y1, a)], m = [0, 1, 2].map(k => (A[k] + B[k] + C[k] + D[k]) / 4), hue = [['aqua', 'yellow'], ['blue', 'aqua'], ['yellow', 'pink']][i % 3]
    ;[[A, B], [B, C], [C, D], [D, A]].forEach(([e, g], k) => s.add('crystal', quad(e, g, m, m), {...gemLook(hue[k % 2], 0.55)}))
    for (const e of [A, B, C, D]) s.add('brass', tube([e, m], 0.0045, {n: 4, straight: true}), {...OLD_GOLD})
    s.add('brass', star(0.028, 0.01, 0.01, 4), {at: m, turn: [-0.5, (a + b) / 2, 0], ...RICH})
  }
  s.add('brass', turned([[0.42, FLOOR], [0.43, FLOOR + 0.015], [0.43, FLOOR + 0.07], [0.41, FLOOR + 0.085], [0.27, FLOOR + 0.09], [0.27, FLOOR + 0.11], [0.245, y0 - 0.01], [0.245, y0 + 0.01], [0.2, y0 + 0.012]], 24), {...f, ...GOLD, a: '#a87038'})
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.add('brass', rivet(0.013), {at: [fx + 0.43 * sin(a), FLOOR + 0.042, fz + 0.43 * cos(a)], turn: [0, a, 0], ...RICH}) }

  // somebody oiled it just now: a red can and a rag
  const k = at(830, 960, Z + 0.04), h = {at: [k[0], FLOOR, k[2]]}
  s.add('enamel', turned([[0.078, 0.02], [0.08, 0.03], [0.08, 0.18], [0.072, 0.2], [0.045, 0.235], [0.03, 0.24]], 18), {...h, smooth: 34, ...RED, a: '#b02c28', wear: 0.6})
  s.add('brass', turned([[0.086, 0], [0.088, 0.012], [0.082, 0.026]], 18), {...h, ...RICH})
  s.add('brass', turned([[0.034, 0.235], [0.036, 0.262], [0.018, 0.27], [0.016, 0.3], [0, 0.305]], 14), {...h, smooth: 34, ...RICH})
  s.add('brass', tube([[k[0] + 0.02, FLOOR + 0.262, k[2]], [k[0] + 0.07, FLOOR + 0.3, k[2]], [k[0] + 0.19, FLOOR + 0.345, k[2] + 0.01]], t => 0.0095 - 0.004 * t, {n: 7, steps: 12}), {smooth: 40, ...RICH})
  // the rag lies over the edge of the plate
  const g = [k[0] + 0.32, k[2] + 0.12]
  s.add('cloth', sheet((u, v) => {
    const x = (u - 0.5) * 0.34, over = v < 0.45, e = 0.03 * sin(u * 9 + v * 2) + 0.018 * sin(u * 21)
    const y = over ? FLOOR + 0.1 + 0.012 * Math.abs(sin(u * 8)) : FLOOR + 0.012 + 0.09 * Math.max(0, 1 - (v - 0.45) / 0.22) ** 1.6 + 0.016 * Math.abs(sin(u * 12 + v * 5))
    return [g[0] + x + 0.05 * v * sin(u * 3) + 0.08 * v, y, g[1] - 0.12 + v * 0.36 + e * v]
  }, 26, 20), {smooth: 60, side: 'both', a: '#e8d8c0', b: '#a08a74', c: '#fff4e0'})
  return {group: s.finish()}
}
