// Two market stalls: striped awnings that sag between their posts, shelves of toys, and the great toys that sell them.
import {Set3} from '../../style/pbr/kit.mjs'
import {T, V, some, block, slab, tube, turned, ball, warpBall, star, sheet, lantern, tuft, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, DARK_OAK, RED_CLOTH, CREAM_CLOTH, GLOW, TEAL_GEM} from './looks.mjs'
import {eye, quill} from './figures.mjs'
export const ready = true
const {sin, cos, abs} = Math, W = 5.4, BACK = -19.1, FRONT = -17.0
const TOY = ['#d8503c', '#2c98a4', '#e8b03c', '#a848b8', '#5c8cd0', '#70b450', '#e87ca4']

function stall(s, cx, e, seed) {
  const at = (x, y, z) => [cx + x, y, z], wood = (g, p, l = OAK, o = {}) => s.add('wood', g, {at: at(...p), ...l, ...o}), mid = (BACK + FRONT) / 2
  // floor, back wall of boards, posts, counter
  wood(block(W, 0.12, 2.3, 0.03), [0, 0.06, mid], DARK_OAK)
  for (let i = 0; i < 18; i++) wood(block(W / 18 - 0.012, 2.75, 0.06, 0.012), [-W / 2 + (i + 0.5) * (W / 18), 1.4, BACK], DARK_OAK, {along: 'y', a: ['#5c3a2a', '#684432', '#523226'][i % 3]})
  for (const x of [-W / 2, W / 2]) for (const z of [BACK, FRONT]) { wood(block(0.22, 2.95, 0.22, 0.03), [x, 1.48, z], OAK, {along: 'y'}); s.add('brass', block(0.27, 0.16, 0.27, 0.03), {at: at(x, 0.14, z), ...OLD_GOLD}) }
  for (const x of [-W / 2, W / 2]) for (let i = 0; i < 6; i++) wood(block(0.05, 1.0, 0.32, 0.01), [x, 0.6, BACK + 0.25 + i * 0.33], DARK_OAK, {along: 'y'})
  for (let i = 0; i < 16; i++) wood(block(W / 16 - 0.014, 0.86, 0.07, 0.015), [-W / 2 + (i + 0.5) * (W / 16), 0.5, FRONT + 0.06], OAK, {along: 'y', a: ['#74462c', '#805036', '#6a3e28'][i % 3]})
  wood(block(W + 0.24, 0.1, 0.62, 0.025), [0, 0.98, FRONT + 0.02], OAK, {a: '#94623c'}); wood(block(W, 0.1, 0.12, 0.02), [0, 0.12, FRONT + 0.11], DARK_OAK); for (const y of [2.72]) wood(block(W + 0.1, 0.16, 0.16, 0.02), [0, y, FRONT], DARK_OAK)
  // the awning: a hipped roof of cloth in stripes, sagging, with scallops and gold piping
  const n = 11, X = W / 2 + 0.36, Y0 = 2.78, Y1 = 3.72, F = FRONT + 0.62, B = BACK - 0.2
  const P = (u, v) => { const x = -X + 2 * X * u, top = X * 0.42, xt = Math.max(-top, Math.min(top, x)), q = v; return [x + (xt - x) * q, Y0 + (Y1 - Y0) * q - 0.13 * sin(PI * q) - 0.05 * abs(sin(u * n * PI)) * sin(PI * Math.min(1, q + 0.25)) * 0.6, F + (mid - F) * q] }
  for (let i = 0; i < n; i++) {
    const look = i % 2 ? CREAM_CLOTH : RED_CLOTH, [a, b] = [i / n, (i + 1) / n]
    s.add('cloth', sheet((u, v) => P(a + (b - a) * u, 1 - v), 5, 8), {at: at(0, 0, 0), side: 'both', smooth: 50, ...look})
    s.add('cloth', sheet((u, v) => { const p = P(a + (b - a) * u, 1 - v); return [p[0], p[1] - 0.02, 2 * mid - p[2]] }, 4, 4), {at: at(0, 0, 0), side: 'both', smooth: 50, ...look})
    const scal = (u, v) => { const p = P(a + (b - a) * u, 0); return [p[0], p[1] - v * (0.2 + 0.15 * sin(PI * u)), p[2] + 0.03 * v + 0.012 * sin(u * 7 + i)] }
    s.add('cloth', sheet(scal, 7, 3), {at: at(0, 0, 0), side: 'both', smooth: 50, ...look}); s.add('brass', tube(Array.from({length: 8}, (_, k) => scal(k / 7, 1)), 0.016, {n: 4}), {at: at(0, 0, 0), smooth: 50, ...RICH})
    s.add('lamp', ball(0.035, 1), {at: at(...[0, 1, 2].map(k => scal(0, 1)[k] - (k === 1 ? 0.09 : 0) + (k === 0 ? 0.0 : 0))), ...GLOW})
  }
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) { const z = i / 4, z2 = (i + 1) / 4, zz = t => F + (B - F) * t, tipx = q * X * 0.42; s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([q * X, Y0, zz(z), q * X, Y0, zz(z2), tipx, Y1 - 0.02, mid], 3)), {at: at(0, 0, 0), side: 'both', ...(i % 2 ? CREAM_CLOTH : RED_CLOTH)}); s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([q * X, Y0, zz(z), q * X, Y0 - 0.3, zz((z + z2) / 2), q * X, Y0, zz(z2)], 3)), {at: at(0, 0, 0), side: 'both', ...(i % 2 ? CREAM_CLOTH : RED_CLOTH)}) }
  s.add('brass', tube([[-X * 0.42, Y1, mid], [X * 0.42, Y1, mid]], 0.05, {n: 6, straight: true}), {at: at(0, 0, 0), smooth: 40, ...GOLD}); for (const q of [-1, 1]) s.add('brass', ball(0.1, 1), {at: at(q * X * 0.42, Y1 + 0.03, mid), smooth: 40, ...RICH})
  // light inside, lanterns on the front posts
  for (const x of [-1.2, 0.5, 1.6]) lantern(s, at(x, 2.6, mid + 0.3), 0.32); for (const q of [-1, 1]) { s.add('brass', tube([[q * (W / 2), 2.45, FRONT + 0.1], [q * (W / 2), 2.55, FRONT + 0.36], [q * (W / 2), 2.42, FRONT + 0.4]], 0.02, {n: 5}), {at: at(0, 0, 0), ...OLD_GOLD}); lantern(s, at(q * (W / 2), 2.38, FRONT + 0.4), 0.5) }
  // shelves with toys behind the seller, on the side of the walk
  const side = -e
  for (const y of [1.15, 1.68, 2.2]) { wood(block(2.2, 0.06, 0.42, 0.012), [side * 1.4, y, BACK + 0.28], OAK)
    for (let i = 0; i < 6; i++) toy(s, at(side * 1.4 - 0.9 + i * 0.36, y + 0.03, BACK + 0.3), 0.3 + 0.08 * some(i, y + seed), Math.floor(some(i * 3, y * 7 + seed) * 5), TOY[Math.floor(some(i, y * 3 + seed) * 7)], TOY[Math.floor(some(i + 4, y * 5 + seed) * 7)]) }
  for (const x of [side * 0.28, side * 2.5]) wood(block(0.07, 1.7, 0.42, 0.012), [x, 1.68, BACK + 0.28], OAK, {along: 'y'})
  for (let i = 0; i < 4; i++) toy(s, at(side * (0.55 + i * 0.52), 1.03, FRONT - 0.02), 0.34 + 0.1 * some(i, seed), (i + seed) % 5, TOY[(i * 2 + seed) % 7], TOY[(i * 3 + 1) % 7])
  // toys that hang from the beam, price cards with little pictures
  for (let i = 0; i < 5; i++) { const x = -2.1 + i * 1.02, l = 0.16 + 0.2 * some(i, seed + 7); s.add('rope', tube([[x, 2.64, FRONT + 0.05], [x, 2.64 - l, FRONT + 0.05]], 0.006, {n: 4, straight: true}), {at: at(0, 0, 0)}); toy(s, at(x, 2.64 - l - 0.2, FRONT + 0.05), 0.2, [1, 3, 4, 1, 3][i], TOY[(i + seed) % 7], TOY[(i + 3) % 7]) }
  for (let i = 0; i < 3; i++) { const x = side * (0.8 + i * 0.7); s.add('paper', block(0.2, 0.15, 0.012, 0.003), {at: at(x, 0.7, FRONT + 0.115), turn: [0, 0, 0.1 * (some(i, seed) - 0.5)], a: '#f0dcb0', b: '#a88850', c: '#fff4d8'}); s.add('enamel', i % 2 ? turned([[0.04, 0], [0, 0.006]], 12).rotateX(PI / 2) : star(0.05, 0.022, 0.006, 5), {at: at(x, 0.7, FRONT + 0.124), a: TOY[i + 1], b: '#301820', c: TOY[i]}) }
}
/** One small toy: 0 a tower of rings, 1 a rocket, 2 a box with a bow, 3 a round somebody, 4 a ringed ball. */
function toy(s, at, h, kind, c, d) {
  const paint = (g, col, p = [0, 0, 0], o = {}) => s.add('vinyl', g, {at: [at[0] + p[0], at[1] + p[1], at[2] + p[2]], smooth: 40, tint: col, a: '#ffffff', b: '#a08890', c: '#ffffff', ...o})
  if (kind === 0) for (let i = 0; i < 4; i++) paint(turned([[0, 0], [h * (0.36 - i * 0.07), 0], [h * (0.4 - i * 0.07), h * 0.11], [h * (0.36 - i * 0.07), h * 0.22], [0, h * 0.22]], 12), i % 2 ? c : d, [0, i * h * 0.23, 0])
  else if (kind === 1) { paint(turned([[0, 0.12 * h], [0.2 * h, 0.14 * h], [0.26 * h, 0.45 * h], [0.16 * h, 0.8 * h], [0, h]], 10), c); for (let i = 0; i < 3; i++) paint(slab([[0, 0], [0.24 * h, -0.02 * h], [0.2 * h, 0.2 * h], [0, 0.42 * h]], 0.04 * h, 0.005).translate(0.18 * h, 0, 0), d, [0, 0, 0], {turn: [0, (i / 3) * TAU + 0.5, 0]}); s.add('brass', turned([[0.09 * h, 0], [0, 0.03 * h]], 10).rotateX(PI / 2), {at: [at[0], at[1] + 0.55 * h, at[2] + 0.22 * h], ...RICH}) }
  else if (kind === 2) { paint(block(h * 0.9, h * 0.66, h * 0.6, 0.015), c, [0, h * 0.33, 0], {smooth: 0}); s.add('cloth', block(h * 0.16, h * 0.68, h * 0.62, 0.004), {at: [at[0], at[1] + h * 0.33, at[2]], tint: d, a: '#ffffff', b: '#a09098', c: '#fff'}); for (const e of [-1, 1]) s.add('cloth', warpBall(h * 0.14, [e * h * 0.13, h * 0.74, 0], [1.3, 0.8, 0.5], 1), {at, tint: d, smooth: 50, a: '#ffffff', b: '#a09098', c: '#fff'}) }
  else if (kind === 3) { paint(warpBall(h * 0.36, [0, h * 0.36, 0], [1.1, 1, 0.95], 2), c); for (const e of [-1, 1]) { eye(s, [at[0] + e * h * 0.14, at[1] + h * 0.46, at[2] + h * 0.3], h * 0.1, [e * 0.3, 0, 1]); paint(tube([[e * h * 0.14, h * 0.66, 0], [e * h * 0.2, h * 0.85, 0.02], [e * h * 0.3, h * 0.9, 0.03]], h * 0.035, {n: 5}), d) } }
  else { paint(ball(h * 0.3, 2), c, [0, h * 0.42, 0]); s.add('brass', new T.TorusGeometry(h * 0.44, h * 0.045, 6, 20), {at: [at[0], at[1] + h * 0.42, at[2]], turn: [1.25, 0, 0.35], smooth: 50, ...RICH}); paint(turned([[h * 0.2, 0], [h * 0.12, h * 0.1], [0, h * 0.12]], 10), d) }
}
/** The great toy: a round head, two or three eyes, a patched body of cloth and four stubby arms on the counter. */
function seller(s, cx, side, {skin, dark, patches, eyes, feelers}) {
  const c = [cx, 1.02, FRONT - 0.62], p = (x, y, z) => [c[0] + x, c[1] + y, c[2] + z], hide = {smooth: 60, a: skin, b: dark, c: '#e8f0d8'}
  s.add('vinyl', warpBall(0.62, [0, 0, 0], [1.16, 0.82, 0.95], 3), {at: p(0, 0.98, 0), ...hide})
  s.add('cloth', warpBall(0.6, [0, 0, 0], [1.05, 0.72, 0.85], 3), {at: p(0, 0.28, 0), smooth: 60, a: patches[0], b: '#5c3420', c: '#fff0c8'})
  for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325, y = 0.12 + 0.34 * some(i, 3); s.add('cloth', block(0.2, 0.19, 0.03, 0.008), {at: p(0.62 * sin(a), y, 0.5 * cos(a) + 0.02), turn: [-0.2 + 0.3 * (0.28 - y), a, 0.3 * (some(i, 5) - 0.5), 'YXZ'], a: patches[1 + (i % 3)], b: '#40203c', c: '#fff0d0'}) }
  for (let i = 0; i < eyes; i++) { const u = (i - (eyes - 1) / 2) * (eyes > 2 ? 0.36 : 0.44), r = eyes > 2 ? 0.145 : 0.165; eye(s, p(u, 1.02, 0.565 - 0.16 * u * u), r, [u * 0.6, 0, 1]) }
  s.add('vinyl', tube(Array.from({length: 7}, (_, i) => { const u = (i / 6 - 0.5) * 0.5; return p(u, 0.79 + 0.55 * u * u, 0.555 - 0.2 * u * u) }), 0.022, {n: 6}), {smooth: 50, a: '#3c1420', b: '#1c0810', c: '#7c3840'})
  for (const e of [-1, 1]) { feelers(s, p, e); s.add('cloth', tube([p(e * 0.5, 0.4, 0.16), p(e * 0.72, 0.22, 0.34), p(e * 0.6, 0.08, 0.6)], t => 0.12 - 0.02 * t, {n: 8}), {smooth: 50, a: patches[e > 0 ? 1 : 2], b: '#40203c', c: '#fff0d0'}); s.add('vinyl', warpBall(0.13, [0, 0, 0], [1, 0.8, 1.1], 2), {at: p(e * 0.58, 0.08, 0.68), ...hide}) }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.add('cloth', warpBall(0.13, [0, 0, 0], [1, 0.5, 1], 1), {at: p(0.5 * sin(a), 0.58, 0.42 * cos(a)), smooth: 50, a: patches[3], b: '#5c3420', c: '#fff4dc'}) }
}
export function build() {
  const s = new Set3('stalls')
  stall(s, -10.55, -1, 1); stall(s, 6.55, 1, 4)
  seller(s, -11.5, 1, {skin: '#38a888', dark: '#145c54', eyes: 3, patches: ['#d8a03c', '#e8b84c', '#38907c', '#f0d088'], feelers: (s, p, e) => { s.add('brass', tube([p(e * 0.2, 1.44, 0), p(e * 0.24, 1.62, 0.02), p(e * 0.36, 1.68, 0.06)], 0.028, {n: 6}), {smooth: 50, ...RICH}); s.add('brass', ball(0.055, 1), {at: p(e * 0.38, 1.68, 0.06), smooth: 50, ...RICH}) }})
  seller(s, 7.0, -1, {skin: '#c43450', dark: '#6c1430', eyes: 2, patches: ['#3c7c9c', '#e8984c', '#2c98a4', '#d8b45c'], feelers: (s, p, e) => quill(s, 'vinyl', [p(e * 0.14, 1.4, 0), p(e * 0.22, 1.72, -0.02), p(e * 0.42, 1.86, 0.02)], 0.1, 0.03, {a: '#e8b43c', b: '#a04c24', c: '#fff0b0'})})
  // the winding key of the green one, a small violet helper
  s.add('brass', new T.TorusGeometry(0.16, 0.05, 6, 16), {at: [-12.42, 1.75, FRONT - 0.7], smooth: 50, ...GOLD}); s.add('brass', new T.TorusGeometry(0.16, 0.05, 6, 16), {at: [-12.72, 1.75, FRONT - 0.7], smooth: 50, ...GOLD}); s.add('brass', tube([[-12.3, 1.75, FRONT - 0.7], [-12.0, 1.7, FRONT - 0.7]], 0.045, {n: 6, straight: true}), {smooth: 40, ...GOLD})
  toy(s, [-9.95, 1.03, FRONT - 0.02], 0.62, 3, '#a03cb8', '#e07cd8')
  return {group: s.finish()}
}
