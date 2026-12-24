// Small shape helpers and the colors of the water table.
import {T, V, hull, TAU} from '../../../../style/pbr/kit.mjs'

export const BACK = -4.16
export const WATER = 0.785

export const LOOK = {
  teal: ['paintedWood', {a: '#62a696', b: '#c2a67e', c: '#44857a', along: 'y', k: [0.14], wear: 0.36, rough: 0.42, coat: 0.4}],
  pale: ['wood', {a: '#e6d4b0', b: '#94785a', c: '#d8cdb4', along: 'x', wear: 0.5, rough: 0.5}],
  wet: ['wood', {a: '#93a04a', b: '#48542a', c: '#6f9456', along: 'x', wear: 0.55, rough: 0.4}],
  cream: ['stone', {a: '#e4c49c', b: '#96805f', c: '#f2ddbb', wear: 0.35}],
  rock: ['stone', {a: '#b7946e', b: '#66503c', c: '#d0b58e', wear: 0.4}],
  red: ['stone', {a: '#bc2a2c', b: '#5e1a1c', c: '#d2483c', wear: 0.4, rough: 0.55}],
  brass: ['brass', {smooth: 40}],
  tin: ['steel', {a: '#e6eaea', b: '#98a2a8', rough: 0.4, wear: 0.3}],
  water: ['water', {a: '#66ccd0', b: '#197a90', k: [0.55]}],
  foam: ['water', {a: '#f0ffff', b: '#c8f2f2', c: '#ffffff', k: [0.66]}],
  linen: ['cloth', {a: '#f6e6c8', b: '#c4ac8a', k: [260, 1], wear: 0.3, side: 'both'}],
  blue: ['cloth', {a: '#3f6ea8', b: '#24406a', k: [260, 0.4], wear: 0.2}],
  bamboo: ['wood', {a: '#d2933c', b: '#845420', c: '#c9a874', along: 'x', wear: 0.3, rough: 0.45, smooth: 50}],
  lamp: ['lamp', {a: '#ffbc48', b: '#d88a28', c: '#fff6d0', k: [2.6]}],
  gloss: ['enamel', {a: '#e2281f', c: '#a81a14', wear: 0.25, smooth: 40}],
}
/** Add with one of the looks above. */
export const put = (s, look, g, o = {}) => s.add(LOOK[look][0], g, {...LOOK[look][1], ...o})

export const rnd = seed => {
  let n = seed * 9301 + 49297
  return () => ((n = (n * 9301 + 49297) % 233280) / 233280)
}
/** A flat four (or more) sided beam lying in x z, from y0 to y1, its top edges cut. */
export function prism(poly, y0, y1, b = 0.012) {
  const mx = poly.reduce((a, p) => a + p[0], 0) / poly.length,
    mz = poly.reduce((a, p) => a + p[1], 0) / poly.length,
    to = (p, q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1])
      return [p[0] + ((q[0] - p[0]) * b) / l, p[1] + ((q[1] - p[1]) * b) / l]
    },
    pts = []
  poly.forEach((p, i) => {
    const prev = poly[(i + poly.length - 1) % poly.length],
      next = poly[(i + 1) % poly.length],
      u = to(p, prev),
      w = to(p, next),
      inner = [u[0] + w[0] - p[0], u[1] + w[1] - p[1]]
    pts.push([inner[0], y1, inner[1]], [inner[0], y0, inner[1]])
    for (const q of [u, w]) pts.push([q[0], y1 - b, q[1]], [q[0], y0 + b, q[1]])
  })
  return hull(pts)
}
/** Flat faces from triangles, each turned to look away from `from`. */
export function skin(tris, from) {
  const o = V(from),
    pos = []
  for (const t of tris) {
    const [a, b, c] = t.map(p => V(p)),
      n = b.clone().sub(a).cross(c.clone().sub(a)),
      mid = a.clone().add(b).add(c).divideScalar(3).sub(o)
    pos.push(...(n.dot(mid) < 0 ? [a, c, b] : [a, b, c]).flatMap(p => p.toArray()))
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export const quad = (a, b, c, d) => [[a, b, c], [a, c, d]]
/** A surface f(u, v) with u, v from 0 to 1. */
export function sheet(f, nu, nv) {
  const tris = []
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) tris.push(...quad(f(i / nu, j / nv), f((i + 1) / nu, j / nv), f((i + 1) / nu, (j + 1) / nv), f(i / nu, (j + 1) / nv)))
  const pos = tris.flat().flat()
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** Outline of a band along a smooth line in x y, for slab(). wide: number or function of 0..1. */
export function ribbon(points, wide, n = 60) {
  const curve = new T.SplineCurve(points.map(p => new T.Vector2(...p))),
    up = [],
    down = []
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = curve.getPoint(t),
      d = curve.getTangent(t),
      w = (typeof wide === 'function' ? wide(t) : wide) / 2
    up.push([p.x - d.y * w, p.y + d.x * w])
    down.unshift([p.x + d.y * w, p.y - d.x * w])
  }
  return [...up, ...down]
}
export const circle = (r, n = 12, at = [0, 0]) => Array.from({length: n}, (_, i) => [at[0] + r * Math.cos((i / n) * TAU), at[1] + r * Math.sin((i / n) * TAU)])
