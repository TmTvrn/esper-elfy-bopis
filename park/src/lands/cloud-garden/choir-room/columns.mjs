// The corner on the right: three twisted columns, the niche with its two moons, and the case of the small collectors.
import {Set3, T, block, slab, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, MARBLE, LILAC, DUSK, cry} from './looks.mjs'
import {ray, star, gem, button} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('columns')
  column(s, 3.98, -8.0, 0.23, 4.35)
  column(s, 4.52, -7.72, 0.19, 4.1)
  column(s, 4.0, -10.05, 0.19, 4.0)
  pier(s)
  casket(s, [3.32, 4.06, -9.66, -8.62], [1.04, 1.54])
  casket(s, [-4.42, -3.68, -10.78, -9.63], [1.04, 1.54], -1)
  return {group: s.finish()}
}
/** Two strands of marble wound around each other, a band of brass in the fold between them. */
function column(s, x, z, r, h) {
  const y0 = 0.42, y1 = h - 0.42, nu = 28, nv = 90, twist = 4.6, pos = [], P = (i, j) => { const a = (i / nu) * TAU, y = y0 + (j / nv) * (y1 - y0), w = r * (0.64 + 0.36 * Math.abs(cos(a - (y - y0) * twist)) ** 0.8); return [w * sin(a), y, w * cos(a)] }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  const o = {at: [x, 0, z]}
  s.add('stone', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...o, smooth: 60, ...MARBLE, coat: 0.7, rough: 0.35})
  for (const d of [0, PI]) s.add('brass', tube(Array.from({length: 60}, (_, j) => { const y = y0 + (j / 59) * (y1 - y0), a = d + PI / 2 + (y - y0) * twist; return [r * 0.7 * sin(a), y, r * 0.7 * cos(a)] }), r * 0.085, {n: 7, steps: 110}), {...o, smooth: 50, ...RICH})
  s.add('stone', turned([[r * 1.5, 0], [r * 1.5, 0.14], [r * 1.3, 0.17], [r * 1.35, 0.24], [r * 1.05, 0.3], [r * 1.0, 0.42]], 8, {start: PI / 8}), {...o, ...MARBLE})
  for (const [y, k] of [[0.31, 1.12], [h - 0.45, 1.08], [h - 0.33, 1.2]]) s.add('brass', turned([[r * k * 0.8, -0.03], [r * k, -0.025], [r * k * 1.06, 0], [r * k, 0.025], [r * k * 0.8, 0.03]], 24), {at: [x, y, z], smooth: 40, ...GOLD})
  s.add('brass', turned([[r * 0.95, h - 0.46], [r * 0.98, h - 0.3], [r * 1.25, h - 0.22]], 24), {...o, smooth: 40, ...OLD_GOLD})
  s.add('stone', turned([[r * 1.1, h - 0.24], [r * 1.6, h - 0.12], [r * 1.75, h - 0.1], [r * 1.75, h], [0, h]], 8, {start: PI / 8}), {...o, ...MARBLE})
}
/** Drawn from the front: u runs from the back wall to the visitor, the face looks into the room. */
function pier(s) {
  const m = new T.Matrix4().makeRotationY(-PI / 2).setPosition(4.34, 0, -10.42), L = 2.72, put = (k, g, o = {}) => s.add(k, g, {matrix: m, ...o}), mid = 1.42
  const lobes = (r, y) => [[-1, 0], [-0.98, 0.3], [-0.76, 0.52], [-0.48, 0.56], [-0.42, 0.72], [-0.2, 0.9], [0, 0.96], [0.2, 0.9], [0.42, 0.72], [0.48, 0.56], [0.76, 0.52], [0.98, 0.3], [1, 0]].map(([a, b]) => [mid + a * r, y + b * r])
  // the niche above the case: a deep round arch, lit
  const round = (r, y0, y) => [[mid - r, y0], ...Array.from({length: 17}, (_, i) => [mid - r * cos((i / 16) * PI), y + r * sin((i / 16) * PI)]), [mid + r, y0]]
  put('stone', slab([[0, 0], [L, 0], [L, 5.3], [0, 5.3]], 0.2, 0.01, {holes: [round(0.62, 0.7, 2.45).reverse()]}), {...LILAC, a: '#84709a'})
  put('stone', block(1.4, 2.6, 0.03, 0.004), {at: [mid, 1.9, 0.02], a: '#c8a4b8', b: '#6a4a70', c: '#ffe0d0'})
  const arch = (a, b) => slab([...round(a, 0.62, 2.45), ...round(b, 0.62, 2.45).reverse()].reverse(), 0.1, 0.022)
  put('stone', arch(0.78, 0.6), {at: [0, 0, 0.17], ...MARBLE})
  put('brass', arch(0.635, 0.605), {at: [0, 0, 0.19], ...GOLD})
  button(s, {matrix: m.clone().multiply(new T.Matrix4().makeRotationX(PI)).setPosition(4.24, 2.98, -10.42 + mid)}, 0.05, 1.6)
  // the panel of the moons
  put('stone', slab([...lobes(0.72, 3.42), [mid + 0.72, 3.36], [mid - 0.72, 3.36]].reverse(), 0.03, 0.004), {at: [0, 0, 0.19], ...DUSK, a: '#2e2250'})
  put('stone', slab([...lobes(0.82, 3.42), [mid + 0.82, 3.3], [mid - 0.82, 3.3]].reverse(), 0.09, 0.02, {holes: [[...lobes(0.7, 3.42), [mid + 0.7, 3.38], [mid - 0.7, 3.38]]]}), {at: [0, 0, 0.18], ...MARBLE, a: '#b8a0bc'})
  const moon = []; for (let i = 0; i <= 16; i++) { const a = -1.9 + (i / 16) * 3.8; moon.push([-0.22 * cos(a), 0.22 * sin(a)]) } for (let i = 1; i < 16; i++) { const a = 1.75 - (i / 16) * 3.5; moon.push([0.08 - 0.19 * cos(a), 0.2 * sin(a)]) }
  put('lamp', slab(moon.reverse(), 0.03, 0.006), {at: [mid - 0.06, 3.72, 0.22], a: '#ffd890', c: '#fff4d0', k: [0.5]})
  put('brass', star(0.075, 0.03, 0.025, 4), {at: [mid + 0.24, 3.66, 0.225], ...RICH})
  put('lamp', ball(0.035, 2), {at: [mid + 0.2, 3.9, 0.225], smooth: 60, a: '#c8a0ff', c: '#f4e8ff', k: [0.7]})
  for (const [a, b] of [[-0.3, 3.95], [0.38, 3.52], [-0.4, 3.55]]) put('brass', star(0.03, 0.01, 0.012, 4), {at: [mid + a, b, 0.225], ...RICH})
  put('stone', block(L + 0.06, 0.14, 0.32, 0.03), {at: [L / 2, 3.18, 0.14], ...LILAC})
  put('brass', block(L + 0.06, 0.03, 0.03, 0.008), {at: [L / 2, 3.1, 0.29], ...GOLD})
  put('stone', block(L + 0.1, 0.2, 0.4, 0.04), {at: [L / 2, 5.2, 0.16], ...LILAC})
  put('brass', block(L + 0.1, 0.035, 0.03, 0.008), {at: [L / 2, 5.08, 0.36], ...GOLD})
  put('brass', ray(0.24), {at: [mid, 4.62, 0.21], ...RICH})
  put('stone', block(L, 0.55, 0.3, 0.02), {at: [L / 2, 0.27, 0.12], ...LILAC, a: '#6a5880'})
}
/** Glass between six posts, its cut corners toward the room. side 1 stands on the right and looks left, -1 the other way. The figures inside stand where they stood. */
function casket(s, [x0, x1, z0, z1], shelves, side = 1) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = (x1 - x0) / 2, c = 0.17, H = 2.08, X = x => mx + side * x, front = X(-w), look = side > 0 ? -PI / 2 : PI / 2
  const out = k => { const p = [[-w + c - k * 0.4, z1 + k], [w, z1 + k], [w, z0 - k], [-w + c - k * 0.4, z0 - k], [-w - k, z0 + c - k * 0.4], [-w - k, z1 - c + k * 0.4]].map(([x, z]) => [X(x), z]); return side > 0 ? p : p.reverse() }
  const plate = (k, y0, y1, b = 0.01) => slab(out(k).map(([x, z]) => [x, -z]), y1 - y0, b).rotateX(-PI / 2).translate(0, y0, 0)
  s.add('brass', plate(0.03, 0, 0.07), {...GOLD})
  s.add('stone', plate(0, 0.06, 0.46), {...DUSK, a: '#3e2c5c'})
  s.add('brass', plate(0.03, 0.45, 0.52), {...RICH})
  for (const y of shelves) { s.add('glass', plate(-0.03, y, y + 0.014, 0.002), {a: '#d8e8ff', b: '#7a8ac0'}); s.add('brass', tube(out(-0.02).map(([x, z]) => [x, y + 0.007, z]), 0.007, {n: 5, closed: true, straight: true}), {...RICH}) }
  const q = out(-0.005)
  for (const [x, z] of q) s.add('brass', turned([[0.03, 0.5], [0.02, 0.55], [0.016, 0.6], [0.016, H - 0.1], [0.03, H - 0.05], [0.03, H]], 10), {at: [x, 0, z], smooth: 40, ...RICH})
  q.forEach((a, i) => { const b = q[(i + 1) % 6], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(a[0] - X(w)) + Math.abs(b[0] - X(w)) < 0.1) return; s.add('glass', block(l, H - 0.55, 0.008, 0.001), {at: [(a[0] + b[0]) / 2, (H + 0.52) / 2, (a[1] + b[1]) / 2], turn: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0], a: '#dcecff', b: '#8a9cd0'}) })
  s.add('brass', plate(0.035, H - 0.02, H + 0.07), {...GOLD})
  s.add('brass', plate(0.0, H + 0.065, H + 0.11), {...RICH})
  for (const [x, z] of out(-0.02)) s.add('brass', tube([[x, H + 0.1, z], [mx + (x - mx) * 0.62, H + 0.22, mz + (z - mz) * 0.62], [mx + (x - mx) * 0.2, H + 0.44, mz + (z - mz) * 0.2]], 0.016, {n: 6}), {smooth: 40, ...RICH})
  s.add('brass', turned([[0.12, 0], [0.13, 0.03], [0.05, 0.06], [0.03, 0.12], [0.05, 0.15], [0, 0.2]], 14), {at: [mx, H + 0.42, mz], smooth: 40, ...GOLD})
  s.add('crystal', gem(0.07, 0.12, 0.12, 6, 0.06), {at: [mx, H + 0.25, mz], ...cry('blush', 1.6)})
  for (const z of [mz - 0.24, mz + 0.24]) button(s, {at: [mx - side * 0.05, H - 0.02, z], turn: [PI, 0, 0]}, 0.05, 1.5)
  s.add('brass', tube([[0.15, 0], [0.26, 0.2], [0.37, 0], [0.26, -0.2]].map(([y, z]) => [front - side * 0.008, y, mz + z]), 0.009, {n: 5, closed: true, straight: true}), {...RICH})
  s.add('brass', star(0.07, 0.024, 0.02, 4), {at: [front - side * 0.006, 0.26, mz], turn: [0, look, 0], ...RICH})
  s.add('brass', ray(0.09), {at: [X(-w + c / 2) - side * 0.004, 0.26, z1 - c / 2 + 0.004], turn: [0, look / 2, 0], ...RICH})
}
