// ROUGH from the planner: cross beams, the copper return and the frame of the gate.
import {Set3, block, tube, turned, slab} from '../../../style/pbr/kit.mjs'
import {CLARET, COPPER, GOLD, CARD, SOOT, BANNER} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('pipes')
  for (const [z, y, r] of [[-5.57, 4.25, 0.3], [-8.7, 4.55, 0.22], [-11.3, 4.45, 0.2], [-13.9, 4.4, 0.18]]) {
    s.add('enamel', tube([[-7.4, y, z], [4.2, y, z]], r, {n: 10, straight: true}), {...CLARET, smooth: 0})
    for (const x of [-3.6, 0.1, 2.75]) s.add('brass', tube([[x - 0.07, y, z], [x + 0.07, y, z]], r + 0.03, {n: 10, straight: true}), GOLD)
  }
  // the return pipe from the vat over the walkway to the tank
  s.add('enamel', tube([[0.94, 3.6, -3.2], [0.8, 3.72, -5.2], [0.55, 3.8, -7.0], [0, 3.86, -7.7], [-2.9, 3.86, -7.82], [-4.9, 3.8, -7.82], [-5.25, 3.3, -7.82], [-5.25, 2.6, -7.82]], 0.17, {n: 10}), {...CLARET, smooth: 0})
  s.add('steel', turned([[0, 0], [0.27, 0], [0.27, 0.1], [0, 0.1]], 20), {at: [0.02, 4.2, -7.42], turn: [Math.PI / 2, 0, 0], ...SOOT})
  s.add('paper', turned([[0, 0], [0.2, 0], [0, 0.02]], 20), {at: [0.02, 4.2, -7.32], turn: [Math.PI / 2, 0, 0], ...CARD})
  for (const [x, y, z, w, h] of [[-2.28, 4.62, -7.5, 0.55, 1.25], [0.68, 4.1, -9.9, 0.36, 0.9]])
    s.add('cloth', slab([[-w / 2, 0], [-w / 2, -h], [0, -h * 0.82], [w / 2, -h], [w / 2, 0]], 0.02), {at: [x, y, z], ...BANNER})
  // gate at the end: an arch 5.3 m wide
  const a = [[-4.25, 0.05, -16.4], [-4.25, 2.5, -16.4]]
  for (let i = 0; i <= 8; i++) a.push([-1.6 - 2.65 * Math.cos((i * Math.PI) / 8), 3.4 + 1.2 * Math.sin((i * Math.PI) / 8), -16.4])
  a.push([1.05, 2.5, -16.4], [1.05, 0.05, -16.4])
  s.add('brass', tube(a, 0.28, {n: 8}), COPPER)
  return {group: s.finish()}
}
