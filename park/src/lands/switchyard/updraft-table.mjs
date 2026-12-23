// Updraft Sky Seeds, the toy on the small display table in the High Orchard (level 2).
import {PI, ringOf} from './toy-display-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

export function updraft(f, g) {
  const {K, M, TU, S} = f
  const NAVY = '#1b2a58',
    OR = '#ff8a2b',
    LIME = '#8ee32e',
    CREAM = '#f4ecd8'
  // cream base with the orange dial
  K('round', 0, 0.12, 0, 0.46, 0.14, 0.46, CREAM)
  K('post', 0, 0.22, 0, 0.4, 0.14, 0.4, CREAM)
  K('post', 0.0, 0.18, 0.42, 0.08, 0.06, 0.08, OR, false, PI / 2)
  K('box', 0.0, 0.18, 0.47, 0.02, 0.07, 0.01, CREAM)
  S('Sky Seeds', 0, 0.14, 0.405, 0.5, 0.09, CREAM, NAVY, PI / 2)
  // clear barrel: pale rails, rim rings, a thin lit lift cone
  const prof = [[0.38, 0.3], [0.35, 0.5], [0.32, 0.7], [0.36, 0.9], [0.4, 1.05]]
  for (let i = 0; i < 8; i++) {
    const t = (i * PI) / 4
    for (let k = 1; k < prof.length; k++)
      M(
        [cos(t) * prof[k - 1][0], prof[k - 1][1], sin(t) * prof[k - 1][0]],
        [cos(t) * prof[k][0], prof[k][1], sin(t) * prof[k][0]],
        0.016,
        '#cfefff',
      )
  }
  for (const [r, y] of prof) K('band', 0, y, 0, r, r, r, '#b6e4f8', false, PI / 2)
  K('spire', 0, 0.62, 0, 0.14, 0.64, 0.14, '#b6ff9a', true, PI)
  // floating pieces inside (explore floating pieces): three knots of interlocked rings at different heights
  for (const [x, y, z, col] of [[0.14, 0.86, 0.05, '#e0409a'], [-0.15, 0.66, 0.12, '#25b8c8'], [0.05, 0.46, -0.14, '#f2b630']]) {
    ringOf(f, x, y, z, 0.13, 12, col, 0, 0, 0.04)
    ringOf(f, x, y, z, 0.13, 12, col, PI / 2.3, 0.6, 0.04)
  }
  // lid: the part Steven asked to keep. Navy dome, vent slots, an orange carry handle, a lime clasp, green lamps, orange UPDRAFT letters
  K('post', 0, 1.1, 0, 0.56, 0.06, 0.56, NAVY)
  K('dome', 0, 1.12, 0, 0.54, 0.2, 0.54, NAVY)
  for (let i = 0; i < 14; i++) {
    const t = (i * 2 * PI) / 14
    K('box', cos(t) * 0.56, 1.1, sin(t) * 0.56, 0.05, 0.05, 0.06, '#0d1736', false, 0, -t, 0)
  }
  K('post', 0, 1.145, 0, 0.46, 0.02, 0.46, '#2c4486')
  TU([[-0.32, 1.3, 0], [-0.26, 1.5, 0], [-0.12, 1.58, 0], [0.12, 1.58, 0], [0.26, 1.5, 0], [0.32, 1.3, 0]], 0.04, OR, false, true)
  K('box', 0, 1.18, 0.5, 0.34, 0.16, 0.07, LIME, false, 0.3)
  for (const sx of [-1, 1]) K('seed', sx * 0.45, 1.18, 0.28, 0.03, 0.03, 0.03, '#6dff7a', true)
  S('UPDRAFT', 0, 1.3, 0.4, 0.66, 0.17, NAVY, OR, PI / 2)
}
