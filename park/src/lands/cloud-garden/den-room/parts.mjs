// The measures of Pellune's den and small things that come back in it.
import {T, V, turned, tube, ball, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cut as cutOf, star} from '../../../style/pbr/parts.mjs'
import {GOLD, RICH, FRINGE, ROPE, GLOW} from './looks.mjs'
export * from '../../../style/pbr/parts.mjs'

const {sin, cos} = Math
const CAMERA = {at: [0, 1.57, 0], look: [0.94, 1.49, -9.955], fov: 70}
export const cut = (left, top, scale) => cutOf(CAMERA, left, top, scale)
/** The walls left and right, the back and the front of the den, and the middle of the reading pit. */
export const WEST = -8.42, EAST = 5.36, BACK = -18.12, FRONT = 0.4, PIT = [0.6, 0, -4.75]
export const some = (i, j = 0) => { const v = sin(i * 127.1 + j * 311.7 + 2.3) * 43758.5; return v - Math.floor(v) }

/** A plump star: soft arms, front +z. r: from its middle to a tip. */
export const softStar = (r, deep = r * 0.42) => {
  const n = 40, m = 8, pos = [], P = (i, j) => { const a = (i / n) * TAU, q = (j / m) * PI, k = 0.7 + 0.3 * Math.cos(5 * a), R = r * (0.62 + 0.38 * k ** 1.4 - 0.04) * sin(q) ** 0.75; return [R * sin(a), R * cos(a), -deep * 0.62 * cos(q)] }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A crescent with a ridge, open to +x, front +z. */
export const crescent = (R, deep = R * 0.3, open = 0.42) => {
  const n = 26, pos = [], p = i => { const a = PI * 0.24 + (i / n) * PI * 1.52; return [[R * cos(a), R * sin(a), 0], [R * open + R * 0.8 * cos(PI * 0.31 + (i / n) * PI * 1.38), R * 0.8 * sin(PI * 0.31 + (i / n) * PI * 1.38), 0]] }
  const row = i => { const [o, q] = p(i); if (i === 0 || i === n) { const m = o.map((v, k) => (v + q[k]) / 2); return [m, m, m, m] } const mid = o.map((v, k) => v * 0.55 + q[k] * 0.45), h = deep * sin((i / n) * PI) ** 0.6; return [o, [mid[0], mid[1], h], q, [mid[0], mid[1], -h]] }
  for (let i = 0; i < n; i++) { const [A, B] = [row(i), row(i + 1)]; for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; pos.push(...A[j], ...B[j], ...B[k], ...A[j], ...B[k], ...A[k]) } }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A tassel that hangs from 0 down by `long`. */
export function tassel(s, o, long, look = FRINGE) {
  const r = long * 0.17
  s.add('cloth', turned([[0, -long], [r * 1.25, -long * 0.98], [r * 0.95, -long * 0.42], [r * 0.6, -long * 0.32]], 14), {smooth: 40, ...look, ...o})
  s.add('rope', turned([[r * 0.62, -long * 0.33], [r * 0.95, -long * 0.22], [r * 0.7, -long * 0.08], [0, 0]], 12), {smooth: 50, ...ROPE, ...o})
  s.add('rope', new T.TorusGeometry(r * 0.72, r * 0.16, 5, 14).rotateX(PI / 2).translate(0, -long * 0.33, 0), {smooth: 50, ...ROPE, ...o})
}
/** A ball of yarn with its threads. */
export const yarn = r => {
  const pts = [], n = 130; for (let i = 0; i <= n; i++) { const t = (i / n) * TAU * 11, tilt = (i / n) * PI * 5; const v = V(cos(t), sin(t), 0).applyEuler(new T.Euler(tilt, tilt * 0.7, 0)); pts.push(v.multiplyScalar(r).toArray()) }
  return tube(pts, r * 0.17, {n: 4, steps: 200})
}
/** Stitches along a line, each a small bar of thread. */
export function stitches(s, points, {step = 0.06, r = 0.006, look = ROPE, into, closed = false} = {}) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p)), closed), n = Math.max(2, Math.round(c.getLength() / step)), q = c.getSpacedPoints(n * 5)
  for (let i = 0; i < n; i++) s.add('rope', tube([q[i * 5].toArray(), q[i * 5 + 1].toArray(), q[i * 5 + 3].toArray()], r, {n: 4, steps: 2}), {smooth: 50, ...look, ...(into ? {into} : {})})
}
/** A lantern lamp of glass segments under a brass hat, hanging from 0 down. R: its radius. */
export function lantern(s, o, R, power = 0.95) {
  const g = (k, geo, q) => s.add(k, geo, {...o, ...q})
  g('lamp', turned([[0, -2.0], [0.42, -1.92], [0.8, -1.6], [0.98, -1.15], [1.0, -0.8], [0.96, -0.62]].map(([a, b]) => [a * R, b * R]), 20), {smooth: 50, ...GLOW, k: [power]})
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g('brass', tube([[0.2, -1.99], [0.6, -1.8], [0.9, -1.4], [1.02, -0.95], [0.99, -0.62]].map(([r, y]) => [r * R * cos(a), y * R, r * R * sin(a)]), R * 0.017, {n: 5}), {smooth: 50, ...GOLD}) }
  g('brass', new T.TorusGeometry(R * 0.93, R * 0.018, 5, 32).rotateX(PI / 2).translate(0, -1.36 * R, 0), {smooth: 50, ...GOLD})
  g('brass', turned([[0.96, -0.68], [1.14, -0.66], [1.17, -0.56], [1.06, -0.5], [1.0, -0.3], [0.78, -0.08], [0.4, -0.02], [0.24, 0.0], [0.2, 0.1], [0.28, 0.16], [0.12, 0.24], [0.08, 0.4], [0, 0.42]].map(([a, b]) => [a * R, b * R]), 28), {smooth: 34, ...RICH, a: '#a06c3c', b: '#3c2010'})
  g('brass', turned([[0, -2.36], [0.06, -2.3], [0.03, -2.2], [0.13, -2.12], [0.1, -2.04], [0.26, -2.0], [0.28, -1.9]].map(([a, b]) => [a * R, b * R]), 14), {smooth: 40, ...RICH})
}
/** A closed book lying flat, its back to -x. w wide, d deep, h thick. */
export function book(s, o, w, d, h, look) {
  s.add('cloth', slab([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h * 0.14, 0.003).rotateX(-PI / 2), {...o, ...look})
  s.add('cloth', slab([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], h * 0.14, 0.003).rotateX(-PI / 2).translate(0, h * 0.86, 0), {...o, ...look})
  s.add('cloth', tube([[-w / 2, h * 0.5, -d / 2 + 0.002], [-w / 2, h * 0.5, d / 2 - 0.002]], h * 0.48, {n: 10, straight: true}).scale(1, 1, 1), {...o, ...look, smooth: 40})
  s.add('paper', slab([[-w / 2, -d / 2 + 0.012], [w / 2 - 0.012, -d / 2 + 0.012], [w / 2 - 0.012, d / 2 - 0.012], [-w / 2, d / 2 - 0.012]], h * 0.74, 0.002).rotateX(-PI / 2).translate(0, h * 0.13, 0), {...o, a: '#f0dcb8', b: '#b89468'})
  s.add('brass', star(Math.min(w, d) * 0.16, Math.min(w, d) * 0.07, 0.004).rotateX(-PI / 2).translate(0, h * 1.005, 0), {...o, ...RICH})
}
export {ball}
