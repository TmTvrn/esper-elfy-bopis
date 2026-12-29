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

const cutBox = (x, y, z, b) => {
  const pts = []
  for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push([i * x, j * (y - b), k * (z - b)], [i * (x - b), j * y, k * (z - b)], [i * (x - b), j * (y - b), k * z])
  return pts
}
let boxSkin // every cut box has the same faces
/** A box with cut edges. bevel in meters. The middle of the box is at 0. */
export function block(w, h, d, bevel = Math.min(w, h, d) * 0.12) {
  const [x, y, z] = [w / 2, h / 2, d / 2],
    b = Math.min(bevel, x * 0.98, y * 0.98, z * 0.98),
    pts = cutBox(x, y, z, b)
  if (b < 1e-4 || Math.min(x, y, z) - b < 1e-4) return hull(pts) // some of its points fall together
  return faceted(pts, (boxSkin ??= skin(cutBox(1, 1, 1, 0.2).map(p => V(p)))))
}
/** The skin around a cloud of points: gems, rocks, chunky cut shapes. Flat faces. */
export function hull(points) {
  const P = points.map(p => V(p))
  return faceted(P.map(p => p.toArray()), skin(P))
}
const faceted = (points, corners) => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(corners.flatMap(i => points[i]), 3))
/** Which points make the triangles of the skin. */
function skin(P) {
  const n = P.length,
    at = new Float64Array(P.flatMap(p => [p.x, p.y, p.z])),
    on = new Uint32Array(n),
    faces = [],
    seen = new Set()
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const [x, y, z] = [at[3 * i], at[3 * i + 1], at[3 * i + 2]],
        [ax, ay, az] = [at[3 * j] - x, at[3 * j + 1] - y, at[3 * j + 2] - z]
      for (let k = j + 1; k < n; k++) {
        const bx = at[3 * k] - x,
          by = at[3 * k + 1] - y,
          bz = at[3 * k + 2] - z
        let nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx
        const l2 = nx * nx + ny * ny + nz * nz
        if (l2 < 1e-14) continue
        const l = 1 / Math.sqrt(l2)
        ;((nx *= l), (ny *= l), (nz *= l))
        const h = nx * x + ny * y + nz * z
        let up = false,
          down = false,
          m = 0
        for (let q = 0; q < n && !(up && down); q++) {
          const s = nx * at[3 * q] + ny * at[3 * q + 1] + nz * at[3 * q + 2] - h
          if (s > 1e-5) up = true
          else if (s < -1e-5) down = true
          else on[m++] = q
        }
        if (up && down) continue
        const face = [...on.subarray(0, m)],
          key = face.join()
        if (seen.has(key)) continue
        seen.add(key)
        const nrm = V(nx, ny, nz).multiplyScalar(up ? -1 : 1),
          mid = face.reduce((a, q) => a.add(P[q]), V(0, 0, 0)).divideScalar(m),
          u = P[face[0]].clone().sub(mid).normalize(),
          v = nrm.clone().cross(u),
          ring = face.map(q => [Math.atan2(P[q].clone().sub(mid).dot(v), P[q].clone().sub(mid).dot(u)), q]).sort((a, b) => a[0] - b[0])
        for (let q = 1; q < m - 1; q++) faces.push(ring[0][1], ring[q][1], ring[q + 1][1])
      }
    }
  return faces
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
/** The distances of rim3 and nook3 are kept as whole numbers, half the size: 1 stands for this many meters. materials.mjs multiplies again. */
export const LONGEST = 32
const small = a => new T.BufferAttribute(Uint16Array.from(a.array, v => Math.min(1, v / LONGEST) * 65535 + 0.5), 3, true)
const FAR = 9,
  BONES = ' bones'
/** Gives equal things one number. a, b, c: whole numbers, one of each for every thing. */
function number(count, a, b, c) {
  let size = 1
  while (size < 2 * count) size *= 2
  const table = new Int32Array(size), // the first of its kind, counted from 1
    out = new Int32Array(count)
  for (let i = 0; i < count; i++) {
    let at = (Math.imul(a[i], 73856093) ^ Math.imul(b[i], 19349663) ^ Math.imul(c[i], 83492791)) & (size - 1)
    for (;;) {
      const q = table[at] - 1
      if (q < 0) {
        table[at] = i + 1
        out[i] = i
        break
      }
      if (a[q] === a[i] && b[q] === b[i] && c[q] === c[i]) {
        out[i] = q
        break
      }
      at = (at + 1) & (size - 1)
    }
  }
  return out
}
/** Distance of every corner to the sharp edges of its own face: rim3 to outer edges, nook3 to inner ones. Side k of a triangle lies across from its corner k. */
export function measure(g, sharp = 24) {
  const P = g.attributes.position.array,
    m = P.length / 3,
    N = new Float32Array(m * 3),
    grid = [0, 1, 2].map(k => new Int32Array(m).map((_, i) => Math.round(P[3 * i + k] * 5e3))),
    same = number(m, ...grid),
    [low, high] = grid
  for (let i = 0; i < m; i++) {
    const t = i - (i % 3),
      a = same[t + ((i + 1) % 3)],
      b = same[t + ((i + 2) % 3)]
    low[i] = a < b ? a : b
    high[i] = a < b ? b : a
  }
  const side = number(m, low, high, new Int32Array(m)),
    last = new Int32Array(m), // of each side the last triangle that has it, and before it the one before. Counted from 1
    before = new Int32Array(m)
  for (let i = 0; i < m; i++) {
    before[i] = last[side[i]]
    last[side[i]] = i + 1
  }
  for (let i = 0; i < 3 * m; i += 9) {
    const x = P[i],
      y = P[i + 1],
      z = P[i + 2],
      ax = P[i + 3] - x,
      ay = P[i + 4] - y,
      az = P[i + 5] - z,
      bx = P[i + 6] - x,
      by = P[i + 7] - y,
      bz = P[i + 8] - z,
      nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx,
      l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
    N[i / 3] = nx / l
    N[i / 3 + 1] = ny / l
    N[i / 3 + 2] = nz / l
  }
  /** long: of side k of the triangle that begins at corner t. away: how far corner q is from that side. */
  const long = (t, k) => {
      const i = 3 * (t + ((k + 1) % 3)),
        j = 3 * (t + ((k + 2) % 3)),
        x = P[j] - P[i],
        y = P[j + 1] - P[i + 1],
        z = P[j + 2] - P[i + 2]
      return Math.sqrt(x * x + y * y + z * z)
    },
    away = (q, t, k, l) => {
      const i = 3 * (t + ((k + 1) % 3)),
        j = 3 * (t + ((k + 2) % 3)),
        bx = P[j] - P[i],
        by = P[j + 1] - P[i + 1],
        bz = P[j + 2] - P[i + 2],
        cx = P[3 * q] - P[i],
        cy = P[3 * q + 1] - P[i + 1],
        cz = P[3 * q + 2] - P[i + 2],
        x = cy * bz - cz * by,
        y = cz * bx - cx * bz,
        z = cx * by - cy * bx
      return Math.sqrt(x * x + y * y + z * z) / (l || 1)
    }
  const rim = new Float32Array(3 * m).fill(FAR),
    nook = new Float32Array(3 * m).fill(FAR),
    limit = Math.cos((sharp * PI) / 180),
    kind = new Uint8Array(m), // of each side: 1 outer edge, 2 inner corner
    flat = new Int32Array(m) // where the face just goes on: the neighbor, counted from 1
  for (let i = 0; i < m; i++) {
    const y = (last[side[i]] === i + 1 ? before[i] : last[side[i]]) - 1
    if (y < 0) continue
    const k = i % 3,
      t = i - k,
      u = y - (y % 3)
    if (N[t] * N[u] + N[t + 1] * N[u + 1] + N[t + 2] * N[u + 2] > limit) {
      flat[i] = u + 1
      continue
    }
    // is the far corner of the neighbor below this face (outer edge) or above it (inner corner)?
    const o = 3 * (t + ((k + 1) % 3)),
      outer = (P[3 * y] - P[o]) * N[t] + (P[3 * y + 1] - P[o + 1]) * N[t + 1] + (P[3 * y + 2] - P[o + 2]) * N[t + 2] < 0,
      to = outer ? rim : nook
    kind[i] = outer ? 1 : 2
    for (let q = 0; q < 3; q++) to[3 * (t + q) + k] = q === k ? away(i, t, k, long(t, k)) : 0
  }
  // A face is cut into triangles, and the wear must not show it: every triangle also learns the longest sharp edge of the one beside it.
  for (let i = 0; i < m; i++) {
    if (!flat[i]) continue
    const k = i % 3,
      t = i - k,
      u = flat[i] - 1
    for (const [own, mine] of [[rim, 1], [nook, 2]]) {
      let best = 0,
        e = -1
      for (let q = 0; q < 3; q++) {
        if (kind[u + q] !== mine) continue
        const l = long(u, q)
        if (l > best) ((best = l), (e = q))
      }
      if (e >= 0) for (let q = 0; q < 3; q++) own[3 * (t + q) + k] = away(t + q, u, e, best)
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
      g.setAttribute('rim3', small(g.attributes.rim3)).setAttribute('nook3', small(g.attributes.nook3))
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
