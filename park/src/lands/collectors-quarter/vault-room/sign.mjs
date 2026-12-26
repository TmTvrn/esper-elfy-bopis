// The drum with the name FIGURE VAULT around the crown: a band of dark blue enamel between two rolled brass rims, letters with cream faces,
// and the house sign, an eye over a keyhole. The eye looks to and fro.
import {Set3, slab, tube, ring, block, turned, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, stud, almond, keyhole} from './parts.mjs'
export const ready = true
const {NAVY, NIGHT, CREAM, TIMBER} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}
const YAW = -0.12, // the oval is turned a little, toward whoever comes in from the street
  [C, S] = [Math.cos(YAW), Math.sin(YAW)]
/** A point of the drum: a in radians from the front, + to the right. out: meters in front of the band. */
export const drum = (a, y, out = 0) => {
  const [u, w] = [(2.22 + out) * Math.sin(a), (1.78 + out) * Math.cos(a)]
  return [1.6 + u * C + w * S, y, -4.05 - u * S + w * C]
}
export const LOW = 3.93, // the blue band
  HIGH = 4.42
const [FROM, TO] = [-1.13, 1.13], // the band ends here, the rims go on
  EYE = -0.09,
  BIG = 0.86 // size of the house sign
// the way along the band in meters, 0 at a = 0
const WAY = Array.from({length: 801}, (_, i) => -2 + i / 200)
const ALONG = WAY.reduce((l, a, i) => (l.push(i ? l[i - 1] + Math.hypot(2.22 * Math.cos(a), 1.78 * Math.sin(a)) / 200 : 0), l), [])
const far = a => ALONG[Math.round((a + 2) * 200)],
  back = l => {
    let i = 1
    while (i < 800 && ALONG[i] < l) i++
    return WAY[i - 1] + (l - ALONG[i - 1]) / (ALONG[i] - ALONG[i - 1]) / 200
  }
/** Which way the band faces at a. */
const facing = a => Math.atan2(Math.sin(a) * 1.78, Math.cos(a) * 2.22) + YAW
/** Bends a flat thing (x along, y up, z out) around the drum, its x 0 at angle a. */
const round = (g, a, y = 0, out = 0) => {
  g = g.index ? g.toNonIndexed() : g
  const P = g.attributes.position,
    l0 = far(a)
  for (let i = 0; i < P.count; i++) {
    const b = back(l0 + P.getX(i)),
      f = facing(b),
      p = drum(b, y + P.getY(i)),
      o = out + P.getZ(i)
    P.setXYZ(i, p[0] + o * Math.sin(f), p[1], p[2] + o * Math.cos(f))
  }
  g.deleteAttribute('normal')
  return g
}
const run = (outline, a0, a1, n, o) => sweep(outline, Array.from({length: n + 1}, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / n,
    f = facing(a)
  return {at: drum(a, 0), u: [Math.sin(f), 0, Math.cos(f)], v: [0, 1, 0]}
}), o)

// Letters 1 high, with wedge feet. Each is [outline, hole?]. arc: a piece of an oval, in degrees.
const arc = (x, y, rx, ry, from, to, n = 9) => Array.from({length: n + 1}, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * PI) / 180
    return [x + rx * Math.cos(a), y + ry * Math.sin(a)]
  }),
  stem = [[0, 1], [0, 0.95], [0.07, 0.9], [0.07, 0.1], [0, 0.05]]
const GLYPH = {
  I: [[[0, 0], [0.34, 0], [0.34, 0.05], [0.27, 0.1], [0.27, 0.9], [0.34, 0.95], [0.34, 1], ...stem]],
  F: [[[0, 0], [0.34, 0], [0.34, 0.05], [0.27, 0.1], [0.27, 0.45], [0.41, 0.45], [0.45, 0.36], [0.5, 0.36], [0.5, 0.68], [0.45, 0.68], [0.41, 0.59], [0.27, 0.59], [0.27, 0.87], [0.46, 0.87], [0.55, 0.71], [0.61, 0.71], [0.61, 1], ...stem]],
  E: [[[0, 0], [0.6, 0], [0.66, 0.31], [0.6, 0.31], [0.49, 0.13], [0.27, 0.13], [0.27, 0.45], [0.41, 0.45], [0.45, 0.36], [0.5, 0.36], [0.5, 0.68], [0.45, 0.68], [0.41, 0.59], [0.27, 0.59], [0.27, 0.87], [0.46, 0.87], [0.55, 0.71], [0.61, 0.71], [0.61, 1], ...stem]],
  L: [[[0, 0], [0.58, 0], [0.64, 0.34], [0.58, 0.34], [0.47, 0.13], [0.27, 0.13], [0.27, 0.9], [0.34, 0.95], [0.34, 1], ...stem]],
  T: [[[0.17, 0], [0.51, 0], [0.51, 0.05], [0.44, 0.1], [0.44, 0.87], [0.54, 0.87], [0.62, 0.68], [0.68, 0.68], [0.68, 1], [0, 1], [0, 0.68], [0.06, 0.68], [0.14, 0.87], [0.24, 0.87], [0.24, 0.1], [0.17, 0.05]]],
  V: [[[0, 1], [0, 0.95], [0.06, 0.9], [0.33, 0], [0.45, 0], [0.7, 0.9], [0.77, 0.95], [0.77, 1], [0.48, 1], [0.48, 0.95], [0.56, 0.9], [0.43, 0.36], [0.28, 0.9], [0.35, 0.95], [0.35, 1]]],
  A: [[[0.32, 1], [0.47, 1], [0.74, 0.1], [0.8, 0.05], [0.8, 0], [0.43, 0], [0.43, 0.05], [0.51, 0.1], [0.475, 0.23], [0.25, 0.23], [0.21, 0.1], [0.3, 0.05], [0.3, 0], [0, 0], [0, 0.05], [0.07, 0.1]], [[0.29, 0.36], [0.44, 0.36], [0.37, 0.65]]],
  U: [[[0, 1], [0, 0.95], [0.07, 0.9], [0.07, 0.34], ...arc(0.37, 0.34, 0.3, 0.36, 188, 352, 10), [0.67, 0.34], [0.67, 0.9], [0.74, 0.95], [0.74, 1], [0.46, 1], [0.46, 0.95], [0.54, 0.9], [0.54, 0.36], ...arc(0.405, 0.36, 0.135, 0.22, -15, -165, 6), [0.27, 0.36], [0.27, 0.9], [0.34, 0.95], [0.34, 1]]],
  G: [[[0.72, 1], [0.67, 1], [0.62, 0.945], ...arc(0.4, 0.5, 0.4, 0.52, 62, 300, 15), [0.67, 0.09], [0.72, 0.03], [0.72, 0.42], [0.79, 0.47], [0.79, 0.52], [0.42, 0.52], [0.42, 0.47], [0.52, 0.42], [0.52, 0.165], ...arc(0.42, 0.5, 0.21, 0.385, 292, 68, 10), [0.6, 0.76], [0.66, 0.66], [0.72, 0.66]]],
  R: [[[0, 0], [0.34, 0], [0.34, 0.05], [0.27, 0.1], [0.27, 0.43], [0.33, 0.43], [0.55, 0], [0.8, 0], [0.8, 0.05], [0.73, 0.08], [0.545, 0.46], ...arc(0.4, 0.72, 0.3, 0.28, -52, 90, 8), ...stem], [[0.27, 0.55], ...arc(0.36, 0.715, 0.13, 0.165, -90, 90, 6), [0.27, 0.88]]],
}
/** A letter with thickness, smaller all around by `inset`: walls from z0, a cut edge, a face at z1. Thin tips shrink less, so that nothing turns inside out. */
function cut([outline, hole], sx, sy, x, z0, z1, bevel, inset = 0) {
  const rings = [outline, hole].filter(Boolean).map((l, k) => {
      const p = l.map(([u, v]) => new T.Vector2(u * sx + x, v * sy))
      return T.ShapeUtils.area(p) > 0 === !k ? p : p.reverse()
    }),
    less = (p, d) => p.map((q, i) => {
      const a = p[(i + p.length - 1) % p.length],
        b = p[(i + 1) % p.length],
        e = q.clone().sub(a),
        f = b.clone().sub(q),
        [l, m] = [e.length(), f.length()],
        turn = Math.acos(Math.min(1, Math.max(-1, e.dot(f) / l / m))),
        w = turn > 0.6 ? Math.min(d, 0.42 * Math.min(l, m)) : d,
        n = new T.Vector2(-e.y / l - f.y / m, e.x / l + f.x / m)
      return q.clone().addScaledVector(n, (w * 2) / Math.max(n.lengthSq(), 1.1))
    }),
    faces = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1)),
    pos = [],
    top = []
  for (const p of rings) {
    const steps = [[less(p, inset), z0], [less(p, inset), z1 - bevel], [less(p, inset + bevel), z1]]
    top.push(...steps[2][0])
    for (let k = 0; k < 2; k++) p.forEach((_, i) => {
      const j = (i + 1) % p.length,
        [[a, za], [b, zb]] = [steps[k], steps[k + 1]]
      pos.push(a[i].x, a[i].y, za, a[j].x, a[j].y, za, b[j].x, b[j].y, zb, a[i].x, a[i].y, za, b[j].x, b[j].y, zb, b[i].x, b[i].y, zb)
    })
  }
  for (const f of faces) for (const i of f) pos.push(top[i].x, top[i].y, z1)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** The faces of the letters: paler than any paint, as if the lamps below shone on them. */
const FACE_ = {smooth: 35, a: '#ffffff', b: '#a08a6c', c: '#ffffff', coat: 0.6, rough: 0.3, wear: 0.1, tint: () => new T.Color('#ffe8c4').multiplyScalar(1.9)}
function word(s, text, a0, a1) {
  const wide = c => Math.max(...GLYPH[c][0].map(p => p[0])),
    gap = i => (i < text.length - 1 ? {FI: 0.1, VA: -0.13, AU: 0.03, UL: 0.07, LT: -0.07}[text.slice(i, i + 2)] ?? 0.06 : 0), // V, A, L and T lean into each other
    all = [...text].reduce((l, c, i) => l + wide(c) + gap(i), 0),
    high = 0.352,
    k = (far(a1) - far(a0)) / all
  let x = 0
  for (const [i, c] of [...text].entries()) {
    const put = (material, z0, z1, bevel, inset, look) => s.add(material, round(cut(GLYPH[c], k, high, x, z0, z1, bevel, inset), a0, LOW + 0.066), look)
    put('brass', -0.006, 0.048, 0.007, 0, BRASS)
    put('enamel', 0.044, 0.055, 0.003, 0.008, {smooth: 35, ...CREAM, wear: 0.12})
    put('vinyl', 0.054, 0.0595, 0.0025, 0.0155, FACE_)
    x += (wide(c) + gap(i)) * k
  }
}
/** A four-point spark with ridges, r to its long tip. */
const star = (r, high, w = 0.62) => {
  const P = Array.from({length: 8}, (_, i) => {
      const a = (i / 8) * TAU + PI / 2,
        q = i % 2 ? r * 0.2 : i % 4 ? r * w : r
      return [q * Math.cos(a), q * Math.sin(a), 0]
    }),
    pos = []
  for (let i = 0; i < 8; i++) {
    const [a, b] = [P[i], P[(i + 1) % 8]]
    pos.push(...a, ...b, 0, 0, high, ...b, ...a, a[0], a[1], -0.012, ...b, a[0], a[1], -0.012, b[0], b[1], -0.012)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** The cast scroll that ends the band. q: which end. */
function scroll(s, a, q) {
  const curl = (cy, r, d, from) => Array.from({length: 13}, (_, i) => {
      const t = i / 12,
        w = from + d * t * 4.6,
        p = r * (1 - 0.78 * t)
      return [p * Math.cos(w), cy + p * Math.sin(w)]
    }),
    mid = (LOW + HIGH) / 2,
    bar = [...curl(HIGH - 0.062, 0.062, 1, PI).reverse(), [-0.052, mid + 0.09], [0.004, mid], [-0.028, mid - 0.09], ...curl(LOW + 0.072, 0.05, -1, PI)],
    g = tube(bar.map(([x, y]) => [q * -x, y, 0]), t => 0.019 + 0.014 * Math.sin(PI * t) ** 1.5, {n: 8, steps: 60})
  s.add('brass', round(g, a, 0, 0.032), BRASS)
  s.add('brass', round(block(0.06, HIGH - LOW, 0.05, 0.012), a + q * 0.006, mid, 0.0), OLD_BRASS)
  for (const y of [HIGH - 0.062, LOW + 0.072]) s.add('brass', round(turned([[0.022, 0], [0.018, 0.02], [0, 0.026]], 10).rotateX(PI / 2), a, y, 0.044), BRASS)
}
/** The rim is made in lengths: a cover over each joint, with two rivets. */
function joint(s, a, outline, y, out) {
  s.add('brass', run(outline.map(([o, h]) => [o + (o > 0 ? 0.007 : 0), h + (h > y ? 0.004 : -0.004)]), a - 0.014, a + 0.014, 1), OLD_BRASS)
  for (const q of [-1, 1]) s.add('brass', round(turned([[0.0105, 0], [0.009, 0.006], [0, 0.009]], 7).rotateX(PI / 2), a, y + q * 0.026, out + 0.006), BRASS)
}
function emblem(s) {
  const f = facing(EYE),
    at = drum(EYE, 4.285),
    m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(-0.06, f, 0, 'YXZ')), new T.Vector3(BIG, BIG, BIG)),
    o = {matrix: m}
  // a dark porthole with a brass hoop, and the keyhole plate standing on it
  s.add('enamel', turned([[0.2, 0], [0.2, 0.03], [0, 0.034]], 28), {...o, at: [0, -0.035, 0.03], turn: [PI / 2, 0, 0], smooth: 35, ...NIGHT})
  s.add('brass', ring(0.215, 0.019, {n: 36, m: 8}), {...o, at: [0, -0.035, 0.08], ...BRASS})
  s.add('brass', slab([[-0.165, -0.375], [0.165, -0.375], [0.172, -0.33], [0.105, -0.05], [-0.105, -0.05], [-0.172, -0.33]], 0.09, 0.012), {...o, at: [0, 0, 0.03], ...BRASS})
  s.add('brass', slab([[-0.178, -0.392], [0.178, -0.392], [0.178, -0.352], [-0.178, -0.352]], 0.11, 0.01), {...o, at: [0, 0, 0.025], ...BRASS})
  const hole = keyhole(0.19, 14).map(([x, y]) => [x * 1.25, y - 0.25]),
    M = hole.length
  s.add('enamel', slab(hole, 0.006, 0.002), {...o, at: [0, 0, 0.1175], smooth: 35, ...NIGHT})
  s.add('brass', sweep([[-0.003, -0.004], [0.007, -0.004], [0.006, 0.006], [0.001, 0.008], [-0.003, 0.005]], hole.map((p, i) => {
    const a = hole[(i + M - 1) % M],
      b = hole[(i + 1) % M],
      e = new T.Vector2(p[1] - a[1], a[0] - p[0]).normalize().add(new T.Vector2(b[1] - p[1], p[0] - b[0]).normalize())
    e.multiplyScalar(2 / Math.max(0.9, e.lengthSq()))
    return {at: [p[0], p[1], 0.12], u: [e.x, e.y, 0], v: [0, 0, 1]}
  }), {closed: true}), {...o, ...BRASS})
  s.add('brass', stud(0.014, 0.012), {...o, at: [0, -0.418, 0.0], turn: [PI / 2, 0, 0], ...OLD_BRASS})
  // the eye: a thick almond frame, a full white ball of enamel in it
  const W = 0.6,
    H = 0.31,
    edge = almond(W, H, 14),
    N = edge.length,
    frames = edge.map((p, i) => {
      const a = edge[(i + N - 1) % N],
        b = edge[(i + 1) % N],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return {at: [p[0], p[1], 0.1], u: [(a[1] - b[1]) / l, (b[0] - a[0]) / l, 0], v: [0, 0, 1]}
    })
  s.add('brass', sweep([[-0.03, -0.05], [0.012, -0.05], [0.017, -0.02], [0.013, 0.022], [0.002, 0.04], [-0.01, 0.042], [-0.02, 0.03], [-0.031, 0.024]], frames, {closed: true}), {...o, ...BRASS})
  const pos = [],
    R = 7,
    white = (i, r) => {
      const [x, y] = edge[i % N].map(c => (c * r * 0.93) / R)
      return [x, y, 0.085 + 0.075 * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)) * (1 - (0.35 * x * x) / 0.09)]
    }
  for (let i = 0; i < N; i++) for (let r = 0; r < R; r++) {
    pos.push(...white(i, r + 1), ...white(i, r), ...white(i + 1, r + 1))
    if (r) pos.push(...white(i, r), ...white(i + 1, r), ...white(i + 1, r + 1))
  }
  s.add('eye', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...o, smooth: 60, a: '#f6ead0', b: '#a88a5c'})
  s.add('enamel', sweep([[-0.05, 0], [-0.004, 0], [-0.004, 0.02], [-0.05, 0.002]].map(([a, b]) => [a, b - 0.012]), frames, {closed: true}), {...o, smooth: 35, ...NIGHT}) // the shade under the lid
  // the spikes: a crown of seven
  s.add('brass', sweep([[-0.012, -0.03], [0.012, -0.03], [0.012, 0.03], [-0.012, 0.03]], Array.from({length: 15}, (_, i) => {
    const a = PI * (0.16 + (0.68 * i) / 14)
    return {at: [0.215 * Math.cos(a), -0.035 + 0.215 * Math.sin(a) + 0.018, 0.06], u: [Math.cos(a), Math.sin(a), 0], v: [0, 0, 1]}
  })), {...o, ...OLD_BRASS})
  ;[[0, 0.19, 0.055], [0.42, 0.1, 0.036], [0.8, 0.13, 0.04], [1.16, 0.07, 0.03]].forEach(([a, l, r], k) => {
    for (const q of k ? [-1, 1] : [1]) s.add('brass', turned([[r, 0], [r * 0.95, 0.016], [0, l]], 5, {start: PI / 5}), {...o, at: [0.232 * Math.sin(q * a), -0.012 + 0.232 * Math.cos(a), 0.115], turn: [0, 0, -q * a], size: [1, 1, 0.8], ...looks.BRASS, smooth: 0})
  })
  // iris and pupil move
  const g = s.part('look', at)
  g.scale.setScalar(BIG)
  g.quaternion.setFromEuler(new T.Euler(-0.06, f, 0, 'YXZ'))
  const p = {into: 'look', turn: [PI / 2, 0, 0], at: [0.012, 0.012, 0.118]}
  s.add('brass', turned([[0.122, 0], [0.124, 0.03], [0.114, 0.046], [0.1, 0.044], [0.1, 0.03]], 30), {...p, ...BRASS})
  s.add('eye', turned([[0.103, 0.034], [0.085, 0.052], [0.06, 0.06], [0, 0.062]], 28), {...p, smooth: 60, a: '#ff9c1e', b: '#b0480c'})
  s.add('eye', turned([[0.073, 0.05], [0.066, 0.068], [0.045, 0.082], [0.02, 0.089], [0, 0.09]], 24), {...p, smooth: 60, a: '#0c0810', b: '#000000'})
  for (const [x, y, r] of [[-0.024, 0.034, 0.016], [0.034, 0.024, 0.0085]]) s.add('lamp', turned([[r, 0], [0, 0.002]], 10), {into: 'look', at: [0.012 + x, 0.012 + y, 0.2005 - Math.hypot(x, y) * 0.24], turn: [PI / 2 - y * 5, x * 5, 0], a: '#fff4e0', c: '#ffffff', k: [1.2, 0, 0, 1]})
}
export function build() {
  const s = new Set3('sign')
  // the band, with fine gold edges, and boards behind it
  s.add('enamel', run([[-0.03, LOW - 0.02], [0, LOW - 0.02], [0.004, LOW + 0.24], [0, HIGH + 0.02], [-0.03, HIGH + 0.02]], FROM, TO, 44), {smooth: 35, ...NAVY, gloss: 0.12})
  s.add('wood', run([[-0.034, HIGH + 0.03], [-0.05, HIGH + 0.03], [-0.05, LOW - 0.05], [-0.034, LOW - 0.05]], FROM, TO, 30), {along: 'y', ...TIMBER})
  for (let i = 0; i <= 12; i++) s.add('brass', round(block(0.05, HIGH - LOW + 0.04, 0.03, 0.006), FROM + 0.03 + ((TO - FROM - 0.06) * i) / 12, (LOW + HIGH) / 2, -0.062), OLD_BRASS)
  for (const y of [LOW + 0.034, HIGH - 0.028]) s.add('brass', run([[0, y - 0.0035], [0.0055, y - 0.002], [0.0055, y + 0.002], [0, y + 0.0035]], FROM, TO, 44), BRASS)
  // rims
  const lower = [[-0.06, 3.955], [0.045, 3.955], [0.07, 3.948], [0.079, 3.932], [0.07, 3.916], [0.054, 3.91], [0.054, 3.902], [0.078, 3.902], [0.092, 3.888], [0.096, 3.85], [0.094, 3.802], [0.082, 3.786], [0.06, 3.784], [0.066, 3.768], [0.054, 3.75], [0.03, 3.746], [-0.05, 3.75], [-0.09, 3.775], [-0.1, 3.82], [-0.1, 3.9], [-0.085, 3.94]],
    upper = [[-0.06, 4.398], [0.034, 4.398], [0.054, 4.406], [0.06, 4.42], [0.05, 4.434], [0.044, 4.442], [0.068, 4.45], [0.08, 4.47], [0.084, 4.505], [0.074, 4.54], [0.056, 4.556], [0.02, 4.562], [-0.06, 4.56]]
  // the lower rim ends in a hook on both sides, which carries the plate
  const hook = q => Array.from({length: 13}, (_, i) => {
      const a = q * 1.16,
        f = facing(a),
        t = (i / 12) * 1.75,
        r = 0.29,
        [x, , z] = drum(a, 0),
        c = [x - r * Math.sin(f), z - r * Math.cos(f)],
        w = f + q * t
      return {at: [c[0] + r * Math.sin(w), 0, c[1] + r * Math.cos(w)], u: [Math.sin(w), 0, Math.cos(w)], v: [0, 1, 0]}
    }),
    middle = Array.from({length: 51}, (_, i) => {
      const a = -1.16 + (2.32 * i) / 50,
        f = facing(a)
      return {at: drum(a, 0), u: [Math.sin(f), 0, Math.cos(f)], v: [0, 1, 0]}
    }),
    whole = [...hook(-1).reverse(), ...middle.slice(1, -1), ...hook(1)]
  s.add('brass', sweep(lower, whole), BRASS)
  s.add('brass', run(upper, -1.2, 1.2, 46), BRASS)
  for (const a of [-1.02, 1.06]) joint(s, a, lower.slice(5, 13), 3.84, 0.094)
  for (const a of [-1.0, 1.0]) joint(s, a, upper.slice(5, 11), 4.5, 0.082)
  for (const [a, y, l] of [[-1.2, 4.48, 0.085], [1.2, 4.48, 0.085]]) s.add('brass', turned([[0, -l], [0.05, -l * 0.9], [0.08, -l * 0.5], [0.088, 0], [0.08, l * 0.5], [0.05, l * 0.9], [0, l]], 14), {at: drum(a, y, 0.01), ...OLD_BRASS})
  for (const e of [whole[0], whole.at(-1)]) s.add('brass', turned([[0, 3.742], [0.09, 3.742], [0.106, 3.76], [0.1, 3.78], [0.1, 3.94], [0.106, 3.955], [0.06, 3.97], [0.034, 4.0], [0.03, 4.5], [0, 4.5]], 18), {at: [e.at[0], 0, e.at[2]], ...OLD_BRASS})
  scroll(s, FROM, -1)
  scroll(s, TO, 1)
  word(s, 'FIGURE', -0.835, -0.215)
  word(s, 'VAULT', 0.03, 0.635)
  for (const [a, y] of [[-0.965, 4.175], [0.775, 4.175]]) s.add('brass', round(star(0.17, 0.045), a, y, 0.03), {...looks.BRASS, smooth: 0})
  // stardust in the enamel: tiny brass pins
  ;[[-1.05, 4.33, 2], [-0.89, 4.02, 1], [-0.54, 4.385, 1], [-0.32, 3.985, 1], [-0.23, 4.1, 2], [0.04, 4.0, 2], [0.18, 4.01, 1], [0.40, 4.39, 1], [0.70, 4.0, 2], [0.73, 4.36, 1], [0.92, 4.33, 2], [0.96, 4.04, 1], [1.05, 4.2, 1]].forEach(([a, y, k]) => s.add('brass', round(turned([[0.004 * k, 0], [0.0025 * k, 0.003], [0, 0.0035]], 5).rotateX(PI / 2), a, y, 0.002), BRASS))
  emblem(s)
  // four stays carry the drum
  for (const a of [-1.2, -0.45, 0.42, 1.12]) s.add('brass', tube([drum(a, 4.56, -0.03), drum(a, 4.6, -0.3), drum(a, 4.61, -0.62)], 0.022, {n: 6, steps: 8}), OLD_BRASS)
  const group = s.finish(),
    look = group.getObjectByName('look'),
    home = look.position.clone(),
    f = facing(EYE)
  return {
    group,
    // every nine seconds the eye looks to one side, then to the other
    tick: t => {
      const u = t % 9,
        ease = x => Math.min(1, Math.max(0, x)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, x))),
        d = 0.045 * (ease((u - 4) * 4) - 2 * ease((u - 5.6) * 4) + ease((u - 7.4) * 3))
      look.position.set(home.x + d * Math.cos(f), home.y, home.z - d * Math.sin(f))
    },
  }
}
