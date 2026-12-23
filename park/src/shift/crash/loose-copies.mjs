// Draws the pieces that fly about. All pieces of one shape and paint are one batch, whatever they came from, so a dozen
// fallen shelves cost a dozen draws and not a thousand.
import * as T from 'three'

const NONE = new T.Matrix4().makeScale(0, 0, 0),
  WHITE = new T.Color(1, 1, 1)

export function createLooseCopies(root) {
  const batches = new Map()
  function grow(b) {
    const old = b.mesh,
      size = old ? old.instanceMatrix.count * 2 : 32
    const m = new T.InstancedMesh(b.geometry, b.material, size)
    m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(size * 3).fill(1), 3)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.userData.shared = m.userData.moving = true
    m.name = 'loose'
    m.count = b.top
    if (old) {
      m.instanceMatrix.array.set(old.instanceMatrix.array)
      m.instanceColor.array.set(old.instanceColor.array)
      root.remove(old)
      old.dispose()
    }
    root.add(m)
    b.mesh = m
  }
  return {
    batches,
    /** A place in the batch of this shape and paint. Give it a matrix with set(), let it go with free(). */
    take(geometry, material, color = WHITE) {
      const key = geometry.uuid + material.uuid
      let b = batches.get(key)
      if (!b) batches.set(key, (b = {geometry, material, mesh: null, top: 0, spare: []}))
      const i = b.spare.pop() ?? b.top++
      if (!b.mesh || i >= b.mesh.instanceMatrix.count) grow(b)
      b.mesh.count = b.top
      b.mesh.setColorAt(i, color)
      b.mesh.instanceColor.needsUpdate = true
      return {b, i}
    },
    set({b, i}, matrix) {
      b.mesh.setMatrixAt(i, matrix)
      b.mesh.instanceMatrix.needsUpdate = true
    },
    free({b, i}) {
      b.mesh.setMatrixAt(i, NONE)
      b.mesh.instanceMatrix.needsUpdate = true
      b.spare.push(i)
      if (b.spare.length === b.top) {
        root.remove(b.mesh)
        b.mesh.dispose()
        batches.delete(b.geometry.uuid + b.material.uuid)
      }
    },
    end() {
      for (const b of batches.values()) {
        root.remove(b.mesh)
        b.mesh.dispose()
      }
      batches.clear()
    },
  }
}
