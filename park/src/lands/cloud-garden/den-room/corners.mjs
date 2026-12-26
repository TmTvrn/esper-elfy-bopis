// The small places of the den: the gold mat at the door, round stands for the figures, a corner for the smallest guests, a star niche, a striped staff.
import {Set3, T, slab, turned, tube, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, ROPE, OAK, WALNUT, PLUM, WINE_CLOTH, GLOW, PATCH, JADE} from './looks.mjs'
import {WEST, some, sheet, stitches, star, softStar, tassel, crescent, warpBall} from './parts.mjs'
import {sign} from './stand.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('corners')
  mat(s)
  for (const [x, z] of [[3.08, -2.4], [3.08, -9.42]]) plinth(s, x, z)
  block3(s)
  baby(s)
  niche(s)
  staff(s, [4.72, 0, -2.0])
  prints(s)
  return {group: s.finish()}
}
/** Leather the color of honey with a rolled edge, worn by all who wait here. */
function mat(s) {
  const o = [[-1.36, -2.98], [-1.78, -2.36], [-3.62, -2.36], [-4.08, -2.98], [-4.08, -3.5], [-3.62, -4.18], [-1.78, -4.18], [-1.36, -3.5]], r = o.map(([x, z]) => [x, -z])
  s.add('vinyl', slab(r, 0.05, 0.02).rotateX(-PI / 2), {at: [0, 0.012, 0], smooth: 30, a: '#b88838', b: '#5c3a10', c: '#e8c078', rough: 0.72})
  s.add('vinyl', tube(o.map(([x, z]) => [x, 0.045, z]), 0.042, {n: 8, closed: true, straight: true}), {smooth: 50, a: '#8a5c22', b: '#3c220a', c: '#c89448', rough: 0.7})
  const c = [-2.72, -3.27], line = o.concat([o[0]]).map(([x, z]) => [c[0] + (x - c[0]) * 0.87, 0.066, c[1] + (z - c[1]) * 0.83])
  for (let i = 0; i < 8; i++) stitches(s, [line[i], line[i + 1]], {step: 0.07, r: 0.007})
  s.add('brass', star(0.2, 0.09, 0.01).rotateX(-PI / 2), {at: [c[0], 0.062, c[1]], ...RICH})
}
function plinth(s, x, z) {
  s.add('wood', turned([[0.5, 0], [0.52, 0.05], [0.46, 0.08], [0.45, 0.36], [0.51, 0.4], [0.52, 0.44], [0.5, 0.462], [0, 0.462]], 32), {at: [x, 0, z], smooth: 28, ...WALNUT, a: '#74483a'})
  s.add('velvet', turned([[0.47, 0.46], [0.47, 0.478], [0.44, 0.486], [0, 0.486]], 32), {at: [x, 0, z], smooth: 30, ...WINE_CLOTH, k: [0.6]})
  for (const y of [0.075, 0.405]) s.add('rope', new T.TorusGeometry(0.49, 0.014, 6, 48).rotateX(PI / 2), {at: [x, y, z], smooth: 50, ...ROPE})
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU, b = ((i + 1) / 14) * TAU, m = (a + b) / 2, P = (t, r, y) => [x + r * sin(t), y, z + r * cos(t)]
    s.add('cloth', sheet((u, v) => P(a + (b - a) * u, 0.475 + 0.012 * v, 0.39 - v * (0.05 + 0.075 * sin(u * PI))), 6, 2), {side: 'both', smooth: 50, ...PATCH[(i * 2) % 7]})
    s.add('brass', star(0.034, 0.015, 0.008), {at: P(m, 0.452, 0.19), turn: [0, m, 0], ...RICH})
  }
}
/** The low bench under the soft bowls. */
function block3(s) {
  s.add('wood', block(2.44, 0.3, 0.98, 0.02), {at: [-5.9, 0.17, -1.6], along: 'x', ...WALNUT, a: '#74483a'})
  s.add('velvet', block(2.36, 0.05, 0.92, 0.02), {at: [-5.9, 0.342, -1.6], ...PLUM, a: '#7c5c98'})
  s.add('rope', tube([[-7.1, 0.325, -2.07], [-4.7, 0.325, -2.07], [-4.7, 0.325, -1.13], [-7.1, 0.325, -1.13]], 0.016, {n: 6, closed: true, straight: true}), {smooth: 50, ...ROPE})
  for (let i = 0; i < 5; i++) for (const [z, t] of [[-1.105, 0], [-2.095, PI]]) s.add('brass', star(0.05, 0.022, 0.01), {at: [-6.9 + i * 0.5, 0.18, z], turn: [0, t, 0], ...RICH})
  for (const x of [-7.12, -4.68]) for (const z of [-2.08, -1.12]) s.add('brass', ball(0.05, 1), {at: [x, 0.05, z], smooth: 50, ...GOLD})
}
function baby(s) {
  const x = WEST + 0.15
  sign(s, [x, 2.42, -4.75], 0.86, 0.19, 'BABY SECTION', 0.14, PI / 2)
  for (const z of [-3.95, -5.55]) { s.add('rope', tube([[x + 0.03, 2.55, z], [x + 0.02, 3.1, -4.75]], 0.012, {n: 6}), {...ROPE}) }
  s.add('brass', star(0.12, 0.055, 0.03), {at: [x, 3.12, -4.75], turn: [0, PI / 2, 0], ...RICH})
}
/** A niche in the west wall: two curtains, and a star that keeps the light on. */
function niche(s) {
  const m = new T.Matrix4().makeRotationY(PI / 2).setPosition(WEST + 0.1, 0, -8.35), q = o => ({matrix: m, ...o})
  const arch = k => { const p = [[-0.62 * k, 0.45]]; for (let i = 0; i <= 20; i++) { const a = PI - (i / 20) * PI; p.push([0.62 * k * cos(a), 1.7 + 0.72 * k * sin(a)]) } p.push([0.62 * k, 0.45]); return p }
  s.add('velvet', slab(arch(1).reverse(), 0.03, 0.004), q({at: [0, 0, 0.02], a: '#2c2050', b: '#120a28', c: '#5c4c90', k: [0.6]}))
  s.add('wood', tube(arch(1.02).map(([x, y]) => [x, y, 0.09]), 0.06, {n: 9, steps: 70}), q({smooth: 50, ...OAK}))
  s.add('brass', tube(arch(0.93).map(([x, y]) => [x, y, 0.12]), 0.014, {n: 6, steps: 70}), q({smooth: 50, ...RICH}))
  s.add('wood', block(1.36, 0.07, 0.4, 0.014), q({at: [0, 0.44, 0.18], along: 'x', ...OAK}))
  s.add('lamp', softStar(0.24, 0.12), q({at: [0, 1.6, 0.16], smooth: 60, ...GLOW, a: '#ffd070', k: [0.7]}))
  s.add('rope', tube([[0, 1.8, 0.16], [0, 2.38, 0.12]], 0.007, {n: 4, straight: true}), q({...ROPE}))
  for (let i = 0; i < 14; i++) { const u = (some(i, 2) - 0.5) * 1.0, y = 0.95 + 1.2 * some(i, 5); s.add('brass', star(0.022 + 0.014 * some(i, 7), 0.01, 0.004), q({at: [u, y, 0.052], ...RICH})) }
  s.add('velvet', warpBall(0.24, [0, 0.58, 0.2], [1.2, 0.5, 0.7], 3), q({smooth: 60, ...PATCH[4], k: [0.7]}))
  for (const d of [-1, 1]) {
    const P = (u, v) => { const tie = 0.62 + 0.38 * Math.abs(v * 1.6 - 1) ** 0.8, w = (0.12 + 0.3 * (1 - v) ** 2) * (v < 0.62 ? 1 : 0.9) * tie; return [d * (0.66 - w * u), 2.42 - 1.95 * v - 0.28 * (1 - v) ** 2 * (1 - u), 0.17 + 0.035 * sin(u * 22) * tie] }
    s.add('velvet', sheet(P, 26, 18), q({side: 'both', smooth: 50, ...WINE_CLOTH}))
    s.add('rope', tube([[d * 0.7, 1.2, 0.12], [d * 0.6, 1.16, 0.23], [d * 0.5, 1.22, 0.2]], 0.02, {n: 6}), q({smooth: 50, ...ROPE}))
    const t = new T.Vector3(d * 0.58, 1.15, 0.24).applyMatrix4(m); tassel(s, {at: t.toArray()}, 0.2)
  }
  s.add('brass', crescent(0.18, 0.06), q({at: [0, 2.6, 0.14], turn: [0, 0, 0.5], smooth: 30, ...RICH, a: '#f0c060'}))
}
/** A staff wound with cream and plum, curled at the top like the shoot of a sleep fern. */
function staff(s, at) {
  const path = [[0, 0, 0], [0, 1.0, 0], [0, 1.9, 0], [0.02, 2.4, 0]], C = [0.42, 2.55]; for (let i = 0; i <= 22; i++) { const q = i / 22, a = PI + 0.15 - q * TAU * 1.55, r = 0.42 * (1 - 0.8 * q); path.push([C[0] + r * cos(a), C[1] + r * sin(a) + 0.1, 0]) }
  const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), n = 400, fr = c.computeFrenetFrames(n, false), R = q => 0.085 - 0.03 * q
  for (const w of [0, 1]) {
    const pos = [], P = (i, j) => { const q = i / n, a = (w * 0.5 + j / 6) * PI * 1 + w * PI * 0.5 + i * 0.16, p = c.getPointAt(q), N = fr.normals[i], B = fr.binormals[i], r = R(q); return [p.x + r * (N.x * cos(a) + B.x * sin(a)), p.y + r * (N.y * cos(a) + B.y * sin(a)), p.z + r * (N.z * cos(a) + B.z * sin(a))] }
    for (let i = 0; i < n; i += 2) for (let j = 0; j < 6; j++) { const [a, b, d, e] = [P(i, j), P(i + 2, j), P(i + 2, j + 1), P(i, j + 1)]; pos.push(...a, ...d, ...b, ...a, ...e, ...d) }
    s.add('enamel', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {at, smooth: 60, side: 'both', wear: 0.2, ...(w ? {a: '#6a4490', b: '#2c1648'} : {a: '#ecd8d0', b: '#a88890'})})
  }
  s.add('brass', turned([[0.2, 0], [0.21, 0.03], [0.14, 0.06], [0.11, 0.12], [0.12, 0.15], [0.09, 0.17]], 24), {at, smooth: 34, ...RICH})
  s.add('brass', turned([[0.1, 2.2], [0.12, 2.22], [0.1, 2.25]], 18), {at, smooth: 40, ...RICH})
  s.add('ceramic', turned([[0, -0.09], [0.06, -0.05], [0.07, 0], [0.04, 0.06], [0, 0.08]], 10), {at: [at[0] + 0.38, at[1] + 2.0, at[2]], smooth: 24, ...JADE})
  s.add('rope', tube([[0.38, 2.08, 0], [0.38, 2.3, 0]], 0.006, {n: 4, straight: true}), {at, ...ROPE})
}
/** Somebody with wide feet went from the door to the throne. */
function prints(s) {
  for (let i = 0; i < 9; i++) {
    const t = i / 8, d = i % 2 ? 1 : -1, x = -3.3 - 0.9 * sin(t * 2.4) + d * 0.11, z = -4.45 - 2.2 * t, a = 0.35 - 0.9 * t, q = {matrix: new T.Matrix4().makeRotationY(a).setPosition(x, 0.021, z)}
    s.add('velvet', turned([[0.1, 0], [0.09, 0.0015], [0, 0.002]], 16).scale(0.8, 1, 1.25), {...q, a: '#4c3468', b: '#2c1a40', c: '#7c5c98'})
    for (const k of [-1, 0, 1]) s.add('velvet', turned([[0.034, 0], [0, 0.002]], 10), {...q, at: [k * 0.062, 0, -0.155 + 0.02 * Math.abs(k)], a: '#4c3468', b: '#2c1a40', c: '#7c5c98'})
  }
}
