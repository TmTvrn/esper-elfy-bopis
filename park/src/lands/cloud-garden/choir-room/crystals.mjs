// By the entrance, at the foot of the long shelf: crystals that broke through the floor and were left to stand.
import {Set3, hull, turned, ball, TAU} from '../../../style/pbr/kit.mjs'
import {ROCK, cry} from './looks.mjs'
import {toward} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, some = i => { const v = sin(i * 91.3 + 2.9) * 43758.5; return v - Math.floor(v) }
export function build() {
  const s = new Set3('crystals')
  for (const [x, z, k, n] of [[-4.3, -2.2, 0.62, 9], [4.05, 0.98, 0.5, 7]]) {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.16 + 0.14 * some(i + n); s.add('stone', hull(Array.from({length: 11}, (_, j) => [(some(i * 9 + j) - 0.5) * 2 * r, (some(i * 5 + j + 3) - 0.5) * 1.3 * r, (some(i * 7 + j + 6) - 0.5) * 2 * r])), {at: [x + k * 0.55 * cos(a), 0.07, z + k * 0.45 * sin(a)], ...ROCK}) }
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + some(i), t = i ? 0.35 + 0.5 * some(i + 4) : 0.08, l = (i ? 0.45 + 0.4 * some(i + 8) : 1) * k * 1.25, r = k * (0.17 + 0.06 * some(i + 2)); s.add('crystal', turned([[0, 0], [r * 0.9, 0.02], [r, l * 0.68], [0, l]], 6), {matrix: toward([x + 0.12 * k * cos(a), 0.05, z + 0.12 * k * sin(a)], [x + t * cos(a), 1.05, z + t * sin(a)]), ...cry(i % 3 === 1 ? 'violet' : 'blush', 1.4)}) }
    for (let i = 0; i < 5; i++) s.add('moss', ball(0.1 + 0.05 * some(i), 2).scale(1.3, 0.5, 1.2), {at: [x + k * 0.5 * cos(i * 1.9), 0.13, z + k * 0.42 * sin(i * 1.9)], smooth: 60, a: '#6a7c34', b: '#1f2a18', c: '#a09a4c'})
  }
  return {group: s.finish()}
}
