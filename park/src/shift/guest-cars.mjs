// The guests' own vehicles, cut out of the parked fleet so a car in a bay is one of the cars from the lot.
import * as T from 'three'

export function fleet(scene, D) {
  const out = [],
    v = new T.Vector3()
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || !/VEYR|commuter pods/i.test(o.name)) return
    const pos = o.geometry.attributes.position,
      ix = o.geometry.index,
      n = ix ? ix.count : pos.count,
      P = []
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
      P.push([v.x, v.y, -v.z])
    }
    for (const [k, [x, X, z, Z]] of Object.entries(D.stalls)) {
      if (k[0] !== 'G') continue
      const cx = (x + X) / 2,
        cz = (z + Z) / 2,
        pick = []
      for (let i = 0; i < n; i += 3) {
        const t = [0, 1, 2].map(j => (ix ? ix.getX(i + j) : i + j))
        if (
          t.every(q => P[q][0] > x - 0.1 && P[q][0] < X + 0.1 && P[q][2] > z - 0.4 && P[q][2] < Z + 0.4 && P[q][1] > 0.13 && P[q][1] < 3.2)
        )
          pick.push(...t)
      }
      if (pick.length < 600) continue
      // Both rows stand nose to the lane between them; turn every cut-out so its nose looks south.
      const g = new T.BufferGeometry(),
        s = cz < -25 ? -1 : 1,
        a = new Float32Array(pick.length * 3)
      pick.forEach((q, i) => {
        const p = P[q]
        a[i * 3] = (p[0] - cx) * s
        a[i * 3 + 1] = p[1]
        a[i * 3 + 2] = -(p[2] - cz) * s
      })
      g.setAttribute('position', new T.BufferAttribute(a, 3))
      for (const [name, b] of Object.entries(o.geometry.attributes))
        if (name !== 'position' && name !== 'normal') {
          const c = new b.array.constructor(pick.length * b.itemSize)
          pick.forEach((q, i) => {
            for (let e = 0; e < b.itemSize; e++) c[i * b.itemSize + e] = b.array[q * b.itemSize + e]
          })
          g.setAttribute(name, new T.BufferAttribute(c, b.itemSize, b.normalized))
        }
      g.computeVertexNormals()
      out.push({stall: k, parts: [{geometry: g, material: o.material}]})
    }
  })
  return out
}
