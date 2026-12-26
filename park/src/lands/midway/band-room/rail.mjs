// The front of the stage: a brass drive shaft with jeweled gears, and a row of cut-glass footlights.
import {Set3, T, turned, tube, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, gemLook, BLACK} from './looks.mjs'
import {FLOOR, FRONT, cog, brilliant, rivet, swing, windKey} from './parts.mjs'
import {WEST, EAST} from './shell.mjs'

export const ready = true
const Y = FLOOR + 0.165, Z = -2.82

/** The jeweled wheel that stands in front of the shaft: gear, eight-pointed setting, gem. */
function wheel(s, into, p, R, color) {
  s.add('brass', cog(R, {teeth: 12, deep: 0.085, rim: 0.72, hub: 0.46, spokes: 8, tooth: 0.18, bevel: 0.01}), {at: [p[0], p[1], p[2] - 0.02], into, ...GOLD})
  s.add('brass', turned([[R * 0.74, 0], [R * 0.74, 0.02], [0, 0.02]], 24).rotateX(PI / 2), {at: [p[0], p[1], p[2] - 0.05], into, ...OLD_GOLD, a: '#5a3420'})
  s.add('brass', turned([[R * 0.74, 0.055], [R * 0.76, 0.085], [R * 0.7, 0.09], [R * 0.68, 0.06]], 28).rotateX(PI / 2), {at: p, into, smooth: 40, ...RICH})
  s.add('brass', turned([[R * 0.5, 0.0], [R * 0.52, 0.09], [R * 0.44, 0.11], [R * 0.38, 0.08]], 20).rotateX(PI / 2), {at: p, into, smooth: 34, ...RICH})
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; s.add('brass', brilliant(0.022, 0.03, 4), {at: [p[0] + R * 0.6 * Math.cos(a), p[1] + R * 0.6 * Math.sin(a), p[2] + 0.07], into, ...RICH}) }
  s.add('crystal', turned([[R * 0.4, 0], [R * 0.41, 0.012], [R * 0.2, 0.055], [0, 0.075]], 8).rotateX(PI / 2).scale(0.94, 1.12, 1), {at: [p[0], p[1], p[2] + 0.075], into, ...gemLook(color, 0.9)})
}
export function build() {
  const s = new Set3('rail'), GAP = [-0.32, 1.24] // the great gear of the maestro cuts through the shaft
  for (const [a, b] of [[WEST + 0.1, GAP[0]], [GAP[1], EAST - 0.1]]) s.add('brass', tube([[a, Y, Z], [b, Y, Z]], 0.055, {n: 16, straight: true}), {smooth: 40, along: 'x', ...GOLD})
  // collars, some of them on a foot with a flange
  const collar = (x, big = 1) => s.add('brass', turned([[0.056, -0.05], [0.078, -0.046], [0.084, -0.03], [0.074, -0.02], [0.074, 0.02], [0.084, 0.03], [0.078, 0.046], [0.056, 0.05]].map(([r, y]) => [r * big, y]), 20).rotateZ(PI / 2), {at: [x, Y, Z], smooth: 30, ...RICH})
  const wheels = [[-0.97, 0.235, 'pink'], [1.86, 0.225, 'pink'], [3.24, 0.225, 'blue']]
  for (const x of [-3.3, -2.62, -1.72, -0.42, 1.34, 1.56, 2.18, 2.62, 2.92, 3.56, 3.98]) collar(x)
  for (const [x] of wheels) for (const d of [-1, 1]) collar(x + d * 0.3, 1.08)
  for (const x of [-2.62, -1.72, 2.62, 3.98]) {
    s.add('brass', turned([[0.1, 0], [0.1, 0.03], [0.075, 0.045], [0.05, 0.07], [0.05, 0.1], [0.066, 0.11], [0.066, 0.13]], 16), {at: [x, FLOOR, Z], smooth: 30, ...GOLD})
    for (let i = 0; i < 6; i++) s.add('brass', rivet(0.009).rotateX(-PI / 2), {at: [x + 0.085 * Math.sin(i * 1.047), FLOOR + 0.03, Z + 0.085 * Math.cos(i * 1.047)], ...OLD_GOLD})
  }
  const spin = wheels.map(([x, R, c], i) => {
    s.part('wheel' + i, [0, 0, 0])
    wheel(s, 'wheel' + i, [x, Y + 0.03, Z + 0.075], R, c)
    return [x, Y + 0.03, Z + 0.075]
  })
  // at the west end the shaft carries a keyhole plate, where the band is wound up before a show
  const k = [WEST + 0.3, Y + 0.06, Z + 0.03]
  s.add('brass', cog(0.24, {teeth: 14, deep: 0.08, spokes: 0, rim: 0}), {at: k, ...GOLD})
  s.add('brass', turned([[0.16, 0.08], [0.165, 0.1], [0.14, 0.11], [0.13, 0.095], [0, 0.095]], 24).rotateX(PI / 2), {at: k, smooth: 34, ...RICH})
  s.add('enamel', turned([[0.034, 0], [0.034, 0.004], [0, 0.004]], 14).rotateX(PI / 2), {at: [k[0], k[1] + 0.03, k[2] + 0.097], ...BLACK})
  s.add('enamel', block(0.03, 0.08, 0.006, 0.002), {at: [k[0], k[1] - 0.02, k[2] + 0.098], ...BLACK})
  // footlights: a brass dish and a six-sided cone of glass with a flame of light inside
  for (let i = 0; i < 15; i++) {
    const x = WEST + 0.26 + i * 0.51, z = FRONT - 0.13
    s.add('brass', turned([[0.09, 0], [0.095, 0.012], [0.095, 0.034], [0.086, 0.044], [0.07, 0.044]], 18), {at: [x, FLOOR, z], smooth: 30, ...GOLD})
    s.add('lamp', turned([[0.074, 0.04], [0.074, 0.05], [0, 0.165]], 7), {at: [x, FLOOR, z], a: '#ff9c2c', c: '#ffe6a4', k: [1.0]})
  }
  const group = s.finish(), g = spin.map((_, i) => group.getObjectByName('wheel' + i))
  return {group, tick: t => spin.forEach((p, i) => swing(g[i], p, 0, 0, t * 0.35 * (i === 1 ? -1 : 1)))}
}
