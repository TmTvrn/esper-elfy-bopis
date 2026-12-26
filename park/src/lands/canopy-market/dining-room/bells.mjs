// A bell flower of amber glass hangs over every table on a brass stem.
import {Set3, tube, turned, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {OLD_GOLD, GOLD, GLOW} from './looks.mjs'
import {BAYS, SIDE, TOP, some, sheet} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('bells')
  BAYS.forEach((x, i) => { for (const e of [-1, 1]) bell(s, [x + 0.25 * (some(i, e) - 0.5), 2.92 + 0.14 * sin(i * 4.8 + e), e * (SIDE - 0.45)], x < 9, 1) })
  // smaller ones in the aisle, further back
  for (const [x, y, z] of [[7.4, 3.0, -0.5], [10.4, 3.05, 0.6], [13.6, 3.0, -0.4], [17, 3.05, 0.5], [20.5, 3.0, -0.4], [24.5, 3.05, 0.4], [28.5, 3.0, -0.2]]) bell(s, [x, y, z], x < 9, 0.62)
  return {group: s.finish()}
}
function bell(s, [x, y, z], near, k) {
  const at = (dy = 0) => ({at: [x, y + dy * k, z], size: k}), n = 7
  // the shade: seven petals grown together, their tips roll out
  const shade = sheet((u, v) => { const a = u * TAU, lobe = 0.5 + 0.5 * cos(a * n), r = 0.055 + 0.17 * v ** 1.15 + (v > 0.7 ? (v - 0.7) * (0.14 + 0.2 * lobe) : 0) + 0.008 * lobe * v; return [r * cos(a), -0.02 - 0.27 * v - (0.045 * lobe * v ** 5) + (v > 0.86 ? (v - 0.86) * 0.12 : 0), r * sin(a)] }, near ? 56 : 28, near ? 10 : 5)
  s.add('leaf', shade, {...at(), side: 'both', smooth: 60, a: '#ec8420', b: '#a84c10', c: '#ffc468', k: [0, 1.1]})
  s.add('lamp', ball(0.088, near ? 3 : 2), {...at(-0.23), smooth: 60, ...GLOW})
  s.add('brass', turned([[0.07, -0.05], [0.085, -0.03], [0.06, 0.02], [0.03, 0.05], [0.016, 0.1], [0, 0.1]], near ? 20 : 10), {...at(), smooth: 40, ...GOLD})
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; s.add('brass', leaf(0.16, 0.07, 0.55, near ? 5 : 3), {at: [x + 0.05 * k * sin(a), y + 0.02 * k, z + 0.05 * k * cos(a)], size: k, turn: [PI * 0.72, a, 0], side: 'both', smooth: 50, ...OLD_GOLD}) }
  s.add('brass', tube([[x, y + 0.08 * k, z], [x + 0.02, y + 0.4, z], [x - 0.03, TOP - 0.1, z + 0.02]], 0.011 * k, {n: 6}), {smooth: 50, ...OLD_GOLD})
}
