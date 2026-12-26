// The aisle right of the wave: riveted iron on the bare wall, a claret post under the great beam, pipes along the top, and a frame of iron and copper for the shelf run that stands there.
// Shelves, their height and their goods stay as they are. Everything here lies on the wall or on the outer edges of the shelves.
import {Set3, block, slab, tube, T, V, PI} from '../../../style/pbr/kit.mjs'
import {IRON, DARK_IRON, COPPER, GOLD, CLARET, PLUM, SLOT, GOO, SOOT} from './looks.mjs'
import {splat, bolt, rivet, put, join, pipe, roundRect, smear, dice} from './parts.mjs'
export const ready = true
const WALL = 4.25, TOWARD = [0, -PI / 2, 0] // a shape made in the xy plane, turned so that it looks at the walkway

export function build() {
  const s = new Set3('aisle'), d = dice(12), iron = (g, o) => s.add('enamel', g, {...IRON, a: '#2c403e', smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), dark = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o})
  // ---- the wall from z -6.0 to -13: plates behind the shelves, one plain dark row where the signs hang
  const studs = []
  for (let i = 0; i < 7; i++) {
    const z = -6.5 - i * 1.0
    iron(slab(roundRect(0.97, 1.98, 0.05), 0.03, 0.01), {at: [WALL - 0.012, 1.13, z], turn: TOWARD})
    s.add('enamel', slab(roundRect(0.7, 0.8, 0.09), 0.022, 0.008), {at: [WALL - 0.032, 1.5, z], turn: TOWARD, ...IRON, a: i % 2 ? '#3a2a4a' : '#24303a', smooth: 40})
    for (const [u, y] of [[-0.44, 0.25], [0.44, 0.25], [-0.44, 1.1], [0.44, 1.1], [-0.44, 2.04], [0.44, 2.04], [0, 2.04]]) studs.push(put(rivet(0.017), [WALL - 0.027, y, z + u], [0, 0, PI / 2]))
  }
  s.add('brass', join(studs), {...GOLD, smooth: 40})
  copper(block(0.07, 0.07, 7.0, 0.02), {at: [WALL - 0.03, 2.155, -9.5]})
  // pipes high on the wall, with one that leaks
  pipe(s, [[4.1, 3.98, -5.9], [4.1, 3.98, -9], [4.1, 3.98, -13]], 0.085, CLARET, {n: 14, bands: [0.12, 0.45, 0.8], flanges: [0.3, 0.62], steps: 4})
  pipe(s, [[4.14, 4.24, -5.9], [4.14, 4.24, -9], [4.14, 4.24, -13]], 0.055, PLUM, {n: 12, bands: [0.2, 0.55, 0.9], steps: 4})
  s.add('ooze', smear(0.5, 0.55, 0.05, 5, {gap: 0.2, drop: 0.032}), {at: [4.0, 4.05, -9.7], turn: TOWARD, ...GOO, side: 'both'})
  // ---- the claret post between the two dark flags, from the rail up to the roof
  const Z = -7.9
  s.add('enamel', block(0.2, 3.0, 0.3, 0.03), {at: [WALL - 0.09, 3.68, Z], ...CLARET, smooth: 40})
  for (const e of [-1, 1]) s.add('enamel', block(0.07, 3.0, 0.07, 0.02), {at: [WALL - 0.2, 3.68, Z + e * 0.13], ...CLARET, a: '#8a1a3c', smooth: 40})
  for (const y of [2.26, 3.1, 3.72, 4.6]) { copper(block(0.27, 0.12, 0.4, 0.024), {at: [WALL - 0.11, y, Z]}); for (const e of [-1, 1]) s.add('brass', bolt(0.02), {at: [WALL - 0.245, y, Z + e * 0.14], turn: [0, 0, PI / 2], ...GOLD, smooth: 40}) }
  // ---- a frame for the shelf run (x 3.24 to 4.16, z -6.9 to -9.9, boards at 0.18, 0.53 and 0.88)
  for (const z of [-6.905, -9.895]) {
    for (const x of [3.262, 4.138]) {
      s.add('enamel', block(0.058, 1.9, 0.07, 0.014), {at: [x, 0.96, z], ...CLARET, a: '#7c1c30', smooth: 40})
      copper(block(0.076, 0.1, 0.088, 0.014), {at: [x, 0.09, z]}), copper(block(0.076, 0.07, 0.088, 0.016), {at: [x, 1.9, z]})
      s.add('brass', rivet(0.014), {at: [x, 1.935, z], ...GOLD, smooth: 40})
    }
    const out = z > -8 ? 1 : -1
    iron(slab(roundRect(0.84, 1.42, 0.05), 0.02, 0.007), {at: [3.7, 0.84, z + out * 0.02], a: '#180e24'})
    s.add('enamel', slab(roundRect(0.6, 1.1, 0.07), 0.018, 0.007), {at: [3.7, 0.86, z + out * 0.034], ...IRON, a: '#2a1640', smooth: 40})
    s.add('brass', splat(0.42, 0.02), {at: [3.7, 0.95, z + out * 0.05], turn: [0, out > 0 ? 0 : PI, 0], ...COPPER, smooth: 40})
    for (const y of [0.42, 1.36]) copper(block(0.5, 0.03, 0.02, 0.006), {at: [3.7, y, z + out * 0.046]})
    copper(join([[-0.36, 0.2], [0.36, 0.2], [-0.36, 1.48], [0.36, 1.48]].map(([x, y]) => put(rivet(0.014), [3.7 + x, y, z + out * 0.03], [(out * PI) / 2, 0, 0]))), GOLD)
    s.add('enamel', block(0.86, 0.06, 0.06, 0.014), {at: [3.7, 1.87, z], ...CLARET, a: '#7c1c30', smooth: 40})
  }
  for (const x of [3.262, 4.138]) s.add('enamel', block(0.05, 0.056, 2.94, 0.012), {at: [x, 1.87, -8.4], ...CLARET, a: '#7c1c30', smooth: 40})
  dark(block(0.86, 0.02, 2.94, 0.006), {at: [3.7, 1.9, -8.4]}) // a tin roof over the goods
  // the boards get a skin of dark tin, 2 mm thick
  for (const [x, w, y, z, l] of [[3.47, 0.43, 0.182, -8.4, 2.91], [3.93, 0.43, 0.182, -8.4, 2.91], [3.47, 0.43, 0.532, -8.4, 2.91], [3.93, 0.43, 0.532, -8.4, 2.91], [3.47, 0.43, 0.882, -8.4, 2.91], [3.93, 0.43, 0.882, -8.4, 2.91], [3.475, 0.424, 1.022, -7.745, 1.584], [3.475, 0.424, 1.332, -9.18, 1.255]])
    dark(new T.PlaneGeometry(w, l).rotateX(-PI / 2), {at: [x, y, z]})
  dark(block(0.05, 0.036, 2.97, 0.006), {at: [3.7, 1.556, -8.4]})
  for (const [y, z, l] of [[1.008, -7.745, 1.59], [1.318, -9.18, 1.26]]) copper(block(0.012, 0.034, l, 0.004), {at: [3.257, y, z]})
  for (const e of [-1, 1]) {
    s.add('enamel', new T.PlaneGeometry(2.92, 1.36).rotateY((e * PI) / 2), {at: [3.7 + e * 0.0175, 0.86, -8.4], ...PLUM, a: '#24163a', smooth: 40}) // the back behind the goods
    for (const y of [0.155, 0.505, 0.855]) {
      s.add('enamel', block(0.014, 0.07, 2.9, 0.005), {at: [3.7 + e * 0.468, y - 0.004, -8.4], ...PLUM, a: '#6a34a0', smooth: 40}), copper(block(0.02, 0.014, 2.9, 0.005), {at: [3.7 + e * 0.47, y + 0.03, -8.4]})
      // price holders of brass, and a line of light under the board
      for (let i = 0; i < 5; i++) copper(block(0.012, 0.042, 0.11, 0.004), {at: [3.7 + e * 0.478, y - 0.006, -7.3 - i * 0.55 + d(-0.06, 0.06)], ...GOLD})
    }
    for (const y of [1.835]) s.add('lamp', block(0.03, 0.014, 2.7, 0.004), {at: [3.7 + e * 0.38, y, -8.4], ...SLOT, k: [1.7, 0, 0, 1], smooth: 40})
  }
  return {group: s.finish()}
}
