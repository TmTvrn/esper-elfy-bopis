// The right wall: dark paneling, arched windows with leaves in their glass, the great green door behind the map, and the frame of the map.
import {Set3, T, block, slab, tube, turned, ball, PI} from '../../../style/pbr/kit.mjs'
import {DOOR, GOLD, RICH, OLD_GOLD, OAK, PLUM, MINT} from './looks.mjs'
import {star, cog, gem, some, FROM, TO, planter} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, Z = 3.44
/** Half an arch from the left foot over the top to the right foot, [x, y] from the middle of the sill. */
const arch = (w, h, rise, n = 18) => [[-w, 0], ...Array.from({length: n + 1}, (_, i) => { const a = PI - (i / n) * PI; return [w * cos(a), h + rise * sin(a)] }), [w, 0]]

export function build() {
  const s = new Set3('wall'), L = TO - FROM, X = (TO + FROM) / 2
  s.add('wood', block(L, 3.95, 0.08, 0), {at: [X, 1.95, Z + 0.15], ...PLUM, a: '#3c2038', along: 'y'})
  // wainscot: a foot, panels, a rail of brass
  s.add('paintedWood', block(L, 0.16, 0.1, 0.008), {at: [X, 0.08, Z + 0.1], ...DOOR, a: '#184838'})
  s.add('brass', tube([[FROM, 0.93, Z + 0.09], [TO, 0.93, Z + 0.09]], 0.016, {n: 6, straight: true}), {smooth: 50, ...GOLD})
  s.add('paintedWood', block(L, 0.08, 0.07, 0.01), {at: [X, 0.88, Z + 0.11], ...DOOR})
  for (let x = FROM + 0.31; x < TO; x += 0.62) { if (Math.abs(x - 4.55) < 1.1) continue; s.add('paintedWood', block(0.54, 0.62, 0.03, 0.012), {at: [x, 0.5, Z + 0.12], ...DOOR, a: some(x, 1) > 0.5 ? '#225e48' : '#1c523e', along: 'y'}); if (x < 12) s.add('paintedWood', block(0.4, 0.46, 0.02, 0.012), {at: [x, 0.5, Z + 0.1], ...DOOR, a: '#28684e', along: 'y'}) }
  for (const x of [0.7, 9.3, 11.35, 13.4, 15.45, 21.0, 25.5, 30.0]) window_(s, x, x < 12)
  door(s, 4.55)
  map(s)
  planter(s, 3.42, 3.12, 1.05, 3); planter(s, 5.75, 3.05, 0.95, 8)
  for (const [x, i] of [[8.0, 1], [16.9, 2], [24.4, 3], [28.8, 4]]) planter(s, x, 3.2, 0.95, i * 5, true)
  return {group: s.finish()}
}
function window_(s, x, near) {
  const w = 0.82, h = 1.72, r = 0.72, at = (z = 0) => ({at: [x, 1.0, Z + z], turn: [0, PI, 0]}), n = near ? 22 : 12
  s.add('lamp', slab([...arch(w - 0.04, h, r - 0.04, n)].reverse(), 0.01, 0), {...at(0.1), a: '#123422', b: '#081810', c: '#2c4818', k: [0.35]}) // evening behind leaves
  s.add('wood', tube(arch(w, h, r, n).map(([a, b]) => [a, b, 0]), 0.055, {n: 8, steps: near ? 80 : 40}), {...at(0.08), smooth: 50, ...OAK, a: '#7c4c30'})
  s.add('brass', tube(arch(w - 0.06, h, r - 0.06, n).map(([a, b]) => [a, b, 0]), 0.014, {n: 6, steps: near ? 80 : 40}), {...at(0.05), smooth: 50, ...GOLD})
  s.add('wood', block(2 * w + 0.24, 0.07, 0.16, 0.012), {at: [x, 1.0, Z + 0.04], ...OAK, a: '#7c4c30', along: 'x'})
  // lead lines: stems that part and meet again, a jewel where they cross
  for (const e of [-1, 0, 1]) s.add('brass', tube(e ? [[0, 0, 0], [e * 0.36, 0.5, 0], [e * 0.4, 1.2, 0], [e * 0.12, 1.9, 0], [0, 2.36, 0]] : [[0, 0, 0], [0, 2.4, 0]], 0.011, {n: 5, steps: near ? 30 : 12, straight: !e}), {...at(0.075), smooth: 50, ...OLD_GOLD})
  for (const y of [0.55, 1.1, 1.65]) s.add('brass', tube([[-w + 0.05, y, 0], [0, y + 0.12, 0], [w - 0.05, y, 0]], 0.009, {n: 4, steps: 12}), {...at(0.076), smooth: 50, ...OLD_GOLD})
  if (near) for (let i = 0; i < 7; i++) { const a = (i / 6) * PI; s.add('brass', tube([[0.2 * cos(a), h - 0.02 + 0.18 * sin(a), 0], [(w - 0.08) * cos(a), h + (r - 0.08) * sin(a), 0]], 0.008, {n: 4, straight: true}), {...at(0.076), smooth: 50, ...OLD_GOLD}) }
  s.add('crystal', gem(0.055, 0.07, 0.07, 6), {at: [x, 2.72, Z + 0.06], ...MINT, a: '#ffc060', b: '#9c4c10', c: '#fff0c0'})
}
function door(s, x) {
  const w = 1.0, h = 2.55, r = 0.95, at = (z = 0, y = 0) => ({at: [x, y, Z + z], turn: [0, PI, 0]})
  s.add('paintedWood', slab([...arch(w + 0.32, h, r + 0.24, 26)].reverse(), 0.06, 0.01), {...at(0.12), ...DOOR, a: '#2c6c52', along: 'y'})
  s.add('wood', tube(arch(w + 0.33, h, r + 0.25, 24).map(([a, b]) => [a, b, 0]), 0.05, {n: 8, steps: 90}), {...at(0.08), smooth: 50, ...OAK, a: '#94602f'})
  s.add('wood', tube(arch(w, h, r - 0.05, 24).map(([a, b]) => [a, b, 0]), 0.075, {n: 9, steps: 90}), {...at(0.05), smooth: 50, ...OAK, a: '#a8703a'})
  s.add('brass', tube(arch(w - 0.08, h, r - 0.13, 24).map(([a, b]) => [a, b, 0]), 0.016, {n: 6, steps: 90}), {...at(0.02), smooth: 50, ...RICH})
  // the leaf of planks, its hinges and its ring
  for (let i = 0; i < 9; i++) s.add('paintedWood', block(0.196, 2.42, 0.05, 0.008), {at: [x - 0.8 + i * 0.2, 1.21, Z + 0.1], ...DOOR, a: i % 2 ? '#1f5a44' : '#246650', along: 'y'})
  for (const y of [0.42, 1.3, 2.18]) { s.add('brass', slab([[-0.85, -0.05], [0.1, -0.035], [0.3, -0.07], [0.42, 0], [0.3, 0.07], [0.1, 0.035], [-0.85, 0.05]], 0.014, 0.004), {...at(0.06, y), smooth: 30, ...OLD_GOLD}); for (const u of [-0.7, -0.35, 0]) s.add('brass', ball(0.017, 1), {at: [x - u, y, Z + 0.055], smooth: 50, ...RICH}) }
  s.add('brass', new T.TorusGeometry(0.07, 0.013, 7, 24), {at: [x + 0.62, 1.12, Z + 0.035], smooth: 60, ...RICH})
  // the fan of glass over it
  s.add('lamp', slab([...arch(w - 0.1, 0, r - 0.15, 24).slice(1, -1)].reverse(), 0.01, 0), {...at(0.09, h), a: '#164834', b: '#0a2418', c: '#3c6830', k: [0.4]})
  s.add('wood', block(2 * w, 0.09, 0.1, 0.012), {at: [x, h - 0.05, Z + 0.06], ...OAK, along: 'x'})
  for (let i = 1; i < 10; i++) { const a = (i / 10) * PI, p = t => [(w - 0.1) * t * cos(a + 0.12 * sin(t * PI)), (r - 0.15) * t * sin(a + 0.12 * sin(t * PI)), 0]; s.add('brass', tube([p(0.22), p(0.6), p(1)], 0.009, {n: 5, steps: 10}), {...at(0.075, h), smooth: 50, ...GOLD}) }
  for (const t of [0.22, 0.62]) s.add('brass', tube(arch((w - 0.1) * t, 0, (r - 0.15) * t, 18).slice(1, -1).map(([a, b]) => [a, b, 0]), 0.009, {n: 5, steps: 30}), {...at(0.075, h), smooth: 50, ...GOLD})
  s.add('brass', star(0.13, 0.055, 0.03, 5), {...at(0.02, 1.72), at: [x - 0.05, 1.75, Z + 0.06], ...RICH})
}
/** The park's map hangs here. It gets a frame worthy of it: oak with brass corners, a gear for a crown, a sloped desk below. */
function map(s) {
  // the board stands at an angle of nothing: x 3.8 to 5.35, y .85 to 2.4, face at z 3.0
  const [x0, x1, y0, y1, z] = MAP, x = (x0 + x1) / 2
  for (const y of [y0, y1]) s.add('wood', block(x1 - x0 + 0.2, 0.1, 0.09, 0.016), {at: [x, y, z], ...OAK, a: '#a86c38', along: 'x'})
  for (const q of [x0, x1]) s.add('wood', block(0.1, y1 - y0 + 0.1, 0.09, 0.016), {at: [q, (y0 + y1) / 2, z], ...OAK, a: '#a86c38', along: 'y'})
  const e = 0.052
  s.add('wood', block(x1 - x0 + 0.24, 0.05, 0.4, 0.016), {at: [x, 0.83, 2.82], turn: [-0.42, 0, 0], ...OAK, along: 'x'})
  for (const u of [-0.52, 0, 0.52]) s.add('enamel', block(0.44, 0.012, 0.24, 0.004), {at: [x + u, 0.862, 2.81], turn: [-0.42, 0, 0], a: '#14283c', b: '#08101c', c: '#3c7c9c'})
  s.add('brass', tube([[x0 + e, y0 + e, z - 0.04], [x1 - e, y0 + e, z - 0.04], [x1 - e, y1 - e, z - 0.04], [x0 + e, y1 - e, z - 0.04]], 0.009, {n: 5, closed: true, straight: true}), {smooth: 50, ...GOLD})
  for (const a of [x0, x1]) for (const b of [y0, y1]) { s.add('brass', block(0.14, 0.14, 0.1, 0.014), {at: [a, b, z], ...GOLD}); s.add('brass', ball(0.024, 2), {at: [a, b, z - 0.055], smooth: 50, ...RICH}) }
  s.add('brass', cog(0.15, {teeth: 14, deep: 0.03}), {at: [x, y1 + 0.1, z - 0.04], turn: [0, PI, 0], ...RICH})
  s.add('crystal', gem(0.045, 0.03, 0.03, 8).rotateX(PI / 2), {at: [x, y1 + 0.1, z - 0.07], ...MINT})
  for (const q of [x0 + 0.03, x1 - 0.03]) { s.add('wood', tube([[q, 0.05, z + 0.06], [q, y1 - 0.1, z + 0.06]], 0.045, {n: 8, straight: true}), {smooth: 50, ...OAK, along: 'y'}); s.add('brass', turned([[0.09, 0], [0.1, 0.02], [0.06, 0.07], [0.05, 0.12]], 16), {at: [q, 0, z + 0.06], smooth: 40, ...RICH}) }
}
export const MAP = [3.78, 5.36, 0.92, 2.46, 3.0]
