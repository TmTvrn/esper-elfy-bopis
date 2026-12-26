// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block, tube} from '../../../style/pbr/kit.mjs'
import {BLUE, HAZARD, TRUSS, BRASS, FLOOR, FLOOR_B} from './looks.mjs'
export const ready = true
/** The middle of the ore-cart track: [how far from x -1.4 to either side, z]. */
const RAILS = [[3.17, 1.64], [3.17, -3.9], [3.3, -4.5], [3.64, -5.02], [5.3, -6.2], [5.66, -6.64], [5.84, -7.2], [5.84, -8.8]]
export function build() {
  const s = new Set3('shell')
  // 8 by 8 slabs, as in the plan
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) s.add('stone', block(1.735, 0.03, 1.615, 0.006), {at: [-7.525 + i * 1.75, -0.003, 2.19 - j * 1.6287], ...((i * 3 + j * 7) % 4 === 2 ? FLOOR_B : FLOOR)})
  // the gantry to the Relay Works
  s.add('enamel', block(13.9, 0.38, 0.16, 0.02), {at: [-1.41, 4.973, -9.95], ...BLUE})
  s.add('enamel', block(13.9, 0.07, 0.1, 0.01), {at: [-1.41, 4.42, -9.98], ...TRUSS})
  for (const x of [-7.22, -5.35, 2.55, 3.84, 4.9]) s.add('enamel', block(0.2, 4.7, 0.2, 0.025), {at: [x, 2.35, -9.9], ...BLUE})
  for (const x of [-6.6, -6.25, -5.9, 2.75, 3.1, 3.45]) s.add('enamel', block(0.16, 0.3, 0.012, 0.003), {at: [x, 4.973, -9.866], turn: [0, 0, -0.4], ...HAZARD})
  // flush rails, both sides of the table: the old ones ran exactly here
  for (const side of [-1, 1])
    for (const o of [-0.19, 0.19]) s.add('brass', tube(RAILS.map(([w, z]) => [-1.4 + side * (w + o), 0.006, z]), 0.022, {n: 6}), {smooth: 60, ...BRASS})
  return {group: s.finish()}
}
