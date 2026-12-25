// Takes things out of the finished park where a room was built anew. Whatever is batched stays batched: single copies and single faces go.
import * as T from 'three'

const NONE = new T.Matrix4().makeScale(0, 0, 0)

/** Where a mesh comes from, as one line to test: 'building step:group>mesh'. */
function origin(m, world) {
  const path = []
  for (let q = m; q && q !== world; q = q.parent) if (q.name) path.unshift(q.name)
  return `${m.userData.src || m.parent?.userData.src || ''}:${path.join('>')}`
}

/** rules: [{box: [x0, y0, z0, x1, y1, z1], only, not}] in the world. `only` and `not` are tested on the line above. A thing goes when its middle is in the box. */
export function clearAway(world, rules, keep = new Set()) {
  world.updateMatrixWorld(true)
  const all = new T.Box3(),
    boxes = rules.map(({box: b}) => new T.Box3(new T.Vector3(...b.slice(0, 3)), new T.Vector3(...b.slice(3))))
  for (const b of boxes) all.union(b)
  const M = new T.Matrix4(),
    ball = new T.Sphere(),
    a = new T.Vector3(),
    v = new T.Vector3()
  let count = 0
  const look = m => {
    if (keep.has(m)) return
    for (const c of m.children) look(c)
    const g = m.geometry
    if (!g?.attributes?.position || m.isBatchedMesh || m.isSkinnedMesh || g.isInstancedBufferGeometry) return
    const say = origin(m, world),
      mine = boxes.filter((_, i) => (!rules[i].only || rules[i].only.test(say)) && !rules[i].not?.test(say))
    if (!mine.length) return
    const gone = p => mine.some(b => b.containsPoint(p))
    if (!g.boundingSphere) g.computeBoundingSphere()
    if (m.isInstancedMesh) {
      let n = 0
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M)
        if (gone(a.copy(g.boundingSphere.center).applyMatrix4(M).applyMatrix4(m.matrixWorld))) (m.setMatrixAt(i, NONE), n++)
      }
      if (n) ((m.instanceMatrix.needsUpdate = true), (m.boundingSphere = m.boundingBox = null), (count += n))
      return
    }
    if (!all.intersectsSphere(ball.copy(g.boundingSphere).applyMatrix4(m.matrixWorld))) return
    const P = g.attributes.position,
      I = g.index?.array,
      total = I ? I.length : P.count,
      parts = g.groups.length ? g.groups : [{start: 0, count: total, materialIndex: 0}],
      left = [],
      groups = []
    for (const {start, count: n, materialIndex} of parts) {
      const from = left.length
      for (let i = start; i < Math.min(total, start + n); i += 3) {
        const t = [0, 1, 2].map(k => (I ? I[i + k] : i + k))
        a.set(0, 0, 0)
        for (const k of t) a.add(v.fromBufferAttribute(P, k))
        if (!gone(a.divideScalar(3).applyMatrix4(m.matrixWorld))) left.push(...t)
      }
      groups.push([from, left.length - from, materialIndex])
    }
    if (left.length === total) return
    count += (total - left.length) / 3
    const cut = new T.BufferGeometry() // the shape may be shared with another place
    for (const [k, x] of Object.entries(g.attributes)) cut.setAttribute(k, x)
    cut.setIndex(left)
    if (g.groups.length) for (const q of groups) cut.addGroup(...q)
    Object.assign(cut.userData, g.userData)
    cut.boundingSphere = g.boundingSphere.clone()
    m.geometry = cut
    if (!left.length) m.visible = false
  }
  look(world)
  return count
}
