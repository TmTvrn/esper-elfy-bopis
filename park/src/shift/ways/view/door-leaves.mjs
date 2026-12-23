// The park draws its staff doors shut, all of a floor in one mesh. For a doorway we swing, take its two leaves out of
// that mesh into two hinged pieces of the same paint, and put them back when the day ends.
import * as T from 'three'

/** Triangles of the 'doors' meshes of a level inside the doorway, split by leaf. Returns {sides, restore}. */
export function takeLeaves(ctx, door, floor) {
  const sides = [[], []],
    restores = []
  const group = Object.entries(ctx.groups).find(([k]) => k === 'doors' + door.l)?.[1],
    inside = (x, y, z) => Math.abs(x - door.x) < 0.35 && Math.abs(-z - door.z) < door.w / 2 + 0.06 && y > floor - 0.1 && y < floor + 2.6
  group?.updateMatrixWorld(true)
  group?.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh) return
    const P = mesh.geometry.attributes.position,
      // the park's merged walls carry what their paint needs and no more: copy whatever is there
      names = Object.keys(mesh.geometry.attributes).filter(n => n !== 'position'),
      taken = [0, 1].map(() => Object.fromEntries(['position', ...names].map(n => [n, []]))),
      was = []
    if (P.isInterleavedBufferAttribute || mesh.geometry.index) return
    const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
    for (let i = 0; i + 2 < P.count; i += 3) {
      for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(P, i + j).applyMatrix4(mesh.matrixWorld)
      if (!v.every(p => inside(p.x, p.y, p.z))) continue
      // south of the middle is one leaf, north the other
      const s = -(v[0].z + v[1].z + v[2].z) / 3 < door.z ? 0 : 1,
        leaf = taken[s]
      for (let j = 0; j < 3; j++) {
        leaf.position.push(v[j].x - door.x, v[j].y - floor, v[j].z + door.z + (s ? door.w / 2 : -door.w / 2))
        for (const name of names) {
          const a = mesh.geometry.attributes[name]
          for (let k = 0; k < a.itemSize; k++) leaf[name].push(a.getComponent(i + j, k))
        }
        was.push([i + j, P.getX(i + j), P.getY(i + j), P.getZ(i + j)])
      }
      for (let j = 1; j < 3; j++) P.setXYZ(i + j, P.getX(i), P.getY(i), P.getZ(i)) // folded away to nothing
    }
    if (!was.length) return
    P.needsUpdate = true
    restores.push(() => {
      for (const [i, x, y, z] of was) P.setXYZ(i, x, y, z)
      P.needsUpdate = true
    })
    for (const s of [0, 1]) {
      const leaf = taken[s]
      if (!leaf.position.length) continue
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(leaf.position, 3))
      for (const name of names) g.setAttribute(name, new T.Float32BufferAttribute(leaf[name], mesh.geometry.attributes[name].itemSize))
      sides[s].push({geometry: g, material: mesh.material})
    }
  })
  return {sides, restore: () => restores.forEach(f => f())}
}
