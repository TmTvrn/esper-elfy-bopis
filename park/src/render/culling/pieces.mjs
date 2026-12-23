// Cuts large meshes into pieces and joins small ones, so that only what is seen is drawn.
import * as T from 'three'

// A drawn-at-will index over a list of pieces: only the pieces asked for are copied in, and only when the list changes.
function picker(geometry, count, copy) {
  const index = new T.BufferAttribute(new Uint32Array(count), 1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(index)
  let last = ''
  return list => {
    const key = list.map(p => p.id).join()
    if (key === last) return
    last = key
    let n = 0
    for (const p of list) {
      copy(index.array, n, p)
      n += p.n
    }
    index.clearUpdateRanges()
    index.addUpdateRange(0, n)
    index.needsUpdate = true
    geometry.setDrawRange(0, n)
  }
}
const corners = g => {
  if (g.index) return g.index.array
  const n = g.attributes.position.count,
    out = new Uint32Array(n)
  for (let i = 0; i < n; i++) out[i] = i
  return out
}

// cut one large mesh into pieces that stand together
export function pieces(o, pad) {
  const g = o.geometry,
    pos = g.attributes.position,
    ix = corners(g),
    bins = new Map(),
    v = new T.Vector3()
  // every corner in world space, once
  const at = new Float64Array(3 * pos.count)
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)
    at[3 * i] = v.x
    at[3 * i + 1] = v.y
    at[3 * i + 2] = v.z
  }
  for (let t = 0; t < ix.length; t += 3) {
    const a = 3 * ix[t],
      b = 3 * ix[t + 1],
      c = 3 * ix[t + 2]
    const key =
      (Math.floor((at[a] + at[b] + at[c]) / 24) + 512) * 1048576 +
      (Math.floor((at[a + 1] + at[b + 1] + at[c + 1]) / 12) + 512) * 1024 +
      Math.floor((at[a + 2] + at[b + 2] + at[c + 2]) / 24) +
      512
    let bin = bins.get(key)
    if (!bin) bins.set(key, (bin = []))
    bin.push(t)
  }
  if (bins.size < 2) return null
  // only which triangle comes where is kept: the corners stay in the mesh's own index
  const order = new Uint32Array(ix.length / 3),
    list = []
  let n = 0,
    first = 0
  for (const ts of bins.values()) {
    const start = first
    let x0 = 1e9,
      y0 = 1e9,
      z0 = 1e9,
      x1 = -1e9,
      y1 = -1e9,
      z1 = -1e9
    for (const t of ts) {
      order[first++] = t / 3
      for (let k = 0; k < 3; k++) {
        const i = ix[t + k],
          x = at[3 * i],
          y = at[3 * i + 1],
          z = at[3 * i + 2]
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
        if (z < z0) z0 = z
        if (z > z1) z1 = z
      }
    }
    const e = pad + 0.002
    list.push({id: list.length, start, n: 3 * (first - start), box: [x0 - e, y0 - e, z0 - e, x1 + e, y1 + e, z1 + e]})
  }
  const part = new T.BufferGeometry()
  for (const [name, a] of Object.entries(g.attributes)) part.setAttribute(name, a)
  g.computeBoundingSphere()
  part.boundingBox = g.boundingBox
  part.boundingSphere = g.boundingSphere
  const own = g.index?.array
  const copy = (out, n, p) => {
    for (let j = p.start, end = p.start + p.n / 3; j < end; j++) {
      const t = 3 * order[j]
      if (own) {
        out[n++] = own[t]
        out[n++] = own[t + 1]
        out[n++] = own[t + 2]
      } else {
        out[n++] = t
        out[n++] = t + 1
        out[n++] = t + 2
      }
    }
  }
  return {list, geometry: part, pick: picker(part, ix.length, copy), own: g}
}
// what two materials must share to be drawn together, colour aside
const SKIP = new Set(['uuid', 'id', 'name', 'version', 'userData', '_listeners', 'color'])

export function likeness(m) {
  let k = m.type + (m.customProgramCacheKey?.() ?? '')
  for (const [n, v] of Object.entries(m))
    if (!SKIP.has(n))
      k +=
        '|' + n + ':' + (v?.isTexture ? v.uuid : v?.isColor ? v.getHexString() : v && typeof v === 'object' ? JSON.stringify(v) : String(v))
  return k
}

// bake small meshes into one, in world space
export function join(members) {
  const first = members[0].o,
    names = Object.keys(first.geometry.attributes)
  const tint = new Set(members.map(r => r.o.material.color?.getHex())).size > 1
  let verts = 0,
    n = 0
  for (const r of members) {
    const g = r.o.geometry
    verts += g.attributes.position.count
    n += g.index ? g.index.count : g.attributes.position.count
  }
  const data = {},
    sizes = {}
  for (const name of names) {
    sizes[name] = first.geometry.attributes[name].itemSize
    data[name] = new Float32Array(verts * sizes[name])
  }
  if (tint && !data.color) {
    sizes.color = 3
    data.color = new Float32Array(verts * 3)
  }
  const order = new Uint32Array(n),
    v = new T.Vector3(),
    normal = new T.Matrix3(),
    list = []
  let at = 0,
    i0 = 0
  for (const r of members) {
    const o = r.o,
      g = o.geometry,
      count = g.attributes.position.count,
      ix = corners(g),
      W0 = o.matrixWorld,
      flip = W0.determinant() < 0,
      c = o.material.color
    normal.getNormalMatrix(W0)
    for (const name of names) {
      const a = g.attributes[name],
        size = sizes[name],
        out = data[name]
      for (let i = 0; i < count; i++) {
        if (name === 'position')
          v.fromBufferAttribute(a, i).applyMatrix4(W0).toArray(out, (at + i) * 3)
        else if (name === 'normal')
          v.fromBufferAttribute(a, i).applyMatrix3(normal).normalize().toArray(out, (at + i) * 3)
        else for (let k = 0; k < size; k++) out[(at + i) * size + k] = a.getComponent(i, k)
      }
    }
    if (tint) {
      // vertex colour is only read when the material asks for it
      const had = o.material.vertexColors && g.attributes.color,
        out = data.color,
        size = sizes.color
      for (let i = 0; i < count; i++) {
        const j = (at + i) * size
        out[j] = (had ? out[j] : 1) * c.r
        out[j + 1] = (had ? out[j + 1] : 1) * c.g
        out[j + 2] = (had ? out[j + 2] : 1) * c.b
        if (size > 3 && !had) out[j + 3] = 1
      }
    }
    const start = i0
    for (let t = 0; t < ix.length; t += 3) {
      order[i0++] = at + ix[t]
      order[i0++] = at + ix[t + (flip ? 2 : 1)]
      order[i0++] = at + ix[t + (flip ? 1 : 2)]
    }
    list.push({id: list.length, start, n: i0 - start, rec: r})
    at += count
  }
  const geometry = new T.BufferGeometry()
  for (const [name, a] of Object.entries(data)) {
    const Type = name === 'normal' ? Int16Array : name === 'color' && a.every(x => x >= 0 && x <= 1.0001) ? Uint16Array : null
    const b = new T.BufferAttribute(a, sizes[name])
    if (Type) {
      const top = Type === Int16Array ? 32767 : 65535,
        c = new Type(a.length)
      for (let i = 0; i < a.length; i++) c[i] = Math.round(Math.max(-1, Math.min(1, a[i])) * top)
      b.array = c
      b.normalized = true
    }
    geometry.setAttribute(name, b)
  }
  geometry.computeBoundingSphere()
  for (const a of Object.values(geometry.attributes))
    a.onUpload(function () {
      this.array = null
    })
  let material = first.material
  if (tint) {
    const m = material.clone()
    m.color.setRGB(1, 1, 1)
    m.vertexColors = true
    // a clone drops the hooks and resets the defines that give it the park's light
    m.defines = material.defines && {...material.defines}
    m.onBeforeCompile = material.onBeforeCompile
    if (Object.hasOwn(material, 'customProgramCacheKey')) m.customProgramCacheKey = material.customProgramCacheKey
    material = m
  }
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'joined'
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = false
  mesh.renderOrder = first.renderOrder
  mesh.layers.mask = first.layers.mask
  mesh.receiveShadow = first.receiveShadow
  mesh.raycast = () => {}
  return {list, mesh, pick: picker(geometry, order.length, (out, n, p) => out.set(order.subarray(p.start, p.start + p.n), n))}
}
