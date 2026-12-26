// Chunky rocks for both walls: a hull around a box whose corners are pushed about. Same seed, same rock.
import {hull} from '../../../style/pbr/kit.mjs'
export const random = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
/** w along x, h up, d along z, middle at 0. cut: how much the corners are broken, 0 to 0.5. */
export function rock(w, h, d, seed, cut = 0.28) {
  const r = random(seed * 7919 + 13),
    p = []
  r()
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const a = [r(), r(), r()].map(v => 1 - cut * (0.25 + v))
        p.push([x * w * 0.5, y * h * 0.5 * a[1], z * d * 0.5 * a[2]], [x * w * 0.5 * a[0], y * h * 0.5, z * d * 0.5 * a[1]])
      }
  return hull(p)
}
