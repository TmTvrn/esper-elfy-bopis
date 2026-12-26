// ROUGH from the planner: outlines and light only. The cave around the hall: rock on the west wall, high on the east wall, over the shoulders and inside the slot.
import {Set3, V, T} from '../../../style/pbr/kit.mjs'
import {ROCK} from './looks.mjs'
export const ready = true
const rnd = (i, j) => (Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1)
/** A broken rock face: a grid from corner o along u and v (meters), every point pushed out by up to `deep` along the side u x v. */
export function rockface(o, u, v, n, m, deep, seed = 0) {
  const O = V(o), U = V(u), W = V(v), N = U.clone().cross(W).normalize(), pos = []
  const at = (i, j) => {
    const edge = i === 0 || j === 0 || i === n || j === m,
      a = edge ? 0 : (rnd(i + seed, j) - 0.5) * 0.7, b = edge ? 0 : (rnd(j + seed, i + 9) - 0.5) * 0.7
    return O.clone().addScaledVector(U, (i + a) / n).addScaledVector(W, (j + b) / m).addScaledVector(N, deep * rnd(i * 3 + seed, j * 5 + 2)).toArray()
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
    if (rnd(i, j + seed) > 0.5) pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    else pos.push(...a, ...b, ...d, ...b, ...c, ...d)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export function build() {
  const s = new Set3('cave'), r = (...a) => s.add('stone', rockface(...a), ROCK)
  r([-7.55, 0, 0.4], [0, 0, -16.9], [0, 5.3, 0], 15, 5, 0.5, 1) // west wall
  r([4.24, 3.4, -16.5], [0, 0, 16.9], [0, 1.9, 0], 15, 2, 0.3, 2) // east wall, above the fixtures
  r([-7.55, 5.28, 0.4], [0, 0, -16.9], [3.3, 0, 0], 15, 3, 0.3, 3) // under the west shoulder
  r([1.1, 5.28, 0.4], [0, 0, -16.9], [3.2, 0, 0], 15, 3, 0.3, 4) // under the east shoulder
  r([-4.3, 5.1, 0.4], [0, 0, -16.9], [0, 5.6, 0], 14, 5, 0.35, 5) // slot, west side
  r([1.15, 5.1, -16.5], [0, 0, 16.9], [0, 5.6, 0], 14, 5, 0.35, 6) // slot, east side
  r([-4.3, 10.6, 0.4], [0, 0, -16.9], [5.5, 0, 0], 12, 4, 0.4, 7) // slot, lid
  r([-4.4, 5.0, -16.45], [5.7, 0, 0], [0, 5.6, 0], 5, 5, 0.3, 8) // slot, far end over the gate
  return {group: s.finish()}
}
