// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, slab, tube, turned, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BONE, MARROW_BONE, MARROW, BRASS, BULB, joint, onJoint} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('skeleton')
  for (let i = 0; i < 13; i++) {
    const {at, r} = joint(i),
      ang = t => [0.38 * r * (1 + 0.3 * Math.cos(3 * (t - PI / 2))) * Math.cos(t), 0.4 * r * (1 + 0.3 * Math.cos(3 * (t - PI / 2))) * Math.sin(t)],
      circle = (n, f) => Array.from({length: n}, (_, k) => f((k / n) * TAU)),
      turn = [0, 0.28 * Math.cos(0.49 * i), 0.11 * Math.cos(0.31 * i)]
    s.add('stone', slab(circle(18, ang), 0.34 * r, 0.05 * r, {holes: [circle(9, t => [0.17 * r * Math.cos(-t), 0.17 * r * Math.sin(-t)])]}), {at: [at[0], at[1], at[2] - 0.17 * r], turn, smooth: 35, ...BONE})
    s.add('crystal', turned([[0, -0.05], [0.17 * r, -0.04], [0.17 * r, 0.04], [0, 0.05]], 7), {at, turn: [PI / 2, 0, 0], ...MARROW})
    if (i) s.add('stone', tube([joint(i - 1).at, at], 0.09 * r, {n: 7}), {smooth: 60, ...BONE})
    if (i < 11)
      for (const d of [-1, 1]) {
        const k = i < 9 ? 1 : i === 9 ? 0.74 : 0.52,
          p = (a, b, z) => onJoint(i, a * k, b * k, d * z * k)
        s.add('stone', tube([p(0, -0.1, 0.2), p(-0.02, -0.18, 0.66), p(0.12, -0.41, 0.92), p(0.36, -0.75, 1.05)], 0.075 * r, {n: 7}), {smooth: 60, ...MARROW_BONE})
        s.add('stone', tube([p(0.12, -0.41, 0.92), p(0.02, -0.62, 1.04)], 0.05 * r, {n: 6}), {smooth: 60, ...MARROW_BONE}) // the second branch
      }
  }
  s.add('lamp', turned([[0, -0.08], [0.06, -0.05], [0.08, 0.02], [0, 0.08]], 10), {at: [0.5, 3.6, -3.6], smooth: 60, ...BULB})
  s.add('brass', turned([[0.09, 0], [0.09, 0.05], [0.04, 0.12], [0, 0.13]], 10), {at: [0.5, 3.68, -3.6], ...BRASS})
  // the three hanging baskets of ribs, upper left
  for (const [x, z, w] of [[-6.27, -1.12, 1.08], [-3.32, -1.04, 0.91], [-0.39, -1.18, 0.77]])
    for (let i = 0; i < 6; i++) s.add('stone', tube(Array.from({length: 9}, (_, j) => [x + 0.068 * i - (w - 0.04 * i) * Math.cos((j * PI) / 8), 4.82 - 0.038 * i - (0.98 - 0.04 * i) * Math.sin((j * PI) / 8), z - 0.195 * i]), 0.055, {n: 7}), {smooth: 60, ...BONE})
  return {group: s.finish()}
}
