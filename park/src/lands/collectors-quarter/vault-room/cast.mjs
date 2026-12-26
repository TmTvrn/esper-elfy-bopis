// What all figures of the vault are made with: two vinyls and a wet eye that take any color as `tint`, so that a figure of twenty colors is four meshes,
// and shapes that lie on a sculpted body: prints, cuffs, eyes, claws.
//
// A figure is a function (put, q). It stands on 0, looks along +z and is as large as on the gallery. q is 1 there and about 2.5 for the small ones in the
// boxes: facets grow by it. put(material, shape, tint, {at, turn, size}) sets a part. The same function makes the star and its collector's edition.
import {turned, tube, ring, T, PI, TAU} from '../../../style/pbr/kit.mjs'

export const GLOSS = {a: '#dedade', b: '#6a5a68', c: '#ffffff', coat: 1, rough: 0.2, wear: 0.22, gloss: 0.75, smooth: 50}, // vinyl: lacquered parts
  MATTE = {a: '#dedade', b: '#54465a', c: '#ffffff', coat: 0.18, rough: 0.55, wear: 0.3, smooth: 50}, // vinyl: rubber
  WET = {a: '#ffffff', b: '#a08aa0', c: '#ffffff', smooth: 60} // eye
const LOOKS = {gloss: ['vinyl', GLOSS], matte: ['vinyl', MATTE], eye: ['eye', WET]}

/** Gives put() for a figure at `at`, `size` times as large as on the gallery. `more` goes to every part: into. crush: for tiny ones, corners closer than this many meters become one, and parts smaller than `least` are left out. Other materials than gloss, matte, eye take a look instead of a tint. */
/** How coarse the seven on the gallery are. 1 is finer than anybody can see from down there. */
export const STAR = 1.5
export function stage(s, {at, turn = [0, 0, 0], size = 1, crush, least = 0, ...more}) {
  const matrix = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), Array.isArray(size) ? new T.Vector3(...size) : new T.Vector3(size, size, size)),
    make = matrix => {
      const put = (name, shape, color, o = {}) => {
        if (least && size3(shape) < least) return
        const [material, look] = LOOKS[name] ?? [name, {smooth: 40, ...color}]
        s.add(material, crush && name !== 'eye' ? crushed(shape, crush) : shape, {...look, ...(LOOKS[name] && {tint: color}), ...more, ...o, matrix})
      }
      /** The same, for parts that turn together around `at`. */
      put.turned = (at, turn) => make(matrix.clone().multiply(new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(1, 1, 1))).multiply(new T.Matrix4().makeTranslation(...at.map(v => -v))))
      put.matrix = matrix
      return put
    }
  return make(matrix)
}
const size3 = g => (g.computeBoundingBox(), g.boundingBox.getSize(new T.Vector3()).length())
/** The same shape with far fewer facets: corners that lie close together melt into one. Small parts keep about two facets from side to side. */
function crushed(shape, grid) {
  const g = shape.index ? shape.toNonIndexed() : shape,
    P = g.attributes.position,
    box = new T.Box3().setFromBufferAttribute(P),
    size = box.getSize(new T.Vector3()).toArray(),
    cell = size.map(v => Math.min(grid, Math.max(v / 2, 1e-4))),
    low = box.min.toArray(),
    heap = new Map(),
    key = Array.from({length: P.count}, (_, i) => {
      const p = [P.getX(i), P.getY(i), P.getZ(i)],
        k = p.map((v, j) => Math.round((v - low[j]) / cell[j])).join(),
        h = heap.get(k) ?? [0, 0, 0, 0]
      heap.set(k, [h[0] + p[0], h[1] + p[1], h[2] + p[2], h[3] + 1])
      return k
    }),
    out = []
  for (let i = 0; i < P.count; i += 3) {
    const [a, b, c] = [key[i], key[i + 1], key[i + 2]]
    if (a === b || b === c || a === c) continue
    for (const k of [a, b, c]) { const h = heap.get(k); out.push(h[0] / h[3], h[1] / h[3], h[2] / h[3]) }
  }
  return out.length ? new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(out, 3)) : shape
}
export const sides = (n, q) => Math.max(5, Math.round(n / q))
/** Turns a shape made along +y so that it runs from a toward b. */
const toward = (g, a, b) => {
  const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
  return g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...a), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), new T.Vector3(1, 1, 1)))
}
/** A bar with round ends: fingers, toes, claws, limbs. ra and rb: thick at a and at b. */
export function bean(a, b, ra, rb = ra, n = 10, m = 3) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    p = []
  for (let i = 0; i <= m; i++) p.push([ra * Math.sin((i / m) * (PI / 2)), -ra * Math.cos((i / m) * (PI / 2))])
  for (let i = 0; i <= m; i++) p.push([rb * Math.cos((i / m) * (PI / 2)), l + rb * Math.sin((i / m) * (PI / 2))])
  p[0][0] = p[p.length - 1][0] = 0
  return toward(turned(p, n), a, b)
}
/** A turned shape that stands at a and points to b. */
export const pointing = (profile, a, b, n = 12) => toward(turned(profile, n), a, b)
/** A horn from a to b, thick at a, bent by the vector `bend` in its middle. from, to: only this part of it, for bands. */
export function horn(a, b, r, {bend = [0, 0, 0], n = 9, from = 0, to = 1, steps = 5, fat = 0, blunt = 0.05} = {}) {
  const P = Array.from({length: steps + 1}, (_, i) => {
    const t = from + ((to - from) * i) / steps
    return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t + bend[k] * 4 * t * (1 - t))
  })
  return tube(P, t => {
    const u = from + (to - from) * t
    return r * (blunt + (1 - blunt) * (1 - u) ** 0.8) + fat
  }, {n, straight: true})
}
/** A piece of the skin of a ball around +z, `a` wide as an angle: iris, pupil, lids. */
export const cap = (r, a, n = 16, m = 3) => turned([[r * 0.96 * Math.sin(a), r * 0.96 * Math.cos(a)], ...Array.from({length: m + 1}, (_, i) => [r * Math.sin(a * (1 - i / m)), r * Math.cos(a * (1 - i / m))])].map(([x, y]) => [Math.max(0, x), y]), n).rotateX(PI / 2)

/** Where a ray from p along d meets the body f. */
export function hit(f, p, d, far = 3) {
  let t = 0,
    best = [1e9, 0]
  for (let i = 0; i < 60 && t < far; i++) {
    const e = f(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t)
    if (e < best[0]) best = [e, t]
    if (e < 4e-4) break
    t += Math.max(6e-4, e * 0.8)
  }
  const at = [0, 1, 2].map(k => p[k] + d[k] * best[1]),
    e = 2e-3,
    n = new T.Vector3(f(at[0] + e, at[1], at[2]) - f(at[0] - e, at[1], at[2]), f(at[0], at[1] + e, at[2]) - f(at[0], at[1] - e, at[2]), f(at[0], at[1], at[2] + e) - f(at[0], at[1], at[2] - e)).normalize()
  return {at, n: n.toArray()}
}
/** A flat outline [[x, y], …] laid on the body f like a thin cast print. It comes from `from` and flies along -z, turned by yaw and pitch.
 * up: how thick it is, cell: how closely it follows the body. */
export function print(f, outline, {from = [0, 0, 1], yaw = 0, pitch = 0, roll = 0, up = 0.008, cell = 0.06, holes = [], soft = 0} = {}) {
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)))
  for (const h of holes) shape.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y))))
  const g0 = new T.ShapeGeometry(shape),
    P = g0.attributes.position,
    I = [...g0.index.array]
  let tri = []
  for (let i = 0; i < I.length; i += 3) tri.push([0, 1, 2].map(k => [P.getX(I[i + k]), P.getY(I[i + k])]))
  // cut long edges in the middle, the same on both sides of each, so that no gap opens
  for (let go = true, round = 0; go && round < 7; round++) {
    go = false
    const next = []
    for (const t of tri) {
      const long = [0, 1, 2].map(k => Math.hypot(t[k][0] - t[(k + 1) % 3][0], t[k][1] - t[(k + 1) % 3][1]) > cell),
        mid = k => [(t[k][0] + t[(k + 1) % 3][0]) / 2, (t[k][1] + t[(k + 1) % 3][1]) / 2],
        n = long.filter(Boolean).length
      if (!n) next.push(t)
      else {
        go = true
        const s = n === 1 ? long.indexOf(true) : n === 2 ? (long.indexOf(false) + 1) % 3 : 0,
          [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]],
          ab = mid(s)
        if (n === 1) next.push([a, ab, c], [ab, b, c])
        else {
          const bc = mid((s + 1) % 3)
          if (n === 2) next.push([ab, b, bc], [a, ab, bc], [a, bc, c])
          else {
            const ca = mid((s + 2) % 3)
            next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca])
          }
        }
      }
    }
    tri = next
  }
  const M = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ')),
    d = new T.Vector3(0, 0, -1).transformDirection(M).toArray(),
    seen = new Map(),
    key = p => `${p[0].toFixed(5)},${p[1].toFixed(5)}`,
    lay = p => {
      const k = key(p)
      if (!seen.has(k)) {
        const v = new T.Vector3(p[0], p[1], 0).applyMatrix4(M),
          h = hit(f, [v.x + from[0], v.y + from[1], v.z + from[2]], d)
        seen.set(k, [h.at.map((q, i) => q + h.n[i] * (up + soft)), h.at.map((q, i) => q - h.n[i] * 0.006)])
      }
      return seen.get(k)
    },
    edges = new Map(),
    out = []
  for (const t of tri) {
    for (const p of t) out.push(...lay(p)[0])
    for (let k = 0; k < 3; k++) {
      const [a, b] = [key(t[k]), key(t[(k + 1) % 3])]
      if (edges.has(b + '|' + a)) edges.delete(b + '|' + a)
      else edges.set(a + '|' + b, [t[k], t[(k + 1) % 3]])
    }
  }
  for (const [a, b] of edges.values()) {
    const [p, p0] = lay(a), [q, q0] = lay(b)
    out.push(...p, ...p0, ...q0, ...p, ...q0, ...q)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(out, 3))
}
/** A line of thickness 2w along points, as an outline for print(): chalk strokes, mouths. */
export function stroke(points, w, closed = false) {
  const n = points.length,
    side = s => points.map((p, i) => {
      const a = closed ? points[(i + n - 1) % n] : points[Math.max(0, i - 1)],
        b = closed ? points[(i + 1) % n] : points[Math.min(n - 1, i + 1)],
        u = [p[0] - a[0], p[1] - a[1]],
        v = [b[0] - p[0], b[1] - p[1]],
        [lu, lv] = [Math.hypot(...u) || 1, Math.hypot(...v) || 1],
        A = lu > 1e-6 && i + (closed ? 1 : 0) > 0 ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv],
        B = i < n - 1 || closed ? [v[0] / lv, v[1] / lv] : A,
        m = [-(A[1] + B[1]), A[0] + B[0]],
        l = Math.hypot(...m) || 1,
        cos = Math.max(0.42, (-(A[1]) * m[0] + A[0] * m[1]) / l)
      return [p[0] + (s * w * m[0]) / l / cos, p[1] + (s * w * m[1]) / l / cos]
    })
  return closed ? {outline: side(1), holes: [side(-1).reverse()]} : {outline: [...side(1), ...side(-1).reverse()], holes: []}
}
/** A cuff around a limb of thickness r at a, looking to b: high meters tall, its far edge in `teeth` points. */
export function cuff(a, b, r, high, {teeth = 8, deep = high * 0.5, r2 = r, up = 0.008, back = 0.01} = {}) {
  const pos = [],
    n = teeth * 2,
    P = (i, t, e) => {
      const w = (i / n) * TAU,
        h = t ? high - (i % 2 ? deep : 0) : 0,
        k = r + (r2 - r) * (h / high) + e
      return [k * Math.sin(w), h, k * Math.cos(w)]
    }
  for (let i = 0; i < n; i++) {
    const [a0, b0, a1, b1] = [P(i, 0, up), P(i + 1, 0, up), P(i, 1, up), P(i + 1, 1, up)],
      [c0, d0, c1, d1] = [P(i, 0, -back), P(i + 1, 0, -back), P(i, 1, -back), P(i + 1, 1, -back)]
    pos.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1, ...a1, ...b1, ...d1, ...a1, ...d1, ...c1, ...b0, ...a0, ...c0, ...b0, ...c0, ...d0)
  }
  return toward(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), a, b)
}
/** An eye: the white ball, the iris in three tones, a pupil and two lights. gaze: [yaw, pitch]. */
export function eye(put, at, r, {iris = '#1c9a5c', white = '#fff6e2', gaze = [0, 0], wide = 0.62, black = 0.34, q = 1, into, ball = true} = {}) {
  const o = {at, turn: [-gaze[1], gaze[0], 0]},
    c = new T.Color(iris),
    tone = k => '#' + c.clone().multiplyScalar(k).getHexString(),
    n = Math.max(8, sides(22, q)),
    m = q < 2 ? 3 : 2, // rings: those in the boxes are as small as a pea
    b = q < 2 ? 7 : 5
  if (ball) put('eye', turned(Array.from({length: b + 1}, (_, i) => [r * Math.sin((i / b) * PI), -r * Math.cos((i / b) * PI)]).map(([x, y]) => [Math.max(0, x), y]), n).rotateX(PI / 2), white, o)
  if (wide) {
    put('eye', cap(r * 1.012, wide, n, m), tone(0.28), o)
    put('eye', cap(r * 1.022, wide * 0.88, n, m), tone(1), o)
    if (q < 2) put('eye', cap(r * 1.029, wide * 0.66, n), '#' + c.clone().lerp(new T.Color('#f2ffb0'), 0.4).getHexString(), o)
  }
  put('eye', cap(r * 1.038, black, n, m), '#0c0810', o)
  const light = (x, y, a) => put('eye', cap(r * 1.05, a, sides(8, q), 1), '#ffffff', {at, turn: [-gaze[1] - y, gaze[0] + x, 0]})
  light(-black * 0.75, black * 0.75, black * 0.36)
  if (q < 2) light(black * 0.6, -black * 0.6, black * 0.17)
}
/** A tube that lies closed around a path. */
export const loop = (P, r, n = 7) => tube(P, r, {n, closed: true, steps: P.length})
/** A circle or oval of points on the body f, seen along -z: for lips and lids. */
export const oval = (f, [x, y], [rx, ry], n = 22, {from = 1.5, sink = 0, shape = () => 1} = {}) =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * TAU,
      k = shape(a),
      h = hit(f, [x + rx * k * Math.sin(a), y + ry * k * Math.cos(a), from], [0, 0, -1])
    return h.at.map((v, j) => v - h.n[j] * sink)
  })
/** Rounded ridges on a limb: the thickness along it. */
export const ribbed = (r0, r1, n, deep = 0.012) => t => r0 + (r1 - r0) * t + deep * Math.abs(Math.sin(t * n * PI)) - deep * 0.5
export {ring}
