// The travelers on the square and the birds on the girder, and the eyes and quills they share.
import {Set3} from '../../style/pbr/kit.mjs'
import {T, V, some, railY, BEAM, block, slab, tube, turned, ball, warpBall, star, sheet, leaf, rivet, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, TEAL_GEM, GLOW} from './looks.mjs'
export const ready = true
const {sin, cos, abs, max, min} = Math

/** An eye that looks along `to`: a cream rim, a dark brown iris, two lights in it. */
export function eye(s, at, r, to = [0, 0, 1], matrix) {
  const z = V(to).normalize(), x = V(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), M = new T.Matrix4().makeBasis(x, y, z).setPosition(...at); if (matrix) M.premultiply(matrix)
  s.add('eye', turned([[r * 1.1, -r * 0.5], [r * 1.12, 0], [r * 0.9, r * 0.28], [0, r * 0.3]], 20).rotateX(PI / 2), {matrix: M, smooth: 60, a: '#fff4d8', b: '#d8b890', c: '#ffffff'})
  s.add('eye', turned([[r * 0.84, r * 0.24], [r * 0.8, r * 0.36], [r * 0.5, r * 0.52], [0, r * 0.58]], 20).rotateX(PI / 2), {matrix: M, smooth: 60, a: '#1c0c0c', b: '#0a0408', c: '#6c3018'})
  s.add('eye', turned([[r * 0.87, r * 0.22], [r * 0.86, r * 0.3], [r * 0.7, r * 0.44], [r * 0.66, r * 0.42]], 20).rotateX(PI / 2), {matrix: M, smooth: 60, a: '#7c3c1c', b: '#3c180c', c: '#c87c3c'})
  for (const [u, v, q] of [[-0.24, 0.3, 0.17], [0.26, -0.24, 0.08]]) s.add('lamp', ball(q * r, 1).scale(1, 1, 0.4), {matrix: M.clone().multiply(new T.Matrix4().makeTranslation(u * r, v * r, r * 0.55)), a: '#ffffff', b: '#ffffff', c: '#ffffff', k: [1.2, 0, 0, 1]})
}
/** A quill: a long blade with a ridge along both sides, through three points or more. up: which way its broad side looks. */
export function quill(s, material, points, w, thick, look, {matrix, up = [0, 0, 1], n = 8, full = 0.42} = {}) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p))), pos = [], uv = [], ref = V(up)
  const R = Array.from({length: n + 1}, (_, i) => { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), side = d.clone().cross(ref).normalize(), out = side.clone().cross(d), k = t < full ? 0.34 + 0.66 * sin((t / full) * (PI / 2)) : cos(((t - full) / (1 - full)) * (PI / 2)) ** 0.85
    return [side.clone().multiplyScalar(w * k), out.clone().multiplyScalar(thick * max(k, 0.1)), side.multiplyScalar(-w * k), out.multiplyScalar(-thick * max(k, 0.1))].map(q => q.add(p).toArray()) })
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const [a, b, d, e] = [R[i][j], R[i][(j + 1) % 4], R[i + 1][(j + 1) % 4], R[i + 1][j]]; pos.push(...a, ...d, ...b, ...a, ...e, ...d); uv.push(0, i / n, 1, (i + 1) / n, 1, i / n, 0, i / n, 0, (i + 1) / n, 1, (i + 1) / n) }
  s.add(material, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)), {matrix, side: 'both', ...look})
}
/** Cloth that falls in folds: [radius, height] from the hem to the neck. */
export function skirt(profile, folds, deep, n = 64) {
  const P = (i, a) => { const k = i / (profile.length - 1), [r, y] = profile[i], q = r * (1 + deep * (1 - k) ** 1.4 * cos(a * folds)); return [q * sin(a), y + 0.02 * (1 - k) * cos(a * folds + 1), q * cos(a) * 0.86] }, pos = []
  for (let i = 0; i < profile.length - 1; i++) for (let j = 0; j < n; j++) { const [a, b] = [(j / n) * TAU, ((j + 1) / n) * TAU]; pos.push(...P(i, a), ...P(i, b), ...P(i + 1, b), ...P(i, a), ...P(i + 1, b), ...P(i + 1, a)) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A frame for a figure: it stands at x, z, looks where `yaw` says, k its size. Gives add() and places in the world. */
function stand(s, x, z, yaw, k = 1) {
  const M = new T.Matrix4().makeTranslation(x, 0.012, z).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeScale(k, k, k))
  return {M, add: (m, g, o = {}) => s.add(m, g, {matrix: M, smooth: 50, ...o}), eye: (at, r, to) => eye(s, at, r, to, M), quill: (m, p, w, t, l, o = {}) => quill(s, m, p, w, t, l, {matrix: M, ...o})}
}
const LEATHER = {a: '#8c5430', b: '#3c1c10', c: '#c88c58', k: [900]}
const strap = (f, pts, look = LEATHER, w = 0.022) => f.add('cloth', tube(pts, w, {n: 6, steps: 26}).scale(1, 1, 1), {...look})
function satchel(f, at, turn, w = 0.3) {
  const o = p => ({at: [at[0], at[1], at[2]], turn}), add = (m, g, l) => f.add(m, g, {...o(), smooth: 0, ...l}), h = w * 0.72
  add('cloth', block(w, h, w * 0.36, 0.03), LEATHER); add('cloth', slab([[-w * 0.53, h * 0.56], [w * 0.53, h * 0.56], [w * 0.53, -h * 0.05], [w * 0.4, -h * 0.2], [-w * 0.4, -h * 0.2], [-w * 0.53, -h * 0.05]], 0.022, 0.006).translate(0, 0, w * 0.18), {...LEATHER, a: '#a0643a'})
  for (const e of [-1, 1]) { add('cloth', block(0.03, h * 0.62, 0.012, 0.003).translate(e * w * 0.28, -h * 0.05, w * 0.245), {...LEATHER, a: '#6c3c20'}); add('brass', block(0.036, 0.03, 0.014, 0.004).translate(e * w * 0.28, -h * 0.24, w * 0.255), RICH) }
  add('brass', slab([[-0.045, -0.03], [0.045, -0.03], [0.045, 0.03], [-0.045, 0.03]], 0.014, 0.004).translate(0, -h * 0.02, w * 0.25), RICH)
}
const boots = (f, dx, dz, look, k = 1) => { for (const e of [-1, 1]) { f.add('vinyl', warpBall(0.1 * k, [0, 0, 0], [0.9, 0.62, 1.35], 2), {at: [e * dx, 0.062 * k, dz + (e > 0 ? 0.05 : -0.03)], ...look}); f.add('vinyl', turned([[0.08 * k, 0], [0.075 * k, 0.16 * k], [0.09 * k, 0.17 * k]], 12), {at: [e * dx, 0.07 * k, dz - 0.03 + (e > 0 ? 0.05 : -0.03)], ...look}) } }
const PLUMSHOE = {a: '#5c2444', b: '#24101c', c: '#9c5474'}

/** The coral one with a rolled blanket on its back and a floating bowl full of presents. */
function porter(s) {
  const f = stand(s, -3.3, -6.45, 1.15), CORAL = {a: '#f07858', b: '#b03c34', c: '#ffc0a0'}, NAVY = {a: '#34386c', b: '#14142c', c: '#6c74b0'}
  boots(f, 0.13, 0, PLUMSHOE)
  f.add('cloth', skirt([[0.44, 0.17], [0.42, 0.2], [0.36, 0.42], [0.27, 0.68], [0.19, 0.84], [0.12, 0.88]], 9, 0.07), NAVY)
  f.add('cloth', skirt([[0.3, 0.2], [0.28, 0.24], [0.2, 0.4]], 7, 0.05), {...NAVY, a: '#24264c'})
  // a border of gold thread: mountains
  const on = (a, y) => { const r = 0.45 - 0.13 * (y - 0.17) / 0.25; return [r * sin(a), y, r * cos(a) * 0.86] }
  for (const y of [0.2, 0.235]) f.add('brass', tube(Array.from({length: 40}, (_, i) => on((i / 40) * TAU, y)), 0.007, {n: 4, closed: true}), {...RICH, rough: 0.5})
  f.add('brass', tube(Array.from({length: 41}, (_, i) => on((i / 40) * TAU, 0.27 + (i % 2) * (0.05 + 0.07 * some(i, 2)))), 0.006, {n: 4, straight: true}), {...RICH, rough: 0.5})
  f.add('skin', warpBall(0.3, [0, 0, 0], [1.02, 0.94, 1.04], 4), {at: [0, 1.14, 0.02], ...CORAL})
  for (const e of [-1, 1]) f.eye([e * 0.185, 1.17, 0.215], 0.105, [e * 0.75, 0.05, 1])
  f.add('skin', turned([[0.022, 0], [0.012, 0.012], [0, 0.012]], 10).rotateX(PI / 2), {at: [0, 1.03, 0.305], a: '#7c2028', b: '#3c0c14', c: '#c05050'})
  for (const [x, y, z, dx, dy, dz, w] of [[0, 1.4, -0.02, 0, 0.3, -0.2, 0.085], [0.1, 1.38, -0.08, 0.1, 0.2, -0.34, 0.08], [-0.1, 1.38, -0.08, -0.1, 0.2, -0.34, 0.08], [0.14, 1.27, -0.17, 0.14, 0.1, -0.38, 0.08], [-0.14, 1.27, -0.17, -0.14, 0.1, -0.38, 0.08], [0.13, 1.14, -0.22, 0.14, -0.03, -0.34, 0.075], [-0.13, 1.14, -0.22, -0.14, -0.03, -0.34, 0.075]]) f.quill('skin', [[x, y, z], [x + dx * 0.4, y + dy * 0.7 + 0.03, z + dz * 0.5], [x + dx, y + dy, z + dz]], w, 0.035, CORAL, {up: [0.9, 0.2, 0.3]})
  f.add('cloth', turned([[0.13, 0], [0.2, 0.03], [0.22, 0.08], [0.17, 0.12], [0.12, 0.1]], 20), {at: [0, 0.8, 0], a: '#8c7c94', b: '#40344c', c: '#c4b4c8'}); f.quill('cloth', [[0.12, 0.86, 0.16], [0.17, 0.74, 0.24], [0.14, 0.6, 0.27]], 0.06, 0.02, {a: '#8c7c94', b: '#40344c', c: '#c4b4c8'})
  // arms to the handle of the bowl
  for (const e of [-1, 1]) { f.add('cloth', tube([[e * 0.2, 0.74, 0.05], [e * 0.29, 0.66, 0.2], [e * 0.2, 0.68, 0.37]], t => 0.075 - 0.012 * t, {n: 10}), NAVY); f.add('brass', new T.TorusGeometry(0.066, 0.01, 6, 16), {at: [e * 0.205, 0.68, 0.36], turn: [0, -e * 0.5, 0], ...RICH}); f.add('skin', warpBall(0.06, [0, 0, 0], [1, 0.9, 1.2], 2), {at: [e * 0.18, 0.69, 0.43], ...CORAL}) }
  // backpack with pockets, the blanket rolled on top
  f.add('cloth', block(0.36, 0.4, 0.2, 0.06), {at: [0, 0.62, -0.32], turn: [0.12, 0, 0], a: '#9c6c40', b: '#4c2c18', c: '#d0a070', k: [500]}); f.add('cloth', block(0.38, 0.2, 0.23, 0.05), {at: [0, 0.74, -0.33], turn: [0.12, 0, 0], a: '#ac7c4c', b: '#4c2c18', c: '#d0a070', k: [500]}); f.add('cloth', block(0.26, 0.2, 0.12, 0.04), {at: [0, 0.5, -0.46], turn: [0.12, 0, 0], a: '#b08450', b: '#4c2c18', c: '#d0a070', k: [500]})
  const spiral = Array.from({length: 40}, (_, i) => { const a = i * 0.45, r = 0.115 - i * 0.0024; return [r * cos(a), r * sin(a)] }); f.add('cloth', turned([[0.11, -0.27], [0.12, -0.24], [0.12, 0.24], [0.11, 0.27]], 20).rotateZ(PI / 2), {at: [0, 0.96, -0.33], a: '#c89c64', b: '#6c4828', c: '#f0d0a0', k: [180]}); for (const e of [-1, 1]) { f.add('cloth', turned([[0.11, 0], [0, 0.001]], 20).rotateZ(-e * PI / 2), {at: [e * 0.27, 0.96, -0.33], a: '#b08850', b: '#6c4828', c: '#f0d0a0'}); f.add('cloth', tube(spiral.map(([a, b]) => [e * 0.272, 0.96 + a, -0.33 + b]), 0.009, {n: 4, straight: true}), {a: '#8c5c30', b: '#4c2c18', c: '#d0a070'}); f.add('cloth', turned([[0.126, -0.018], [0.13, 0], [0.126, 0.018]], 20).rotateZ(PI / 2), {at: [e * 0.14, 0.96, -0.33], ...LEATHER}) }
  for (const e of [-1, 1]) { strap(f, [[e * 0.13, 0.84, -0.24], [e * 0.2, 0.88, -0.03], [e * 0.19, 0.76, 0.14], [e * 0.26, 0.56, 0.05], [e * 0.2, 0.46, -0.24]]); f.add('brass', block(0.05, 0.04, 0.02, 0.005), {at: [e * 0.08, 0.68, -0.445], ...RICH}) }
  // a compass on a chain
  f.add('brass', turned([[0.062, 0], [0.066, 0.012], [0.052, 0.018], [0, 0.016]], 16).rotateX(PI / 2), {at: [0.26, 0.55, 0.16], turn: [0, 1.0, 0], ...RICH}); f.add('brass', star(0.044, 0.012, 0.008, 8), {at: [0.275, 0.55, 0.172], turn: [0, 1.0, 0], ...OLD_GOLD})
  // the bowl: brass with bulbs, it floats on a cushion of turquoise light
  const c = [0, 0.38, 0.93], at = (x, y, z) => [c[0] + x, c[1] + y, c[2] + z]
  f.add('brass', turned([[0, -0.2], [0.14, -0.18], [0.28, -0.08], [0.36, 0.05], [0.385, 0.08], [0.385, 0.2], [0.35, 0.22], [0.33, 0.18], [0, 0.17]], 28), {at: c, smooth: 34, ...GOLD}); for (const y of [0.075, 0.205]) f.add('brass', new T.TorusGeometry(0.387, 0.016, 6, 32).rotateX(PI / 2), {at: at(0, y, 0), ...RICH})
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; f.add('lamp', ball(0.03, 1), {at: at(0.39 * sin(a), 0.14, 0.39 * cos(a)), ...GLOW}) }
  f.add('lamp', turned([[0.13, 0], [0.2, -0.05], [0.12, -0.09], [0, -0.09]], 20), {at: at(0, -0.17, 0), a: '#30d8d0', b: '#0c6c70', c: '#c8fff8', k: [1.3]})
  f.add('brass', tube([at(0, 0.06, -0.38), at(0, 0.16, -0.52), at(0, 0.32, -0.52), at(0, 0.4, -0.44)], 0.028, {n: 8}), RICH); f.add('wood', tube([at(-0.24, 0.31, -0.5), at(0.24, 0.31, -0.5)], 0.024, {n: 8, straight: true}), {a: '#6c3c24', b: '#2c140c', c: '#a87048'})
  const gift = (w, h, y, col, rib, t) => { const M = {at: at(0, y + h / 2, 0), turn: [0, t, 0]}; f.add('paper', block(w, h, w * 0.9, 0.014), {...M, smooth: 0, a: col, b: '#1c1030', c: '#c8c0d8'}); f.add('paper', block(w * 1.03, h * 0.26, w * 0.93, 0.01).translate(0, h * 0.4, 0), {...M, smooth: 0, a: col, b: '#1c1030', c: '#c8c0d8'}); for (const [a, b] of [[0.07, w * 0.95], [w * 1.05, 0.07]]) f.add('brass', block(a, h * 1.08, b, 0.004), {...M, smooth: 0, ...RICH, rough: 0.45}) }
  const bow = (y, k, t = 0, z = 0) => { for (const e of [-1, 1]) { f.add('brass', new T.TorusGeometry(0.055 * k, 0.02 * k, 5, 14).scale(1.3, 0.85, 1.3), {at: at(e * 0.065 * k, y + 0.045 * k, z), turn: [0.2, t, e * 0.5], ...RICH, rough: 0.4}); f.quill('brass', [at(0, y + 0.02, z), at(e * 0.08 * k, y + 0.01, z + 0.04), at(e * 0.13 * k, y - 0.03, z + 0.06)], 0.022 * k, 0.005, {...RICH, rough: 0.4}) } f.add('brass', ball(0.026 * k, 1), {at: at(0, y + 0.03 * k, z), ...RICH}) }
  gift(0.46, 0.17, 0.2, '#2c5450', 0, 0.1); gift(0.44, 0.17, 0.37, '#1c5c7c', 0, -0.12); gift(0.33, 0.15, 0.54, '#7c2c9c', 0, 0.2); bow(0.7, 1.35, 0.2); bow(0.27, 1, 0, 0.23)
}
/** The green child in a red skirt: it has seen the wheel. */
function child(s) {
  const f = stand(s, 1.72, -4.95, PI + 1.05), GREEN = {a: '#6cc478', b: '#2c7c50', c: '#d8f4b8'}, BLUE = {a: '#1c6c84', b: '#0a2c3c', c: '#5cacc0'}, WINE = {a: '#a81c3c', b: '#480a1c', c: '#e8587c'}
  boots(f, 0.1, 0, PLUMSHOE, 0.95)
  for (const e of [-1, 1]) f.add('skin', turned([[0.05, 0], [0.055, 0.2]], 10), {at: [e * 0.1, 0.15, -0.02], ...GREEN})
  f.add('cloth', skirt([[0.31, 0.22], [0.3, 0.25], [0.24, 0.38], [0.165, 0.5]], 14, 0.09), WINE); f.add('cloth', skirt([[0.318, 0.225], [0.312, 0.245]], 14, 0.09), {a: '#d8a04c', b: '#8c5420', c: '#ffe0a0'})
  f.add('cloth', skirt([[0.2, 0.46], [0.215, 0.5], [0.2, 0.62], [0.13, 0.75], [0.09, 0.78]], 5, 0.03), BLUE)
  f.add('cloth', turned([[0.21, 0], [0.214, 0.02], [0.21, 0.045]], 28).scale(1, 1, 0.88), {at: [0, 0.485, 0], ...LEATHER}); f.add('brass', turned([[0.05, 0], [0.052, 0.012], [0.036, 0.02], [0, 0.016]], 14).rotateX(PI / 2), {at: [0, 0.508, 0.186], ...RICH})
  f.add('cloth', turned([[0.1, 0], [0.16, 0.015], [0.17, 0.06], [0.11, 0.075]], 20), {at: [0, 0.735, 0], a: '#2c8ca0', b: '#0a2c3c', c: '#7cc8d8'})
  f.add('skin', warpBall(0.265, [0, 0, 0], [1.04, 0.94, 1], 4), {at: [0, 1.02, 0], ...GREEN})
  for (const e of [-1, 1]) { f.eye([e * 0.15, 1.05, 0.195], 0.092, [e * 0.62, 0.05, 1]); f.add('skin', tube([[e * 0.09, 1.22, 0], [e * 0.13, 1.34, 0], [e * 0.2, 1.42, 0.01]], t => 0.022 - 0.006 * t, {n: 7}), {...GREEN, a: '#c0cc58'}); f.add('vinyl', ball(0.042, 2), {at: [e * 0.205, 1.44, 0.01], a: '#f0a42c', b: '#a05414', c: '#fff0b0'}) }
  f.add('skin', turned([[0.06, 0], [0.05, 0.012], [0, 0.014]], 16).scale(1.1, 1, 0.72).rotateX(PI / 2), {at: [0, 0.925, 0.236], turn: [0.3, 0, 0], a: '#8c1c2c', b: '#48080f', c: '#e86c74'}); f.add('skin', warpBall(0.03, [0, 0, 0], [1.1, 0.5, 0.4], 1), {at: [0, 0.905, 0.246], a: '#f07c84', b: '#a83c4c', c: '#ffb8bc'})
  // one arm points at the wheel, the other wants a hand
  f.add('cloth', tube([[0.15, 0.68, 0.02], [0.27, 0.76, 0.14], [0.33, 0.9, 0.27]], t => 0.062 - 0.012 * t, {n: 10}), BLUE); f.add('skin', warpBall(0.047, [0, 0, 0], [1, 1, 1.1], 2), {at: [0.345, 0.935, 0.3], ...GREEN}); f.add('skin', tube([[0.345, 0.94, 0.31], [0.37, 1.0, 0.37], [0.385, 1.04, 0.41]], 0.016, {n: 7}), GREEN)
  f.add('cloth', tube([[-0.15, 0.68, 0], [-0.25, 0.56, 0.02], [-0.27, 0.42, 0.08]], t => 0.062 - 0.012 * t, {n: 10}), BLUE); f.add('skin', warpBall(0.048, [0, 0, 0], [0.9, 1.15, 0.9], 2), {at: [-0.275, 0.365, 0.1], ...GREEN})
  strap(f, [[0.13, 0.78, 0.03], [0.1, 0.68, -0.18], [-0.05, 0.56, -0.23], [-0.2, 0.47, -0.14]], LEATHER, 0.014); strap(f, [[0.13, 0.78, 0.03], [0.05, 0.68, 0.17], [-0.12, 0.55, 0.17], [-0.21, 0.47, 0.0]], LEATHER, 0.014); satchel(f, [-0.16, 0.43, -0.2], [0, PI + 0.6, 0], 0.24)
}
/** The tall lilac one: a crest of long quills, a cape of golden ones. */
function parent(s) {
  const f = stand(s, 2.62, -4.75, PI + 1.1), LILAC = {a: '#a86cd4', b: '#5c2c94', c: '#e8c4ff'}, PLUM = {a: '#7c1c4c', b: '#300a20', c: '#c0587c'}, SAND = {a: '#dc9c3c', b: '#8c4c18', c: '#ffdc8c'}, TAN = {a: '#b8844c', b: '#5c3418', c: '#e8c08c', k: [140]}
  boots(f, 0.15, 0, PLUMSHOE, 1.2)
  f.add('cloth', skirt([[0.46, 0.2], [0.44, 0.24], [0.36, 0.52], [0.27, 0.86], [0.2, 1.08], [0.12, 1.16]], 13, 0.085, 78), PLUM); for (const y of [0.205, 0.25]) f.add('cloth', skirt([[0.468 - (y - 0.2) * 0.3, y], [0.462 - (y - 0.2) * 0.3, y + 0.018]], 13, 0.085, 78), {a: '#d8a04c', b: '#8c5420', c: '#ffe0a0'})
  // the coat over it, open in front
  f.add('cloth', sheet((u, v) => { const a = 0.55 + u * (TAU - 1.1), r = 0.2 + 0.24 * v + 0.012 * cos(a * 9) * v; return [r * sin(a), 1.12 - 0.66 * v - 0.06 * sin(u * PI) * v, r * cos(a) * 0.86] }, 40, 8), {side: 'both', ...PLUM, a: '#8c2458'})
  f.add('cloth', turned([[0.12, 0], [0.24, 0.02], [0.27, 0.09], [0.2, 0.16], [0.13, 0.14]], 24), {at: [0, 1.06, 0], ...TAN}); f.add('cloth', turned([[0.13, 0], [0.22, 0.02], [0.24, 0.07], [0.17, 0.11]], 24), {at: [0, 1.15, 0], turn: [0.12, 0, 0.06], ...TAN}); f.quill('cloth', [[0.08, 1.12, 0.22], [0.12, 0.92, 0.3], [0.1, 0.66, 0.36]], 0.09, 0.02, TAN, {full: 0.75})
  f.add('skin', warpBall(0.34, [0, 0, 0], [0.98, 0.96, 1.04], 4), {at: [0, 1.5, 0.03], ...LILAC})
  for (const e of [-1, 1]) f.eye([e * 0.2, 1.54, 0.255], 0.125, [e * 0.72, 0.02, 1])
  f.add('skin', tube(Array.from({length: 7}, (_, i) => { const u = (i / 6 - 0.5) * 0.17; return [u, 1.34 + 1.4 * u * u, 0.345 - 0.8 * u * u] }), 0.009, {n: 5}), {a: '#5c2c7c', b: '#2c1040', c: '#a06cc8'})
  for (let i = 0; i < 13; i++) { const row = i % 3, u = (i - 6) / 6, y = 1.76 - 0.12 * row - 0.1 * abs(u), l = 0.52 + 0.16 * some(i, 1) - 0.1 * abs(u), dx = u * 0.34, up = 0.16 - 0.13 * row; f.quill('skin', [[u * 0.2, y, -0.12 - 0.05 * row], [u * 0.2 + dx * 0.5, y + up + 0.06, -0.12 - l * 0.5], [u * 0.2 + dx, y + up * 1.3 - 0.02, -0.12 - l]], 0.062, 0.02, i % 2 ? LILAC : {...LILAC, a: '#c090e4'}, {up: [0.8, 0.6 * u, 0.3]}) }
  // golden quills from the shoulders to the ground
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, l = 1.02 - 0.28 * abs(u) - 0.08 * (i % 2), x0 = u * 0.21; f.quill('cloth', [[x0, 1.12, -0.13 + 0.05 * abs(u)], [x0 + u * 0.2, 1.12 - l * 0.4, -0.36 + 0.1 * abs(u)], [x0 + u * 0.36, 1.13 - l, -0.72 + 0.3 * abs(u) + 0.14 * (i % 3)]], 0.115, 0.018, {...SAND, k: [300], a: i % 2 ? '#dc9c3c' : '#c8842c'}, {up: [u >= 0 ? 0.75 : -0.75, 0.1, -0.55], n: 10, full: 0.3}) }
  for (const e of [-1, 1]) { f.add('cloth', tube([[e * 0.2, 1.0, 0.04], [e * 0.32, 0.8, 0.1], [e * 0.3, 0.64, 0.2]], t => 0.08 - 0.015 * t, {n: 10}), {...PLUM, a: '#8c2458'}); f.add('skin', warpBall(0.058, [0, 0, 0], [0.9, 1.1, 1], 2), {at: [e * 0.3, 0.6, 0.23], ...LILAC}) }
  f.add('brass', turned([[0.075, 0], [0.08, 0.014], [0.062, 0.024], [0, 0.02]], 18).rotateX(PI / 2), {at: [0.25, 0.98, 0.14], turn: [-0.1, 1.0, 0], ...RICH}); f.add('brass', star(0.05, 0.016, 0.01, 6), {at: [0.27, 0.98, 0.155], turn: [-0.1, 1.0, 0], ...OLD_GOLD})
  strap(f, [[-0.12, 1.16, 0.08], [0.06, 1.0, 0.24], [0.28, 0.74, 0.18], [0.36, 0.6, 0.02]], LEATHER, 0.02); strap(f, [[-0.12, 1.16, 0.0], [0.04, 0.98, -0.2], [0.26, 0.76, -0.2], [0.36, 0.6, -0.02]], LEATHER, 0.02); satchel(f, [0.4, 0.5, 0.02], [0, PI / 2 + 0.1, 0], 0.32)
}
/** A bird from another sky: two curled plumes, a ring around its eye. */
function bird(s, x, k, yaw, body, belly, head) {
  const f = {M: new T.Matrix4().makeTranslation(x, railY(x) - 0.2, BEAM + 0.42).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeScale(k, k, k))}, add = (m, g, o) => s.add(m, g, {matrix: f.M, smooth: 60, ...o}), hue = c => ({a: c, b: '#403048', c: '#fff0dc'})
  add('skin', warpBall(0.24, [0, 0, 0], [0.85, 0.9, 1.25], 3), {at: [0, 0.36, 0], turn: [-0.45, 0, 0], ...hue(belly)}); add('skin', ball(0.17, 3), {at: [0, 0.68, 0.17], ...hue(head)})
  for (const e of [-1, 1]) { eye(s, [e * 0.1, 0.71, 0.29], 0.068, [e * 0.8, 0, 1], f.M); s.add('brass', new T.TorusGeometry(0.085, 0.016, 6, 16), {matrix: f.M, at: [e * 0.098, 0.71, 0.285], turn: [0, e * 0.67, 0], smooth: 50, ...RICH})
    s.add('brass', tube([[e * 0.05, 0.82, 0.14], [e * 0.12, 1.02, 0.08], [e * 0.26, 1.12, 0.04], [e * 0.36, 1.05, 0.05], [e * 0.31, 0.97, 0.07], [e * 0.26, 1.02, 0.07]], t => 0.03 - 0.012 * t, {n: 7}), {matrix: f.M, smooth: 50, ...RICH})
    for (let i = 0; i < 4; i++) quill(s, 'skin', [[e * 0.18, 0.46 - 0.05 * i, 0.1], [e * 0.25, 0.36 - 0.05 * i, -0.14], [e * 0.14, 0.27 - 0.045 * i, -0.42 + 0.05 * i]], 0.075, 0.018, hue(i % 2 ? body : '#7c9cb8'), {matrix: f.M, up: [e, 0.3, 0]})
    s.add('brass', tube([[e * 0.08, 0.2, 0.03], [e * 0.08, 0.02, 0.05]], 0.016, {n: 5, straight: true}), {matrix: f.M, ...OLD_GOLD}); for (const q of [-0.4, 0, 0.4]) s.add('brass', tube([[e * 0.08, 0.02, 0.05], [e * 0.08 + 0.07 * sin(q), 0.0, 0.05 + 0.08 * cos(q)]], 0.012, {n: 4, straight: true}), {matrix: f.M, ...OLD_GOLD}) }
  s.add('brass', new T.ConeGeometry(0.045, 0.12, 6).rotateX(PI / 2), {matrix: f.M, at: [0, 0.65, 0.37], turn: [0.25, 0, 0], ...RICH})
  for (const q of [-1, 0, 1]) quill(s, 'skin', [[q * 0.05, 0.3, -0.24], [q * 0.08, 0.2, -0.42], [q * 0.12, 0.1, -0.6]], 0.05, 0.014, hue(body), {matrix: f.M, up: [0, 1, 0]})
}
export function build() {
  const s = new Set3('figures')
  porter(s); child(s); parent(s)
  bird(s, -11.3, 1.15, 0.9, '#5c7c9c', '#d8a064', '#7cb8c0'); bird(s, -10.0, 0.72, 0.9, '#8c4cb0', '#c87cd8', '#b464d0'); bird(s, 4.3, 0.9, -1.0, '#6c94b8', '#e0a878', '#e8b48c')
  return {group: s.finish()}
}
