// Shared procedural geometry assembly and vertex-tinted baking kit.
// Extracted from wonder.js (M31) so display builders do not depend on the wheel.
import {
  BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute,
  Matrix3, Mesh, Object3D, Vector3,
} from 'three'

const bar = new CylinderGeometry(1, 1, 1, 10)

export function part(parent, geometry, tint, x, y, z, w = 1, h = w, d = w) {
  const o = new Object3D()
  o.geometry = geometry
  o.tint = tint
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  parent.add(o)
  return o
}

export function strut(parent, a, b, r, color) {
  const start = new Vector3(...a), end = new Vector3(...b)
  const mid = start.clone().lerp(end, 0.5)
  const o = part(parent, bar, color, mid.x, mid.y, mid.z, r, start.distanceTo(end), r)
  o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), end.sub(start).normalize())
}

// Bake the painted parts into one indexed mesh per moving joint. Add a cool
// shadow under each molded lip and a warmer tint on the raised surfaces.
export function bake(root, material, turning = false, paired = false) {
  root.updateMatrixWorld(true)
  const positions = [], normals = [], colors = [], indices = []
  const p = new Vector3(), n = new Vector3(), matrix = new Matrix3(), color = new Color()
  root.traverse(o => {
    const geom = o.geometry
    if (!geom) return
    matrix.getNormalMatrix(o.matrixWorld)
    const { position, normal } = geom.attributes
    const offset = positions.length / 3
    // Parts use numeric paint IDs and CSS hex strings from the shop palette.
    const paint = o.tint === null ? geom.attributes.color : null
    if (!paint) color.set(o.tint)
    for (let i = 0; i < position.count; i++) {
      if (paint) color.fromBufferAttribute(paint, i)
      p.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld)
      n.fromBufferAttribute(normal, i).applyNormalMatrix(matrix)
      const shade = turning ? 0.67 + Math.abs(n.z) * 0.44 : 0.96 + n.y * 0.32
      positions.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      colors.push(color.r * shade, color.g * shade, color.b * (0.3 + shade * 0.72))
    }
    if (geom.index) for (const i of geom.index.array) indices.push(offset + i)
    else for (let i = 0; i < position.count; i++) indices.push(offset + i)
  })
  // Mirror the moving assembly across its axle with reversed winding. The
  // second face adds no draw calls and stays visible from the return aisle.
  if (paired) {
    const count = positions.length / 3, end = indices.length
    for (let k = 0; k < 3 * count; k += 3) {
      positions.push(positions[k], positions[k + 1], -positions[k + 2])
      normals.push(normals[k], normals[k + 1], -normals[k + 2])
      colors.push(colors[k], colors[k + 1], colors[k + 2])
    }
    for (let i = 0; i < end; i += 3) indices.push(count + indices[i], count + indices[i + 2], count + indices[i + 1])
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  return new Mesh(geometry, material)
}
