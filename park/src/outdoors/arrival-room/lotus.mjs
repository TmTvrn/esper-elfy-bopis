// The way into the mountain: ribs of carved stone and brass with bulbs, and the lotus of stained glass over them.
import {Set3} from '../../style/pbr/kit.mjs'
import {cut} from '../../style/pbr/parts.mjs'
import {T, V, some, turned, tube, block, slab, rivet, star, gem, bulb, tuft, trail, PI, TAU} from './places.mjs'
import {GOLD, RICH, OLD_GOLD, PALE, TEAL_GEM, GLOW, DARK_OAK, OAK, ROCK, LEAF} from './looks.mjs'
import {spray} from './garden.mjs'
export const ready = true
const {sin, cos, abs} = Math, CAMERA = {at: [0, 1.62, 0], look: [-0.44, 2.564, -7.928], fov: 60}
const {at} = cut(CAMERA, 560, 390, 1520 / 570)

/** A profile [[outward, toward you], …] led along half an ellipse. */
function rib(profile, X, z, rx, ry, cy, from = 0, to = PI, n = 48) {
  const pos = [], P = (a, [w, v]) => [X + (rx + w) * cos(a), cy + (ry + w) * sin(a), z + v]
  for (let i = 0; i < n; i++) { const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]
    for (let j = 0; j < profile.length - 1; j++) { const [p, q, r, s] = [P(a, profile[j]), P(b, profile[j]), P(b, profile[j + 1]), P(a, profile[j + 1])]; pos.push(...p, ...q, ...r, ...p, ...r, ...s) } }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
function arch(s, X, z, rx, ry, cy, k, deep, count) {
  const R = p => p.map(([a, b]) => [a * k, b])
  s.add('stone', rib(R([[-0.02, -deep], [-0.02, 0.05], [0.1, 0.12]]), X, z, rx, ry, cy), {smooth: 30, ...PALE})
  s.add('brass', rib(R([[0.1, 0.12], [0.14, 0.2], [0.2, 0.2], [0.22, 0.1]]), X, z, rx, ry, cy), {smooth: 30, ...RICH})
  s.add('wood', rib(R([[0.22, 0.1], [0.52, 0.1]]), X, z, rx, ry, cy), {smooth: 30, ...OAK, a: '#a8784c'})
  s.add('brass', rib(R([[0.52, 0.1], [0.54, 0.2], [0.62, 0.22], [0.66, 0.1]]), X, z, rx, ry, cy), {smooth: 30, ...GOLD})
  s.add('stone', rib(R([[0.66, 0.1], [0.8, 0.06], [0.84, -0.1], [0.84, -deep]]), X, z, rx, ry, cy), {smooth: 30, ...PALE})
  for (let i = 0; i <= count; i++) { const a = 0.05 + ((PI - 0.1) * i) / count; bulb(s, [X + (rx + 0.37 * k) * cos(a), cy + (ry + 0.37 * k) * sin(a), z + 0.1], 0.07 * k) }
}
const TONES = [['#ffb83c', '#fff0b0'], ['#ff7c4c', '#ffd89c'], ['#ff5ca4', '#ffc0e0'], ['#d44cc0', '#ffa8ec'], ['#8c4ce0', '#d8b0ff'], ['#38b8c8', '#b8fff4']]
/** A petal between two edges [[u, v], …] of the enlarged picture, both from its foot to its tip: panes of glass in lead, a frame of brass. */
function petal(s, L, R, z, seed, rows = 6) {
  const curve = e => new T.CatmullRomCurve3(e.map(([u, v]) => V(at(u, v, z))), false, 'centripetal'), [l, r] = [curve(L), curve(R)],
    P = (t, v) => { t = Math.min(1, Math.max(0, t)); const p = l.getPoint(t).lerp(r.getPoint(t), (v + 1) / 2); p.z += 0.42 * (1 - v * v) * sin(PI * Math.min(1, 0.12 + t * 0.88)); return p.toArray() },
    // the leads bow like the veins of a leaf
    Q = (i, j) => { const v = -1 + j / 2, t = i / rows; return P(t <= 0 ? 0 : t >= 1 ? 1 : t + 0.1 * (1 - abs(v)) * sin(PI * t), v * (1 - 0.0 * t)) }
  for (let i = 0; i < rows; i++) for (let j = 0; j < 4; j++) {
    const c = [Q(i, j), Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j)], t = (i + some(seed + i, j)) / rows, k = some(i * 5 + j, seed) > 0.84 ? 5 : Math.min(4, Math.max(0, Math.floor(t * 4.6)))
    s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...c[0], ...c[1], ...c[2], ...c[0], ...c[2], ...c[3]], 3)), {smooth: 50, a: TONES[k][0], b: '#401030', c: TONES[k][1], k: [1.2, 0, 0, 1]})
  }
  const lead = pts => s.add('brass', tube(pts.map(p => [p[0], p[1], p[2] + 0.015]), 0.028, {n: 5}), {smooth: 50, ...OLD_GOLD})
  for (let i = 1; i < rows; i++) lead([0, 1, 2, 3, 4].map(j => Q(i, j)))
  for (let j = 1; j < 4; j++) lead(Array.from({length: rows + 1}, (_, i) => Q(i, j)))
  const frame = [...Array.from({length: 13}, (_, i) => P(i / 12, -1)), ...Array.from({length: 12}, (_, i) => P(1 - (i + 1) / 12, 1))]
  s.add('brass', tube(frame, 0.13, {n: 8, steps: 60}), {smooth: 50, ...GOLD}); s.add('brass', tube(frame.map(p => [p[0], p[1], p[2] + 0.1]), 0.05, {n: 6, steps: 60}), {smooth: 50, ...RICH})
  s.add('wood', new T.ShapeGeometry(new T.Shape(frame.map(p => new T.Vector2(p[0], p[1])))), {at: [0, 0, z - 0.12], ...DARK_OAK})
}
export function build() {
  const s = new Set3('lotus'), X = -2, Z = -22.6, mir = e => e.map(([u, v]) => [1480 - u, v])
  arch(s, X, Z, 6.0, 3.3, 0.35, 1, 2.6, 26)
  arch(s, X, -35.7, 4.45, 3.9, 0.35, 0.9, 0.5, 20)
  // broken stones between the rib and the mountain
  s.add('stone', rib([[0.8, -0.35], [2.35, -0.35], [2.4, -0.1], [2.75, -0.1], [2.8, -0.4], [2.8, -2.2]], X, Z, 6.0, 3.3, 0.35), {...PALE, a: '#8c7888', b: '#3c2c40', c: '#c8b0a8', k: [1, 1.1]})
  for (let i = 0; i < 19; i++) { const a = 0.06 + ((PI - 0.12) * i) / 18; s.add('stone', block(1.02, 0.42, 0.5, 0.05), {at: [X + 8.62 * cos(a), 0.35 + 5.9 * sin(a), Z - 0.1], turn: [0, 0, Math.atan2(5.9 * cos(a), -8.62 * sin(a))], ...PALE, a: i % 2 ? '#a8929c' : '#94808c'}) }
  for (const e of [-1, 1]) { s.add('stone', block(1.15, 0.9, 1.1, 0.06), {at: [X + e * 6.4, 0.44, Z + 0.1], ...PALE}); s.add('stone', block(1.3, 0.16, 1.24, 0.04), {at: [X + e * 6.4, 0.95, Z + 0.1], ...PALE, a: '#d0bca0'}) }
  // the lotus, outer petals behind the inner ones
  const outer = [[[455, 292], [370, 299], [305, 282], [252, 240], [218, 188]], [[455, 292], [440, 240], [380, 203], [300, 184], [218, 188]]],
    inner = [[[616, 262], [535, 264], [465, 240], [418, 185], [394, 87]], [[616, 262], [612, 205], [580, 150], [520, 108], [394, 87]]]
  petal(s, ...outer, Z + 0.25, 1, 5); petal(s, mir(outer[1]), mir(outer[0]), Z + 0.25, 2, 5)
  petal(s, ...inner, Z + 0.35, 3); petal(s, mir(inner[1]), mir(inner[0]), Z + 0.35, 4)
  petal(s, [[740, 265], [672, 255], [622, 205], [630, 140], [680, 65], [740, 12]], [[740, 265], [808, 255], [858, 205], [850, 140], [800, 65], [740, 12]], Z + 0.5, 5, 7)
  // the clasp under it with one white diamond, and little jewels between the petals
  const c = at(740, 232, Z + 1.05), k = (at(790, 232, Z + 1.05)[0] - c[0]) / 50, dia = q => [[0, -52 * q], [30 * q, -18 * q], [60 * q, 0], [30 * q, 18 * q], [0, 52 * q], [-30 * q, 18 * q], [-60 * q, 0], [-30 * q, -18 * q]].map(([a, b]) => [a * k, b * k])
  s.add('brass', slab(dia(1.05), 0.12, 0.03, {holes: [dia(0.72).reverse()]}), {at: c, ...GOLD}); s.add('brass', slab(dia(0.78), 0.16, 0.03, {holes: [dia(0.55).reverse()]}), {at: c, ...RICH})
  s.add('lamp', slab(dia(0.6), 0.06, 0.01), {at: c, a: '#ffc870', c: '#fff4d0', k: [1.2, 0, 0, 1]}); s.add('crystal', gem(0.2, 0.3, 0.3, 6), {at: [c[0], c[1], c[2] + 0.12], ...TEAL_GEM})
  for (const [u, v] of [[592, 125], [888, 125], [365, 170], [1115, 170]]) { const p = at(u, v, Z + 0.1); s.add('brass', star(0.34, 0.2, 0.1, 4), {at: p, turn: [0, 0, u < 740 ? 0.5 : -0.5], ...GOLD}); s.add('crystal', gem(0.1, 0.12, 0.12), {at: [p[0], p[1], p[2] + 0.1], ...TEAL_GEM}) }
  // drops of colored glass that hang in the mouth of the arch
  for (let i = -2; i <= 2; i++) { const x = X + 0.8 + i * 0.55 - 0.8, h = 0.85 - 0.22 * abs(i), y = 0.35 + 3.3 * Math.sqrt(1 - ((x - X) / 6) ** 2) - 0.05; s.add('lamp', turned([[0, -h], [0.2, -h * 0.55], [0.24, -h * 0.25], [0.12, 0], [0, 0]], 6).scale(1, 1, 0.5), {at: [x, y, Z], a: i % 2 ? '#38b8c8' : '#ffb83c', b: '#103840', c: i % 2 ? '#c0fff4' : '#fff0b0', k: [1.2, 0, 0, 1]}); s.add('brass', turned([[0.13, -0.08], [0.15, 0], [0, 0.04]], 8), {at: [x, y, Z], ...GOLD}) }
  // lamps on wooden plinths on both sides of the way
  for (const [x, z, h] of [[-8.3, -18.4, 0.95], [-7.5, -20.6, 0.82], [4.3, -18.4, 0.95], [3.5, -20.6, 0.82]]) plinth(s, x, z, h)
  // blossoms that hang over the shoulders of the arch
  for (const e of [-1, 1]) spray(s, [X + e * 8.0, 4.3, Z + 0.45], 0.85, e * 3 + 5)
  return {group: s.finish()}
}
function plinth(s, x, z, h) {
  s.add('paintedWood', block(0.66, h, 0.66, 0.03), {at: [x, h / 2, z], along: 'y', a: '#6c4438', b: '#8c6848', c: '#4c2c28', k: [0.13]})
  for (const [y, w, t] of [[0.06, 0.76, 0.12], [h, 0.8, 0.09]]) s.add('wood', block(w, t, w, 0.02), {at: [x, y, z], ...DARK_OAK})
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.add('brass', block(0.09, h - 0.12, 0.09, 0.015), {at: [x + a * 0.32, h / 2, z + b * 0.32], ...OLD_GOLD})
  s.add('brass', turned([[0.36, 0], [0.36, 0.05], [0.3, 0.08], [0, 0.08]], 8), {at: [x, h + 0.045, z], ...GOLD})
  s.add('lamp', turned([[0.3, 0.08], [0.31, 0.2], [0.24, 0.36], [0.1, 0.45], [0, 0.46]], 8), {at: [x, h + 0.045, z], ...GLOW, k: [1.4]})
  s.add('brass', turned([[0.13, 0.42], [0.1, 0.48], [0.03, 0.5], [0.035, 0.56], [0, 0.6]], 8), {at: [x, h + 0.045, z], smooth: 40, ...RICH})
  for (const y of [0.08, 0.2]) s.add('brass', new T.TorusGeometry(y > 0.1 ? 0.315 : 0.31, 0.014, 5, 8).rotateX(PI / 2).rotateY(PI / 8), {at: [x, h + 0.045 + y, z], ...GOLD})
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU + PI / 8, q = [[0.31, 0.08], [0.32, 0.2], [0.25, 0.36], [0.11, 0.45]]; s.add('brass', tube(q.map(([r, y]) => [r * cos(a), y, r * sin(a)]), 0.013, {n: 4, straight: true}), {at: [x, h + 0.045, z], ...GOLD}) }
}
