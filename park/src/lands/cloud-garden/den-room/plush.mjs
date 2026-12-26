// The plush library: twelve little folk from twelve worlds, sewn from velvet and felt. Each stands on 0 and looks to +z.
import {T, turned, tube, ball, hull, PI} from '../../../style/pbr/kit.mjs'
import {BLACK, RICH, CREAM} from './looks.mjs'
import {warpBall, star, some} from './parts.mjs'

const {sin, cos} = Math
const SKINS = [
  {a: '#e88aa4', b: '#8c3c58', c: '#ffc4d0'}, {a: '#58b8a0', b: '#1f6054', c: '#b0f0d8'}, {a: '#8878d8', b: '#3c2c88', c: '#c8bcff'}, {a: '#e8b858', b: '#8c5c1c', c: '#fff0b0'},
  {a: '#e07c5c', b: '#7c2c1c', c: '#ffbc9c'}, {a: '#6ca4dc', b: '#2c4c88', c: '#bce0ff'}, {a: '#a8c458', b: '#4c641c', c: '#e4f4a8'}, {a: '#c078d0', b: '#5c2c70', c: '#f0c0fc'},
]
/** i: which of them. R: half its width. */
export function plush(s, o, i, R) {
  const look = {...SKINS[(i * 3) % 8], k: [0.7]}, other = {...SKINS[(i * 3 + 5) % 8], k: [0.7]}, kind = i % 6
  const g = (k, geo, q) => s.add(k, geo, {...o, smooth: 60, ...q}), v = (x, y, z) => [x * R, y * R, z * R]
  const tall = [1.25, 1.05, 1.4, 0.95, 1.2, 1.1][kind], P = (x, y) => { const e = 1 - x * x - ((y - tall * 0.92) / (tall * 0.95)) ** 2; return Math.sqrt(Math.max(0, e)) * 0.86 }
  // the body: an egg with a seam down the front and stubby feet
  g('velvet', warpBall(R, v(0, tall * 0.92, 0), [1, tall * 0.95, 0.86], 4), look)
  for (const d of [-1, 1]) g('velvet', warpBall(R * 0.32, v(d * 0.45, 0.2, 0.55), [1, 0.75, 1.15], 2), other)
  g('cloth', turned([[R * 0.5, 0], [R * 0.4, R * 0.06], [0, R * 0.09]], 20).rotateX(PI / 2).scale(1, 0.8, 1).rotateX(0.35), {at: v(0, tall * 0.5, P(0, tall * 0.5) - 0.03), ...CREAM})
  // eyes: one, two, three or four of them, always big
  const eyes = [[[-0.36, 0], [0.36, 0]], [[0, 0.06]], [[-0.4, -0.05], [0, 0.18], [0.4, -0.05]], [[-0.34, 0], [0.34, 0]], [[-0.46, 0.02], [-0.16, 0.14], [0.16, 0.14], [0.46, 0.02]], [[0, 0.1], [-0.42, -0.1], [0.42, -0.1]]][kind], big = [0.21, 0.36, 0.18, 0.24, 0.14, 0.17][kind]
  for (const [x, dy] of eyes) {
    const y = tall * 1.12 + dy, z = P(x, y), m = o.matrix.clone().multiply(new T.Matrix4().makeRotationY(Math.asin(x) * 0.8).setPosition(...v(x, y, z - big * 0.25)))
    s.add('eye', ball(R * big, 3).scale(1, 1, 0.65), {matrix: m, smooth: 60, a: ['#f8b838', '#8ce0c8', '#f08cb0'][i % 3], b: ['#a85c10', '#24786c', '#98305c'][i % 3], c: '#fff4c8'})
    s.add('enamel', turned([[R * big * 0.56, 0], [R * big * 0.45, R * big * 0.09], [0, R * big * 0.13]], 18).rotateX(PI / 2), {matrix: m, at: [0, 0, R * big * 0.57], smooth: 50, ...BLACK})
    s.add('lamp', ball(R * big * 0.17, 1), {matrix: m, at: [-R * big * 0.2, R * big * 0.24, R * big * 0.66], smooth: 60, a: '#ffffff', c: '#ffffff', k: [0.8]})
  }
  const my = tall * 0.84
  g('enamel', tube([-0.2, -0.1, 0, 0.1, 0.2].map(x => v(x, my + 1.4 * x * x, P(x, my) + 0.01)), R * 0.026, {n: 5}), {a: '#3a1c34', b: '#1c0c18'})
  for (const d of [-1, 1]) g('cloth', turned([[R * 0.13, 0], [0, R * 0.03]], 12).rotateX(PI / 2).rotateY(d * 0.6), {at: v(d * 0.58, my + 0.06, P(0.58, my + 0.06)), a: '#f08c94', b: '#b04c5c', c: '#ffc4c8'})
  // what grows on its head
  const top = tall * 1.8
  if (kind === 0) for (const d of [-1, 1]) { g('velvet', tube([v(d * 0.35, top - 0.15, 0), v(d * 0.75, top + 0.35, 0), v(d * 0.55, top + 0.8, 0.05), v(d * 0.25, top + 0.7, 0.1)], q => R * (0.13 - 0.05 * q), {n: 10}), other); g('velvet', ball(R * 0.15, 2), {at: v(d * 0.25, top + 0.7, 0.1), ...look}) }
  if (kind === 1) for (const x of [-0.45, 0, 0.45]) { g('velvet', tube([v(x * 0.7, top - 0.12, 0), v(x, top + 0.3, 0), v(x * 1.4, top + 0.55 - Math.abs(x) * 0.5, 0.08)], R * 0.055, {n: 7}), look); g('velvet', ball(R * 0.17, 2), {at: v(x * 1.4, top + 0.6 - Math.abs(x) * 0.5, 0.1), ...other}) }
  if (kind === 2) for (let k = 0; k < 7; k++) { const a = -1.2 + k * 0.4; g('cloth', hull([v(0.16, 0, 0), v(-0.16, 0, 0), v(0, 0, 0.1), v(0, 0, -0.1), v(0, 0.55, 0)]).rotateZ(-a), {at: v(0.55 * sin(a), top - 0.55 + 0.52 * cos(a), -0.05), ...other}) }
  if (kind === 3) { for (const d of [-1, 1]) g('velvet', turned([[0, 0], [R * 0.3, R * 0.1], [R * 0.42, R * 0.3], [R * 0.3, R * 0.26], [0, R * 0.16]], 18).rotateZ(-d * 1.0), {at: v(d * 0.72, top - 0.35, 0), side: 'both', ...other}); g('brass', star(R * 0.2, R * 0.09, R * 0.05), {at: v(0, top + 0.08, 0.1), ...RICH}) }
  if (kind === 4) { for (let k = 0; k < 5; k++) g('velvet', turned([[R * 0.62 - k * R * 0.12, 0], [R * 0.68 - k * R * 0.12, R * 0.09], [R * 0.5 - k * R * 0.1, R * 0.2]], 20), {at: v(0.02 * k * k, top - 0.3 + k * 0.17, 0), ...(k % 2 ? look : other)}); g('velvet', ball(R * 0.13, 2), {at: v(0.35, top + 0.62, 0), ...other}) }
  if (kind === 5) for (let k = 0; k < 11; k++) { const a = -1.35 + k * 0.27, h = 0.5 + 0.25 * some(k, i); g('velvet', tube([v(0.8 * sin(a), top - 0.95 + 0.85 * cos(a), 0), v(sin(a) * (0.9 + h * 0.5), top - 0.95 + cos(a) * (0.9 + h * 0.6), 0.05), v(sin(a) * (0.85 + h), top - 0.95 + cos(a) * (0.85 + h) - 0.05, 0.12)], q => R * (0.075 - 0.03 * q), {n: 7, steps: 8}), k % 2 ? other : look) }
  // arms: two, or four for those of the even worlds
  for (const d of [-1, 1]) for (const y of i % 2 ? [0.75] : [0.86, 0.5]) g('velvet', tube([v(d * 0.85, tall * y, 0.1), v(d * 1.08, tall * y - 0.12, 0.3), v(d * 0.95, tall * y - 0.2, 0.58)], q => R * (0.15 - 0.02 * q), {n: 10}), look)
}
