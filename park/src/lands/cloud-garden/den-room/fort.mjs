// Behind the counter: the pillow fort under its checked blanket, three nap nooks, two bowls of small sleepers, and round mats to lie on.
import {Set3, T, slab, turned, tube, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {RICH, ROPE, OAK, WALNUT, PLUM, CREAM, GLOW, PATCH, WINE_CLOTH} from './looks.mjs'
import {WEST, some, sheet, star, tassel, warpBall, lantern} from './parts.mjs'
import {sign} from './stand.mjs'
import {cloud} from './racks.mjs'
import {plush} from './plush.mjs'

export const ready = true
const {sin, cos, abs} = Math
/** The fort: x from, x to, its front, its back, the middle of its door. */
const X0 = -4.7, X1 = -0.5, Z0 = -11.8, Z1 = -15.2, XM = -2.6

export function build() {
  const s = new Set3('fort')
  fort(s)
  inside(s)
  door(s)
  for (const [i, z] of [-11.3, -13.6, -15.9].entries()) nook(s, z, i)
  for (const [x, z, i] of [[-6.05, -8.9, 0], [3.02, -8.36, 1]]) nest(s, x, z, i)
  mats(s)
  return {group: s.finish()}
}
/** A pillow, its middle at `at`: plump, pinched at the corners, piped. */
function pillow(s, at, w, h, d, look, turn = 0, plain = false) {
  const n = plain ? 8 : 12, pos = [], P = (i, j, up) => { const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, k = (1 - u ** 4) * (1 - v ** 4), e = 1 - 0.07 * (1 - abs(u)) * abs(v) ** 3 - 0.07 * (1 - abs(v)) * abs(u) ** 3; return [(u * w * e) / 2, (up * h * k ** 0.42) / 2, (v * d * e) / 2] }
  for (const up of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const [a, b, c, e] = [P(i, j, up), P(i, j + 1, up), P(i + 1, j + 1, up), P(i + 1, j, up)]; if (up > 0) pos.push(...a, ...b, ...c, ...a, ...c, ...e); else pos.push(...a, ...c, ...b, ...a, ...e, ...c) }
  const o = {at, turn: [0, turn, 0]}
  s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...o, smooth: 60, ...look})
  if (plain) return
  const rim = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) { const q = [[i, 0], [6, i], [6 - i, 6], [0, 6 - i]][k], [u, v] = [q[0] / 3 - 1, q[1] / 3 - 1], e = 1 - 0.07 * (1 - abs(u)) * abs(v) ** 3 - 0.07 * (1 - abs(v)) * abs(u) ** 3; rim.push([(u * w * e) / 2, 0, (v * d * e) / 2]) }
  s.add('rope', tube(rim, 0.009, {n: 5, steps: 48, closed: true}), {...o, smooth: 50, ...ROPE})
}
function fort(s) {
  let k = 0
  const put = (x, y, z, w, d) => pillow(s, [x, y, z], w * 1.02, 0.4, d * 1.02, PATCH[(k++ * 3) % 7], 0, true)
  for (const row of [0, 1, 2]) {
    const y = 0.19 + row * 0.34, off = row % 2 ? 0.24 : 0
    for (let x = X0 + 0.32 + off; x <= X1 - 0.26; x += 0.52) put(x, y, Z1 + 0.28, 0.62, 0.58)
    for (let z = Z0 - 0.32 - off; z >= Z1 + 0.48; z -= 0.52) { put(X0 + 0.28, y, z, 0.58, 0.62); put(X1 - 0.28, y, z, 0.58, 0.62) }
    for (let x = X0 + 0.32 + off; x <= XM - 0.82; x += 0.52) put(x, y, Z0 - 0.28, 0.62, 0.58)
    for (let x = XM + 0.82 + off; x <= X1 - 0.26; x += 0.52) put(x, y, Z0 - 0.28, 0.62, 0.58)
  }
  // the blanket: checks of butter and cream, it sags where nothing holds it and hangs over in bows
  const w = X1 - X0 + 0.44, d = Z0 - Z1 + 0.44, nx = 14, nz = 12, y = (a, b) => { const u = a * 2 - 1, v = b * 2 - 1; return 1.14 - 0.1 * (1 - u ** 4) * (1 - v ** 4) + 0.012 * sin(a * 40) * sin(b * 34) }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const g = sheet((u, v) => { const a = (i + u) / nx, b = (j + v) / nz; return [X0 - 0.22 + a * w, y(a, b), Z1 - 0.22 + b * d] }, 2, 2), c = (i % 2) + (j % 2)
    s.add('cloth', g, {side: 'both', smooth: 60, ...[{a: '#d8a850', b: '#7c5820', c: '#f4d898'}, {a: '#e0c088', b: '#8c6c40', c: '#f8e4b8'}, {a: '#e8d8bc', b: '#a08868', c: '#fff4dc'}][c]})
  }
  const edge = (P, n, long) => { for (let i = 0; i < n; i++) s.add('cloth', sheet((u, v) => { const p = P((i + u) / n); return [p[0], 1.14 - v * (0.05 + long * sin(u * PI)), p[2]] }, 8, 3), {side: 'both', smooth: 60, ...(i % 2 ? {a: '#d8a850', b: '#7c5820', c: '#f4d898'} : {a: '#e8d8bc', b: '#a08868', c: '#fff4dc'})}) }
  const [a, b, c, e] = [X0 - 0.22, X1 + 0.22, Z1 - 0.22, Z0 + 0.22]
  edge(t => [a + (b - a) * t, 0, e], 13, 0.12); edge(t => [b + (a - b) * t, 0, c], 13, 0.12); edge(t => [a, 0, c + (e - c) * t], 11, 0.12); edge(t => [b, 0, e + (c - e) * t], 11, 0.12)
  s.add('rope', tube([[a, 1.14, e], [b, 1.14, e], [b, 1.14, c], [a, 1.14, c]], 0.02, {n: 6, closed: true, straight: true}), {smooth: 50, ...ROPE})
  for (const [x, z] of [[a, e], [b, e], [b, c], [a, c]]) tassel(s, {at: [x, 1.12, z]}, 0.3)
  // a pole with a pennant, and the sign on two posts
  s.add('wood', tube([[XM, 0.4, -13.5], [XM, 1.95, -13.5]], 0.022, {n: 8, straight: true}), {along: 'y', ...OAK})
  s.add('brass', star(0.1, 0.045, 0.03), {at: [XM, 2.04, -13.5], ...RICH})
  s.add('cloth', sheet((u, v) => [XM + 0.02 + 0.5 * u, 1.86 - 0.02 * u + (v - 0.5) * -0.26 * (1 - u), -13.5 + 0.03 * sin(u * 7)], 10, 3), {side: 'both', smooth: 50, ...PATCH[0]})
  for (const x of [-0.6, 0.6]) { s.add('wood', tube([[XM + x, 1.08, Z0 + 0.12], [XM + x, 1.92, Z0 + 0.12]], 0.024, {n: 8, straight: true}), {along: 'y', ...OAK}); s.add('brass', ball(0.036, 2), {at: [XM + x, 1.94, Z0 + 0.12], smooth: 60, ...RICH}) }
  sign(s, [XM, 1.66, Z0 + 0.15], 0.8, 0.18, 'PILLOW FORTS', 0.14)
}
function inside(s) {
  const z = Z1 + 0.95, BLUE = {a: '#4c6c94', b: '#1e3050', c: '#8cacd0', k: [0.8]}
  s.add('velvet', block(1.5, 0.4, 0.6, 0.07), {at: [XM, 0.2, z], smooth: 40, ...BLUE})
  for (const d of [-1, 1]) s.add('velvet', tube([[XM + d * 0.78, 0.5, z - 0.3], [XM + d * 0.78, 0.5, z + 0.32]], 0.13, {n: 16, straight: true}), {smooth: 50, ...BLUE})
  for (const d of [-1, 1]) s.add('velvet', block(0.2, 0.5, 0.58, 0.03), {at: [XM + d * 0.78, 0.25, z], ...BLUE})
  s.add('velvet', slab(Array.from({length: 22}, (_, i) => { const a = (i / 21) * PI; return [0.8 * cos(a), 0.56 * sin(a)] }), 0.16, 0.05), {at: [XM, 0.36, z - 0.34], smooth: 40, ...PATCH[6], k: [0.7]})
  for (const [x, k] of [[-0.45, 1], [0, 0], [0.45, 4]]) pillow(s, [XM + x, 0.55, z - 0.02], 0.38, 0.16, 0.34, PATCH[k], 0.3 * x)
  lantern(s, {at: [X1 - 0.75, 1.0, Z0 - 0.9]}, 0.11, 0.8)
  s.add('rug', turned([[1.3, 0], [1.3, 0.012], [0, 0.013]], 36).scale(1, 1, 0.8), {at: [XM, 0.012, -13.2], ...PATCH[0]})
}
function door(s) {
  const at = t => [XM - 0.72 + t * 1.44, 1.03 - 0.1 * sin(t * PI), Z0 + 0.24]
  s.add('rope', tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(at), 0.01, {n: 5}), {smooth: 50, ...ROPE})
  for (let i = 0; i < 7; i++) { const [a, b] = [at(i / 7), at((i + 1) / 7)], m = (a[0] + b[0]) / 2; s.add('cloth', slab([[b[0], b[1]], [a[0], a[1]], [m, a[1] - 0.17]].reverse(), 0.006, 0.002), {at: [0, 0, a[2]], ...PATCH[(i * 2) % 7]}) }
  // the nest of loose pillows on a round rug, a crescent of blue that somebody hugged flat
  const R = [XM, 0.012, -11.2]
  s.add('rug', turned([[1.45, 0], [1.45, 0.02], [0, 0.022]], 40).scale(1, 1, 0.42), {at: R, ...PATCH[2]})
  for (const [x, z, k, t] of [[-0.42, -0.05, 0, 0.4], [0.42, -0.1, 4, -0.5], [0.02, 0.12, 6, 0.1], [-0.86, -0.22, 1, 0.9], [0.95, 0.12, 5, 0.6]]) pillow(s, [R[0] + x, 0.15, R[2] + z], 0.62, 0.26, 0.54, PATCH[k], t)
  for (const [x, y, k] of [[0.62, 0.095, 4], [0.81, 0.095, 0], [0.71, 0.26, 6]]) { s.add('wood', block(0.16, 0.16, 0.16, 0.02), {at: [XM + 0.55 + x, y, -10.78], turn: [0, 0.2, 0], ...PATCH[k], wear: 0.4}); s.add('brass', star(0.045, 0.02, 0.006), {at: [XM + 0.55 + x + 0.017, y, -10.78 + 0.083], turn: [0, 0.2, 0], ...RICH}) }
}
/** A nap nook at the west wall: an arched hood of wood, a mattress, books and somebody small. */
function nook(s, z, i) {
  const m = new T.Matrix4().makeRotationY(PI / 2).setPosition(WEST + 0.14, 0, z), q = o => ({matrix: m, ...o}), W = 0.98, D = 0.98, look = PATCH[[0, 5, 4][i]]
  const arc = (k, n = 18) => Array.from({length: n + 1}, (_, j) => { const a = (j / n) * PI; return [W * k * cos(a), 0.72 + 0.66 * k * sin(a)] })
  s.add('velvet', slab([[-W, 0], [W, 0], ...arc(1)], 0.03, 0.004), q({at: [0, 0, 0.02], a: '#34265c', b: '#160e2c', c: '#6c5ca0', k: [0.6]}))
  const o = [[W, 0], ...arc(1), [-W, 0]], h = [[W * 0.94, 0], ...arc(0.93), [-W * 0.94, 0]].reverse()
  s.add('wood', slab([...o, ...h], D, 0.012), q({along: 'z', ...WALNUT, a: '#74483a'}))
  s.add('rope', tube([[W * 0.97, 0.02], ...arc(0.965), [-W * 0.97, 0.02]].map(([x, y]) => [x, y, D + 0.012]), 0.022, {n: 6, steps: 60}), q({smooth: 50, ...ROPE}))
  for (let j = 0; j < 7; j++) { s.add('cloth', sheet((u, v) => { const b = ((j + u) / 7) * PI, r = 0.93 - v * (0.05 + 0.09 * sin(u * PI)); return [W * r * cos(b), 0.72 + 0.66 * r * sin(b), D - 0.02] }, 6, 2), q({side: 'both', smooth: 50, ...(j % 2 ? look : CREAM)})); }
  s.add('velvet', block(1.78, 0.26, 0.9, 0.09), q({at: [0, 0.14, 0.52], smooth: 40, ...PLUM, a: '#8a7098'}))
  s.add('cloth', sheet((u, v) => [-0.9 + 1.0 * u + 0.02 * sin(v * 9), 0.285 + 0.012 * sin(u * 13) * sin(v * 9) - (v > 0.85 ? (v - 0.85) * 1.3 : 0), 0.14 + 0.86 * Math.min(1, v * 1.02)], 12, 12), q({side: 'both', smooth: 60, ...look}))
  const at = (x, y, w) => new T.Vector3(x, y, w).applyMatrix4(m).toArray()
  pillow(s, at(0.62, 0.38, 0.42), 0.5, 0.22, 0.42, PATCH[(i * 2 + 2) % 7], PI / 2)
  plush(s, {matrix: m.clone().multiply(new T.Matrix4().makeRotationY(0.4).setPosition(-0.3, 0.29, 0.42))}, i * 3 + 1, 0.17)
  s.add('lamp', ball(0.05, 2), q({at: [0, 1.12, 0.3], smooth: 60, ...GLOW, k: [0.9]})); s.add('brass', turned([[0.055, 0.02], [0.04, 0.045], [0.01, 0.06], [0, 0.1]], 12), q({at: [0, 1.12, 0.3], smooth: 40, ...RICH}))
  for (let j = 0; j < 9; j++) s.add('brass', star(0.022 + 0.016 * some(j, i), 0.011, 0.004), q({at: [(some(j, i + 3) - 0.5) * 1.4, 0.55 + 0.55 * some(j, i + 6), 0.054], ...RICH}))
  s.add('brass', star(0.1, 0.045, 0.02), q({at: [0, 1.42, D + 0.02], ...RICH}))
  cloud(s, at(0, 1.36, 0.45), 0.34, 1)
}
/** A bowl of coiled cord on a foot, full of small folk that nobody could bring to bed. */
function nest(s, x, z, i) {
  s.add('wood', turned([[0.36, 0], [0.38, 0.05], [0.2, 0.12], [0.12, 0.3], [0.14, 0.52], [0.3, 0.62], [0, 0.62]], 26), {at: [x, 0, z], smooth: 34, ...WALNUT, a: '#74483a'})
  for (let k = 0; k < 7; k++) s.add('rope', new T.TorusGeometry(0.3 + 0.2 * sin((k / 6) * 1.5), 0.045, 7, 34).rotateX(PI / 2), {at: [x, 0.66 + k * 0.066, z], smooth: 50, ...(k % 3 === 2 ? {a: '#8a6498', b: '#40284c', c: '#c8a0d4'} : ROPE)})
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; s.add('cloth', warpBall(0.11, [0, 0, 0], [1.2, 0.8, 1.1], 2), {at: [x + 0.47 * cos(a), 1.1, z + 0.47 * sin(a)], turn: [0, -a, 0], smooth: 60, ...(k % 2 ? CREAM : {a: '#d8b0bc', b: '#8c6070', c: '#f8d8e0'})}) }
  for (const [dx, dz, k, r, t] of [[0, -0.16, 2, 0.2, 0], [-0.22, 0.08, 7, 0.15, -0.4], [0.22, 0.1, 10, 0.15, 0.4]]) plush(s, {matrix: new T.Matrix4().makeRotationY(t + (i ? -0.5 : 0.3)).setPosition(x + dx, 1.02, z + dz)}, k + i, r)
}
function mats(s) {
  for (const [x, z, r, k] of [[1.6, -11.6, 1.02, 2]]) {
    s.add('rug', turned([[r, 0], [r, 0.02], [r - 0.03, 0.028], [0, 0.03]], 44), {at: [x, 0.012, z], ...PATCH[k], a: '#c8a8c0'})
    for (const [q, look] of [[0.98, ROPE], [0.74, WINE_CLOTH], [0.5, ROPE]]) s.add('rope', new T.TorusGeometry(r * q, 0.018, 5, 60).rotateX(PI / 2), {at: [x, 0.036, z], smooth: 50, a: look.a, b: look.b, c: look.c})
    s.add('cloth', star(0.36, 0.16, 0.01).rotateX(-PI / 2), {at: [x, 0.044, z], ...PATCH[6]})
  }
}
