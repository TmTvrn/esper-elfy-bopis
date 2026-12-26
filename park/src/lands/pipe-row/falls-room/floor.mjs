// ROUGH from the planner: grating, light bars, curbs and arrows at their true places.
import {Set3, block, turned, T} from '../../../style/pbr/kit.mjs'
import {DARK_IRON, AMBER, SLOT, GOO, COPPER} from './looks.mjs'
export const ready = true
export function build() {
  const s = new Set3('floor')
  s.add('resin', new T.PlaneGeometry(4.3, 16.1), {at: [-1.6, 0.012, -8.4], turn: [-Math.PI / 2, 0, 0], a: '#1a2018', b: '#0a0d0a', c: '#3a5a20', k: [0.6]})
  for (const [x, z, r] of [[-2.7, -4.0, 0.5], [-0.9, -4.7, 0.35], [-2.2, -6.5, 0.6], [-1.0, -8.8, 0.5]]) s.add('goo', turned([[r, 0], [r * 0.96, 0.006], [0, 0.008]], 14), {at: [x, 0.013, z], ...GOO})
  for (let i = 0; i < 115; i++) s.add('steel', block(3.5, 0.02, 0.05, 0.004), {at: [-1.6, 0.03, -0.45 - i * 0.14], ...DARK_IRON})
  for (let i = 0; i < 25; i++) s.add('steel', block(0.045, 0.022, 16, 0.004), {at: [-3.3 + i * 0.1417, 0.034, -8.4], ...DARK_IRON})
  for (const e of [-1, 1]) {
    s.add('brass', block(0.05, 0.05, 15.9, 0.01), {at: [-1.6 + e * 2.05, 0.035, -8.4], ...COPPER})
    s.add('steel', block(0.23, 0.03, 16, 0.006), {at: [-1.6 + e * 1.88, 0.02, -8.4], ...DARK_IRON})
    for (let i = 0; i < 20; i++) s.add('lamp', block(0.11, 0.012, 0.38, 0.004), {at: [-1.6 + e * 1.86, 0.04, -0.85 - i * 0.79], ...SLOT})
  }
  for (let i = 0; i < 5; i++) for (const e of [-1, 1])
    s.add('enamel', block(0.26, 0.022, 1.46, 0.006), {at: [-1.6 + e * 0.46, 0.055, -1.95 - 3.3 * i], turn: [0, e * -0.664, 0], ...AMBER})
  return {group: s.finish()}
}
