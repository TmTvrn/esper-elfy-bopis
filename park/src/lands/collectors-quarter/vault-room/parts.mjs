// Shapes that several pieces of the vault use: moldings, arches, folds, lanterns, the house sign. Meters, in the frame of the room.
import {T, turned, slab, tube, ring, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
const {BULB} = looks,
  BRASS = {smooth: 35, ...looks.BRASS}, // one crease for all brass: one mesh
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}

/** Numbers that look thrown but are the same in every visit. */
export const dice = (seed = 1) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const geometry = (pos, uv) => {
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return g
}
/** A closed outline [[u, v], …] carried along frames {at, u, v}: moldings, arches, beams. open: leaves out the last side, where it lies on something. u and v say where the two numbers of the outline point. */
export function sweep(outline, frames, {closed = false, caps = true, open = false} = {}) {
  const rings = frames.map(({at, u, v}) => outline.map(([a, b]) => [0, 1, 2].map(k => at[k] + u[k] * a + v[k] * b))),
    pos = [],
    n = outline.length
  for (let i = 0; i < rings.length - (closed ? 0 : 1); i++) {
    const p = rings[i],
      q = rings[(i + 1) % rings.length]
    for (let k = 0; k < n; k++) {
      const l = (k + 1) % n
      pos.push(...p[k], ...p[l], ...q[l], ...p[k], ...q[l], ...q[k])
    }
  }
  if (caps && !closed) {
    const cut = T.ShapeUtils.triangulateShape(outline.map(p => new T.Vector2(...p)), []),
      turn = T.ShapeUtils.area(outline.map(p => new T.Vector2(...p))) > 0
    for (const [r, front] of [[rings[0], true], [rings.at(-1), false]])
      for (const [a, b, c] of cut) pos.push(...(front === turn ? [r[a], r[c], r[b]] : [r[a], r[b], r[c]]).flat())
  }
  let volume = 0
  for (let i = 0; i < pos.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.slice(i, i + 9)
    volume += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)
  }
  if (volume < 0) for (let i = 0; i < pos.length; i += 9) for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]]
  const drop = open ? new Set(Array.from({length: rings.length - (closed ? 0 : 1)}, (_, i) => i * n + n - 1)) : null
  return geometry(open ? pos.filter((_, i) => i >= 18 * n * (rings.length - (closed ? 0 : 1)) || !drop.has(Math.floor(i / 18))) : pos)
}
/** A straight molding from a to b. outline: [[out, up], …], out: the level direction in which it stands out. */
export const mold = (outline, a, b, out = [0, 0, 1], up = [0, 1, 0]) => sweep(outline, [a, b].map(at => ({at, u: out, v: up})))
/** An arch in the plane given by `side` (level) and y, around `mid`. outline: [[outward, front], …], front: where it looks. rx, ry: radii, from..to in turns of a half circle. */
export function arch(outline, mid, rx, ry, side, front, {n = 20, from = 0, to = 1} = {}) {
  return sweep(outline, Array.from({length: n + 1}, (_, i) => {
    const a = PI * (from + ((to - from) * i) / n),
      c = Math.cos(a),
      s = Math.sin(a),
      l = Math.hypot(c * ry, s * rx)
    return {at: [0, 1, 2].map(k => mid[k] + side[k] * c * rx + (k === 1 ? s * ry : 0)), u: [0, 1, 2].map(k => (side[k] * c * ry) / l + (k === 1 ? (s * rx) / l : 0)), v: front}
  }))
}
/** A flat band of brass let into the floor or a plate: points [[x, z], …], lying at height y. */
export function inlay(points, wide, y, {closed = false, thick = 0.006} = {}) {
  const n = points.length,
    cut = 0.002
  return sweep(
    [[-wide / 2, -thick], [wide / 2, -thick], [wide / 2, -cut], [wide / 2 - cut, 0], [-wide / 2 + cut, 0], [-wide / 2, -cut]],
    points.map((p, i) => {
      const a = points[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
        b = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return {at: [p[0], y, p[1]], u: [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l], v: [0, 1, 0]}
    }),
    {closed},
  )
}
/** Cloth in folds, hanging from y1 to y0 between x0 and x1, looking to +z. wide: from..to of one fold. */
export function folds(x0, x1, y0, y1, {seed = 3, wide = [0.08, 0.14], deep = 0.045, rows = 5, tie = 0} = {}) {
  const r = dice(seed),
    xs = []
  for (let x = x0, k = 0; x < x1 - 0.02; k++) {
    const w = Math.min(wide[0] + (wide[1] - wide[0]) * r(), x1 - x),
      d = deep * (0.65 + 0.5 * r())
    // a fold is a round back and a narrow valley
    for (const [t, z] of [[0, 0], [0.12, 0.55], [0.3, 0.92], [0.5, 1], [0.7, 0.92], [0.88, 0.55]]) xs.push([x + w * t, z * d, k])
    x += w
  }
  xs.push([x1, 0, 0])
  const at = (i, j) => {
      const t = j / rows,
        [x, z, k] = xs[i],
        pinch = 1 - 0.45 * Math.exp(-t * 7)
      return [x + 0.26 * z * Math.sin(k * 1.7 + t * 2.6) * t, y1 + (y0 - y1) * t, z * pinch * (0.85 + 0.3 * t) + tie * t * t]
    },
    pos = []
  for (let j = 0; j < rows; j++) for (let i = 0; i < xs.length - 1; i++) pos.push(...at(i, j + 1), ...at(i + 1, j + 1), ...at(i + 1, j), ...at(i, j + 1), ...at(i + 1, j), ...at(i, j))
  return geometry(pos)
}
/** The four-point spark of the house, r to its long tip. */
export const spark = (r, deep = 0.012, thin = 0.3) => slab(Array.from({length: 8}, (_, i) => {
  const a = (i / 8) * TAU + PI / 2,
    q = i % 2 ? r * thin : i % 4 ? r * 0.72 : r
  return [q * Math.cos(a), q * Math.sin(a)]
}), deep, Math.min(0.004, deep * 0.4))
/** The keyhole, `high` meters tall, middle at 0. */
export const keyhole = (high, n = 12) => {
  const r = high * 0.27
  return [[-high * 0.27, -high / 2], [high * 0.27, -high / 2], ...Array.from({length: n + 1}, (_, i) => {
    const a = -PI * 0.36 + (i / n) * PI * 1.72
    return [r * Math.cos(a), high / 2 - r + r * Math.sin(a)]
  })]
}
/** Outline of an almond. */
export const almond = (w, h, n = 8) => [...Array.from({length: n}, (_, i) => [-w / 2 + (w * i) / n, (h / 2) * Math.sin((PI * i) / n) ** 0.85]), ...Array.from({length: n}, (_, i) => [w / 2 - (w * i) / n, (-h / 2) * Math.sin((PI * i) / n) ** 0.85])]

/** A banner of velvet that hangs from a pole at `at` and looks along +z before it is turned: a point below, a brass hem, thread, two tassels. sign(put) adds the emblem. */
export function banner(s, {at, turn, wide: w, high: h, point = 0.28, into, look, thread}) {
  const n = 12,
    m = 6,
    pos = [],
    low = u => h - point + point * (1 - Math.abs(u) ** 1.15),
    P = (i, j) => {
      const u = (i / n) * 2 - 1,
        t = j / m
      return [(u * w) / 2, -low(u) * t, (0.014 * Math.sin(u * 7 + 0.6) + 0.02 * Math.cos(u * 2.4)) * (0.3 + t)]
    }
  for (const back of [0, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)],
      k = back ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]
    for (const e of k) pos.push(q[e][0], q[e][1], q[e][2] - back * 0.006)
  }
  const M = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(1, 1, 1)),
    o = {matrix: M, into}
  s.add('velvet', geometry(pos), {...o, smooth: 60, along: 'y', ...look})
  // hem: along both sides and the point
  const hem = [...Array.from({length: m + 1}, (_, j) => [0, j]), ...Array.from({length: n - 1}, (_, i) => [i + 1, m]), ...Array.from({length: m + 1}, (_, j) => [n, m - j])].map(([i, j]) => P(i, j)),
    strip = (inset, r) => tube(hem.map(([x, y, z]) => [x * (1 - (2 * inset) / w), y + (y < -0.02 ? inset : 0), z + 0.004]), r, {n: 4, straight: true})
  s.add('brass', strip(0.012, 0.009), {...o, ...BRASS})
  s.add('brass', strip(0.055, 0.005), {...o, ...BRASS})
  // fringe
  const f = []
  for (let i = 0; i < n * 3; i++) {
    const at2 = q => {
        const k = Math.min(n - 1, Math.floor(q / 3)),
          a = P(k, m),
          b = P(k + 1, m),
          t = q / 3 - k
        return a.map((v, c) => v + (b[c] - v) * t)
      },
      [a, b] = [at2(i + 0.12), at2(i + 0.88)],
      l = 0.075 + 0.008 * (i % 2)
    const [c, d, e] = [[b[0], b[1] - l, b[2] + 0.004], [a[0], a[1] - l, a[2] + 0.004], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - l * 0.5, a[2] + 0.018]]
    f.push(...a, ...e, ...b, ...d, ...e, ...a, ...c, ...e, ...d, ...b, ...e, ...c)
  }
  s.add('cloth', geometry(f), {...o, ...thread})
  // pole with knobs, and the tassels on their cords
  s.add('brass', tube([[-w / 2 - 0.05, 0.012, 0], [w / 2 + 0.05, 0.012, 0]], 0.02, {n: 8, straight: true}), {...o, ...BRASS})
  for (const q of [-1, 1]) {
    s.add('brass', turned([[0, -0.03], [0.022, -0.026], [0.034, 0], [0.022, 0.026], [0, 0.03]], 8), {...o, at: [q * (w / 2 + 0.07), 0.012, 0], ...BRASS})
    s.add('brass', tube([[q * (w / 2 + 0.035), 0.01, 0.012], [q * (w / 2 + 0.04), -h * 0.45, 0.02]], 0.006, {n: 4, straight: true}), {...o, ...BRASS})
    const y = -h * 0.45,
      x = q * (w / 2 + 0.04)
    s.add('brass', turned([[0, 0], [0.02, -0.004], [0.034, -0.03], [0.022, -0.055], [0.032, -0.064], [0.032, -0.078], [0, -0.08]].reverse(), 8), {...o, at: [x, y, 0.02], ...BRASS})
    s.add('cloth', turned([[0, -0.24], [0.043, -0.24], [0.037, -0.14], [0.026, -0.076], [0, -0.076]], 9), {...o, at: [x, y, 0.02], ...thread})
  }
  return o
}

/** A lantern whose bulb sits at `at`. size 1 is 0.62 m from finial to loop. chain: how far up it hangs. `into` and the look go to every part. */
export function lantern(s, [x, y, z], {size: k = 1, chain = 0, light = BULB, sides = 6, into} = {}) {
  const o = {at: [x, y, z], size: k, into}
  s.add('lamp', turned([[0, -0.115], [0.062, -0.11], [0.104, 0.085], [0.06, 0.1], [0, 0.1]], sides), {...o, ...light})
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU,
      p = (r, h) => [r * Math.sin(a), h, r * Math.cos(a)]
    s.add('brass', tube([p(0.066, -0.12), p(0.11, 0.092)], 0.0075, {n: 4, straight: true}), {...o, ...BRASS})
  }
  s.add('brass', turned([[0, 0.24], [0.018, 0.235], [0.022, 0.21], [0.04, 0.2], [0.045, 0.18], [0.03, 0.168], [0.062, 0.15], [0.1, 0.118], [0.142, 0.1], [0.146, 0.086], [0.128, 0.078], [0.1, 0.084], [0, 0.084]].reverse(), 12), {...o, ...BRASS})
  s.add('brass', turned([[0, -0.27], [0.01, -0.262], [0.014, -0.245], [0.008, -0.232], [0.02, -0.215], [0.026, -0.19], [0.016, -0.17], [0.036, -0.155], [0.07, -0.13], [0.074, -0.112], [0, -0.108]], 12), {...o, ...BRASS})
  s.add('brass', ring(0.022, 0.006, {n: 10, m: 5}), {at: [x, y + 0.258 * k, z], size: k, into, ...BRASS})
  for (let i = 0, h = y + 0.29 * k; h < y + 0.28 * k + chain; i++, h += 0.036) s.add('brass', ring(0.02, 0.0045, {n: 6, m: 3}), {at: [x, h, z], size: [0.6, 1, 0.8], turn: [0, i % 2 ? PI / 2 : 0, 0], into, ...OLD_BRASS})
}
/** A tassel of thread that hangs from `at`. */
export function tassel(s, [x, y, z], high = 0.26, look, into) {
  const r = high * 0.17
  s.add('brass', turned([[0, 0], [r * 0.7, -0.01], [r * 0.95, -r * 0.8], [r * 0.6, -r * 1.5], [r * 0.9, -r * 1.7], [r * 0.9, -r * 2], [0, -r * 2]].reverse(), 10), {at: [x, y, z], into, ...BRASS})
  const n = 14
  s.add('cloth', turned([[0, -high], [r * 1.15, -high], [r * 1.02, -high * 0.6], [r * 0.7, -r * 1.9], [0, -r * 1.9]], n).translate(0, 0, 0), {at: [x, y, z], into, ...look})
}
/** Rivets or studs: small cut heads at every point, looking along `turn`. */
export const stud = (r = 0.012, high = 0.007) => turned([[r, 0], [r * 0.86, high * 0.6], [r * 0.45, high], [0, high]], 7)
export {block}
