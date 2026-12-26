// Where the den keeps its goods: two arches of the plush library on the right, the wooden rack before them, the long counter behind the throne.
import {Set3, T, slab, turned, tube, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, WINE, WALNUT, OAK, GLOW, CREAM, PATCH} from './looks.mjs'
import {EAST, some, star, warpBall, crescent, stitches, tassel} from './parts.mjs'
import {plush} from './plush.mjs'

export const ready = true
const {sin, cos} = Math
const CASE = {...WINE, a: '#7a3a48', b: '#30121c', c: '#b06c78'}, RACK = {...WALNUT, a: '#80503a', b: '#35201a', c: '#b0785c'}

export function build() {
  const s = new Set3('racks')
  // the wall on the right, u runs from the back to the front
  const wall = new T.Matrix4().makeRotationY(-PI / 2).setPosition(EAST - 0.06, 0, -8.04)
  arch(s, wall, 0, 2.0, 2.98, 0)
  arch(s, wall, -2.98, 0.9, 2.3, 1)
  rack(s, [4.27, -5.19], [4.27, -3.13], 0.66, 1.29, [0.085, 0.485, 0.885])
  counter(s)
  return {group: s.finish()}
}
/** A deep round-topped case with two rows of plush. u0 its middle, w half its width, y1 the top of the arch. */
function arch(s, M, u0, w, y1, kind) {
  const m = M.clone().multiply(new T.Matrix4().makeTranslation(u0, 0, 0)), q = o => ({matrix: m, ...o}), spring = y1 - w * 0.62
  const outline = (k, up = 0) => { const p = [[-w * k, 0.06], [w * k, 0.06]]; for (let i = 0; i <= 26; i++) { const a = (i / 26) * PI; p.push([w * k * cos(a), spring + (y1 - spring + up) * sin(a) * (k > 1 ? 1.03 : 1)]) } return p }
  // the hollow, dark and lined with cloth of stars
  s.add('velvet', slab(outline(0.98), 0.03, 0.004), q({at: [0, 0, -0.06], a: '#442050', b: '#1c0a26', c: '#7c4c90', k: [0.6]}))
  for (let i = 0; i < 16 * w; i++) { const u = (some(i, 3 + kind) * 2 - 1) * w * 0.85, y = 1.3 + some(i, 6) * (y1 - 1.45); if ((u / w) ** 2 + Math.max(0, (y - spring) / (y1 - spring)) ** 2 < 0.8) s.add('brass', star(0.03 + 0.02 * some(i, 8), 0.014, 0.004), q({at: [u, y, -0.028], ...RICH})) }
  // posts and bow: a wide board, a gold bead inside, stitched leather outside
  const ring = (k, up, z, r, look, kindOf = 'wood') => s.add(kindOf, tube([[w * k, 0.05], ...outline(k, up).slice(2), [-w * k, 0.05]].map(([x, y]) => [x, y, z]), r, {n: 8, steps: 90}), q({smooth: 40, ...look}))
  const outer = outline(1.09, 0.12), inner = outline(0.985, 0.0).reverse()
  s.add('wood', slab([[w * 1.09, 0], ...outer.slice(2), [-w * 1.09, 0], [-w * 0.985, 0], ...inner.slice(0, -2).map(([x, y]) => [x, y]), [w * 0.985, 0]], 0.36, 0.015), q({at: [0, 0, -0.05], along: 'y', ...CASE}))
  ring(1.04, 0.06, 0.325, 0.022, RICH, 'brass')
  ring(1.085, 0.115, 0.3, 0.03, OAK)
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * PI; s.add('brass', star(0.05, 0.022, 0.012), q({at: [w * 1.04 * cos(a), spring + (y1 + 0.06 - spring) * sin(a) * 1.03, 0.345], ...RICH})) }
  // boards with a gold lip, a warm light under each, little arches of brass at the corners
  for (const y of [0.58, 1.37]) {
    s.add('wood', block(w * 1.96, 0.05, 0.34, 0.01), q({at: [0, y - 0.025, 0.12], along: 'x', ...CASE, a: '#94505a'}))
    s.add('brass', block(w * 1.95, 0.02, 0.012, 0.004), q({at: [0, y - 0.015, 0.296], ...RICH}))
    s.add('lamp', block(w * 1.7, 0.012, 0.03, 0.004), q({at: [0, y - 0.058, 0.22], ...GLOW, k: [0.6]}))
    stitches(s, [[-w * 0.96, y - 0.036, 0.295], [w * 0.96, y - 0.036, 0.295]].map(p => new T.Vector3(...p).applyMatrix4(m).toArray()), {step: 0.07, r: 0.004})
  }
  // drawers at the foot
  const n = kind ? 2 : 4
  for (let i = 0; i < n; i++) {
    const c = w * 0.96 * ((2 * i + 1) / n - 1), h = (w * 0.96) / n - 0.025
    s.add('wood', block(2 * h, 0.4, 0.05, 0.014), q({at: [c, 0.29, 0.25], along: 'x', ...CASE, a: ['#5c4a80', '#8a5040', '#3c6c68', '#7c4468'][i % 4]}))
    s.add('brass', tube([[c - 0.1, 0.32, 0.275], [c - 0.08, 0.27, 0.31], [c + 0.08, 0.27, 0.31], [c + 0.1, 0.32, 0.275]], 0.012, {n: 6}), q({smooth: 50, ...RICH}))
    s.add('brass', star(0.045, 0.02, 0.01), q({at: [c, 0.4, 0.276], ...RICH}))
  }
  // who lives here, each on a cushion of its own
  const row = kind ? [[-0.42, 0.42], [-0.42, 0.42]] : [[-1.36, -0.46, 0.46, 1.36], [-1.36, -0.46, 0.46, 1.36]]
  row.forEach((us, r) => us.forEach((u, i) => {
    const y = r ? 1.37 : 0.58, k = kind * 8 + r * 4 + i, o = {matrix: m.clone().multiply(new T.Matrix4().makeTranslation(u, y, 0.12))}, look = PATCH[(k * 2 + 1) % 7]
    if (r) { s.add('velvet', turned([[0.2, 0], [0.24, 0.03], [0.2, 0.07], [0, 0.06]], 22), {...o, smooth: 50, ...look, k: [0.6]}); s.add('rope', new T.TorusGeometry(0.236, 0.01, 5, 30).rotateX(PI / 2), {...o, at: [0, 0.033, 0], smooth: 50, ...CREAM}) }
    else { // a nest of ribbons
      s.add('cloth', turned([[0.13, 0], [0.24, 0.05], [0.28, 0.12], [0.25, 0.13], [0.16, 0.09], [0, 0.07]], 22), {...o, smooth: 50, ...look})
      for (let j = 0; j < 14; j++) { const a = (j / 14) * TAU; s.add('cloth', tube([[0.16 * cos(a), 0.012, 0.16 * sin(a)], [0.27 * cos(a + 0.2), 0.08, 0.27 * sin(a + 0.2)], [0.262 * cos(a + 0.35), 0.135, 0.262 * sin(a + 0.35)]], 0.012, {n: 5, steps: 6}), {...o, smooth: 50, ...(j % 2 ? CREAM : look)}) }
    }
    plush(s, {matrix: o.matrix.clone().multiply(new T.Matrix4().makeTranslation(0, r ? 0.06 : 0.08, 0))}, k, kind ? 0.22 : 0.265)
  }))
  // on top: a moon on the bow, glass globes in the high middle of the big one
  s.add('brass', crescent(0.26, 0.09), q({at: [kind ? 0 : -w * 0.62, y1 + (kind ? 0.42 : 0.16), 0.2], turn: [0, 0, 0.5], smooth: 30, ...RICH, a: '#f0c060'}))
  if (!kind) for (const u of [-0.92, 0, 0.92]) {
    s.add('brass', turned([[0.09, 0], [0.1, 0.02], [0.04, 0.04], [0.05, 0.06], [0, 0.06]], 16), q({at: [u, 2.19, 0.1], smooth: 40, ...RICH}))
    s.add('lamp', ball(0.1, 3), q({at: [u, 2.34, 0.1], smooth: 60, a: '#e8c8f8', c: '#fff4ff', k: [0.45]}))
    s.add('wood', block(0.36, 0.03, 0.24, 0.008), q({at: [u, 2.175, 0.08], along: 'x', ...CASE}))
    s.add('brass', tube([[u, 2.16, 0.18], [u, 2.08, 0.14], [u, 2.06, 0.0]], 0.014, {n: 6}), q({smooth: 50, ...GOLD}))
  }
}
/** An open rack of dark wood. a → b along its open front, seen with a on the left; deep: into the wall. The goods stand on it already. */
export function rack(s, [ax, az], [bx, bz], deep, top, boards, open = false) {
  const L = Math.hypot(bx - ax, bz - az), m = new T.Matrix4().makeRotationY(Math.atan2(-(bz - az), bx - ax)).setPosition(ax, 0, az), q = o => ({matrix: m, ...o})
  for (const y of boards) { s.add('wood', block(L, 0.045, deep, 0.008), q({at: [L / 2, y - 0.0225, -deep / 2], along: 'x', ...RACK})); s.add('brass', block(L - 0.06, 0.02, 0.012, 0.004), q({at: [L / 2, y - 0.022, 0.006], ...RICH})) }
  s.add('wood', block(L + 0.14, 0.05, deep + 0.1, 0.014), q({at: [L / 2, top + 0.0, -deep / 2], along: 'x', ...RACK, a: '#94604a'}))
  s.add('wood', block(L - 0.04, top, 0.02, 0.004), q({at: [L / 2, top / 2, open ? -deep / 2 : -deep + 0.012], along: 'y', ...RACK, a: '#4c3040'}))
  for (const x of [0, L]) for (const z of [0, -deep]) {
    s.add('wood', block(0.07, top, 0.07, 0.012), q({at: [x, top / 2, z], along: 'y', ...RACK}))
    if (z === 0) { s.add('brass', turned([[0.05, 0], [0.055, 0.02], [0.04, 0.045], [0, 0.05]], 14), q({at: [x, top + 0.025, z], smooth: 40, ...RICH})); s.add('brass', star(0.034, 0.015, 0.008), q({at: [x, top * 0.94, 0.036], ...RICH})) }
  }
}
function counter(s) {
  rack(s, [-5.49, -8.43], [2.49, -8.43], 0.94, 1.262, [0.085, 0.44, 0.785, 1.085], true)
  for (const x of [-3.63, -2.13, -0.6, 0.94]) { s.add('wood', block(0.05, 1.22, 0.05, 0.01), {at: [x, 0.62, -8.42], along: 'y', ...RACK}); s.add('brass', star(0.034, 0.015, 0.008), {at: [x, 1.17, -8.392], ...RICH}) }
  // books in the low row under the top and in the gap below it
  const cover = [['#7a3448', '#34101c', '#c07088'], ['#3c6c74', '#163036', '#88b8c0'], ['#8a6434', '#3e2810', '#d4b078'], ['#5c4884', '#261a40', '#a090cc'], ['#a05c3c', '#4a2414', '#e0a07c'], ['#4c7050', '#1e3422', '#98c09c']]
  const shelf = (x0, x1, y, h, seed) => { for (let x = x0, i = seed; x < x1; i++) {
    const w = 0.035 + 0.035 * some(i), tall = h * (0.78 + 0.22 * some(i, 3)), [a, b, c] = cover[Math.floor(some(i, 5) * 6)]
    if (some(i, 8) < 0.12) { x += 0.07; continue }
    s.add('cloth', block(w, tall, 0.2, 0.008), {at: [x + w / 2, y + tall / 2, -8.56 - 0.03 * some(i, 6)], a, b, c}); s.add('brass', block(w * 0.8, 0.008, 0.004, 0.001), {at: [x + w / 2, y + tall * 0.78, -8.458 - 0.03 * some(i, 6)], ...RICH}); if (some(i, 7) > 0.5) s.add('brass', star(w * 0.3, w * 0.13, 0.004), {at: [x + w / 2, y + tall * 0.45, -8.459 - 0.03 * some(i, 6)], ...RICH})
    x += w + 0.004
  } }
  for (const [a, b] of [[-5.4, -3.7], [-3.55, -2.2], [-2.05, -0.68], [-0.52, 0.86], [1.02, 2.4]]) shelf(a, b, 1.085, 0.135, 11 + a * 100)
  shelf(-4.15, -3.7, 0.785, 0.25, 501); shelf(-3.55, -2.95, 0.785, 0.25, 601)
  // a runner of cloth with tassels over the top, then the clouds that sleep there
  for (let i = 0; i < 8; i++) { const x = -5.0 + i; s.add('cloth', slab([[-0.24, 0], [0, -0.17], [0.24, 0]], 0.012, 0.003), {at: [x, 1.27, -8.38], ...PATCH[(i * 3) % 7]}); tassel(s, {at: [x, 1.105, -8.37]}, 0.09) }
  for (let i = 0; i < 9; i++) cloud(s, [-4.9 + i * 0.88, 1.29, -8.72 - 0.12 * some(i)], 0.24 + 0.07 * some(i, 3), i)
}
/** A cloud of felted wool with a sleeping face on every other one. */
export function cloud(s, at, r, i) {
  const look = {...CREAM, a: ['#f4dccc', '#ecd0dc', '#f0e4cc'][i % 3], b: '#a88894'}
  for (const [x, y, k] of [[0, 0.62, 0.68], [-0.62, 0.42, 0.48], [0.64, 0.4, 0.46], [-1.05, 0.25, 0.28], [1.06, 0.24, 0.27], [0.3, 0.34, 0.5], [-0.3, 0.34, 0.5]]) s.add('cloth', warpBall(r * k, [0, 0, 0], [1.1, 0.92, 0.95], 3), {at: [at[0] + x * r, at[1] + y * r, at[2]], smooth: 60, ...look})
  if (i % 2) return
  const z = at[2] + r * 0.655
  for (const d of [-1, 1]) { s.add('enamel', tube([[-0.13, 0.03, -0.01], [0, -0.05, 0.02], [0.13, 0.03, 0]].map(([x, y, w]) => [at[0] + r * (d * 0.24 + x * 0.8), at[1] + r * (0.6 + y), z + r * w - r * 0.03]), r * 0.03, {n: 5}), {a: '#5a3450', b: '#2a1424'}); s.add('enamel', turned([[r * 0.08, 0], [0, r * 0.02]], 10).rotateX(PI / 2), {at: [at[0] + d * r * 0.4, at[1] + r * 0.46, z - r * 0.1], a: '#f0a0a0', b: '#c07078', rough: 0.8}) }
}
