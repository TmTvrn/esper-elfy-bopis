// Plants that grow nowhere on Earth: sprays of violet stars, crystal buds in the front corner, planters, luggage and a dropped map.
import {Set3} from '../../style/pbr/kit.mjs'
import {quill} from './figures.mjs'
import {hull} from '../../style/pbr/kit.mjs'
import {T, V, some, slab, rivet, lantern, bulb, ball, turned, tube, block, leaf, warpBall, tuft, trail, sheet, star, PI, TAU} from './places.mjs'
import {LEAF, DEEP_LEAF, GOLD, RICH, OLD_GOLD, PALE, MOSS, ROSE_GEM, VIOLET_GEM, ROCK, OAK, DARK_OAK, IRON, PAVE, GLOW} from './looks.mjs'
export const ready = true
const {sin, cos} = Math
const BLOOM = [{a: '#d860d0', b: '#7c2488', c: '#ffc0f0'}, {a: '#a864e8', b: '#4c2090', c: '#e4c8ff'}, {a: '#f084b8', b: '#98306c', c: '#ffe0ec'}]
/** A blossom with six pointed petals and a glowing heart, front +y. */
export function blossom(s, o, r, look = BLOOM[0], heart = true) {
  for (let i = 0; i < 6; i++) s.add('leaf', leaf(r, r * 0.55, 0.5, 2).rotateX(PI / 2 - 0.55).rotateY((i / 6) * TAU), {...o, side: 'both', ...look})
  if (heart) s.add('brass', ball(r * 0.2, 1), {...o, smooth: 50, ...RICH})
}
/** A round bush of leaves with a cloud of blossoms: hangs or stands at `at`. */
export function spray(s, at, r = 0.6, seed = 0, n = 26) {
  for (let i = 0; i < n * 1.6; i++) { const a = i * 2.4 + seed, y = 1 - (2 * (i + 0.5)) / (n * 1.6), q = Math.sqrt(Math.max(0, 1 - y * y)) * r; s.add('leaf', leaf(r * 0.42, r * 0.2, 0.5, 2), {at: [at[0] + 0.75 * q * sin(a), at[1] + y * r * 0.7, at[2] + 0.45 * q * cos(a)], turn: [0.9 - y, a, 0, 'YXZ'], side: 'both', ...(i % 3 ? DEEP_LEAF : LEAF)}) }
  for (let i = 0; i < n; i++) { const a = i * 2.4 + seed + 1, y = 0.95 - 1.3 * ((i + 0.5) / n) * some(i, seed + 1), q = Math.sqrt(Math.max(0, 1 - y * y)) * r; blossom(s, {at: [at[0] + 0.85 * q * sin(a), at[1] + y * r * 0.85, at[2] + 0.2 * r + 0.5 * q * cos(a)], turn: [1.1 - y * 0.8, a * 0.3, 0.5 * sin(a), 'YXZ']}, r * (0.16 + 0.07 * some(i, seed)), BLOOM[i % 3 === 2 ? 1 : 0], i % 2 === 0) }
}
/** A long broad leaf that bends over; `long` and `lean` say how far, `a` where to. */
function blade(s, at, a, long, w, lean, look = DEEP_LEAF) {
  const p = (r, y) => [at[0] + r * sin(a), at[1] + y, at[2] + r * cos(a)]
  quill(s, 'leaf', [p(0.02, 0), p(long * 0.3 * lean, long * 0.42), p(long * 0.75 * lean, long * (0.62 - 0.2 * lean)), p(long * lean, long * (0.5 - 0.5 * lean))], w, w * 0.16, look, {up: [sin(a), 0.6, cos(a)], n: 10, full: 0.5})
}
/** A crystal bud on a stem: a six sided point held by small leaves. */
function bud(s, foot, at, r, h, look, seed = 0) {
  s.add('leaf', tube([foot, [(foot[0] + at[0]) / 2 + 0.04, (foot[1] + at[1]) / 2, (foot[2] + at[2]) / 2], at], t => 0.03 - 0.01 * t, {n: 7}), {smooth: 50, ...DEEP_LEAF, a: '#6c7c3c'})
  s.add('crystal', turned([[0, 0], [r * 0.7, h * 0.12], [r, h * 0.42], [r * 0.8, h * 0.66], [0, h]], 6), {at, turn: [0.06 * sin(seed), seed, 0.08 * cos(seed * 2)], ...look})
  for (let i = 0; i < 4; i++) quill(s, 'leaf', [[at[0], at[1] - 0.02, at[2]], [at[0] + r * 1.1 * sin(i * 1.57 + seed), at[1] + 0.05, at[2] + r * 1.1 * cos(i * 1.57 + seed)], [at[0] + r * 1.35 * sin(i * 1.57 + seed), at[1] + h * 0.42, at[2] + r * 1.35 * cos(i * 1.57 + seed)]], r * 0.36, 0.012, LEAF, {up: [sin(i * 1.57 + seed), 0.1, cos(i * 1.57 + seed)], n: 6})
}
function boulder(s, at, size, seed) {
  const pts = Array.from({length: 34}, (_, i) => { const a = i * 2.4 + seed, y = 1 - (i + 0.5) / 34, q = Math.sqrt(1 - y * y), k = 0.86 + 0.22 * some(i, seed); return [size[0] * q * k * sin(a), Math.max(0, size[1] * y * k), size[2] * q * k * cos(a)] })
  s.add('stone', hull([...pts, ...pts.slice(17).map(p => [p[0], -0.05, p[2]])]), {at, a: '#8c7c88', b: '#443848', c: '#c8b4a4', k: [0.5, 0.35]})
  for (let i = 0; i < 7; i++) { const p = pts[4 + i * 3]; s.add('moss', warpBall(0.075 * size[0] + 0.02, [0, 0, 0], [1.6, 0.28, 1.2], 1), {at: [at[0] + p[0] * 0.98, at[1] + p[1] * 0.98, at[2] + p[2] * 0.98], turn: [p[2] / size[2], 0, -p[0] / size[0]], smooth: 60, ...(i % 3 === 1 ? {a: '#d07c2c', b: '#7c3c18', c: '#f0b060'} : MOSS)}) }
  for (let i = 0; i < 22; i++) { const a = i * 2.4 + seed, q = 0.95 - 0.5 * some(i, seed); tuft(s, [at[0] + size[0] * q * sin(a), at[1] + 0.02 + size[1] * 0.75 * Math.max(0, 1 - q) * some(i, 4), at[2] + size[2] * q * cos(a)], 0.09, i, 5) }
}
/** A traveling case of leather with brass corners, straps, a handle and a star. */
function trunk(s, x, y, z, w, h, d, color, turn = 0, crest = true) {
  const o = {at: [x, y, z], turn: [0, turn, 0]}, put = (m, g, p, look) => s.add(m, g.translate(...p), {...o, ...look}), STRAP = {a: '#6c3a22', b: '#24100a', c: '#a86c40', k: [900]}
  put('cloth', block(w, h, d, 0.04), [0, h / 2, 0], {a: color, b: '#1c1418', c: '#a8a498', k: [1100]}); put('brass', block(w + 0.012, 0.024, d + 0.012, 0.004), [0, h * 0.68, 0], OLD_GOLD)
  for (const e of [-0.3, 0.3]) { put('cloth', block(w * 0.075, h + 0.02, d + 0.03, 0.01), [e * w, h / 2, 0], STRAP); put('brass', block(w * 0.1, 0.07, 0.03, 0.008), [e * w, h * 0.66, d / 2 + 0.02], RICH) }
  for (const a of [-1, 1]) for (const b of [0, 1]) for (const c of [-1, 1]) put('brass', block(0.13, 0.13, 0.13, 0.025), [a * (w / 2 - 0.05), b ? h - 0.05 : 0.05, c * (d / 2 - 0.05)], OLD_GOLD)
  s.add('cloth', tube([[-0.16, h - 0.01, 0], [-0.15, h + 0.09, 0], [0.15, h + 0.09, 0], [0.16, h - 0.01, 0]], 0.025, {n: 7}), {...o, smooth: 50, ...STRAP}); for (const e of [-1, 1]) put('brass', block(0.05, 0.05, 0.07, 0.01), [e * 0.16, h, 0], RICH)
  if (crest) { put('enamel', star(h * 0.24, h * 0.13, 0.014, 6), [0, h * 0.36, d / 2 + 0.006], {a: '#e8c884', b: '#8c5c2c', c: '#fff0c8'}); put('enamel', star(h * 0.15, h * 0.05, 0.02, 6), [0, h * 0.36, d / 2 + 0.01], {a: '#d8582c', b: '#6c1c14', c: '#ffb070'}) }
}
export function build() {
  const s = new Set3('garden')
  // the ground beside the square: slabs of the same stone, level with the grass around them
  for (const [x0, x1, z0, z1, seed] of [[-16.2, -9.72, -15.6, 1.5, 1], [5.72, 14.2, -15.6, 1.5, 9]]) for (let i = 0, z = z0; z < z1; z += 1.35, i++) for (let x = x0, j = 0; x < x1 - 0.05; j++) { let w = Math.min((j || i % 2 ? 1.1 : 0.6) + 0.5 * some(i, j + seed), x1 - x); if (x1 - x - w < 0.3) w = x1 - x; s.add('stone', block(w - 0.03, 0.12, 1.32, 0.03), {at: [x + w / 2, 0.0 + 0.012 * some(j, i + seed), z + 0.67], ...PALE, a: PAVE[(i * 3 + j) % 6], b: '#38263a', c: '#c49c80', rough: -0.1}); x += w }
  // the corner in front: great leaves, crystal buds, a mossy boulder
  const c = [-2.72, 0, -3.65]
  for (let i = 0; i < 13; i++) blade(s, [c[0] + 0.1 * sin(i), 0, c[2] + 0.1 * cos(i * 2)], i * 2.4 + 0.4, 0.75 + 0.35 * some(i, 1), 0.15 + 0.05 * some(i, 2), 0.72 + 0.3 * some(i, 3), i % 3 ? DEEP_LEAF : LEAF)
  s.add('crystal', turned([[0, 0], [0.09, 0.05], [0.15, 0.42], [0.13, 0.72], [0, 1.0]], 7), {at: [-2.66, 0.35, -3.6], turn: [0, 0.4, -0.05], ...VIOLET_GEM}); s.add('crystal', turned([[0, 0], [0.06, 0.03], [0.09, 0.3], [0, 0.55]], 6), {at: [-2.5, 0.35, -3.55], turn: [0, 0, -0.35], ...VIOLET_GEM})
  bud(s, c, [-3.05, 1.12, -3.62], 0.115, 0.52, ROSE_GEM, 1); bud(s, c, [-3.14, 0.82, -3.45], 0.085, 0.3, {...ROSE_GEM, a: '#ff8ca0'}, 2); bud(s, c, [-2.36, 0.85, -3.62], 0.085, 0.32, ROSE_GEM, 3); bud(s, c, [-2.54, 1.16, -3.78], 0.07, 0.28, {a: '#58d868', b: '#1c6c34', c: '#d8ffc0', k: [0.7, 1, 1]}, 4); bud(s, c, [-2.86, 0.98, -3.9], 0.07, 0.26, {...ROSE_GEM, a: '#ff7cc0'}, 5)
  boulder(s, [-1.68, 0, -2.72], [0.62, 0.52, 0.42], 3); boulder(s, [-2.55, 0, -2.7], [0.42, 0.24, 0.32], 7); boulder(s, [1.95, 0, -2.35], [0.5, 0.3, 0.3], 11)
  for (let i = 0; i < 16; i++) { const p = [-2.6 + 1.9 * some(i, 5) , 0.12 + 0.1 * some(i, 6), -3.0 - 0.9 * some(i, 7)]; tuft(s, [p[0], 0, p[2]], 0.17, i, 6); blossom(s, {at: p, turn: [0.6, i, 0, 'YXZ']}, 0.055, BLOOM[i % 2]) }
  for (let i = 0; i < 6; i++) blade(s, [2.35, 0, -2.6], i * 1.05, 0.55, 0.12, 0.9, i % 2 ? LEAF : DEEP_LEAF)
  // the dropped map, folded in four, with its streets and a star
  { const at = (u, v) => [-0.05 + 0.92 * u + 0.16 * v, 0.03 + 0.05 * Math.abs(sin(u * PI * 2)) + 0.02 * v, -3.95 + 0.62 * v - 0.12 * u], P = (f, n, k, look, r = 0.004) => s.add('paper', tube(Array.from({length: n}, (_, i) => { const p = at(...f(i / (n - 1))); return [p[0], p[1] + 0.006, p[2]] }), r, {n: 4}), look), INK = {a: '#7c5434', b: '#3c2414', c: '#a87c50'}
    s.add('paper', sheet((u, v) => at(u, v), 12, 4), {side: 'both', a: '#e8cfa0', b: '#a8804c', c: '#fff0d0'}); for (const [a, b, r] of [[0.28, 0.5, 0.17], [0.7, 0.42, 0.13], [0.52, 0.72, 0.1]]) P(t => [a + r * 0.7 * cos(t * TAU), b + r * sin(t * TAU)], 20, 1, INK); P(t => [0.05 + 0.9 * t, 0.2 + 0.1 * sin(t * 9)], 20, 1, {a: '#2c98a4', b: '#14545c', c: '#7cd8e0'}, 0.007); P(t => [0.06 + 0.9 * t, 0.86 - 0.08 * sin(t * 7)], 20, 1, INK); for (const [u, v] of [[0.28, 0.5], [0.7, 0.42]]) { const p = at(u, v); s.add('enamel', star(0.05, 0.02, 0.006, 6).rotateX(-PI / 2), {at: [p[0], p[1] + 0.01, p[2]], a: '#d8582c', b: '#6c1c14', c: '#ffb070'}) } }
  // luggage at the edge of the square
  trunk(s, 6.75, 0.07, -8.3, 1.25, 0.82, 0.55, '#3c5c68', -0.35); trunk(s, 6.62, 0.91, -8.35, 0.86, 0.6, 0.42, '#6c3c24', -0.22, false); trunk(s, 7.45, 0.07, -7.45, 0.8, 0.5, 0.45, '#7c1c34', -0.5, false); trunk(s, 7.75, 0.07, -8.7, 0.7, 1.05, 0.45, '#8c6038', -0.1)
  // a long stone planter behind it, one on the left beneath the tree
  const planter = (x, z, w, d, h, seed) => { const n = Math.max(1, Math.round(w / 0.9)); for (let i = 0; i < n; i++) for (const e of [-1, 1]) s.add('stone', block(w / n - 0.02, h, 0.2, 0.04), {at: [x - w / 2 + (i + 0.5) * (w / n), h / 2, z + e * (d / 2 - 0.1)], ...PALE, a: i % 2 ? '#9c8494' : '#8c7488'}); for (const e of [-1, 1]) s.add('stone', block(0.2, h, d, 0.04), {at: [x + e * (w / 2 - 0.1), h / 2, z], ...PALE, a: '#94788c'}); for (const e of [-1, 1]) { s.add('stone', block(w + 0.14, 0.12, 0.3, 0.04), {at: [x, h, z + e * (d / 2 - 0.1)], ...PALE}); s.add('stone', block(0.3, 0.12, d + 0.1, 0.04), {at: [x + e * (w / 2 - 0.1), h, z], ...PALE}) } s.add('moss', block(w - 0.3, 0.1, d - 0.3, 0.03), {at: [x, h - 0.05, z], ...MOSS, a: '#4c4028'})
    for (let i = 0; i < w * 2.2; i++) spray(s, [x + (some(i, seed) - 0.5) * (w - 0.6), h + 0.28 + 0.2 * some(i, seed + 1), z + (some(i, seed + 2) - 0.5) * (d - 0.5)], 0.42 + 0.2 * some(i, seed + 3), i + seed, 9); for (let i = 0; i < w * 1.5; i++) trail(s, [x + (some(i, seed + 5) - 0.5) * w, h + 0.05, z + d / 2 + 0.06], 0.5, 3, i, 0.4); for (let i = 0; i < w; i++) blade(s, [x + (some(i, seed + 8) - 0.5) * (w - 0.5), h, z], i * 2.4, 0.9, 0.12, 0.6, LEAF) }
  planter(9.8, -8.6, 2.6, 1.5, 1.0, 3); planter(10.4, -4.4, 4.4, 1.7, 0.7, 13); planter(9.4, -12.9, 1.5, 1.2, 0.85, 23); planter(-12.6, -6.6, 3.6, 1.6, 0.6, 33)
  for (const [x, z] of [[-10.3, -12.2], [-14.6, -12.4], [-13.6, -10.3], [6.4, -12.6], [11.2, -11.4]]) { spray(s, [x, 0.25, z], 0.42, x, 9); tuft(s, [x + 0.3, 0.05, z + 0.3], 0.3, x, 7) }
  // tall lamps on the left, and the great paper lantern with its patches
  for (const [x, z, h] of [[-11.2, -9.6, 3.0], [-15.2, -9, 3.2], [11.7, -7, 3.1]]) { s.add('steel', turned([[0.2, 0], [0.22, 0.1], [0.1, 0.24], [0.055, 0.5], [0.045, h - 0.3], [0.09, h - 0.24], [0.04, h - 0.1]], 10), {at: [x, 0.05, z], smooth: 30, ...IRON}); s.add('steel', tube([[x, h - 0.25, z], [x, h + 0.55, z], [x + 0.2, h + 0.72, z], [x + 0.42, h + 0.55, z]], 0.03, {n: 6}), {smooth: 40, ...IRON}); lantern(s, [x + 0.42, h + 0.5, z], 0.62) }
  { const [x, y, z, r] = [9.97, 3.0, -11.8, 0.78]
    s.add('lamp', turned(Array.from({length: 13}, (_, i) => { const a = -1.32 + (i / 12) * 2.64; return [r * cos(a), r * 0.98 * sin(a)] }), 24), {at: [x, y, z], smooth: 60, a: '#f09068', c: '#ffd8a8', k: [1.2, 0, 0, 1]})
    for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.383; s.add('rope', new T.TorusGeometry((r + 0.004) * cos(a), 0.008, 4, 28).rotateX(PI / 2), {at: [x, y + r * 0.98 * sin(a), z], a: '#8c5038', b: '#4c2418', c: '#c08860'}) } for (let i = 0; i < 12; i++) s.add('rope', tube(Array.from({length: 9}, (_, k) => { const a = -1.32 + k * 0.33; return [x + (r + 0.004) * cos(a) * sin(i * PI / 6), y + r * 0.98 * sin(a), z + (r + 0.004) * cos(a) * cos(i * PI / 6)] }), 0.006, {n: 4}), {a: '#8c5038', b: '#4c2418', c: '#c08860'})
    for (const [a, b, t] of [[0.3, 0.45, 0.4], [-0.25, -0.62, -0.5]]) s.add('cloth', block(0.34, 0.26, 0.012, 0.004), {at: [x + r * 1.015 * cos(b) * sin(a), y + r * sin(b), z + r * 1.015 * cos(b) * cos(a)], turn: [-b, a, t, 'YXZ'], a: '#5c3434', b: '#241418', c: '#a07060'})
    for (const e of [-1, 1]) s.add('brass', turned([[0.24, 0], [0.24, 0.09], [0.2, 0.1], [0, 0.1]], 18), {at: [x, y + e * r * 0.95 - (e > 0 ? 0.02 : 0.08), z], smooth: 30, ...OLD_GOLD}); s.add('brass', new T.TorusGeometry(0.17, 0.016, 5, 16), {at: [x, y + r + 0.22, z], ...RICH}); s.add('steel', tube([[x, y + r + 0.38, z], [x, 4.1, z], [x, 4.6, z - 1.4]], 0.012, {n: 4}), IRON) }
  return {group: s.finish()}
}
