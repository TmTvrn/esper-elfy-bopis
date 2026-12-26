// The floor of the checkouts. Rough blocks so far: brief.md says what they become.
import {Set3, block, turned} from '../../../style/pbr/kit.mjs'
import {SLAB, GOLD, INK, MUSTARD, FRINGE} from './looks.mjs'
export const ready = true
export const QUEUES = [-4.125, -1.725, 0.675, 3.075, 5.475, 7.875] // middle of the way to desk 1 … 6
export function build() {
  const s = new Set3('floor')
  s.add('resin', block(28.35, 0.05, 12.1, 0.004), {at: [8.27, -0.015, 3.7], ...SLAB})
  for (const x of QUEUES) {
    s.add('cloth', block(1.34, 0.022, 2.5, 0.008), {at: [x, 0.02, 2.88], ...MUSTARD, along: 'x'})
    for (const e of [-1, 1]) s.add('cloth', block(1.3, 0.012, 0.09, 0.004), {at: [x, 0.016, 2.88 + e * 1.29], ...FRINGE})
    s.add('enamel', block(1.25, 0.012, 0.7, 0.004), {at: [x, 0.015, 1.23], ...INK})
    s.add('enamel', turned([[0.5, 0], [0.5, 0.01], [0, 0.012]], 40), {at: [x, 0.01, 0.42], ...INK})
    for (const z of [1.02, 1.32]) for (const e of [-1, 1]) s.add('brass', block(0.44, 0.012, 0.09, 0.003), {at: [x + e * 0.18, 0.024, z], turn: [0, e * 0.7, 0], ...GOLD})
  }
  return {group: s.finish()}
}
