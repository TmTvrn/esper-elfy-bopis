// Shapes for the two hosts: lofted bodies, cloth with thickness, and one mesh per part and material with a color at every corner.
import {T, TAU, tube, ball, turned, warp} from '../../../../style/pbr/kit.mjs'

export {T, TAU, tube, ball, turned, warp}
/** A point: from numbers, from [x, y, z] or a copy of another point. */
export const V = (a, b, c) => (a?.isVector3 ? a.clone() : Array.isArray(a) ? new T.Vector3(...a) : new T.Vector3(a, b, c))
const lerp = (a, b, t) => a + (b - a) * t
export const geo = pos => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
export const col = c => (c?.isColor ? c : new T.Color(c))
export const blend = (a, b, t) => col(a).clone().lerp(col(b), Math.min(1, Math.max(0, t)))
export const smooth01 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** A faceted skin along a spine. rows: [{p, rx, rz}], side: the direction rx is measured in. fold(θ, t) swells the radius. */
export function loft(rows, {n = 10, side = [1, 0, 0], fold, caps = true, start = 0} = {}) {
  const P = rows.map(r => V(r.p)),
    S = V(side),
    rings = rows.map((r, i) => {
      const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(),
        s = S.clone().addScaledVector(t, -S.dot(t)).normalize(),
        f = s.clone().cross(t)
      return Array.from({length: n}, (_, j) => {
        const a = start + (j / n) * TAU,
          k = fold ? fold(a, i / (rows.length - 1)) : 1
        return P[i].clone().addScaledVector(s, r.rx * k * Math.cos(a)).addScaledVector(f, (r.rz ?? r.rx) * k * Math.sin(a))
      })
    }),
    pos = [],
    put = (...q) => q.forEach(v => pos.push(v.x, v.y, v.z))
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const [A, B, C, D] = [rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j]]
      put(A, C, B, A, D, C)
    }
  if (caps)
    for (let j = 0; j < n; j++) {
      put(P[0], rings[0][j], rings[0][(j + 1) % n])
      const l = rings.length - 1
      put(P[l], rings[l][(j + 1) % n], rings[l][j])
    }
  return geo(pos)
}
/** A limb: a smooth spine through points, radius read from `radii` spread evenly along it. */
export function limb(points, radii, {n = 8, steps = 14, side = [0, 0, 1], squash = 1} = {}) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p)), false, 'centripetal')
  const rows = Array.from({length: steps + 1}, (_, i) => {
    const t = i / steps,
      k = t * (radii.length - 1),
      a = Math.min(radii.length - 2, Math.floor(k)),
      r = lerp(radii[a], radii[a + 1], k - a)
    return {p: c.getPoint(t).toArray(), rx: r, rz: r * squash}
  })
  return loft(rows, {n, side})
}
/** Cloth with thickness: fn(u, v) → point, u and v from 0 to 1. The front faces du × dv. */
export function shell(fn, nu, nv, thick) {
  const F = [],
    N = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv,
        e = 0.002,
        du = V(fn(Math.min(1, u + e), v)).sub(V(fn(Math.max(0, u - e), v))),
        dv = V(fn(u, Math.min(1, v + e))).sub(V(fn(u, Math.max(0, v - e))))
      F.push(V(fn(u, v)))
      N.push(du.cross(dv).normalize())
    }
  const B = F.map((p, i) => p.clone().addScaledVector(N[i], -thick)),
    at = (i, j) => j * (nu + 1) + i,
    pos = [],
    put = (...q) => q.forEach(v => pos.push(v.x, v.y, v.z)),
    quad = (a, b, c, d) => put(a, b, c, a, c, d)
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      quad(F[a], F[b], F[c], F[d])
      quad(B[a], B[d], B[c], B[b])
    }
  for (let i = 0; i < nu; i++) {
    quad(F[at(i + 1, 0)], F[at(i, 0)], B[at(i, 0)], B[at(i + 1, 0)])
    quad(F[at(i, nv)], F[at(i + 1, nv)], B[at(i + 1, nv)], B[at(i, nv)])
  }
  for (let j = 0; j < nv; j++) {
    quad(F[at(0, j)], F[at(0, j + 1)], B[at(0, j + 1)], B[at(0, j)])
    quad(F[at(nu, j + 1)], F[at(nu, j)], B[at(nu, j)], B[at(nu, j + 1)])
  }
  return geo(pos)
}

const LENS = new T.Vector3(0, 1.57, 0)

/** Collects shapes by part and material, one mesh each; the color of every shape travels on its corners. */
export class Bag {
  constructor(s, looks) {
    this.s = s
    this.looks = looks // kind → [recipe, options]
    this.parts = new Map()
    this.paint = new Map()
    this.zoom = 1
  }
  /** A host is drawn at one depth and stands at another: everything moves along the lens's rays, so the picture stays the same. */
  near(p) {
    return V(p).sub(LENS).multiplyScalar(this.zoom).add(LENS)
  }
  /** The other way: the point to build at, so that it ends up at p. */
  far(p) {
    return V(p).sub(LENS).divideScalar(this.zoom).add(LENS).toArray()
  }
  part(name, at, parent) {
    at = this.near(at).toArray()
    const g = this.s.part(name, at)
    this.parts.set(name, {g, at: V(at)})
    if (parent) {
      const up = this.parts.get(parent)
      up.g.add(g)
      g.position.sub(up.at)
    }
    return g
  }
  add(part, kind, g, color = '#ffffff', {matrix, raw} = {}) {
    g = g.index ? g.toNonIndexed() : g.clone()
    if (matrix) g.applyMatrix4(matrix)
    const P = g.attributes.position,
      c = new Float32Array(P.count * 3),
      flat = typeof color === 'function' ? null : col(color)
    // colors are read where the shape was drawn
    for (let i = 0; i < P.count; i++) (flat ?? color(P.getX(i), P.getY(i), P.getZ(i))).toArray(c, 3 * i)
    if (!raw && this.zoom !== 1) {
      const k = this.zoom
      g.applyMatrix4(new T.Matrix4().makeScale(k, k, k).setPosition(LENS.clone().multiplyScalar(1 - k)))
    }
    const [recipe, look, smooth] = this.looks[kind],
      key = (part ?? '') + '|' + recipe + '|' + smooth
    if (part) {
      const {at} = this.parts.get(part)
      g.translate(-at.x, -at.y, -at.z)
    }
    if (!this.paint.has(key)) this.paint.set(key, {part, recipe, smooth, list: []})
    this.paint.get(key).list.push(c)
    this.s.add(recipe, g, {...(part ? {into: part} : {}), smooth, ...look})
  }
  finish() {
    const group = this.s.finish(),
      seen = new Set()
    for (const {part, recipe, smooth, list} of this.paint.values()) {
      const home = part ? this.parts.get(part).g : group,
        m = home.children.find(c => c.isMesh && c.material.name === 'pbr ' + recipe && !seen.has(c))
      seen.add(m)
      const all = new Float32Array(list.reduce((n, c) => n + c.length, 0))
      let at = 0
      for (const c of list) all.set(c, at), (at += c.length)
      m.geometry.setAttribute('color', new T.BufferAttribute(all, 3))
      m.material.vertexColors = true
      m.material.needsUpdate = true
    }
    return group
  }
}

/** A flat band through points, each with the way it faces: straps, towels, stripes of cloth. */
export function ribbon(points, faces, wide, thick = 0.01, {nu = 3, nv = 24, wave} = {}) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p)), false, 'centripetal'),
    n = new T.CatmullRomCurve3(faces.map(p => V(p)), false, 'centripetal')
  return shell(
    (u, v) => {
      const p = c.getPoint(v),
        t = c.getTangent(v),
        out = n.getPoint(v).normalize(),
        across = t.clone().cross(out).normalize()
      p.addScaledVector(across, (u - 0.5) * wide)
      if (wave) p.addScaledVector(out, wave(u, v))
      return p.toArray()
    },
    nu,
    nv,
    thick,
  )
}
