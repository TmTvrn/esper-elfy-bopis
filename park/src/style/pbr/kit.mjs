// Shapes for finished set pieces, and the box that collects them. Meters; x right, y up, -z away from the guest who looks in.
//
//   const s = new Set3('table')
//   s.add('paintedWood', block(3, 0.6, 1.6, 0.02), {at: [0, 0.3, -4], a: '#2b7f7c', along: 'x'})
//   s.finish()  →  a group with one mesh for each different material
//
// Every edge of more than 24 degrees is measured when the piece is finished: outer edges wear, inner corners gather dirt. You never paint that.
import * as T from 'three'
import {mergeGeometries, mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {mat} from './materials.mjs'

const V = (a, b, c) => (Array.isArray(a) ? new T.Vector3(...a) : new T.Vector3(a, b, c))
export const PI = Math.PI,
  TAU = 2 * Math.PI

/** A box with cut edges. bevel in meters. The middle of the box is at 0. */
export function block(w, h, d, bevel = Math.min(w, h, d) * 0.12) {
  const [x, y, z] = [w / 2, h / 2, d / 2],
    b = Math.min(bevel, x * 0.98, y * 0.98, z * 0.98),
    pts = []
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push([i * x, j * (y - b), k * (z - b)], [i * (x - b), j * y, k * (z - b)], [i * (x - b), j * (y - b), k * z])
  return hull(pts)
}
/** The skin around a cloud of points: gems, rocks, chunky cut shapes. Flat faces. */
export function hull(points) {
  const P = points.map(p => V(p)),
    faces = [],
    seen = new Set()
  const n = P.length
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        const nrm = P[j].clone().sub(P[i]).cross(P[k].clone().sub(P[i]))
        if (nrm.lengthSq() < 1e-14) continue
        nrm.normalize()
        const at = nrm.dot(P[i])
        let up = 0,
          down = 0
        const on = []
        for (let q = 0; q < n && !(up && down); q++) {
          const s = nrm.dot(P[q]) - at
          if (s > 1e-5) up++
          else if (s < -1e-5) down++
          else on.push(q)
        }
        if (up && down) continue
        if (up) nrm.negate()
        const key = on.join()
        if (seen.has(key)) continue
        seen.add(key)
        const mid = on.reduce((a, q) => a.add(P[q]), V(0, 0, 0)).divideScalar(on.length),
          u = P[on[0]].clone().sub(mid).normalize(),
          v = nrm.clone().cross(u)
        const ring = on.map(q => [Math.atan2(P[q].clone().sub(mid).dot(v), P[q].clone().sub(mid).dot(u)), q]).sort((a, b) => a[0] - b[0])
        for (let q = 1; q < ring.length - 1; q++) faces.push(...[ring[0][1], ring[q][1], ring[q + 1][1]].flatMap(i => P[i].toArray()))
      }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(faces, 3))
}
/** A turned shape: [[radius, height], …] from the foot up, n sides. uv: around and up, in meters, for along: 'uv'. */
export function turned(profile, n = 16, {arc = TAU, start = 0} = {}) {
  const pos = [],
    uv = [],
    R = Math.max(...profile.map(p => p[0]))
  let up = 0
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i],
      [r1, y1] = profile[i + 1],
      next = up + Math.hypot(r1 - r0, y1 - y0)
    for (let k = 0; k < n; k++) {
      const a = start + (k / n) * arc,
        b = start + ((k + 1) / n) * arc,
        at = (r, y, t) => [r * Math.sin(t), y, r * Math.cos(t)]
      const [A, B, C, D] = [at(r0, y0, a), at(r0, y0, b), at(r1, y1, b), at(r1, y1, a)],
        [s, t] = [(a - start) * R, (b - start) * R]
      if (r0 > 1e-6) pos.push(...A, ...B, ...C), uv.push(s, up, t, up, t, next)
      if (r1 > 1e-6) pos.push(...A, ...C, ...D), uv.push(s, up, t, next, s, next)
    }
    up = next
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** A flat outline [[x, y], …] with thickness and a cut edge. holes: more outlines. Front faces +z, back lies at z 0. */
export function slab(outline, depth, bevel = Math.min(0.012, depth * 0.3), {holes = [], curve = 1} = {}) {
  const s = new T.Shape(outline.map(p => new T.Vector2(...p)))
  s.holes = holes.map(h => new T.Path(h.map(p => new T.Vector2(...p))))
  const g = new T.ExtrudeGeometry(s, {depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: curve, steps: 1})
  g.translate(0, 0, bevel)
  g.deleteAttribute('normal')
  return g
}
const path = points => new T.CatmullRomCurve3(points.map(p => V(p)), false, 'centripetal')
/** A round bar along points. r may be a number or a function of 0..1. uv: along and around in meters. */
export function tube(points, r = 0.02, {n = 8, steps = 0, closed = false, straight = false} = {}) {
  const c = straight ? null : path(points)
  if (c) c.closed = closed
  const count = steps || (straight ? points.length - 1 : Math.max(2, (points.length - 1) * 6)),
    at = straight ? points.map(p => V(p)) : c.getPoints(count),
    len = at.map((p, i) => (i ? p.distanceTo(at[i - 1]) : 0))
  for (let i = 1; i < len.length; i++) len[i] += len[i - 1]
  const T0 = at.map((p, i) => at[Math.min(at.length - 1, i + 1)].clone().sub(at[Math.max(0, i - 1)]).normalize())
  let u = Math.abs(T0[0].y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)
  const ring = at.map((p, i) => {
    u = u.clone().sub(T0[i].clone().multiplyScalar(u.dot(T0[i]))).normalize()
    const v = T0[i].clone().cross(u),
      k = typeof r === 'function' ? r(i / (at.length - 1)) : r
    return Array.from({length: n + 1}, (_, j) => p.clone().addScaledVector(u, k * Math.cos((j / n) * TAU)).addScaledVector(v, k * Math.sin((j / n) * TAU)))
  })
  const pos = [],
    uv = [],
    k0 = typeof r === 'function' ? r(0.5) : r
  for (let i = 0; i < at.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const [A, B, C, D] = [ring[i][j], ring[i][j + 1], ring[i + 1][j + 1], ring[i + 1][j]],
        [s, t] = [(j / n) * TAU * k0, ((j + 1) / n) * TAU * k0]
      pos.push(...A, ...B, ...C, ...A, ...C, ...D)
      uv.push(len[i], s, len[i], t, len[i + 1], t, len[i], s, len[i + 1], t, len[i + 1], s)
    }
  if (!closed)
    for (const [q, dir] of [[0, 1], [at.length - 1, 0]])
      for (let j = 0; j < n; j++) {
        const a = ring[q][j],
          b = ring[q][j + 1]
        pos.push(...at[q], ...(dir ? b : a), ...(dir ? a : b))
        uv.push(len[q], 0, len[q], 0, len[q], 0)
      }
  const out = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  out.userData.round = k0
  return out
}
/** A rope hanging from a to b, sagging by `sag`. Use it with the material 'rope'. */
export const rope = (a, b, sag = 0.1, r = 0.018, o = {}) =>
  tube(Array.from({length: 9}, (_, i) => [0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / 8 - (k === 1 ? sag * Math.sin((i / 8) * PI) : 0))), r, {n: 8, steps: 24, ...o})
/** A ring, for portholes and handles. It lies in the xy plane. */
export const ring = (R, r, {n = 24, m = 8, arc = TAU} = {}) => {
  const g = new T.TorusGeometry(R, r, m, n, arc)
  g.deleteAttribute('normal')
  return g
}
export const ball = (r, detail = 2) => new T.IcosahedronGeometry(r, detail)
/** A leaf that bends along its length. It grows along +y from 0. uv fits the material 'leaf'. */
export function leaf(long, wide, bend = 0.3, n = 6) {
  const pos = [],
    uv = [],
    at = (i, s) => {
      const t = i / n,
        w = (wide / 2) * Math.sin(PI * Math.min(1, 0.06 + t * 0.94) ** 0.75)
      return [[s * w, long * t * (1 - 0.18 * bend * t), long * bend * t * t - Math.abs(s) * w * 0.25], [s, t]]
    }
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const [a, b, c, d] = [at(i, 0), at(i, s), at(i + 1, s), at(i + 1, 0)]
      for (const q of s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) pos.push(...q[0]), uv.push(...q[1])
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** Moves every point: fn(x, y, z) returns [x, y, z]. For bends, dents and hand-made wobble. */
export function warp(g, fn) {
  const P = g.attributes.position
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...fn(P.getX(i), P.getY(i), P.getZ(i)))
  g.deleteAttribute('normal')
  return g
}
/** Several shapes as one. */
export const join = list => mergeGeometries(list.map(plain))

const plain = g => {
  g = g.index ? g.toNonIndexed() : g.clone()
  const n = g.attributes.position.count
  if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(2 * n), 2))
  for (const k of Object.keys(g.attributes)) if (!['position', 'uv'].includes(k)) g.deleteAttribute(k)
  g.morphAttributes = {}
  g.clearGroups()
  return g
}
const FAR = 9,
  BONES = ' bones'
/** Distance of every corner to the sharp edges of its own face: rim3 to outer edges, nook3 to inner ones. */
export function measure(g, sharp = 24) {
  const P = g.attributes.position.array,
    n = P.length / 9,
    id = new Map(),
    ids = new Int32Array(3 * n),
    N = new Float32Array(3 * n),
    H = new Float32Array(3 * n),
    sides = new Map(),
    a = V(0, 0, 0),
    b = V(0, 0, 0),
    c = V(0, 0, 0)
  for (let i = 0; i < 3 * n; i++) {
    const k = `${Math.round(P[3 * i] * 5e3)},${Math.round(P[3 * i + 1] * 5e3)},${Math.round(P[3 * i + 2] * 5e3)}`
    if (!id.has(k)) id.set(k, id.size)
    ids[i] = id.get(k)
  }
  for (let t = 0; t < n; t++) {
    a.fromArray(P, 9 * t)
    b.fromArray(P, 9 * t + 3).sub(a)
    c.fromArray(P, 9 * t + 6).sub(a)
    const e = b.distanceTo(c),
      x = b.clone().cross(c),
      A = x.length()
    H.set([A / (e || 1), A / (c.length() || 1), A / (b.length() || 1)], 3 * t) // height over the side across from each corner
    x.divideScalar(A || 1).toArray(N, 3 * t)
    for (let k = 0; k < 3; k++) {
      const i = ids[3 * t + ((k + 1) % 3)],
        j = ids[3 * t + ((k + 2) % 3)],
        key = i < j ? i * 4e6 + j : j * 4e6 + i
      if (sides.has(key)) sides.get(key).push(3 * t + k)
      else sides.set(key, [3 * t + k])
    }
  }
  const rim = new Float32Array(9 * n).fill(FAR),
    nook = new Float32Array(9 * n).fill(FAR),
    limit = Math.cos((sharp * PI) / 180),
    flat = [] // [triangle, side, neighbor]: sides where the face just goes on
  for (const list of sides.values()) {
    if (list.length < 2) continue
    for (const x of list) {
      const t = (x / 3) | 0,
        k = x % 3
      let y = -1
      for (const z of list) if (z !== x) y = z
      const u = (y / 3) | 0
      if (N[3 * t] * N[3 * u] + N[3 * t + 1] * N[3 * u + 1] + N[3 * t + 2] * N[3 * u + 2] > limit) {
        flat.push([t, k, u])
        continue
      }
      // is the far corner of the neighbor below this face (outer edge) or above it (inner corner)?
      const f = 3 * (3 * u + (y % 3)),
        o = 3 * (3 * t + ((k + 1) % 3)),
        side = (P[f] - P[o]) * N[3 * t] + (P[f + 1] - P[o + 1]) * N[3 * t + 1] + (P[f + 2] - P[o + 2]) * N[3 * t + 2],
        to = side < 0 ? rim : nook
      for (let q = 0; q < 3; q++) to[9 * t + 3 * q + k] = q === k ? H[3 * t + k] : 0
    }
  }
  // A face is cut into triangles, and the wear must not show it: every triangle also learns the longest sharp edge of the one beside it.
  for (const own of [rim, nook]) {
    const before = own.slice()
    for (const [t, k, u] of flat) {
      let best = 0
      for (let e = 0; e < 3; e++) {
        if (before[9 * u + e] === FAR) continue
        const i = 9 * u + 3 * ((e + 1) % 3),
          j = 9 * u + 3 * ((e + 2) % 3)
        a.fromArray(P, i)
        b.fromArray(P, j).sub(a)
        const long = b.length()
        if (long <= best) continue
        best = long
        for (let q = 0; q < 3; q++) own[9 * t + 3 * q + k] = c.fromArray(P, 9 * t + 3 * q).sub(a).cross(b).length() / long
      }
    }
  }
  g.setAttribute('rim3', new T.BufferAttribute(rim, 3))
  g.setAttribute('nook3', new T.BufferAttribute(nook, 3))
  return g
}

export class Set3 {
  constructor(name) {
    this.group = new T.Group()
    this.group.name = name
    this.heap = new Map()
  }
  /** material: a name from recipes.mjs. o: where it goes (at, turn [x, y, z] in radians, size) and the options of mat(). smooth: 0 facets, or the crease angle in degrees.
   * tint: one more color over the material, or a function (x, y, z) of the shape that gives it. Things of any tint share one mesh, so keep a b c pale.
   * bone: the number of a bone from bones(). Figures move with those, and all of them stay one mesh for each material. */
  add(material, geometry, {at = [0, 0, 0], turn = [0, 0, 0], size = 1, matrix, smooth = 0, into, tint, bone, ...look} = {}) {
    const g = plain(geometry),
      round = geometry.userData.round || geometry.parameters?.tube || 0.02,
      s = Array.isArray(size) ? V(size) : V(size, size, size)
    // a rope is laid by its own thickness: uv counts turns around, and lengths of one turn along
    if (material === 'rope') for (let i = 0, U = g.attributes.uv.array; i < U.length; i++) U[i] /= TAU * round
    if (tint) {
      look.tinted = true
      const P = g.attributes.position,
        color = new Float32Array(3 * P.count),
        c = new T.Color(typeof tint === 'function' ? '#fff' : tint)
      for (let i = 0; i < P.count; i++) (typeof tint === 'function' ? c.set(tint(P.getX(i), P.getY(i), P.getZ(i))) : c).toArray(color, 3 * i)
      g.setAttribute('color', new T.BufferAttribute(color, 3))
    }
    if (bone !== undefined) {
      const n = g.attributes.position.count,
        one = new Float32Array(4 * n)
      for (let i = 0; i < n; i++) one[4 * i] = 1
      g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(4 * n).map((_, i) => (i % 4 ? 0 : bone)), 4)).setAttribute('skinWeight', new T.BufferAttribute(one, 4))
      into = BONES
    }
    g.applyMatrix4(new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), s))
    if (matrix) g.applyMatrix4(matrix)
    if (s.x * s.y * s.z < 0) {
      const P = g.attributes.position.array
      for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]
    }
    const key = [into ?? '', material, smooth, JSON.stringify(look)].join('|')
    if (!this.heap.has(key)) this.heap.set(key, {material, look, smooth, into, list: []})
    this.heap.get(key).list.push(g)
    return this
  }
  /** A part that moves: a group of its own at `at`. Add to it with {into: name}; places are then measured from there. */
  part(name, at = [0, 0, 0]) {
    const g = new T.Group()
    g.name = name
    g.position.set(...at)
    this.group.add(g)
    return g
  }
  /** Bones for figures: [{at: [x, y, z], on: number of the bone that carries it}, …]. Gives them back in this order; turn and move those in tick(). */
  bones(list) {
    const all = list.map(({at, on}) => {
      const b = new T.Bone(),
        up = on === undefined ? [0, 0, 0] : list[on].at
      b.position.set(at[0] - up[0], at[1] - up[1], at[2] - up[2])
      return b
    })
    list.forEach(({on}, i) => (on === undefined ? this.group : all[on]).add(all[i]))
    this.group.updateMatrixWorld(true)
    this.skeleton = new T.Skeleton(all)
    return all
  }
  /** Anything of your own: a mesh with its own shader, a light. */
  own(thing) {
    this.group.add(thing)
    return thing
  }
  finish() {
    const done = new Map() // the same material with another crease angle goes into the same mesh
    for (const {material, look, smooth, into, list} of this.heap.values()) {
      let g = measure(mergeGeometries(list), Math.max(24, smooth))
      if (smooth) {
        const {rim3, nook3} = g.attributes
        g = toCreasedNormals(g, (smooth * PI) / 180)
        // a normal of length 0 gives light that is not a number, and one such spot blackens every reflection in the room
        const n = g.attributes.normal,
          p = g.attributes.position
        for (let i = 0; i < n.count; i++)
          if (Math.abs(n.getX(i)) + Math.abs(n.getY(i)) + Math.abs(n.getZ(i)) < 0.5) {
            const f = i - (i % 3),
              [a, b, c] = [0, 1, 2].map(k => new T.Vector3().fromBufferAttribute(p, f + k)),
              d = b.sub(a).cross(c.sub(a))
            if (d.lengthSq() < 1e-20) d.set(0, 1, 0)
            n.setXYZ(i, ...d.normalize().toArray())
          }
        g.setAttribute('rim3', rim3)
        g.setAttribute('nook3', nook3)
      } else g.computeVertexNormals()
      const key = [into ?? '', material, JSON.stringify(look)].join('|')
      if (!done.has(key)) done.set(key, {material, look, into, list: []})
      done.get(key).list.push(g)
    }
    for (const {material, look, into, list} of done.values()) {
      const skinned = into === BONES,
        m = new (skinned ? T.SkinnedMesh : T.Mesh)(list.length > 1 ? mergeGeometries(list) : list[0], mat(material, into ? {stuck: true, ...look} : look))
      m.name = `${this.group.name} ${material}`
      if (skinned) m.bind(this.skeleton, new T.Matrix4())
      m.userData.moving = !!into
      ;(into && !skinned ? this.group.getObjectByName(into) : this.group).add(m)
    }
    this.heap.clear()
    return this.group
  }
}
export {T, V, mergeGeometries, mergeVertices}
