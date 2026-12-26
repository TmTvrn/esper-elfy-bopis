// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block} from '../../../style/pbr/kit.mjs'
import {BLUE, HAZARD, ROCK} from './looks.mjs'
import {rock} from './rocks.mjs'
export const ready = true
export function build() {
  const s = new Set3('eastrock')
  s.add('stone', block(0.8, 4.0, 5.6, 0.03), {at: [5.05, 2, -6.1], ...ROCK.plum})
  const bands = ['red', 'red', 'teal', 'orange', 'plum', 'violet', 'orange', 'orange']
  bands.forEach((c, j) => {
    for (let k = 0; k < 3; k++) s.add('stone', rock(1.0 + 0.2 * ((k + j) % 3), 0.8, 2.5, 50 + 10 * j + k, 0.24), {at: [4.45 + 0.05 * j, 0.32 + j * 0.49 + 0.2 * Math.sin(k * 1.4 + j * 0.5), -4.4 - k * 1.9 - 0.4 * (j % 2)], turn: [-0.14 + 0.1 * Math.sin(k + 2 * j), 0, 0.12], ...ROCK[c]})
  })
  s.add('enamel', block(0.3, 0.36, 6.5, 0.03), {at: [4.42, 4.22, -6.6], ...BLUE})
  for (let k = 0; k < 3; k++) s.add('enamel', block(0.012, 0.32, 0.16, 0.003), {at: [4.264, 4.22, -8.6 + k * 0.32], turn: [0.4, 0, 0], ...HAZARD})
  return {group: s.finish()}
}
