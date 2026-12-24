// Small shape helpers and the colors of the water table.
import {T, V, hull, TAU} from '../../../../style/pbr/kit.mjs'

export const BACK = -4.16
export const WATER = 0.806

const painted = (a, c) => ['paintedWood', {a, b: '#a08a6e', c, along: 'y', k: [0], wear: 0.24, rough: 0.5, coat: 0.3}]
export const LOOK = {
  teal: painted('#50897c', '#437a70'),
  teal2: painted('#5a9486', '#4a8478'),
  teal3: painted('#467c72', '#3b6d66'),
  pale: ['wood', {a: '#c8ae8c', b: '#5e4a38', c: '#a2967e', along: 'x', wear: 0.7, rough: 0.72}],
  // moss: patchy on the foot itself, solid on the clumps that sit on it
  foot: ['moss', {a: '#858c3c', b: '#38381f', c: '#8a8048', k: [0.075, 0.95], along: 'x'}],
  tuft: ['moss', {a: '#8a8c40', b: '#3c4222', c: '#6c7a3c', k: [0.45, 0.2], along: 'x'}],
  cream: ['stone', {a: '#c9b08e', b: '#6e5a46', c: '#dcc6a4', wear: 0.35}],
  rock: ['stone', {a: '#8a6c52', b: '#46362a', c: '#a68a6a', wear: 0.4}],
  // old red paint on stone, worn through at the edges
  red: ['paintedWood', {a: '#b8262a', b: '#c9b08e', c: '#98222a', k: [0], wear: 0.4, rough: 0.6, coat: 0.1}],
  brass: ['brass', {smooth: 40}],
  tin: ['steel', {a: '#a4aaac', b: '#4b5256', wear: 0.3}],
  water: ['water', {a: '#2fa7b5', b: '#0e5a72', k: [0.8]}],
  foam: ['water', {a: '#f0ffff', b: '#c8f2f2', c: '#ffffff', k: [0.8]}],
  linen: ['cloth', {a: '#f6e6c8', b: '#c4ac8a', k: [260, 1], wear: 0.3, side: 'both'}],
  blue: ['cloth', {a: '#3f6ea8', b: '#24406a', k: [260, 0.4], wear: 0.2}],
  bamboo: ['wood', {a: '#d2933c', b: '#845420', c: '#c9a874', along: 'x', wear: 0.3, rough: 0.45, smooth: 50}],
  lamp: ['lamp', {a: '#ff8c1c', b: '#c96a1c', c: '#ffd070', k: [1.8]}],
  // the same dark as the Plip's pupils, so it shares their mesh
  dark: ['vinyl', {a: '#2a2140', smooth: 60}],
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
