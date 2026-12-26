// The three on the left: Chalkfiend, Honeyknuckle, Spiral Reef.
import {Set3, turned, ball} from '../../../style/pbr/kit.mjs'
import {CAST} from './looks.mjs'
import {stand} from './gallery.mjs'
export const ready = false
export function build() {
  const s = new Set3('trio') // rough boxes, to be replaced
  const a = stand(0).at,
    b = stand(1).at,
    c = stand(2).at
  s.add('vinyl', turned([[0.44, 0.22], [0.12, 1.2]], 4, {start: Math.PI / 4}), {at: a, size: [1, 1, 0.6], a: CAST.slate})
  s.add('vinyl', ball(0.36, 3), {at: [b[0], b[1] + 0.5, b[2]], smooth: 50, a: CAST.honey})
  s.add('vinyl', ball(0.3, 3), {at: [b[0], b[1] + 0.95, b[2]], smooth: 50, a: CAST.honey})
  for (const e of [-1, 1]) s.add('eye', ball(0.13, 2), {at: [b[0] + e * 0.14, b[1] + 0.98, b[2] + 0.22], smooth: 50, a: CAST.goggle})
  s.add('vinyl', turned([[0.2, 0], [0.16, 0.6], [0.12, 0.7]], 12), {at: c, smooth: 50, a: CAST.ice})
  s.add('vinyl', ball(0.26, 3), {at: [c[0], c[1] + 0.9, c[2]], smooth: 50, a: CAST.ice})
  return {group: s.finish()}
}
