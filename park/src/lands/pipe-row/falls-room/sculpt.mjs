// Two ways to shape things in Goo Falls. gem: a body cut from corners, with every edge planed off so that it catches light.
// melt: goo that flows together. You name thick strands, and where they meet they become one skin with soft webs.
import {T, V, hull, join} from '../../../style/pbr/kit.mjs'
import {tracer} from '../../../style/pbr/traced.mjs'

const CAMERA = {at: [0, 1.6, 0], look: [-2, 3, -8.4], fov: 66} // room.json

/** The way out of a plane that faces `turn` and leans over by `lean`. */
export const facing = (turn, lean = 0) => V(Math.sin(turn) * Math.cos(lean), -Math.sin(lean), Math.cos(turn) * Math.cos(lean))
/** Spots of an enlarged cut of the finished picture on a slanted plane through `at` that faces `turn` (radians round y) and leans over by `lean`.
 * Returns spot([across, down, out]) → place in the room, `out` meters in front of that plane, exactly behind that spot of the picture. */
export function board(at, turn, cut, lean = 0) {
  const ray = tracer(CAMERA, cut), n = facing(turn, lean), eye = V(CAMERA.at), c = V(at)
  return ([u, v, out = 0]) => {
    const d = ray([u, v], -1).sub(eye)
    return eye.clone().addScaledVector(d, (c.clone().sub(eye).dot(n) + out) / d.dot(n)).toArray()
  }
}
/** The skin around the points with every edge planed off, `cut` meters wide. Flat faces, so use it without `smooth`. */
export function gem(points, cut = 0.025) {
  const P = points.map(p => V(p)), g = hull(points).attributes.position, faces = new Map()
  for (let i = 0; i < g.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => new T.Vector3().fromBufferAttribute(g, i + k)), n = b.clone().sub(a).cross(c.clone().sub(a))
    if (n.lengthSq() < 1e-12) continue
    n.normalize()
    const key = [n.x, n.y, n.z, n.dot(a)].map(v => Math.round(v * 200)).join()
    if (!faces.has(key)) faces.set(key, {n, at: a})
  }
  const out = []
  for (const {n, at} of faces.values()) {
    const on = P.filter(p => Math.abs(p.clone().sub(at).dot(n)) < 1e-4), mid = on.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(on.length),
      u = on[0].clone().sub(mid).normalize(), w = n.clone().cross(u)
    on.sort((a, b) => Math.atan2(a.clone().sub(mid).dot(w), a.clone().sub(mid).dot(u)) - Math.atan2(b.clone().sub(mid).dot(w), b.clone().sub(mid).dot(u)))
    // each side moves inward by `cut`; a small face just shrinks
    on.forEach((p, i) => {
      const a = on[(i + on.length - 1) % on.length].clone().sub(p).normalize(), b = on[(i + 1) % on.length].clone().sub(p).normalize(), s = a.clone().cross(b).length(), room = p.distanceTo(mid)
      const go = a.add(b), long = go.length() * (cut / Math.max(s, 0.25))
      out.push(p.clone().addScaledVector(go.normalize(), Math.min(long, room * 0.45)).toArray())
    })
  }
  return hull(out)
}

/** Goo that flows together. strands: [[place, radius], [place, radius], …], each a thick line with a radius at every place; a single place is a ball.
 * cell: how fine the skin is. blend: how far strands reach for each other. flat: [direction, how thin], for films that hang against a wall. */
export function melt(strands, {cell = 0.035, blend = 0.05, flat} = {}) {
  const squash = flat ? V(flat[0]).normalize() : null, thin = flat?.[1] ?? 1,
    into = p => (squash ? p.addScaledVector(squash, p.dot(squash) * (1 / thin - 1)) : p), back = p => (squash ? p.addScaledVector(squash, p.dot(squash) * (thin - 1)) : p)
  const bones = [], lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9)
  for (const s of strands) {
    const q = s.map(([p, r]) => [into(V(p)), r])
    for (const [p, r] of q) lo.min(p.clone().addScalar(-r - blend * 2)), hi.max(p.clone().addScalar(r + blend * 2))
    for (let i = 0; i < Math.max(1, q.length - 1); i++) bones.push([...q[i], ...(q[i + 1] ?? q[i])])
  }
  const n = hi.clone().sub(lo).divideScalar(cell).ceil().addScalar(1), [X, Y, Z] = [n.x, n.y, n.z], sum = new Float32Array(X * Y * Z), id = (i, j, k) => i + X * (j + Y * k), p = V(0, 0, 0), ab = V(0, 0, 0)
  for (const [a, ra, b, rb] of bones) {
    const reach = Math.max(ra, rb) + blend * 1.8, from = a.clone().min(b).addScalar(-reach).sub(lo).divideScalar(cell).floor(), to = a.clone().max(b).addScalar(reach).sub(lo).divideScalar(cell).ceil()
    ab.copy(b).sub(a)
    const l2 = ab.lengthSq() || 1
    for (let k = Math.max(0, from.z); k <= Math.min(Z - 1, to.z); k++) for (let j = Math.max(0, from.y); j <= Math.min(Y - 1, to.y); j++) for (let i = Math.max(0, from.x); i <= Math.min(X - 1, to.x); i++) {
      p.set(i * cell, j * cell, k * cell).add(lo).sub(a)
      const t = Math.max(0, Math.min(1, p.dot(ab) / l2)), d = Math.hypot(p.x - ab.x * t, p.y - ab.y * t, p.z - ab.z * t) - ra - (rb - ra) * t
      if (d < blend * 1.8) sum[id(i, j, k)] += Math.exp((-3 * d) / blend)
    }
  }
  const val = i => (sum[i] ? Math.log(sum[i]) : -6), corner = new Map(), pos = [] // above 0 is inside
  const spot = (i, j, k) => {
    const key = id(i, j, k)
    if (corner.has(key)) return corner.get(key)
    const m = V(0, 0, 0)
    let c = 0
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, u = e & 1, w = (e >> 1) & 1, A = [i, j, k], B = [i, j, k]
      A[(ax + 1) % 3] += u, A[(ax + 2) % 3] += w, B[(ax + 1) % 3] += u, B[(ax + 2) % 3] += w, B[ax]++
      const [f, g] = [val(id(...A)), val(id(...B))]
      if (f > 0 === g > 0) continue
      const t = f / (f - g)
      m.add(p.set(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t)), c++
    }
    const at = back(m.divideScalar(c || 1).multiplyScalar(cell).add(lo)).toArray()
    corner.set(key, at)
    return at
  }
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const here = val(id(i, j, k)) > 0
    for (const [o, s] of [[id(i + 1, j, k), [[i, j - 1, k - 1], [i, j, k - 1], [i, j, k], [i, j - 1, k]]], [id(i, j + 1, k), [[i - 1, j, k - 1], [i - 1, j, k], [i, j, k], [i, j, k - 1]]], [id(i, j, k + 1), [[i - 1, j - 1, k], [i, j - 1, k], [i, j, k], [i - 1, j, k]]]]) {
      if (here === val(o) > 0) continue
      const [a, b, c, d] = s.map(q => spot(...q))
      if (here) pos.push(...a, ...b, ...c, ...a, ...c, ...d)
      else pos.push(...a, ...c, ...b, ...a, ...d, ...c)
    }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A hanging string for melt: from `at` down `long` meters, wide where it starts, thin in the middle, with a drop of radius r at its end. */
export const string = ([x, y, z], long, r = 0.06, {top = r, neck = r * 0.42, lean = 0} = {}) => [
  [[x, y, z], top], [[x + lean * 0.2, y - long * 0.25, z], neck * 1.25], [[x + lean * 0.7, y - long * 0.7, z], neck], [[x + lean, y - long + r * 1.5, z], r * 0.8], [[x + lean, y - long + r, z], r],
]
export {join}
