// The roof is alive: great leaves in layers with the sun behind them, borne by old trunks whose branches reach over the tables.
import {Set3, block, V, tube, warp, PI} from '../../../style/pbr/kit.mjs'
import {LEAF, DEEP_LEAF, BARK, OLD_GOLD, PLUM} from './looks.mjs'
import {frond, drop, vine, some, TOP, FROM, TO} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('canopy')
  leaves(s)
  trunks(s)
  drops(s)
  return {group: s.finish()}
}
function leaves(s) {
  s.add('moss', block(TO - FROM + 0.4, 0.03, 7.7, 0), {at: [(TO + FROM) / 2, TOP + 0.03, 0], a: '#1c4028', b: '#0a1c14', c: '#1c3020', k: [9, 0.4]})
  // dark leaves close the roof above the bright ones
  for (let i = 0; i < 24; i++) for (const e of [-1, 1]) {
    const x = -1.2 + i * 1.46 + 0.4 * e
    s.add('leaf', frond([x, TOP - 0.02, e * 3.75], [x + 1.0 + 0.5 * some(i, e), TOP - 0.2, -e * 0.5], 2.1, 0.14, {seed: i, n: 6}), {side: 'both', smooth: 60, ...DEEP_LEAF, k: [0, 0.3]})
  }
  // the bright ones hang below in two rows, their tips cross over the aisle
  for (let i = 0; i < 25; i++) for (const e of [-1, 1]) {
    const q = some(i, e + 3), x = -0.9 + i * 1.36 + 0.68 * (e > 0), near = x < 8, from = [x, TOP - 0.14 - 0.12 * q, e * (3.55 - 0.3 * q)], to = [x + 0.7 + 1.1 * q, 3.12 + 0.34 * some(i, e + 9), e * (0.35 - 0.9 * some(i, e + 5))]
    if (x < 6 && e > 0 && x > 2) to[1] += 0.28 // the blossom needs its place
    s.add('leaf', frond(from, to, 1.35 + 0.5 * some(i, e + 7), 0.2, {seed: i * 2 + e, n: near ? 12 : 7, wave: 0.035}), {side: 'both', smooth: 60, ...(i % 4 === 1 ? DEEP_LEAF : LEAF), k: [0, i % 4 === 1 ? 0.7 : 1.15]})
    if (near || i % 2) s.add('wood', tube([[x, TOP, e * 3.7], from, V(from).lerp(V(to), 0.12).toArray()], 0.022, {n: 6}), {smooth: 50, a: '#5c7434', b: '#28341a', c: '#8c9c58'})
  }
  // small ones hang at the edges, near the entrance the largest of all
  for (const [a, b, w, sag] of [[[1.0, 3.72, -3.7], [3.3, 2.98, -1.35], 1.6, 0.3], [[-0.6, 3.75, -2.9], [2.0, 3.2, -0.5], 1.7, 0.25], [[1.7, 3.8, 2.6], [2.9, 3.35, 0.4], 1.3, 0.2]]) s.add('leaf', frond(a, b, w, sag, {n: 16, wave: 0.04, seed: 3}), {side: 'both', smooth: 60, ...LEAF, k: [0, 1.25]})
  for (let i = 0; i < 40; i++) { const x = 0.4 + i * 0.82, e = i % 2 ? 1 : -1, q = some(i, 21); s.add('leaf', frond([x, TOP - 0.1, e * 3.66], [x + 0.5 * (q - 0.3), 3.0 - 0.25 * q, e * (3.1 - 0.5 * q)], 0.5 + 0.2 * q, 0.12, {n: 6, seed: i}), {side: 'both', smooth: 60, ...(i % 3 ? LEAF : DEEP_LEAF), k: [0, 0.6]}) }
}
/** The trunks stand along the right wall, between them doors and windows. Each sends branches under the roof. */
function trunks(s) {
  const X = [2.3, 6.8, 18.8, 23.3, 27.8, 32.3], z = 3.6
  X.forEach((x, i) => {
    const near = x < 10, bark = (path, r, n) => s.add('wood', warp(tube(path, r, {n, steps: near ? 34 : 16}), (px, py, pz) => { const k = 0.035 * sin(Math.atan2(pz - z, px - x) * 9 + py * 1.4) * (r(0) > 0.1 ? 1 : 0.2); return [px + k, py, pz + k * 0.5] }), {smooth: 48, ...BARK, along: 'y'})
    bark([[x, -0.1, z], [x - 0.05, 0.9, z + 0.05], [x + 0.03, 2.0, z], [x - 0.06, 2.9, z - 0.12], [x - 0.3, 3.55, z - 0.5]], t => 0.4 - 0.62 * t + 0.62 * t * t + 0.05 * sin(t * 9 + i), near ? 26 : 14)
    for (const [u, w, l, r] of [[-1.7, -2.3, 0.0, 0.17], [1.3, -1.9, 0.1, 0.13], [-1.0, -0.9, 0.1, 0.12], [0.9, -0.5, 0.1, 0.1]]) s.add('wood', tube([[x - 0.1, 2.5, z - 0.1], [x + u * 0.2, 3.05, z + w * 0.16], [x + u * 0.6, 3.5 - l, z + w * 0.55], [x + u, 3.66 - l, z + w]], t => r * (1 - 0.72 * t), {n: near ? 11 : 7, steps: near ? 20 : 10}), {smooth: 50, ...BARK, along: 'x'})
    // veins of old brass climb the bark, a collar holds the lanterns
    for (const o of near ? [-0.24, 0.05, 0.3] : [0]) s.add('brass', tube([0, 0.7, 1.5, 2.3, 2.9, 3.4].map((y, k) => [x + o * (1 + 0.2 * sin(k * 2)), y, z - (0.41 - 0.16 * sin((y / 3.6) * PI)) - 0.03 + 0.5 * o * o - (y > 2.8 ? 0.25 * (y - 2.8) : 0)]), t => 0.022 - 0.01 * t, {n: 6, steps: 26}), {smooth: 50, ...OLD_GOLD})
    for (let k = 0; k < (near ? 5 : 3); k++) { const a = PI + 0.5 + (k / 4) * (PI - 1), d = 0.55 + 0.12 * (k % 2); s.add('wood', tube([[x, 0.42, z], [x + 0.36 * cos(a), 0.2, z + 0.36 * sin(a)], [x + d * cos(a), 0.03, z + d * sin(a)]], t => 0.15 * (1 - 0.7 * t), {n: 8, steps: 12}), {smooth: 50, ...PLUM}) }
  })
  // vines go from trunk to trunk
  vine(s, [[2.3, 2.6, 3.0], [3.4, 3.2, 2.9], [4.7, 3.05, 3.15], [6.6, 2.7, 3.0]], {seed: 2, step: 0.1, size: 0.15, blooms: 5})
  vine(s, [[2.5, 3.3, 2.7], [2.45, 2.7, 3.08], [2.7, 2.1, 3.12]], {seed: 5, step: 0.07, size: 0.14, blooms: 4})
  for (const x of [8, 12.5, 17, 21, 25.5, 30]) vine(s, [[x, 3.5, 3.4], [x + 1.5, 3.05, 3.5], [x + 3, 3.4, 3.4]], {seed: x, step: 0.22, size: 0.2, blooms: 7})
}
function drops(s) {
  const D = [[1.35, 2.93, -1.05, 0.085], [1.75, 2.62, -1.62, 0.085], [2.5, 2.98, 1.62, 0.08], [3.05, 2.72, 1.72, 0.075], [2.15, 3.12, 1.95, 0.075], [3.2, 3.2, 1.35, 0.07], [6.9, 2.5, -0.45, 0.07], [7.2, 2.6, -1.9, 0.06], [8.6, 2.55, 0.1, 0.065], [9.4, 2.72, -0.9, 0.06]]
  for (let i = 0; i < 16; i++) D.push([11 + i * 1.35, 2.7 + 0.25 * some(i, 31), 2.0 * sin(i * 2.3), 0.06 + 0.02 * some(i, 33)])
  for (const [x, y, z, r] of D) drop(s, [x, y, z], r, 3.62 - y)
}
