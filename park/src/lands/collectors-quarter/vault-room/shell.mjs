// Floor, north wall with its curtain, the arch over the way out, and the cornice under the ceiling. brief.md says how it ends up.
import {Set3, block} from '../../../style/pbr/kit.mjs'
import {OLD_BRASS, BOTTLE, PLUM, GREEN_STONE, VIOLET_STONE} from './looks.mjs'
export const ready = false
export function build() {
  const s = new Set3('shell') // rough boxes, to be replaced
  s.add('resin', block(11, 0.03, 8, 0.004), {at: [1.5, 0.073, -3.65], ...GREEN_STONE})
  s.add('resin', block(11, 0.01, 1.2, 0.002), {at: [1.5, 0.085, -0.6], ...VIOLET_STONE})
  s.add('velvet', block(8.5, 1.5, 0.05, 0.01), {at: [1.5, 3.03, -7.14], along: 'y', ...PLUM})
  s.add('velvet', block(1.24, 3.7, 0.05, 0.01), {at: [-3.38, 1.93, -7.42], along: 'y', ...PLUM})
  s.add('enamel', block(11, 0.9, 0.3, 0.02), {at: [1.5, 4.23, -7.02], ...BOTTLE})
  for (const [x, w] of [[-3.36, 1.28], [6.36, 1.28]]) s.add('enamel', block(w, 1.35, 0.42, 0.03), {at: [x, 4.0, -7.0], ...BOTTLE}) // boxes in the frieze of the street, which stays
  s.add('brass', block(11, 0.16, 0.42, 0.03), {at: [1.5, 3.8, -7.0], ...OLD_BRASS})
  s.add('enamel', block(0.24, 3.7, 0.24, 0.04), {at: [5.62, 1.93, -7.48], ...BOTTLE})
  return {group: s.finish()}
}
