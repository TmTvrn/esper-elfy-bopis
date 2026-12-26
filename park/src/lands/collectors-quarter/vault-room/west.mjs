// West wall: a green arcade with the bottle collection. Never deeper than 0.25 m at the floor.
import {Set3, block, turned} from '../../../style/pbr/kit.mjs'
import {OLD_BRASS, BRASS, BOTTLE, WINE, PLUM, BULB, CLEAR} from './looks.mjs'
export const ready = false
export const COLUMNS = [0.15, -1.97, -4.1, -6.22]
export function build() {
  const s = new Set3('west') // rough boxes, to be replaced
  for (const z of COLUMNS) {
    s.add('enamel', turned([[0.16, 0.08], [0.16, 0.4], [0.11, 0.45], [0.11, 2.6], [0.16, 2.7], [0.16, 2.85]], 12), {at: [-3.9, 0, z], smooth: 40, ...BOTTLE})
    s.add('brass', turned([[0.12, 0], [0.18, 0.05], [0.18, 0.12], [0.12, 0.16]], 12), {at: [-3.9, 2.66, z], smooth: 40, ...BRASS})
  }
  s.add('enamel', block(0.12, 1.75, 7.6, 0.02), {at: [-3.96, 3.75, -3.65], ...BOTTLE})
  for (const z of [-0.91, -3.03, -5.16]) s.add('enamel', block(0.24, 1.0, 1.86, 0.02), {at: [-3.86, 0.6, z], ...WINE}), s.add('brass', block(0.38, 0.06, 1.9, 0.02), {at: [-3.81, 1.2, z], along: 'z', ...OLD_BRASS})
  s.add('glass', turned([[0, 0], [0.3, 0.05], [0.4, 0.35], [0.28, 0.65], [0.1, 0.85], [0.09, 1.2], [0.13, 1.25]], 16), {at: [-3.78, 1.24, -4.95], size: [0.42, 1, 1], smooth: 50, ...CLEAR})
  s.add('velvet', block(0.04, 1.35, 1.1, 0.01), {at: [-3.7, 3.85, -6.55], along: 'y', ...PLUM})
  s.add('lamp', block(0.2, 0.32, 0.2, 0.05), {at: [-3.45, 3.45, -4.1], ...BULB})
  s.add('lamp', block(0.12, 0.2, 0.12, 0.04), {at: [-3.62, 2.7, -5.16], ...BULB})
  return {group: s.finish()}
}
