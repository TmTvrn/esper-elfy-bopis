// Whatever hangs under the ceiling: the cable with parcels, leaf lamps, lanterns and the glass tubes. Rough so far: brief.md says what it becomes.
import {Set3, tube, block, turned} from '../../../style/pbr/kit.mjs'
import {GOLD, CARTON, LEAVES, BULB, TIMBER} from './looks.mjs'
export const ready = false
/** The way of the parcels, from the drum to the hatch in the west wall. */
export const CABLE = [[8.6, 3.95, 3.7], [8, 3.62, 3.9], [7.1, 3.34, 4.12], [5.76, 3.24, 4.28], [2.95, 3.16, 4.3], [0.14, 3.24, 4.3], [-2, 3.2, 4.2], [-4.2, 3.3, 3.6], [-5.5, 3.45, 2.3]]
/** Leaf lamps: x, z, which of LEAVES. The heights are 3.62 (cap) down to 2.62 (foot of the trunk: lower ones hide the words STAR POST). */
export const TREES = [[6.7, 1.13, 0], [6.7, 2.3, 1], [6.7, 3.5, 2], [6.7, 5.9, 0], [6.7, 7.2, 1], [6.7, 8.4, 0], ...[-4.9, -3.5, -2.2, -0.9, 0.4, 1.7, 3, 4.3, 5.6].map((x, i) => [x, -0.38, i % 3])]
/** The bulbs of the lanterns. The first three are lamps of light.mjs. */
export const LANTERNS = [[5.7, 2.62, 0.6], [5.6, 3.12, 3.3], [5.25, 3.62, 1], [5.9, 3.3, 0.42], [6.3, 2.5, 3.95], [4.95, 3.3, 3.75]]
export function build() {
  const s = new Set3('hanging')
  s.add('steel', tube(CABLE, 0.014, {n: 6, steps: 60}), {wear: 0})
  for (const x of [5.2, 3.9, 2.4, -1.1]) s.add('paper', block(0.32, 0.22, 0.28, 0.015), {at: [x, 2.86, 4.3], ...CARTON})
  for (const [x, z, k] of TREES) {
    s.add('vinyl', turned([[0.42, 0], [0.4, 0.05], [0.1, 0.72], [0, 0.74]], 9), {at: [x, 2.8, z], a: LEAVES[k].a, b: LEAVES[k].b, c: LEAVES[k].c})
    s.add('brass', turned([[0.13, 0], [0.13, 0.14], [0.05, 0.2], [0.02, 0.9], [0, 0.9]], 12), {at: [x, 3.5, z], ...GOLD})
    s.add('wood', turned([[0.05, 0], [0.06, 0.6]], 7), {at: [x, 2.62, z], ...TIMBER, along: 'y'})
  }
  for (const p of LANTERNS) s.add('lamp', block(0.12, 0.17, 0.12, 0.03), {at: p, ...BULB})
  return {group: s.finish()}
}
