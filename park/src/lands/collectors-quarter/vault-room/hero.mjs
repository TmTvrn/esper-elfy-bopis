// Zippermaw, the star of the vault.
import {Set3, turned, ball} from '../../../style/pbr/kit.mjs'
import {CAST, BULB} from './looks.mjs'
import {stand} from './gallery.mjs'
export const ready = false
export function build() {
  const s = new Set3('hero') // rough boxes, to be replaced
  const {at: [x, y, z]} = stand(3)
  s.add('vinyl', turned([[0.3, 0], [0.42, 0.3], [0.46, 0.7], [0.36, 1.1]], 16), {at: [x, y, z], smooth: 50, a: CAST.petrol})
  s.add('vinyl', ball(0.5, 3), {at: [x, y + 1.42, z], smooth: 50, a: CAST.vermilion})
  s.add('eye', ball(0.2, 3), {at: [x, y + 1.66, z + 0.38], smooth: 50, a: CAST.fang})
  s.add('lamp', ball(0.2, 3), {at: [x, y + 0.72, z + 0.36], ...BULB, a: CAST.furnace})
  for (const e of [-1, 1]) {
    s.add('vinyl', turned([[0.14, 0], [0.12, 0.6], [0.16, 0.8]], 10), {at: [x + e * 0.35, y + 0.95, z], turn: [0, 0, -e * 0.95], smooth: 50, a: CAST.petrol})
    s.add('vinyl', turned([[0.16, 0], [0, 0.5]], 10), {at: [x + e * 0.38, y + 1.7, z - 0.05], turn: [0, 0, -e * 0.9], smooth: 50, a: CAST.vermilion})
  }
  return {group: s.finish()}
}
