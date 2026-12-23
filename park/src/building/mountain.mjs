// The mountain the store grew inside: one terraced strata mesh, with the kit's crags, vines and planting set into it.
// Coordinates are park metres. Heights are absolute, so the rock bands run unbroken from peak to peak and across the roof.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid, place, geometry, mix, clamp, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {ribbon} from '../render/water.mjs'
import {ledges, BEHIND_DOCK, FAR} from './mountain-ledges.mjs'
import {randomAt2, valueNoise} from '../core/random.mjs'

const ROOF = 19.67,
  GROUND = -0.35,
  DIP = 0.11

// Each feature is a ridge from (x0,z0) to (x1,z1): crest heights h0 to h1, half widths w0 to w1, standing on `floor`.
const F = []
const ridge = (x0, z0, x1, z1, h0, h1, w0, w1 = w0, floor = 0) => F.push({x0, z0, x1, z1, h0, h1, w0, w1, floor})
const peak = (x, z, h, rx, rz, floor = 0) => F.push({x0: x, z0: z, x1: x, z1: z, h0: h, h1: h, w0: rx, w1: rx, kz: rx / rz, floor})
const spurs = (x, z, h, r, n, turn, floor = 0) => {
  for (let i = 0; i < n; i++) {
    const a = turn + (i * tau) / n + randomAt2(i, x) * 0.7,
      d = r * (0.75 + randomAt2(i, z) * 0.4)
    ridge(x, z, x + cos(a) * d, z + sin(a) * d, h * 0.86, floor + (h - floor) * 0.22, r * 0.32, r * 0.17, floor)
  }
}
// The Shoulder, over the south-east corner, falling west.
// Two horns with a saddle between, so the ringed planet (compass 47) rises out of the summit from the arrival walk.
peak(31, 8, 42, 13, 11, ROOF)
peak(36.5, 3, 28, 8, 7)
peak(39, 9, 29, 6, 6)
peak(43.6, 1.5, 37, 5.2, 5.5)
peak(25, 10, 35, 8, 8, ROOF)
ridge(30, 8, 14, 9, 36, 30, 9.5, 8, ROOF)
ridge(14, 9, 0, 9, 30, 27, 8, 7.5, ROOF)
ridge(0, 9, -22, 7, 26.5, 24, 6.5, 5.5, ROOF)
ridge(-22, 7, -38, 5, 24, 22, 5.5, 4.5, ROOF)
spurs(31, 8, 41, 13, 6, 2.2, ROOF)
// The ridge north along the east parapet, through the cutting, to the north-east peak.
ridge(35, 15, 39, 24, 31, 27, 7, 5, ROOF)
ridge(39.5, 24, 39.5, 40, 27, 28, 5, 4.6, ROOF)
ridge(39.5, 40, 40, 53, 28, 23, 4.8, 4.5, ROOF)
ridge(42, 62, 46, 70, 30, 34, 6, 8)
peak(50, 74, 43, 14, 12)
peak(45, 79, 33, 8, 7)
peak(56, 70, 29, 8, 8)
spurs(50, 74, 43, 15, 7, 0.2)
// The far range: uneven summits joined by low saddles, hiding the service sides from the train.
peak(37, 102, 47, 22, 10)
peak(28, 100, 33, 10, 8)
peak(48, 105, 35, 11, 9)
peak(14, 108, 32, 19, 12)
peak(6, 104, 22, 9, 7)
peak(83, 28, 32, 8, 17)
peak(85, 37, 27, 7, 9)
peak(79, 6, 23, 6, 10)
peak(82, 80, 25, 8, 12)
peak(53, 55, 14, 9, 3)
peak(-65, 123, 40, 24, 9)
peak(-78, 120, 28, 12, 8)
peak(-48, 120, 30, 13, 8)
ridge(50, 74, 37, 102, 16, 18, 6, 6)
ridge(37, 102, 14, 107, 20, 19, 6, 6)
ridge(83, 29, 82, 80, 10, 11, 6, 6)
ridge(83, 29, 78, 6, 12, 9, 5, 5)
ridge(50, 74, 82, 80, 13, 12, 5, 5)
ridge(14, 107, -20, 112, 16, 12, 7, 6)
ridge(-20, 112, -48, 120, 11, 18, 5, 7)
for (const [x, z, h, r] of [[37, 102, 47, 21], [14, 108, 32, 17], [-65, 123, 40, 24], [83, 28, 35, 12], [82, 80, 25, 11]])
  spurs(x, z, h, r, 6, x)
// The west rim of the store roof: a crest that looks down on the crew's roof garden and leaves the garden itself to the crew.
ridge(-41, 4, -40.6, 28, 25, 23.5, 4.2, 4.8, ROOF)
ridge(-40.6, 28, -41, 53, 23.5, 26, 4.8, 4.4, ROOF)
// Cliffs against the back of the building.
ridge(-43, 84.6, -30, 84, 13, 17, 3.4, 3.6)
ridge(-30, 84, -16, 84.4, 17, 11, 3.6, 2.8)
ridge(15, 84.4, 26, 84, 11, 19, 2.8, 3.8)
ridge(26, 84, 43, 83, 19, 24, 3.8, 5)

const inside = (x, z, [a, b, w, d], m = 0) => x > a - m && x < a + w + m && z > b - m && z < b + d + m
// Every roof opening in the plan stays clear of rock, and the two agreed ones even before their seats cut them.
const openings = () => [[26, 37, 7, 10], [27, 24, 9, 9], ...(ctx.P.skylights || [])]
let rail

// Highest the rock may stand at a point: clear of the train envelope, platforms, paths and the roof openings.
function cap(x, z) {
  let c = 99
  rail ??= ctx.D.track.filter((_, i) => i % 2 === 0)
  for (const [u, v, t] of rail) if (Math.abs(x - u) < 5.4 && Math.abs(z - v) < 5.4 && Math.hypot(x - u, z - v) < 5.4) c = Math.min(c, t - 2)
  if (z > 54 && z < 66 && x < 60) c = Math.min(c, 11)
  if (x > 40.3 && x < 70 && z > 11.5 && z < 52) c = Math.min(c, z < 19 || x > 44.6 ? GROUND : 17.6 + Math.max(0, 44 - x) * 3)
  return c
}

function height(x, z) {
  let h = GROUND,
    f = 0
  for (const q of F) {
    const dx = q.x1 - q.x0,
      dz = q.z1 - q.z0,
      L = dx * dx + dz * dz,
      t = L ? clamp(((x - q.x0) * dx + (z - q.z0) * dz) / L) : 0
    const w = q.w0 + (q.w1 - q.w0) * t,
      u = x - q.x0 - dx * t,
      v = (z - q.z0 - dz * t) * (q.kz || 1)
    const r = (Math.hypot(u, v) / w) * (1 + 0.6 * (valueNoise(x * 0.21, z * 0.21) - 0.5) + 0.45 * (valueNoise(x * 0.5 + 7, z * 0.5) - 0.5))
    if (r >= 1) continue
    const k = 0.45 * Math.pow(1 - r * r, 0.6) + 0.55 * Math.pow(1 - r, 0.75),
      y = q.floor + (q.h0 + (q.h1 - q.h0) * t - q.floor) * k
    if (y > h) {
      h = y
      f = k
    }
  }
  if (h > GROUND) {
    h += (valueNoise(x * 0.47 + 9, z * 0.47) - 0.5) * 4.2 * f + (valueNoise(x * 0.13, z * 0.13 + 4) - 0.5) * 3 * f
    // Terraces in the dipping bedding planes: a shallow ledge, then a cliff.
    const s = 4.4,
      y = h + DIP * x,
      n = Math.floor(y / s),
      t = y / s - n
    h = (n + (t < 0.5 ? t * 0.1 : 0.05 + (t - 0.5) * 1.9)) * s - DIP * x
  }
  return h
}

// Moss meadow on the store roof: low rolls, kept off the glass eye, the skylights and the station.
function meadow(x, z) {
  if (x < -40.3 || x > 40.3 || z < 0.2 || z > 55.4) return -99
  if (Math.hypot(x, z - 28) < 13.8 || openings().some(r => inside(x, z, r, 0.7)) || (Math.abs(x) < 21.5 && z > 49.5)) return -99
  return ROOF + 0.45 + Math.pow(valueNoise(x * 0.14 + 3, z * 0.14), 2) * 2.6
}

// What the rock stands on in one cell: the ground, a roof, or (for the lips that overhang a facade) thin air.
function base(x, z) {
  if (z < 0) {
    if (x > 40.3 || x < -58) return GROUND
    if (x < -40.3) return 11.2
    return Math.abs(x) < 8.6 ? 16.4 : 17 + valueNoise(x * 0.3, 3) * 1.3
  }
  if (x > 40.3 && x < 45 && z > 11.5 && z < 53) return 16.6 + valueNoise(z * 0.3, x * 0.3) * 1.4
  if (x > -40.3 && x < 40.3 && z < (x > -20.3 ? 86.7 : 82.2)) {
    // the Station reaches 4.5 m further north

    if (z > 55.4) return 10.45
    return ROOF
  }
  if (x > -70.4 && x <= -40.3 && z > 0 && z < 55.4) return 99 // the crew wing: its roof is a garden (park/crew-garden.mjs) with its own green roofs
  if (x > -70.4 && x <= -40.3 && z > 55.4 && z < 85) return 99 // the freight hall and backstage: no rock indoors
  return GROUND
}
const BANDS = [
  [1.6, OUT.deep],
  [1.9, '#62408c'],
  [0.6, '#a9647a'],
  [1.5, '#6e4896'],
  [0.14, OUT.seam],
  [1.7, OUT.ame],
  [1.4, '#62408c'],
  [0.75, OUT.sand],
  [1.3, '#8154a8'],
  [0.3, OUT.sand2],
  [1.2, OUT.ame],
]
const PERIOD = BANDS.reduce((n, b) => n + b[0], 0)
const band = y => {
  let t = ((y % PERIOD) + PERIOD) % PERIOD,
    lo = y - t
  for (const [h, c] of BANDS) {
    if (t < h) return {c, lo, hi: lo + h}
    t -= h
    lo += h
  }
  return {c: OUT.ame, lo, hi: lo + 0.1}
}

/** Collects faceted rock. `wash` may tint every colour, for land that stands farther off. */
export function mesher(wash = k => k) {
  const pos = [],
    col = [],
    C = new T.Color()
  const put = (a, b, c, k) => {
    C.set(wash(k))
    for (const p of [a, b, c]) {
      pos.push(p[0], p[1], -p[2])
      col.push(C.r, C.g, C.b)
    }
  }
  // cut a polygon by the plane y' = level, keeping one side
  const lay = p =>
    p[1] +
    DIP * p[0] +
    (valueNoise(p[0] * 0.11, p[2] * 0.11) - 0.5) * 2.4 +
    (valueNoise(p[0] * 0.19 + p[1] * 0.21, p[2] * 0.19 - p[1] * 0.17) - 0.5) * 2.1
  const cut = (P, level, above) => {
    const out = []
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        fa = a[3] - level,
        fb = b[3] - level
      const ia = above ? fa >= 0 : fa <= 0,
        ib = above ? fb >= 0 : fb <= 0
      if (ia) out.push(a)
      if (ia !== ib) {
        const t = fa / (fa - fb)
        out.push(a.map((v, k) => v + (b[k] - v) * t))
      }
    }
    return out
  }
  const fan = (P, k) => {
    for (let i = 1; i + 1 < P.length; i++) put(P[0], P[i], P[i + 1], k)
  }
  // Water stains and moss keep to their place on the ground plan, so they run down a face through bed after bed.
  const weather = (P, k) => {
    let x = 0,
      z = 0
    for (const p of P) {
      x += p[0]
      z += p[2]
    }
    x /= P.length
    z /= P.length
    if (valueNoise(x * 0.23 + 40, z * 0.23) > 0.66) return mix(k, OUT.moss, 0.42)
    return valueNoise(x * 0.47 + 11, z * 0.47) > 0.68 ? mix(k, '#160d28', 0.3) : k
  }
  // Each facet's beds slip a little against its neighbour's, as they do either side of a joint; carried straight across, they read as glass.
  function strata(P, v, slip = 0) {
    // the bed height is read at the corners only and carried along the edges, so neighbours cut alike
    P = P.map(p => [p[0], p[1], p[2], lay(p)])
    let lo = Math.min(...P.map(p => p[3])),
      hi = Math.max(...P.map(p => p[3]))
    for (let y = lo, n = 0; y < hi - 1e-3 && n < 40; n++) {
      const b = band(y + slip + 1e-3),
        top = Math.min(hi, b.hi - slip)
      let Q = cut(P, y, true)
      if (Q.length > 2) Q = cut(Q, top, false)
      const up = Math.max(0, Math.min(3, Math.floor((y - 11) / 7))) * 0.1 // paler by a tenth for each step up, so it stands farther off
      if (Q.length > 2)
        fan(Q, b.c === OUT.seam ? b.c : mix(weather(Q, v > 0 ? mix(b.c, '#efd2ff', v) : mix(b.c, '#1a0f2e', -v)), '#d9c6ee', up))
      y = top
    }
  }
  function tri(a, b, c, seed, depth = 0) {
    // Big faces beside the line break into smaller ones, with shelves and cracks between.
    const cx = (a[0] + b[0] + c[0]) / 3
    if (!depth && cx > 72 && cx < 110) {
      const mid = (p, q) => {
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]
        if (m[0] > 74) {
          m[0] += (valueNoise(m[0] * 1.9 + m[1], m[2] * 1.9) - 0.5) * 1.5
          m[2] += (valueNoise(m[0] * 1.3, m[2] * 1.3 + m[1] + 9) - 0.5) * 1.5
          m[1] += (valueNoise(m[2] * 1.1, m[1] * 1.7) - 0.5) * 0.9
        }
        return m
      }
      const ab = mid(a, b),
        bc = mid(b, c),
        ca = mid(c, a)
      for (const [i, t] of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]].entries())
        tri(...t, seed + i * 0.13, 1)
      return
    }
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2]
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      l = Math.hypot(nx, ny, nz)
    if (l < 1e-4) return
    const flat = Math.abs(ny) / l,
      y = (a[1] + b[1] + c[1]) / 3,
      x = (a[0] + b[0] + c[0]) / 3,
      z = (a[2] + b[2] + c[2]) / 3,
      r = randomAt2(seed, 7)
    if (flat > 0.8 || (flat > 0.6 && valueNoise(x * 0.19 + 2, z * 0.19) > 0.56)) {
      // Ledges: peach where the summits catch the sun, moss everywhere else.
      const peach = y > 33 + valueNoise(x * 0.2, z * 0.2) * 5
      put(
        a,
        b,
        c,
        peach
          ? mix(OUT.sand2, OUT.cream, r * 0.8)
          : y < 0.6
            ? '#4d8a6a'
            : mix(OUT.moss, OUT.moss2, valueNoise(x * 0.35, z * 0.35) * 0.85 + r * 0.1),
      )
    } else strata([a, b, c], (r - 0.5) * 0.4 + (nx / l) * 0.12 + 0.03, (randomAt2(seed, 11) - 0.5) * 1.1)
  }
  function mesh(name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    g.computeVertexNormals()
    const m = new T.Mesh(g, solid)
    m.name = name
    m.userData.settled = true
    ctx.group('Site').add(m)
    ctx.rockTris = (ctx.rockTris || 0) + pos.length / 9
    pos.length = col.length = 0
  }
  return {tri, put, mesh}
}
// Rock that is met at arm's length (behind the dock, beside the line on the Rail side) gets a third size of crack and
// damp streaks, moss at their heads.
const WORN = [[-92, -58, 84, 134], [52, 98, -6, 70]]

function wear(m, a, b, c, seed) {
  const u = b.map((v, k) => v - a[k]),
    v = c.map((q, k) => q - a[k]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = Math.hypot(...n)
  if (l < 1.2 || Math.abs(n[1]) / l > 0.62) return
  const N = n.map(q => q / l),
    down = [N[0] * N[1], N[1] * N[1] - 1, N[2] * N[1]],
    dl = Math.hypot(...down),
    D = down.map(q => q / dl)
  const T = [D[1] * N[2] - D[2] * N[1], D[2] * N[0] - D[0] * N[2], D[0] * N[1] - D[1] * N[0]]
  const top = [a, b, c].reduce((p, q) => (q[1] > p[1] ? q : p)),
    mid = a.map((q, k) => (q + b[k] + c[k]) / 3)
  const at = (p, d, t, lift = 0.05) => p.map((q, k) => q + D[k] * d + T[k] * t + N[k] * lift)
  const face = (p, q, r, k) => {
    const e = q.map((x, i) => x - p[i]),
      f = r.map((x, i) => x - p[i])
    const w = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2]
    w > 0 ? m.put(p, q, r, k) : m.put(p, r, q, k)
  }
  if (randomAt2(seed, 31) < 0.34) {
    const p = mid.map((q, k) => q + (top[k] - q) * 0.35),
      w = 0.045,
      s = randomAt2(seed, 5) > 0.5 ? 1 : -1
    const q = at(p, 0.42, 0.13 * s),
      r = at(p, 0.85, -0.05 * s)
    face(at(p, 0, -w), at(p, 0, w), q, '#1c1130')
    face(at(p, 0.34, 0.13 * s - w), r, at(p, 0.46, 0.13 * s + w), '#1c1130')
  }
  if (randomAt2(seed, 47) < 0.16) {
    const p = mid.map((q, k) => q + (top[k] - q) * 0.55),
      w = 0.2 + randomAt2(seed, 3) * 0.18,
      d = 0.7 + randomAt2(seed, 9) * 0.8
    face(at(p, 0, -w, 0.035), at(p, 0, w, 0.035), at(p, d, 0, 0.035), '#35275a')
    face(at(p, -0.12, -w * 1.2, 0.075), at(p, 0.06, w * 1.2, 0.075), at(p, 0.2, -w * 0.3, 0.075), OUT.moss)
  }
}

// One thin stream down a face, found by walking downhill over the drawn rock, with moss on both sides.
function rill(m, cells, xs, zs, from, heading, name) {
  const surf = (x, z) => {
    let best = null
    const i0 = xs.findIndex(v => v > x) - 1,
      j0 = zs.findIndex(v => v > z) - 1
    for (let i = i0 - 1; i <= i0 + 1; i++)
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        const c = cells[i]?.[j]
        if (!c) continue
        const P = c.q.map((p, k) => [p.x, c.top[k], p.z])
        for (const t of (i + j) % 2
          ? [[0, 1, 2], [0, 2, 3]]
          : [[0, 1, 3], [1, 2, 3]]) {
          const [A, B, C] = t.map(k => P[k]),
            d = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2])
          if (Math.abs(d) < 1e-6) continue
          const a = ((B[2] - C[2]) * (x - C[0]) + (C[0] - B[0]) * (z - C[2])) / d,
            b = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / d
          if (a >= -0.001 && b >= -0.001 && a + b <= 1.001) {
            const y = a * A[1] + b * B[1] + (1 - a - b) * C[1]
            if (best == null || y > best) best = y
          }
        }
      }
    return best
  }
  let x = from[0],
    z = from[1],
    y = -1
  for (let dx = -6; dx <= 6; dx += 1.5)
    for (let dz = -6; dz <= 6; dz += 1.5) {
      const h = surf(from[0] + dx, from[1] + dz)
      if (h > y) {
        y = h
        x = from[0] + dx
        z = from[1] + dz
      }
    }
  const path = [[x, z]],
    ys = [y + 0.14]
  for (let i = 0; i < 60 && y > 0.6; i++) {
    let best = null
    for (let k = -4; k <= 4; k++) {
      const a = heading + k * 0.34,
        u = x + Math.sin(a) * 0.65,
        v = z + Math.cos(a) * 0.65,
        h = surf(u, v) ?? 0
      if (!best || h < best[0]) best = [h, u, v]
    }
    ;[y, x, z] = best
    y = Math.max(0, y)
    path.push([x, z])
    ys.push(y + 0.14)
  }
  for (let i = 1; i < path.length; i++) {
    const [u, v] = path[i - 1],
      [p, q] = path[i],
      l = Math.hypot(p - u, q - v) || 1,
      sx = -(q - v) / l,
      sz = (p - u) / l
    for (const s of [-1, 1])
      if (randomAt2(i, s + from[0]) < 0.7) {
        const w = 0.38 + randomAt2(i * 3, s + 2) * 0.45,
          O = (d, f) => {
            const X = u + (p - u) * f + sx * s * d,
              Z = v + (q - v) * f + sz * s * d
            return [X, (surf(X, Z) ?? ys[i]) + 0.07, Z]
          }
        const A = O(0.25, 0),
          B = O(0.25 + w, 0.5),
          C = O(0.25, 1),
          k = randomAt2(i, s + 9) > 0.5 ? OUT.moss : OUT.moss2
        s > 0 ? m.put(A, B, C, k) : m.put(A, C, B, k)
      }
  }
  ribbon({level: '0', group: 'Site', y: ys, path, w: 0.55, speed: 2.2, tone: 'river', foam: 0.9})
  return path.length
}

// Grid lines with the building's walls among them, so no cell straddles a wall.
function lines(a, b, step, fixed) {
  const marks = [a, ...fixed, b].sort((p, q) => p - q),
    out = []
  for (let i = 0; i + 1 < marks.length; i++) {
    const n = Math.max(1, Math.round((marks[i + 1] - marks[i]) / step))
    for (let k = 0; k < n; k++) out.push(marks[i] + ((marks[i + 1] - marks[i]) * k) / n)
  }
  out.push(b)
  return out
}
// The two long skylight roofs beside the crew garden carry a low meadow: thin at the eaves, knee-deep in the middle.
const SODS = [[-63.05, 11.95, 7.5, 16.1, 15.08], [-63.05, 30.95, 7.5, 14.9, 15.08]]

function sods() {
  const m = mesher()
  for (const [x0, z0, w, d, y] of SODS) {
    const nx = Math.round(w / 1.15),
      nz = Math.round(d / 1.15),
      P = []
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const rim = !i || !j || i === nx || j === nz,
          u = rim ? 0 : (randomAt2(i + 3, j + z0) - 0.5) * 0.6,
          v = rim ? 0 : (randomAt2(j + 9, i + z0) - 0.5) * 0.6
        const e = Math.min(i, nx - i, j, nz - j),
          x = x0 + (w * i) / nx + u,
          z = z0 + (d * j) / nz + v
        P.push([x, y + (rim ? 0.1 : 0.24 + Math.min(1, e / 2) * (1.7 * Math.pow(valueNoise(x * 0.34 + 5, z * 0.34), 1.6) + 0.12)), z])
      }
    const at = (i, j) => P[i * (nz + 1) + j],
      tone = (...q) => {
        const x = (q[0][0] + q[1][0] + q[2][0]) / 3,
          z = (q[0][2] + q[1][2] + q[2][2]) / 3,
          h = (q[0][1] + q[1][1] + q[2][1]) / 3 - y
        return h > 1.15
          ? mix(OUT.ame, OUT.sand, 0.25 + 0.5 * randomAt2(x | 0, z | 0))
          : mix(OUT.moss, OUT.moss2, clamp(valueNoise(x * 0.6, z * 0.6) * 0.9 + randomAt2((x * 3) | 0, (z * 3) | 0) * 0.2))
      }
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const A = at(i, j),
          B = at(i + 1, j),
          C = at(i + 1, j + 1),
          D = at(i, j + 1)
        if ((i + j) % 2) {
          m.put(A, B, C, tone(A, B, C))
          m.put(A, C, D, tone(A, C, D))
        } else {
          m.put(A, B, D, tone(A, B, D))
          m.put(B, C, D, tone(B, C, D))
        }
      }
    for (let i = 2; i < nx - 1; i++)
      for (let j = 1; j < nz; j++) {
        const [x, h, z] = at(i, j),
          r = randomAt2(i * 5 + z0, j * 3)
        if (r < 0.42)
          place(
            ['tuft', 'shrub_c', 'tuft', 'shrub_a', 'tuft', 'boulder_c'][(i * 3 + j * 5) % 6],
            'out',
            x,
            h - 0.05,
            z,
            r * 40,
            0.55 + r * 0.7,
          )
        else if (r > 0.955) place(['otree_a', 'otree_c'][(i + j) % 2], 'out', x, h - 0.1, z, r * 30, 0.34)
      }
  }
  m.mesh('Mountain · crew roofs')
}
export let rockTop

export function buildMountain() {
  const xs = lines(-92, 98, 2.3, [-58, -40.3, -20.3, -8.6, 8.6, 40.3, 45]),
    zs = lines(-6, 134, 2.3, [-2.6, 0, 11.5, 55.4, 82.2, 85, 86.7])
  const fixedX = new Set([-58, -40.3, -20.3, 40.3, 45]),
    fixedZ = new Set([-2.6, 0, 11.5, 55.4, 82.2, 85, 86.7])
  const V = xs.map((x, i) =>
    zs.map((z, j) => {
      const u = fixedX.has(x) ? x : x + (randomAt2(i, j) - 0.5) * 1.5,
        v = fixedZ.has(z) ? z : z + (randomAt2(j, i + 31) - 0.5) * 1.5
      const lim = cap(u, v)
      return {x: u, z: v, rock: Math.min(height(u, v), lim), lim}
    }),
  )
  const lipZ = (x, z) => z < 0 && x >= -58 && x <= 40.3
  const cells = xs.slice(1).map((_, i) =>
    zs.slice(1).map((_, j) => {
      const x = (xs[i] + xs[i + 1]) / 2,
        z = (zs[j] + zs[j + 1]) / 2,
        B = base(x, z)
      if (z < -2.6 && x >= -58 && x <= 40.3 && !(Math.abs(x) < 8.6 && z > -5)) return null
      if (ctx.P.streets && z < 0 && Math.abs(x) < 12.6) return null // nothing hangs in front of the big sign and its wheel
      const q = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]]
      const top = q.map(p => {
        let h = p.rock
        if (B >= ROOF - 0.1 && z > 0) h = Math.max(h, Math.min(meadow(p.x, p.z), p.lim))
        // The lips keep a broken parapet of rock even where no summit stands behind them.
        if (lipZ(x, z)) h = Math.max(h, Math.abs(p.x) < 8.6 ? 18.4 : x < -40.3 ? 12.6 : 19.6 + valueNoise(p.x * 0.33, 1) * 2.2)
        if (x > 40.3 && x < 45 && z > 11.5 && z < 53) h = Math.max(h, 18.6 + valueNoise(p.z * 0.3, 2) * 2.4)
        return Math.max(h, B)
      })
      const open = openings().some(r => inside(x, z, r, 0.3)) || (B === ROOF && Math.hypot(x, z - 28) < 13.4)
      return !open && Math.max(...top) > B + 0.3 ? {B, q, top, hung: B > 1 && (z < 0 || x > 40.3)} : null
    }),
  )
  const chunk = {south: mesher(), east: mesher(), north: mesher(), far: mesher()}
  cells.forEach((col, i) =>
    col.forEach((c, j) => {
      if (!c) return
      const x = (xs[i] + xs[i + 1]) / 2,
        z = (zs[j] + zs[j + 1]) / 2
      const m = chunk[z > 82 ? 'north' : x > 45 ? 'far' : z < 20 ? 'south' : 'east']
      const P = c.q.map((p, k) => [p.x, c.top[k], p.z]),
        low = c.q.map(p => [p.x, c.B, p.z]),
        s = i * 97 + j
      if ((i + j) % 2) {
        m.tri(P[0], P[1], P[2], s)
        m.tri(P[0], P[2], P[3], s + 0.5)
      } else {
        m.tri(P[0], P[1], P[3], s)
        m.tri(P[1], P[2], P[3], s + 0.5)
      }
      if (WORN.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) {
        const h = (a, b, c, k) => wear(m, P[a], P[b], P[c], k)
        if ((i + j) % 2) {
          h(0, 1, 2, s)
          h(0, 2, 3, s + 0.5)
        } else {
          h(0, 1, 3, s)
          h(1, 2, 3, s + 0.5)
        }
      }
      if (BEHIND_DOCK(x, z) || FAR(x, z)) {
        const t =
          (i + j) % 2
            ? [[0, 1, 2], [0, 2, 3]]
            : [[0, 1, 3], [1, 2, 3]]
        for (const [a, b, c] of t) ledges(m, P[a], P[b], P[c], FAR(x, z) ? {at: x, deep: 0.55, spring: false} : undefined)
      }
      if (c.hung) {
        m.put(low[0], low[3], low[2], '#3a2760')
        m.put(low[0], low[2], low[1], '#432a66')
      }
      // Close the sides wherever the neighbour does not carry on at the same footing.
      for (const [di, dj, a, b] of [[0, -1, 0, 1], [1, 0, 1, 2], [0, 1, 2, 3], [-1, 0, 3, 0]]) {
        const n = cells[i + di]?.[j + dj]
        if (!n && ((dj < 0 && z < 0 && Math.abs(x) > 10.5) || (di > 0 && x > 40.3 && x < 45 && z > 11.5 && z < 53))) {
          const out = (p, d, h = 0) => [p[0] + di * d, p[1] + h, p[2] + dj * d],
            A = P[a],
            B = P[b],
            o = 0.6,
            t = -0.75
          const quad = (p, q, r, w, k) => {
            m.put(p, q, r, k)
            m.put(p, r, w, k)
          }
          quad(out(A, -0.3, 0.12), out(A, o, 0.12), out(B, o, 0.12), out(B, -0.3, 0.12), i % 2 ? OUT.sand2 : '#d9a878')
          quad(out(A, o, 0.12), out(A, o, t), out(B, o, t), out(B, o, 0.12), '#b97a5c')
          quad(out(A, o, t), out(A, 0, t), out(B, 0, t), out(B, o, t), '#3a2760')
        }
        if (n && Math.abs(n.B - c.B) < 0.05) continue
        if (c.top[a] - c.B < 0.05 && c.top[b] - c.B < 0.05) continue
        m.tri(P[a], low[a], low[b], s + a)
        m.tri(P[a], low[b], P[b], s + b)
      }
    }),
  )
  // The backs of the rooms beside the Sky station are faced with rock, so the train passes a cliff and no plain wall.
  for (const [x0, x1] of [[15, 40.3], [-20.3, -15]]) {
    const n = Math.ceil((x1 - x0) / 1.7),
      ys = [-0.3, 2.6, 5.4, 8, 10.6]
    const at = (i, j) => {
      const x = x0 + ((x1 - x0) * i) / n,
        top = j === ys.length - 1
      return [
        x + (i % n ? (randomAt2(i, j + x0) - 0.5) * 0.8 : 0),
        ys[j] + (j ? (randomAt2(j, i + x0) - 0.5) * (top ? 2.4 : 1.1) : 0),
        86.55 + (top ? 0.1 : randomAt2(i * 3 + x0, j * 5) * 1.05),
      ]
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < ys.length - 1; j++) {
        const a = at(i, j),
          b = at(i + 1, j),
          c = at(i + 1, j + 1),
          d = at(i, j + 1),
          k = i * 31 + j + x0
        chunk.north.tri(a, c, b, k)
        chunk.north.tri(a, d, c, k + 0.5)
        if (j === ys.length - 2) {
          const back = p => [p[0], p[1] - 0.2, 86.2]
          chunk.north.put(d, back(c), c, OUT.moss)
          chunk.north.put(d, back(d), back(c), OUT.moss)
        }
      }
  }
  rill(chunk.north, cells, xs, zs, [-70, 118], Math.PI * 0.9, 'dock')
  rill(chunk.far, cells, xs, zs, [80, 30], -Math.PI / 2, 'rail')
  for (const [k, m] of Object.entries(chunk)) m.mesh('Mountain · ' + k)
  rockTop = (x, z, ground) => {
    let i = xs.findIndex(v => v > x) - 1,
      j = zs.findIndex(v => v > z) - 1
    const c = cells[i]?.[j]
    return c && !(ground && c.B > 1) ? c.top.reduce((a, b) => a + b) / 4 : null
  } // ground: only rock that stands on it, not a lip hanging over a front
  dress(cells, xs, zs)
  sods()
}

// Kit pieces set on the finished mesh: crags against walls and faces, vines off the lips, life on the ledges.
function dress(cells, xs, zs) {
  // Nothing set on the rock may reach into the train's envelope: its reach is measured from the model itself.
  const sizes = new Map(),
    size = n => {
      if (!sizes.has(n)) {
        let r = 0,
          lo = 0,
          hi = 0
        for (const g of Object.values(geometry(n))) {
          const p = g.attributes?.position
          if (!p) continue
          for (let i = 0; i < p.count; i++) {
            r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i)))
            lo = Math.min(lo, p.getY(i))
            hi = Math.max(hi, p.getY(i))
          }
        }
        sizes.set(n, [r, lo, hi])
      }
      return sizes.get(n)
    }
  const P = (n, x, y, z, a = 0, s = 1) => {
    const [r, lo, hi] = size(n)
    if (!ctx.D.track.some(([u, v, t]) => Math.hypot(x - u, z - v) < r * s + 2.35 && y + hi * s > t - 1.4 && y + lo * s < t + 4.6))
      place(n, 'out', x, y, z, a, s)
  }
  let trees = 0,
    bushes = 0
  cells.forEach((col, i) =>
    col.forEach((c, j) => {
      if (!c) return
      const x = (xs[i] + xs[i + 1]) / 2,
        z = (zs[j] + zs[j + 1]) / 2,
        y = c.top.reduce((a, b) => a + b) / 4,
        spread = Math.max(...c.top) - Math.min(...c.top),
        r = randomAt2(i + 5, j + 11)
      if (spread < 1.1 && y > 0.3) {
        const roof = c.B > 9 && y < ROOF + 4,
          big = r < (roof ? 0.035 : 0.05)
        if (big && trees < 85) {
          if (++trees % 8)
            P(
              ['otree_a', 'otree_e', 'otree_c', 'otree_b', 'otree_d'][(i * 3 + j) % 5],
              x,
              y - 0.15,
              z,
              r * 90,
              (roof ? 0.42 + r * 4 : 0.6 + r * 7) * (y > 30 ? 0.5 : y > 17 ? 0.7 : 1),
            )
        } else if (r < 0.2 && bushes < 260) {
          bushes++
          P(['shrub_a', 'shrub_b', 'tuft', 'shrub_c', 'tuft', 'boulder_c'][(i + j * 5) % 6], x, y - 0.08, z, r * 40, roof ? 0.8 : 1.2)
        } else if (r > 0.985) P('basalt', x, y - 0.2, z, r * 50, 0.7)
      }
    }),
  )
  // South lip: vines and hung ledges over the facade.
  for (let x = -37; x <= 39; x += 4.6) if (Math.abs(x) > 10) P('vine', x + randomAt2(x, 1), 17.4, -2.7, 0, 0.6 + randomAt2(x, 2) * 0.3) // none across the sign
  P('ledge', -49, 11.8, -2, 0, 1)
  // West rim: greenery hangs down the tall wall over the crew garden, clear of the crew's mural (z 19..45).
  for (const [z, k] of [[14.6, 1.2], [17.4, 1.45], [46.6, 1.5], [49.6, 1.15], [52.4, 1.4]])
    P('vine', -40.75, 19.55 + randomAt2(z, 2) * 0.3, z, -PI / 2, k)
  for (const [z, k] of [[11.8, 1.5], [18.6, 1.1], [45.8, 1.2], [53.6, 1.3]])
    P('ledge', -40.9, 18.4 + randomAt2(z, 5), z, -PI / 2, k)
  // East parapet: ledges facing the RAIL side.
  for (let z = 20; z <= 50; z += 7.5) {
    P('ledge', 44.6, 17.6 + randomAt2(z, 3), z, -PI / 2, 1.3)
    P('vine', 45.1, 17.8, z + 2.6, -PI / 2, 1.4)
  }
  // Crags with their lit windows stand proud of the faces: each walks out from inside the rock to where the face is low.
  const crags = [
    ['crag_l_a', 33, 6, (-PI / 2) * -1],
    ['crag_xl_b', 34, 11, PI / 2],
    ['crag_m_b', 33, 2, PI / 2],
    ['crag_l_b', 49, 72, PI / 2],
    ['crag_xl_a', 38, 101, 0],
    ['crag_l_a', 15, 107, 0],
    ['crag_l_b', -62, 122, 0],
    ['crag_l_b', 8, 108, PI],
    ['crag_xl_b', 83, 30, -PI / 2],
    ['crag_l_a', 83, 26, PI / 2],
    ['crag_m_a', 80, 8, -PI / 2],
  ]
  for (const [n, x0, z0, a] of crags) {
    const dx = sin(a),
      dz = -cos(a)
    let x = x0,
      z = z0
    for (let i = 0; i < 40 && height(x, z) > (n.includes('xl') ? 11 : n.includes('_l_') ? 8 : 5); i++) {
      x += dx * 0.7
      z += dz * 0.7
    }
    if (x > -41 && x < 44 && z > 0 && z < 90) continue // never walk into the building
    if (Math.min(height(x, z), cap(x, z)) > -1 && cap(x + dx * 3, z + dz * 3) > 12) P(n, x, -0.3, z, a)
  }
  for (const [n, x, z, a, s] of [['crag_l_b', -36, 85.6, PI, 1], ['crag_l_a', -23, 85.4, PI, 0.9]])
    P(n, x, -0.3, z, a, s)
}
