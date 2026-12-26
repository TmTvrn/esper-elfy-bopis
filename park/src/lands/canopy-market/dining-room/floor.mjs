// Glazed clay tiles with a border of brass vines, the great clock under glass and the compass behind it.
import {Set3, T, block, tube, slab, turned, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD as G0, RICH as R0, OLD_GOLD as O0, MINT, BERRY, WHITE} from './looks.mjs'
import {FROM, TO, WALL, some, cog, star, gem} from './parts.mjs'

export const ready = true
const [GOLD, RICH, OLD_GOLD] = [G0, R0, O0].map(o => ({...o, rough: 0.5})) // worn dull by feet
const {sin, cos, hypot} = Math, CLOCK = [2.0, 0, 1.2], ROSE = [5.1, 0, 0.9]
const LEAFLET = Array.from({length: 10}, (_, k) => { const a = (k / 10) * TAU; return [0.045 - 0.045 * cos(a), -0.024 * sin(a)] }).reverse()

export function build() {
  const s = new Set3('floor')
  s.add('stone', block(TO - FROM, 0.02, 2 * WALL, 0), {at: [(TO + FROM) / 2, -0.004, 0], a: '#3c241c', b: '#1c100c', c: '#5c3c2c'})
  const d = 0.42, tones = ['#9c3c2c', '#b04834', '#8a3026', '#a44030']
  for (let i = 0; i < (TO - FROM) / d; i++) for (let j = 0; j < Math.ceil((2 * WALL) / d); j++) {
    const x = FROM + (i + 0.5) * d, z = -WALL + (j + 0.5) * d; if (Math.abs(z) > WALL) continue
    if (hypot(x - CLOCK[0], z) < CLOCK[2] - 0.12 || hypot(x - ROSE[0], z) < ROSE[2] - 0.12) continue
    const g = new T.PlaneGeometry(d - 0.014, d - 0.014).rotateX(-PI / 2).rotateX((some(i, j) - 0.5) * 0.007).rotateZ((some(j, i) - 0.5) * 0.007)
    s.add('ceramic', g, {at: [x, 0.0085, z], tint: tones[Math.floor(some(i, j + 5) * 4)], a: '#ffffff', b: '#a08078', c: '#fff0e0', rough: 0.2, wear: 0.3})
  }
  borders(s)
  const move = clock(s)
  compass(s)
  const group = s.finish()
  return {group, tick: move(group)}
}
/** Two vines of brass along the aisle, with leaves of jade and white flowers. */
function borders(s) {
  for (const e of [-1, 1]) {
    const P = x => [x, 0.012, e * (1.2 + 0.17 * sin(x * 1.7 + e))], n = 110, x0 = FROM + 0.1, x1 = TO - 0.2
    s.add('brass', tube(Array.from({length: n}, (_, i) => P(x0 + ((x1 - x0) * i) / (n - 1))), 0.013, {n: 5, steps: n * 2}), {smooth: 50, ...GOLD})
    s.add('brass', tube([[x0, 0.011, e * 1.52], [x1, 0.011, e * 1.52]], 0.01, {n: 5, straight: true}), {smooth: 50, ...OLD_GOLD})
    for (let i = 0; i < 44; i++) {
      const x = x0 + 0.4 + i * 0.75, p = P(x), o = (i % 2 ? 1 : -1) * e, near = x < 14
      if (x > x1 - 0.3) continue
      s.add('brass', tube([p, [x + 0.16, 0.012, p[2] + o * 0.1], [x + 0.3, 0.012, p[2] + o * 0.08], [x + 0.32, 0.012, p[2] + o * 0.01]], 0.008, {n: 4, steps: near ? 10 : 5}), {smooth: 50, ...GOLD})
      s.add('ceramic', slab(LEAFLET, 0.004, 0).rotateX(-PI / 2), {at: [x + 0.05, 0.0095, p[2] + o * 0.04], turn: [0, -o * 0.7, 0], a: '#3c8c68', b: '#184c3c', c: '#a8dcb0'})
      if (i % 3 === 0) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; s.add('ceramic', turned([[0.036, 0], [0, 0.004]], 8).scale(1, 1, 0.62).translate(0.036, 0, 0).rotateY(a), {at: [x + 0.32, 0.011, p[2] + o * 0.02], ...WHITE, a: '#f8ecd8'}) }
      if (i % 3 === 0) s.add('brass', turned([[0.016, 0], [0, 0.008]], 8), {at: [x + 0.32, 0.013, p[2] + o * 0.02], ...RICH})
    }
  }
}
function clock(s) {
  const [x, , R] = CLOCK, on = (r, a, y = 0) => [x + r * cos(a), y, r * sin(a)]
  s.add('stone', turned([[R, 0], [0, 0.001]], 56), {at: [x, 0.007, 0], a: '#14403c', b: '#08201e', c: '#1c544c', rough: 0.6})
  s.add('brass', turned([[R + 0.05, 0], [R + 0.05, 0.014], [R + 0.02, 0.024], [R - 0.05, 0.024], [R - 0.08, 0.012], [R - 0.08, 0]], 72), {at: [x, 0.006, 0], smooth: 34, ...GOLD, rough: 0.45})
  s.add('brass', turned([[R - 0.16, 0], [R - 0.16, 0.006], [R - 0.185, 0.006], [R - 0.185, 0]], 64), {at: [x, 0.008, 0], ...GOLD})
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, l = i % 5 ? 0.03 : 0.06; s.add('brass', block(l, 0.006, i % 5 ? 0.006 : 0.016, 0), {at: on(R - 0.12, a, 0.012), turn: [0, -a, 0], ...(i % 5 ? GOLD : RICH)}) }
  // gears of three sizes, each with a jewel for an axle
  const G = [['g0', 0.0, 0.0, 0.5, 26, 1], ['g1', 0.55, 0.56, 0.3, 16, -1.6], ['g2', 0.35, -0.68, 0.27, 14, -1.8], ['g3', -0.62, 0.42, 0.26, 14, -1.9], ['g4', -0.5, -0.5, 0.21, 12, -2.3], ['g5', 0.82, -0.1, 0.17, 10, 2.9]]
  for (const [name, u, v, r, n, sp] of G) {
    s.part(name, [x + u, 0.012, v]); const o = {into: name}
    s.add('brass', cog(r, {teeth: n, deep: 0.01, rim: 0.7, hub: 0.24, spokes: 5, tooth: 0.12, bevel: 0.003}).rotateX(-PI / 2), {...o, ...(sp > 0 ? RICH : GOLD)})
    s.add('brass', turned([[r * 0.24, 0], [r * 0.24, 0.014], [r * 0.18, 0.018], [0, 0.018]], 18), {...o, smooth: 30, ...RICH})
    s.add('crystal', gem(r * 0.13, 0.012, 0.004, 8), {...o, at: [0, 0.02, 0], ...(sp > 0 ? MINT : BERRY)})
  }
  // the hand: a long splinter of mint, it goes once around while a meal is eaten
  s.part('hand', [x, 0.04, 0])
  s.add('crystal', new T.CylinderGeometry(0, 0.075, 0.88, 4).rotateZ(-PI / 2).scale(1, 0.22, 1).translate(0.52, 0, 0), {into: 'hand', ...MINT})
  s.add('brass', turned([[0.13, -0.014], [0.14, 0], [0.11, 0.014], [0, 0.016]], 24), {into: 'hand', smooth: 34, ...RICH})
  s.add('crystal', gem(0.085, 0.03, 0.01, 12), {into: 'hand', at: [0, 0.018, 0], ...MINT})
  return group => { const g = G.map(q => [group.getObjectByName(q[0]), q[5]]), h = group.getObjectByName('hand'); return t => { for (const [m, v] of g) m.rotation.y = v * t * 0.12; h.rotation.y = 0.62 - t * 0.02 } }
}
function compass(s) {
  const [x, , R] = ROSE
  s.add('ceramic', turned([[R, 0], [0, 0.001]], 48), {at: [x, 0.007, 0], a: '#5c8478', b: '#28443e', c: '#c8dcc8', rough: 0.25})
  for (const [r, w, l] of [[R + 0.01, 0.04, RICH], [R - 0.14, 0.014, GOLD], [R * 0.36, 0.018, GOLD]]) s.add('brass', turned([[r, 0], [r, 0.012], [r - w, 0.012], [r - w, 0]], 56), {at: [x, 0.006, 0], ...l})
  for (const [r, q, t, look] of [[R * 0.8, 0.13, PI / 8, {a: '#8c5c44', b: '#40241a', c: '#d0a088'}], [R * 0.8, 0.16, 0, {a: '#e0c890', b: '#8c6c38', c: '#fff0c8'}]]) s.add('ceramic', star(r, q, 0.006, 8).rotateX(-PI / 2), {at: [x, 0.009, 0], turn: [0, t, 0], ...look})
  s.add('brass', star(R * 0.5, 0.12, 0.012, 4).rotateX(-PI / 2), {at: [x, 0.013, 0], ...RICH})
  s.add('crystal', gem(0.06, 0.02, 0.005, 8), {at: [x, 0.022, 0], ...MINT})
}
