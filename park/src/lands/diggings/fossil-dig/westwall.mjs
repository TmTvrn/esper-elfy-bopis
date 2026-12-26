// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block, ring, turned, PI} from '../../../style/pbr/kit.mjs'
import {BLUE, BRASS, BULB, IRON, ROCK, BONE} from './looks.mjs'
import {rock} from './rocks.mjs'
export const ready = true
export function build() {
  const s = new Set3('westwall')
  s.add('stone', block(0.3, 4.4, 8.6, 0.02), {at: [-9.95, 2.3, -5.25], ...ROCK.plum})
  const bands = ['violet', 'teal', 'plum', 'orange', 'red', 'orange', 'plum', 'violet']
  bands.forEach((c, j) => {
    for (let k = 0; k < 3; k++) s.add('stone', rock(0.6 + 0.12 * ((k + j) % 3), 0.74, 3.5, 10 * j + k + 1, 0.2), {at: [-9.74, 0.62 + j * 0.49 + 0.2 * Math.sin(k * 1.3 + j * 0.4), -2 - k * 2.9 - 0.8 * (j % 2)], turn: [0.09 * Math.sin(k * 2 + j), 0, 0], ...ROCK[c]})
  })
  s.add('enamel', block(0.28, 0.5, 8.6, 0.03), {at: [-9.66, 0.25, -5.25], ...BLUE})
  s.add('wood', block(0.34, 0.06, 8.6, 0.015), {at: [-9.66, 0.52, -5.25]})
  s.add('enamel', block(0.3, 0.36, 8.7, 0.03), {at: [-9.6, 4.25, -5.25], ...BLUE})
  s.add('stone', ring(0.92, 0.27, {n: 22, m: 8}), {at: [-9.42, 2.42, -4.95], turn: [0, PI / 2, 0], smooth: 40, ...BONE})
  for (const z of [-2.6, -4.85, -6.6, -8.4]) {
    s.add('steel', turned([[0.29, 0], [0.3, 0.03], [0.24, 0.14], [0.12, 0.22], [0.08, 0.36], [0, 0.37]], 14), {at: [-8.95, 3.88, z], smooth: 40, ...IRON})
    s.add('lamp', turned([[0, -0.1], [0.08, -0.07], [0.1, 0], [0.06, 0.08], [0, 0.1]], 10), {at: [-8.95, 3.84, z], smooth: 60, ...BULB})
    s.add('brass', block(0.6, 0.05, 0.05, 0.01), {at: [-9.22, 4.26, z], ...BRASS})
  }
  return {group: s.finish()}
}
