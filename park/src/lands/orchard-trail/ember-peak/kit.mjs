// Shared kit of the Ember Peak area: the lava palette, light pools, night beams and the baked enamel batch.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'
import {randomAt} from '../../../core/random.mjs'
import {tau} from '../../../core/math.mjs'
import {lightPoolMaterial} from '../../../core/light-pool.mjs'

export const FY = 12.08

export const ROCK = ['#36213a', '#472b4b', '#51304b', '#2b1d37'],
  ROCKHI = ['#67516f', '#623c61', '#73435e']
export const LAVA = '#ff7a1f',
  HOT = '#ffb52e',
  CORE = '#ffe27a',
  SEAM = '#e8421b',
  MISTC = ['#ffd9ae', '#ffc9a0', '#ffe3c8']
export const add = (n, m) => ctx.groups[n].add(m)

// Soft additive pool of coloured light (floor disc).

const disc = new T.CircleGeometry(1, 24)

export function pool(x, z, r, rgb = '255,110,40', y = FY + 0.03) {
  const m = new T.Mesh(disc, lightPoolMaterial(rgb))
  m.position.copy(V(x, y, z))
  m.rotation.x = -Math.PI / 2
  m.scale.setScalar(r)
  add('night2', m)
}

export function light(x, y, z, power, dist, color = '#ff8a3c') {
  const p = new T.PointLight(color, power, dist, 2)
  p.position.copy(V(x, y, z))
  add('night2', p)
}

// Open additive column (a faint beam of heat and light, Night only).
export function column(x, y0, z, r0, r1, h, op, color = '#ff9a50') {
  const m = new T.Mesh(
    new T.CylinderGeometry(r1, r0, h, 18, 1, true),
    new T.MeshBasicMaterial({color, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}),
  )
  m.position.copy(V(x, y0 + h / 2, z))
  add('night2', m)
}

// Small split-plane geometry painter. Plan-space y is measured from the finished deck.
// One opaque batch per exhibit, including the baked amber bounce and cold edge light.
export function enamel(name, layer = 'volcano2') {
  const xyz = [],
    rgb = [],
    indices = [],
    inks = new Map()
  function ink(c) {
    if (typeof c !== 'string') return c
    if (!inks.has(c)) inks.set(c, new T.Color(c))
    return inks.get(c)
  }
  const mix = (a, b, t) => ink(a).clone().lerp(ink(b), t)
  const shade = (a, f) => ink(a).clone().multiplyScalar(f)
  function vertex(p, c) {
    xyz.push(p[0], p[1], -p[2])
    const {r, g, b} = ink(c)
    rgb.push(...[r, g, b].map(x => Math.round(255 * Math.min(1, x))))
  }
  function tri(a, b, c, A, B = A, C = A) {
    const k = xyz.length / 3
    vertex(a, A)
    vertex(b, B)
    vertex(c, C)
    indices.push(k, k + 1, k + 2)
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    const k = xyz.length / 3
    vertex(a, A)
    vertex(b, B)
    vertex(c, C)
    vertex(d, D)
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const loop = (n, f) => Array.from({length: n}, (_, i) => f((tau * i) / n, i))
  function join(a, b, A, B = A, facet = false) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        s = facet ? 0.72 + 0.32 * sin((tau * (i + 0.4)) / a.length) : 1
      const lo = shade(A, s),
        hi = shade(B, s)
      quad(a[i], a[j], b[j], b[i], lo, lo, hi, hi)
    }
  }
  function lid(r, p, A, B = A) {
    r.forEach((v, i) => tri(v, r[(i + 1) % r.length], p, A, A, B))
  }
  function rod(a, b, r, c, n = 5, r1 = r, top = c) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const x = new T.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.95 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0)).normalize()
    const y = new T.Vector3().crossVectors(x, dir),
      ring = (p, w) =>
        loop(n, t =>
          new T.Vector3(...p).addScaledVector(x, w * cos(t)).addScaledVector(y, w * sin(t)).toArray(),
        )
    const u = ring(a, r),
      v = ring(b, r1)
    join(u, v, c, top, true)
    if (c !== top || r !== r1) {
      lid(v, b, top)
      lid(u, a, shade(c, 0.58))
    }
  }
  // Asymmetrical two-tone stones, faceted glass beads and spiral smoke lobes.
  const ico = new T.IcosahedronGeometry(1).attributes.position
  function gem(p, w, h, d, lo, hi, lean = 0) {
    const point = i => [p[0] + w * ico.getX(i) + lean * ico.getY(i), p[1] + h * ico.getY(i), p[2] + d * ico.getZ(i)]
    for (let i = 0; i < ico.count; i += 3) {
      const f = 0.76 + 0.45 * randomAt(i + 12),
        tone = k => shade(mix(lo, hi, (ico.getY(k) + 1) * 0.5), f)
      tri(point(i), point(i + 1), point(i + 2), tone(i), tone(i + 1), tone(i + 2))
    }
  }
  function finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new T.Uint8BufferAttribute(rgb, 3, true))
    geo.setIndex(indices)
    const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    mesh.name = name
    mesh.position.y = FY
    add(layer, mesh)
  }
  return {mix, shade, tri, quad, loop, join, lid, rod, gem, finish}
}

// Ember Peak's centre in plan metres.
export const VX = 17.2,
  VZ = 22.0
// Loose rocks and slabs, sized by their full widths and standing on the floor or y0 above it.
export const stone = (x, z, w, h, d, c, ry = 0, y0 = 0, lit = false) =>
  ctx.put('stone', x, FY + y0 + h * 0.4, z, w / 2, h / 2, d / 2, c, 0, ry, 0, lit)
export const slab = (x, y, z, w, h, d, c, ry = 0, lit = false) => ctx.put('box', x, FY + y + h / 2, z, w, h, d, c, 0, ry, 0, lit)
export const pick = (a, i) => a[Math.floor(randomAt(i) * a.length) % a.length]
