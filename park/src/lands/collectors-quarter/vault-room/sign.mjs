// The drum with the name FIGURE VAULT around the crown.
import {Set3, tube, block} from '../../../style/pbr/kit.mjs'
import {T} from '../../../style/pbr/kit.mjs'
import {BRASS, NAVY} from './looks.mjs'
export const ready = false
/** A point of the drum: a in radians from the front, + to the right. out: meters in front of the band. */
export const drum = (a, y, out = 0) => [1.5 + (2.25 + out) * Math.sin(a), y, -4.15 + (1.55 + out) * Math.cos(a)]
export const LOW = 4.02,
  HIGH = 4.5
export function build() {
  const s = new Set3('sign') // rough boxes, to be replaced
  const n = 28,
    A = 1.35
  for (let i = 0; i < n; i++) {
    const a = -A + (2 * A * (i + 0.5)) / n,
      p = drum(a, (LOW + HIGH) / 2),
      q = drum(a + A / n, 0),
      r = drum(a - A / n, 0)
    s.add('enamel', block(Math.hypot(q[0] - r[0], q[2] - r[2]) + 0.01, HIGH - LOW, 0.05, 0.004), {at: p, turn: [0, -Math.atan2(q[2] - r[2], q[0] - r[0]), 0], ...NAVY})
  }
  for (const y of [LOW - 0.04, HIGH + 0.03]) s.add('brass', tube(Array.from({length: 29}, (_, i) => drum(-A + (2 * A * i) / 28, y, 0.03)), 0.06, {n: 8, steps: 56}), {smooth: 50, along: 'uv', ...BRASS})
  s.add('brass', new T.OctahedronGeometry(0.3), {at: drum(0.03, 4.3, 0.08), size: [1, 1, 0.3], ...BRASS})
  return {group: s.finish()}
}
