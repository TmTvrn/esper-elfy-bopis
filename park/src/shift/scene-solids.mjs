// What is really standing there. The plan knows rooms, shelves and shafts; the art modules add thousands of props the
// plan never lists. Read the drawn triangles between shin and shoulder height and block the cells they cover, so the
// walls you see are the walls you hit however the park is rearranged. Runs once, when a shift starts.
import {Box3, Matrix4, Vector3} from 'three'
import {CELL} from './sim/floor-grid.mjs'
const LOW = 0.3,
  HIGH = 1.5,
  SKIP = /^(lid|slab|roof|spring|shafts|night|doors|horizon|people)/
const CUBE = [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]

export function burnScene(scene, ctx, extra = [], why) {
  return grids => {
    const bands = Object.values(grids).map(g => ({g, lo: g.y + LOW, hi: g.y + HIGH, mark: new Uint8Array(g.open.length)}))
    const groups = new Map(Object.entries(ctx.groups).map(([k, g]) => [g, k])),
      m = new Matrix4(),
      v = new Vector3()
    const poly = new Float64Array(24),
      out = new Float64Array(24)
    let who = ''
    const dot = (b, x, z) => {
      if (why && why.l === b.g.level && Math.hypot(x - why.x, z - why.z) < why.r) why.hits.add(who)
      const i = Math.floor((x - b.g.x0) / CELL),
        j = Math.floor((z - b.g.z0) / CELL)
      if (i >= 0 && j >= 0 && i < b.g.w && j < b.g.h) b.mark[j * b.g.w + i] = 1
    }
    // Points are x, height, north.
    function tri(ax, ay, az, bx, by, bz, cx, cy, cz) {
      const y0 = Math.min(ay, by, cy),
        y1 = Math.max(ay, by, cy)
      for (const b of bands) {
        if (y0 > b.hi || y1 < b.lo) continue
        let n = 3
        poly.set([ax, ay, az, bx, by, bz, cx, cy, cz])
        for (const [s, h] of [[1, b.lo], [-1, b.hi]]) {
          // clip to the band
          let k = 0
          for (let i = 0; i < n; i++) {
            const p = i * 3,
              q = ((i + 1) % n) * 3,
              d = s * (poly[p + 1] - h),
              e = s * (poly[q + 1] - h)
            if (d >= 0) {
              out[k * 3] = poly[p]
              out[k * 3 + 1] = poly[p + 1]
              out[k * 3 + 2] = poly[p + 2]
              k++
            }
            if (d >= 0 !== e >= 0) {
              const t = d / (d - e)
              for (let a = 0; a < 3; a++) out[k * 3 + a] = poly[p + a] + (poly[q + a] - poly[p + a]) * t
              k++
            }
          }
          n = k
          poly.set(out.subarray(0, n * 3))
          if (!n) break
        }
        if (!n) continue
        let z0 = Infinity,
          z1 = -Infinity
        for (let i = 0; i < n; i++) {
          const p = i * 3,
            q = ((i + 1) % n) * 3,
            dx = poly[q] - poly[p],
            dz = poly[q + 2] - poly[p + 2],
            s = Math.max(1, Math.ceil((Math.max(Math.abs(dx), Math.abs(dz)) / CELL) * 1.5))
          for (let a = 0; a <= s; a++) dot(b, poly[p] + (dx * a) / s, poly[p + 2] + (dz * a) / s)
          z0 = Math.min(z0, poly[p + 2])
          z1 = Math.max(z1, poly[p + 2])
        }
        for (let j = Math.ceil((z0 - b.g.z0) / CELL - 0.5); j <= (z1 - b.g.z0) / CELL - 0.5; j++) {
          // fill
          const z = b.g.z0 + (j + 0.5) * CELL
          let x0 = Infinity,
            x1 = -Infinity
          for (let i = 0; i < n; i++) {
            const p = i * 3,
              q = ((i + 1) % n) * 3,
              d = poly[p + 2] - z,
              e = poly[q + 2] - z
            if (d >= 0 === e >= 0) continue
            const x = poly[p] + ((poly[q] - poly[p]) * d) / (d - e)
            x0 = Math.min(x0, x)
            x1 = Math.max(x1, x)
          }
          for (let x = x0; x <= x1; x += CELL) dot(b, x, z)
        }
      }
    }
    const P = new Float64Array(24),
      reach = new Box3()
    let W = new Float32Array(3e5) // one buffer for every mesh
    function box(bb, matrix, shrink) {
      let lo = Infinity,
        hi = -Infinity,
        x0 = Infinity,
        x1 = -Infinity,
        z0 = Infinity,
        z1 = -Infinity
      const cx = (bb.min.x + bb.max.x) / 2,
        cy = (bb.min.y + bb.max.y) / 2,
        cz = (bb.min.z + bb.max.z) / 2
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)
        v.set(cx + (v.x - cx) * shrink, cy + (v.y - cy), cz + (v.z - cz) * shrink).applyMatrix4(matrix)
        P[i * 3] = v.x
        P[i * 3 + 1] = v.y
        P[i * 3 + 2] = -v.z
        lo = Math.min(lo, v.y)
        hi = Math.max(hi, v.y)
        x0 = Math.min(x0, v.x)
        x1 = Math.max(x1, v.x)
        z0 = Math.min(z0, -v.z)
        z1 = Math.max(z1, -v.z)
      }
      if (Math.max(x1 - x0, z1 - z0) < 0.07 || !bands.some(b => lo < b.hi && hi > b.lo)) return
      for (let i = 0; i < 36; i += 3) {
        const a = CUBE[i] * 3,
          b = CUBE[i + 1] * 3,
          c = CUBE[i + 2] * 3
        tri(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2])
      }
    }
    scene.updateMatrixWorld(true)
    scene.traverse(o => {
      if (!o.isMesh || !o.geometry?.attributes.position || extra.includes(o)) return
      let k = '',
        vis = true
      for (let q = o; q; q = q.parent) {
        if (groups.has(q)) k = groups.get(q)
        if (extra.includes(q)) vis = false
      }
      if (!vis || SKIP.test(k) || /^walkers/.test(o.name)) return // people on the move are not walls
      who = k + '/' + o.name
      const mat = Array.isArray(o.material) ? o.material[0] : o.material
      if ((mat.transparent && mat.opacity < 0.95) || mat.blending === 2) return
      const g = o.geometry
      g.boundingBox || g.computeBoundingBox()
      if (o.isInstancedMesh) {
        const shrink = o.name === 'box' ? 1 : 0.8
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m)
          m.premultiply(o.matrixWorld)
          box(g.boundingBox, m, shrink)
        }
        return
      }
      if (o.isSkinnedMesh) {
        box(g.boundingBox, o.matrixWorld, 0.8)
        return
      }
      reach.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
      if (!bands.some(b => reach.min.y < b.hi && reach.max.y > b.lo)) return
      const pos = g.attributes.position,
        n = pos.count,
        e = o.matrixWorld
      let lo = Infinity,
        hi = -Infinity
      if (W.length < n * 3) W = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(e)
        W[i * 3] = v.x
        W[i * 3 + 1] = v.y
        W[i * 3 + 2] = -v.z
        lo = Math.min(lo, v.y)
        hi = Math.max(hi, v.y)
      }
      if (!bands.some(b => lo < b.hi && hi > b.lo)) return
      const ix = g.index?.array,
        t = ix ? ix.length : n
      for (let i = 0; i + 2 < t; i += 3) {
        const a = (ix ? ix[i] : i) * 3,
          b = (ix ? ix[i + 1] : i + 1) * 3,
          c = (ix ? ix[i + 2] : i + 2) * 3
        if (Math.min(W[a + 1], W[b + 1], W[c + 1]) > 13.6) continue
        tri(W[a], W[a + 1], W[a + 2], W[b], W[b + 1], W[b + 2], W[c], W[c + 1], W[c + 2])
      }
    })
    for (const b of bands) {
      let n = 0
      for (let i = 0; i < b.mark.length; i++)
        if (b.mark[i] && b.g.open[i]) {
          b.g.open[i] = 0
          n++
        }
      b.g.props = n
    }
  }
}
