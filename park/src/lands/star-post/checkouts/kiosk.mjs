// The green post with the four places to pay by yourself, and the helper's post beside it. Rough so far: brief.md says what they become.
import {Set3, turned} from '../../../style/pbr/kit.mjs'
import {GOLD, GREEN} from './looks.mjs'
export const ready = false
export const KIOSK = [12.3, 0, 3.98]
export function build() {
  const s = new Set3('kiosk')
  s.add('brass', turned([[1.06, 0], [1.06, 0.06], [0.98, 0.1], [0, 0.1]], 40), {at: KIOSK, smooth: 40, ...GOLD})
  s.add('enamel', turned([[0.42, 0.1], [0.42, 0.5], [0.34, 0.7], [0.34, 2.68], [1.1, 2.76], [1.14, 2.9], [0.4, 3], [0, 3]], 24), {at: KIOSK, smooth: 40, ...GREEN})
  return {group: s.finish()}
}
