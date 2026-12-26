// The long cabinet: two rows of fifteen windows. The boxes in them are the piece `editions`. Its back is a stocked shelf and stays.
import {Set3, block, turned, ring} from '../../../style/pbr/kit.mjs'
import {BRASS, OLD_BRASS, NIGHT, RED} from './looks.mjs'
export const ready = false
/** Bottom middle of the front of window (column 0..14, row 0 below, 1 above). A window is 0.36 wide, 0.5 high, 0.26 deep. */
export const cell = (column, row) => [-1.3 + 0.4 * column, row ? 1.03 : 0.43, -3.2]
export function build() {
  const s = new Set3('case') // rough boxes, to be replaced
  s.add('brass', block(6.2, 0.32, 0.1, 0.02), {at: [1.5, 0.25, -3.21], ...OLD_BRASS})
  s.add('brass', block(6.1, 0.08, 0.08, 0.02), {at: [1.5, 0.98, -3.21], ...OLD_BRASS})
  s.add('brass', block(6.1, 0.08, 0.08, 0.02), {at: [1.5, 1.57, -3.21], ...OLD_BRASS})
  s.add('enamel', block(6.1, 0.1, 0.92, 0.03), {at: [1.5, 1.66, -3.65], ...NIGHT})
  s.add('enamel', block(6, 1.3, 0.02, 0.004), {at: [1.5, 0.95, -3.44], ...NIGHT})
  for (const side of [-1, 1]) s.add('brass', block(0.14, 1.72, 0.96, 0.04), {at: [1.5 + side * 3.09, 0.9, -3.65], turn: [0, 0, side * 0.03], along: 'y', ...OLD_BRASS})
  s.add('brass', ring(0.4, 0.07, {n: 32}), {at: [1.6, 2.1, -3.55], smooth: 50, ...BRASS})
  s.add('enamel', turned([[0, 0], [0.34, 0], [0.34, 0.04], [0, 0.05]], 24), {at: [1.6, 2.1, -3.6], turn: [Math.PI / 2, 0, 0], ...RED})
  return {group: s.finish()}
}
