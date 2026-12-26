// The far end of the den: the long rack under a quilted wall with a cloud window in it, and the moon door on the right.
import {Set3, T, slab, turned, tube, ball, block, PI} from '../../../style/pbr/kit.mjs'
import {RICH, ROPE, OAK, WINE, GLOW} from './looks.mjs'
import {EAST, BACK, some, star, softStar, crescent} from './parts.mjs'
import {rack, cloud} from './racks.mjs'
import {quilt} from './shell.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('back')
  rack(s, [-7.2, -17.43], [4.42, -17.43], 0.62, 1.95, [0.085, 0.53, 0.98, 1.43])
  for (let i = 1; i < 8; i++) s.add('wood', block(0.05, 1.9, 0.05, 0.01), {at: [-7.2 + i * 1.4525, 0.95, -17.42], along: 'y', a: '#80503a', b: '#35201a', c: '#b0785c'})
  quilt(s, new T.Matrix4().makeTranslation(-8.4, 0, BACK), 13.75, 1.75, 5.75, 0.7, 5)
  quilt(s, new T.Matrix4().makeRotationY(-PI / 2).setPosition(EAST - 0.2, 0, BACK), 1.85, 0.12, 5.75, 0.62, 7)
  window_(s, -4.7)
  window_(s, 1.6, 0.62)
  for (let i = 0; i < 6; i++) cloud(s, [-1.7 + i * 0.98 + (i > 1 ? 0.6 : 0), 1.98, -17.75], 0.26 + 0.05 * some(i), i)
  door(s)
  return {group: s.finish()}
}
/** A round-topped window with night behind it: a cloud of brass in a ring, small lamps on cords. */
function window_(s, x, k = 1) {
  const q = o => ({...o, matrix: new T.Matrix4().makeScale(k, k, 1).setPosition(x, 1.98, BACK)}), R = 1.75, H = 2.1
  const arc = (r, n = 34) => Array.from({length: n + 1}, (_, i) => { const a = (i / n) * PI; return [R * r * cos(a), H * r * sin(a)] })
  s.add('velvet', slab([...arc(1)], 0.04, 0.004), q({at: [0, 0, 0.12], a: '#2a2350', b: '#100c26', c: '#5c5494', k: [0.6]}))
  s.add('wood', slab([...arc(1.12), ...arc(0.96).reverse()], 0.24, 0.02), q({at: [0, 0, 0.1], along: 'y', ...WINE, a: '#8a4a50'}))
  s.add('brass', tube(arc(1.04).map(([a, b]) => [a, b, 0.35]), 0.026, {n: 7, steps: 90}), q({smooth: 50, ...RICH}))
  s.add('wood', tube(arc(1.13).map(([a, b]) => [a, b, 0.3]), 0.045, {n: 8, steps: 90}), q({smooth: 50, ...OAK}))
  for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * PI; s.add('brass', star(0.07, 0.03, 0.014), q({at: [R * 1.085 * cos(a), H * 1.085 * sin(a), 0.35], ...RICH})) }
  // the ring with the cloud
  s.add('brass', new T.TorusGeometry(0.62, 0.045, 8, 48), q({at: [0, 1.12, 0.24], smooth: 50, ...RICH}))
  s.add('velvet', turned([[0.6, 0], [0.6, 0.03], [0, 0.04]], 36).rotateX(PI / 2), q({at: [0, 1.12, 0.17], smooth: 30, a: '#40305c', b: '#1c1230', c: '#7c68a4', k: [0.6]}))
  for (const [a, b, r] of [[0, 0.08, 0.2], [-0.21, -0.02, 0.15], [0.22, -0.03, 0.14], [0, -0.06, 0.16]]) s.add('brass', ball(r, 3).scale(1, 1, 0.4), q({at: [a, 1.1 + b, 0.24], smooth: 60, ...RICH, a: '#f0c070'}))
  for (let i = 0; i < 30; i++) { const a = some(i, 61) * PI, r = 0.45 + 0.48 * some(i, 63); s.add('brass', star(0.02 + 0.03 * some(i, 64), 0.012, 0.004), q({at: [R * r * cos(a), H * r * sin(a), 0.165], ...RICH})) }
  for (const [a, y, r] of [[-1.2, 0.85, 0.1], [1.15, 0.95, 0.1], [-0.95, 0.42, 0.07], [0.92, 0.5, 0.07]]) { s.add('lamp', softStar(r * 1.5), q({at: [a, y, 0.27], smooth: 60, ...GLOW, a: '#ffc860', k: [0.75]})); s.add('rope', tube([[a, y + r, 0.27], [a, H * Math.sqrt(Math.max(0, 1 - (a / R) ** 2)) * 0.96, 0.27]], 0.007, {n: 4, straight: true}), q({...ROPE})) }
}
/** The moon door: a round opening in midnight velvet. Its middle lies at z -14, 1.25 m up. */
function door(s) {
  const C = [-14.0, 1.28], R = 1.6, x = 4.97, m = new T.Matrix4().makeRotationY(-PI / 2).setPosition(x, 0, C[0]), q = o => ({matrix: m, ...o}) // u runs to the front of the den
  const a0 = -0.93, arc = (r, n = 44) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (i / n) * (PI - 2 * a0); return [R * r * cos(a), C[1] + R * r * sin(a)] })
  const L = -2.25, F = 1.98, hole = arc(1.0)
  s.add('velvet', slab([[L, 0], [hole[44][0], 0.0], ...hole.slice().reverse(), [hole[0][0], 0.0], [F, 0], [F, 5.75], [L, 5.75]], 0.06, 0.004), q({at: [0, 0, -0.04], a: '#40306c', b: '#1a1238', c: '#7c6cb4', k: [0.7]}))
  s.add('wood', tube(arc(1.02).map(([u, y]) => [u, y, 0.05]), 0.12, {n: 12, steps: 110}), q({smooth: 50, ...OAK, a: '#b07c44'}))
  s.add('rope', tube(arc(1.105).map(([u, y]) => [u, y, 0.06]), 0.04, {n: 8, steps: 130}), q({smooth: 50, ...ROPE}))
  s.add('brass', tube(arc(0.99).map(([u, y]) => [u, y, 0.165]), 0.016, {n: 6, steps: 110}), q({smooth: 50, ...RICH}))
  s.add('lamp', tube(arc(1.19).map(([u, y]) => [u, y, 0.03]), 0.014, {n: 5, steps: 110}), q({...GLOW, k: [0.5]}))
  for (let i = 0; i < 13; i++) { const [u, y] = arc(1.02, 12)[i]; s.add('brass', star(0.075, 0.033, 0.02), q({at: [u, y, 0.165], ...RICH})) }
  for (let i = 0; i < 26; i++) { const u = L + 0.2 + (F - L - 0.4) * some(i, 71), y = 0.4 + 5 * some(i, 73); if (Math.hypot(u, y - C[1]) > R * 1.3) s.add('brass', star(0.05 + 0.06 * some(i, 75), 0.025, 0.008, i % 3 ? 5 : 4), q({at: [u, y, 0.022], turn: [0, 0, some(i, 77)], ...RICH})) }
  // over the door a crescent with a star in its arm; small lamps in the opening
  s.add('brass', crescent(0.42, 0.14), q({at: [0.05, 3.62, 0.08], turn: [0, 0, 0.35], smooth: 30, ...RICH, a: '#f0c060'}))
  s.add('lamp', softStar(0.17), q({at: [0.28, 3.62, 0.12], smooth: 60, ...GLOW, a: '#ffc860', k: [0.7]}))
  const hue = ['#ffd890', '#f0b0d0', '#a8dcd0']
  for (let i = 0; i < 7; i++) { const u = -0.9 + i * 0.3, top = C[1] + Math.sqrt(R * R - u * u) - 0.1, d = 0.2 + 0.16 * some(i, 81); s.add('rope', tube([[u, top, 0], [u, top - d, 0]], 0.005, {n: 4, straight: true}), q({...ROPE})); s.add('lamp', turned([[0.0, -0.13], [0.06, -0.12], [0.055, -0.06], [0.035, -0.02], [0, 0]], 12), q({at: [u, top - d, 0], smooth: 40, a: hue[i % 3], c: '#fff8f0', k: [0.55]})) }
  // clouds hold the foot of the ring; a basket of yarn for those who wait
  for (const [z, x1, r, i] of [[C[0] - 1.62, 4.72, 0.3, 1], [C[0] - 1.42, 4.6, 0.2, 3], [C[0] + 1.62, 4.72, 0.3, 5], [C[0] + 1.45, 4.58, 0.19, 7]]) cloud(s, [x1, 0, z], r, i)
}
