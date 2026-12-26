// The back of the Choir: a wide window to the crystal mountains, before it a stage with five tuning forks, a slow orrery and the Moteray.
import {Set3, T, block, slab, turned, tube, ball, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {GOLD, RICH, OLD_GOLD, WALNUT, LILAC, DUSK, WINE, FRINGE, BLACK, cry} from './looks.mjs'
import {rivet, sheet, fringe, gem, star, swing, warpBall} from './parts.mjs'
import {fork} from './keeper.mjs'

export const ready = true
const {sin, cos} = Math, Z = -11.3, X0 = -0.6, X1 = 4.12
const some = i => { const v = sin(i * 53.9 + 3.3) * 43758.5; return v - Math.floor(v) }

export function build() {
  const s = new Set3('window')
  view(s)
  frame(s)
  stage(s)
  forks(s)
  moteray(s)
  orrery(s)
  const group = s.finish(), g = [0, 1, 2].map(i => group.getObjectByName('orbit' + i))
  return {group, tick(t) { swing(g[0], ORB, 0, t * 0.22, 0); swing(g[1], ORB, 0.1 * sin(t * 0.3), -t * 0.31, 0); swing(g[2], ORB, 0, t * 0.5, 0) }}
}
/** What lies outside: bands of evening sky, two rows of mountains that are single crystals, rings on stilts with a light that goes nowhere. */
function view(s) {
  const y0 = 1.95, y1 = 4.85, n = 9, sky = ['#e8b0d8', '#d4a4e4', '#b49cf0', '#949cf4', '#7ca4f4', '#6c9cf0', '#5a88e4', '#4a70d0', '#3c58b4']
  for (let i = 0; i < n; i++) s.add('lamp', block(X1 - X0, (y1 - y0) / n + 0.002, 0.02, 0.0005), {at: [(X0 + X1) / 2, y0 + ((i + 0.5) / n) * (y1 - y0), Z], a: sky[i], c: sky[i], k: [0.34]})
  const cloud = (x, y, w) => { for (let k = 0; k < 5; k++) s.add('lamp', warpBall(0.1, [x + (k - 2) * w * 0.2, y + 0.02 * (k % 2), Z + 0.02], [w * 2.2, 0.34, 0.1], 2), {smooth: 60, a: '#f4c8e8', c: '#ffe8f4', k: [0.32]}) }
  cloud(0.5, 3.9, 0.6); cloud(2.6, 4.15, 0.8); cloud(3.4, 3.55, 0.5)
  const peak = (x, h, w, z, k) => s.add('crystal', turned([[w, 0], [w * 0.86, h * 0.3], [0, h]], 6, {start: k}).scale(1, 1, 0.22), {at: [x, y0 - 0.05, z], ...cry(['blush', 'violet', 'rose'][k % 3], 0.7), k: [0.55, 1, 1]})
  ;[[-0.35, 1.1, 0.4], [0.3, 0.8, 0.35], [0.95, 0.62, 0.3], [1.5, 0.95, 0.35], [2.9, 0.8, 0.4], [3.6, 1.15, 0.45], [4.0, 0.7, 0.3]].forEach(([x, h, w], i) => peak(x, h, w, Z + 0.05, i * 3 + 1))
  ;[[0.0, 2.0, 0.42], [0.42, 0.95, 0.26], [1.25, 1.0, 0.36], [2.15, 1.7, 0.46], [2.5, 1.1, 0.3], [1.85, 1.05, 0.28], [3.25, 0.85, 0.34]].forEach(([x, h, w], i) => peak(x, h, w, Z + 0.12, i * 3))
  for (const [x, y, r] of [[0.85, 3.15, 0.5], [3.35, 3.4, 0.55]]) {
    for (const [d, q] of [[0, 1], [-0.07, 0.93]]) s.add('brass', new T.TorusGeometry(r * q, 0.022, 6, 40).rotateX(PI / 2).scale(1, 1, 0.16), {at: [x, y + d, Z + 0.17], smooth: 50, ...GOLD})
    for (const d of [-0.35, 0.1, 0.4]) s.add('stone', block(0.045, y - y0, 0.03, 0.005), {at: [x + d * r, (y + y0) / 2 - 0.05, Z + 0.17], ...LILAC, a: '#b0a0d8'})
    for (let i = 0; i < 9; i++) s.add('lamp', ball(0.02, 1), {at: [x + r * cos((i / 8) * PI), y - r * 0.16 * sin((i / 8) * PI) + 0.01, Z + 0.17 + r * 0.16 * sin((i / 8) * PI)], a: '#ffcf80', c: '#fff4d8', k: [1.2]})
  }
}
function frame(s) {
  const W = X1 - X0, m = (X0 + X1) / 2, z = Z + 0.3
  // the wall below and the beam above
  s.add('stone', block(W, 1.98, 0.28, 0.01), {at: [m, 0.99, Z + 0.1], ...DUSK, a: '#4a3860'})
  s.add('stone', block(W, 0.1, 0.4, 0.02), {at: [m, 2.0, Z + 0.16], ...LILAC})
  s.add('brass', block(W, 0.03, 0.03, 0.008), {at: [m, 2.03, Z + 0.37], ...GOLD})
  s.add('stone', block(W, 0.75, 0.3, 0.02), {at: [m, 5.18, Z + 0.12], ...DUSK, a: '#54406c'})
  s.add('stone', block(W, 0.12, 0.42, 0.02), {at: [m, 4.84, Z + 0.17], ...LILAC})
  s.add('brass', block(W, 0.03, 0.03, 0.008), {at: [m, 4.8, Z + 0.38], ...GOLD})
  // three posts that branch like trees and carry two arches each
  const xs = [X0 + 0.06, 1.66, X1 - 0.12]
  for (const x of xs) {
    s.add('brass', turned([[0.09, 2.05], [0.095, 2.09], [0.06, 2.14], [0.045, 2.2], [0.04, 3.7], [0.07, 3.74], [0.07, 3.8], [0.045, 3.84], [0.04, 4.8]], 14), {at: [x, 0, z], smooth: 35, ...GOLD})
    for (const d of [-1, 1]) {
      if (x + d < X0 || x + d > X1) continue
      const arc = (y, k, r) => s.add('brass', tube([[x, y, z], [x + d * 0.22 * k, y + 0.42, z], [x + d * 0.62 * k, 4.62, z], [x + d * 1.14 * k, 4.76, z]], r, {n: 8, steps: 22}), {smooth: 40, ...RICH})
      arc(3.76, 1, 0.032)
      arc(4.2, 0.55, 0.018)
      s.add('brass', tube(Array.from({length: 18}, (_, i) => { const a = (i / 17) * 4.2, r = 0.13 * (1 - 0.75 * (i / 17)); return [x + d * (0.42 + r * cos(a + 2.4)), 4.62 + r * sin(a + 2.4), z] }), 0.012, {n: 6}), {smooth: 40, ...OLD_GOLD})
      s.add('brass', tube([[x + d * 0.33, 4.3, z], [x + d * 0.5, 4.16, z], [x + d * 0.42, 4.05, z]], q => 0.014 * (1 - 0.6 * q), {n: 6}), {smooth: 40, ...OLD_GOLD})
    }
    s.add('brass', star(0.09, 0.03, 0.03, 4), {at: [x, 3.95, z + 0.06], ...RICH})
  }
  for (let i = 0; i < 12; i++) s.add('brass', rivet(0.02), {at: [X0 + ((i + 0.5) / 12) * W, 4.84, Z + 0.385], ...OLD_GOLD})
}
const S0 = -0.42, S1 = 3.05, FRONT = -9.98, H = 0.62
/** The stage: gathered velvet all around, a brass rim, corners cut. */
function stage(s) {
  const c = 0.26, out = [[S0 + c, FRONT], [S1 - c, FRONT], [S1, FRONT - c], [S1, Z + 0.25], [S0, Z + 0.25], [S0, FRONT - c]], plate = (k, y0, y1) => slab(out.map(([x, z]) => { const mx = (S0 + S1) / 2, mz = -10.6; return [mx + (x - mx) * (1 + k / 1.7), -(mz + (z - mz) * (1 + k / 0.6))] }), y1 - y0, 0.012).rotateX(-PI / 2).translate(0, y0, 0)
  s.add('brass', plate(0.02, 0, 0.06), {...OLD_GOLD})
  s.add('wood', plate(-0.02, 0.05, H - 0.1), {...WALNUT})
  s.add('brass', plate(0.04, H - 0.12, H - 0.02), {...GOLD})
  s.add('brass', plate(0.055, H - 0.045, H - 0.02), {...RICH})
  s.add('velvet', plate(0.0, H - 0.03, H + 0.008), {...WINE, a: '#5a1450'})
  const line = [out[4], out[5], out[0], out[1], out[2], out[3]], L = [0]
  for (let i = 1; i < 6; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  const at = d => { let i = 1; while (i < 5 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1]), [a, b] = [line[i - 1], line[i]], l = L[i] - L[i - 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, -(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  s.add('velvet', sheet((u, v) => { const [x, z, nx, nz] = at(u * L[5] * 0.9999), w = 0.02 + 0.018 * sin(u * L[5] * 62) * (0.4 + 0.6 * v); return [x + nx * w, H - 0.12 - 0.42 * v, z + nz * w] }, 230, 2), {side: 'both', smooth: 60, ...WINE, a: '#6a1a5c', b: '#1c0420', c: '#c060b0'})
  s.add('cloth', fringe([out[5], out[0], out[1], out[2]].map(([x, z]) => [x * 1.004, 0.13, z + 0.03]), 0.055, 0.03), {...FRINGE})
  for (let i = 0; i < 22; i++) s.add('brass', rivet(0.012), {at: [S0 + c + ((i + 0.5) / 22) * (S1 - S0 - 2 * c), H - 0.08, FRONT + 0.045], ...RICH})
}
/** An open case, its velvet bed tilted to the visitor: five forks, three of silver and two of gold, from the lowest note to the highest. */
function forks(s) {
  const m = new T.Matrix4().makeRotationX(-0.95).setPosition(1.95, H + 0.1, -10.12), put = (k, g, o = {}) => s.add(k, g, {matrix: m, ...o}), W = 0.93, D = 0.72
  put('velvet', block(2 * W, D, 0.05, 0.01), {at: [0, D / 2, 0], ...WINE, a: '#741250'})
  for (const a of [-1, 1]) { put('wood', block(0.055, D + 0.08, 0.15, 0.012), {at: [a * (W + 0.02), D / 2, 0.02], along: 'y', ...WALNUT}); put('brass', block(0.066, D + 0.1, 0.025, 0.006), {at: [a * (W + 0.02), D / 2, 0.1], ...RICH}) }
  for (const y of [0, D]) { put('wood', block(2 * W + 0.09, 0.055, 0.15, 0.012), {at: [0, y, 0.02], along: 'x', ...WALNUT}); put('brass', block(2 * W + 0.1, 0.066, 0.025, 0.006), {at: [0, y, 0.1], ...RICH}) }
  for (const a of [-1, 1]) for (const y of [0, D]) put('brass', star(0.05, 0.018, 0.02, 4), {at: [a * (W + 0.02), y, 0.115], ...RICH})
  ;[0.6, 0.57, 0.62, 0.52, 0.45].forEach((h, i) => {
    const x = -0.7 + i * 0.35, silver = i < 3
    put(silver ? 'steel' : 'brass', fork(h, 0.05), {at: [x, 0.05, 0.065], turn: [0, 0, -0.06], smooth: 40, ...(silver ? {a: '#d8dcec', b: '#5a6484', c: '#8a7ca0', rough: 0.2} : {...RICH, a: '#ffd078'})})
    put('brass', turned([[0.02, 0], [0.034, 0.02], [0.026, 0.05], [0.03, 0.12], [0.02, 0.15]], 12), {at: [x + 0.005, 0.05, 0.065], smooth: 40, ...RICH})
    for (const y of [0.3, 0.7]) put('velvet', block(0.12, 0.035, 0.03, 0.01), {at: [x, h * y + 0.05, 0.045], ...WINE, a: '#8a1a60'})
  })
  s.add('wood', block(1.95, 0.4, 0.05, 0.01), {at: [1.95, H + 0.2, -10.68], ...WALNUT})
}
/** The Moteray, first of its line: a turned barrel, a dome with a coil of rose light, rings that narrow the beam. */
function moteray(s) {
  const o = {matrix: new T.Matrix4().makeRotationY(-0.35).setPosition(0.32, H + 0.02, -10.4)}, put = (k, g, q = {}) => s.add(k, g, {...o, smooth: 40, ...q}), lie = g => g.rotateZ(-PI / 2).translate(0, 0.36, 0), CREAM = {a: '#eadcd0', b: '#8a7468', c: '#fff8ee', wear: 0.15, rough: 0.2}
  put('wood', block(0.82, 0.05, 0.28, 0.012), {at: [0, 0.03, 0], along: 'x', ...WALNUT})
  put('brass', block(0.84, 0.014, 0.3, 0.004), {at: [0, 0.052, 0], ...GOLD})
  for (const x of [-0.18, 0.2]) put('brass', tube([[x - 0.06, 0.055, 0], [x, 0.16, 0], [x, 0.26, 0]], 0.018, {n: 8}), {...RICH})
  put('enamel', lie(turned([[0, -0.36], [0.07, -0.34], [0.115, -0.26], [0.13, -0.1], [0.115, 0.06], [0.085, 0.14]], 26)), CREAM)
  put('enamel', lie(turned([[0.085, 0.14], [0.1, 0.15], [0.1, 0.2], [0.08, 0.21]], 24)), {a: '#2e9aa0', b: '#0e3c44', wear: 0.15})
  put('enamel', lie(turned([[0.075, 0.21], [0.07, 0.34]], 22)), CREAM)
  for (const [y, r] of [[0.215, 0.105], [0.27, 0.095], [0.325, 0.088], [0.37, 0.105]]) put('brass', lie(turned([[r - 0.03, -0.012], [r, -0.008], [r, 0.008], [r - 0.03, 0.012]], 26).translate(0, y, 0)), {...RICH})
  put('lamp', lie(turned([[0.06, 0.345], [0.055, 0.385], [0, 0.39]], 20)), {a: '#ff70c0', c: '#ffe0f4', k: [1.2]})
  put('glass', warpBall(0.105, [-0.1, 0.47, 0], [1.1, 0.9, 1], 3), {a: '#c8f0ff', b: '#5a9ac0'})
  put('brass', turned([[0.108, 0], [0.122, 0.008], [0.108, 0.02]], 24), {at: [-0.1, 0.455, 0], ...RICH})
  put('lamp', tube(Array.from({length: 30}, (_, i) => { const a = (i / 29) * TAU * 2.6; return [-0.1 + 0.04 * cos(a), 0.45 + i * 0.0035, 0.04 * sin(a)] }), 0.01, {n: 6, steps: 60}), {a: '#ff58b0', c: '#ffd0ec', k: [1.1]})
  for (const d of [-1, 1]) put('enamel', hull([[-0.34, 0.4, d * 0.05], [-0.42, 0.5, d * 0.13], [-0.2, 0.42, d * 0.1], [-0.36, 0.34, d * 0.1], [-0.3, 0.44, d * 0.13]]), {smooth: 0, a: '#d8502c', b: '#5a1808', wear: 0.2})
  put('wood', slab([[-0.24, 0.26], [-0.12, 0.27], [-0.17, 0.08], [-0.31, 0.08]], 0.07, 0.014), {at: [0, 0, -0.035], along: 'y', ...WALNUT, a: '#9a5a34'})
  put('brass', tube([[-0.12, 0.25, 0], [-0.06, 0.18, 0], [-0.1, 0.13, 0], [-0.16, 0.13, 0]], 0.01, {n: 6}), {...RICH})
  // its name on a plate
  const p = {at: [0.0, 0.085, 0.2], turn: [-0.5, 0, 0]}
  put('enamel', slab([[-0.29, -0.055], [0.29, -0.055], [0.29, 0.055], [-0.29, 0.055]], 0.02, 0.005), {...p, smooth: 0, ...BLACK, a: '#1a1040'})
  put('brass', lettering('MOTERAY', 0.068, 0.01, {thick: 0.25, thin: 0.13}).geo.translate(0, -0.034, 0.021), {...p, smooth: 0, ...RICH})
}
const ORB = [2.0, 1.72, -10.78]
/** Rings around a rose crystal: how the house explains harmony to children. */
function orrery(s) {
  for (let i = 0; i < 3; i++) s.part('orbit' + i)
  s.add('brass', turned([[0.16, 0], [0.17, 0.03], [0.1, 0.06], [0.03, 0.1], [0.024, 0.46], [0.05, 0.5], [0.02, 0.54], [0.014, 0.75]], 18), {at: [ORB[0], H, ORB[2]], smooth: 35, ...RICH})
  const loop = (r, tilt, into, w = 0.014) => s.add('brass', new T.TorusGeometry(r, w, 6, 64).rotateX(PI / 2 + tilt).translate(...ORB), {into, smooth: 50, ...RICH})
  loop(0.72, 0.1, 'orbit0')
  loop(0.5, 0.75, 'orbit1', 0.016)
  loop(0.34, -0.5, 'orbit2', 0.01)
  s.add('crystal', gem(0.095, 0.17, 0.2, 6, 0.16), {into: 'orbit2', at: ORB, ...cry('rose', 1.5)})
  s.add('crystal', gem(0.045, 0.08, 0.09, 6, 0.05), {into: 'orbit0', at: [ORB[0] - 0.72, ORB[1], ORB[2]], ...cry('violet', 1.4)})
  s.add('lamp', ball(0.04, 2), {into: 'orbit1', at: [ORB[0] + 0.5, ORB[1], ORB[2]], smooth: 60, a: '#ffc060', c: '#fff4d0', k: [1.3]})
  s.add('brass', ball(0.03, 1), {into: 'orbit0', at: [ORB[0] + 0.51, ORB[1] - 0.05, ORB[2] + 0.51], smooth: 60, ...RICH})
  for (let i = 0; i < 12; i++) s.add('lamp', ball(0.006 + 0.005 * some(i), 0), {into: 'orbit' + (i % 3), at: [ORB[0] + (some(i + 3) - 0.5) * 1.3, ORB[1] + (some(i + 9) - 0.5) * 0.6, ORB[2] + (some(i + 15) - 0.5) * 0.8], a: '#fff0c0', c: '#ffffff', k: [1.1]})
}
