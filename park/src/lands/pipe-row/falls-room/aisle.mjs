// The aisle right of the wave: riveted iron on the bare wall, a claret post under the great beam, pipes along the top, and a frame of iron and copper for the shelf run that stands there.
// Shelves, their height and their goods stay as they are. Everything here lies on the wall or on the outer edges of the shelves.
import {Set3, block, slab, tube, turned, T, V, PI} from '../../../style/pbr/kit.mjs'
import {IRON, DARK_IRON, COPPER, GOLD, CLARET, PLUM, SLOT, GOO, SOOT} from './looks.mjs'
import {splat, bolt, rivet, put, join, pipe, roundRect, smear, dice} from './parts.mjs'
export const ready = true
const WALL = 4.25, TOWARD = [0, -PI / 2, 0] // a shape made in the xy plane, turned so that it looks at the walkway

/** What the crew keeps on the tin roof of the shelves, over the goods: a sea chest without a sea, jars of goo that are still being tested, tins and a crate. */
function stores(s) {
  const Y = 1.912, m = new T.Matrix4().makeRotationY(-PI / 2 + 0.55).setPosition(3.62, Y, -7.36), violet = (g, o) => s.add('enamel', g, {matrix: m, ...PLUM, a: '#54207c', smooth: 40, ...o}), brass = (g, o) => s.add('brass', g, {matrix: m, ...GOLD, a: '#b87a3a', smooth: 40, ...o})
  const lid = (r, w, k = 9) => slab(Array.from({length: k + 1}, (_, i) => { const a = PI - (i / k) * PI; return [Math.cos(a) * r, Math.sin(a) * r * 0.62] }).reverse(), w, 0.012).rotateY(PI / 2).translate(-w / 2, 0, 0)
  violet(slab([[-0.27, 0.05], [0.27, 0.05], [0.31, 0.3], [-0.31, 0.3]], 0.4, 0.016), {at: [0, 0, -0.2]})
  violet(lid(0.2, 0.6), {at: [0, 0.315, 0], a: '#6a2a98'})
  for (const x of [-0.2, 0.2]) brass(lid(0.215, 0.055), {at: [x, 0.313, 0]}), brass(slab([[-0.028, 0.03], [0.028, 0.03], [0.028, 0.3], [-0.028, 0.3]], 0.43, 0.008), {at: [x * 0.97, 0, -0.215]})
  brass(block(0.66, 0.035, 0.44, 0.012), {at: [0, 0.3, 0]}), brass(block(0.58, 0.05, 0.43, 0.014), {at: [0, 0.035, 0]})
  for (const e of [-1, 1]) { brass(block(0.05, 0.14, 0.05, 0.014), {at: [e * 0.275, 0.1, 0.185]}); brass(tube([[e * 0.3, 0.2, 0.08], [e * 0.36, 0.17, 0.05], [e * 0.36, 0.17, -0.05], [e * 0.3, 0.2, -0.08]], 0.012, {n: 7, steps: 12})) }
  brass(slab(roundRect(0.13, 0.15, 0.03), 0.02, 0.006), {at: [0, 0.27, 0.215]}), s.add('enamel', splat(0.085, 0.012), {matrix: m, at: [0, 0.27, 0.233], ...SOOT, smooth: 40})
  // jars with lids of brass, each with a sample
  for (const [x, z, r, h, k] of [[3.45, -8.05, 0.085, 0.2, 0], [3.5, -8.32, 0.07, 0.26, 1], [3.42, -9.35, 0.09, 0.22, 2], [3.46, -9.62, 0.066, 0.17, 0]]) {
    const at = [x, Y, z]
    s.add('ooze', turned([[0, 0.008], [r * 0.9, 0.01], [r * 0.93, h * 0.5], [r * 0.9, h * 0.72], [0, h * 0.73]], 16), {at, ...GOO, ...[{}, {a: '#ff5ab0', b: '#6a0a3c', c: '#ffc0e4'}, {a: '#38d8c0', b: '#0a4c4a', c: '#c0fff0'}][k]})
    s.add('glass', turned([[0, 0], [r, 0.004], [r * 1.02, h * 0.8], [r * 0.8, h * 0.93], [r * 0.8, h]], 16), {at, a: '#d8f0d0', b: '#5a8a68', c: '#ffffff', k: [0.05], smooth: 60})
    s.add('brass', turned([[r * 0.86, h * 0.95], [r * 0.9, h * 0.97], [r * 0.9, h * 1.09], [r * 0.8, h * 1.13], [0.012, h * 1.14], [0.02, h * 1.22], [0, h * 1.27]], 16), {at, ...COPPER, smooth: 40})
  }
  // a crate with slats, and tins stacked by someone patient
  const wood = {a: '#7a4c2a', b: '#2a160c', c: '#b08050', wear: 0.5}
  s.add('wood', block(0.42, 0.3, 0.5, 0.012), {at: [3.6, Y + 0.16, -8.82], ...wood, a: '#3a2214', along: 'z'})
  for (const y of [0.05, 0.16, 0.27]) s.add('wood', block(0.03, 0.08, 0.53, 0.01), {at: [3.385, Y + y, -8.82], ...wood, along: 'z'})
  for (const z of [-0.23, 0.23]) s.add('wood', block(0.035, 0.32, 0.06, 0.01), {at: [3.372, Y + 0.16, -8.82 + z], ...wood, along: 'y'})
  s.add('paper', splat(0.15, 0.008), {at: [3.365, Y + 0.16, -8.82], turn: TOWARD, a: '#d8c49a', b: '#7a6240', wear: 0.8, smooth: 40})
  for (const [z, y, c] of [[-7.98, 0, '#8a2440'], [-9.0, 0.32, '#c88a24'], [-8.72, 0.32, '#5a2a8a'], [-8.86, 0.46, '#2a7a70']]) for (const [r0, y0, o] of [[1, 0, {a: c, b: '#2a1410', c, wear: 0.6}]]) {
    const at = [y ? 3.52 : 3.72, Y + y, z]
    s.add('enamel', turned([[0, 0], [0.062 * r0, 0], [0.066, 0.006], [0.062, 0.012], [0.062, 0.118], [0.066, 0.124], [0.062, 0.13], [0, 0.128]], 16), {at, ...o, smooth: 40})
    s.add('paper', turned([[0.0635, 0.035], [0.0635, 0.095]], 16), {at, a: '#e0d0a8', b: '#8a6a40', c: '#fff0d0', wear: 0.6, smooth: 60})
  }
}

/** Skins for a shelf run of the park that stands on its own: claret end walls with a plate and the mark of the house, dark tin on the boards, a rail with price holders, a tin roof and a line of light.
 * The run looks at the walkway. z0 is its near end, z1 the far one, `back` the front face of its back wall, `boards` and `perches` the tops of what goods stand on: [y] and [y, z0, z1]. */
function dressRun(s, d, {z0, z1, top, back, boards, perches, ends, bar = [3.44, top - 0.05]}) {
  const claret = (g, o) => s.add('enamel', g, {...CLARET, a: '#7c1c30', smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), tin = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o}), mid = (z0 + z1) / 2, L = z0 - z1
  for (const [z, out] of ends) {
    claret(block(0.64, top - 0.03, 0.078, 0.014), {at: [3.698, top / 2 + 0.015, z]})
    for (const x of [3.39, 4.005]) { copper(block(0.05, 0.1, 0.1, 0.014), {at: [x, 0.09, z]}); copper(block(0.05, 0.07, 0.1, 0.016), {at: [x, top - 0.05, z]}) }
    if (!out) continue
    s.add('enamel', slab(roundRect(0.48, top - 0.42, 0.06), 0.02, 0.007), {at: [3.698, top / 2 + 0.01, z + out * 0.042], ...IRON, a: '#1c1028', wear: 0.1, rough: 0.5, gloss: 0.35})
    s.add('brass', splat(0.36, 0.02), {at: [3.698, top * 0.56, z + out * 0.058], turn: [0, out > 0 ? 0 : PI, 0], ...COPPER, smooth: 40})
    for (const y of [0.42, top - 0.42]) copper(block(0.4, 0.026, 0.02, 0.006), {at: [3.698, y, z + out * 0.056]})
    copper(join([[-0.25, 0.14], [0.25, 0.14], [-0.25, top - 0.14], [0.25, top - 0.14]].map(([x, y]) => put(rivet(0.014), [3.698 + x, y, z + out * 0.038], [(out * PI) / 2, 0, 0]))), GOLD)
  }
  tin(block(0.66, 0.024, L + 0.1, 0.006), {at: [3.698, top + 0.014, mid]})
  claret(block(0.05, 0.06, L, 0.012), {at: [3.39, top - 0.012, mid]})
  s.add('lamp', block(0.034, 0.03, L - 0.02, 0.006), {at: [...bar, mid], ...SLOT, k: [1.7, 0, 0, 1], smooth: 40})
  s.add('enamel', new T.PlaneGeometry(L, top - 0.15).rotateY(-PI / 2), {at: [back - 0.003, top / 2 + 0.07, mid], ...PLUM, a: '#24163a', smooth: 40})
  tin(block(0.03, 0.14, L, 0.006), {at: [3.44, 0.075, mid]})
  for (const y of boards) {
    tin(new T.PlaneGeometry(back - 3.4, L).rotateX(-PI / 2), {at: [(back + 3.4) / 2, y + 0.002, mid]})
    s.add('enamel', block(0.016, 0.074, L, 0.005), {at: [3.387, y - 0.022, mid], ...PLUM, a: '#6a34a0', smooth: 40})
    copper(block(0.022, 0.014, L, 0.005), {at: [3.386, y + 0.012, mid]})
    for (let i = 0, n = Math.round(L / 0.55); i < n; i++) copper(block(0.012, 0.042, 0.11, 0.004), {at: [3.376, y - 0.024, z0 - ((i + 0.5) / n) * L + d(-0.06, 0.06)], ...GOLD})
  }
  for (const [y, a, b] of perches) {
    tin(new T.PlaneGeometry(back - 3.43, a - b).rotateX(-PI / 2), {at: [(back + 3.43) / 2, y + 0.002, (a + b) / 2]})
    copper(block(0.016, 0.034, a - b, 0.005), {at: [3.426, y - 0.01, (a + b) / 2]})
  }
}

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
    iron(slab(roundRect(0.84, 1.42, 0.05), 0.02, 0.007), {at: [3.7, 0.84, z + out * 0.02], a: '#1c1028', wear: 0.1, rough: 0.5, gloss: 0.35})
    s.add('enamel', slab(roundRect(0.6, 1.1, 0.07), 0.018, 0.007), {at: [3.7, 0.86, z + out * 0.034], ...IRON, a: '#2e1846', wear: 0.1, rough: 0.5, gloss: 0.35, smooth: 40})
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
  dressRun(s, d, {z0: -0.968, z1: -2.63, top: 2.2, back: 3.922, boards: [0.18, 0.63, 1.08], perches: [[1.68, -0.968, -1.68]], ends: [[-0.93, 1]], bar: [3.408, 2.04]}) // between the case of tins and the cabinet
  dressRun(s, d, {z0: -10.955, z1: -12.845, top: 1.89, back: 3.958, boards: [0.18, 0.58, 0.98], perches: [[1.38, -11.46, -12.72], [1.08, -10.955, -11.46]], ends: [[-10.918, 1], [-12.886, -1]]})
  stores(s)
  return {group: s.finish()}
}
