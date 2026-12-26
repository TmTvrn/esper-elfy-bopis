// The emerald ceiling: lacquered fields, raised spiral arms with opals, brass beams.
import {Set3, block, slab, turned} from '../../../style/pbr/kit.mjs'
import {OLD_BRASS, LACQUER, SPIRAL, OPAL} from './looks.mjs'
export const ready = false
export const BEAMS = [-2.5, 0.5, 3.5, 6.5]
export const COILS = [[-3.25, 0.7], [-1, 1.24], [2, 1.24], [5, 1.24]] // middle x and half width of each field
export const ROWS = [-1.18, -3.69, -6.2] // z of the coils in every field
/** One spiral arm as two edges of points [x, z] around 0,0. half: half width in x and z. */
export function arm(rx, rz, m = 0, n = 46) {
  const at = (a, r) => [rx * Math.cos(a) * r, rz * Math.sin(a) * r],
    list = Array.from({length: n + 1}, (_, i) => [((i / n) * 23 * 0.334 + m * Math.PI), 0.06 + (0.94 * i) / n])
  return {outer: list.map(([a, t]) => at(a, t * 1.0)), inner: list.map(([a, t]) => at(a, t * 0.68)), middle: list.map(([a, t]) => [...at(a, t * 0.84), t])}
}
export function build() {
  const s = new Set3('ceiling') // rough boxes, to be replaced
  s.add('enamel', block(11, 0.08, 7.8, 0.01), {at: [1.5, 4.72, -3.55], ...LACQUER})
  for (const x of BEAMS) s.add('brass', block(0.4, 0.16, 7.5, 0.03), {at: [x, 4.6, -3.6], along: 'z', ...OLD_BRASS})
  for (const [x, rx] of COILS)
    for (const z of ROWS)
      for (const m of [0, 1]) {
        const {outer, inner, middle} = arm(rx, 1.15, m)
        s.add('enamel', slab([...outer, ...inner.reverse()], 0.05, 0.01), {at: [x, 4.69, z], turn: [Math.PI / 2, 0, 0], ...SPIRAL})
        for (let i = 5; i < middle.length; i += 4) {
          const [u, v, t] = middle[i]
          s.add('lamp', turned([[0, 0], [0.1 * t + 0.015, 0.01], [0.1 * t + 0.015, 0.03]], 10), {at: [x + u, 4.62, z + v], ...OPAL})
        }
      }
  return {group: s.finish()}
}
