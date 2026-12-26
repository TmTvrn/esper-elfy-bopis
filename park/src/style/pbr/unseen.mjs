// Leaves out every triangle that turns its back on all places a guest can stand: undersides of shelves over nothing, backs of machines against a wall.
import {T} from './kit.mjs'

/** box: [x0, y0, z0, x1, y1, z1] in the frame of `group`, where eyes can be. Things that move stay whole. Returns how many triangles went. */
export function dropUnseen(group, box) {
  const eyes = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [box[i & 1 ? 3 : 0], box[i & 2 ? 4 : 1], box[i & 4 ? 5 : 2]])
  let gone = 0
  group.updateMatrixWorld(true)
  group.traverse(m => {
    const g = m.geometry
    if (!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.userData.moving || !g.attributes.rim3 || g.index || m.material.side !== T.FrontSide || m.position.lengthSq()) return
    const P = g.attributes.position.array,
      keep = []
    for (let t = 0; t < P.length / 9; t++) {
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = P.subarray(9 * t, 9 * t + 9),
        [ux, uy, uz, vx, vy, vz] = [bx - ax, by - ay, bz - az, cx - ax, cy - ay, cz - az],
        n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx],
        long = Math.hypot(...n)
      if (long && eyes.some(e => (n[0] * (e[0] - ax) + n[1] * (e[1] - ay) + n[2] * (e[2] - az)) / long > -0.03)) keep.push(t)
    }
    const all = P.length / 9
    if (keep.length === all) return
    gone += all - keep.length
    for (const [name, a] of Object.entries(g.attributes)) {
      const w = 3 * a.itemSize,
        next = new a.array.constructor(keep.length * w)
      keep.forEach((t, i) => next.set(a.array.subarray(t * w, t * w + w), i * w))
      g.setAttribute(name, new T.BufferAttribute(next, a.itemSize, a.normalized))
    }
    g.boundingSphere = g.boundingBox = null
    if (!keep.length) m.visible = false
  })
  return gone
}
