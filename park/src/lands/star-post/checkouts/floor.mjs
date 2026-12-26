// The floor of the checkouts: slabs of polished violet stone laid by hand, six waiting rugs, and what is let into the stone. Everything a cart
// rolls over stays below y 0.03.
import {Set3, T, turned, slab, tube, PI, TAU} from '../../../style/pbr/kit.mjs'
import {SLAB, GOLD, DARK_GOLD, INK, MUSTARD, FRINGE} from './looks.mjs'
import {word} from './letters.mjs'
export const ready = true
export const QUEUES = [-4.125, -1.725, 0.675, 3.075, 5.475, 7.875] // middle of the way to desk 1 … 6
const TOP = 0.01,
  CREAM = {a: '#e6d2b4', b: '#7c6450', c: '#cfb490', rough: 0.4, coat: 0.5, wear: 0.28},
  BRIGHT = {a: '#ffc648', b: '#7a4a14', c: '#8a6a30', rough: 0.3, wear: 0.4}, // brass that is polished by feet every day
  MATT = {...INK, a: '#121020', rough: 0.5, coat: 0, gloss: 0.15, wear: 0.35}, // plates in the floor: walked dull, or the sun would bleach them
  COPPER = {a: '#b8743c', b: '#5a3214', c: '#6a5030', wear: 0.3},
  MINT = {a: '#5fd0b4', b: '#1f5c52', c: '#46a894', rough: 0.4, coat: 0.5, wear: 0.5}
const dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

const shape = (pos, uv) => {
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  return uv ? g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)) : g
}
/** One flagstone. ring: its corners [x, z], so that the top faces up. The rim is ground off all round. */
function flag(ring, cut = 0.012, low = 0.006) {
  const n = ring.length,
    mid = [0, 1].map(k => ring.reduce((s, p) => s + p[k], 0) / n),
    inner = ring.map((p, i) => {
      const a = ring[(i + n - 1) % n],
        b = ring[(i + 1) % n],
        u = [p[0] - a[0], p[1] - a[1]],
        v = [b[0] - p[0], b[1] - p[1]],
        lu = Math.hypot(...u) || 1,
        lv = Math.hypot(...v) || 1,
        m = [u[1] / lu + v[1] / lv, -u[0] / lu - v[0] / lv],
        l = m[0] ** 2 + m[1] ** 2 || 1,
        s = Math.sign((mid[0] - p[0]) * m[0] + (mid[1] - p[1]) * m[1]) || 1
      return [p[0] + (s * m[0] * 2 * cut) / l, p[1] + (s * m[1] * 2 * cut) / l]
    }),
    pos = [],
    up = ([x, z], y) => [x, y, z]
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    pos.push(...up(mid, TOP), ...up(inner[i], TOP), ...up(inner[j], TOP))
    pos.push(...up(inner[i], TOP), ...up(ring[i], TOP - low), ...up(ring[j], TOP - low), ...up(inner[i], TOP), ...up(ring[j], TOP - low), ...up(inner[j], TOP))
  }
  return shape(pos)
}
/** A flat ring that looks up. */
const hoop = (r0, r1, y, n = 40) => turned([[r1, y], [r0, y]], n)
/** A folded star that lies on the ground: [the lit half of every ray, the other half]. rays: the length of each ray in turn. */
function folded(rays, waist, y, high = 0.005, turn = 0) {
  const n = rays.length,
    halves = [[], []],
    at = (r, a, h) => [r * Math.sin(a + turn), h, r * Math.cos(a + turn)]
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      d = PI / n,
      tip = at(rays[i], a, y),
      left = at(waist, a - d, y),
      right = at(waist, a + d, y),
      mid = [0, y + high, 0]
    halves[0].push(...mid, ...left, ...tip)
    halves[1].push(...mid, ...tip, ...right)
  }
  return halves.map(p => shape(p))
}
const EIGHT = (long, short) => Array.from({length: 8}, (_, i) => (i % 2 ? short : long))

/** The rug itself: a thick weave that does not lie quite flat. uv counts meters from its middle, the material weaves the border from it. */
function rug(w, l, roll) {
  const X = [-0.5, -0.493, -0.35, -0.17, 0, 0.17, 0.35, 0.493, 0.5].map(k => k * w),
    Z = [-0.5, -0.4965, ...Array.from({length: 11}, (_, i) => (i + 1) / 12 - 0.5), 0.4965, 0.5].map(k => k * l),
    wave = [roll() * 6, roll() * 6, roll() * 6],
    at = (i, j) => {
      const x = X[i],
        z = Z[j],
        edge = i === 0 || j === 0 || i === X.length - 1 || j === Z.length - 1
      return [x + 0.006 * Math.sin(z * 5 + wave[0]) * Math.abs(x), edge ? TOP - 0.001 : 0.0205 + 0.002 * Math.sin(x * 4.1 + wave[1]) * Math.sin(z * 3.3 + wave[2]), z]
    },
    pos = [],
    uv = []
  for (let i = 0; i < X.length - 1; i++)
    for (let j = 0; j < Z.length - 1; j++)
      for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) pos.push(...at(a, b)), uv.push(X[a], Z[b])
  return shape(pos, uv)
}
/** One tassel, growing along +z from the rug: a knot, a waist and a flat brush. */
function tassel(long, lean, fat) {
  const cut = [[0, 0.011, 0.016], [0.13, 0.019, 0.019], [0.3, 0.013, 0.014], [0.65, 0.021, 0.0165], [1, 0.017, 0.004]],
    P = cut.map(([t, w, h]) => {
      const x = lean * t * t,
        z = long * t
      return [[x - w * fat, 0.002, z], [x - w * fat * 0.4, h, z], [x + w * fat * 0.45, h * 0.92, z], [x + w * fat, 0.002, z]]
    }),
    pos = []
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 3; k++) pos.push(...P[i][k], ...P[i + 1][k], ...P[i + 1][k + 1], ...P[i][k], ...P[i + 1][k + 1], ...P[i][k + 1])
  return shape(pos)
}

export function build() {
  const s = new Set3('floor'),
    roll = dice(4711)
  // ---- flagstones. Rows from the counter side to the windows, and every row has joints of its own
  const X0 = -5.9,
    X1 = 22.42,
    Z0 = -2.28,
    Z1 = 9.76,
    TONES = [SLAB, {...SLAB, a: '#b894b4', b: '#54405e'}, {...SLAB, a: '#ecc6cc', b: '#80607a'}, {...SLAB, a: '#c4a4cc', b: '#5c4a72', rough: 0.3}]
  s.add('stone', shape([X0, 0, -2.35, X0, 0, Z1, X1, 0, Z1, X0, 0, -2.35, X1, 0, Z1, X1, 0, -2.35]), {a: '#3a2a48', b: '#1c1426', c: '#4a3658', wear: 0})
  const rows = [Z0]
  while (rows.at(-1) < Z1 - 1.7) rows.push(rows.at(-1) + 0.95 + 0.5 * roll())
  rows.push(Z1)
  const slope = rows.map((_, i) => (i === 0 || i === rows.length - 1 ? [0, 0, 0] : [0.05 * (roll() - 0.5), roll() * 6, 0.11])),
    line = (i, x) => rows[i] + slope[i][0] * (x - 8) * 0.3 + slope[i][2] * Math.sin(x * 0.55 + slope[i][1]),
    GAP = 0.0055
  for (let r = 0; r < rows.length - 1; r++) {
    let x = X0,
      skew = 0
    while (x < X1 - 0.01) {
      let next = x + 1 + 0.75 * roll()
      if (next > X1 - 0.8) next = X1
      const lean = next === X1 ? 0 : 0.34 * (roll() - 0.5),
        ring = [[x + skew + GAP, line(r, x + skew) + GAP], [x - skew + GAP, line(r + 1, x - skew) - GAP], [next - lean - GAP, line(r + 1, next - lean) - GAP], [next + lean - GAP, line(r, next + lean) + GAP]]
      // here and there a corner is gone
      if (roll() < 0.3) {
        const c = Math.floor(roll() * 4),
          p = ring[c],
          a = ring[(c + 3) % 4],
          b = ring[(c + 1) % 4],
          to = (q, d) => {
            const l = Math.hypot(q[0] - p[0], q[1] - p[1])
            return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l]
          },
          d = 0.03 + 0.05 * roll()
        ring.splice(c, 1, to(a, d), to(b, d * 0.7))
      }
      s.add('resin', flag(ring), TONES[Math.floor(roll() * 4)])
      x = next
      skew = lean
    }
  }
  s.add('brass', shape([X0, TOP + 0.001, -2.33, X0, TOP + 0.001, -2.29, X1, TOP + 0.001, -2.29, X0, TOP + 0.001, -2.33, X1, TOP + 0.001, -2.29, X1, TOP + 0.001, -2.33]), GOLD)
  // Three slabs broke long ago and were mended with brass.
  for (const [x, z, a, l] of [[2.05, 1.2, 0.5, 0.9], [4.6, 4.75, 2.3, 0.7], [-0.62, 1.05, -0.7, 0.8], [8.9, 5.9, 1.2, 0.8]]) {
    let p = [x, z]
    const turns = Array.from({length: 7}, (_, i) => a + 0.9 * (roll() - 0.5) + 0.05 * i),
      path = [p, ...turns.map(t => (p = [p[0] + (l / 7) * Math.sin(t), p[1] + (l / 7) * Math.cos(t)]))],
      pos = []
    for (let i = 0; i < 7; i++) {
      const [w0, w1] = [i, i + 1].map(k => 0.0055 * Math.sin((k / 7) * PI) ** 0.5 + 0.0008),
        n = [Math.cos(turns[i]), -Math.sin(turns[i])],
        c = (q, w) => [q[0] + n[0] * w, TOP + 0.0022, q[1] + n[1] * w]
      pos.push(...c(path[i], w0), ...c(path[i], -w0), ...c(path[i + 1], -w1), ...c(path[i], w0), ...c(path[i + 1], -w1), ...c(path[i + 1], w1))
    }
    s.add('brass', shape(pos), GOLD)
  }

  // ---- the way to a desk: number, arrows, rug
  const plate = slab([[-0.6, -0.35], [0.6, -0.35], [0.625, -0.325], [0.625, 0.325], [0.6, 0.35], [-0.6, 0.35], [-0.625, 0.325], [-0.625, -0.325]], 0.01, 0.003),
    rim = slab([[-0.6, -0.35], [0.6, -0.35], [0.625, -0.325], [0.625, 0.325], [0.6, 0.35], [-0.6, 0.35], [-0.625, 0.325], [-0.625, -0.325]], 0.012, 0.002, {holes: [[[-0.594, -0.336], [-0.611, -0.319], [-0.611, 0.319], [-0.594, 0.336], [0.594, 0.336], [0.611, 0.319], [0.611, -0.319], [0.594, -0.336]]]}),
    chevron = slab([[0, 0.13], [-0.4, -0.09], [-0.4, -0.2], [0, 0.02], [0.4, -0.2], [0.4, -0.09]], 0.008, 0.003),
    FLAT = [-PI / 2, PI, 0] // lies on the ground and reads from the side the guest comes from
  QUEUES.forEach((x, i) => {
    s.add('enamel', turned([[0.455, 0.004], [0.452, 0.015], [0.445, 0.017], [0, 0.017]], 36), {at: [x, 0, 0.42], ...MATT})
    s.add('enamel', hoop(0.408, 0.424, 0.02, 36), {at: [x, 0, 0.42], ...CREAM})
    s.add('enamel', hoop(0.376, 0.383, 0.02, 36), {at: [x, 0, 0.42], ...CREAM})
    s.add('enamel', word(String(i + 1), {size: 0.46, depth: 0.004, bevel: 0.0012, fat: 1.05}).solid, {at: [x, 0.0165, 0.42], turn: FLAT, ...CREAM})
    for (const e of [-1, 1]) for (const [k, g] of folded([0.05, 0.03, 0.05, 0.03], 0.013, 0.0175, 0.003).entries()) s.add('brass', g, {at: [x + e * 0.29, 0, 0.42], ...(k ? DARK_GOLD : GOLD)})
    s.add('enamel', plate, {at: [x, 0.0095, 1.23], turn: FLAT, ...MATT})
    s.add('brass', rim, {at: [x, 0.0095, 1.23], turn: FLAT, ...BRIGHT, rough: 0.5})
    for (const z of [1.11, 1.37]) s.add('brass', chevron, {at: [x, 0.0185, z], turn: FLAT, ...BRIGHT})
    for (const a of [-1, 1]) for (const b of [-1, 1]) s.add('brass', turned([[0.014, 0.018], [0.012, 0.0225], [0, 0.024]], 8), {at: [x + a * 0.56, 0, 1.23 + b * 0.285], ...DARK_GOLD})

    const tilt = [0.012, -0.008, 0.01, -0.012, 0.006, -0.01][i] // nobody lays six rugs in one line
    const m = new T.Matrix4().makeRotationY(tilt).setPosition(x, 0, 2.88)
    s.add('rug', rug(1.3, 2.5, roll), {matrix: m, ...MUSTARD, k: [62, 0.65, 1.25], a: '#936c26', b: '#42220f', c: '#b48a3c', wear: 0.6, smooth: 30})
    for (const [k, g] of folded([0.4, 0.3, 0.4, 0.3], 0.125, 0.0222, 0.0072, 0.12).entries()) s.add('brass', g, {matrix: m, ...(k ? COPPER : BRIGHT)})
    s.add('brass', folded([0.425, 0.32, 0.425, 0.32], 0.134, 0.0215, 0.0035, 0.12)[0], {matrix: m, ...BRIGHT})
    s.add('brass', folded([0.425, 0.32, 0.425, 0.32], 0.134, 0.0215, 0.0035, 0.12)[1], {matrix: m, ...BRIGHT})
    for (const e of [-1, 1]) s.add('rope', tube(Array.from({length: 9}, (_, k) => [e * 0.648 + 0.004 * Math.sin(k * 2.1 + i), 0.0165, -1.24 + 0.31 * k]), 0.0105, {n: 6, steps: 16}), {matrix: m, ...FRINGE, smooth: 60})
    for (const e of [-1, 1])
      for (let k = 0; k < 22; k++)
        s.add('cloth', tassel(0.082 + 0.028 * roll(), 0.05 * (roll() - 0.5), 1.12 + 0.28 * roll()), {at: [-0.628 + k * 0.0598, TOP - 0.001 + 0.0015 * (k % 2), e * 1.246], turn: [0, (e < 0 ? PI : 0) + 0.25 * (roll() - 0.5), 0], matrix: m, ...FRINGE, k: [400, 0.4]})
  })

  // ---- stars let into the stone
  for (const [x, z, r, turn] of [[3.72, 1.65, 0.5, 0.2], [0.61, 5.34, 0.5, 0], [9.72, 1.55, 0.6, 0.1], [12.2, -1.2, 0.98, 0], [-3, 5.6, 0.5, 0.15], [16.6, 3.6, 1.1, 0]]) {
    const y = TOP + 0.0025
    for (const [a, b, look] of [[0.965, 1, CREAM], [0.9, 0.915, CREAM], [0.6, 0.63, CREAM]]) s.add('enamel', hoop(a * r, b * r, y, 36), {at: [x, 0, z], ...look})
    const [a, b] = folded(EIGHT(0.86 * r, 0.52 * r), 0.2 * r, y + 0.0005, 0.004, turn)
    s.add('enamel', a, {at: [x, 0, z], ...CREAM})
    s.add('brass', b, {at: [x, 0, z], ...DARK_GOLD})
    for (let i = 0; i < 16; i++) s.add('brass', shape([-0.006, y, 0.925 * r, -0.006, y, 0.955 * r, 0.006, y, 0.955 * r, -0.006, y, 0.925 * r, 0.006, y, 0.955 * r, 0.006, y, 0.925 * r]), {at: [x, 0, z], turn: [0, (i * PI) / 8 + turn, 0], ...GOLD})
  }
  // where you stand to pay, and where the wrapped things go out
  const bar = (w, d) => shape([-w / 2, TOP + 0.0025, -d / 2, -w / 2, TOP + 0.0025, d / 2, w / 2, TOP + 0.0025, d / 2, -w / 2, TOP + 0.0025, -d / 2, w / 2, TOP + 0.0025, d / 2, w / 2, TOP + 0.0025, -d / 2])
  for (const x of QUEUES.map(q => q - 0.4)) {
    for (const e of [-1, 1]) {
      s.add('enamel', bar(1.7, 0.03), {at: [x, 0, 7.85 + e * 0.295], ...MINT})
      s.add('enamel', bar(1.56, 0.01), {at: [x, 0, 7.85 + e * 0.255], ...MINT})
    }
    s.add('brass', hoop(0.165, 0.19, TOP + 0.003, 32), {at: [x, 0, 7.85], ...GOLD})
    for (const [k, g] of folded(EIGHT(0.13, 0.07), 0.034, TOP + 0.002, 0.003).entries()) s.add('brass', g, {at: [x, 0, 7.85], ...(k ? DARK_GOLD : GOLD)})
  }
  for (const z of [8.4, 9.3]) s.add('enamel', slab([[0, 0.2], [-0.5, -0.1], [-0.5, -0.22], [0, 0.08], [0.5, -0.22], [0.5, -0.1]], 0.005, 0.0015), {at: [12.6, TOP - 0.001, z], turn: FLAT, ...MINT})
  return {group: s.finish()}
}
