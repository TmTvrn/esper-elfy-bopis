// Draws batches of the same shape and material as one.
import * as T from 'three'
import {M} from './what-moves.mjs'

export const versions = g => (g.index?.version || 0) * 65536 + g.attributes.position.version
// The kit keeps a batch for every shape in every group. Batches that share shape and material are drawn as one, filled
// each time with just the copies that can be seen.
const MIRROR = new T.Matrix4().makeScale(-1, 1, 1),
  WIDE = new T.Sphere(new T.Vector3(), 1e4)

export function pool(recs) {
  const first = recs[0].o,
    flip = first.matrixWorld.determinant() < 0,
    total = recs.reduce((n, r) => n + r.count, 0)
  // one mesh for each level of detail, so a near copy does not make all the far ones fine
  const shapes = [...(recs[0].detail ?? []).map(d => d[1]), first.geometry]
  const parts = shapes.map(shape => {
    const mesh = new T.InstancedMesh(shape, first.material, total)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if (first.instanceColor)
      mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(3 * total), 3).setUsage(T.DynamicDrawUsage)
    mesh.name = 'pooled'
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = false
    mesh.raycast = () => {}
    mesh.boundingSphere = WIDE
    mesh.renderOrder = first.renderOrder
    mesh.layers.mask = first.layers.mask
    mesh.receiveShadow = first.receiveShadow
    // a mirrored hall keeps its winding only if the object that draws it is mirrored too
    if (flip) mesh.matrix.copy(MIRROR)
    return {mesh, sign: ''}
  })
  for (const [slot, r] of recs.entries()) {
    r.slot = slot // its place in the pool
    r.baked = new Float32Array(16 * r.count)
    for (let i = 0; i < r.count; i++) {
      r.o.getMatrixAt(i, M)
      M.premultiply(r.o.matrixWorld)
      if (flip) M.premultiply(MIRROR)
      M.toArray(r.baked, 16 * i)
    }
  }
  return {recs, parts, mesh: parts.at(-1).mesh}
}
