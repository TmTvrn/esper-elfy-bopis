// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, block, slab, tube, PI} from '../../../style/pbr/kit.mjs'
import {TIMBER, SAND, BONE, onTray, TRAY_TILT} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('tray'),
    turn = [TRAY_TILT - PI / 2, 0, 0] // x right, y up the slope, z out of the sand
  s.add('stone', block(2.6, 1.12, 0.06, 0.01), {at: onTray(1.3, 0.56, -0.02), turn, ...SAND})
  for (const v of [-0.04, 1.16]) s.add('wood', block(2.78, 0.09, 0.14, 0.015), {at: onTray(1.3, v, 0.02), turn, along: 'x', ...TIMBER})
  for (const u of [-0.045, 2.645]) s.add('wood', block(0.09, 1.12, 0.14, 0.015), {at: onTray(u, 0.56, 0.02), turn, along: 'z', ...TIMBER})
  s.add('stone', slab([[0, 0.2], [0.05, 0.42], [0.35, 0.52], [0.7, 0.5], [0.92, 0.36], [0.95, 0.2], [0.5, 0.14], [0.12, 0.05]], 0.1, 0.03), {at: onTray(1.5, 0.42, 0), turn, ...BONE})
  for (let i = 0; i < 6; i++) s.add('stone', tube([onTray(0.5 + 0.12 * i, 0.95, 0.03), onTray(0.62 + 0.12 * i, 0.7, 0.12), onTray(0.45 + 0.12 * i, 0.42, 0.03)], 0.025, {n: 6}), {smooth: 60, ...BONE})
  return {group: s.finish()}
}
