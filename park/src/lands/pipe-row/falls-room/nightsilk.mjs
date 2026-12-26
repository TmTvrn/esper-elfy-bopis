// ROUGH from the planner: the trough, its three crossing plates, the wave and the drop.
import {Set3, block, turned, slab} from '../../../style/pbr/kit.mjs'
import {SILK, DARK_IRON, COPPER, TEAL_LAMP, SLOT} from './looks.mjs'
export const ready = true
// the section of the wave [x, y]: up its back, over the crest to the lip, then down the hollow inside. It breaks to the right and runs away from the viewer.
export const WAVE = [
  [0.5, 0.42], [0.5, 0.78], [0.6, 1.3], [0.78, 1.85], [1.09, 2.33], [1.51, 2.5], [1.8, 2.36], [1.93, 2.0], [1.86, 1.8],
  [1.76, 2.02], [1.52, 2.12], [1.3, 1.92], [1.18, 1.55], [1.2, 1.15], [1.36, 0.8], [1.6, 0.56], [1.95, 0.42],
]
export function build() {
  const s = new Set3('nightsilk')
  s.add('silk', block(1.12, 0.06, 12.9, 0.02), {at: [1.35, 0.41, -7.15], ...SILK})
  for (const e of [-1, 1]) {
    s.add('steel', block(0.12, 0.4, 13.0, 0.03), {at: [1.35 + e * 0.6, 0.2, -7.15], ...DARK_IRON})
    s.add('brass', block(0.12, 0.06, 13.0, 0.015), {at: [1.35 + e * 0.6, 0.43, -7.15], ...COPPER})
    for (let i = 0; i < 16; i++) s.add('lamp', turned([[0, 0], [0.05, 0], [0, 0.02]], 10), {at: [1.35 + e * 0.665, 0.24, -1.0 - i * 0.8], turn: [0, 0, (-e * Math.PI) / 2], size: [1, 1, 1], ...(i % 4 === 3 ? SLOT : TEAL_LAMP)})
  }
  for (const z of [-2.7, -8.3, -12.0]) s.add('steel', block(1.8, 0.05, 0.9, 0.012), {at: [1.35, 0.445, z], ...DARK_IRON})
  s.add('silk', slab(WAVE, 2.4, 0.09, {curve: 3}), {at: [0, 0, -7.1], ...SILK})
  s.add('silk', turned([[0, -0.3], [0.09, -0.26], [0.13, -0.17], [0.1, -0.05], [0.03, 0.14], [0.02, 0.3]], 16), {at: [1.76, 1.6, -4.6], ...SILK})
  s.add('lamp', turned([[0, 0], [0.1, 0], [0, 0.05]], 16), {at: [0.88, 1.75, -4.71], turn: [Math.PI / 2, 0, 0], ...SLOT, a: '#ffd24a'})
  return {group: s.finish()}
}
