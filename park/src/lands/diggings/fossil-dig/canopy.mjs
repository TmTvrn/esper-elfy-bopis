// The tent over the dig: eight rows of heavy canvas, each hung like a festoon behind the one before, so that no gap shows the stone slab.
// Every row has knots where a rope gathers it up. Folds run in bows from knot to knot. At the upper left the old canvas has torn, and the sun falls through the roof laths.
import {Set3, T, tube, block, ring, rope, turned, PI} from '../../../style/pbr/kit.mjs'
import {CANVAS, CANVAS_DEEP, CANVAS_SUN, PATCH, SUN, ROPE, BRASS, TIMBER, IRON, DARK_WOOD} from './looks.mjs'
import {random} from './rocks.mjs'
export const ready = true
const THREAD = {a: '#b88644', b: '#6a4018', c: '#e0b878', k: [400], wear: 0} // cloth: thick waxed thread
const TOP = 5.5
/** knots: where the row is tied up. z: its rope. long: how far it reaches back. sag: how deep the middle of a bow hangs. */
const ROWS = [
  {z: 3.0, long: 1.9, sag: 0.36, knots: [-8.4, -4.4, 0, 3.4, 5.7], seam: false},
  {z: 1.7, long: 2.0, sag: 0.4, knots: [-9.7, -6.2, -2.4, 1.6, 5.7], seam: false},
  {z: 0.1, long: 2.0, sag: 0.38, knots: [-9.7, -7.9, -4.9, -1.2, 2.6, 5.7], seam: false},
  {z: -1.45, long: 2.05, sag: 0.5, knots: [-9.7, -5.44, -2.31, 2.0, 5.7], seam: true},
  {z: -3.3, long: 1.9, sag: 0.52, knots: [-9.7, -8.0, -4.3, -0.4, 3.3, 5.7], seam: true},
  {z: -4.6, long: 2.2, sag: 0.54, knots: [-9.7, -6.6, -2.6, 1.2, 5.7], seam: true},
  {z: -6.3, long: 1.75, sag: 0.55, knots: [-9.7, -5.6, -1.7, 2.2, 5.7], seam: true},
  {z: -7.65, long: 1.7, sag: 0.57, knots: [-9.7, -6.1, -2.0, 1.85, 5.7], seam: true},
]
const mod = (a, b) => a - b * Math.floor(a / b)
/** A fold of heavy cloth, 0..1: it swells slowly and falls over quickly. */
const fold = t => {
  const s = mod(t, 1)
  return s < 0.7 ? Math.sin((PI / 2) * (s / 0.7)) : Math.cos((PI / 2) * ((s - 0.7) / 0.3))
}
/** The cloth of bow b in row r: u 0..1 from knot to knot, v 0..1 from the rope to the hem. */
function cloth(r, b, u, v) {
  const {z, long, sag, knots} = ROWS[r],
    [x0, x1] = [knots[b], knots[b + 1]],
    id = r * 5 + b * 3,
    bow = Math.pow(Math.sin(PI * Math.min(1, Math.max(0, u))), 0.72),
    skew = 0.12 * Math.sin(id * 2.1),
    start = z,
    end = z - long * (0.5 + 0.5 * bow),
    folds = (r === 3 && b === 1 ? 2 : 3) + (id % 3),
    lie = v + 0.05 * Math.sin(u * 5 + id) * bow * (1 - v)
  let y = TOP - 0.03 * bow - (0.1 + (sag - 0.1) * bow) * Math.pow(v, 1.25),
    depth = start + (end - start) * v
  const A = 0.17 * (0.16 + 0.84 * bow) * (0.35 + 0.65 * v) * (v > 0.9 ? (1 - v) * 7 + 0.3 : 1),
    f = fold(lie * folds + 0.35 * Math.sin(u * 3.1 + id * 1.7)) - 0.55,
    pinch = 0.02 * (Math.exp(-u * 9) + Math.exp(-(1 - u) * 9)) * Math.sin(v * 34 + id),
    small = 0.008 * Math.sin(u * 31 + v * 9 + id) * bow
  y -= A * f - pinch - small
  depth += A * f * 0.5
  return [x0 + (x1 - x0) * (u + skew * u * (1 - u) * v), Math.min(y, TOP + 0.02), depth]
}
const sheet = (at, n, m) => {
  const p = []
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const q of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) p.push(...at(q[0] / n, q[1] / m))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
/** The bow with the hole: old canvas that gave way. The cloth runs from a ragged edge, whose tatters hang, out to the four sides of the bow. */
const HOLE = {u: 0.4, v: 0.62, ru: 0.33, rv: 0.36}
function torn(r, b) {
  const N = 48, M = 7,
    at = (i, j) => {
      const a = (i / N) * 2 * PI, c = Math.cos(a), d = Math.sin(a), k = j / M,
        tear = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 7) - 0.16 * Math.max(0, Math.sin(a * 11 + 0.6)) ** 3,
        [u0, v0] = [HOLE.u + HOLE.ru * c * tear, HOLE.v + HOLE.rv * d * tear],
        far = Math.min(c > 0 ? (1 - HOLE.u) / c : c < 0 ? -HOLE.u / c : 99, d > 0 ? (1 - HOLE.v) / d : d < 0 ? -HOLE.v / d : 99),
        [u, v] = [u0 + (HOLE.u + far * c - u0) * k, v0 + (HOLE.v + far * d - v0) * k],
        p = cloth(r, b, Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))),
        lip = Math.exp(-k * 9)
      return [p[0] - 0.03 * c * lip, p[1] - lip * (0.05 + 0.06 * Math.max(0, Math.sin(a * 11 + 0.6)) ** 3), p[2] + 0.03 * d * lip]
    }
  return sheet((i, j) => at(i * N, j * M), N, M)
}
/** A thread bar from a to b: three sides, no ends, because there are eight hundred of them. */
const stitch = (s, a, b, r = 0.007, o) => {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    d = B.clone().sub(A).normalize(),
    e = new T.Vector3(0, 1, 0).cross(d).normalize(),
    f = d.clone().cross(e),
    at = (P, k) => P.clone().addScaledVector(e, r * Math.sin((k * 2 * PI) / 3)).addScaledVector(f, -r * Math.cos((k * 2 * PI) / 3)).toArray(),
    p = []
  for (let k = 0; k < 3; k++) p.push(...at(A, k), ...at(A, k + 1), ...at(B, k + 1), ...at(A, k), ...at(B, k + 1), ...at(B, k))
  s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), {...THREAD, side: 'both', ...o})
}
const tie = (s, at, r = 0.034) => {
  // a knot: two turns of rope around the running part, and a loose end
  s.add('rope', ring(r, r * 0.55, {n: 9, m: 6}), {at, turn: [PI / 2 + 0.3, 0.2, 0], ...ROPE})
  s.add('rope', ring(r * 0.92, r * 0.5, {n: 9, m: 6}), {at: [at[0], at[1] - r * 0.7, at[2]], turn: [PI / 2 - 0.25, 0, 0.2], ...ROPE})
  s.add('rope', tube([at, [at[0] + r * 1.3, at[1] - r * 2, at[2] + r], [at[0] + r * 1.1, at[1] - r * 4.4, at[2] + r * 0.4]], r * 0.36, {n: 5, steps: 5}), ROPE)
}
export function build() {
  const s = new Set3('canopy'),
    dice = random(77)
  const wave = s.part('billow') // one bow that breathes
  ROWS.forEach((row, r) => {
    for (let b = 0; b < row.knots.length - 1; b++) {
      const sun = r === 3 && b === 1,
        deep = r > 5 || (r > 3 && b > 2) || (r + b) % 4 === 3,
        look = sun ? CANVAS_SUN : deep ? CANVAS_DEEP : CANVAS,
        wide = row.knots[b + 1] - row.knots[b],
        n = Math.round(5 + wide * 2.1),
        moving = r === 5 && b === 1 ? {into: 'billow'} : {}
      s.add('cloth', sun ? torn(r, b) : sheet((u, v) => cloth(r, b, u, v), n, r < 3 ? 8 : 13), {...look, side: 'both', smooth: 62, wear: 0.2, ...moving})
      // the rolled hem and its seam
      const hem = Array.from({length: n + 1}, (_, i) => cloth(r, b, i / n, 1))
      s.add('cloth', tube(hem, 0.017, {n: 3, straight: true}), {...look, smooth: 62, wear: 0.2, ...moving})
      if (row.seam) {
        const count = Math.round(wide / 0.15)
        for (let i = 1; i < count - 1; i++) {
          const at = d => {
            const p = cloth(r, b, (i + d) / count, 0.905)
            return [p[0], p[1] - 0.008, p[2] + 0.006]
          }
          stitch(s, at(0.16 + 0.1 * dice()), at(0.72 + 0.12 * dice()), 0.0065, moving)
        }
      }
      // the knot: canvas gathered through a brass eyelet, rope up to the slab
      if (b && r > 2) {
        const p = cloth(r, b, 0, 1)
        s.add('brass', ring(0.052, 0.014, {n: 10, m: 5}), {at: [p[0], p[1] - 0.012, p[2]], turn: [0.25, 0.4 * Math.sin(b * 3 + r), 0], smooth: 60, ...BRASS})
        tie(s, [p[0], p[1] + 0.035, p[2] + 0.01], 0.03)
        s.add('rope', rope([p[0], p[1] + 0.03, p[2]], [p[0], TOP + 0.05, p[2] - 0.03], 0, 0.014, {n: 6, steps: 2}), ROPE)
      }
    }
  })
  // behind everything, so that nothing shows the slab
  s.add('cloth', block(15.4, 0.02, 13, 0.004), {at: [-2, 5.545, -3.5], ...CANVAS_DEEP, k: [150, 0, 0.25]})
  for (let i = 0; i < 6; i++) s.add('wood', block(0.46, 0.03, 13, 0.006), {at: [5.92 + i * 0.47, 5.54, -3.5], along: 'z', ...DARK_WOOD}) // on over the roof of Understone, where a strip of the slab showed

  // the sun window: warm sky behind a lattice of old roof laths
  const W = {x: -4.35, z: -2.7, w: 2.6, d: 1.7}
  // in shallow steps that look down toward the guest, because light seen at a slant looks dull
  const sky = [], S = 15
  for (let i = 0; i < S; i++) {
    const [x0, x1, z0, z1] = [W.x - W.w / 2, W.x + W.w / 2, W.z - W.d / 2 + (i * W.d) / S, W.z - W.d / 2 + ((i + 1) * W.d) / S], y0 = 5.545, y1 = 5.415
    sky.push(x0, y1, z0, x1, y1, z0, x1, y0, z1, x0, y1, z0, x1, y0, z1, x0, y0, z1, x1, y1, z0, x0, y1, z0, x0, y0, z0, x1, y1, z0, x0, y0, z0, x1, y0, z0)
  }
  s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sky, 3)), SUN)
  for (let i = 0; i < 7; i++) s.add('wood', block(0.034, 0.045, W.d + 0.1, 0.01), {at: [W.x - W.w / 2 + 0.2 + i * 0.48, 5.38, W.z], turn: [0, 0.5, 0], along: 'z', ...TIMBER, wear: 0.2})
  for (let i = 0; i < 3; i++) s.add('wood', block(W.w + 0.1, 0.05, 0.045, 0.012), {at: [W.x, 5.34, W.z - 0.62 + i * 0.6], turn: [0, 0.03 * (i - 1), 0], ...TIMBER, wear: 0.2})

  // the patch on the third row, sewn on in a hurry
  const at = (a, b) => {
    // a to the right, b down the slope, both 0..1
    const u = 0.3 + 0.19 * a + 0.05 * b,
      v = 0.3 + 0.3 * b - 0.09 * a,
      p = cloth(4, 2, u, v)
    return [p[0], p[1] - 0.02, p[2] + 0.012]
  }
  s.add('cloth', sheet((u, v) => at(u, v), 8, 6), {...PATCH, side: 'both', smooth: 60, wear: 0.2})
  const edge = [...Array.from({length: 8}, (_, i) => [i / 7, 0, 0, -1]), ...Array.from({length: 6}, (_, i) => [1, i / 5, 1, 0]), ...Array.from({length: 8}, (_, i) => [1 - i / 7, 1, 0, 1]), ...Array.from({length: 6}, (_, i) => [0, 1 - i / 5, -1, 0])]
  s.add('cloth', tube(edge.map(([a, b]) => at(a, b)), 0.01, {n: 4, straight: true}), PATCH)
  for (const [a, b, da, db] of edge) {
    const k = 0.08 + 0.03 * dice(),
      t = 0.05 * (dice() - 0.5),
      low = p => [p[0], p[1] - 0.014, p[2] + 0.008]
    stitch(s, low(at(a - da * k * 0.8 + t * db, b - db * k + t * da)), low(at(a + da * k * 0.8 - t * db, b + db * k - t * da)), 0.0105)
  }

  // ropes, their knots and the brass rings they run through
  const line = (a, b, sag, r = 0.017) => s.add('rope', rope(a, b, sag, r, {n: 5, steps: 12}), ROPE)
  const eye = (p, turn = [0, 0, 0], R = 0.06) => s.add('brass', ring(R, 0.017, {n: 16, m: 7}), {at: p, turn, smooth: 60, ...BRASS})
  // two long ones to brass rings on the west beam
  for (const [a, k, b, sag] of [[[-5.0, 5.42, -2.5], [-5.39, 5.0, -2.74], [-9.43, 4.5, -4.6], 0.16], [[-4.95, 5.42, -2.95], [-5.6, 5.0, -3.25], [-9.43, 4.5, -5.8], 0.2]]) {
    line(a, k, 0.02)
    tie(s, k, 0.042)
    line(k, b, sag)
    eye(b, [0, PI / 2, 0], 0.08)
    s.add('brass', turned([[0.05, 0], [0.05, 0.02], [0.022, 0.035], [0.022, 0.08], [0, 0.09]], 10), {at: [b[0] - 0.01, b[1] - 0.09, b[2]], smooth: 50, ...BRASS})
  }
  // two that hold the tail and the ribs of the giant, tied to each other and to the tent
  const K2 = [-5.4, 4.9, -3.72],
    K3 = [-3.55, 4.94, -3.62],
    K4 = [-2.56, 5.1, -3.66]
  line([-4.75, 5.42, -3.0], K2, 0.02)
  tie(s, K2, 0.042)
  line(K2, [-5.99, 4.58, -4.31], 0)
  line(K2, [-5.0, 4.76, -4.66], 0.05, 0.011)
  line([-3.27, 5.42, -3.05], K3, 0.02)
  tie(s, K3, 0.044)
  line(K3, [-4.37, 4.83, -4.65], 0)
  line(K3, K4, 0.05)
  line(K4, [-1.5, 5.42, -3.3], 0.05)
  s.add('steel', ring(0.026, 0.01, {n: 10, m: 6}), {at: K4, turn: [0, 0.7, 0], smooth: 60, ...IRON})
  // the short rope and ring that end at the back knot over the skull, and one down to the east beam
  line([2.16, 5.35, -7.1], [2.18, 5.0, -7.12], 0)
  tie(s, [2.18, 5.0, -7.12], 0.034)
  line([5.3, 5.42, -5.3], [4.5, 4.52, -5.75], 0.05)
  eye([4.49, 4.5, -5.77], [0, 0.6, 0], 0.075)

  // sun in the gap over the gantry, with the ribs of the roof before it
  for (const x of [-6.1, -2.0, 1.85, 4.95]) s.add('lamp', block(x > 4 ? 1.1 : 2.3, 0.36, 0.02, 0.004), {at: [x, 5.31, -9.98], ...SUN})
  for (const x of [-6.1, -2.0, 1.85, 4.95]) {
    s.add('wood', block(2.6, 0.05, 0.05, 0.01), {at: [x, 5.3, -9.93], ...TIMBER, wear: 0.2})
    for (let i = -3; i <= 3; i++) s.add('wood', block(0.045, 0.4, 0.045, 0.01), {at: [x + i * 0.36, 5.31, -9.95], turn: [0, 0, 0.55 * Math.sign(i)], along: 'y', ...TIMBER, wear: 0.2})
  }

  // valances to the west and to the east: pleated, with a scalloped edge and a tassel of brass at every tip
  for (const [x, y0, side] of [[-9.8, 4.3, 1], [5.6, 4.32, -1]]) {
    const z0 = side > 0 ? -0.4 : -3.2,
      n = 70,
      f = (u, v) => {
        const z = z0 + (-10 - z0) * u,
          t = mod(z, 1.2) / 1.2,
          y = 5.54 + (y0 - 5.54 + 0.13 * (1 - Math.sin(PI * t))) * v
        return [x + side * (0.03 * Math.sin(z * 21) + 0.02 * Math.sin(z * 47 + 1)) * (0.3 + v), y, z]
      }
    s.add('cloth', sheet(f, n, 5), {...CANVAS_DEEP, side: 'both', smooth: 62, wear: 0.2})
    s.add('cloth', tube(Array.from({length: n + 1}, (_, i) => f(i / n, 1)), 0.016, {n: 4, straight: true}), {...CANVAS_DEEP, side: 'both', smooth: 62, wear: 0.2})
    for (let i = 0; i < 60; i++) {
      const a = f((i + 0.2) / 60, 0.9),
        b = f((i + 0.75) / 60, 0.9)
      stitch(s, [a[0] + side * 0.012, a[1], a[2]], [b[0] + side * 0.012, b[1], b[2]], 0.007)
    }
  }
  return {
    group: s.finish(),
    tick: t => {
      // the wind lifts one bow by two centimeters, very slowly
      wave.position.y = 0.012 * (Math.cos(t * 0.6) - 1)
    },
  }
}
