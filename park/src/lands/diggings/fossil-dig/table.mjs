// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block} from '../../../style/pbr/kit.mjs'
import {FIXTURE, BOARD, BRASS} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('table')
  for (const x of [-3.47, 0.67]) s.add('paintedWood', block(0.12, 1.42, 0.92, 0.02), {at: [x, 0.71, -3.5], along: 'y', ...FIXTURE})
  s.add('paintedWood', block(4.02, 1.4, 0.03, 0.006), {at: [-1.4, 0.72, -3.5], along: 'x', ...FIXTURE})
  // tops of the boards: 0.10, 0.45, 0.80 all along, 1.15 right of x -2.30, 0.94 left of it. Products stand on them.
  for (const [x0, x1, y] of [[-3.4, 0.6, 0.1], [-3.4, 0.6, 0.45], [-3.4, 0.6, 0.8], [-2.3, 0.6, 1.15], [-3.4, -2.3, 0.94]])
    for (const z of [-3.27, -3.73]) s.add('wood', block(x1 - x0, 0.035, 0.45, 0.008), {at: [(x0 + x1) / 2, y - 0.0175, z], along: 'x', ...BOARD})
  s.add('paintedWood', block(4.02, 0.15, 0.05, 0.012), {at: [-1.4, 0.87, -3.02], along: 'x', ...FIXTURE})
  s.add('brass', block(4.02, 0.02, 0.06, 0.005), {at: [-1.4, 0.95, -3.02], ...BRASS})
  s.add('paintedWood', block(4.02, 0.03, 0.92, 0.008), {at: [-1.4, 1.465, -3.5], along: 'x', ...FIXTURE})
  return {group: s.finish()}
}
