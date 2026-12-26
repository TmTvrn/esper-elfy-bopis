// ROUGH from the planner: the curtain of goo along the west wall.
import {Set3, tube} from '../../../style/pbr/kit.mjs'
import {GOO, CLARET} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('falls')
  for (let i = 0; i < 34; i++) {
    const z = -7.6 - i * 0.25 - 0.06 * Math.sin(i * 3), x = -4.75 + 0.1 * Math.sin(i * 2.1), r = 0.1 + 0.05 * Math.sin(i * 1.7)
    if (z < -10.1 && z > -12.3) continue
    s.add('goo', tube([[x - 0.25, 4.45, z], [x, 4.2, z], [x + 0.03, 3, z], [x, 1.35, z]], r, {n: 8, steps: 10}), {...GOO, k: [1.2, 0.8, 1]})
  }
  s.add('enamel', tube([[-4.95, 4.55, -7.4], [-4.95, 4.55, -16.2]], 0.2, {n: 10, straight: true}), CLARET)
  return {group: s.finish()}
}
