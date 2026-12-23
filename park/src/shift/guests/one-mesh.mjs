// Fewer things to draw: everything under one group that shares a material and never moves on its own becomes one mesh.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

/** Merges the mesh children of `group` by material. `own` collects the new geometries, for the caller to free. */
export function oneMesh(group, own) {
  const by = new Map()
  for (const m of group.children.filter(c => c.isMesh)) by.set(m.material, [...(by.get(m.material) || []), m])
  for (const list of by.values()) {
    if (list.length < 2) continue
    const geo = mergeGeometries(
      list.map(m => {
        m.updateMatrix()
        return m.geometry.clone().applyMatrix4(m.matrix)
      }),
    )
    const [first, ...rest] = list
    first.geometry = geo
    first.position.set(0, 0, 0)
    first.quaternion.identity()
    first.scale.set(1, 1, 1)
    for (const m of rest) m.removeFromParent()
    own?.push(geo)
  }
}
