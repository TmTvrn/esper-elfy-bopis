// East wall: two arches with the giants, the unpainted first moulds of the cast. Never deeper than 0.25 m at the floor.
import {Set3, block, turned} from '../../../style/pbr/kit.mjs'
import {BRASS, OLD_BRASS, BOTTLE, WINE, PLUM, MOULD, BULB} from './looks.mjs'
export const ready = false
export const COLUMNS = [-3.12, -5.3, -7.45]
export function build() {
  const s = new Set3('east') // rough boxes, to be replaced
  for (const z of COLUMNS) {
    s.add('enamel', turned([[0.16, 0.08], [0.16, 0.4], [0.11, 0.45], [0.11, 4.2], [0.16, 4.3], [0.16, 4.5]], 12), {at: [6.88, 0, z], smooth: 40, ...BOTTLE})
    s.add('brass', turned([[0.12, 0], [0.18, 0.05], [0.18, 0.12], [0.12, 0.16]], 12), {at: [6.88, 2.75, z], smooth: 40, ...BRASS})
  }
  s.add('velvet', block(0.04, 4.6, 4.6, 0.01), {at: [6.97, 2.35, -5.3], along: 'y', ...PLUM})
  s.add('stone', turned([[0.42, 0], [0.45, 0.25], [0.28, 0.45], [0.36, 0.55], [0.44, 0.85], [0.34, 1.2], [0, 1.35]], 12), {at: [6.8, 2.15, -4.72], size: [0.7, 1, 1], smooth: 40, ...MOULD})
  s.add('stone', turned([[0.32, 0], [0.34, 0.2], [0.2, 0.4], [0.3, 0.6], [0.26, 0.85], [0, 0.95]], 12), {at: [6.8, 2.3, -3.8], size: [0.7, 1, 1], smooth: 40, ...MOULD})
  s.add('enamel', block(0.25, 2.05, 1.96, 0.04), {at: [6.88, 1.1, -4.21], ...WINE})
  s.add('brass', block(0.5, 0.08, 1.96, 0.03), {at: [6.75, 2.13, -4.21], along: 'z', ...OLD_BRASS})
  s.add('velvet', block(0.04, 1.2, 0.55, 0.01), {at: [6.66, 3.95, -5.75], along: 'y', ...PLUM})
  s.add('lamp', block(0.16, 0.26, 0.16, 0.04), {at: [6.55, 3.75, -3.75], ...BULB})
  return {group: s.finish()}
}
