// ROUGH from the planner: the long goo works on the left. Windows, posts, port lamps; the tall boiler in front.
import {Set3, block, tube, turned} from '../../../style/pbr/kit.mjs'
import {IRON, DARK_IRON, COPPER, GOO_TANK, SLOT, GOLD, CARD, SOOT} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('tank')
  s.add('enamel', block(3.6, 0.72, 15.9, 0.05), {at: [-5.55, 0.36, -8.4], ...IRON}) // plinth, front at x -3.75
  s.add('enamel', block(1.7, 0.08, 15.9, 0.02), {at: [-4.6, 0.79, -8.4], ...IRON})
  s.add('goo', block(2.6, 0.5, 15.7, 0.12), {at: [-5.2, 1.08, -8.4], ...GOO_TANK})
  for (let i = 0; i <= 8; i++) {
    const z = -0.65 - 1.94 * i
    if (z < -10.3 && z > -12.1) continue
    s.add('brass', tube([[-3.72, 0.1, z], [-3.74, 1.1, z], [-3.95, 1.45, z], [-4.5, 1.56, z], [-6.4, 1.56, z]], 0.1, {n: 8, steps: 12}), COPPER)
    if (i < 8) {
      s.add('brass', turned([[0, 0], [0.2, 0], [0.2, 0.06], [0, 0.06]], 16), {at: [-3.76, 0.42, z - 0.97], turn: [0, 0, -Math.PI / 2], ...GOLD})
      s.add('lamp', turned([[0, 0], [0.15, 0], [0, 0.06]], 14), {at: [-3.7, 0.42, z - 0.97], turn: [0, 0, -Math.PI / 2], ...SLOT})
    }
  }
  for (const [z0, z1] of [[-0.45, -10.2], [-12.1, -16.35]]) s.add('steel', block(0.26, 0.14, z0 - z1, 0.03), {at: [-4.05, 1.52, (z0 + z1) / 2], ...DARK_IRON})
  s.add('steel', block(0.12, 0.1, 15.9, 0.02), {at: [-3.74, 0.82, -8.4], ...DARK_IRON})
  // the boiler that stands behind the first bays, its top at 2.35 m
  s.add('enamel', turned([[0, 0], [0.5, 0], [0.56, 0.05], [0.56, 2.3], [0.5, 2.36], [0, 2.36]], 16), {at: [-4.75, 1.85, -1.0], turn: [-Math.PI / 2, 0, 0], ...IRON})
  for (const z of [-1.2, -2.2, -3.2]) s.add('brass', turned([[0.56, 0], [0.61, 0], [0.61, 0.12], [0.56, 0.12]], 16), {at: [-4.75, 1.85, z], turn: [-Math.PI / 2, 0, 0], ...COPPER})
  // dial behind Geyser
  s.add('steel', turned([[0, 0], [0.27, 0], [0.27, 0.2], [0, 0.2]], 18), {at: [-4.1, 2.02, -5.3], turn: [Math.PI / 2, 0.45, 0], ...SOOT})
  s.add('paper', turned([[0, 0], [0.21, 0], [0, 0.02]], 18), {at: [-4.02, 2.02, -5.1], turn: [Math.PI / 2, 0.45, 0], ...CARD})
  s.add('brass', tube([[-4.3, 1.5, -2.45], [-4.3, 2.6, -2.45], [-4.4, 2.8, -2.45], [-5.2, 2.8, -2.45], [-7.3, 2.8, -2.45]], 0.13, {n: 8}), COPPER)
  return {group: s.finish()}
}
