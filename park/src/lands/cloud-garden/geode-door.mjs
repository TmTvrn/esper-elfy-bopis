// The front door of the Crystal Choir: one stone the height of two guests, split down the middle. The halves stand a hand apart
// so the light inside shows, and roll aside when somebody comes near or the Turn of the Tide passes. Floor at 12.08.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {solid, lit, mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
import {ramp} from '../../core/colors.mjs'
import {LANDS} from '../../core/lands.mjs'
const F = 12.08,
  X = -25.42,
  Z = 38.75,
  WIDE = 1.2,
  H = 2.95,
  MID = 1.5,
  REST = 0.17,
  OPEN = 1.24
const ROCK = ['#2c1d45', '#4a3168', '#6d4a8a', '#94689f', '#bf8fae', '#ecc3b4'],
  AME = ['#4a2392', '#8f55e6', '#c79bff', '#f3e3ff'],
  ROSE = ['#8a2472', '#ff6fb4', '#ffc0dc', '#fff2f6'],
  SEA = ['#0f5a74', '#39cfd2', '#a5f5ec', '#effffb'],
  PAL = [AME, ROSE, AME, SEA]
const hex = c => '#' + c.getHexString()
// One facet that looks towards `out`, whichever way its corners were listed. Plan metres.
const u = new T.Vector3(),
  v = new T.Vector3()
const facet = (b, p, q, r, out, c, glow = false) => {
  u.set(q[0] - p[0], q[1] - p[1], p[2] - q[2])
  v.set(r[0] - p[0], r[1] - p[1], p[2] - r[2])
  const n = u.cross(v)
  n.x * out[0] + n.y * out[1] - n.z * out[2] < 0 ? b.tri(p, r, q, {c, glow}) : b.tri(p, q, r, {c, glow})
}

// A pointed crystal: root, direction, length, half width. The point is pale, the root deep.
function crystal(b, p, d, len, w, k, glow = false, n = 5) {
  const l = Math.hypot(...d)
  d = d.map(q => q / l)
  const a = Math.abs(d[1]) < 0.8 ? [-d[2], 0, d[0]] : [1, 0, 0],
    m = Math.hypot(...a),
    A = a.map(q => q / m),
    B = [d[1] * A[2] - d[2] * A[1], d[2] * A[0] - d[0] * A[2], d[0] * A[1] - d[1] * A[0]],
    at = (t, x, y) => p.map((q, i) => q + d[i] * len * t + A[i] * x + B[i] * y),
    P = PAL[Math.floor(randomAt2Offset(k, 5) * 4)]
  const ring = (t, r) =>
      Array.from({length: n}, (_, i) => {
        const q = (tau * i) / n + k
        return at(t, r * cos(q), r * sin(q))
      }),
    lo = ring(-0.05, w * 0.8),
    hi = ring(0.58 + 0.2 * randomAt2Offset(k, 1), w),
    tip = at(1, 0, 0)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      q = (tau * (i + 0.5)) / n + k,
      out = [0, 1, 2].map(e => A[e] * cos(q) + B[e] * sin(q)),
      t = 0.12 + 0.34 * randomAt2Offset(i, k)
    facet(b, lo[i], lo[j], hi[j], out, hex(ramp(P, t)), glow)
    facet(b, lo[i], hi[j], hi[i], out, hex(ramp(P, t)), glow)
    facet(b, hi[i], hi[j], tip, out, hex(ramp(P, t + 0.42)), glow)
  }
}
// Half of the stone, sawn like a slice: agate bands round a hollow full of crystal on the street side and on the room side,
// rough crust round the edge. s is -1 for the south half and 1 for the north half; the seam lies at z = 0.
const A = 1.5,
  B = 1.66,
  FRONT = 0.24,
  BACK = -0.12

function half(s) {
  const b = builder(),
    N = 14,
    rim = Array.from({length: N + 1}, (_, i) => {
      const t = PI * (i / N - 0.5),
        w = i % N ? 1 + 0.07 * (randomAt2Offset(i, 41) - 0.5) : 1
      return [Math.max(0.03, MID + B * w * sin(t)), s * A * w * cos(t)]
    })
  const face = (x, k, i) => [x, MID + (rim[i][0] - MID) * k, rim[i][1] * k]
  for (const [x, out] of [[FRONT, 1], [BACK, -1]]) {
    const wave = (k, i) => (k > 0.99 || k < 0.05 ? k : k + 0.022 * sin(i * 1.7 + k * 9))
    // the bands step inward, each a little deeper than the last
    const R = [
      [1, 0.94, '#4a2f6b'],
      [0.94, 0.86, '#fff1dc'],
      [0.86, 0.8, '#35c4c9'],
      [0.8, 0.755, '#fffaf0'],
      [0.755, 0.69, '#ff8fc0'],
      [0.69, 0.65, '#ffe3b0'],
      [0.65, 0.0, '#4b1c86'],
    ]
    R.forEach(([k0, k1, c], j) => {
      const x0 = x - out * 0.012 * j,
        x1 = x - out * 0.012 * (j + 1) - (j === 6 ? out * 0.07 : 0)
      for (let i = 0; i < N; i++) {
        const P = [face(x0, wave(k0, i), i), face(x0, wave(k0, i + 1), i + 1), face(x1, wave(k1, i + 1), i + 1), face(x1, wave(k1, i), i)],
          t = j === 6 ? mix(c, '#c79bff', 0.35 * randomAt2Offset(i, 3)) : mix(c, '#5a2a90', 0.12 * randomAt2Offset(i, j + 5))
        facet(b, P[0], P[1], P[2], [out, 0, 0], t)
        if (k1) facet(b, P[0], P[2], P[3], [out, 0, 0], t)
      }
    })
    // the bed of points: long and dark outside, short, pale and lit towards the heart
    for (let i = 0; i < 34; i++) {
      const t = PI * (((i * 0.618) % 1) - 0.5) * 0.97,
        r = 0.66 * Math.sqrt((i + 0.5) / 34),
        far = r / 0.66,
        y = MID + B * r * sin(t),
        z = s * A * r * cos(t)
      crystal(
        b,
        [x - out * 0.1, y, z],
        [out, 0.75 * far * sin(t) * -1, -0.75 * far * s * cos(t)],
        0.2 + 0.2 * far + 0.1 * randomAt2Offset(i, 13),
        0.085 + 0.05 * randomAt2Offset(i, 14),
        i * 3 + s + out,
        far < 0.52 && i % 2 === 0,
        4,
      )
    }
  }
  // crust: two rows of broken facets from face to face
  for (let i = 0; i < N; i++) {
    const m = (BACK + FRONT) / 2,
      P = (j, x, k) => [x, Math.max(0.03, MID + (rim[j][0] - MID) * k), rim[j][1] * k],
      mid = j => P(j, m + 0.1 * (randomAt2Offset(j, 8) - 0.5), j % N ? 1.05 + 0.05 * randomAt2Offset(j, 9) : 1.04),
      out = [0, (rim[i][0] + rim[i + 1][0]) / 2 - MID, (rim[i][1] + rim[i + 1][1]) / 2]
    for (const x of [FRONT, BACK]) {
      const c = ROCK[2 + Math.floor(3 * randomAt2Offset(i, x * 50))]
      facet(b, P(i, x, 1), P(i + 1, x, 1), mid(i + 1), [(x - m) * 3, out[1], out[2]], c)
      facet(b, P(i, x, 1), mid(i + 1), mid(i), [(x - m) * 3, out[1], out[2]], sunlit(c, 0.12))
    }
  }
  // the seam: crust, cream, then points that almost touch the other half
  for (const [k0, k1, c] of [[1.04, 0.94, '#4a2f6b'], [0.94, 0.86, '#fff1dc'], [0.86, 0.69, '#ff8fc0'], [0.69, 0, '#6a2ab0']])
    for (const q of k1 ? [-1, 1] : [0]) {
      const y0 = q ? MID + q * B * k1 : MID - B * k0,
        y1 = q ? MID + q * B * k0 : MID + B * k0,
        lo = Math.max(0.03, Math.min(y0, y1)),
        hi = Math.max(y0, y1)
      if (hi <= lo) continue
      facet(b, [BACK, lo, 0], [FRONT, lo, 0], [FRONT, hi, 0], [0, 0, -s], c)
      facet(b, [BACK, lo, 0], [FRONT, hi, 0], [BACK, hi, 0], [0, 0, -s], c)
    }
  for (let i = 0; i < 12; i++)
    crystal(
      b,
      [lerp(BACK + 0.05, FRONT - 0.05, randomAt2Offset(i, s + 8)), lerp(0.5, 2.4, i / 11), s * 0.08],
      [0.3 * (randomAt2Offset(i, 3) - 0.5), 0.5 * (randomAt2Offset(i, 4) - 0.5), -s],
      0.14 + 0.09 * randomAt2Offset(i, 6),
      0.045 + 0.03 * randomAt2Offset(i, 7),
      i + s * 3,
      i % 3 === 1,
      4,
    )
  // a few points have pushed through the crust
  for (const [t, l] of [[1.1, 0.3], [0.86, 0.38], [0.62, 0.26], [-0.62, 0.26], [-0.86, 0.2]])
    crystal(b, [0.06, MID + B * sin(t), s * A * cos(t)], [0.25, sin(t), s * cos(t)], l, 0.07 + l * 0.12, t * 9 + s, false, 5)
  // two hangers and their wheels on the rail above
  const M = LANDS.cloud.metal
  for (const z of [0.3, 0.95]) {
    b.bar([[0.06, MID + B * Math.sqrt(1 - (z / A) ** 2) - 0.05, s * z], [0.06, 3.33, s * z]], 0.028, {c: M[0], n: 5, seg: 1})
    b.cyl(0.085, 0.05, 0.06, 3.39, s * z, {c: M[1] ?? M[0], n: 10, rz: PI / 2})
  }
  return b
}

export function buildGeodeDoor() {
  const M = LANDS.cloud.metal,
    b = builder(),
    xw = -25.6
  // the rail, its end stops, and the worn groove the stone has left in the floor
  b.bar([[X + 0.06, F + 3.3, Z - 2.75], [X + 0.06, F + 3.3, Z + 2.75]], 0.04, {c: M[0], n: 6, seg: 1})
  for (const z of [-2.75, -1.6, 1.6, 2.75]) {
    b.bar([[X + 0.06, F + 3.3, Z + z], [xw - 0.02, F + 3.3, Z + z]], 0.03, {c: M[0], n: 5, seg: 1})
    b.ball(0.07, X + 0.06, F + 3.3, Z + z, {c: M[1] ?? M[0], detail: 0})
  }
  b.box(0.05, 0.012, 5.4, X + 0.1, F + 0.012, Z, {c: M[0]})
  b.box(0.05, 0.012, 5.4, X - 0.02, F + 0.012, Z, {c: M[0]})
  // the way through: a lined opening with crystal grown round its inner edge
  for (const s of [-1, 1]) b.box(0.56, H + 0.05, 0.08, -25.85, F + (H + 0.05) / 2, Z + s * (WIDE + 0.09), {c: '#4a2392'})
  b.box(0.52, 5.4 - H, 2 * WIDE + 0.4, -25.85, F + H + (5.4 - H) / 2, Z, {c: LANDS.cloud.wall[1]})
  for (let i = 0; i < 17; i++) {
    const t = (i + 0.5) / 17,
      z = lerp(-1.22, 1.22, t),
      q = Math.abs(2 * t - 1)
    crystal(
      b,
      [-25.85 + 0.3 * (randomAt2Offset(i, 1) - 0.5), F + H + 0.04, Z + z],
      [0.3 * (randomAt2Offset(i, 2) - 0.5), -1, 0.4 * (randomAt2Offset(i, 3) - 0.5)],
      0.12 + 0.2 * q + 0.1 * randomAt2Offset(i, 4),
      0.05 + 0.03 * randomAt2Offset(i, 5),
      i * 5 + 1,
      i % 3 === 1,
      4,
    )
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const y = [0.05, 0.3, 0.12, 1.75, 2.1, 2.35, 2.6, 2.75, 0.5][i]
      crystal(
        b,
        [-25.98 + 0.28 * randomAt2Offset(i, s + 2), F + y, Z + s * (WIDE + 0.06)],
        [0.2 * (randomAt2Offset(i, 6) - 0.5), y < 1 ? 1.2 : -0.8, -s * 0.9],
        0.1 + 0.1 * randomAt2Offset(i, 7),
        0.045,
        i * 7 + s,
        i % 4 === 3,
        4,
      )
    }
  // two crowns of crystal hold the name, one on the ring street and one in the room
  for (const [x, d] of [[xw + 0.02, 1], [-26.12, -1]])
    for (let i = 0; i < 19; i++) {
      const t = (PI * i) / 18,
        k = i % 2,
        e = 0.75 + 0.5 * k + 0.2 * randomAt2Offset(i, d + 9)
      crystal(
        b,
        [x, F + 4.3 + 0.3 * sin(t), Z + 1.36 * cos(t)],
        [0.3 * d * (k ? 1 : 0.4), 0.35 + sin(t), 1.15 * cos(t)],
        e,
        0.1 + 0.05 * k,
        i * 11 + d,
        false,
        5,
      )
    }
  addTopFloorMeshes(b, 'choir door')
  const halves = [-1, 1].map(s => {
    const g = half(s).done(false),
      G = new T.Group()
    G.name = 'choir stone'
    G.userData.moving = true
    for (const [k, m] of [['solid', solid], ['glow', lit]])
      if (g[k]) G.add(new T.Mesh(g[k], m))
    G.position.copy(V(X, F, Z))
    ctx.group('doors2').add(G)
    return [G, s]
  })
  let gap = REST
  const show = () => {
    for (const [G, s] of halves) {
      G.position.z = -(Z + s * gap)
      G.position.y = F + 0.012 * sin(gap * 17) * (gap > REST + 0.01 && gap < OPEN - 0.01)
    }
  }
  show()
  every((t, dt, view) => {
    const c = view?.cam?.position,
      near = c && Math.abs(c.y - F - 1.5) < 2.6 && Math.hypot(c.x - X, -c.z - Z) < 4.4,
      s = since(X, Z),
      want = near || (s >= 0 && s < 13) ? OPEN : REST
    if (want === gap) return
    const step = (OPEN - REST) * (dt > 0 && dt < 0.5 ? dt / 1.5 : 1)
    gap = want > gap ? Math.min(want, gap + step) : Math.max(want, gap - step)
    show()
  })
}
