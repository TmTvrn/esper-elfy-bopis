// Sculpted bodies: bones, roots, creatures, soft heaps. You say how far a point is from the skin, and get a mesh with every joint melted together.
//
//   const g = sculpt(fuse(0.08, orb([0, 0, 0], 0.3), limb([0, 0.2, 0], [0.3, 0.6, 0], 0.1, 0.06)), {lo: [-0.5, -0.4, -0.4], hi: [0.6, 0.8, 0.4], cell: 0.05})
//   s.add('bone', g, {smooth: 40, k: [0.6, 0, 0, 1], …})
//
// cell is the size of the facets. uv holds how hollow (x) and how bulging (y) the skin is at each corner, 0 to 1: the recipe 'bone' stains hollows with it.
import {T} from './kit.mjs'
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z)
/** A ball, or an egg with r = [x, y, z]. */
export const orb = ([a, b, c], r) => {
  if (!Array.isArray(r)) return (x, y, z) => len(x - a, y - b, z - c) - r
  const [p, q, s] = r
  return (x, y, z) => {
    const [i, j, k] = [x - a, y - b, z - c],
      k0 = len(i / p, j / q, k / s),
      k1 = len(i / (p * p), j / (q * q), k / (s * s))
    return k1 < 1e-9 ? -Math.min(p, q, s) : (k0 * (k0 - 1)) / k1
  }
}
/** A bar with round ends from a to b, ra thick at a and rb at b. */
export const limb = (a, b, ra, rb = ra) => {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    dd = dx * dx + dy * dy + dz * dz
  return (x, y, z) => {
    const h = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / dd))
    return len(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h) - ra - (rb - ra) * h
  }
}
/** A bent bar along points [x, y, z, r]. */
export const bough = pts => {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal'),
    n = (pts.length - 1) * 3,
    at = Array.from({length: n + 1}, (_, i) => {
      const u = (i / n) * (pts.length - 1),
        k = Math.min(pts.length - 2, Math.floor(u)),
        p = c.getPoint(i / n)
      return [p.x, p.y, p.z, pts[k][3] + (pts[k + 1][3] - pts[k][3]) * (u - k)]
    }),
    list = at.slice(1).map((p, i) => limb(at[i], p, at[i][3], p[3]))
  return (x, y, z) => {
    let d = 1e9
    for (const f of list) d = Math.min(d, f(x, y, z))
    return d
  }
}
/** A box with round edges: half sizes h, edge radius r. */
export const brick = ([a, b, c], h, r = 0.02) => (x, y, z) => {
  const [i, j, k] = [Math.abs(x - a) - h[0] + r, Math.abs(y - b) - h[1] + r, Math.abs(z - c) - h[2] + r]
  return len(Math.max(i, 0), Math.max(j, 0), Math.max(k, 0)) + Math.min(0, Math.max(i, j, k)) - r
}
/** A flat plate cut from an outline [[x, y], …], between z0 and z1. */
export const plate = (outline, z0, z1, r = 0.01) => (x, y, z) => {
  let d = 1e9, inside = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [ax, ay] = outline[i], [bx, by] = outline[j],
      ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay,
      h = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), px = wx - ex * h, py = wy - ey * h
    d = Math.min(d, px * px + py * py)
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
  }
  const a = (inside ? -1 : 1) * Math.sqrt(d) + r, b = Math.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + r
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - r
}
/** A ring around c that lies in the xy plane: R to the middle of its body, r thick. */
export const hoop = ([a, b, c], R, r) => (x, y, z) => Math.hypot(Math.hypot(x - a, y - b) - R, z - c) - r
/** Melts bodies together. k: how wide the melted zone is. */
export const fuse = (k, ...list) => (x, y, z) => {
  let d = list[0](x, y, z)
  for (let i = 1; i < list.length; i++) {
    const e = list[i](x, y, z),
      h = Math.max(k - Math.abs(d - e), 0) / k
    d = Math.min(d, e) - h * h * k * 0.25
  }
  return d
}
/** Takes bodies away, with a rim k wide. */
export const carve = (k, body, ...holes) => (x, y, z) => {
  let d = body(x, y, z)
  for (const f of holes) {
    const e = -f(x, y, z),
      h = Math.max(k - Math.abs(d - e), 0) / k
    d = Math.max(d, e) + h * h * k * 0.25
  }
  return d
}
/** Hews flat faces: each cut is [direction, how far from 0]. k: how soft their edges are. */
export const hewn = (k, body, cuts) => {
  const list = cuts.map(([[x, y, z], h]) => { const l = len(x, y, z); return [x / l, y / l, z / l, h] })
  return (x, y, z) => {
    let d = body(x, y, z)
    for (const [a, b, c, h] of list) {
      const e = a * x + b * y + c * z - h,
        w = Math.max(k - Math.abs(d - e), 0) / k
      d = Math.max(d, e) + w * w * k * 0.25
    }
    return d
  }
}
/** Makes the skin uneven by a, in lumps of about size l. */
export const lumpy = (a, l, f, seed = 0) => {
  const w = 3 / l
  return (x, y, z) => f(x, y, z) + a * (Math.sin(x * w + seed + 1.3 * Math.sin(y * w * 0.7 + seed)) * Math.sin(y * w * 1.1 + 2 * seed) + Math.sin(z * w * 0.9 + 1.7 * seed + Math.sin(x * w * 0.8)) * 0.7)
}
/** The mesh of a body. lo, hi: a box around it. cell: size of a facet. feel: how far it looks around for hollows. */
export function sculpt(f, {lo, hi, cell, feel = cell * 2.2}) {
  ;[lo, hi] = [lo.map(v => v - 1.5 * cell), hi.map(v => v + 1.5 * cell)] // air around it, or its sides are cut open
  const [nx, ny, nz] = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1),
    at = (i, j, k) => i + nx * (j + ny * k),
    F = new Float32Array(nx * ny * nz),
    id = new Int32Array(nx * ny * nz).fill(-1),
    V = [], U = [], out = [], uv = []
  // Four points at a time in every direction: far from the skin the middle of the block speaks for all of them. 6 cells are more than twice as far as its corners, for bodies whose number grows faster than the distance.
  for (let c = 0; c < nz; c += 4)
    for (let b = 0; b < ny; b += 4)
      for (let a = 0; a < nx; a += 4) {
        const mid = f(lo[0] + (a + 1.5) * cell, lo[1] + (b + 1.5) * cell, lo[2] + (c + 1.5) * cell),
          far = Math.abs(mid) > 6 * cell
        for (let k = c; k < Math.min(nz, c + 4); k++)
          for (let j = b; j < Math.min(ny, b + 4); j++)
            for (let i = a; i < Math.min(nx, a + 4); i++) F[at(i, j, k)] = far ? mid : f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell)
      }
  const e = cell * 0.2,
    slope = (x, y, z) => {
      const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)],
        l = len(...g) || 1
      return [g[0] / l, g[1] / l, g[2] / l]
    },
    one = v => Math.min(1, Math.max(0, v))
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let n = 0, x = 0, y = 0, z = 0
        for (let a = 0; a < 8; a++)
          for (const b of [1, 2, 4]) {
            if (a & b) continue
            const c = a | b,
              fa = F[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))],
              fc = F[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]
            if (fa < 0 === fc < 0) continue
            const h = fa / (fa - fc)
            n++
            x += i + (a & 1) + (b === 1 ? h : 0)
            y += j + ((a >> 1) & 1) + (b === 2 ? h : 0)
            z += k + (a >> 2) + (b === 4 ? h : 0)
          }
        if (!n) continue
        let p = [lo[0] + (x / n) * cell, lo[1] + (y / n) * cell, lo[2] + (z / n) * cell],
          g = slope(...p)
        // a step onto the skin itself, so that thin tips do not shrink
        const d = Math.min(cell * 0.4, Math.max(-cell * 0.4, f(...p)))
        p = p.map((v, q) => v - g[q] * d)
        g = slope(...p)
        id[at(i, j, k)] = V.length
        V.push(p)
        U.push([one((feel - f(p[0] + g[0] * feel, p[1] + g[1] * feel, p[2] + g[2] * feel)) / feel * 1.6), one((feel * 0.7 + f(p[0] - g[0] * feel * 0.7, p[1] - g[1] * feel * 0.7, p[2] - g[2] * feel * 0.7)) / feel * 1.8)])
      }
  const tri = (a, b, c) => { for (const q of [a, b, c]) (out.push(...V[q]), uv.push(...U[q])) },
    far = (a, b) => len(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2])
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const here = F[at(i, j, k)] < 0
        for (const [n, a, b, c, d] of [[at(i + 1, j, k), at(i, j - 1, k - 1), at(i, j, k - 1), at(i, j, k), at(i, j - 1, k)], [at(i, j + 1, k), at(i - 1, j, k - 1), at(i - 1, j, k), at(i, j, k), at(i, j, k - 1)], [at(i, j, k + 1), at(i - 1, j - 1, k), at(i, j - 1, k), at(i, j, k), at(i - 1, j, k)]]) {
          if (here === F[n] < 0) continue
          const q = [a, b, c, d].map(v => id[v])
          if (q.includes(-1)) continue
          if (!here) q.reverse()
          if (far(q[0], q[2]) < far(q[1], q[3])) (tri(q[0], q[1], q[2]), tri(q[0], q[2], q[3]))
          else (tri(q[1], q[2], q[3]), tri(q[1], q[3], q[0]))
        }
      }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(out, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
