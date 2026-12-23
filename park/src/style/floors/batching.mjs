// Collects floor pieces of the same material into one mesh.
import * as T from 'three'

// ---------------------------------------------------------------- batching
// One growing mesh per group, material and name. Geometry is rebuilt on each call, so there is never a finish step.
export const stores = new WeakMap()

export function batch(group, key, mat, sizes) {
  let S = stores.get(group)
  if (!S) stores.set(group, (S = new Map()))
  let B = S.get(key)
  if (!B) {
    const mesh = new T.Mesh(new T.BufferGeometry(), mat)
    mesh.name = key
    group.add(mesh)
    B = {
      mesh,
      data: Object.fromEntries(Object.keys(sizes).map(k => [k, []])),
      sizes,
      flush() {
        stale = true
      },
    }
    // the shape is made once, when first asked for, not after every piece that is added
    let shape = mesh.geometry,
      stale = false
    Object.defineProperty(mesh, 'geometry', {
      enumerable: true,
      configurable: true,
      set(v) {
        shape = v
        stale = false
      },
      get() {
        if (stale) {
          stale = false
          const g = new T.BufferGeometry()
          for (const [k, n] of Object.entries(sizes)) g.setAttribute(k, new T.Float32BufferAttribute(B.data[k], n))
          shape.dispose()
          shape = g
        }
        return shape
      },
    })
    S.set(key, B)
  }
  return B
}
export const triangulate = (outline, holes = []) => {
  const C = outline.map(([x, z]) => new T.Vector2(x, z)),
    H = holes.map(h => h.map(([x, z]) => new T.Vector2(x, z)))
  const all = [...C, ...H.flat()]
  return T.ShapeUtils.triangulateShape(C, H).map(f => f.map(i => [all[i].x, all[i].y]))
}
const area = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
export const ccw = t => (area(t) < 0 ? [t[0], t[2], t[1]] : t)
