// Whatever hangs under the ceiling: leaf lamps, lanterns, the cable that carries parcels to the hatch, and the glass tubes.
import {Set3, T, tube, block, turned, ring, slab, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, CARTON, LEAVES, BULB, TIMBER, GIFTS} from './looks.mjs'
import {lantern, top} from './lanterns.mjs'
import {sparkle} from './walls.mjs'
export const ready = true
/** The way of the parcels, from the drum to the hatch in the west wall. */
export const CABLE = [[8.6, 3.95, 3.7], [8, 3.62, 3.9], [7.1, 3.34, 4.12], [5.76, 3.24, 4.28], [2.95, 3.16, 4.3], [0.14, 3.24, 4.3], [-2, 3.2, 4.2], [-4.2, 3.3, 3.6], [-5.5, 3.45, 2.3]]
/** Leaf lamps: x, z, which of LEAVES. The heights are 3.62 (cap) down to 2.62 (foot of the trunk: lower ones hide the words STAR POST). */
export const TREES = [[6.7, 1.13, 0], [6.7, 2.3, 1], [6.7, 3.5, 2], [6.7, 5.9, 0], [6.7, 7.2, 1], [6.7, 8.4, 0], ...[-4.9, -3.5, -2.2, -0.9, 0.4, 1.7, 3, 4.3, 5.6].map((x, i) => [x, -0.38, i % 3])]
/** The light of each lantern and its height. The first three are lamps of light.mjs, the last two hang where the park had its bells. */
export const LANTERNS = [[5.7, 2.62, 0.6, 0.32], [5.6, 3.12, 3.3, 0.36], [5.25, 3.62, 1, 0.56], [5.9, 3.3, 0.42, 0.34], [6.3, 2.5, 3.95, 0.3], [4.95, 3.3, 3.75, 0.34], [13.8, 3.4, -0.42, 0.62], [19, 3.4, -0.42, 0.62]]
const ROOF = 4.52,
  POLE = {...DARK_GOLD, a: '#6a4a26', b: '#24170c'} // rods, dark so that they step back
// The ways of the park's flying parcels (post-office.mjs, TUBES), here in the room's frame: radius, then points.
const plan = (x, y, north) => [x + 29.6, y - 0.08, 10.18 - north]
const TUBES = [
  [0.2, [plan(-19.72, 4.12, 7.62), plan(-18.4, 4.08, 7.75), plan(-16.6, 4, 8.5), plan(-14.6, 4.02, 8.15), plan(-12.6, 4.08, 7.1), plan(-11.2, 4.2, 7), plan(-10.2, 4.4, 7.3), plan(-10.1, 4.6, 7.4)]],
  [0.17, [plan(-20.84, 4.1, 6.78), plan(-21.55, 3.914, 6.63), plan(-22.16, 3.81, 6.98), plan(-22.76, 4.077, 7.19), plan(-23.38, 4.16, 7.21)]],
  [0.22, [plan(-19.72, 4.12, 7.62), plan(-19.42, 4.09, 9), plan(-19.37, 4.2, 10.21), plan(-19.38, 4.05, 11.36), plan(-19.12, 3.94, 11.98), plan(-18.43, 3.84, 12.12), plan(-15.4, 3.8, 12.06), plan(-13.45, 3.6, 11.9), plan(-11.44, 3.54, 11.71), plan(-10.83, 3.83, 11.6), plan(-10.78, 4.6, 11.6)]],
]

/** One broad leaf of the crown, folded along its middle. It lies on a cone round 0 at the angle a, from [r, y] over a bulge to its tip. */
function blade(a, from, to, wide, lift, twist) {
  const SHAPE = [[0, 0.24], [0.16, 0.66], [0.38, 1], [0.62, 0.86], [0.83, 0.46], [1, 0]],
    rows = SHAPE.map(([t, w]) => {
      const r = from[0] + (to[0] - from[0]) * t + lift * Math.sin(PI * Math.min(1, t * 1.05)),
        y = from[1] + (to[1] - from[1]) * (0.8 * t + 0.2 * t * t),
        side = e => {
          const q = r - Math.abs(e) * w * wide * 0.3,
            off = e * w * wide * 0.5 + twist * t
          return [q * Math.sin(a) + off * Math.cos(a), y + Math.abs(e) * w * 0.012, q * Math.cos(a) - off * Math.sin(a)]
        }
      return [[side(-1), side(0), side(1)], t]
    }),
    pos = [],
    uv = []
  for (let i = 0; i < rows.length - 1; i++)
    for (const s of [0, 1]) {
      const P = [[i, s], [i + 1, s], [i + 1, s + 1], [i, s], [i + 1, s + 1], [i, s + 1]]
      for (const [k, e] of P) pos.push(...rows[k][0][e]), uv.push(e - 1, rows[k][1])
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** A crown of 6, 8 and 9 leaves, laid like tiles. Heights are measured from the foot of the trunk. */
function crown(seed) {
  const wild = k => Math.sin(seed * 12.9 + k * 78.2) * 0.5,
    out = []
  for (const [n, from, to, wide, lift, shift] of [[9, [0.15, 0.62], [0.43, 0.13], 0.36, 0.06, 0], [8, [0.1, 0.8], [0.385, 0.33], 0.35, 0.065, 0.4], [6, [0.07, 0.92], [0.28, 0.52], 0.32, 0.055, 0.1]])
    for (let i = 0; i < n; i++) {
      const k = wild(i + n * 10)
      out.push(blade(((i + shift) / n) * TAU + k * 0.12, from, [to[0] * (1 + 0.09 * k), to[1] + 0.05 * wild(i * 3 + n)], wide, lift, 0.035 * wild(i * 7 + n)))
    }
  return join(out)
}
/** A strip of ribbon along [[x, y], …], `wide` across z, with both faces. */
function ribbon(path, wide, thick = 0.005) {
  const pos = [],
    quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d),
    N = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    }),
    at = (i, s, z) => [path[i][0] + N[i][0] * s * thick, path[i][1] + N[i][1] * s * thick, z * (typeof wide === 'function' ? wide(i / (path.length - 1)) : wide) * 0.5]
  for (let i = 0; i < path.length - 1; i++)
    for (const s of [-1, 1]) {
      const q = [at(i, s, -1), at(i + 1, s, -1), at(i + 1, s, 1), at(i, s, 1)]
      quad(...(s < 0 ? q : q.reverse()))
      const e = [at(i, -1, s), at(i + 1, -1, s), at(i + 1, 1, s), at(i, 1, s)]
      quad(...(s < 0 ? e.reverse() : e))
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const LOOP = Array.from({length: 11}, (_, i) => {
  const t = i / 10,
    a = 0.72 + 0.55 * Math.cos(t * PI), // out along the lower side, back along the upper one
    r = 0.155 * Math.sin(t * PI) ** 0.75
  return [r * Math.cos(a), r * Math.sin(a)]
})
/** A wrapped parcel. 0 is the middle of its lid. */
function parcel(s, o, [w, h, d], paper, band, turn) {
  const M = (at, t = [0, 0, 0]) => ({matrix: new T.Matrix4().makeRotationY(turn).setPosition(...o.at).multiply(new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...t)), new T.Vector3(1, 1, 1))), into: o.into}),
    lid = h * 0.3
  s.add('paper', block(w, h - lid + 0.02, d, 0.01), {...M([0, -lid - (h - lid) / 2 + 0.01, 0]), ...paper})
  s.add('paper', block(w + 0.022, lid, d + 0.022, 0.012), {...M([0, -lid / 2, 0]), ...paper})
  for (const [a, x] of [[0, w], [PI / 2, d]]) {
    const e = x / 2 + 0.013,
      low = x / 2 + 0.003
    s.add('cloth', ribbon([[-low + 0.02, -h - 0.004], [-low, -h + 0.012], [-low, -lid - 0.004], [-e, -lid], [-e, -0.012], [-e + 0.012, 0.004], [0, 0.007], [e - 0.012, 0.004], [e, -0.012], [e, -lid], [low, -lid - 0.004], [low, -h + 0.012], [low - 0.02, -h - 0.004], [-low + 0.02, -h - 0.004]], 0.045), {...M([0, 0, 0], [0, a, 0]), ...band, smooth: 60})
  }
  // the bow: four loops, a knot, two tails
  for (let i = 0; i < 4; i++) s.add('cloth', ribbon(LOOP.map(([x, y]) => [x * (i % 2 ? 0.85 : 1.1), y * 1.15]), 0.052, 0.004), {...M([0, 0.012, 0], [0, (i * PI) / 2 + 0.35, 0]), ...band, smooth: 60})
  s.add('cloth', block(0.045, 0.036, 0.045, 0.013), {...M([0, 0.026, 0]), ...band, smooth: 60})
  for (const a of [0.9, 3.7]) s.add('cloth', ribbon([[0, 0.02], [0.06, 0.03], [0.12, 0.012], [0.165, 0.022]], t => 0.03 + 0.016 * t, 0.003), {...M([0, 0, 0], [0, a, 0]), ...band, smooth: 60})
  // the label: a brass star on a cream field, and lines that nobody can read
  s.add('brass', sparkle(0.034, 0.008, 0.36), {...M([-w * 0.27, -h * 0.64, -d / 2 - 0.004]), ...GOLD, smooth: 31})
  s.add('brass', sparkle(0.026, 0.007, 0.36), {...M([w * 0.29, -h * 0.5, d / 2 + 0.004], [0, PI, 0]), ...GOLD, smooth: 31})
}

export function build() {
  const s = new Set3('hanging'),
    pole = (x, y0, y1, z, r = 0.009) => s.add('brass', tube([[x, y0, z], [x, y1, z]], r, {n: 6, straight: true}), {...POLE, smooth: 60}),
    rose = (x, z, r = 0.05) => s.add('brass', turned([[0, 0], [r * 0.5, 0.004], [r, 0.022], [r, 0.035]], 8), {at: [x, ROOF - 0.028, z], ...POLE, smooth: 60})
  // ---- leaf lamps
  const CROWNS = [1, 2, 3].map(crown),
    CAP = turned([[0.1, 0.835], [0.132, 0.842], [0.138, 0.88], [0.125, 0.9], [0.118, 0.985], [0.1, 1.025], [0.05, 1.06], [0.045, 1.1], [0.055, 1.11], [0.04, 1.135], [0, 1.14]], 9),
    TRUNK = turned([[0, 0.02], [0.05, 0.02], [0.062, 0.035], [0.055, 0.12], [0.05, 0.34], [0.062, 0.5], [0.06, 0.86]], 7),
    FOOT = turned([[0, -0.045], [0.016, -0.035], [0.01, -0.004], [0.045, 0.004], [0.072, 0.02], [0.072, 0.042], [0.06, 0.05]], 8)
  TREES.forEach(([x, z, k], i) => {
    const at = [x, 2.62, z],
      turn = [0, i * 1.7, 0]
    s.add('leaf', CROWNS[(i + k) % 3], {at, turn, ...LEAVES[k], k: [0.85]})
    s.add('brass', CAP, {at, ...GOLD, a: '#c27a34', b: '#3c1c0c', rough: 0.13, smooth: 60})
    s.add('wood', TRUNK, {at, turn, ...TIMBER, along: 'y'})
    s.add('brass', FOOT, {at, ...DARK_GOLD, smooth: 60})
    for (let q = 0; q < 2; q++) {
      const a = q * 3.14 + 0.4,
        P = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)]
      s.add('wood', tube([P(0.03, 0.27 + 0.03 * (q % 2)), P(0.11, 0.36), P(0.2, 0.42 + 0.03 * (q % 2)), P(0.28, 0.44)], t => 0.021 - 0.011 * t, {n: 4, steps: 3}), {at, turn, ...TIMBER, along: 'y', smooth: 60})
    }
    pole(x, 3.73, ROOF, z, 0.011)
    rose(x, z)
  })
  // ---- lanterns
  LANTERNS.forEach(([x, y, z, size], i) => {
    lantern(s, [x, y, z], size, {turn: 0.35 + i * 0.4})
    pole(x, top([x, y, z], size)[1], ROOF, z, 0.007)
    rose(x, z, 0.04)
  })
  // ---- the cable: two wires, hangers with a wheel between them
  const line = new T.CatmullRomCurve3(CABLE.map(p => new T.Vector3(...p)), false, 'centripetal'),
    points = line.getPoints(56),
    side = i => {
      const t = points[Math.min(56, i + 1)].clone().sub(points[Math.max(0, i - 1)])
      return new T.Vector3(-t.z, 0, t.x).normalize()
    }
  for (const e of [-1, 1]) s.add('steel', tube(points.map((p, i) => p.clone().addScaledVector(side(i), e * 0.028).toArray()), 0.0085, {n: 5, steps: 60}), {a: '#d4d2dc', wear: 0, rough: 0.28, smooth: 60})
  const height = x => points.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)),
    WHEEL = turned([[0, -0.021], [0.03, -0.021], [0.05, -0.017], [0.05, -0.01], [0.036, -0.004], [0.036, 0.004], [0.05, 0.01], [0.05, 0.017], [0.03, 0.021], [0, 0.021]], 14).rotateX(PI / 2),
    cheek = slab([[-0.018, -0.08], [0.018, -0.08], [0.03, -0.05], [0.03, 0.02], [0.018, 0.085], [-0.018, 0.085], [-0.03, 0.02], [-0.03, -0.05]], 0.008, 0.0025)
  for (const x of [-2, 0.14, 5.76]) {
    const p = height(x),
      at = (y, z = 0) => [p.x, p.y + y, p.z + z]
    for (const z of [-0.055, 0.047]) s.add('brass', cheek, {at: at(0, z), ...GOLD})
    s.add('brass', WHEEL, {at: at(-0.045), ...DARK_GOLD, smooth: 60})
    s.add('brass', block(0.05, 0.03, 0.12, 0.008), {at: at(0.095), ...GOLD})
    s.add('brass', turned([[0.012, -0.062], [0.012, 0.062]], 8).rotateX(PI / 2), {at: at(-0.045), ...GOLD})
    // three links up to the bracket under the ceiling
    for (let k = 0; k < 3; k++) s.add('brass', ring(0.03, 0.0085, {n: 12, m: 5}), {at: at(0.145 + k * 0.075), turn: [0, (k % 2) * (PI / 2), 0], size: [0.8, 1.6, 0.9], ...(k % 2 ? DARK_GOLD : GOLD), smooth: 60})
    pole(p.x, p.y + 0.335, ROOF, p.z, 0.013)
    s.add('brass', turned([[0.012, 0], [0.026, 0.008], [0.026, 0.03], [0.014, 0.045]], 8), {at: at(0.33), ...GOLD})
    s.add('brass', block(0.16, 0.03, 0.09, 0.01), {at: [p.x, ROOF - 0.03, p.z], ...DARK_GOLD})
  }
  // ---- parcels on the way. Two lines of them, so that they do not all swing together
  const RED = {a: '#c8323e', b: '#5c1018', c: '#f08078', k: [380, 0.1]},
    KINDS = [
      ['first', 5.2, [0.34, 0.26, 0.3], {...GIFTS[0], a: '#7468a4', b: '#3c3060', c: '#aa9cd0'}, 0.35],
      ['second', 3.9, [0.42, 0.28, 0.34], {...CARTON, a: '#80664c', b: '#483424', c: '#a88a68'}, 0.25],
      ['first', 2.4, [0.31, 0.24, 0.27], {...GIFTS[0], a: '#7468a4', b: '#3c3060', c: '#aa9cd0'}, -0.2],
      ['second', -1.1, [0.28, 0.24, 0.26], {...CARTON, a: '#80664c', b: '#483424', c: '#a88a68'}, 0.5],
    ],
    MID = {first: [3.8, 3.2, 4.3], second: [1.4, 3.2, 4.3]},
    parts = Object.entries(MID).map(([n, at]) => s.part(n, at))
  for (const [into, x, box, paper, turn] of KINDS) {
    const p = height(x),
      [a, b, c] = MID[into],
      at = (y, z = 0) => [p.x - a, p.y + y - b, p.z + z - c]
    parcel(s, {into, at: at(-0.2)}, box, paper, RED, turn)
    s.add('brass', WHEEL, {into, at: at(0.045), ...POLE, rough: 0.5, smooth: 31})
    s.add('brass', tube([at(0.045, 0.05), at(0.045, -0.035), at(0.0, -0.055), at(-0.07, -0.045), at(-0.12, -0.01), at(-0.155, 0.025), at(-0.19, 0.012), at(-0.18, -0.02)], 0.0095, {n: 7, steps: 14}), {into, ...POLE, rough: 0.5, smooth: 31})
  }
  // ---- glass tubes
  for (const [r, pts] of TUBES) {
    const way = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'),
      long = way.getLength(),
      n = Math.round(long * 4),
      open = tube(way.getSpacedPoints(n).map(p => p.toArray()), r, {n: 12, steps: n})
    s.add('glass', open, {a: '#b8a4f0', c: '#e8dcff', k: [0.07], smooth: 60})
    const collar = turned([[r + 0.003, -0.05], [r + 0.028, -0.036], [r + 0.012, 0], [r + 0.028, 0.036], [r + 0.003, 0.05]], 10),
      count = Math.max(2, Math.round(long / 0.9))
    for (let i = 0; i <= count; i++) {
      const u = Math.min(0.995, Math.max(0.005, i / count)),
        matrix = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), way.getTangentAt(u))).setPosition(way.getPointAt(u))
      s.add('brass', collar, {matrix, ...GOLD, smooth: 60})
      const p = way.getPointAt(u)
      if (i % 2 && p.y < 4.2) pole(p.x, p.y + r, ROOF, p.z, 0.01)
    }
  }
  const group = s.finish()
  return {
    group,
    tick(t) {
      parts.forEach((p, i) => {
        const [x] = Object.values(MID)[i]
        p.position.x = x + 0.07 * Math.sin(t * (0.31 + 0.06 * i))
        p.rotation.x = 0.03 * Math.sin(t * (0.9 + 0.17 * i))
      })
    },
  }
}
