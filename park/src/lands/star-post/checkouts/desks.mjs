// The six desks. Rough so far: brief.md says what they become.
import {Set3, block} from '../../../style/pbr/kit.mjs'
import {LACQUER, GOLD, TOPWOOD} from './looks.mjs'
export const ready = false
export const DESKS = [-5.25, -2.85, -0.45, 1.95, 4.35, 6.75] // middle of desk 1 … 6, all from z 4.16 to 7.2
export function build() {
  const s = new Set3('desks')
  for (const x of DESKS) {
    s.add('enamel', block(0.7, 1.02, 3, 0.03), {at: [x, 0.52, 5.68], ...LACQUER})
    s.add('wood', block(0.76, 0.1, 3.06, 0.02), {at: [x, 1.07, 5.68], ...TOPWOOD})
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const y of [0.12, 1.0]) s.add('brass', block(0.14, 0.24, 0.14, 0.02), {at: [x + a * 0.315, y, 5.68 + b * 1.455], ...GOLD})
  }
  return {group: s.finish()}
}
