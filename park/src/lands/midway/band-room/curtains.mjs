// Plum velvet at both sides of the stage: long curtains caught in the middle, bows over them, gold fringe and tassels.
import {Set3, V, tube, turned, PI} from '../../../style/pbr/kit.mjs'
import {VELVET, GOLD, RICH, FRINGE} from './looks.mjs'
import {FLOOR, BACK, sheet, swag, fringe, tassel} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('curtains')
  for (const [d, post] of [[-1, -3.32], [1, 4.04]]) {
    // hangs from the board, caught at the post, falls to the boards
    const inner = v => (v < 0.5 ? 1.02 - 0.5 * sin((v / 0.5) * PI * 0.5) ** 1.5 : 0.52 + 0.14 * sin(((v - 0.5) / 0.5) * PI * 0.5))
    const curtain = sheet((q, v) => {
      const u = d > 0 ? 1 - q : q, w = inner(v), k = u * 9 * 2 * PI, tight = 1 - 0.45 * Math.exp(-(((v - 0.5) / 0.09) ** 2))
      return [post - d * (0.04 + u * w), 3.5 - v * (3.5 - FLOOR - 0.012), BACK + 0.42 + 0.055 * tight * cos(k + 0.8 * sin(v * 3)) + 0.03 * sin(u * 5 + v * 4) - 0.06 * u]
    }, 108, 30)
    s.add('velvet', curtain, {smooth: 70, side: 'both', ...VELVET})
    // the cord that holds it
    const y = 3.5 - 0.5 * (3.5 - FLOOR), at = u => [post - d * u, y + 0.1 - 0.12 * sin(u * 3.2), BACK + 0.5 + 0.06 * sin(u * 5.5)]
    s.add('rope', tube([0, 0.15, 0.3, 0.45, 0.56].map(at), 0.024, {n: 8, steps: 24}), {a: '#d09a40', b: '#5a3008', c: '#ffdf90'})
    tassel(s, [post - d * 0.1, y + 0.06, BACK + 0.58], 0.36)

    // bows: a great one from the end of the board to the post, two behind it
    const big = swag([post - d * 1.02, 3.52, BACK + 0.78], [post - d * 0.02, 4.02, BACK + 0.62], {deep: 0.42, start: 0.62, out: 0.2, folds: 5, lean: 0, nu: 30, nv: 44})
    s.add('velvet', big.geo, {smooth: 60, side: 'both', ...VELVET, a: '#8a184e'})
    s.add('cloth', fringe(big.hem.map(p => [p[0], p[1] + 0.012, p[2] + 0.006]), 0.115), {...FRINGE})
    s.add('rope', tube(big.hem.map(p => [p[0], p[1] + 0.01, p[2] + 0.012]), 0.011, {n: 6, steps: 40}), {a: '#d09a40', b: '#5a3008', c: '#ffdf90'})
    const small = swag([post - d * 0.96, 3.3, BACK + 0.62], [post - d * 2.0, 3.32, BACK + 0.72], {deep: 0.34, start: 0.06, out: 0.14, folds: 4, nu: 26, nv: 26})
    s.add('velvet', small.geo, {smooth: 60, side: 'both', ...VELVET, a: '#6c1044'})
    s.add('cloth', fringe(small.hem.map(p => [p[0], p[1] + 0.01, p[2] + 0.004]), 0.05, 0.018), {...FRINGE})
    // a large tassel at the outer corner, on a turned knob
    const q = [post - d * -0.0, 3.36, BACK + 0.74]
    s.add('brass', turned([[0, -0.02], [0.06, 0.02], [0.075, 0.08], [0.05, 0.14], [0.02, 0.17], [0.045, 0.2], [0.03, 0.24], [0, 0.26]], 14), {at: q, smooth: 40, ...RICH})
    s.add('brass', tube([[q[0], q[1] + 0.1, q[2]], [q[0], q[1] + 0.1, BACK + 0.5]], 0.018, {n: 8, straight: true}), {...GOLD})
    tassel(s, q, 0.46)
  }
  return {group: s.finish()}
}
