// Floor and walls: cut stone in large slabs, the seam that plays between two lines of brass, and the long wall in lilac stone.
import {Set3, T, V, block, slab, tube, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, MARBLE, LILAC, DUSK} from './looks.mjs'
import {WEST, ray, rivet, cells} from './parts.mjs'

export const ready = true
const {sin} = Math
const some = (i, j = 0) => { const v = sin(i * 127.1 + j * 311.7 + 1.9) * 43758.5; return v - Math.floor(v) }
/** Where the floor of the Choir ends. */
export const FLOOR = [-4.9, -11.4, 4.4, 4.4]
/** The middle of the seam that plays (choir-conductor-and-weaver.mjs draws and plays it). */
const SEAM = [[-35.4, 38.2], [-33.6, 38.3], [-31.4, 38.5], [-29.4, 39.9], [-28.1, 42.4], [-28.9, 45], [-28.6, 48.2], [-30.8, 50.2], [-33.2, 49], [-33.4, 46.2], [-35.4, 44.6]].map(([x, n]) => [x + 30.5, 0, 40.5 - n])

export function build() {
  const s = new Set3('shell')
  floor(s)
  wall(s)
  rest(s)
  return {group: s.finish()}
}
function floor(s) {
  const seeds = [], [x0, z0, x1, z1] = FLOOR
  for (let j = 0; j < 15; j++) for (let i = 0; i < 9; i++) seeds.push([x0 + ((i + 0.5 + (j % 2) * 0.4 + (some(i, j) - 0.5) * 0.7) / 9) * (x1 - x0), z0 + ((j + 0.5 + (some(j, i + 40) - 0.5) * 0.7) / 15) * (z1 - z0)])
  const tone = ['#665670', '#746478', '#5a4c68', '#7c6a74', '#62526c', '#544862']
  s.add('stone', block(x1 - x0, 0.01, z1 - z0, 0.001), {at: [(x0 + x1) / 2, -0.001, (z0 + z1) / 2], a: '#6a5468', b: '#3a2a3c', c: '#8a7488', rough: 0.4})
  cells(seeds, FLOOR).forEach((cell, i) => {
    const mx = cell.reduce((a, p) => a + p[0], 0) / cell.length, mz = cell.reduce((a, p) => a + p[1], 0) / cell.length,
      small = cell.map(([x, z]) => { const d = Math.hypot(x - mx, z - mz) || 1; return [x - ((x - mx) / d) * 0.009, z - ((z - mz) / d) * 0.009] })
    s.add('stone', slab(small.map(([x, z]) => [x, -z]), 0.006, 0.0015).rotateX(-PI / 2), {at: [0, 0.0025, 0], a: tone[i % 6], b: '#443650', c: '#b8a0b0', coat: 1, rough: 0.16, wear: 0.15})
  })
  // two lines of brass hold the seam
  const c = new T.CatmullRomCurve3(SEAM.map(p => V(p))), n = 130, at = c.getSpacedPoints(n)
  for (const d of [-1, 1]) {
    const pos = [], side = i => { const t = at[Math.min(n, i + 1)].clone().sub(at[Math.max(0, i - 1)]).normalize(); return V(-t.z, 0, t.x) }
    const p = (i, w, y) => { const q = at[i].clone().addScaledVector(side(i), d * w); return [Math.max(-4.9, q.x), y, q.z] }
    for (let i = 0; i < n; i++) for (const [a, b, ya, yb] of [[0.115, 0.122, 0.013, 0.0165], [0.122, 0.142, 0.0165, 0.0165], [0.142, 0.15, 0.0165, 0.008]]) {
      const q = [p(i, a, ya), p(i, b, yb), p(i + 1, b, yb), p(i + 1, a, ya)]
      for (const k of d > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) pos.push(...q[k])
    }
    s.add('brass', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...RICH, wear: 0.5})
  }
}
/** The long wall. It is drawn from the front: u runs along the wall away from the entrance, then it is turned to stand on the left. */
function wall(s) {
  const Z0 = -2.05, Z1 = -11.5, L = Z0 - Z1, turn = new T.Matrix4().makeRotationY(PI / 2).setPosition(WEST - 0.06, 0, Z0),
    put = (k, g, u, y, d, o) => s.add(k, g, {matrix: turn, at: [u, y, d], ...o}) // u, height, how far it stands out
  const slabs = (y0, y1, look, w) => { const n = Math.round(L / w); for (let i = 0; i < n; i++) put('stone', block(L / n - 0.008, y1 - y0 - 0.008, 0.06, 0.008), ((i + 0.5) * L) / n, (y0 + y1) / 2, -0.03, {...look, a: [look.a, '#6a5478', '#524060'][(i * 5) % 3]}) }
  slabs(0.3, 1.9, DUSK, 1.6)
  slabs(1.9, 3.74, DUSK, 1.6)
  slabs(3.96, 5.72, DUSK, 1.9)
  put('stone', block(L, 0.3, 0.14, 0.02), L / 2, 0.15, 0.03, {...LILAC})
  put('brass', block(L, 0.03, 0.05, 0.01), L / 2, 0.31, 0.06, {...GOLD})
  // the ledge between the arches and the panels
  put('stone', block(L, 0.17, 0.2, 0.03), L / 2, 3.85, 0.05, {...LILAC, a: '#a48cac'})
  put('stone', block(L, 0.07, 0.28, 0.02), L / 2, 3.965, 0.07, {...MARBLE, a: '#b8a0bc'})
  put('brass', block(L, 0.035, 0.05, 0.012), L / 2, 3.75, 0.09, {...GOLD})
  put('stone', block(L, 0.2, 0.2, 0.03), L / 2, 5.66, 0.05, {...LILAC})
  put('brass', block(L, 0.035, 0.05, 0.012), L / 2, 5.55, 0.1, {...GOLD})
  // six arches on slim posts, cut from the same stone
  const N = 6, w = L / N, h = w / 2 - 0.09
  for (let i = 0; i < N; i++) {
    const m = (i + 0.5) * w, top = r => [[-1, 2.5], [-0.98, 2.78], [-0.78, 3.0], [-0.5, 3.06], [-0.42, 3.2], [-0.2, 3.36], [0, 3.42], [0.2, 3.36], [0.42, 3.2], [0.5, 3.06], [0.78, 3.0], [0.98, 2.78], [1, 2.5]].map(([x, y]) => [x * r, y + (r - h) * 0.9])
    const frame = (a, b) => slab([[-a, 0.32], ...top(a), [a, 0.32], [b, 0.32], ...top(b).reverse(), [-b, 0.32]].reverse(), 0.085, 0.016)
    put('stone', frame(h + 0.05, h - 0.075), m, 0, 0, {...LILAC, a: '#a48eac', c: '#d0bcd0'})
    put('brass', frame(h - 0.075, h - 0.095), m, 0, 0.012, {...GOLD})
    // the sign of the Choir, with a plumb that hangs still
    put('brass', ray(0.24, 0.12), m, 2.62, 0.03, {...RICH})
    put('brass', tube([[0, 0, 0], [0, -0.62, 0]], q => 0.008 + 0.006 * sin(q * PI), {n: 6}), m, 2.42, 0.035, {...GOLD})
    put('brass', rivet(0.035), m, 1.79, 0.035, {...RICH})
    if (i) for (const y of [0.45, 3.2]) put('brass', rivet(0.026), i * w, y, 0.09, {...OLD_GOLD})
  }
  // panels above, corners cut in, each with its star
  for (let i = 0; i < 5; i++) {
    const W = L / 5, m = (i + 0.5) * W, a = W / 2 - 0.16, b = 0.6, q = 0.14, line = k => [[-a + k, -b + k + q], [-a + k + q, -b + k + q], [-a + k + q, -b + k], [a - k - q, -b + k], [a - k - q, -b + k + q], [a - k, -b + k + q], [a - k, b - k - q], [a - k - q, b - k - q], [a - k - q, b - k], [-a + k + q, b - k], [-a + k + q, b - k - q], [-a + k, b - k - q]]
    put('brass', slab(line(0), 0.05, 0.012, {holes: [line(0.045)]}), m, 4.78, 0, {...GOLD})
    put('stone', slab(line(0.045), 0.02, 0.004), m, 4.78, 0, {...DUSK, a: '#3e2e50'})
    put('brass', ray(0.27, 0.12), m, 4.78, 0.03, {...RICH, a: '#c89858'})
  }
}
/** The corner behind the glass case, the beam over the back wall, and the night above the shelves on the right with its few near stars. */
function rest(s) {
  for (const [y0, y1] of [[0.3, 1.9], [1.9, 3.74], [3.96, 5.6]]) s.add('stone', block(1.34, y1 - y0 - 0.008, 0.06, 0.008), {at: [-4.25, (y0 + y1) / 2, -11.27], ...DUSK, a: '#524060'})
  s.add('stone', block(1.34, 0.3, 0.14, 0.02), {at: [-4.25, 0.15, -11.24], ...LILAC})
  s.add('stone', block(1.34, 0.24, 0.2, 0.03), {at: [-4.25, 3.87, -11.22], ...LILAC, a: '#a48cac'})
  s.add('brass', block(1.34, 0.035, 0.05, 0.012), {at: [-4.25, 3.75, -11.12], ...GOLD})
  s.add('stone', block(9.3, 0.42, 0.3, 0.03), {at: [-0.25, 5.76, -11.2], ...LILAC, a: '#7a688c'})
  s.add('brass', block(9.3, 0.04, 0.05, 0.012), {at: [-0.25, 5.57, -11.04], ...GOLD})
  s.add('stone', block(0.03, 2.1, 9.2, 0.004), {at: [4.46, 5.0, -3.6], a: '#241a4a', b: '#0e0a24', c: '#3a2c6c', rough: 0.9})
  for (let i = 0; i < 26; i++) s.add('lamp', new T.OctahedronGeometry(0.008 + 0.012 * some(i, 3) ** 3), {at: [4.43, 4.2 + 1.7 * some(i, 1), -7.9 + 8.4 * some(i, 2)], a: '#cfc0ff', c: '#ffffff', k: [1.0]})
}
