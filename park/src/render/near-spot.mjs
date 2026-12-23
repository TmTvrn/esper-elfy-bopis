// Test pictures only: ?near=x,z,r keeps what stands within r metres of a spot and drops the rest of the park,
// so one corner opens faster and in far less memory. Visitors never see this. Far views need the whole park.
import * as T from 'three'
const at = new URLSearchParams(location.search).get('near')?.split(',').map(Number)
const box = new T.Box3(),
  m = new T.Matrix4(),
  p = new T.Vector3(),
  s = new T.Vector3()
const away = b => Math.hypot(Math.max(b.min.x - at[0], 0, at[0] - b.max.x), Math.max(b.min.z + at[1], 0, -at[1] - b.max.z)) > at[2]

export function prune(world) {
  if (!at) return
  const drop = []
  world.updateMatrixWorld(true)
  world.traverse(o => {
    if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || o.children.length) return
    if (o.isSprite) {
      box.setFromCenterAndSize(p.setFromMatrixPosition(o.matrixWorld), s.set(1, 1, 1))
    } else if (o.isInstancedMesh) {
      const g = o.geometry
      if (!g.boundingSphere) g.computeBoundingSphere()
      const r = g.boundingSphere.radius * 2
      box.makeEmpty()
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        m.premultiply(o.matrixWorld)
        const q = p.setFromMatrixPosition(m)
        if (Math.hypot(q.x - at[0], q.z + at[1]) < at[2] + r) return
      }
      return drop.push(o)
    } else {
      const g = o.geometry
      if (!g?.attributes?.position) return
      if (!g.boundingBox) g.computeBoundingBox()
      if (g.boundingBox.isEmpty()) return
      box.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
    }
    if (isFinite(box.min.x) && away(box)) drop.push(o)
  })
  for (const o of drop) {
    o.removeFromParent()
    o.geometry?.dispose?.()
  }
  return drop.length
}
