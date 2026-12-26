// The glass sun, the planets and the moons. Rough so far: brief.md says what they become.
import {Set3, ball, hull, ring, turned, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, BULB} from './looks.mjs'
import {track} from './rings.mjs'
export const ready = false
export const SUN = [2.95, 3.66, 2.97]
export const TEAL = [1.26, 3.7, 4.22]
// [track, angle now, how far it swings to and fro (in radians, or it would hit the teal planet), radius, how far below the track]
export const MOONS = {rose: [3, 4.29, 0.35, 0.235, 0.02], pearl: [3, 0.55, 0.3, 0.12, 0.1], blush: [1, 1.13, 0.25, 0.16, 0.04]}
export function build() {
  const s = new Set3('sun')
  s.add('lamp', ball(0.48, 2), {at: SUN, ...BULB})
  // twelve rays, long and short in turn, all rising a little from the waist of the sun
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 + 0.1,
      [far, half] = i % 2 ? [0.78, 0.1] : [1.02, 0.15],
      p = (r, y, side) => [SUN[0] + r * Math.cos(a) - side * Math.sin(a), SUN[1] + y, SUN[2] + r * Math.sin(a) + side * Math.cos(a)]
    s.add('lamp', hull([p(far, far * 0.42, 0), p(0.4, 0.02, 0), p(0.4, 0.34, 0), p(0.42, 0.17, half), p(0.42, 0.17, -half)]), {...BULB})
  }
  s.add('ceramic', turned([[0, -0.42], [0.24, -0.35], [0.4, -0.12], [0.42, 0.05], [0.3, 0.3], [0, 0.42]], 20), {at: TEAL, smooth: 50, a: '#22a8a8', b: '#0c5a70', c: '#a8f0e0'})
  s.add('brass', ring(0.66, 0.09, {n: 40, m: 4}), {at: TEAL, turn: [0.35, 0.67, 0], size: [1, 1, 1], ...GOLD})
  for (const [name, [k, a, , r, drop]] of Object.entries(MOONS)) {
    const p = track(k, a)
    s.add('crystal', ball(r, 1), {at: [p[0], p[1] - drop - r, p[2]], a: name === 'pearl' ? '#fff0d8' : '#f070b0', b: '#a02868', c: '#ffd0e8', smooth: 0, wear: 0, k: [0.8, 1, 1]})
  }
  return {group: s.finish()}
}
