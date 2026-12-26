// The sorting drum under the ceiling and the round sign STAR POST that hangs from it. Rough so far: brief.md says what they become.
import {Set3, turned, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, GREEN, INK} from './looks.mjs'
import {word, bend} from './letters.mjs'
export const ready = false
export const DRUM = [9.88, 0, 2.56]
export const FACE = Math.atan2(-DRUM[0], -DRUM[2]) // turn that faces the camera
export function build() {
  const s = new Set3('drum'),
    at = [DRUM[0], 0, DRUM[2]]
  s.add('enamel', turned([[1.66, 3.86], [1.95, 3.86], [1.95, 4.3], [1.66, 4.3], [1.66, 3.86]], 48), {at, smooth: 30, ...GREEN})
  s.add('brass', turned([[1.8, 3.78], [2.08, 3.78], [2.08, 3.9], [1.8, 3.9], [1.8, 3.78]], 48), {at, smooth: 30, ...GOLD})
  s.add('enamel', turned([[1.1, 2.46], [1.42, 2.46], [1.46, 2.56], [1.46, 2.92], [1.38, 3.06], [1.1, 3.06], [1.1, 2.46]], 48), {at, smooth: 30, ...INK})
  for (const y of [2.46, 2.94]) s.add('brass', turned([[1.4, y], [1.5, y], [1.5, y + 0.06], [1.4, y + 0.06], [1.4, y]], 48), {at, smooth: 30, ...GOLD})
  const w = word('STAR POST', {size: 0.29, depth: 0.04})
  for (const turn of [FACE, FACE + PI]) s.add('brass', bend(w.solid, 1.47), {at: [DRUM[0] + 1.47 * Math.sin(turn), 2.73, DRUM[2] + 1.47 * Math.cos(turn)], turn: [0, turn, 0], ...GOLD})
  return {group: s.finish()}
}
