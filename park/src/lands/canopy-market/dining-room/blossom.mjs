// The lamp over the aisle: a blossom of ten petals, a crystal in its throat and a wreath of brass stamens that end in drops of light.
import {Set3, T, tube, turned, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {PETAL, RICH, GOLD, GLOW, LEAF, BARK} from './looks.mjs'
import {gem, some, TOP} from './parts.mjs'

export const ready = true
export const BLOSSOM = [4.07, 3.2, 0.83]
const {sin, cos} = Math, ember = new T.Color(), hot = new T.Color('#ffffff')

export function build() {
  const s = new Set3('blossom')
  const head = s.part('head', BLOSSOM)
  const o = {into: 'head'}
  // [direction, length, width, how far it droops, how much its tip curls back]. The camera sees the ones to the left, right and front best
  const petals = [[0.15, 1.5, 1.0, 0.36, 0.3], [0.95, 1.7, 0.95, 0.1, 0.5], [1.5, 1.7, 0.8, 0.3, 0.8], [2.2, 1.5, 0.95, 0.24, 0.4], [3.05, 1.35, 1.05, -0.02, 0.35], [3.85, 1.5, 0.95, 0.18, 0.45], [4.55, 1.8, 0.95, 0.0, 0.4], [4.95, 1.7, 0.8, 0.34, 0.65], [5.6, 1.65, 0.95, 0.2, 0.55]]
  petals.forEach((p, i) => s.add('leaf', petal(...p.slice(1), i), {...o, turn: [0, -p[0], 0], side: 'both', smooth: 70, ...PETAL, k: [0, 0.8], tint: (x, y, z) => ember.set('#ffc060').lerp(hot, Math.min(1, Math.hypot(x, z) / 0.75))}))
  for (let i = 0; i < 8; i++) s.add('leaf', petal(0.8, 0.62, -0.14, 0.12, i + 20), {...o, at: [0, 0.03, 0], turn: [0, -(i / 8) * TAU - 0.2, 0], side: 'both', smooth: 70, a: '#ffa040', b: '#d06020', c: '#ffe090', k: [0, 1.2]})
  for (let i = 0; i < 6; i++) s.add('leaf', petal(0.6, 0.34, 0.05, 0.1, i + 40), {...o, at: [0, 0.14, 0], turn: [0, -(i / 6) * TAU, 0], side: 'both', smooth: 60, ...LEAF, k: [0, 0.4]})
  // the throat: a cut crystal in a cage of brass
  s.add('crystal', gem(0.3, 0.26, 0.4, 9, 0.12), {...o, at: [0, -0.32, 0], a: '#48e0c8', b: '#128078', c: '#e0fff4', k: [1.7, 1, 1]})
  s.add('brass', turned([[0.34, -0.03], [0.37, 0], [0.34, 0.05], [0.24, 0.1], [0.1, 0.2], [0.05, 0.34], [0.05, 0.62]], 30), {...o, at: [0, -0.02, 0], smooth: 40, ...RICH})
  s.add('wood', tube([[0, 0.5, 0], [0.2, 0.62, 0.3], [0.5, TOP - BLOSSOM[1] - 0.1, 1.2]], t => 0.1 - 0.02 * t, {n: 10}), {...o, smooth: 50, ...BARK})
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + 0.1, r = 0.4 + 0.22 * (i % 2) + 0.06 * some(i, 1), d = 0.38 + 0.2 * some(i, 2) + 0.12 * (i % 3 === 0), at = (q, y) => [q * cos(a), y, q * sin(a)]
    s.add('brass', tube([at(0.3, 0.0), at(0.36 + r * 0.35, 0.06), at(r + 0.03, -0.08), at(r + 0.02, -d * 0.6), at(r, -d)], t => 0.013 - 0.004 * t, {n: 6, steps: 18}), {...o, smooth: 50, ...RICH})
    s.add('brass', turned([[0.02, -0.02], [0.022, 0], [0.012, 0.03], [0, 0.034]], 10), {...o, at: at(r, -d), smooth: 40, ...GOLD})
    s.add('lamp', turned([[0, -0.115], [0.022, -0.105], [0.036, -0.075], [0.03, -0.045], [0.014, -0.015]], 12), {...o, at: at(r, -d), smooth: 60, ...GLOW})
    if (i % 2) s.add('lamp', ball(0.018, 1), {...o, at: at(r + 0.015, -d * 0.5), smooth: 60, ...GLOW})
  }
  const group = s.finish()
  return {group, tick: t => { head.rotation.x = 0.012 * sin(t * 0.7); head.rotation.z = 0.01 * sin(t * 0.53 + 1) }}
}
/** One petal along +x: it rises from the throat, droops, and its tip curls back over itself. uv for the material 'leaf'. */
function petal(long, wide, droop, curl, seed, n = 18) {
  const pos = [], uv = [], path = []
  let a = 0.5 - droop * 0.7, x = 0.16, y = 0.02
  for (let i = 0; i <= n; i++) { const t = i / n; path.push([x, y, a]); a -= (0.75 + droop * 1.7) / n * (t < 0.6 ? 1.35 : 0.2); if (t > 0.62) a += (curl * 9.5 * (t - 0.62)) / n * 2.2; x += (long / n) * cos(a); y += (long / n) * sin(a) }
  const U = [-1, -0.6, -0.2, 0.2, 0.6, 1]
  const P = (i, u) => { const t = i / n, [x, y, a] = path[i], w = (wide / 2) * sin(PI * (0.06 + 0.94 * t) ** 0.8) ** 0.75 * (1 - 0.3 * t * t), cup = 0.32 * w * u * u + 0.02 * sin(t * 13 + u * 3 + seed); return [x - sin(a) * cup, y + cos(a) * cup, w * u + 0.1 * long * t * t * sin(seed * 2.3)] }
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) for (const [d, e] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { pos.push(...P(i + d, U[k + e])); uv.push(U[k + e], (i + d) / n) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
