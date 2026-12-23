// Many loose packs drawn at once: the park's own models and prints in one batch, so a full cart costs one draw call.
import * as T from 'three'

const up = new T.Vector3()

/** shelf: ctx.stock. Returns a batch of up to `max` packs; add(key) gives a handle to place one. */
export function createPackBatch(shelf, max, vertices = 150000) {
  let mesh = null
  const kinds = new Map(), // key -> {geometry, size, color}
    M = new T.Matrix4()
  const root = new T.Group()
  root.name = 'spree packs'

  /** The shape, size and print of a product, read off one held copy of it. */
  function kind(key) {
    let k = kinds.get(key)
    if (k !== undefined) return k
    const held = shelf.hold(key)
    if (!held) {
      kinds.set(key, null)
      return null
    }
    if (!mesh) {
      mesh = new T.BatchedMesh(max, vertices, 0, held.material)
      mesh.sortObjects = mesh.frustumCulled = mesh.perObjectFrustumCulled = false
      mesh.userData.noClip = true
      root.add(mesh)
    }
    const color = new T.Vector4()
    held.getColorAt(0, color)
    try {
      k = {geometry: mesh.addGeometry(held.geometry), size: new T.Vector3(...held.userData.size), color}
    } catch {
      k = null // no room for one more shape: that pack is left out of the picture
    }
    held.dispose()
    kinds.set(key, k)
    return k
  }

  return {
    root,
    /** A pack of this product, or null. Its origin is the middle of its base, its front +z. */
    add(key) {
      const k = kind(key)
      if (!k || mesh.instanceCount >= max) return null
      const id = mesh.addInstance(k.geometry)
      mesh.setColorAt(id, k.color)
      let live = true
      const scale = new T.Vector3()
      const handle = {
        size: k.size,
        set(position, quaternion, factor = 1) {
          if (!live) return
          mesh.setMatrixAt(id, M.compose(position, quaternion, scale.copy(k.size).multiplyScalar(factor)))
        },
        visible(v) {
          if (live) mesh.setVisibleAt(id, v)
        },
        remove() {
          if (!live) return
          live = false
          mesh.deleteInstance(id)
        },
      }
      handle.set(up.set(0, -50, 0), new T.Quaternion(), 1)
      return handle
    },
    dispose() {
      root.removeFromParent()
      mesh?.dispose() // the material is the park's own and stays
    },
  }
}
