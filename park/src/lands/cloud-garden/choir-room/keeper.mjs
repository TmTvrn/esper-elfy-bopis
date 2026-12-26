// What stands before and on the shelf in the middle: the folding sign FINDERS AND KEEPERS and the jade bust of the first singer.
import {Set3, T, block, slab, turned, tube, hull, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, WALNUT, MARBLE, JADE, cry} from './looks.mjs'
import {ray, rivet, star, gem} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('keeper')
  sign(s)
  bust(s)
  return {group: s.finish()}
}
function sign(s) {
  const FOOT = [-0.25, 0, -3.78], face = d => new T.Matrix4().makeRotationY(d < 0 ? PI : 0).setPosition(FOOT[0], 0, FOOT[2] + d * 0.18).multiply(new T.Matrix4().makeRotationX(-0.115)).multiply(new T.Matrix4().makeScale(0.88, 0.94, 0.94))
  for (const d of [1, -1]) {
    const matrix = face(d), put = (k, g, o = {}) => s.add(k, g, {matrix, ...o}), H = 1.38, W = 0.44
    // two legs, cross bars, a board with a crown
    for (const a of [-1, 1]) {
      put('wood', slab([[a * W - 0.05, 0.08], [a * W + 0.05, 0.08], [a * (W - 0.03) + 0.05, H], [a * (W - 0.03) - 0.05, H]], 0.075, 0.012), {along: 'y', ...OAK, a: '#7a4a34'})
      put('wood', block(0.17, 0.11, 0.14, 0.02), {at: [a * (W + 0.005), 0.055, 0.03], ...WALNUT})
      put('brass', block(0.125, 0.05, 0.095, 0.01), {at: [a * (W - 0.005), 0.16, 0.036], ...RICH})
      put('brass', turned([[0.05, 0], [0.066, 0.03], [0.05, 0.06], [0.06, 0.085], [0, 0.11]], 12), {at: [a * (W - 0.03), H - 0.01, 0.038], smooth: 40, ...RICH})
      put('brass', rivet(0.02), {at: [a * (W - 0.025), 1.0, 0.077], ...RICH})
    }
    put('wood', block(2 * W, 0.11, 0.06, 0.012), {at: [0, 0.27, 0.03], along: 'x', ...WALNUT})
    put('wood', block(2 * W, 0.05, 0.05, 0.01), {at: [0, 0.14, 0.03], along: 'x', ...OAK})
    const crown = [[-W, 1.24], [W, 1.24], [W, 1.36], [0.36, 1.42], [0.27, 1.44], [0.24, 1.52], [0.12, 1.6], [0, 1.63], [-0.12, 1.6], [-0.24, 1.52], [-0.27, 1.44], [-0.36, 1.42], [-W, 1.36]]
    put('wood', slab(crown, 0.06, 0.012), {along: 'x', ...OAK, a: '#7a4a34'})
    put('brass', tube(crown.slice(2).map(([x, y]) => [x, y + 0.008, 0.045]), 0.017, {n: 7, steps: 50}), {smooth: 40, ...RICH})
    put('brass', ray(0.135, 0.15), {at: [0, 1.45, 0.06], ...RICH, a: '#ffd890'})
    for (const a of [-1, 1]) put('brass', star(0.034, 0.011, 0.012, 4), {at: [a * 0.2, 1.4, 0.062], ...RICH})
    // the board: pale enamel, brass frame with cut corners
    const F = (w, y0, y1, q) => [[-w + q, y0], [w - q, y0], [w, y0 + q], [w, y1 - q], [w - q, y1], [-w + q, y1], [-w, y1 - q], [-w, y0 + q]]
    put('wood', slab(F(0.38, 0.32, 1.25, 0.01), 0.04, 0.004), {...WALNUT})
    put('brass', slab(F(0.372, 0.33, 1.235, 0.05), 0.05, 0.006), {...GOLD})
    put('ivory', slab(F(0.348, 0.354, 1.211, 0.05), 0.056, 0.003), {a: '#f2dcc4', b: '#b08a6c', c: '#fff4e2', k: [0.1, 0.2]})
    const ink = {a: '#4a1a58', b: '#1c0628', wear: 0.15, rough: 0.35}, word = (t, y, h, o) => put('enamel', lettering(t, h, 0.012, o).geo, {at: [0, y, 0.055], ...ink})
    for (const [first, rest, y] of [['F', 'INDERS', 0.985], ['K', 'EEPERS', 0.735]]) {
      const o = {thick: 0.23, thin: 0.1, gap: 0.07}, a = lettering(first, 0.17, 0.012, o), b = lettering(rest, 0.13, 0.012, o), w = a.wide + 0.012 + b.wide
      put('enamel', a.geo, {at: [-w / 2 + a.wide / 2, y - 0.03, 0.055], ...ink})
      put('enamel', b.geo, {at: [w / 2 - b.wide / 2, y, 0.055], ...ink})
    }
    word('AND', 0.9, 0.052, {gap: 0.16})
    for (const a of [-1, 1]) put('brass', block(0.07, 0.006, 0.006, 0.002), {at: [a * 0.145, 0.926, 0.058], ...RICH})
    // below: two forks that sing the same note, in a disc of jade, with rays around it
    put('enamel', turned([[0.125, 0], [0.12, 0.01], [0, 0.012]], 32).rotateX(PI / 2), {at: [0, 0.545, 0.052], a: '#1f5a4a', b: '#0c2a22', c: '#3a8a70'})
    put('brass', new T.TorusGeometry(0.127, 0.008, 6, 40), {at: [0, 0.545, 0.06], smooth: 50, ...RICH})
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, l = i % 2 ? 0.03 : 0.05; put('brass', block(0.007, l, 0.006, 0.002).translate(0, 0.145 + l / 2, 0).rotateZ(a), {at: [0, 0.545, 0.057], ...RICH}) }
    for (const a of [-0.042, 0.042]) put('brass', fork(0.15), {at: [a, 0.47, 0.066], ...RICH, a: '#ffe0a0'})
    for (const x of [-1, 1]) for (const y of [0.4, 1.165]) put('brass', star(0.04, 0.013, 0.012, 4), {at: [x * 0.29, y, 0.057], ...RICH})
    put('crystal', gem(0.045, 0.06, 0.06, 4, 0).scale(1, 1, 0.5), {at: [0, 0.27, 0.07], ...cry('violet', 1.4)})
    put('brass', tube([[0, 0.195, 0.062], [0.06, 0.27, 0.062], [0, 0.345, 0.062], [-0.06, 0.27, 0.062]], 0.009, {n: 5, closed: true, straight: true}), {...RICH})
  }
  s.add('brass', tube([[-0.68, 0.62, -3.66], [-0.68, 0.6, -3.9]], 0.01, {n: 6}), {...OLD_GOLD})
}
/** A tuning fork of length h, standing on 0. */
export function fork(h, r = 0.045) {
  const u = h * 0.13, arms = tube([[-u, h, 0], [-u, h * 0.55, 0], [-u * 0.7, h * 0.42, 0], [0, h * 0.37, 0], [u * 0.7, h * 0.42, 0], [u, h * 0.55, 0], [u, h, 0]], h * r, {n: 6, steps: 24}), stem = tube([[0, h * 0.38, 0], [0, h * 0.05, 0]], h * r * 1.1, {n: 6, straight: true}), knob = ball(h * 0.07, 1)
  const pos = [arms, stem, knob].flatMap(g => [...g.attributes.position.array])
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** Cut in large faces from one piece of jade: a narrow face in a hood like a rising moon. Nobody knows who it was. */
function bust(s) {
  const C = [-0.22, 1.55, -4.72], put = (k, g, o = {}) => s.add(k, g, {at: C, ...o})
  const box = (w, y0, y1, q = 0.05) => slab([[-w + q, -w], [w - q, -w], [w, -w + q], [w, w - q], [w - q, w], [-w + q, w], [-w, w - q], [-w, -w + q]], y1 - y0, 0.012).rotateX(-PI / 2).translate(0, y0, 0)
  put('stone', box(0.3, 0, 0.05), {...MARBLE, a: '#a894a8'})
  put('stone', box(0.25, 0.05, 0.36), {a: '#34404c', b: '#141a22', c: '#6a7484', rough: 0.35})
  put('stone', box(0.3, 0.36, 0.41), {...MARBLE, a: '#c0acb8'})
  put('stone', box(0.25, 0.41, 0.45), {...MARBLE, a: '#a894a8'})
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) put('brass', block(0.02, 0.31, 0.02, 0.004), {at: [C[0] + x * 0.225, C[1] + 0.205, C[2] + z * 0.225], ...OLD_GOLD})
  for (const [a, x, z] of [[0, 0, 1], [PI / 2, 1, 0], [-PI / 2, -1, 0], [PI, 0, -1]]) put('brass', star(0.1, 0.032, 0.03, 4), {at: [C[0] + x * 0.252, C[1] + 0.21, C[2] + z * 0.252], turn: [0, a, 0], ...RICH})
  const J = {...JADE, a: '#2f6e58', c: '#7cc0a0', rough: 0.3, coat: 0.7}, y = 0.45
  // shoulders with a folded collar
  put('stone', hull([[-0.24, y, 0.08], [0.24, y, 0.08], [-0.24, y, -0.1], [0.24, y, -0.1], [-0.27, y + 0.08, 0], [0.27, y + 0.08, 0], [-0.12, y + 0.17, -0.06], [0.12, y + 0.17, -0.06], [0, y + 0.02, 0.15], [-0.1, y + 0.13, 0.08], [0.1, y + 0.13, 0.08]]), {...J})
  for (const a of [-1, 1]) put('stone', hull([[a * 0.02, y + 0.03, 0.17], [a * 0.25, y + 0.1, 0.06], [a * 0.2, y + 0.19, 0.0], [a * 0.08, y + 0.17, 0.09], [a * 0.0, y + 0.0, 0.14], [a * 0.18, y + 0.08, 0.02]]), {...J, a: '#3a7c64'})
  put('stone', turned([[0.075, 0], [0.058, 0.1], [0.07, 0.17]], 8), {at: [C[0], C[1] + y + 0.12, C[2]], ...J})
  // the face: brow, cheeks, a long nose line, a small chin
  const h = y + 0.42, half = a => [[a * 0.105, h + 0.1, 0.05], [a * 0.112, h + 0.02, 0.055], [a * 0.075, h - 0.09, 0.07], [a * 0.05, h + 0.155, 0.06], [a * 0.09, h, -0.05]]
  put('stone', hull([...half(1), ...half(-1), [0, h - 0.17, 0.095], [0, h + 0.04, 0.135], [0, h + 0.13, 0.115], [0, h - 0.1, 0.12], [0, h + 0.17, 0.05]]), {...J, a: '#3f8068'})
  put('stone', hull([[0, h + 0.05, 0.135], [0.018, h - 0.035, 0.125], [-0.018, h - 0.035, 0.125], [0, h - 0.04, 0.165], [0, h - 0.055, 0.12]]), {...J, a: '#4a9078'})
  for (const a of [-1, 1]) {
    put('stone', hull([[a * 0.02, h + 0.035, 0.12], [a * 0.095, h + 0.05, 0.075], [a * 0.06, h + 0.015, 0.105], [a * 0.055, h + 0.06, 0.1], [a * 0.055, h + 0.035, 0.112]]), {...J, a: '#26564a', b: '#10302a', c: '#3c7a68'})
  }
  put('stone', hull([[-0.034, h - 0.092, 0.11], [0.034, h - 0.092, 0.11], [0, h - 0.084, 0.132], [0, h - 0.104, 0.128]]), {...J, a: '#2c6152', c: '#3c7a68'})
  // the hood: a wreath of twelve blocks, a wedge on top
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, b = ((i + 0.96) / 12) * TAU
    if (cos((a + b) / 2) < -0.9) continue
    const p = (r, t, z) => [r * sin(t), h + 0.02 + r * 1.04 * cos(t), z]
    put('stone', hull([a, b].flatMap(t => [p(0.125, t, 0.05), p(0.15, t, 0.09), p(0.235, t, 0.05), p(0.255, t, -0.03), p(0.2, t, -0.11), p(0.1, t, -0.1)])), {...J, a: ['#2f6e58', '#28604c', '#387a64'][i % 3]})
  }
  put('stone', turned([[0.16, -0.02], [0.12, 0.02], [0, 0.04]], 12).rotateX(-PI / 2), {at: [C[0], C[1] + h + 0.02, C[2] - 0.09], ...J})
  put('stone', hull([[-0.03, h + 0.2, 0.07], [0.03, h + 0.2, 0.07], [-0.05, h + 0.3, 0.02], [0.05, h + 0.3, 0.02], [0, h + 0.3, -0.06], [0, h + 0.17, 0.1]]), {...J, a: '#4a9078'})
}
