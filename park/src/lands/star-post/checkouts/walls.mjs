// The window front of the Star Post. Rough blocks so far: brief.md says what they become.
import {Set3, T, block} from '../../../style/pbr/kit.mjs'
import {PLUM, GOLD, GREEN, TIMBER, BULB} from './looks.mjs'
export const ready = true
export const PIERS = [-3.4, 1.1, 5.6, 10, 14.65, 19.05] // middle of each pier
export const BAYS = [[-5.9, -3.76], [-3.04, 0.74], [1.46, 5.24], [5.96, 9.64], [15.01, 18.69], [19.41, 22.4]] // windows from x to x
export function build() {
  const s = new Set3('walls')
  for (const x of PIERS) {
    s.add('stone', block(0.72, 4.6, 0.5, 0.03), {at: [x, 2.3, 9.83], ...PLUM})
    s.add('stone', block(0.82, 0.3, 0.56, 0.03), {at: [x, 0.15, 9.8], ...PLUM})
    s.add('lamp', block(0.16, 0.3, 0.16, 0.03), {at: [x, 3.1, 9.42], ...BULB})
  }
  for (const [a, b] of BAYS) {
    const m = (a + b) / 2,
      w = b - a
    s.add('stone', block(w, 0.86, 0.3, 0.02), {at: [m, 0.43, 9.95], ...PLUM})
    s.add('stone', block(w, 0.72, 0.3, 0.02), {at: [m, 4.27, 9.95], ...PLUM})
    for (let i = 0; i <= 3; i++) s.add('enamel', block(0.07, 3.1, 0.08, 0.012), {at: [a + 0.04 + ((w - 0.08) * i) / 3, 2.38, 9.92], ...GREEN})
    for (const y of [0.88, 2.9, 3.9]) s.add('enamel', block(w, 0.07, 0.08, 0.012), {at: [m, y, 9.92], ...GREEN})
    // the evening behind the glass, only as one color for now
    const g = new T.Mesh(new T.PlaneGeometry(w, 3.1), new T.MeshBasicMaterial({color: '#3a2c6c', side: T.DoubleSide}))
    g.position.set(m, 2.4, 9.97)
    g.rotation.y = Math.PI
    s.own(g)
  }
  s.add('stone', block(4, 1.9, 0.3, 0.02), {at: [12.33, 3.65, 9.95], ...PLUM}) // over the doors
  s.add('wood', block(28.3, 0.16, 0.24, 0.02), {at: [8.3, 4.5, 9.72], ...TIMBER, along: 'x'})
  s.add('brass', block(28.3, 0.04, 0.05, 0.01), {at: [8.3, 4.38, 9.66], ...GOLD})
  return {group: s.finish()}
}
