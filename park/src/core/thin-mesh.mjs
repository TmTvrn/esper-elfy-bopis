// Takes triangles out of a finished painted mesh where nobody can tell from three metres. Every loose piece smaller than
// `piece` metres has its corners gathered on a grid a fifth of its own size (never more than `cell`), and triangles that
// close up are dropped; crumbs under `crumb` metres go. Colours are baked into the corners, so the painting stays.
import * as T from 'three'
const thinned = {}

export function thin(mesh, {piece = 0.5, cell = 0.02, crumb = 0.009} = {}) {
  const g = mesh.geometry,
    p = g.attributes.position.array,
    n = p.length / 3,
    ix = g.index ? g.index.array : Uint32Array.from({length: n}, (_, i) => i),
    at = new Map(),
    id = new Uint32Array(n),
    up = []
  const root = i => {
    while (up[i] !== i) i = up[i] = up[up[i]]
    return i
  }
  for (let i = 0; i < n; i++) {
    const k = Math.round(p[3 * i] * 2e3) + '|' + Math.round(p[3 * i + 1] * 2e3) + '|' + Math.round(p[3 * i + 2] * 2e3)
    let j = at.get(k)
    if (j === undefined) {
      j = up.length
      up.push(j)
      at.set(k, j)
    }
    id[i] = j
  }
  for (let t = 0; t < ix.length; t += 3) {
    const a = root(id[ix[t]]),
      b = root(id[ix[t + 1]])
    up[b] = a
    up[root(id[ix[t + 2]])] = root(a)
  }
  const box = new Map()
  for (let i = 0; i < n; i++) {
    const r = root(id[i])
    let b = box.get(r)
    if (!b) box.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]))
    for (let k = 0; k < 3; k++) {
      b[k] = Math.min(b[k], p[3 * i + k])
      b[k + 3] = Math.max(b[k + 3], p[3 * i + k])
    }
  }
  const home = new Map(),
    slot = new Int32Array(n).fill(-1),
    sum = []
  for (let i = 0; i < n; i++) {
    const r = root(id[i]),
      b = box.get(r),
      size = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2])
    if (size > piece) continue
    if (size < crumb) {
      slot[i] = -2
      continue
    }
    // each axis keeps at least its two ends
    const k = [0, 1, 2].map(k => {
        const w = b[k + 3] - b[k],
          c = Math.min(cell, Math.max(size * 0.2, 0.004)),
          m = Math.max(1, Math.round(w / c))
        return w < 1e-5 ? 0 : Math.round(((p[3 * i + k] - b[k]) / w) * m)
      }),
      key = r + '|' + k
    let s = home.get(key)
    if (s === undefined) {
      s = sum.length
      sum.push([0, 0, 0, 0])
      home.set(key, s)
    }
    slot[i] = s
    const q = sum[s]
    q[0] += p[3 * i]
    q[1] += p[3 * i + 1]
    q[2] += p[3 * i + 2]
    q[3]++
  }
  const out = [],
    seen = new Set()
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t],
      b = ix[t + 1],
      c = ix[t + 2],
      [A, B, C] = [slot[a], slot[b], slot[c]]
    if (A === -2) continue
    if (A >= 0 && (A === B || B === C || A === C)) continue
    if (A >= 0) {
      const k = [A, B, C].sort((x, y) => x - y).join()
      if (seen.has(k)) continue
      seen.add(k)
    }
    out.push(a, b, c)
  }
  for (let i = 0; i < n; i++) {
    const s = slot[i]
    if (s >= 0) {
      const q = sum[s]
      for (let k = 0; k < 3; k++) p[3 * i + k] = q[k] / q[3]
    }
  }
  // only the corners still in use
  const keep = new Map(),
    q = []
  for (let i = 0; i < out.length; i++) {
    let j = keep.get(out[i])
    if (j === undefined) {
      j = q.length
      q.push(out[i])
      keep.set(out[i], j)
    }
    out[i] = j
  }
  for (const [k, a] of Object.entries(g.attributes)) {
    const w = a.itemSize,
      A = new a.array.constructor(q.length * w)
    q.forEach((i, j) => {
      for (let c = 0; c < w; c++) A[j * w + c] = a.array[i * w + c]
    })
    g.setAttribute(k, new T.BufferAttribute(A, w, a.normalized))
  }
  g.setIndex(out)
  g.boundingSphere = g.boundingBox = null
  thinned[mesh.name] = [ix.length / 3, out.length / 3]
  return mesh
}
