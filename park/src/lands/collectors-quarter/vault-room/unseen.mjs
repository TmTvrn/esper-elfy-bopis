// Faces nobody can ever see: the backs of what lies flat on the ceiling, stands before a wall, or stands in a box with a card behind it. Saves a sixth of the triangles.
import {T} from '../../../style/pbr/kit.mjs'
import {covered} from './ceiling.mjs'

// which way such a face looks, and how squarely it has to look there
const AWAY = {
  ceiling: [[0, 1, 0], 0.4],
  west: [[-1, 0, 0], 0.7],
  east: [[1, 0, 0], 0.7],
  gallery: [[0, 0, -1], 0.75],
  trio: [[0, 0, -1], 0.75],
  troupe: [[0, 0, -1], 0.75],
  hero: [[0, 0, -1], 0.8],
  editions: [[0, 0, -1], 0.5],
}
export function dropUnseen(group) {
  const [a, b, c] = [0, 1, 2].map(() => new T.Vector3())
  for (const piece of group.children) {
    if (!AWAY[piece.name]) continue
    const [away, k] = AWAY[piece.name],
      to = new T.Vector3(...away)
    for (const m of piece.children) {
      if (!m.isMesh || m.userData.moving || m.material.transparent || m.material.side === T.DoubleSide || !m.geometry.attributes.rim3) continue
      const g = m.geometry,
        P = g.attributes.position,
        keep = []
      for (let i = 0; i < P.count; i += 3) {
        if (piece.name === 'ceiling' && [0, 1, 2].every(k => covered(P.getX(i + k), P.getZ(i + k), 0.86))) continue // over the plates of the crown
        a.fromBufferAttribute(P, i)
        b.fromBufferAttribute(P, i + 1).sub(a)
        c.fromBufferAttribute(P, i + 2).sub(a)
        if (b.cross(c).normalize().dot(to) < k) keep.push(i)
      }
      const cut = new T.BufferGeometry()
      for (const [name, {array, itemSize: n, normalized}] of Object.entries(g.attributes)) {
        const out = new array.constructor(keep.length * 3 * n)
        keep.forEach((i, j) => out.set(array.subarray(i * n, (i + 3) * n), j * 3 * n))
        cut.setAttribute(name, new T.BufferAttribute(out, n, normalized))
      }
      m.geometry = cut
    }
  }
  return group
}
