// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block, ring, tube, turned} from '../../../style/pbr/kit.mjs'
import {BRASS, TIMBER} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('tools')
  // the magnifier leans on the right corner of the tray
  const turn = [-0.35, 0, -0.5]
  s.add('brass', ring(0.225, 0.035, {n: 28, m: 10}), {at: [0.5, 1.86, -3.02], turn, smooth: 60, ...BRASS})
  s.add('glass', turned([[0, -0.02], [0.15, -0.012], [0.21, 0], [0.15, 0.012], [0, 0.02]], 24), {at: [0.5, 1.86, -3.02], turn: [Math.PI / 2 - 0.35, 0, -0.5], smooth: 60})
  s.add('wood', tube([[0.63, 1.64, -2.96], [0.82, 1.36, -2.88]], 0.045, {n: 10}), {smooth: 60, ...TIMBER})
  // the rack for the four jars, behind the crates
  s.add('brass', block(0.9, 0.04, 0.26, 0.01), {at: [-2.86, 1.64, -3.33], ...BRASS})
  for (const [i, a] of ['#ff3f8c', '#38c8e8', '#ffb81f', '#8a50f0'].entries()) {
    s.add('crystal', turned([[0, 0], [0.07, 0], [0.07, 0.3], [0, 0.3]], 14), {at: [-3.18 + i * 0.215, 1.7, -3.33], smooth: 50, a, b: a, c: '#fff0ff', k: [0.7, 1]})
    for (const y of [1.66, 2.0]) s.add('brass', turned([[0, 0], [0.085, 0], [0.085, 0.05], [0.05, 0.1], [0, 0.1]], 14), {at: [-3.18 + i * 0.215, y, -3.33], smooth: 40, ...BRASS})
  }
  return {group: s.finish()}
}
