// Two arms in one draw: the parts are plain joints that the puppet moves, and their vertices are written into one mesh.
import * as T from 'three'

const v = new T.Vector3(),
  m = new T.Matrix4(),
  n = new T.Matrix3()

/** parts: [{node, under?, geo, color}], node (inside `under`) placed by the caller. write(i) after moving part i. */
export function createArmMesh(parts, material, center, radius) {
  const flat = parts.map(p => {
      const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone()
      p.geo.dispose()
      return g
    }),
    starts = []
  let count = 0
  for (const g of flat) {
    starts.push(count)
    count += g.attributes.position.count
  }
  const geo = new T.BufferGeometry(),
    attr = () => new T.BufferAttribute(new Float32Array(count * 3), 3),
    position = attr(),
    normal = attr(),
    color = attr()
  geo.setAttribute('position', position).setAttribute('normal', normal).setAttribute('color', color)
  parts.forEach((p, i) => {
    for (let k = 0; k < flat[i].attributes.position.count; k++) p.color.toArray(color.array, (starts[i] + k) * 3)
  })
  geo.boundingSphere = new T.Sphere(center, radius)
  const mesh = new T.Mesh(geo, material)
  return {
    mesh,
    write(i) {
      const {node, under} = parts[i],
        P = flat[i].attributes.position,
        N = flat[i].attributes.normal
      node.updateMatrix()
      m.copy(node.matrix)
      if (under) {
        under.updateMatrix()
        m.premultiply(under.matrix)
      }
      n.getNormalMatrix(m)
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k).applyMatrix4(m)
        v.toArray(position.array, (starts[i] + k) * 3)
        v.fromBufferAttribute(N, k).applyMatrix3(n).normalize()
        v.toArray(normal.array, (starts[i] + k) * 3)
      }
      position.needsUpdate = normal.needsUpdate = true
    },
    free() {
      geo.dispose()
      for (const g of flat) g.dispose()
    },
  }
}
