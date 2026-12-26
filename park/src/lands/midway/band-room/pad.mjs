// The button pad on its easel: fifteen lit keys, a green cross and a stick.
import {Set3, T, V, block, turned, tube, slab, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OAK, BLACK, NAVY, RED, COPPER} from './looks.mjs'
import {FLOOR, cut, rivet, toward} from './parts.mjs'

export const ready = true
const {at, wide} = cut(60, 400, 3), Z = -4.62
export function build() {
  const s = new Set3('pad'), c = at(1688, 665, Z), k = wide(100, 1688, 665, Z) / 100, W = 470 * k, H = 372 * k
  const M = new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(-0.3, 0.06, -0.012)), V(1, 1, 1)), o = {matrix: M}
  s.add('wood', block(W, H, 0.06, 0.012), {...o, along: 'x', ...OAK, a: '#7a4028'})
  for (const d of [-1, 1]) {
    s.add('wood', block(0.045, H + 0.03, 0.1, 0.012), {...o, at: [d * (W / 2 - 0.01), 0, 0.01], along: 'y', ...OAK})
    s.add('wood', block(W + 0.05, 0.045, 0.1, 0.012), {...o, at: [0, d * (H / 2), 0.01], along: 'x', ...OAK})
    for (const e of [-1, 1]) {
      s.add('brass', block(0.085, 0.085, 0.112, 0.014), {...o, at: [d * (W / 2 - 0.005), e * (H / 2), 0.012], ...GOLD})
      s.add('brass', rivet(0.018), {...o, at: [d * (W / 2 - 0.005), e * (H / 2), 0.068], ...RICH})
    }
  }
  // the ledge below, with cast corners
  s.add('wood', block(W + 0.14, 0.1, 0.16, 0.016), {...o, at: [0, -H / 2 - 0.045, 0.045], along: 'x', ...OAK, a: '#8a5034'})
  for (const d of [-1, 1]) {
    s.add('brass', block(0.11, 0.115, 0.175, 0.016), {...o, at: [d * (W / 2 + 0.03), -H / 2 - 0.045, 0.045], ...GOLD})
    s.add('brass', rivet(0.026), {...o, at: [d * (W / 2 + 0.03), -H / 2 - 0.045, 0.132], ...RICH})
  }
  s.add('brass', rivet(0.024), {...o, at: [0, -H / 2 - 0.045, 0.125], ...RICH})
  // keys in a dark tray
  const w = W * 0.86, h = H * 0.44, y0 = H * 0.235
  s.add('enamel', block(w, h, 0.03, 0.01), {...o, at: [0, y0, 0.03], ...BLACK})
  s.add('brass', slab([[-w / 2 - 0.012, -h / 2 - 0.012], [w / 2 + 0.012, -h / 2 - 0.012], [w / 2 + 0.012, h / 2 + 0.012], [-w / 2 - 0.012, h / 2 + 0.012]], 0.02, 0.005, {holes: [[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]]}), {...o, at: [0, y0, 0.032], ...COPPER})
  const COLOR = [['#46283c', '#ff9440', '#46283c', '#46283c', '#ffb42c'], ['#6a2c5c', '#ff5c8c', '#f03c9c', '#7a1c50', '#ff9c34'], ['#3cc4f4', '#30b8f0', '#46c8f8', '#3cbcf4', '#4a9cc8']]
  s.part('beatA')
  s.part('beatB')
  COLOR.forEach((row, j) => row.forEach((a, i) => {
    const p = [(i - 2) * w * 0.19, y0 - (j - 1) * h * 0.305, 0.05], lit = !/^#(4|6|7)/.test(a) || a === '#46c8f8'
    s.add('lamp', block(w * 0.17, h * 0.265, 0.026, 0.007), {...o, at: p, a, c: lit ? '#ffffff' : a, k: [lit ? 0.42 : 0.2], ...(lit && (i + j) % 2 ? {into: 'beatA'} : lit ? {into: 'beatB'} : {})})
  }))
  // the cross and the stick
  const q = 0.036, l = 0.105, X = [[-q, -l], [q, -l], [q, -q], [l, -q], [l, q], [q, q], [q, l], [-q, l], [-q, q], [-l, q], [-l, -q], [-q, -q]].map(([x, y]) => [x * 1.05, y * 1.05])
  s.add('lamp', slab(X, 0.05, 0.012), {...o, at: [-0.185, -H * 0.24, 0.028], a: '#7ad81c', c: '#c8ff50', k: [0.42]})
  const u = [0.27, -H * 0.235, 0.03]
  s.add('enamel', turned([[0.118, 0], [0.118, 0.02], [0.09, 0.045], [0.03, 0.06], [0, 0.06]], 24).rotateX(PI / 2), {...o, at: u, smooth: 30, ...NAVY, a: '#2c4ca8'})
  s.add('steel', turned([[0.122, 0], [0.126, 0.01], [0.118, 0.022]], 24).rotateX(PI / 2), {...o, at: u, smooth: 30, a: '#b8b4c0', b: '#4a4650'})
  const a = V(u[0], u[1], u[2] + 0.04).applyMatrix4(M).toArray(), b = at(1850, 652, -5.3 + 0.88)
  s.add('brass', ball(0.036, 2), {at: a, smooth: 60, ...RICH})
  s.add('brass', tube([a, b], 0.015, {n: 8, straight: true}), {smooth: 40, ...GOLD})
  s.add('brass', ball(0.034, 2), {at: b, smooth: 60, ...RICH})
  // three legs
  for (const [p, e, z] of [[[1570, 890], [1462, 1100], 0.16], [[1810, 890], [1872, 1100], 0.16], [[1685, 880], [1685, 1040], -0.5]]) {
    const f = at(...e, Z + z), g = at(...p, Z + 0.0)
    f[1] = FLOOR + 0.03
    const m = toward(f, g), L = V(f).distanceTo(V(g))
    s.add('wood', block(0.07, L, 0.055, 0.01), {matrix: m, at: [0, L / 2, 0], along: 'y', ...OAK, a: '#a0683c'})
    s.add('brass', block(0.088, 0.085, 0.075, 0.014), {matrix: m, at: [0, 0.02, 0], ...GOLD})
    s.add('brass', block(0.084, 0.05, 0.07, 0.012), {matrix: m, at: [0, L * 0.8, 0], ...GOLD})
  }
  const group = s.finish(), A = group.getObjectByName('beatA'), B = group.getObjectByName('beatB'), n = V(0, 0, 1).applyMatrix4(new T.Matrix4().extractRotation(M))
  return {group, tick: t => { const q = Math.max(0, Math.sin(t * 3.8)) ** 6, r = Math.max(0, -Math.sin(t * 3.8)) ** 6; A.position.copy(n).multiplyScalar(-0.012 * q); B.position.copy(n).multiplyScalar(-0.012 * r) }}
}
