// The three on the right: Thumbsquish, Coralhammer, Twinhead Keybot.
import {Set3, turned, ball, block} from '../../../style/pbr/kit.mjs'
import {CAST} from './looks.mjs'
import {stand} from './gallery.mjs'
export const ready = false
export function build() {
  const s = new Set3('troupe') // rough boxes, to be replaced
  const a = stand(4).at,
    b = stand(5).at,
    c = stand(6).at
  s.add('vinyl', ball(0.36, 3), {at: [a[0], a[1] + 0.35, a[2]], smooth: 50, a: CAST.lime})
  for (const [u, v] of [[-0.24, 0.92], [0, 1.18], [0.26, 0.86]]) s.add('eye', ball(0.16, 3), {at: [a[0] + u, a[1] + v, a[2] + 0.05], smooth: 50, a: CAST.fang})
  s.add('vinyl', block(0.42, 0.55, 0.3, 0.06), {at: [b[0], b[1] + 0.5, b[2]], a: CAST.coral})
  s.add('vinyl', block(0.42, 0.42, 0.36, 0.08), {at: [b[0], b[1] + 1.02, b[2]], a: CAST.coral})
  s.add('brass', turned([[0.1, 0.2], [0.34, 0.35], [0.4, 0.6], [0.36, 0.64]], 20), {at: c, smooth: 40, a: CAST.kettle})
  for (const e of [-1, 1]) s.add('vinyl', ball(0.23, 3), {at: [c[0] + e * 0.21, c[1] + 0.8 + e * 0.07, c[2]], smooth: 50, a: CAST.lavender})
  return {group: s.finish()}
}
