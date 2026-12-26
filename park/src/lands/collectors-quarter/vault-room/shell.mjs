// Floor, north wall with its curtain, the arch over the way out, and the cornice under the ceiling. brief.md says how it ends up.
import {Set3, block, slab, turned, tube, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {dice, mold, arch, inlay, folds, spark, stud, lantern, keyhole} from './parts.mjs'
export const ready = true
const {TIMBER, BOTTLE, LACQUER, PLUM, NIGHT, GREEN_STONE, VIOLET_STONE} = looks,
  BRASS = {smooth: 35, ...looks.BRASS}, // one crease for all brass: one mesh
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}

const TOP = 0.087, // stones; the brass lies a millimeter higher
  RINGS = [[1.5, -3.6, 3.4], [1.5, -3.6, 4.3], [-3.2, -5.4, 2.1]] // the inlaid arcs: x, z, radius

// ---------------------------------------------------------------- floor
/** Cuts a stone [[x, z], …] where an arc crosses it. The arc is flat enough for one straight cut; the brass covers the rest. */
function cut(stone, [cx, cz, r]) {
  const d = p => Math.hypot(p[0] - cx, p[1] - cz) - r,
    a = [],
    b = []
  stone.forEach((p, i) => {
    const q = stone[(i + 1) % stone.length],
      [u, v] = [d(p), d(q)]
    ;(u < 0 ? a : b).push(p)
    if (u < 0 !== v < 0) {
      let [lo, hi] = [0, 1]
      const on = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      for (let k = 0; k < 18; k++) {
        const m = (lo + hi) / 2
        ;(d(on(m)) < 0) === (u < 0) ? (lo = m) : (hi = m)
      }
      a.push(on(lo)), b.push(on(lo))
    }
  })
  return [a, b].filter(s => s.length > 2)
}
const area = s => s.reduce((a, p, i) => a + p[0] * s[(i + 1) % s.length][1] - s[(i + 1) % s.length][0] * p[1], 0) / 2
/** One stone with a joint of 4 mm around it and cut edges. */
function stone(points) {
  const s = area(points) > 0 ? [...points].reverse() : points,
    n = s.length,
    inner = by =>
      s.map((p, i) => {
        const a = s[(i + n - 1) % n],
          b = s[(i + 1) % n],
          e = (u, v) => [v[0] - u[0], v[1] - u[1]].map((c, _, l) => c / Math.hypot(...l)),
          [p1, p2] = [e(a, p), e(p, b)],
          m = [p1[1] + p2[1], -p1[0] - p2[0]],
          k = by / Math.max(0.35, (m[0] * p1[1] - m[1] * p1[0]) || 1)
        return [p[0] - m[0] * k, p[1] - m[1] * k]
      }),
    [low, high] = [inner(0.002), inner(0.006)],
    pos = []
  for (let i = 1; i < n - 1; i++) pos.push(...[0, i, i + 1].flatMap(k => [high[k][0], TOP, high[k][1]]))
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    pos.push(low[i][0], TOP - 0.006, low[i][1], low[j][0], TOP - 0.006, low[j][1], high[j][0], TOP, high[j][1], low[i][0], TOP - 0.006, low[i][1], high[j][0], TOP, high[j][1], high[i][0], TOP, high[i][1])
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** Where carts and guests have polished the stone: the two aisles and both sides of the cabinet. */
const path = (x, z) => Math.abs(z + 1.75) < 0.55 || Math.abs(z + 5.4) < 0.5 || (Math.abs(x + 2.6) < 0.5 && z < -1.4) || (Math.abs(x - 5.6) < 0.45 && z < -1.4)

function floor(s) {
  const r = dice(11),
    kinds = {g: GREEN_STONE, G: {...GREEN_STONE, a: '#153a30', rough: 0.1, wear: 0.4}, v: VIOLET_STONE, V: {...VIOLET_STONE, a: '#3a1c66', rough: 0.1, wear: 0.4}}
  s.add('stone', block(11, 0.05, 8, 0.002), {at: [1.5, TOP - 0.032, -3.65], a: '#14100f', b: '#080606', c: '#1c1614', wear: 0})
  let row = 0
  for (let z = 0.29; z > -7.6; row++) {
    const deep = Math.min([0.74, 0.56, 0.92, 0.66][row % 4], z + 7.65),
      last = z - deep < -7.4
    for (let x = -4, i = 0; x < 6.99; i++) {
      let wide = 0.55 + 0.5 * r()
      if (i === 0 && row % 2) wide *= 0.6
      if (x + wide > 6.6) wide = 7 - x
      let parts = [[[x, z], [x + wide, z], [x + wide, last ? -7.65 : z - deep], [x, last ? -7.65 : z - deep]]]
      for (const ring of RINGS) parts = parts.flatMap(p => cut(p, ring))
      for (const p of parts) {
        if (Math.abs(area(p)) < 0.002) continue
        const mx = p.reduce((a, q) => a + q[0], 0) / p.length,
          mz = p.reduce((a, q) => a + q[1], 0) / p.length,
          far = Math.hypot(mx - 1.5, mz + 3.6),
          violet = far < 3.4 ? (row + i) % 5 === 0 : far < 4.3 ? true : Math.hypot(mx + 3.2, mz + 5.4) < 2.1 ? (row + i) % 3 > 0 : (row + i) % 2 === 0
        s.add('resin', stone(p), kinds[violet ? (path(mx, mz) ? 'v' : 'V') : path(mx, mz) ? 'g' : 'G'])
      }
      x += wide
    }
    z -= last ? 9 : deep
  }
  // brass: the arcs, inside the room
  for (const [cx, cz, R] of RINGS) {
    let run = []
    const n = Math.round(R * 22)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        p = [cx + R * Math.cos(a), cz + R * Math.sin(a)],
        inside = p[0] > -3.98 && p[0] < 6.98 && p[1] < 0.28 && p[1] > -7.6
      if (inside) run.push(p)
      if ((!inside || i === n) && run.length) run.length > 1 && s.add('brass', inlay(run, 0.055, TOP + 0.001), BRASS), (run = [])
    }
  }
  // the spiral of the house in the middle of the front aisle
  const [mx, mz] = [1.5, -1.6]
  s.add('resin', turned([[0.62, 0], [0.617, 0.0012], [0, 0.0012]], 40), {at: [mx, TOP - 0.0002, mz], ...VIOLET_STONE})
  s.add('brass', inlay(Array.from({length: 48}, (_, i) => [mx + 0.62 * Math.cos((i / 48) * TAU), mz + 0.62 * Math.sin((i / 48) * TAU)]), 0.04, TOP + 0.002, {closed: true}), OLD_BRASS)
  for (const m of [0, 1]) s.add('brass', inlay(Array.from({length: 40}, (_, i) => {
    const t = i / 39,
      a = m * PI + t * 1.22 * TAU,
      q = 0.04 + 0.5 * t
    return [mx + q * Math.cos(a), mz + q * Math.sin(a)]
  }), 0.032, TOP + 0.002), OLD_BRASS)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3
    s.add('brass', spark(0.055, 0.004), {at: [mx + 0.74 * Math.cos(a), TOP - 0.003, mz + 0.74 * Math.sin(a)], turn: [-PI / 2, -a - PI / 2, 0], ...OLD_BRASS})
  }
  // threshold, a patch where a stone broke, and what is left of a sticker
  s.add('brass', block(11, 0.02, 0.06, 0.003), {at: [1.5, TOP - 0.009, 0.32], ...OLD_BRASS})
  s.add('brass', block(0.2, 0.012, 0.13, 0.003), {at: [-1.1, TOP - 0.0045, -2.86], turn: [0, 0.35, 0], ...BRASS})
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.add('brass', turned([[0.009, 0], [0.008, 0.001], [0, 0.001]], 8), {at: [-1.1 + 0.08 * i * Math.cos(0.35) + 0.045 * j * Math.sin(0.35), TOP + 0.0014, -2.86 - 0.08 * i * Math.sin(0.35) + 0.045 * j * Math.cos(0.35)], ...OLD_BRASS})
  s.add('paper', slab([[-0.05, 0], [-0.016, 0.014], [0, 0.05], [0.018, 0.02], [0.09, 0.03], [0.13, 0.012], [0.1, 0.002], [0.12, -0.012], [0.03, -0.012], [0.014, -0.045], [-0.012, -0.018]], 0.0012, 0.0003), {at: [0.7, TOP + 0.0005, 0.2], turn: [-PI / 2, 0.4, 0], a: '#d8842a', wear: 0.5})
}

// ---------------------------------------------------------------- wall
const FRONT = -6.79
const CORNICE = [[-0.45, -0.1], [0, -0.1], [0.012, -0.085], [0.012, -0.055], [0.03, -0.045], [0.048, -0.02], [0.05, 0.01], [0.075, 0.02], [0.08, 0.05], [0.072, 0.066], [-0.45, 0.07]]
function wall(s) {
  s.add('velvet', folds(-2.74, 5.74, 2.26, 3.76, {seed: 5}), {at: [0, 0, -7.19], smooth: 170, along: 'y', ...PLUM, a: '#200b1c', b: '#0a0308', c: '#40203a'})
  s.add('velvet', folds(-4, -2.72, 0.1, 3.4, {seed: 9, rows: 8, wide: [0.1, 0.17], deep: 0.07}), {at: [0, 0, -7.47], smooth: 170, along: 'y', ...PLUM, a: '#2a0e2a'})
  // the curtain hangs from a rail with rings
  s.add('brass', tube([[-2.74, 3.66, -7.09], [5.74, 3.66, -7.09]], 0.016, {n: 8, straight: true}), {...BRASS})
  s.add('brass', mold([[0, 0], [0.03, 0], [0.05, 0.02], [0.05, 0.1], [0.03, 0.14], [0, 0.14]], [-4, 0.088, -7.4], [-2.7, 0.088, -7.4]), OLD_BRASS)
  // cornice from wall to wall, stepping out around the two lockers
  s.add('wood', mold(CORNICE, [-2.72, 3.81, FRONT - 0.06], [5.72, 3.81, FRONT - 0.06]), {...TIMBER, a: '#2a140c', b: '#140805', c: '#3a1c10', rough: 0.85, gloss: 0.3})
  s.add('brass', mold([[0, 0], [0.012, 0], [0.018, 0.007], [0.012, 0.014], [0, 0.014]], [-2.72, 3.872, FRONT + 0.012], [5.72, 3.872, FRONT + 0.012]), OLD_BRASS)
  for (const [a, b] of [[-4, -2.7], [5.7, 7]]) s.add('wood', mold(CORNICE, [a, 3.81, FRONT + 0.02], [b, 3.81, FRONT + 0.02]), {...TIMBER, a: '#2a140c', b: '#140805', c: '#3a1c10', rough: 0.85, gloss: 0.3})
  s.add('enamel', mold([[-0.3, 0], [0, 0], [0.02, 0.02], [0.02, 0.055], [-0.3, 0.055]], [-2.72, 3.655, FRONT - 0.06], [5.72, 3.655, FRONT - 0.06]), {...BOTTLE})
  for (let x = -2.6; x < 5.7; x += 0.139) s.add('wood', block(0.05, 0.04, 0.03, 0.008), {at: [x, 3.69, FRONT - 0.045], ...TIMBER, a: '#2a140c', b: '#140805', c: '#3a1c10', rough: 0.85, gloss: 0.3}) // teeth under the cornice
  // dark green panels between ribs above it
  s.add('enamel', block(8.5, 0.86, 0.05, 0.004), {at: [1.5, 4.25, FRONT - 0.21], ...NIGHT})
  const wide = 8.44 / 10
  for (let i = 0; i < 10; i++) {
    const x = -2.72 + wide * (i + 0.5)
    s.add('wood', slab([[-0.36, -0.29], [-0.32, -0.33], [0.32, -0.33], [0.36, -0.29], [0.36, 0.29], [0.32, 0.33], [-0.32, 0.33], [-0.36, 0.29]], 0.05, 0.014), {at: [x, 4.24, FRONT - 0.19], ...TIMBER, a: '#2a140c', b: '#140805', c: '#3a1c10', rough: 0.85, gloss: 0.3})
    s.add('brass', slab([[-0.27, 0], [0, -0.23], [0.27, 0], [0, 0.23]], 0.02, 0.006, {holes: [[[-0.24, 0], [0, 0.205], [0.24, 0], [0, -0.205]]]}), {at: [x, 4.24, FRONT - 0.15], ...OLD_BRASS})
    s.add('brass', spark(0.07, 0.016), {at: [x, 4.24, FRONT - 0.15], ...OLD_BRASS})
  }
  for (let i = 0; i <= 10; i++) {
    const x = -2.72 + wide * i
    s.add('wood', slab([[-0.035, -0.38], [0.035, -0.38], [0.035, 0.26], [0.05, 0.3], [0.05, 0.4], [-0.05, 0.4], [-0.05, 0.3], [-0.035, 0.26]], 0.09, 0.014), {at: [x, 4.24, FRONT - 0.19], ...TIMBER, a: '#2a140c', b: '#140805', c: '#3a1c10', rough: 0.85, gloss: 0.3})
  }
  locker(s, -3.36, 1.28)
  locker(s, 6.36, 1.28)
}
/** A paneled box around the frieze of the street that sticks into the room: two doors, brass corners, a keyhole nobody has the key for. */
function locker(s, x, w) {
  const z = FRONT
  s.add('enamel', block(w, 1.31, 0.52, 0.02), {at: [x, 3.985, z - 0.28], ...BOTTLE})
  for (const [y, h] of [[4.24, 0.62], [3.51, 0.26]])
    for (const q of [-1, 1]) {
      s.add('enamel', block(w / 2 - 0.1, h, 0.05, 0.016), {at: [x + (q * w) / 4, y, z - 0.012], ...LACQUER})
      s.add('brass', slab([[-w / 4 + 0.09, -h / 2 + 0.04], [w / 4 - 0.09, -h / 2 + 0.04], [w / 4 - 0.09, h / 2 - 0.04], [-w / 4 + 0.09, h / 2 - 0.04]], 0.014, 0.004, {holes: [[[-w / 4 + 0.105, -h / 2 + 0.055], [-w / 4 + 0.105, h / 2 - 0.055], [w / 4 - 0.105, h / 2 - 0.055], [w / 4 - 0.105, -h / 2 + 0.055]]]}), {at: [x + (q * w) / 4, y, z + 0.01], ...OLD_BRASS})
      s.add('brass', slab([[0, 0], [0.13, 0], [0.12, 0.03], [0.03, 0.12], [0, 0.13]], 0.016, 0.005), {at: [x + (q * w) / 2, 3.34, z - 0.015], size: [-q, 1, 1], ...BRASS})
    }
  s.add('brass', mold([[0, 0], [0.012, 0], [0.026, 0.014], [0.026, 0.035], [0, 0.045]], [x - w / 2, 3.335, z - 0.01], [x + w / 2, 3.335, z - 0.01]), OLD_BRASS)
  s.add('brass', slab(Array.from({length: 12}, (_, i) => [0.055 * Math.sin((i / 12) * TAU), 0.075 * Math.cos((i / 12) * TAU)]), 0.02, 0.006), {at: [x, 4.2, z + 0.012], ...BRASS})
  s.add('enamel', slab(keyhole(0.07), 0.004, 0.001), {at: [x, 4.2, z + 0.031], ...NIGHT})
}
// ---------------------------------------------------------------- the way out
function wayOut(s) {
  const z = -7.48,
    X = 5.62
  s.add('enamel', turned([[0.19, 0.088], [0.19, 0.3], [0.165, 0.34], [0.12, 0.4], [0.115, 2.62], [0.13, 2.66]], 12), {at: [X, 0, z], ...BOTTLE})
  s.add('brass', turned([[0.12, 2.6], [0.145, 2.62], [0.145, 2.65], [0.125, 2.67], [0.125, 2.74], [0.16, 2.8], [0.185, 2.82], [0.185, 2.88], [0, 2.88]], 12), {at: [X, 0, z], ...BRASS})
  s.add('brass', turned([[0.2, 0.3], [0.2, 0.34], [0.17, 0.36], [0.13, 0.4], [0.13, 0.43], [0.11, 0.43]], 12), {at: [X, 0, z], ...OLD_BRASS})
  const side = [1, 0, 0],
    front = [0, 0, 1],
    mid = [6.26, 2.88, z],
    [rx, ry] = [0.6, 0.38]
  s.add('enamel', arch([[0, -0.08], [0.3, -0.08], [0.3, 0.05], [0, 0.05]], mid, rx, ry, side, front), BOTTLE)
  s.add('brass', arch([[-0.015, -0.09], [0.05, -0.09], [0.05, 0.075], [0.03, 0.09], [-0.015, 0.09]], mid, rx, ry, side, front), {...BRASS})
  s.add('brass', arch([[0.12, 0], [0.15, 0], [0.15, 0.07], [0.12, 0.07]], mid, rx, ry, side, front), {...OLD_BRASS})
  s.add('enamel', block(1.4, 0.34, 0.12, 0.01), {at: [6.3, 3.42, z - 0.02], ...BOTTLE})
  // a short curtain under the arch keeps the daylight of the street out; everybody walks through below it
  s.add('velvet', folds(5.66, 6.96, 2.16, 3.3, {seed: 14, rows: 3, wide: [0.09, 0.14], deep: 0.05}), {at: [0, 0, z + 0.09], smooth: 170, along: 'y', ...PLUM, a: '#2a0e2a'})
  s.add('brass', mold([[0, 0], [0.03, 0], [0.036, 0.014], [0.03, 0.03], [0, 0.03]], [5.66, 2.15, z + 0.12], [6.96, 2.15, z + 0.12]), BRASS)
  // bracket from the locker, lantern in front of it
  s.add('brass', tube([[6.4, 3.62, -6.78], [6.4, 3.7, -6.7], [6.4, 3.68, -6.61], [6.4, 3.56, -6.6]], 0.012, {n: 7}), {...BRASS})
  lantern(s, [6.4, 3.33, -6.6], {size: 0.8, chain: 0.03})
}
export function build() {
  const s = new Set3('shell')
  floor(s)
  wall(s)
  wayOut(s)
  return {group: s.finish()}
}
