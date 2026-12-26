// ROUGH from the planner: the yellow lamps at the places of light.mjs, and the great vat that feeds the leak.
import {Set3, turned, tube, ball} from '../../../style/pbr/kit.mjs'
import {YELLOW, GOLD, SOOT, BULB, CLARET, COPPER, GOO} from './looks.mjs'
import {LIGHT} from './light.mjs'
export const ready = true
export function build() {
  const s = new Set3('lamps')
  LIGHT.lamps.slice(0, 7).forEach(({at: [x, y, z]}, i) => {
    const k = i === 0 ? 1.0 : i === 1 ? 0.9 : 0.72, roof = i > 3 ? 7 : 5.0
    s.add('enamel', turned([[0.4, 0], [0.42, 0.02], [0.36, 0.12], [0.24, 0.22], [0.1, 0.28], [0.1, 0.3], [0.09, 0.28], [0.22, 0.2], [0.34, 0.1], [0.4, 0]], 24), {at: [x, y - 0.04, z], size: k, smooth: 40, ...YELLOW})
    s.add('brass', turned([[0.12, 0.26], [0.14, 0.3], [0.12, 0.38], [0.06, 0.44], [0, 0.44]], 16), {at: [x, y - 0.04, z], size: k, ...GOLD})
    s.add('steel', tube([[x, y + 0.4 * k, z], [x, roof, z]], 0.05, {straight: true}), SOOT)
    s.add('lamp', ball(0.09, 2), {at: [x, y + 0.04, z], size: k, ...BULB})
  })
  s.add('enamel', turned([[0, 0], [0.38, 0], [0.42, 0.04], [0.74, 0.3], [0.8, 0.36], [0.78, 0.75], [0.7, 0.85], [0.6, 0.8], [0, 0.78]], 20), {at: [0.87, 3.52, -3.1], ...CLARET})
  s.add('brass', turned([[0.36, -0.03], [0.42, -0.03], [0.44, 0.03], [0.38, 0.05]], 24), {at: [0.87, 3.52, -3.1], ...COPPER})
  s.add('goo', ball(0.6, 2), {at: [0.87, 4.25, -3.1], size: [1, 0.35, 1], ...GOO})
  return {group: s.finish()}
}
