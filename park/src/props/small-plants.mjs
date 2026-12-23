// Grass tufts, single flowers and hanging vines, added to a builder wherever a top-floor scene needs some green.
import {tau, sin, cos} from '../core/prop-kit.mjs'
import {randomAt2Offset} from '../core/random.mjs'
import {leafBlade} from '../building/spring/plants.mjs'
export const TRAIL_GREENS = ['#1f7f5c', '#2f9a68', '#5fbf6e', '#23705c']

export function grassTuft(b, x, y, z, s, seed, n = 6) {
  for (let i = 0; i < n; i++)
    leafBlade(
      b,
      [x + (randomAt2Offset(seed, i) - 0.5) * 0.2 * s, y, z + (randomAt2Offset(seed, i + 7) - 0.5) * 0.2 * s],
      randomAt2Offset(seed, i + 3) * tau,
      (0.38 + 0.3 * randomAt2Offset(seed, i + 20)) * s,
      0.085 * s,
      TRAIL_GREENS[i % 4],
      0.7,
    )
}

export function addFlower(b, x, y, z, s, c) {
  b.bar([[x, y, z], [x + 0.03 * s, y + 0.2 * s, z]], 0.012 * s, {c: '#3f8f5a', n: 4, seg: 2})
  for (let j = 0; j < 5; j++) {
    const a = (tau * j) / 5
    b.ball(0.055 * s, x + 0.03 * s + 0.055 * s * cos(a), y + 0.22 * s, z + 0.055 * s * sin(a), {c, s: [1.15, 0.6, 1.15], gem: true})
  }
  b.ball(0.035 * s, x + 0.03 * s, y + 0.24 * s, z, {c: '#ffe28a', glow: true, detail: 0})
}

export function hangingVine(b, x, y, z, l, seed, dx = 0, dz = 0) {
  const n = Math.ceil(l / 0.16)
  for (let i = 0; i < n; i++) {
    const u = i / n
    b.ball(0.085 - 0.045 * u, x + 0.04 * sin(i * 1.9 + seed) + dx * u, y - i * 0.16, z + 0.04 * cos(i * 1.3 + seed) + dz * u, {
      c: i % 4 === 3 ? '#ff93c0' : TRAIL_GREENS[(i + Math.floor(seed)) % 4],
      s: [1.15, 1.5, 0.7],
      gem: true,
    })
  }
}
