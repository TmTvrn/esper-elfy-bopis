// The land around the store: rolling meadow, the lake and its shore, the beach, and the stream that falls off the summit.
// Park metres: x east, y up, z north. `lawn(x,z)` is the height of the ground at a point; plant and place on it.
import {onTrack} from '../shift/play/radbug-course.mjs'
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid, place, define, mix, sunlit, clamp, tau, sin, cos} from '../core/prop-kit.mjs'
import {pool, ribbon, fall, between} from '../render/water.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rockTop} from '../building/mountain.mjs'
import {onWay} from './garden-paths.mjs'
import {insidePolygon} from '../core/polygon.mjs'
import {addStillModel} from '../core/place-model.mjs'
import {randomAt2, valueNoise} from '../core/random.mjs'

const step = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Even points about d metres apart along a soft curve through plan points. */
function curve(pts, d = 1.5) {
  const c = new T.CatmullRomCurve3(
    pts.map(([x, z]) => new T.Vector3(x, 0, z)),
    false,
    'centripetal',
  )
  return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / d))).map(p => [p.x, p.z])
}

// Nearest point of a line: [distance, x, z].
function near(L, x, z, closed) {
  let best = 1e9,
    bx = 0,
    bz = 0
  for (let i = 0, n = L.length; i < n - (closed ? 0 : 1); i++) {
    // (asked for every point of the ground, so no pairs are taken apart into new arrays)
    const a = L[i],
      c = L[i + 1 === n ? 0 : i + 1],
      ax = a[0],
      az = a[1],
      dx = c[0] - ax,
      dz = c[1] - az
    let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const u = ax + dx * t,
      v = az + dz * t,
      d = (x - u) * (x - u) + (z - v) * (z - v)
    if (d < best) {
      best = d
      bx = u
      bz = v
    }
  }
  return [Math.sqrt(best), bx, bz]
}

// ---------- the lines everything follows ----------
// Walls first, west to east: the end of the promenade, the landing's slanted walk, the dock. Then the natural shore, round to the start.
const QUAY = [[-8, -36.3], [8, -36.3], [8, -34.5], [20.38, -41.15], [20.92, -40.08], [38.02, -40.08]]
const BANK = curve(
  [
    [38.05, -35.2],
    [40.5, -32.4],
    [44.5, -31.2],
    [49, -31.6],
    [53.5, -31.4],
    [57, -29.6],
    [60.5, -28.8],
    [65, -30.4],
    [70, -32.2],
    [75, -30.2],
    [80, -28],
    [85, -29.4],
    [89.5, -33.5],
    [95, -35.5],
    [99.5, -40.5],
    [100.8, -48],
    [98.5, -55],
    [96, -62],
    [92.5, -69],
    [87, -75],
    [80, -79.5],
    [71, -83],
    [61, -86.5],
    [50, -89.2],
    [39, -91],
    [29, -90],
    [20, -87.2],
    [11.5, -83],
    [4, -77.5],
    [-1, -70.5],
    [-4.2, -64],
    [-7.5, -58.5],
    [-11.2, -53],
    [-13.2, -47.5],
    [-12.4, -42.5],
    [-10.4, -39],
    [-8, -36.3],
  ],
  1.6,
)
export const LAKE = [...QUAY, ...BANK]
const WATER = 0.03
const STREAM = curve(
    [[47.2, -12.6], [48.8, -15.6], [47.4, -19], [48.3, -22.4], [51.6, -25], [55.6, -26.6], [58.7, -29.4], [59.6, -32]],
    0.9,
  ),
  STREAM_W = 2.3
export const WALK = curve(
  [
    [-8.3, -34],
    [-12.8, -36],
    [-16.6, -41.2],
    [-17.4, -48.5],
    [-15.3, -55.2],
    [-11.8, -61],
    [-8.8, -66.8],
    [-5.8, -72.8],
    [-1.2, -79.2],
    [4.4, -85],
    [9.4, -88.8],
  ],
  1.1,
)
const POOL = curve(
  [[45, -6.9], [48.2, -7.6], [49.6, -10], [48, -12.6], [45, -13.4], [41.9, -12.4], [40.8, -9.8], [42.2, -7.4], [45, -6.9]],
  1,
).slice(0, -1)
const BEACH = [48.8, -28.4]
const sandy = (x, z) => 1 - step(0.62, 1, Math.hypot((x - BEACH[0]) / 14.5, (z - BEACH[1]) / 8.2))

// ---------- the height of the ground ----------
// Level ground: [x0,x1,z0,z1]. Everything paved, built or planted at floor height, with the land easing up from its edges.
const LEVEL = [
  [-63, -37, -61, -39],
  [-37, -15, -47, -40],
  [-72, 41, -1.5, 91],
  [-112, -70, 54, 93],
  [-96, -69, -1, 33],
  [-60, -8, -41, -13.5],
  [-82, -20, -41.5, -37.5],
  [-66, -8, -14, -5],
  [-41, 41, -14, 0],
  [-9, 9, -37, -8],
  [8, 33, -34, -8],
  [8, 39, -42, -26],
  [40, 73, -3, 56],
  [40.5, 51, -14.5, -2],
  [-152, -57, -30, -20.5],
  [-152, -62, -13.6, -5.4],
  [-152, -93, 22.4, 30.6],
  [-152, -93, 0.4, 8.6],
  [-152, -69, 32.4, 56.5],
  [-152, -111, 64.4, 81],
  [-153, -86, 79, 131],
  [3, 16, -93.5, -84.5],
  [-176, -147, -46, 79],
]
// Long low banks between the roads and round the bowl: [x0,z0,x1,z1,height,half width]
const BERMS = [
  [-140, -17, -100, -17, 1.7, 3.7],
  [-146, -1.6, -100, -1.6, 1.1, 2.8],
  [-141, 15.5, -103, 15.5, 3.4, 6.6],
  [-146, 60.4, -118, 60.4, 1.7, 3.4],
  [-146, -38, -84, -36, 3.2, 6.5],
  [-66, -60, -30, -72, 2.6, 10],
  [-34, -52, -24, -56, 0.9, 7],
  [30, -101, 74, -97, 4.6, 10],
  [-22, -92, -4, -100, 3.4, 9],
  [82, -14, 84, -4, 2, 8],
  [104, -24, 112, 116, 6.5, 15],
  [-27, -60.5, -23, -65, 0.8, 4.2],
  [-72, -49, -66, -54, 1.1, 5.5],
  [-45, -70, -37, -73, 1, 5],
  [-86, -52, -80, -46, 0.9, 4.5],
  [-10, 132, 60, 134, 5, 12],
  [74, 72, 74, 96, 2.4, 8],
]
// Where nothing may grow: paving, buildings and beds that carry their own planting.
// The pool under the ferns beside the promenade, fed by four falls off the front of the building.
const FERN = curve(
  [
    [9.7, -17.5],
    [9.05, -20],
    [8.95, -23],
    [9.1, -26.4],
    [9.9, -28.6],
    [12, -29.3],
    [14.4, -28.7],
    [16.2, -27],
    [16.7, -24.4],
    [16.1, -21.9],
    [16.3, -19.8],
    [15.1, -18.1],
    [13, -17.3],
    [11.2, -17],
    [9.7, -17.5],
  ],
  1,
).slice(0, -1)
const TIERS = [
  [22.9, -13.7, 6.25, 2.75],
  [20.67, -15.48, 4.53, 2.35],
  [17.99, -16.75, 3.07, 2.3],
  [15.31, -18.02, 1.61, 2.25],
] // x, z, height, half width; the rocks are in arrival.mjs
const PAVED = [
  [-63, -37, -62, -38],
  [-37, -16, -46.8, -40],
  [-72, 41, -9.4, 91],
  [-112, -70, 54, 93],
  [-96, -69, -1, 33],
  [-58.6, -8, -37.6, -14.6],
  [-82, -20, -42, -37.6],
  [-64, -39, -13.6, -5.4],
  [-40, -18, -12.8, -10.6],
  [-22, -15.6, -21.2, -9],
  [-9, 9, -37, -8],
  [9, 33, -20.5, -8.6],
  [18, 38.5, -41, -26.6],
  [40, 73, -3, 56],
  [40, 51, -14.5, -2],
  [-152, -57, -30, -20.5],
  [-152, -62, -13.6, -5.4],
  [-152, -93, 22.4, 30.6],
  [-152, -93, 0.4, 8.6],
  [-152, -69, 32.4, 56.5],
  [-152, -111, 64.4, 81],
  [-153, -86, 79, 131],
  [4, 15, -94, -83.6],
]
// Where feet leave the paving: from the walk to the picnic lawn, and on to the open grass where kites go up.
const DIAG = [[7, -32.4], [10, -34], [21, -40]] // the walk from the landing to the promenade
const TROD = curve([[-17.6, -47.5], [-20.5, -49.6], [-24, -51.6], [-26.6, -55.6], [-24.4, -59.8], [-18.6, -61.6], [-12.4, -60.8]], 1)
const DECKWAY = [[7, -32.4], [21, -40]]
const gap = ([a, c, b, d], x, z) => Math.hypot(Math.max(a - x, x - c, 0), Math.max(b - z, z - d, 0))
let rail

function ground(x, z) {
  rail ??= ctx.D.track.filter((_, i) => i % 8 === 0)
  let a = 1
  for (const r of LEVEL) a = Math.min(a, step(0.8, 8.5, gap(r, x, z)))
  let h = (0.12 + valueNoise(x * 0.045 + 3, z * 0.045) * 1.5 + valueNoise(x * 0.12, z * 0.12 + 9) * 0.5) * a
  for (const [ax, az, bx, bz, H, w] of BERMS) {
    const d =
      near([[ax, az], [bx, bz]], x, z)[0] / w
    if (d < 1) h += H * (1 - d * d) ** 1.5 * a * (0.75 + 0.5 * valueNoise(x * 0.09, z * 0.09))
  }
  const [w] = near(WALK, x, z)
  h = mixed(0.12, h, step(1.5, 5.5, w))
  const [s] = near(STREAM, x, z)
  h = Math.min(h, s < STREAM_W ? -0.05 : -0.05 + (s - STREAM_W) * 0.32)
  let d = near(LAKE, x, z, true)[0]
  if (insidePolygon(LAKE, x, z)) d = -d
  const b = sandy(x, z)
  h = Math.min(h, d < 0 ? d * 0.35 : mixed(d < 1.6 ? d * 0.09 : 0.14 + (d - 1.6) * 0.3, d * 0.085, b))
  for (const [u, v, t] of rail) {
    const e = Math.hypot(x - u, z - v)
    if (e < 6) h = Math.min(h, Math.max(-1.25, t - 1.55) + Math.max(0, e - 1.5) * 0.52)
  }
  // The coast: past an uneven rim the land drops into the far water.
  const c = 1 - (Math.abs((x + 15) / 152) ** 2.8 + Math.abs((z - 24) / 124) ** 2.8) + (valueNoise(x * 0.05 + 20, z * 0.05) - 0.5) * 0.12
  if (c < 0.05) h = mixed(-3, h, step(-0.05, 0.05, c))
  return h - 0.05
}
const mixed = (a, b, t) => a + (b - a) * t

// Mown in stripes near the store and along the lot; left long and flowery toward the rocks.
const mown = (x, z) => x > -96 && x < 66 && z > -72 && z < -2
const FORKS = [[-35.6, -42.6], [-17.2, -45.6], [38, -30.7], [54.6, -31.8], [-8.3, -34], [-50.5, -40.6]]
// ---------- the meadow mesh ----------
const lines = (...runs) => {
  const out = []
  for (const [a, b, s] of runs) {
    const n = Math.max(1, Math.round((b - a) / s))
    for (let i = 0; i < n; i++) out.push(a + ((b - a) * i) / n)
  }
  out.push(runs.at(-1)[1])
  return out
}
let net

function grid() {
  if (net) return net
  const xs = lines([-170, -96, 5.2], [-96, -60, 4], [-60, -20, 3.2], [-20, 76, 2], [76, 104, 2.5], [104, 142, 5]),
    zs = lines([-104, -93, 3.6], [-93, -24, 2], [-24, 0, 2.4], [0, 92, 5], [92, 146, 5])
  const V = xs.map((x, i) =>
    zs.map((z, j) => {
      const sx = Math.min(x - (xs[i - 1] ?? x - 3), (xs[i + 1] ?? x + 3) - x),
        sz = Math.min(z - (zs[j - 1] ?? z - 3), (zs[j + 1] ?? z + 3) - z)
      let u = x + (randomAt2(i, j) - 0.5) * sx * (mown(x, z) ? 0.06 : 0.5),
        v = z + (randomAt2(j, i + 31) - 0.5) * sz * 0.5
      const [d, px, pz] = near(LAKE, u, v, true)
      let edge = false
      if (d < 1.12 && u > -20 && u < 104 && v > -94) {
        u = px
        v = pz
        edge = true
      }
      return {x: u, z: v, y: edge ? -0.05 + 0.02 * sandy(u, v) : ground(u, v), edge, in: !edge && insidePolygon(LAKE, u, v)}
    }),
  )
  return (net = {xs, zs, V})
}

/** Height of the ground at a point, read off the drawn mesh. */
export function lawn(x, z) {
  const {xs, zs, V} = grid()
  let i = xs.findIndex(v => v > x) - 1,
    j = zs.findIndex(v => v > z) - 1
  if (i < 0 || j < 0) return -3
  const a = (x - xs[i]) / (xs[i + 1] - xs[i]),
    b = (z - zs[j]) / (zs[j + 1] - zs[j])
  return (V[i][j].y * (1 - a) + V[i + 1][j].y * a) * (1 - b) + (V[i][j + 1].y * (1 - a) + V[i + 1][j + 1].y * a) * b
}

function meadow() {
  const {xs, zs, V} = grid(),
    pos = [],
    col = [],
    C = new T.Color()
  const covered = (x, z, y) => {
    const r = rockTop?.(x, z, true)
    return r != null && r > y + 1.5
  }
  const hidden = q =>
    [
      [-172, -149, -44, 77],
      [-71, 40, 0, 81.5],
      [-111, -71, 57, 83],
      [-93, -71, 0, 31.5],
      [-149, -95, 24, 29],
      [-149, -95, 2, 7],
      [-149, -71, 34, 54],
      [-149, -113, 66, 79],
      [-149, -115, 81, 111],
      [-57, -9, -36, -16],
      [-7, 7, -35.5, -1],
      [21, 37, -39, -28],
      [-39, 39, -8.3, -0.5],
    ].some(([a, c, b, d]) => q.every(p => p.x > a && p.x < c && p.z > b && p.z < d)) ||
    q.every(p => p.x > -125.5 && p.x < -115.5 && p.z > 110 && p.z < 140)
  const tone = (x, y, z, flat, r) => {
    const s = sandy(x, z),
      d = near(LAKE, x, z, true)[0]
    if (s > 0.5 || (d < 1 && y < 0.2 && s > 0.1)) return d < 1.1 ? '#d79a70' : mix('#f0bd8a', '#ffe0b0', r * 0.8 + 0.2 * valueNoise(x, z))
    if (y < -0.9) return mix('#8a6a86', '#d8a27c', r)
    const w = near(WALK, x, z)[0]
    let c = mix(OUT.moss, OUT.moss2, clamp(valueNoise(x * 0.09, z * 0.09) * 1.15 - 0.08 + r * 0.22))
    c = mix(c, '#b9d86a', step(0.52, 0.86, valueNoise(x * 0.06 + 40, z * 0.06)) * 0.62)
    c = mix(c, '#2c7f74', step(0.55, 0.9, valueNoise(x * 0.05, z * 0.05 + 60)) * 0.55)
    if (w < 2.6) c = mix(c, '#c9b46f', 0.35 * (1 - w / 2.6))
    const f = near(TROD, x, z)[0]
    if (f < 1.5) c = mix(c, '#cfa777', 0.72 * (1 - f / 1.5) ** 0.6)
    if (mown(x, z) && flat > 0.95 && w > 2) {
      const k = Math.floor((x + z * 0.5 + 200) / 5.2) % 2
      c = k ? mix(c, '#d3ea8c', 0.3) : mix(c, '#2a7565', 0.22)
    }
    // toward the rocks: long olive grass
    const far = Math.max(step(-70, -84, z), step(-96, -118, x), step(80, 100, x))
    if (far > 0) c = mix(c, '#8a9a4a', far * (0.36 + 0.2 * valueNoise(x * 0.2, z * 0.2))) // flower colour comes from the flowers alone
    for (const [u, v] of FORKS) {
      const e = Math.hypot(x - u, z - v)
      if (e < 4.6) c = mix(c, '#cfa777', 0.8 * (1 - e / 4.6) ** 0.5)
    }
    if (flat < 0.86) c = mix(c, '#6d8f5a', 0.4)
    if (d < 3) c = mix('#8f9a5e', c, step(0.5, 3, d))
    return c
  }
  const tri = (a, b, c, k) => {
    const ux = b.x - a.x,
      uy = b.y - a.y,
      uz = b.z - a.z,
      vx = c.x - a.x,
      vy = c.y - a.y,
      vz = c.z - a.z,
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      l = Math.hypot(nx, ny, nz)
    if (l < 1e-4) return
    const x = (a.x + b.x + c.x) / 3,
      y = (a.y + b.y + c.y) / 3,
      z = (a.z + b.z + c.z) / 3
    C.set(tone(x, y, z, Math.abs(ny) / l, randomAt2(k, 3)))
    for (const p of ny < 0 ? [a, b, c] : [a, c, b]) {
      pos.push(p.x, p.y, -p.z)
      col.push(C.r, C.g, C.b)
    }
  }
  for (let i = 0; i + 1 < xs.length; i++)
    for (let j = 0; j + 1 < zs.length; j++) {
      const q = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]]
      if (q.some(p => p.in) && q.every(p => p.in || p.edge)) continue
      const cx = (q[0].x + q[2].x) / 2,
        cz = (q[0].z + q[2].z) / 2
      if (q.every(p => p.edge) && insidePolygon(LAKE, cx, cz)) continue
      if (hidden(q) || q.every(p => covered(p.x, p.z, p.y)) || q.every(p => p.y < -2.9)) continue
      const k = i * 131 + j
      if ((i + j) % 2) {
        tri(q[0], q[1], q[2], k)
        tri(q[0], q[2], q[3], k + 0.5)
      } else {
        tri(q[0], q[1], q[3], k)
        tri(q[1], q[2], q[3], k + 0.5)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  const m = new T.Mesh(g, solid)
  m.name = 'Meadow'
  m.userData.settled = m.userData.plan = true
  ctx.group('Site').add(m)
  buildShore.tris = pos.length / 9
}

// ---------- the water ----------
const sideways = (L, i, closed) => {
  const n = L.length,
    a = closed ? L[(i + n - 1) % n] : L[Math.max(0, i - 1)],
    b = closed ? L[(i + 1) % n] : L[Math.min(n - 1, i + 1)],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
}

function water() {
  // Natural shores run a hand's width under the bank; walls are met exactly.
  const out = BANK.map((p, i) => {
    const [nx, nz] = sideways(BANK, i),
      t = Math.min(1, i / 2, (BANK.length - 1 - i) / 2)
    return [p[0] + nx * 0.5 * t, p[1] + nz * 0.5 * t]
  })
  pool({level: '0', group: 'Site', y: WATER, outline: [...QUAY, ...out], tone: 'lake', flow: [-0.05, -0.12], foam: 3.2})
  // The far water, from under the coast out to the haze.
  const N = 72,
    loop = (cx, cz, rx, rz, e) =>
      Array.from({length: N}, (_, i) => {
        const a = (i * tau) / N,
          c = cos(a),
          q = sin(a)
        return [cx + rx * Math.sign(c) * Math.abs(c) ** e, cz + rz * Math.sign(q) * Math.abs(q) ** e]
      })
  const L = [loop(-15, 24, 133, 107, 0.72), loop(-10, 24, 190, 165, 0.9), loop(0, 24, 270, 250, 1), loop(0, 24, 410, 400, 1)]
  for (let i = 0; i < 3; i++) between({level: '0', group: 'Site', y: -1.35, a: L[i], b: L[i + 1], tone: 'sea', speed: 0.25})
  // Off the summit in three leaps, each onto a ledge.
  fall({level: '0', group: 'Site', from: [43.6, 30.8, -0.3], to: [43.7, 21.3, -3.5], w: 1.6, tone: 'river', bow: 0.4})
  fall({level: '0', group: 'Site', from: [43.7, 21.2, -4], to: [44.1, 11.7, -5.9], w: 2.1, tone: 'river', bow: 0.4})
  fall({level: '0', group: 'Site', from: [44.1, 11.6, -6.3], to: [44.6, 0.2, -8.7], w: 2.7, tone: 'river', bow: 0.4})
  pool({level: '0', group: 'Site', y: 0.13, outline: POOL, tone: 'river', flow: [0.12, -0.3], foam: 0.9})
  pool({level: '0', group: 'Site', y: 0.145, outline: FERN, tone: 'lagoon', flow: [-0.1, -0.35], foam: 0.55})
  TIERS.forEach(([x, z, y, w], i) => {
    const [u, v, h] = TIERS[i + 1] || [12.7, -19.4, 0.0],
      l = Math.hypot(u - x, v - z),
      ex = (u - x) / l,
      ez = (v - z) / l,
      o = []
    for (let k = 0; k < 14; k++) o.push([x + cos((k * tau) / 14) * w * 0.86, z + sin((k * tau) / 14) * 1.28])
    pool({level: '0', group: 'Site', y: y + 0.185, outline: o, tone: 'lagoon', flow: [ex * 0.6, ez * 0.6], foam: 0.3})
    fall({
      level: '0',
      group: 'Site',
      from: [x + ex * 1.35, y + 0.19, z + ez * 1.35],
      to: [u - ex * (i === 3 ? 0.4 : 0.85), h + (i === 3 ? 0.15 : 0.19), v - ez * (i === 3 ? 0.4 : 0.85)],
      w: w * 0.98,
      tone: 'lagoon',
      bow: 0.35,
    })
  })
  ribbon({
    level: '0',
    group: 'Site',
    y: STREAM.map((_, i) => 0.13 - (0.09 * i) / (STREAM.length - 1)),
    path: STREAM,
    w: STREAM_W,
    speed: 1.1,
    tone: 'river',
    foam: 0.4,
  })
}

// A bank of stones along a line: inner edge in the water, crest, then down into the grass. o: how far out, how high.
function bank(b, L, {closed = false, skip = () => false, k = 1, flip = 1, seed = 1, y = 0} = {}) {
  const n = L.length,
    P = [[-0.32, -0.12], [0.05, 0.12], [0.42, 0.24], [1.15, 0.02]]
  const ring = i => {
    const p = L[(i + n) % n],
      [nx, nz] = sideways(L, (i + n) % n, closed)
    return P.map(([o, h], j) => {
      const r = randomAt2(i + seed, j) - 0.5
      return [
        p[0] + nx * flip * (o + r * 0.22 * (j > 1 ? 1.4 : 0.6)) * k,
        y + (h + (j === 1 || j === 2 ? r * 0.13 : 0)) * k,
        p[1] + nz * flip * (o + r * 0.22) * k,
      ]
    })
  }
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    if (skip(L[i], i)) continue
    const A = ring(i),
      B = ring(i + 1 === n && closed ? 0 : i + 1)
    for (let j = 0; j < 3; j++) {
      const c = mix(
        ['#6a5a8a', '#a78fae', '#d3a58a', '#8f7aa6', '#c4b2c0'][Math.floor(randomAt2(i * 3 + seed, j) * 5)],
        j === 2 ? '#7f9a5a' : '#fff',
        j === 2 ? 0.35 : 0.08 + randomAt2(i, j + 9) * 0.18,
      )
      if (flip > 0) {
        b.tri(A[j], B[j], B[j + 1], {c})
        b.tri(A[j], B[j + 1], A[j + 1], {c: mix(c, '#2a1a40', 0.1)})
      } else {
        b.tri(A[j], B[j + 1], B[j], {c})
        b.tri(A[j], A[j + 1], B[j + 1], {c: mix(c, '#2a1a40', 0.1)})
      }
    }
  }
}

function stones() {
  addStillModel('Shore · banks and paving', 'Site', b => {
    bank(b, BANK, {skip: ([x, z]) => sandy(x, z) > 0.2 || Math.hypot(x - 59.8, z + 30) < 2.6 || x < 38.6, seed: 3})
    bank(b, POOL, {closed: true, flip: -1, skip: ([x, z]) => Math.hypot(x - 47.4, z + 12.8) < 1.3, k: 1.15, y: 0.1, seed: 8})
    bank(b, FERN, {closed: true, flip: -1, skip: ([x, z]) => x < 9.35 || Math.hypot(x - 13.6, z + 18) < 2, k: 0.72, y: 0.1, seed: 55})
    const L = STREAM.map((p, i) => {
      const [nx, nz] = sideways(STREAM, i)
      return [[p[0] + (nx * STREAM_W) / 2, p[1] + (nz * STREAM_W) / 2], [p[0] - (nx * STREAM_W) / 2, p[1] - (nz * STREAM_W) / 2]]
    }).slice(0, -3)
    bank(
      b,
      L.map(p => p[0]),
      {k: 0.7, y: 0.05, seed: 21},
    )
    bank(
      b,
      L.map(p => p[1]),
      {flip: -1, k: 0.7, y: 0.05, seed: 34},
    )
    // Ledges the falls strike, each with a lip of wet stone.
    for (const [x, y, z, r] of [[43.8, 21, -3.4, 1.7], [44.2, 11.4, -5.7, 2.1]]) {
      b.lathe(
        [[r * 0.5, -1.5], [r * 0.92, -0.7], [r * 1.08, -0.16], [r * 1.02, 0.05], [r * 0.7, 0.1], [0, 0.02]],
        x,
        y,
        z,
        {n: 7, c: [OUT.deep, OUT.ame]},
      )
      b.lathe([[r * 0.72, 0.09], [0, 0.13]], x, y, z, {n: 7, c: '#8adfe6', glow: true})
    }
    // The walk round the shore: flags in three warm tones between violet edge stones.
    let run = 0
    for (let i = 0; i + 1 < WALK.length; i++) {
      const [nx, nz] = sideways(WALK, i),
        [mx, mz] = sideways(WALK, i + 1),
        p = WALK[i],
        q = WALK[i + 1],
        Y = (v, k) =>
          Math.min(
            Math.max(0.1, lawn(...v) + 0.06),
            0.005 +
              0.045 *
                Math.min(Math.hypot(v[0] - WALK[0][0], v[1] - WALK[0][1]), Math.hypot(v[0] - WALK.at(-1)[0], v[1] - WALK.at(-1)[1]) + 1.4),
          ),
        ya = Y(p),
        yb = Y(q)
      const at = (s, o) => (s ? [q[0] + mx * o, yb, q[1] + mz * o] : [p[0] + nx * o, ya, p[1] + nz * o])
      const cut = [-1.25, -0.42 + (i % 2 ? 0.24 : -0.1), 0.45 + (i % 3 ? 0.12 : -0.2), 1.25]
      for (let j = 0; j < 3; j++) {
        const c = mix(['#e2a987', '#c98f86', '#eec09a', '#b98a9a'][Math.floor(randomAt2(i, j) * 4)], '#fff1dc', randomAt2(j, i) * 0.2),
          e = 0.035
        b.tri(at(0, cut[j] + e), at(1, cut[j + 1] - e), at(0, cut[j + 1] - e), {c})
        b.tri(at(0, cut[j] + e), at(1, cut[j] + e), at(1, cut[j + 1] - e), {c})
      }
      for (const s of [-1, 1]) {
        const u = at(0, s * 1.38),
          v = at(1, s * 1.38),
          l = Math.hypot(v[0] - u[0], v[2] - u[2])
        if (onWay((u[0] + v[0]) / 2, (u[2] + v[2]) / 2)) continue
        b.box(0.24, 0.2, l * 0.94, (u[0] + v[0]) / 2, (ya + yb) / 2 - 0.015, (u[2] + v[2]) / 2, {
          c: i % 2 ? '#6a5490' : '#856cab',
          ry: Math.atan2(v[0] - u[0], -(v[2] - u[2])),
          bevel: 0.03,
        })
      }
      run += Math.hypot(q[0] - p[0], q[1] - p[1])
    }
  })
}

define(
  'meadowgrass',
  b => {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = 0.12 + (i % 4) * 0.13,
        h = 0.34 + (i % 3) * 0.16,
        x = cos(a) * r,
        z = sin(a) * r,
        t = a * 1.7,
        w = 0.05
      b.tri([x - cos(t) * w, 0, z - sin(t) * w], [x + cos(t) * w, 0, z + sin(t) * w], [x + cos(a) * 0.2, h, z + sin(a) * 0.2], {
        c: ['#4f9f62', '#b4dc72'],
      })
      b.tri([x + cos(t) * w, 0, z + sin(t) * w], [x - cos(t) * w, 0, z - sin(t) * w], [x + cos(a) * 0.2, h, z + sin(a) * 0.2], {
        c: ['#4f9f62', '#b4dc72'],
      })
    }
  },
  {ground: false},
)
// A drift of star flowers. The tint colours the petals, so one model serves every bed.
define(
  'drift',
  b => {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = 0.22 * Math.sqrt(i) * 1.35,
        x = cos(a) * r,
        z = sin(a) * r,
        h = 0.26 + (i % 4) * 0.09
      b.tri([x - 0.012, 0, z], [x + 0.03, h, z], [x + 0.014, 0, z], {c: '#4f9f62'})
      b.tri([x + 0.014, 0, z], [x + 0.03, h, z], [x - 0.012, 0, z], {c: '#4f9f62'})
      for (let k = 0; k < 5; k++) {
        const t = (k * tau) / 5 + i,
          u = t + 0.42,
          w = t - 0.42,
          R = 0.13
        b.tri(
          [x + 0.03, h, z],
          [x + 0.03 + cos(w) * R * 0.6, h + 0.05, z + sin(w) * R * 0.6],
          [x + 0.03 + cos(t) * R, h + 0.02, z + sin(t) * R],
          {c: '#ffffff'},
        )
        b.tri(
          [x + 0.03, h, z],
          [x + 0.03 + cos(t) * R, h + 0.02, z + sin(t) * R],
          [x + 0.03 + cos(u) * R * 0.6, h + 0.05, z + sin(u) * R * 0.6],
          {c: '#ece6f4'},
        )
      }
      b.tri([x - 0.01, h + 0.035, z - 0.03], [x - 0.01, h + 0.035, z + 0.03], [x + 0.075, h + 0.045, z], {c: '#ffd257'})
    }
  },
  {ground: false},
)
// Light trees for the middle distance and beyond: under 150 triangles each.
const stem = (b, h, r, c) => b.cyl(r, h, 0, h / 2, 0, {r2: r * 0.55, n: 5, c: [mix(c, '#1a0f2e', 0.4), c]})
define('ftree_a', b => {
  stem(b, 3.4, 0.22, '#a4785e')
  for (const [x, y, z, r, c] of [
    [0, 4.6, 0, 1.7, '#5fb56e'],
    [0.9, 3.7, 0.4, 1.1, '#8fd06e'],
    [-0.9, 3.9, -0.3, 1.2, '#3f9b73'],
    [0.1, 5.9, -0.1, 1, '#b4dc72'],
  ])
    b.ball(r, x, y, z, {detail: 0, c: [mix(c, '#1d4a5a', 0.35), c], s: [1, 0.78, 1], ry: x * 3})
})
define('ftree_b', b => {
  stem(b, 2.6, 0.2, '#7d5a86')
  for (let i = 0; i < 4; i++)
    b.lathe(
      [[1.75 - 0.36 * i, 0], [1.3 - 0.3 * i, 0.5], [0.25, 1.55]],
      0,
      1.5 + i * 1.05,
      0,
      {n: 7, c: [['#2f8a86', '#6cc6a0'], ['#358f7e', '#86d29a'], ['#3f9b73', '#a9d66a'], ['#58ad6a', '#d8ec8a']][i], ry: i * 0.5},
    )
})
define('ftree_c', b => {
  stem(b, 4.6, 0.2, '#c59a86')
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      c = i % 2 ? '#ff9fbf' : '#ffc4a8',
      R = 2.1,
      p = [cos(a - 0.3) * R * 0.6, 5.15, sin(a - 0.3) * R * 0.6],
      q = [cos(a + 0.3) * R * 0.6, 5.15, sin(a + 0.3) * R * 0.6],
      e = [cos(a) * R, 4.35 + (i % 3) * 0.12, sin(a) * R],
      t = [0, 4.75, 0]
    b.tri(t, p, e, {c})
    b.tri(t, e, q, {c: sunlit(c, 0.2)})
    b.tri(t, e, p, {c: mix(c, '#6a3f86', 0.3)})
    b.tri(t, q, e, {c: mix(c, '#6a3f86', 0.35)})
  }
  b.ball(0.42, 0, 4.95, 0, {detail: 0, c: '#ffe08a'})
})
define('ftree_d', b => {
  stem(b, 3, 0.26, '#8a5a78')
  for (const [x, y, z, r] of [[0, 3.6, 0, 1.5], [0, 4.9, 0, 1.15], [0, 5.95, 0, 0.78]]) {
    b.lathe([[r * 0.35, -0.5], [r, -0.12], [r * 0.88, 0.24], [0, 0.62]], x, y, z, {n: 8, c: ['#8f4fa0', '#e08ac0']})
  }
  b.lathe([[0.5, 0], [0.62, 0.05], [0, 0.3]], 0, 6.5, 0, {n: 6, c: '#ffd0e2'})
})
const GROVES = [
  // x, z, half widths, count, mix of kinds
  [-74, -62, 13, 9, 12, 'aabd'],
  [-40, -78, 14, 8, 13, 'abca'],
  [-18, -94, 13, 6, 14, 'abbd'],
  [24, -99, 12, 4, 11, 'babd'],
  [48, -99, 15, 5, 15, 'abdb'],
  [76, -94, 13, 6, 13, 'bbad'],
  [92, -83, 8, 6, 8, 'bda'],
  [104, -60, 5, 9, 7, 'abb'],
  [72, -20, 7, 5, 7, 'cac'],
  [84, -12, 8, 8, 9, 'abc'],
  [106, -6, 10, 14, 14, 'abdb'],
  [110, 34, 11, 26, 26, 'aabdb'],
  [108, 88, 12, 26, 24, 'abdcb'],
  [-118, 16, 20, 3.4, 11, 'cac'],
  [-122, -17, 18, 1.8, 8, 'cb'],
  [-114, -37, 30, 3.4, 16, 'abda'],
  [-134, 60.4, 11, 1.6, 5, 'cb'],
  [26, 130, 34, 6, 26, 'babd'],
  [-50, 136, 24, 4, 14, 'bab'],
  [88, 112, 10, 14, 12, 'abd'],
  [74, 84, 6, 10, 8, 'bca'],
  [-30, -55, 7, 5, 4, 'ca'],
]

function plant() {
  const free = (x, z, m) =>
    near(LAKE, x, z, true)[0] > m &&
    !insidePolygon(LAKE, x, z) &&
    near(WALK, x, z)[0] > m &&
    near(STREAM, x, z)[0] > m + 1 &&
    near(DECKWAY, x, z)[0] > 2.4 &&
    near(TROD, x, z)[0] > 0.9 &&
    near(DIAG, x, z)[0] > 1.7 &&
    !insidePolygon(FERN, x, z) &&
    near(FERN, x, z, true)[0] > m * 0.6 &&
    !PAVED.some(r => gap(r, x, z) < 0.35) &&
    sandy(x, z) < 0.05
  const clear = (x, z, y, r, h) => !ctx.D.track.some(([u, v, t], i) => i % 6 === 0 && Math.hypot(x - u, z - v) < r + 2.6 && y + h > t - 1.6)
  let k = 0
  for (const [gx, gz, rx, rz, n, kinds] of GROVES)
    for (let i = 0, made = 0; made < n && i < n * 8; i++) {
      k++
      const x = gx + (randomAt2(k, 1) * 2 - 1) * rx,
        z = gz + (randomAt2(k, 2) * 2 - 1) * rz,
        y = lawn(x, z),
        s = 0.85 + randomAt2(k, 4) * 0.75
      if (y < -0.4 || !free(x, z, 2.4) || !clear(x, z, y, 2 * s, 6.8 * s) || rockTop?.(x, z) > y + 0.6) continue
      made++
      place(
        'ftree_' + kinds[Math.floor(randomAt2(k, 5) * kinds.length)],
        'out',
        x,
        y - 0.1,
        z,
        randomAt2(k, 6) * tau,
        s,
        ['#ffffff', '#fff0e0', '#e6fff2', '#f2e6ff'][k % 4],
      )
    }
  // Grass and flower drifts, thick where people walk and thin farther out.
  for (let i = 0, g = 0, f = 0; i < 5200 && (g < 1100 || f < 230); i++) {
    const close = i % 3,
      x = close ? -34 + randomAt2(i, 11) * 104 : -120 + randomAt2(i, 11) * 225,
      z = close ? -93 + randomAt2(i, 12) * 92 : -96 + randomAt2(i, 12) * 100
    if (!free(x, z, 1.7)) continue
    const y = lawn(x, z)
    if (y < -0.2 || rockTop?.(x, z) > y + 0.3) continue
    if (onTrack(x, z)) continue // the Radbug course's dirt
    const patch = valueNoise(x * 0.11 + 70, z * 0.11)
    if (patch > 0.62 && f < 230) {
      f++
      place(
        'drift',
        'out',
        x,
        y - 0.02,
        z,
        i,
        1.1 + randomAt2(i, 13) * 0.8,
        ['#ff7fae', '#ffd257', '#fff3dc', '#ff9a6a', '#b48aff'][Math.floor(valueNoise(x * 0.05, z * 0.05 + 30) * 5)],
      )
    } else if (g < 1100) {
      g++
      place('meadowgrass', 'out', x, y - 0.03, z, i, 1 + randomAt2(i, 14) * 1.1)
    }
  }
  // Reeds, pads and boulders in the quiet stretches of the shore.
  BANK.forEach(([x, z], i) => {
    const s = sandy(x, z),
      [nx, nz] = sideways(BANK, i),
      r = randomAt2(i, 40)
    if (s > 0.05 || (x > -12 && x < 9 && z > -39) || Math.hypot(x - 59.5, z + 29.5) < 3 || Math.hypot(x - 9.6, z + 82) < 8.5) return
    const quiet = (z < -52 && x < 52) || x > 66
    if (quiet && r < 0.55) {
      place('reed', 'out', x - nx * 0.35, -0.1, z - nz * 0.35, i * 1.7, 1.05 + r)
      if (r < 0.3) place('reed', 'out', x - nx * 1.1 + 0.5, -0.1, z - nz * 1.1, i * 2.9, 0.9 + r)
    }
    if (quiet && r > 0.42 && r < 0.6) place('lilypad', 'out', x - nx * 2.6, WATER - 0.01, z - nz * 2.6, i, 1.5 + r)
    if (r > 0.8) place(['boulder_a', 'boulder_b', 'boulder_c'][i % 3], 'out', x + nx * 0.5, -0.12, z + nz * 0.5, i, 0.9 + (r - 0.8) * 5)
  })
  for (const [n, x, z, a, s] of [
    ['boulder_a', 41.2, -7.4, 0.4, 1.5],
    ['boulder_b', 49.8, -7.7, 2, 1.7],
    ['boulder_c', 40.6, -11.6, 1, 1.6],
    ['boulder_a', 50, -12.6, 4, 1.2],
    ['boulder_b', 46.2, -15.8, 1, 1],
    ['boulder_c', 50.6, -18.6, 3, 1.2],
    ['boulder_a', 50.8, -22.6, 2, 0.9],
    ['boulder_b', 54.2, -28.2, 5, 1],
  ])
    place(n, 'out', x, -0.1, z, a, s)
  for (const [x, z, a] of [
    [41, -9.8, 0],
    [49.7, -9.2, 2],
    [46.6, -14.2, 4],
    [50.2, -16, 1],
    [46.4, -20.4, 3],
    [52.4, -23.2, 2],
    [53.6, -27.4, 5],
  ])
    place('shrub_a', 'out', x, -0.05, z, a, 1.1)
  for (const [x, y, z] of [[42.6, 21.2, -3.1], [45.1, 20.6, -2.6], [42.8, 11.6, -5.1], [45.9, 11.2, -4.6]])
    place('tuft', 'out', x, y, z, x, 2.2)
  for (const [x, y, z] of [[42.3, 21, -3.3], [45.5, 11, -5.2], [42.6, 29.8, -0.6]])
    place('vine', 'out', x, y, z, 0, 1.2)
}

// The fire engine's way along the front stays nine metres wide and flat, but it is grass with stone let into it.
function strip() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d'),
    R = (x, y, w, h, r) => {
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    }
  g.fillStyle = '#4f9a63'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = ['#5fb06a', '#3f8a5a', '#7cc774'][i % 3]
    g.fillRect(randomAt2(i, 1) * 512, randomAt2(i, 2) * 512, 3, 7)
  }
  for (let r = 0; r < 8; r++)
    for (let k = -1; k < 4; k++) {
      const x = k * 170.67 + (r % 2) * 85.3 + 5,
        y = r * 64 + 6,
        t = randomAt2(((k + 3) % 3) * 7 + r, 5)
      g.fillStyle = 'rgba(40,24,60,.35)'
      R(x + 2, y + 4, 160, 52, 14)
      g.fillStyle = ['#b9a2c6', '#d3b2b4', '#a894bd', '#e2c0a8'][Math.floor(t * 4)]
      R(x, y, 160, 52, 14)
      g.fillStyle = 'rgba(255,245,230,.22)'
      R(x + 6, y + 4, 148, 12, 8)
    }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  const pos = [],
    uv = [],
    nor = []
  for (const [a, b] of [[-40, -8], [8, 40.6]])
    for (const [x, z] of [[a, -9], [b, -9], [b, 0], [a, -9], [b, 0], [a, 0]]) {
      pos.push(x, -0.005, -z)
      uv.push(x / 3, z / 3)
      nor.push(0, 1, 0)
    }
  const q = new T.BufferGeometry()
  q.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  q.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const m = new T.Mesh(q, new T.MeshStandardMaterial({map, roughness: 0.86, metalness: 0}))
  m.name = 'Grass-paved strip'
  m.userData.plan = m.userData.settled = true
  ctx.group('Site').add(m)
}

export function buildShore() {
  meadow()
  water()
  stones()
  plant()
  strip()
}
