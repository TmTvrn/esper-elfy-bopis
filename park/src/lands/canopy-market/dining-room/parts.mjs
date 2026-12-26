// The measures of Canopy Dining and small things that come back in it. The room runs along x: the entrance at 0, the far door at 33. Right is +z.
import {T, V, turned, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {RICH, LEAF, DEEP_LEAF, WHITE, BERRY, GLOW, OLD_GOLD} from './looks.mjs'
import {sheet, warpBall} from '../../../style/pbr/parts.mjs'
export * from '../../../style/pbr/parts.mjs'

const {sin, cos} = Math
export const some = (i, j = 0) => { const v = sin(i * 127.1 + j * 311.7 + 4.7) * 43758.5; return v - Math.floor(v) }
/** The tables stand in nine bays, one on each side of the aisle. */
export const BAYS = Array.from({length: 9}, (_, i) => 1.5 + 3.7 * i)
export const SIDE = 2.05, FROM = -0.65, TO = 33.1, WALL = 3.65, TOP = 3.88, DESK = 0.76

/** A great leaf along a path: `at` where it hangs, `to` its tip, wide its width, sag how far it bends below the straight line. Its uv fits the material 'leaf'. */
export function frond(at, to, wide, sag = 0.3, {n = 8, cup = 0.16, wave = 0.03, seed = 0, tip = 0.62} = {}) {
  const A = V(at), B = V(to), dir = B.clone().sub(A), side = V(-dir.z, 0, dir.x).normalize(), pos = [], uv = []
  const P = (i, u) => { const t = i / n, w = (wide / 2) * sin(PI * Math.min(1, 0.03 + t * 0.97) ** tip) ** 0.85, p = A.clone().addScaledVector(dir, t); p.y += sag * (t - t * t) * 2.4 - cup * w * u * u * 2.2 + wave * sin(t * 16 + seed + u * 2) * Math.abs(u); return p.addScaledVector(side, u * w).toArray() }
  const U = [-1, -0.5, 0, 0.5, 1]
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { pos.push(...P(i + a, U[k + b])); uv.push(U[k + b], (i + a) / n) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** A white flower of five petals with a gold heart, front +y. */
export function flower(s, o, r, look = WHITE) {
  for (let i = 0; i < 5; i++) s.add('cloth', leaf(r, r * 0.8, 0.35, 3).rotateX(PI / 2 - 0.35).rotateY((i / 5) * TAU), {...o, side: 'both', smooth: 50, k: [500], ...look})
  s.add('brass', ball(r * 0.2, 1), {...o, smooth: 50, ...RICH})
}
/** A pot with leaves and spikes of pink blossoms. */
export function planter(s, x, z, k = 1, seed = 0, far = false) {
  s.add('ceramic', turned([[0.2, 0], [0.22, 0.02], [0.3, 0.12], [0.33, 0.25], [0.29, 0.36], [0.32, 0.4], [0.31, 0.43], [0.26, 0.42], [0.24, 0.38], [0, 0.38]].map(([a, b]) => [a * k, b * k]), far ? 14 : 24), {at: [x, 0, z], smooth: 40, ...WHITE, a: '#e0d0b0', b: '#9a7c58'})
  if (!far) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.add('ceramic', warpBall(0.06 * k, [0, 0, 0], [0.5, 1.1, 0.25], 1), {at: [x + 0.305 * k * sin(a), 0.2 * k, z + 0.305 * k * cos(a)], turn: [0, a, i % 2 ? 0.5 : -0.5], smooth: 40, ...(i % 3 ? {a: '#5c9c58', b: '#28542c'} : {a: '#d87c94', b: '#8c3c54'})}) }
  s.add('moss', turned([[0.25 * k, 0], [0.16 * k, 0.05 * k], [0, 0.07 * k]], 12), {at: [x, 0.38 * k, z], smooth: 50, a: '#4c6c34', b: '#1c2c18', c: '#5c4030'})
  const n = far ? 9 : 17
  for (let i = 0; i < n; i++) { const a = i * 2.4, l = (0.34 + 0.26 * some(i, seed)) * k; s.add('leaf', leaf(l, l * 0.42, 0.5 + 0.7 * some(i, seed + 2), 4), {at: [x + 0.08 * k * sin(a), 0.4 * k, z + 0.08 * k * cos(a)], turn: [0.35 + 0.65 * some(i, seed + 4), a, 0], side: 'both', ...(i % 3 ? LEAF : DEEP_LEAF)}) }
  for (let i = 0; i < (far ? 3 : 7); i++) {
    const a = i * 2.1 + seed, r = 0.05 + 0.12 * some(i, seed + 6), h = (0.45 + 0.35 * some(i, seed + 7)) * k, at = t => [x + (r + 0.12 * t * t) * k * sin(a), 0.4 * k + h * t, z + (r + 0.12 * t * t) * k * cos(a)]
    s.add('leaf', tube([at(0), at(0.5), at(1)], 0.008 * k, {n: 4, steps: 6}), {...LEAF})
    for (let j = 0; j < (far ? 4 : 11); j++) { const t = 0.45 + 0.55 * (j / (far ? 3 : 10)), p = at(t), b = j * 2.4, q = 0.042 * k * (1.25 - 0.6 * t); s.add('cloth', warpBall(q * (far ? 1.6 : 1), [0, 0, 0], [1, 0.8, 1], 1), {at: [p[0] + q * 0.9 * sin(b), p[1], p[2] + q * 0.9 * cos(b)], smooth: 60, ...(i % 3 ? {a: '#d868b0', b: '#8c2c6c', c: '#ffc4e8'} : {a: '#f4c8d8', b: '#b87890', c: '#fff0f4'})}) }
  }
}
/** A drop of ruby on a cord. */
export function drop(s, at, r, long) {
  s.add('brass', tube([[0, r * 1.7, 0], [0, long, 0]], 0.006, {n: 4, straight: true}), {at, ...OLD_GOLD})
  s.add('crystal', turned([[0, -r * 1.75], [r * 0.6, -r * 1.2], [r, -r * 0.1], [r * 0.82, r * 0.8], [r * 0.3, r * 1.45], [0, r * 1.5]], 7), {at, ...BERRY})
  s.add('brass', turned([[r * 0.42, r * 1.28], [r * 0.34, r * 1.5], [r * 0.12, r * 1.72], [0, r * 1.75]], 8), {at, smooth: 40, ...RICH})
  s.add('lamp', ball(r * 0.16, 1), {at: [at[0], at[1] - r * 1.85, at[2]], smooth: 60, ...GLOW, a: '#ff90c0', c: '#ffe8f4', k: [0.7]})
}
/** A vine with leaves and here and there a flower. */
export function vine(s, points, {r = 0.018, step = 0.12, size = 0.13, blooms = 6, seed = 0} = {}) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p))), n = Math.round(c.getLength() / step)
  s.add('wood', tube(points, r, {n: 6}), {smooth: 50, a: '#5c6c34', b: '#28341a', c: '#8c9c58'})
  for (let i = 0; i < n; i++) {
    const p = c.getPointAt((i + 0.5) / n), a = i * 2.3 + seed, q = {at: p.toArray(), turn: [0.9 + 0.7 * some(i, seed), a, 0.4 * sin(a)]}
    s.add('leaf', leaf(size * (0.8 + 0.6 * some(i, seed + 1)), size * 0.75, 0.6, 3), {...q, side: 'both', ...(i % 3 ? LEAF : DEEP_LEAF)})
    s.add('leaf', leaf(size * (0.7 + 0.5 * some(i, seed + 3)), size * 0.65, 0.5, 3), {...q, turn: [1.1, a + 2.6, 0], side: 'both', ...(i % 2 ? LEAF : DEEP_LEAF)})
    if (blooms && i % blooms === 1) flower(s, {at: [p.x + 0.05 * sin(a), p.y + 0.04, p.z + 0.05 * cos(a)], turn: [0.8 * sin(a), 0, 0.8 * cos(a)]}, size * 0.62)
  }
}
export {sheet}
