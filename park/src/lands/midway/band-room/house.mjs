// The house around the stage: the players' door on the left, the sign that stands out over it, the stairs and the gallery on the right.
import {Set3, T, V, block, turned, tube, slab, leaf, ball, ring, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, PLUM, LILAC, OAK, gemLook, BULB} from './looks.mjs'
import {cut, cog, star, rivet, lantern, gem} from './parts.mjs'
import {letter, widthOf} from './marquee.mjs'

export const ready = true
const {sin, cos} = Math
const WALL = -6.21
const some = i => { const v = sin(i * 91.7 + 1.3) * 43758.5; return v - Math.floor(v) }
/** Upright boards from x0 to x1. */
const boards = (s, x0, x1, y0, y1, z, look = PLUM, w = 0.17) => {
  const n = Math.max(1, Math.round((x1 - x0) / w)), d = (x1 - x0) / n
  for (let i = 0; i < n; i++) s.add('wood', block(d - 0.006, y1 - y0, 0.035, 0.007), {at: [x0 + (i + 0.5) * d, (y0 + y1) / 2, z - 0.017], along: 'y', ...look, a: [look.a, '#462240', '#381832'][(i * 7) % 3]})
}
const arch = (cx, half, y0, spring, n = 18) => [[cx - half, y0], ...Array.from({length: n + 1}, (_, i) => { const a = PI - (i / n) * PI; return [cx + half * cos(a), spring + half * sin(a)] }), [cx + half, y0]]
/** A frame around an arch, `w` wide. */
const frame = (cx, half, y0, spring, w, deep) => {
  const outer = arch(cx, half + w, y0, spring), inner = arch(cx, half, y0, spring).reverse()
  return slab([...outer, ...inner], deep, 0.014)
}

export function build() {
  const s = new Set3('house')
  door(s)
  blade(s)
  stairs(s)
  gallery(s)
  const group = s.finish()
  return {group}
}

/** Where the players come out. */
function door(s) {
  const x0 = -5.08, x1 = -3.52, mid = -4.3, z = WALL + 0.12
  boards(s, x0, x1, 0, 3.2, z - 0.02)
  s.add('wood', frame(mid, 0.6, 0, 1.95, 0.13, 0.12), {at: [0, 0, z], along: 'y', ...PLUM, a: '#6a3a5a', c: '#9a7088'})
  s.add('brass', frame(mid, 0.585, 0, 1.95, 0.025, 0.135), {at: [0, 0, z], ...GOLD})
  for (const d of [-1, 1]) {
    // two leaves with a cast star, a bar to push and a plate for the boots
    s.add('wood', block(0.565, 1.98, 0.05, 0.012), {at: [mid + d * 0.288, 1.0, z + 0.03], along: 'y', ...PLUM, a: '#4e2046', coat: 0.3})
    for (const [y, h] of [[1.42, 0.86], [0.62, 0.44]]) s.add('wood', slab([[-0.2, -h / 2], [0.2, -h / 2], [0.2, h / 2], [-0.2, h / 2]], 0.022, 0.006, {holes: [[[-0.165, -h / 2 + 0.035], [0.165, -h / 2 + 0.035], [0.165, h / 2 - 0.035], [-0.165, h / 2 - 0.035]]]}), {at: [mid + d * 0.288, y, z + 0.052], ...PLUM, a: '#7a4468'})
    s.add('brass', block(0.5, 0.2, 0.012, 0.004), {at: [mid + d * 0.288, 0.13, z + 0.058], along: 'x', ...OLD_GOLD})
    s.add('brass', tube([[mid + d * 0.08, 1.03, z + 0.1], [mid + d * 0.5, 1.03, z + 0.1]], 0.016, {n: 8, straight: true}), {smooth: 40, ...RICH})
    for (const q of [0.08, 0.5]) s.add('brass', block(0.045, 0.1, 0.06, 0.01), {at: [mid + d * q, 1.03, z + 0.075], ...GOLD})
    s.add('brass', ring(0.105, 0.013, {n: 24, m: 6}), {at: [mid + d * 0.288, 1.55, z + 0.07], smooth: 40, ...RICH})
    s.add('lamp', turned([[0.1, 0], [0.06, 0.012], [0, 0.016]], 20).rotateX(PI / 2), {at: [mid + d * 0.288, 1.55, z + 0.056], ...BULB, k: [0.55]})
    s.add('brass', star(0.09, 0.022, 0.014, 4), {at: [mid + d * 0.288, 1.55, z + 0.075], ...RICH})
    for (const y of [0.5, 1.0, 1.5]) s.add('brass', block(0.05, 0.09, 0.03, 0.008), {at: [mid + d * 0.57, y, z + 0.075], ...GOLD})
    // posts of turned wood beside it, a lantern on each
    s.add('enamel', turned([[0.1, 0], [0.1, 0.14], [0.07, 0.18], [0.066, 2.5], [0.09, 2.54], [0.09, 2.62], [0.11, 2.64], [0.11, 2.72], [0, 2.72]], 8, {start: PI / 8}), {at: [mid + d * 0.74, 0, z + 0.1], ...LILAC})
    for (const y of [0.16, 2.52]) s.add('brass', turned([[0.075, -0.02], [0.092, -0.012], [0.092, 0.012], [0.075, 0.02]], 8, {start: PI / 8}), {at: [mid + d * 0.74, y, z + 0.1], ...RICH})
    s.add('brass', tube([[mid + d * 0.74, 1.86, z + 0.16], [mid + d * 0.74, 1.98, z + 0.24], [mid + d * 0.74, 1.95, z + 0.3]], 0.012, {n: 6}), {smooth: 40, ...GOLD})
    lantern(s, [mid + d * 0.74, 1.78, z + 0.3], 0.27)
  }
  // fanlight: rays of colored glass over the doors, a plate for the name
  s.add('brass', block(1.22, 0.05, 0.09, 0.012), {at: [mid, 2.0, z + 0.045], along: 'x', ...GOLD})
  for (let i = 0; i < 7; i++) {
    const a = PI - ((i + 0.05) / 7) * PI, b = PI - ((i + 0.95) / 7) * PI, p = (r, t) => [mid + r * cos(t), 2.03 + r * sin(t) * 0.9]
    s.add('crystal', slab([p(0.16, a), p(0.16, b), p(0.55, b), p(0.57, (a + b) / 2), p(0.55, a)].reverse(), 0.02, 0.005), {at: [0, 0, z + 0.02], ...gemLook(['violet', 'pink', 'yellow', 'aqua', 'yellow', 'pink', 'violet'][i], 0.55)})
    s.add('brass', tube([[...p(0.15, a), z + 0.045], [...p(0.6, a), z + 0.045]], 0.01, {n: 5, straight: true}), {...GOLD})
  }
  s.add('brass', turned([[0.15, 0], [0.15, 0.03], [0, 0.05]], 16).rotateX(PI / 2), {at: [mid, 2.05, z + 0.02], ...RICH})
  s.add('wood', block(1.08, 0.2, 0.06, 0.012), {at: [mid, 2.5, z + 0.14], along: 'x', ...PLUM, a: '#3a1230'})
  s.add('brass', slab([[-0.56, -0.115], [0.56, -0.115], [0.56, 0.115], [-0.56, 0.115]], 0.03, 0.008, {holes: [[[-0.52, -0.08], [0.52, -0.08], [0.52, 0.08], [-0.52, 0.08]]]}), {at: [mid, 2.5, z + 0.155], ...RICH})
  // above it a frieze with three small gears
  s.add('wood', block(1.66, 0.82, 0.14, 0.014), {at: [mid, 3.56, z + 0.02], along: 'x', ...PLUM})
  for (const y of [3.15, 3.97]) s.add('brass', block(1.72, 0.07, 0.2, 0.016), {at: [mid, y, z + 0.05], along: 'x', ...GOLD})
  s.add('wood', block(1.6, 0.42, 0.1, 0.014), {at: [mid, 2.92, z], along: 'x', ...PLUM, a: '#54284a'})
  for (const [x, r, c, t] of [[-4.76, 0.2, 'aqua', 0], [-4.3, 0.27, 'pink', 0.2], [-3.84, 0.2, 'blue', 0.1]]) geared(s, new T.Matrix4().makeRotationZ(t).setPosition(x, 3.56, z + 0.1), r, c)
}
function geared(s, m, r, c) {
  s.add('brass', cog(r, {teeth: 12, deep: 0.07, rim: 0.7, hub: 0.3, spokes: 6}), {matrix: m, ...GOLD})
  s.add('brass', turned([[r * 0.74, 0.06], [r * 0.76, 0.085], [r * 0.68, 0.085], [r * 0.68, 0.06]], 28).rotateX(PI / 2), {matrix: m, ...RICH})
  s.add('brass', turned([[r * 0.34, 0.05], [r * 0.35, 0.1], [r * 0.27, 0.11], [r * 0.24, 0.08]], 14).rotateX(PI / 2), {matrix: m, smooth: 30, ...RICH})
  s.add('crystal', turned([[r * 0.27, 0.07], [r * 0.27, 0.085], [0, 0.17]], 4).rotateX(PI / 2), {matrix: m, ...gemLook(c, 0.9)})
}
/** The board that stands out from the wall between door and stage: gears toward the band, the name toward the lift. */
function blade(s) {
  const x = -3.44, z0 = -5.9, z1 = -3.02, y = 3.29, mid = (z0 + z1) / 2, L = z1 - z0
  s.add('wood', block(0.1, 0.86, L, 0.012), {at: [x, y, mid], along: 'z', ...PLUM, a: '#4a1e34'})
  for (const d of [-1, 1]) {
    s.add('brass', block(0.2, 0.085, L + 0.06, 0.018), {at: [x, y + d * 0.42, mid], along: 'z', ...GOLD})
    for (let i = 0; i < 12; i++) for (const e of [-1, 1]) s.add('brass', rivet(0.012), {at: [x + e * 0.1, y + d * 0.42, z0 + 0.14 + i * (L - 0.28) / 11], turn: [0, e * PI / 2, 0], ...RICH})
  }
  s.add('brass', block(0.15, 0.9, 0.08, 0.018), {at: [x, y, z1 - 0.02], along: 'y', ...GOLD})
  const f = cut(0, 0, 3), hit = (u, v) => { const p = V(f.at(u, v, -1)), e = V(0, 1.53, 0), d = p.sub(e); return e.addScaledVector(d, (x + 0.055) / d.x) }
  for (const [u, v, r, c] of [[470, 810, 0.27, 'blue'], [712, 926, 0.3, 'pink'], [893, 1040, 0.21, 'blue']]) { const p = hit(u, v); geared(s, new T.Matrix4().makeRotationY(PI / 2).setPosition(x + 0.05, Math.min(3.45, Math.max(3.12, p.y)), p.z), r, c) }
  // toward the lift: the name, and small lamps above and below it
  const word = 'MIDWAY', h = 0.4, sum = [...word].reduce((a, c) => a + widthOf(c) * h + 0.05, -0.05)
  let at = -sum / 2
  for (const c of word) { const w = widthOf(c) * h; s.add('brass', letter(c, h, 0.05), {at: [x - 0.05, y - h / 2, mid + at + w / 2], turn: [0, -PI / 2, 0], ...RICH}); at += w + 0.05 }
  for (const d of [-1, 1]) for (let i = 0; i < 13; i++) s.add('crystal', gem(0.028, 0.03, 0.03, 6), {at: [x - 0.065, y + d * 0.31, z0 + 0.2 + i * (L - 0.4) / 12], ...gemLook(['yellow', 'pink', 'aqua'][i % 3], 1.4)})
}
/** The wall with the stairs: boards, a round arch in lilac timber, lanterns. The signs of the park hang on it. */
const CX = 6.74, HALF = 1.13, SPRING = 1.52
function stairs(s) {
  const z = WALL + 0.02
  boards(s, 4.22, 5.4, 0.1, 2.9, z)
  boards(s, 8.08, 9.06, 0.1, 2.9, z)
  s.add('wood', slab([...arch(CX, HALF + 0.02, 0, SPRING, 22), [8.1, 0], [8.1, 2.9], [5.38, 2.9], [5.38, 0]].reverse(), 0.05, 0.006), {at: [0, 0, z - 0.04], along: 'y', ...PLUM, a: '#46223c'})
  s.add('enamel', frame(CX, HALF, 0, SPRING, 0.17, 0.11), {at: [0, 0, z - 0.02], ...LILAC, wear: 0.6})
  s.add('brass', frame(CX, HALF - 0.012, 0, SPRING, 0.022, 0.125), {at: [0, 0, z - 0.02], ...GOLD})
  for (let i = 1; i < 8; i++) { const a = (i / 8) * PI; s.add('brass', rivet(0.014), {at: [CX + (HALF + 0.085) * cos(a), SPRING + (HALF + 0.085) * sin(a), z + 0.09], ...OLD_GOLD}) }
  s.add('enamel', block(0.24, 0.26, 0.17, 0.03), {at: [CX, SPRING + HALF + 0.09, z + 0.05], ...LILAC, a: '#7a5284'})
  s.add('brass', star(0.07, 0.022, 0.016, 4), {at: [CX, SPRING + HALF + 0.09, z + 0.137], ...RICH})
  for (const d of [-1, 1]) {
    s.add('enamel', block(0.27, 0.13, 0.17, 0.024), {at: [CX + d * (HALF + 0.085), SPRING, z + 0.04], ...LILAC, a: '#7a5284'})
    s.add('enamel', block(0.27, 0.2, 0.17, 0.024), {at: [CX + d * (HALF + 0.085), 0.1, z + 0.04], ...LILAC})
  }
  for (const [x0, x1] of [[4.22, 5.4], [8.08, 9.06]]) {
    s.add('wood', block(x1 - x0, 0.22, 0.07, 0.014), {at: [(x0 + x1) / 2, 0.11, z + 0.03], along: 'x', ...PLUM, a: '#5a2e4a'})
    s.add('brass', block(x1 - x0, 0.025, 0.08, 0.008), {at: [(x0 + x1) / 2, 0.23, z + 0.035], along: 'x', ...GOLD})
  }
  for (const [x, y] of [[4.86, 2.3], [8.55, 2.42]]) {
    s.add('brass', turned([[0.06, 0], [0.06, 0.02], [0.03, 0.035], [0, 0.035]], 12).rotateX(PI / 2), {at: [x, y + 0.2, z], ...RICH})
    s.add('brass', tube([[x, y + 0.2, z + 0.02], [x, y + 0.27, z + 0.1], [x, y + 0.21, z + 0.16]], 0.012, {n: 6}), {smooth: 40, ...GOLD})
    lantern(s, [x, y, z + 0.16], 0.3)
  }
}
/** The gallery over it: three brass arches, lanterns, a wheel of colored glass, and something that likes to hang over the edge. */
function gallery(s) {
  const x0 = 4.3, x1 = 9.02, z = -5.78, y0 = 2.92, y1 = 4.26
  boards(s, 4.22, 9.06, 2.9, 4.95, WALL + 0.02, {...PLUM, a: '#30142a'}, 0.22)
  s.add('wood', block(x1 - x0 + 0.1, 0.07, 0.5, 0.012), {at: [(x0 + x1) / 2, y0 - 0.03, WALL + 0.25], along: 'x', ...OAK, a: '#5a3040'})
  s.add('brass', block(x1 - x0 + 0.12, 0.11, 0.09, 0.02), {at: [(x0 + x1) / 2, y0, z], along: 'x', ...GOLD})
  s.add('brass', block(x1 - x0 + 0.12, 0.09, 0.12, 0.02), {at: [(x0 + x1) / 2, y1, z], along: 'x', ...GOLD})
  const N = 3, w = (x1 - x0) / N
  for (let i = 0; i <= N; i++) {
    const x = x0 + i * w
    s.add('brass', block(0.11, y1 - y0, 0.1, 0.018), {at: [x, (y0 + y1) / 2, z], along: 'y', ...GOLD})
    for (const y of [y0, y1]) { s.add('brass', block(0.17, 0.16, 0.16, 0.022), {at: [x, y, z], ...RICH}); s.add('brass', rivet(0.022), {at: [x, y, z + 0.08], ...OLD_GOLD}) }
    if (i) lantern(s, [x, y1 + 0.24, z], 0.34, {hook: false})
  }
  for (let i = 0; i < N; i++) {
    const m = x0 + (i + 0.5) * w, h = w / 2 - 0.09, spring = y1 - 0.06 - h * 0.92
    s.add('brass', slab([...arch(0, h, 0, 0, 20).slice(1, -1), ...arch(0, h - 0.075, 0, 0, 20).slice(1, -1).reverse()], 0.07, 0.012), {at: [m, spring, z - 0.035], size: [1, 0.92, 1], ...GOLD})
    for (const q of [-0.5, 0, 0.5]) s.add('brass', tube([[m + q * h, y0, z], [m + q * h, spring + 0.9 * h * Math.sqrt(1 - q * q), z]], 0.016, {n: 6, straight: true}), {...OLD_GOLD})
    if (i !== 1) lantern(s, [m - 0.36, y0 + 0.62, z - 0.2], 0.36)
  }
  // the wheel of colored glass
  const g = [x0 + 1.5 * w, y0 + 0.36, WALL + 0.06], hue = ['pink', 'yellow', 'aqua', 'violet', 'yellow', 'pink', 'blue', 'yellow', 'aqua', 'pink', 'violet', 'yellow']
  s.add('brass', ring(0.4, 0.026, {n: 32, m: 7}), {at: g, smooth: 40, ...RICH})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU, p = (r, t) => [r * cos(t), r * sin(t)], k = (a + b) / 2
    s.add('crystal', slab([p(0.12, a + 0.05), p(0.38, a + 0.03), p(0.395, k), p(0.38, b - 0.03), p(0.12, b - 0.05)], 0.02, 0.004), {at: g, ...gemLook(hue[i], 0.7)})
    s.add('brass', tube([[...p(0.1, a), 0.015], [...p(0.4, a), 0.015]], 0.008, {n: 5, straight: true}), {at: g, ...GOLD})
  }
  s.add('lamp', turned([[0.11, 0], [0.06, 0.03], [0, 0.04]], 12).rotateX(PI / 2), {at: g, ...BULB, k: [0.7]})
  s.add('brass', star(0.16, 0.05, 0.03, 8), {at: [g[0], g[1], g[2] + 0.03], ...RICH})
  // lanternwort: hearts that glow a little, on stems that let go
  for (const [x, wide, fall, n, seed] of [[4.75, 0.55, 0.75, 46, 1], [8.55, 0.5, 1.15, 50, 7]]) {
    const upper = x < 6, y = upper ? y1 + 0.02 : y0 + 0.02
    s.add('wood', block(wide * 1.5, 0.16, 0.2, 0.02), {at: [x, y + 0.04, z + 0.06], along: 'x', ...OAK})
    for (let i = 0; i < n; i++) {
      const r = k => some(seed * 100 + i * 7 + k), down = i % 3 === 0 ? r(1) * fall : 0, px = x + (r(2) - 0.5) * wide * 1.7, py = y + 0.17 + 0.12 * r(3) - down, pz = z + 0.1 + 0.1 * r(4) + 0.05 * (down > 0), L = 0.12 + 0.09 * r(5)
      const look = i % 5 < 2 ? {a: '#c02c7c', b: '#5a0c3c', c: '#ff8cc8'} : i % 5 === 2 ? {a: '#8a5cc0', b: '#2c1858', c: '#c8a0ff'} : {a: '#1f6a5c', b: '#0a2c2c', c: '#64c8a8'}
      s.add('leaf', leaf(L, L * 0.85, 0.7, 3), {at: [px, py, pz], turn: [0.9 + r(6) * 1.4, (px - x) * 2.2 + (r(7) - 0.5), (r(8) - 0.5) * 2.4], ...look})
      if (i % 9 === 0) {
        const e = [px, py - 0.08, pz + 0.05]
        s.add('leaf', tube([[px, y + 0.12, z + 0.1], [px, (y + py) / 2, pz + 0.03], e], 0.006, {n: 4}), {a: '#2a6a50', b: '#0c2c20', c: '#64a888'})
        s.add('lamp', ball(0.028, 1).scale(1, 1.4, 1).translate(...e), {smooth: 60, a: '#ff6ab0', c: '#ffd8ec', k: [0.8]})
      }
    }
  }
}
