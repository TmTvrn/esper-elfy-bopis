// The emerald ceiling: lacquered fields between brass beams, and over them the springs of the vault: flat green bands that unroll from one
// arbor to the next, with set opals as their jewels. brief.md says how it ends up.
import {Set3, block, turned, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, mold, stud} from './parts.mjs'
export const ready = true
const {LACQUER, SPIRAL, BOTTLE, TIMBER, OPAL} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}
export const BEAMS = [-2.5, 0.5, 3.5, 6.5]
export const COILS = [[-3.25, 0.7], [-1, 1.24], [2, 1.24], [5, 1.24]] // middle x and half width of each field
export const ROWS = [-1.18, -3.69, -6.2] // z of the coils in every field
const FIELD = 4.71 // the lacquer; the bands hang below it, down to 4.64
const DOWN = [0, -1, 0]

/** Middle line of one arm from the arbor outward: [x, z, half width]. m: 0 leaves toward the guest, 1 away from him. */
function arm([x, rx], z, m, n) {
  return Array.from({length: n + 1}, (_, i) => {
    const t = 0.1 + 0.9 * (i / n) ** 0.85,
      a = ((t - 0.06) / 0.94) * 7.68 + m * PI,
      r = 0.84 * t
    return [x + rx * Math.cos(a) * r, z + 1.15 * Math.sin(a) * r, 0.165 * t * Math.sqrt(rx * 1.15)]
  })
}
/** From one arm's end to the next coil's, in a soft S. */
function link(a, b, k) {
  const p = a.at(-1),
    q = b.at(-1),
    before = a.at(-2),
    after = b.at(-2),
    dir = (u, v) => [u[0] - v[0], u[1] - v[1]].map((c, _, l) => c / Math.hypot(...l)),
    [d, e] = [dir(p, before), dir(q, after)]
  return [1, 2, 3, 4].map(i => {
    const t = i / 5,
      w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3],
      P = [p, [p[0] + d[0] * k, p[1] + d[1] * k], [q[0] + e[0] * k, q[1] + e[1] * k], q]
    return [0, 1].map(c => w.reduce((s, v, j) => s + v * P[j][c], 0)).concat(p[2] + (q[2] - p[2]) * t)
  })
}
/** The band itself: a dark trough, the green spring in it, and a rolled brass edge on both sides. */
function band(s, line) {
  const frames = line.map(([x, z, w], i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return {at: [x, 0, z], n: [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l], w}
    }),
    lay = (outline, y) => sweep(outline, frames.map(({at, n, w}) => ({at: [at[0], y, at[2]], u: n.map(c => c * w), v: DOWN})), {open: true})
  s.add('enamel', lay([[1.32, -0.05], [1.26, 0.012], [-1.26, 0.012], [-1.32, -0.05]], FIELD), {smooth: 30, ...BOTTLE})
  s.add('enamel', lay([[1, 0], [0.97, 0.034], [0.72, 0.062], [0.3, 0.072], [-0.3, 0.072], [-0.72, 0.062], [-0.97, 0.034], [-1, 0]], FIELD - 0.008), {smooth: 60, ...SPIRAL})
  for (const q of [-1, 1]) s.add('brass', lay([[q * 0.86, 0.03], [q * 0.93, 0.052], [q * 1.04, 0.02]], FIELD - 0.008), BRASS)
}
/** An opal in its setting: a pleated dome of glass, low in a rolled brass ring. The small ones are a plain cut stone. */
function jewel(s, x, z, r, y = FIELD - 0.074) {
  const pos = [],
    big = r > 0.055,
    cuts = big ? 12 : 8,
    at = (k, i, d) => [x + r * k * Math.cos((i / cuts) * TAU), y - d, z + r * k * Math.sin((i / cuts) * TAU)]
  for (let i = 0; i < cuts; i++) {
    if (!big) pos.push(x, y - 0.022, z, ...at(0.96, i, 0.004), ...at(0.96, i + 1, 0.004))
    else {
      const [a, b] = [at(0.52, i, i % 2 ? 0.034 : 0.024), at(0.52, i + 1, i % 2 ? 0.024 : 0.034)],
        [c, d] = [at(0.96, i, 0), at(0.96, i + 1, 0)]
      pos.push(x, y - 0.034, z, ...a, ...b, ...a, ...c, ...b, ...b, ...c, ...d)
    }
  }
  s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), OPAL)
  s.add('brass', turned([[r * 1.22, -0.006], [r * 1.08, 0.024], [r * 0.92, 0.012]], r > 0.08 && z > -5 ? 13 : big ? 9 : 5), {at: [x, y + 0.004, z], turn: [PI, 0, 0], ...BRASS})
}
/** Under the plates of the crown nobody sees the ceiling, and the halo of a jewel up there would shine through them. */
export const covered = (x, z, k = 0.97) => [[0, -4.3, 1.4, 1.12], [3.02, -4.4, 1.4, 1.18], [1.55, -4.12, 2.08, 1.46]].some(([a, b, rx, rz]) => ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2 < k * k)
/** Jewels along a band, as far apart as they are large. */
function jewels(s, line) {
  let gap = 0.1
  for (let i = 1; i < line.length; i++) {
    const [x0, z0, w0] = line[i - 1],
      [x1, z1, w1] = line[i],
      l = Math.hypot(x1 - x0, z1 - z0)
    let at = gap
    while (at < l) {
      const t = at / l,
        w = w0 + (w1 - w0) * t,
        [x, z] = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]
      if (w > 0.042 && !covered(x, z)) jewel(s, x, z, w * 0.64)
      at += Math.max(0.135, w * 2.75)
    }
    gap = at - l
  }
}
/** The arbor a spring is wound on: a ratchet wheel with a square nut. */
function arbor(s, x, z, r, into) {
  const o = into ? {at: [0, 0, 0], into} : {at: [x, FIELD - 0.03, z]},
    teeth = Array.from({length: 24}, (_, i) => [(i % 2 ? r : r * 0.8) * Math.cos((i / 24) * TAU + (i % 2 ? 0.1 : 0)), (i % 2 ? r : r * 0.8) * Math.sin((i / 24) * TAU + (i % 2 ? 0.1 : 0))])
  s.add('brass', sweep(teeth, [[0, 0.03], [0, -0.022]].map(([, y]) => ({at: [0, y, 0], u: [1, 0, 0], v: [0, 0, 1]}))), {...o, ...OLD_BRASS})
  s.add('brass', turned([[r * 0.62, 0], [r * 0.6, 0.018], [r * 0.4, 0.028], [0, 0.028]], 10), {...o, at: [o.at[0], o.at[1] - 0.02, o.at[2]], turn: [PI, 0, 0], ...BRASS})
  s.add('brass', block(r * 0.42, 0.03, r * 0.42, 0.006), {...o, at: [o.at[0], o.at[1] - 0.056, o.at[2]], turn: [0, 0.5, 0], ...BRASS})
}
/** The clamp that holds the free end of a spring. */
function clamp(s, [x, z, w], [u, v]) {
  const turn = [0, Math.atan2(u, v), 0]
  s.add('brass', block(w * 2.5, 0.075, 0.12, 0.014), {at: [x, FIELD - 0.035, z], turn, ...OLD_BRASS})
  for (const q of [-1, 1]) s.add('brass', stud(0.026, 0.016), {at: [x + q * w * 0.8 * Math.cos(turn[1]), FIELD - 0.072, z - q * w * 0.8 * Math.sin(turn[1])], turn: [PI, 0, 0], ...BRASS})
}
/** One lacquered plate, a little hollow like the inside of a lid. */
function plate(x0, x1, z0, z1) {
  const n = 6,
    m = 6,
    pos = [],
    at = (i, j) => {
      const [u, v] = [(i / n) * 2 - 1, (j / m) * 2 - 1]
      return [x0 + ((x1 - x0) * i) / n, FIELD + 0.035 * (1 - u ** 4) * (1 - v ** 4), z0 + ((z1 - z0) * j) / m]
    }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) pos.push(...at(i, j), ...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j), ...at(i + 1, j + 1), ...at(i, j + 1))
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  return z1 > z0 ? g : (pos.forEach((_, i) => i % 9 === 0 && [0, 1, 2].forEach(k => ([pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]]))), new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)))
}

export function build() {
  const s = new Set3('ceiling'),
    turning = []
  // fields
  const cuts = [-4, ...BEAMS.flatMap(x => [x - 0.15, x + 0.15]), 7]
  for (let i = 0; i < cuts.length; i += 2)
    for (const [z0, z1] of [[0.34, -2.43], [-2.442, -4.94], [-4.952, -7.3]]) s.add('enamel', plate(cuts[i], cuts[i + 1], z0, z1), {smooth: 40, ...LACQUER, k: [0.45]}) // old lacquer: clouds, hairlines, a few flecks of gold
  s.add('enamel', block(11, 0.03, 7.7, 0.004), {at: [1.5, 4.785, -3.5], ...BOTTLE}) // behind the seams
  for (const z of [-2.436, -4.946]) s.add('brass', mold([[-0.02, 0.03], [-0.02, -0.004], [-0.008, -0.012], [0.008, -0.012], [0.02, -0.004], [0.02, 0.03]], [-4, FIELD, z], [7, FIELD, z], [0, 0, 1]), OLD_BRASS)
  // springs
  COILS.forEach((coil, c) => {
    const arms = ROWS.map((z, r) => [0, 1].map(m => arm(coil, z, m, r === 2 ? 22 : 28))),
      lines = [arms[0][0], [...arms[0][1], ...link(arms[0][1], arms[1][0], coil[1] * 0.3), ...[...arms[1][0]].reverse()], [...arms[1][1], ...link(arms[1][1], arms[2][0], coil[1] * 0.3), ...[...arms[2][0]].reverse()], arms[2][1]]
    for (const l of lines) band(s, l), jewels(s, l)
    for (const l of [lines[0], lines[3]]) clamp(s, l.at(-1), [l.at(-1)[0] - l.at(-2)[0], l.at(-1)[1] - l.at(-2)[1]])
    ROWS.forEach((z, r) => {
      const big = c ? 0.13 : 0.1,
        name = c === 2 ? 'arbor' + r : ''
      if (name) turning.push(s.part(name, [coil[0], FIELD - 0.03, z]))
      arbor(s, coil[0], z, big, name)
    })
  })
  // beams: a dark wooden heart between stepped brass, with a small lamp every half meter
  const side = q => [[q * 0.1, 4.8], [q * 0.1, 4.545], [q * 0.115, 4.524], [q * 0.135, 4.524], [q * 0.142, 4.555], [q * 0.158, 4.562], [q * 0.165, 4.59], [q * 0.182, 4.598], [q * 0.19, 4.64], [q * 0.205, 4.655], [q * 0.205, 4.8]]
  for (const x of BEAMS) {
    const ends = [0.33, -7.05].map(z => ({at: [x, 0, z], u: [1, 0, 0], v: [0, 1, 0]}))
    for (const q of [-1, 1]) s.add('brass', sweep(side(q), ends), BRASS)
    s.add('wood', sweep([[-0.11, 4.8], [-0.11, 4.548], [-0.06, 4.548], [-0.052, 4.558], [0.052, 4.558], [0.06, 4.548], [0.11, 4.548], [0.11, 4.8]], ends), {along: 'z', ...TIMBER, gloss: 0.5})
    for (let z = 0.02; z > -6.8; z -= 0.56) if (!covered(x, z)) jewel(s, x, z, 0.036, 4.552)
    for (const z of [0.16, -2.436, -4.946]) {
      s.add('brass', block(0.44, 0.05, 0.09, 0.014), {at: [x, 4.53, z], ...OLD_BRASS}) // straps with rivets where the beam was joined
      for (const q of [-1, 1]) s.add('brass', stud(0.018, 0.012), {at: [x + q * 0.15, 4.506, z], turn: [PI, 0, 0], ...BRASS})
    }
  }
  // the joint to the walls
  const angle = [[0, 0.1], [0, -0.09], [0.02, -0.095], [0.032, -0.07], [0.036, -0.03], [0.07, -0.012], [0.085, 0.02], [0.085, 0.1]]
  s.add('brass', mold(angle, [-3.99, FIELD, 0.34], [-3.99, FIELD, -7.3], [1, 0, 0]), OLD_BRASS)
  s.add('brass', mold(angle, [6.99, FIELD, 0.34], [6.99, FIELD, -7.3], [-1, 0, 0]), OLD_BRASS)
  s.add('brass', mold(angle, [-4, FIELD - 0.02, 0.35], [7, FIELD - 0.02, 0.35], [0, 0, -1]), OLD_BRASS)
  return {
    group: s.finish(),
    // the arbors of the middle springs feel their way forth and back, like a balance wheel at night
    tick: t => turning.forEach((g, i) => (g.rotation.y = 0.17 * Math.sin((t / 12) * TAU + i * 1.3))),
  }
}
