// ROUGH from the planner: the hand over the walkway. Lowest tip stays above 3.45 m.
import {Set3, hull, tube, turned} from '../../../style/pbr/kit.mjs'
import {HIDE, HIDE_DEEP, CLAW, GOO} from './looks.mjs'
export const ready = true
/** Per finger: [tip, where the claw leaves the finger, knuckle on top]. */
export const FINGERS = [
  [[-3.71, 4.17, -4.33], [-3.73, 5.0, -4.33], [-3.72, 5.6, -4.7]],
  [[-2.56, 4.17, -4.33], [-2.5, 5.05, -4.33], [-2.4, 5.68, -4.7]],
  [[-1.57, 3.94, -4.48], [-1.48, 4.78, -4.48], [-1.32, 5.4, -4.8]],
  [[-0.6, 4.08, -4.89], [-0.51, 4.88, -4.89], [-0.42, 5.42, -5.2]],
]
export function build() {
  const s = new Set3('hand')
  for (const [t, r, k] of FINGERS) {
    s.add('brass', hull([t, [r[0] - 0.24, r[1], r[2]], [r[0] + 0.24, r[1], r[2]], [r[0], r[1], r[2] + 0.22], [r[0], r[1], r[2] - 0.22], [r[0], r[1] - 0.3, r[2] + 0.25], [r[0] - 0.25, r[1] - 0.25, r[2]], [r[0] + 0.25, r[1] - 0.25, r[2]]]), CLAW)
    s.add('skin', hull([[-0.42, -0.7, 0], [0.42, -0.7, 0], [0, -0.75, 0.42], [-0.5, -0.1, 0.1], [0.5, -0.1, 0.1], [0, -0.1, 0.5], [-0.25, 0.32, 0], [0.25, 0.32, 0], [0, 0.3, 0.25], [-0.4, 0.1, -1.2], [0.4, 0.1, -1.2], [-0.4, -0.6, -1.2], [0.4, -0.6, -1.2]].map(p => p.map((v, i) => v + k[i]))), HIDE)
  }
  s.add('skin', hull([[-4.6, 4.2, -7.6], [-4.6, 5.3, -7.2], [-3.9, 4.6, -5.6], [-3.9, 5.4, -5.7], [-0.1, 4.6, -5.8], [-0.1, 5.3, -5.8], [-0.4, 4.6, -6.6], [-3.6, 3.9, -7.2], [-2.2, 4.3, -6.0]]), HIDE_DEEP)
  for (let i = 0; i < 3; i++) {
    const [a, b] = [FINGERS[i][1], FINGERS[i + 1][1]], m = a.map((v, k) => (v + b[k]) / 2)
    s.add('goo', tube([[a[0] + 0.15, a[1] - 0.15, a[2] + 0.1], [m[0], m[1] - 0.4, m[2] + 0.1], [b[0] - 0.15, b[1] - 0.15, b[2] + 0.1]], t => 0.05 + 0.09 * Math.abs(t - 0.5) * 2, {n: 8}), GOO)
    s.add('goo', turned([[0, -0.75], [0.09, -0.68], [0.1, -0.58], [0.04, -0.4], [0.03, -0.15], [0.1, 0]], 12), {at: [m[0], m[1] - 0.4, m[2] + 0.1], ...GOO})
  }
  return {group: s.finish()}
}
