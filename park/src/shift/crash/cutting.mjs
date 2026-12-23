// Cuts shapes: a few triangles out of a big mesh, a length out of a long board, a pile of boxes into its boxes.
import * as T from 'three'

const v = new T.Vector3(),
  n3 = new T.Matrix3()

/**
 * The triangles `list` of a mesh as a shape of their own, moved by `into`. With `clip` [from, to] only what lies between those
 * two along x is kept, cut cleanly, with colors, prints and light in between.
 */
export function cutFaces(mesh, list, into, clip) {
  const g = mesh.geometry,
    ix = g.index,
    names = Object.keys(g.attributes),
    attrs = names.map(k => g.attributes[k]),
    size = attrs.reduce((a, q) => a + q.itemSize, 0),
    m = new T.Matrix4().multiplyMatrices(into, mesh.matrixWorld),
    out = []
  n3.getNormalMatrix(m)
  if (!clip) return whole(names, attrs, ix, list, m)
  const corner = i => {
    const row = new Float32Array(size)
    let k = 0
    attrs.forEach((q, a) => {
      if (names[a] === 'position') v.fromBufferAttribute(q, i).applyMatrix4(m).toArray(row, k)
      else if (names[a] === 'normal') v.fromBufferAttribute(q, i).applyMatrix3(n3).normalize().toArray(row, k)
      else for (let c = 0; c < q.itemSize; c++) row[k + c] = q.getComponent(i, c)
      k += q.itemSize
    })
    return row
  }
  const px = names.slice(0, names.indexOf('position')).reduce((a, k) => a + g.attributes[k].itemSize, 0)
  const side = (poly, s, edge) => {
    const keep = []
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        da = s * (a[px] - edge),
        db = s * (b[px] - edge)
      if (da >= 0) keep.push(a)
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db)
        keep.push(a.map((q, k) => q + (b[k] - q) * t))
      }
    }
    return keep
  }
  for (const t of list) {
    let poly = [0, 1, 2].map(k => corner(ix ? ix.getX(3 * t + k) : 3 * t + k))
    poly = side(side(poly, 1, clip[0]), -1, clip[1])
    for (let i = 2; i < poly.length; i++) out.push(poly[0], poly[i - 1], poly[i])
  }
  if (!out.length) return null
  const cut = new T.BufferGeometry()
  let k = 0
  names.forEach((name, a) => {
    const w = attrs[a].itemSize,
      array = new Float32Array(out.length * w)
    out.forEach((row, i) => {
      for (let c = 0; c < w; c++) array[i * w + c] = row[k + c]
    })
    cut.setAttribute(name, new T.BufferAttribute(array, w))
    k += w
  })
  cut.computeBoundingBox()
  cut.computeBoundingSphere()
  return cut
}

/** The same with nothing to clip: straight from one array into the other, for models of ten thousand triangles. */
function whole(names, attrs, ix, list, m) {
  if (!list.length) return null
  const cut = new T.BufferGeometry()
  names.forEach((name, a) => {
    const q = attrs[a],
      w = q.itemSize,
      array = new Float32Array(list.length * 3 * w)
    let o = 0
    for (const t of list)
      for (let k = 0; k < 3; k++, o += w) {
        const i = ix ? ix.getX(3 * t + k) : 3 * t + k
        if (name === 'position') v.fromBufferAttribute(q, i).applyMatrix4(m).toArray(array, o)
        else if (name === 'normal') v.fromBufferAttribute(q, i).applyMatrix3(n3).normalize().toArray(array, o)
        else for (let c = 0; c < w; c++) array[o + c] = q.getComponent(i, c)
      }
    cut.setAttribute(name, new T.BufferAttribute(array, w))
  })
  cut.computeBoundingBox()
  cut.computeBoundingSphere()
  return cut
}

const X = new T.Vector3(),
  half = new T.Matrix4()
/** The place of a copy cut to [from, to] along x, or null if nothing is left. It is squeezed, which a board takes well. */
export function cutCopy(geometry, matrix, from, to) {
  const e = matrix.elements,
    box = geometry.boundingBox
  let axis = 0,
    best = 0
  for (let a = 0; a < 3; a++) {
    const long = Math.abs(e[4 * a]) * (box.max.getComponent(a) - box.min.getComponent(a))
    if (long > best) {
      best = long
      axis = a
    }
  }
  const lo = box.min.getComponent(axis),
    hi = box.max.getComponent(axis),
    s = Math.sign(e[4 * axis]) || 1,
    middle = e[12] + (e[4 * axis] * (lo + hi)) / 2,
    a = Math.max(from, middle - best / 2),
    b = Math.min(to, middle + best / 2)
  if (b - a < 0.004) return null
  // the same ends, in the shape's own measure
  const p = lo + (hi - lo) * ((s > 0 ? a - (middle - best / 2) : middle + best / 2 - b) / best),
    q = lo + (hi - lo) * ((s > 0 ? b - (middle - best / 2) : middle + best / 2 - a) / best),
    k = (q - p) / (hi - lo)
  half.identity()
  half.elements[5 * axis] = k
  half.elements[12 + axis] = p - lo * k
  return new T.Matrix4().multiplyMatrices(matrix, half)
}

/** The box of a shape once placed. */
export function reach(geometry, matrix, out = new T.Box3()) {
  geometry.boundingBox || geometry.computeBoundingBox()
  out.makeEmpty()
  const {min, max} = geometry.boundingBox
  for (let i = 0; i < 8; i++)
    out.expandByPoint(X.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(matrix))
  return out
}

/** Groups boxes that touch: returns for each its group's number. */
export function together(boxes, slack = 0) {
  const up = boxes.map((_, i) => i),
    find = i => (up[i] === i ? i : (up[i] = find(up[i])))
  const order = boxes.map((_, i) => i).sort((a, b) => boxes[a].min.x - boxes[b].min.x)
  for (let p = 0; p < order.length; p++) {
    const a = boxes[order[p]]
    for (let q = p + 1; q < order.length; q++) {
      const b = boxes[order[q]]
      if (b.min.x > a.max.x + slack) break
      if (
        b.min.y <= a.max.y + slack &&
        b.max.y >= a.min.y - slack &&
        b.min.z <= a.max.z + slack &&
        b.max.z >= a.min.z - slack &&
        b.max.x >= a.min.x - slack
      )
        up[find(order[p])] = find(order[q])
    }
  }
  return boxes.map((_, i) => find(i))
}

const split = new Map()
/**
 * One model as its separate solids: [{geometry, at, size, box}], at most `most`. What sticks deep into another stays with it.
 * Shared models are remembered and each solid lies about its own middle; with `shared` off they stay where they are.
 */
export function solids(geometry, most = 16, shared = true) {
  if (split.has(geometry)) return split.get(geometry)
  const pos = geometry.attributes.position,
    ix = geometry.index,
    n = (ix ? ix.count : pos.count) / 3,
    ids = new Map(),
    up = [],
    find = i => {
      while (up[i] !== i) i = up[i] = up[up[i]]
      return i
    },
    tri = new Int32Array(n)
  const at = i => {
    const k = `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`
    let id = ids.get(k)
    if (id === undefined) {
      ids.set(k, (id = up.length))
      up.push(id)
    }
    return id
  }
  for (let t = 0; t < n; t++) {
    const [a, b, c] = [0, 1, 2].map(k => at(ix ? ix.getX(3 * t + k) : 3 * t + k))
    up[find(b)] = find(a)
    up[find(c)] = find(a)
    tri[t] = a
  }
  const parts = new Map()
  for (let t = 0; t < n; t++) {
    const r = find(tri[t])
    let p = parts.get(r)
    if (!p) parts.set(r, (p = {list: [], box: new T.Box3()}))
    p.list.push(t)
    for (let k = 0; k < 3; k++) p.box.expandByPoint(v.fromBufferAttribute(pos, ix ? ix.getX(3 * t + k) : 3 * t + k))
  }
  // small trim joins the solid it sits on
  let solid = [...parts.values()].sort((a, b) => volume(b.box) - volume(a.box))
  const main = []
  for (const p of solid) {
    const c = p.box.getCenter(new T.Vector3()),
      home =
        main.find(q => q.box.containsPoint(c)) ||
        (main.length >= most ? main.reduce((a, q) => (near(q.box, c) < near(a.box, c) ? q : a)) : null)
    if (home) {
      home.list.push(...p.list)
      home.box.union(p.box)
    } else main.push(p)
  }
  const mesh = {geometry, matrixWorld: new T.Matrix4()}
  const out = main.map(p => {
    const c = p.box.getCenter(new T.Vector3())
    return {
      geometry: cutFaces(mesh, p.list, shared ? new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z) : new T.Matrix4()),
      box: p.box,
      at: c,
      size: p.box.getSize(new T.Vector3()),
    }
  })
  if (shared) split.set(geometry, out)
  return out
}
const volume = b => (b.max.x - b.min.x + 0.01) * (b.max.y - b.min.y + 0.01) * (b.max.z - b.min.z + 0.01)
const near = (b, p) => b.distanceToPoint(p)

/** The day is over: what was taken apart is forgotten. */
export function forgetSolids() {
  for (const out of split.values()) for (const s of out) s.geometry.dispose()
  split.clear()
}
