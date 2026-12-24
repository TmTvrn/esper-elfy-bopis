// Tumble Yard: padded floor of big stitched cells, low walls, the keystone arch and its keeper.
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {randomAt2} from '../../core/random.mjs'
const SAGE = ['#4f7a58', '#78a878', '#a3c790', '#d0e3b2'],
  CORAL = ['#b84f4c', '#e87a64', '#ffa884'],
  BUTTER = ['#c98a2e', '#efb347', '#ffd37d'],
  CREAM = '#fbe9c8'

function floor(b) {
  // Jittered cells, each a pillow with a cream seam round it.
  const X0 = 26,
    Z0 = 24,
    nx = 8,
    nz = 9,
    dx = 14 / nx,
    dz = 16 / nz,
    V = (i, j) => {
      const e = i <= 0 || j <= 0 || i >= nx || j >= nz
      return [
        X0 + i * dx + (e && (i <= 0 || i >= nx) ? 0 : (randomAt2(i, j) - 0.5) * 0.75),
        Z0 + j * dz + (e && (j <= 0 || j >= nz) ? 0 : (randomAt2(j, i + 4) - 0.5) * 0.75),
      ]
    }
  b.box(14, 0.054, 16, 33, 0.057, 32, {c: '#dfc79a'}) // 4 mm over the old mats and shelf plinths, so no two floors share a height
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)],
        cx = q.reduce((s, p) => s + p[0], 0) / 4,
        cz = q.reduce((s, p) => s + p[1], 0) / 4
      const k = randomAt2(i * 3, j * 7),
        c = k < 0.62 ? SAGE[1 + (((k * 10) | 0) % 2)] : k < 0.8 ? SAGE[3] : k < 0.92 ? CORAL[2] : BUTTER[2]
      const ring = (f, y) => {
        const o = []
        for (let e = 0; e < 4; e++) {
          const p = q[e],
            n = q[(e + 1) % 4],
            m = q[(e + 3) % 4],
            w = t => [cx + (t[0] - cx) * f, y, cz + (t[1] - cz) * f]
          o.push(
            w([p[0] + (m[0] - p[0]) * 0.18, p[1] + (m[1] - p[1]) * 0.18]),
            w([p[0] + (n[0] - p[0]) * 0.18, p[1] + (n[1] - p[1]) * 0.18]),
          )
        }
        return o
      }
      const A = ring(0.975, 0.087),
        B = ring(0.9, 0.125),
        C = ring(0.55, 0.14)
      for (let e = 0; e < 8; e++) {
        const f = (e + 1) % 8
        b.tri(A[e], A[f], B[f], {c: mix(c, '#3a4a3c', 0.28)})
        b.tri(A[e], B[f], B[e], {c: mix(c, '#3a4a3c', 0.28)})
        b.tri(B[e], B[f], C[f], {c})
        b.tri(B[e], C[f], C[e], {c})
        b.tri(C[e], C[f], [cx, 0.145, cz], {c: mix(c, '#fff2d2', 0.12)})
      }
    }
}

const [S0, S1, S2, S3] = SAGE,
  [C0, C1, C2] = CORAL,
  [B0, B1, B2] = BUTTER,
  LAV = '#9a7ac4',
  LAV2 = '#c9a4dc'

// Upholstered block with a cream seam round the front and back edges.
function pad(b, w, h, d, x, y, z, c, o = {}) {
  b.at(x, y, z, o.ry || 0, () => {
    const r = Math.min(w, h, d) * 0.24
    b.chamfer(w, h, d, 0, 0, 0, {r, c: [mix(c, '#4a2a3c', 0.22), mix(c, '#fff0cf', 0.08)]})
    if (o.seam !== false)
      for (const s of [-1, 1]) {
        const X = w / 2 - r * 0.7,
          Y = h / 2 - r * 0.7,
          Z = s * (d / 2 - r * 0.1)
        b.bar([[-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z]], 0.022, {c: CREAM, n: 5, closed: true, smooth: false})
      }
  })
}

// One wedge of a padded arch, drawn in the arch's plane.
function wedge(b, t0, t1, r0, r1, d, z, c, seam = true) {
  const n = 3,
    p = []
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n
    p.push([r1 * cos(t), r1 * sin(t)])
  }
  for (let i = n; i >= 0; i--) {
    const t = t0 + ((t1 - t0) * i) / n
    p.push([r0 * cos(t), r0 * sin(t)])
  }
  b.slab(p, d - 0.16, 0, 0, z, {c: [mix(c, '#4a2a3c', 0.2), mix(c, '#fff0cf', 0.1)], bevel: 0.08})
  if (seam)
    for (const s of [-1, 1])
      b.bar(
        p.map(([x, y]) => [x * 0.995, y * 0.995, z + s * (d / 2 + 0.0)]),
        0.025,
        {c: CREAM, n: 5, closed: true, smooth: false},
      )
}

function keystone(b) {
  b.at(30.25, 0.08, 26, 0, () => {
    b.at(0, 1, 0, 0, () => {
      const R0 = 2.55,
        R1 = 3.42,
        K = 0.24
      for (const s of [0, 1])
        for (let i = 0; i < 4; i++) {
          const a = ((PI / 2 - K) * i) / 4 + 0.012,
            c = ((PI / 2 - K) * (i + 1)) / 4 - 0.012,
            t = s ? [PI - c, PI - a] : [a, c]
          wedge(b, t[0], t[1], R0, R1, 1.55, 0, i === 0 ? C2 : [S1, S2, S1, S2][i])
          wedge(b, t[0], t[1], R0 - 0.06, R0 + 0.02, 1.2, 0, S2, false)
        }
      for (let i = 1; i < 14; i++)
        if (i !== 7)
          for (const z of [-0.42, 0.42]) {
            const a = (PI * i) / 14,
              r = R0 - 0.08
            b.ball(0.045, r * cos(a), r * sin(a), z, {c: '#ffe9a8', glow: true, detail: 1})
          } // small lamps light the way through
      wedge(b, PI / 2 - K, PI / 2 + K, R0 - 0.22, R1 + 0.24, 1.75, 0, B1)
      wedge(b, PI / 2 - K + 0.02, PI / 2 + K - 0.02, 2.86, 3.12, 1.86, 0, C1, false)
    })
    for (const s of [-1, 1]) {
      // legs with a port to peep through
      b.at(s * 2.98, 0, 0, 0, () => {
        pad(b, 0.98, 1.0, 1.6, 0, 0.5, 0, s < 0 ? S1 : C2)
        for (const z of [-0.83, 0.83]) {
          b.ring(0.24, 0.055, 0, 0.55, z, {c: CREAM, n: 16})
          b.cyl(0.2, 0.03, 0, 0.55, z, {c: '#3f5f58', n: 14, rx: PI / 2})
        }
      })
      pad(b, 0.95, 0.5, 0.8, s * 3.05, 0.25, -1.2, s < 0 ? B1 : S2)
      pad(b, 0.6, 0.36, 0.6, s * 2.6, 0.18, 1.15, s < 0 ? S2 : C1)
    }
  })
  // a smaller coral arch deeper in, over the way to the nests
  b.at(35.3, 0.6, 35.6, 0.5, () => {
    for (let i = 0; i < 7; i++)
      wedge(b, (PI * i) / 7 + 0.015, (PI * (i + 1)) / 7 - 0.015, 1.35, 1.9, 0.8, 0, i === 3 ? B2 : i % 2 ? C2 : C1)
    for (const s of [-1, 1]) pad(b, 0.62, 0.6, 0.85, s * 1.63, -0.28, 0, C0)
  })
}

function mat(b) {
  // Sunken round of play: six soft shapes and their hollows.
  b.at(
    31.6,
    0.1,
    35.75,
    0,
    () => {
      b.cyl(2.5, 0.07, 0, 0.03, 0, {c: S1, n: 10})
      b.ring(2.45, 0.07, 0, 0.07, 0, {c: CREAM, n: 10, rx: PI / 2, m: 5})
      b.around(5, i => b.box(0.03, 0.02, 2.3, 0, 0.075, -1.25, {c: S0}), 0.31)
      b.cyl(0.62, 0.09, -0.95, 0.1, -1.15, {c: [C0, C1], n: 18})
      b.ring(0.6, 0.02, -0.95, 0.145, -1.15, {c: CREAM, n: 18, rx: PI / 2})
      b.chamfer(1.0, 0.1, 0.8, -1.2, 0.1, 0.55, {c: ['#2f6f66', '#5fae9c'], r: 0.04, ry: 0.35})
      for (let i = 0; i < 5; i++) {
        const t = (i * tau) / 5
        b.cyl(0.26, 0.1, 0.75 + 0.3 * cos(t), 0.1, 0.95 + 0.3 * sin(t), {c: B1, n: 10})
      }
      b.cyl(0.2, 0.11, 0.75, 0.1, 0.95, {c: B2, n: 10})
      b.slab([[-0.55, -0.3], [0.55, -0.3], [0.8, 0.3], [-0.8, 0.3]], 0.05, 1.15, 0.09, -0.55, {c: B0, rx: PI / 2})
      b.bar(
        [[0.6, 0.13, -0.25], [1.7, 0.13, -0.25], [1.95, 0.13, -0.85], [0.35, 0.13, -0.85]],
        0.03,
        {c: CREAM, n: 5, closed: true, smooth: false},
      )
    },
    0.8,
  )
  // tumble blocks left about
  for (const [x, z, w, h, d, c, a] of [
    [28.6, 29.2, 0.8, 0.5, 0.6, B1, 0.3],
    [27.4, 27.9, 1.3, 0.45, 0.7, S2, -0.2],
    [33.9, 33.6, 0.7, 0.7, 0.7, C1, 0.6],
    [34.5, 34.3, 0.5, 0.36, 0.5, B2, 0.1],
    [29.3, 34.3, 1, 0.4, 0.6, S2, 0.15],
  ])
    pad(b, w, h, d, x, 0.1 + h / 2, z, c, {ry: a})
}
// Ball run: tower, orange chute in three bends, cream landing bowl, sorting board behind.
const RUN = [[27.1, 1.75, 35.7], [27.15, 1.5, 34.6], [27.7, 1.22, 33.9], [28.1, 0.98, 33.2], [27.75, 0.74, 32.4], [27.9, 0.56, 31.7]]

function ballrun(b) {
  b.at(0, 0.08, 0, 0, () => {
    b.bar(RUN, 0.2, {c: '#ff8a3c', n: 7, seg: 20})
    b.bar(
      RUN.map(([x, y, z]) => [x, y + 0.12, z]),
      0.15,
      {c: CREAM, n: 7, seg: 20},
    )
    for (const s of [-1, 1])
      b.bar(
        RUN.map(([x, y, z], i) => [x + s * 0.2, y + 0.14, z + (i === 2 || i === 3 ? s * 0.08 : 0)]),
        0.045,
        {c: C1, n: 5, seg: 20},
      )
    for (const [x, y, z] of RUN.slice(0, 5)) b.chamfer(0.36, y - 0.1, 0.36, x, (y - 0.1) / 2, z, {c: [S0, S1], r: 0.05})
    b.lathe(
      [[0.5, 0], [0.56, 0.06], [0.56, 0.3], [0.5, 0.36], [0.44, 0.32], [0.42, 0.12], [0.001, 0.1]],
      27.95,
      0,
      31.2,
      {c: ['#ff8a3c', CREAM], n: 18},
    )
    for (const [x, z, c] of [[27.8, 31.1, B2], [28.1, 31.35, '#4a9ad8'], [28.05, 31.0, LAV]])
      b.ball(0.12, x, 0.2, z, {c, detail: 1})
    // boards on the partition behind
    b.at(26.42, 0, 34.6, -PI / 2, () => {
      pad(b, 1.7, 1.7, 0.24, 0, 0.95, 0, S1)
      b.box(1.4, 1.4, 0.05, 0, 0.95, -0.13, {c: '#3f7a4a'})
      const c = ['#4a9ad8', LAV, B2, '#e0552f', '#8ac34a']
      for (let i = 0; i < 9; i++)
        if (i !== 6) b.ball(0.15, ((i % 3) - 1) * 0.42, 0.53 + ((i / 3) | 0) * 0.42, -0.17, {c: c[i % 5], n: 10, s: [1, 1, 0.55]})
      b.ring(0.16, 0.02, -0.42, 1.37, -0.17, {c: CREAM, n: 12})
    })
  })
}

function walls(b) {
  // Padded east and north walls with hills, round ports and a dark bough: above the nests, under the ceiling.
  const run = (len, h, skip = []) => {
    b.box(len, h, 0.08, 0, h / 2, 0.1, {c: ['#c98a8c', '#f2c79a']})
    const hill = (y, a, k, z, c, n = 14) => {
      const p = [[-len / 2, 0]]
      for (let i = 0; i <= n; i++) p.push([-len / 2 + (len * i) / n, y + a * sin(i * k + y * 7) + a * 0.5 * sin(i * k * 2.3)])
      p.push([len / 2, 0])
      b.slab(p, 0.06, 0, 0, z, {c})
    }
    hill(3.5, 0.35, 0.9, 0.06, [mix(LAV2, CREAM, 0.4), LAV2])
    hill(2.9, 0.3, 1.3, 0.0, [mix(LAV, CREAM, 0.35), LAV])
    hill(2.35, 0.22, 0.8, -0.06, [C2, '#f6b79a'])
    for (let i = 0, n = Math.round(len / 2.1); i < n; i++) {
      if (skip.includes(i)) continue
      const x = -len / 2 + (len * (i + 0.5)) / n,
        y = 3 + 0.35 * sin(i * 2.4)
      b.bar([[x, 2.1, -0.1], [x + 0.08, y, -0.12]], 0.07, {c: '#7a4a5c', n: 5})
      for (const [u, v, r] of [[0, 0.35, 0.55], [-0.42, 0.1, 0.38], [0.42, 0.15, 0.4]])
        b.slab(
          Array.from({length: 9}, (_, j) => [r * cos((j * tau) / 9 + u), r * 0.85 * sin((j * tau) / 9 + u)]),
          0.12,
          x + u,
          y + v,
          -0.12 + 0.05 * u,
          {c: i % 3 ? [mix(LAV, '#4a2a5c', 0.2), LAV2] : [S1, S3]},
        )
    }
    for (let i = 0, n = Math.round(len / 2.6); i < n; i++)
      pad(b, len / n - 0.05, 0.9, 0.2, -len / 2 + (len * (i + 0.5)) / n, 0.45, 0, [S1, S2, C2, S1][i % 4])
    b.box(len, 0.22, 0.3, 0, h - 0.05, -0.04, {c: [S0, S1]})
  }
  b.at(39.86, 0.08, 32, -PI / 2, () => run(15.6, 4.9))
  b.at(32.9, 0.08, 39.86, 0, () => run(13.6, 4.9, [2, 3]))
  // Canopy: leaf cushions along the beams, blossom boughs, hanging moss.
  for (let i = 0; i < 16; i++) {
    const e = i % 2,
      t = (i >> 1) / 7,
      x = e ? 26.9 + 12.4 * t : 39.1,
      z = e ? 39.1 : 25.4 + 13 * t
    for (let k = 0; k < 3; k++)
      b.ball(
        0.42 + 0.2 * randomAt2(i, k),
        x + (e ? (k - 1) * 0.5 : -0.1 * k),
        4.85 + 0.16 * randomAt2(k, i),
        z + (e ? -0.1 * k : (k - 1) * 0.5),
        {c: [[S1, S3], ['#d67a92', '#ffb3c0'], [LAV, LAV2]][(i + k) % 3], detail: 1, s: [1, 0.7, 1]},
      )
  }
  for (const [x, z, l] of [[27.2, 24.8, 1], [33.8, 24.7, 1.2], [38.8, 27, 1.1], [27, 37.5, 0.8], [36.8, 38.6, 0.9]])
    for (let i = 0; i < 5; i++) {
      const u = x + (i - 2) * 0.2,
        v = z + 0.12 * sin(i * 3)
      b.bar(
        [[u, 5.1, v], [u + 0.05, 5.1 - l * (0.5 + ((0.12 * i) % 3)), v], [u, 5.1 - l * (0.7 + 0.3 * randomAt2(i, x)), v]],
        t => 0.1 * (1 - t * 0.6),
        {c: ['#c3cf4a', '#6d8f3a'], n: 5, seg: 4},
      )
    }
}

function keeper(b) {
  // Mendmoss: cream bark skin with hips & soft belly, thick layered moss cloak & hood, cut-fruit crown,
  // warm segmented glow under the ribs, and padded hands holding the keystone wedge.
  const BK = '#eadcc0',
    BK_HI = '#f7ebd4',
    BK_MD = '#cbb894',
    BK2 = '#9c8462',
    MS = '#7f9a34',
    MS_HI = '#a4bd48',
    MS_MD = '#647d28',
    MS2 = '#43581c',
    PK = '#ff7fa6',
    PK_DK = '#d64874',
    PK_LT = '#ffc4d4',
    PLUM = '#7a2b48',
    DOT = '#5e4c36'

  // Outward-wound loft helper for rings in (cos a, y, +sin a) with prop-kit z-mirroring
  const loft = (rings, colFn, capBot = null, capTop = null) => {
    const n = rings[0].length
    for (let r = 0; r < rings.length - 1; r++) {
      const A0 = rings[r],
        B0 = rings[r + 1]
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          c = colFn(r, i, n)
        b.tri(A0[i], A0[j], B0[j], {c})
        b.tri(A0[i], B0[j], B0[i], {c})
      }
    }
    if (capBot) {
      const R0 = rings[0],
        mid = R0.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(v => v / n)
      for (let i = 0; i < n; i++) b.tri(mid, R0[(i + 1) % n], R0[i], {c: capBot})
    }
    if (capTop) {
      const R1 = rings.at(-1),
        mid = R1.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(v => v / n)
      for (let i = 0; i < n; i++) b.tri(mid, R1[i], R1[(i + 1) % n], {c: capTop})
    }
  }

  // 1. Sturdy stubby mossy-bark legs & feet planted squarely on the floor
  for (const s of [-1, 1]) {
    const footRings = [
      [0.0, 0.24, 0.30, -0.14],
      [0.10, 0.25, 0.31, -0.13],
      [0.24, 0.22, 0.24, -0.06],
      [0.40, 0.24, 0.24, -0.02],
    ].map(([y, rx, rz, cz]) =>
      Array.from({length: 8}, (_, i) => {
        const a = (i * tau) / 8
        return [s * 0.43 + rx * cos(a), y, cz + rz * sin(a)]
      }),
    )
    loft(footRings, r => (r === 0 ? BK2 : r === 1 ? BK_MD : MS_MD), BK2, MS2)
  }

  // 2. Organic sculpted torso: wide hips, soft forward belly, subtle vertical bark folds & mossy lower body
  const bodySpec = [
    // [y, rx, rz, zShift, foldAmp]
    [0.22, 0.62, 0.56, -0.04, 0.02],
    [0.42, 0.84, 0.74, -0.08, 0.04], // rounded hips
    [0.68, 0.88, 0.80, -0.12, 0.045], // soft forward belly
    [0.96, 0.80, 0.74, -0.08, 0.04], // mid ribs
    [1.20, 0.64, 0.60, -0.04, 0.03], // chest under moss yoke
    [1.38, 0.46, 0.44, -0.02, 0.015], // neck seat
  ]
  const BN = 12
  const bodyRings = bodySpec.map(([y, rx, rz, zs, fa]) =>
    Array.from({length: BN}, (_, i) => {
      const a = (i * tau) / BN,
        // subtle vertical bark ribs/folds on sides & back, smooth soft belly in front
        fold = 1 + fa * (i % 2 ? 1 : -1) * (sin(a) > -0.3 ? 1 : 0.35)
      return [rx * fold * cos(a), y, zs + rz * fold * sin(a)]
    }),
  )
  loft(
    bodyRings,
    (r, i) => {
      const a = ((i + 0.5) * tau) / BN,
        front = -sin(a) // sin(a) < 0 is front (-z)
      if (r <= 1) return front > 0.35 ? MS_MD : MS2
      if (r === 2) return front > 0.45 ? MS : i % 2 ? MS_MD : MS2
      return front > 0.35 ? (i % 2 ? BK : BK_MD) : i % 2 ? BK_MD : BK2
    },
    MS2,
    BK2,
  )

  // 3. Warm glowing segmented pink fruit-belly nestled under a sculpted mossy rib-rim
  // Recessed glowing fruit pods on the soft belly (y 0.42..0.88, z ~ -0.82..-0.92)
  const podSpec = [
    [0, 0.66, 0.19, -0.88],
    [-0.24, 0.72, 0.15, -0.82],
    [0.24, 0.72, 0.15, -0.82],
    [-0.20, 0.48, 0.145, -0.78],
    [0.20, 0.48, 0.145, -0.78],
    [0, 0.44, 0.14, -0.82],
    [0, 0.86, 0.135, -0.84],
  ]
  for (const [px, py, pr, pz] of podSpec)
    b.ball(pr, px, py, pz, {c: [PK_DK, PK_LT], glow: true, detail: 1, s: [1.05, 0.92, 0.42]})
  // Sculpted mossy rib-arch bordering the glowing belly fruit
  b.bar(
    [
      [-0.44, 0.52, -0.74],
      [-0.42, 0.82, -0.78],
      [-0.18, 0.98, -0.82],
      [0.18, 0.98, -0.82],
      [0.42, 0.82, -0.78],
      [0.44, 0.52, -0.74],
    ],
    t => 0.085 - 0.015 * Math.abs(t - 0.5),
    {c: [MS2, MS_HI], n: 5, seg: 8},
  )

  // 4. Thick layered scalloped moss shawl/cloak hanging in plump tufts around shoulders, sides, and back
  // Sculpted upper moss yoke wrapping shoulders
  b.lathe(
    [[0.48, 1.38], [0.68, 1.32], [0.84, 1.18], [0.76, 1.06], [0.58, 1.12]],
    0,
    0,
    -0.02,
    {c: [MS2, MS_HI], n: 12, s: [1.06, 1, 0.96]},
  )
  // Helper: plump 3D pointed moss tuft (diamond-section sculpted leaf drape, zero flat paper slabs!)
  const mossTuft = (ang, yTop, len, w, rTop, rBot, thick, cTop, cBot) => {
    const ca = cos(ang),
      sa = sin(ang),
      tx = -sa,
      tz = ca
    const topC = [rTop * ca, yTop, rTop * sa],
      midL = [rBot * ca - tx * w, yTop - len * 0.52, rBot * sa - tz * w],
      midR = [rBot * ca + tx * w, yTop - len * 0.52, rBot * sa + tz * w],
      midO = [(rBot + thick) * ca, yTop - len * 0.46, (rBot + thick) * sa],
      midI = [(rBot - thick * 0.35) * ca, yTop - len * 0.46, (rBot - thick * 0.35) * sa],
      tip = [(rBot + thick * 0.35) * ca, yTop - len, (rBot + thick * 0.35) * sa]
    // Upper outer facets
    b.tri(topC, midO, midL, {c: cTop})
    b.tri(topC, midR, midO, {c: cTop})
    // Lower outer facets tapering to pointed moss tip
    b.tri(midL, midO, tip, {c: cBot})
    b.tri(midO, midR, tip, {c: cBot})
    // Inner faces closing the tuft cleanly
    b.tri(topC, midL, midI, {c: MS2})
    b.tri(topC, midI, midR, {c: MS2})
    b.tri(midL, tip, midI, {c: MS2})
    b.tri(midI, tip, midR, {c: MS2})
  }
  // Two overlapping tiers of thick moss tufts draping around the sides & back (leaving front belly open!)
  for (let i = 0; i < 9; i++) {
    const ang = -0.25 + (i * (PI + 0.5)) / 8 // wraps from right shoulder around back to left shoulder
    mossTuft(ang, 1.24, 0.64 + 0.1 * (i % 2), 0.24, 0.72, 0.88, 0.14, MS_HI, MS)
  }
  for (let i = 0; i < 7; i++) {
    const ang = 0.05 + (i * (PI - 0.1)) / 6 // lower scalloped tier peeking underneath on the back & hips
    mossTuft(ang, 0.94, 0.56 + 0.08 * ((i + 1) % 2), 0.22, 0.82, 0.92, 0.12, MS, MS2)
  }

  // 5. Broad, kind cream-bark face under sculpted moss hood (seen from child height, aligned to wake eye at (0.26, 1.80, -0.50))
  b.at(0, 1.74, -0.02, 0, () => {
    // Broad, warm rounded bark head with full gentle cheeks
    const headSpec = [
      [-0.38, 0.44, 0.40],
      [-0.22, 0.58, 0.50],
      [0.02, 0.64, 0.53], // broad cheeks (front surface at z ~ -0.53 -> matches wake eye!)
      [0.24, 0.56, 0.48],
      [0.39, 0.38, 0.34],
      [0.44, 0.14, 0.14],
    ]
    const HN = 12
    const headRings = headSpec.map(([y, rx, rz]) =>
      Array.from({length: HN}, (_, i) => {
        const a = (i * tau) / HN
        return [rx * cos(a), y, rz * sin(a)]
      }),
    )
    loft(
      headRings,
      (r, i) => {
        const a = ((i + 0.5) * tau) / HN,
          front = -sin(a)
        if (r >= 3) return front > 0.2 ? MS : MS2 // upper crown transitions into moss hood
        return front > 0.35 ? (r === 1 ? BK_HI : BK) : BK_MD
      },
      BK2,
      MS_HI,
    )

    // Kind sleeping eyes (wide, gentle downward-curved arches readable from child height at 4 m)
    for (const s of [-1, 1]) {
      b.bar(
        [[s * 0.41, 0.08, -0.44], [s * 0.26, 0.03, -0.53], [s * 0.11, 0.07, -0.54]],
        0.034,
        {c: PLUM, n: 5, seg: 4},
      )
      // Soft cream brow/eyelid cushion above each eye
      b.bar([[s * 0.38, 0.14, -0.43], [s * 0.25, 0.12, -0.51], [s * 0.13, 0.13, -0.52]], 0.022, {c: BK_MD, n: 4, seg: 3})
      // Clustered bark freckles on the broad cheeks (signature Mendmoss mark)
      for (const [u, v, r] of [[0.47, 0.01, 0.038], [0.54, -0.09, 0.032], [0.43, -0.13, 0.028]])
        b.ball(r, s * u, v, -0.34 + 0.08 * u, {c: DOT, detail: 0})
    }
    // Warm, calm gentle smile
    b.bar([[-0.15, -0.14, -0.52], [0, -0.19, -0.545], [0.15, -0.14, -0.52]], 0.024, {c: PLUM, n: 5, seg: 4})

    // Thick sculpted moss hood cap + hanging scalloped moss bangs & back hood tufts
    b.lathe(
      [[0.58, 0.20], [0.57, 0.31], [0.47, 0.42], [0.28, 0.47], [0.01, 0.46]],
      0,
      0,
      0.01,
      {c: [MS2, MS_HI], n: 12, s: [1.06, 1, 0.94]},
    )
    for (let i = 0; i < 10; i++) {
      const ang = (i * tau) / 10 + 0.15,
        isFront = sin(ang) < -0.35
      mossTuft(
        ang,
        0.34,
        isFront ? 0.22 + 0.05 * (i % 2) : 0.44 + 0.08 * (i % 2),
        isFront ? 0.13 : 0.18,
        0.48,
        isFront ? 0.55 : 0.61,
        0.085,
        MS_HI,
        isFront ? MS : MS2,
      )
    }

    // Porous cut-fruit flower crown blossoming from the top of the moss hood (5 rich scalloped petals with dark seeds)
    for (let i = 0; i < 5; i++) {
      const t = (i * tau) / 5 + 0.32
      b.at(0.24 * sin(t), 0.39, -0.22 * cos(t), -t, () => {
        b.slab(
          [[-0.17, 0], [0.17, 0], [0.25, 0.28], [0.11, 0.44], [-0.11, 0.44], [-0.25, 0.28]],
          0.075,
          0,
          0,
          0,
          {c: [MS, '#d2dc84'], rx: -0.44, bevel: 0.015},
        )
        b.slab(
          [[-0.11, 0.05], [0.11, 0.05], [0.17, 0.26], [0.07, 0.36], [-0.07, 0.36], [-0.17, 0.26]],
          0.04,
          0,
          0,
          -0.052,
          {c: [PK_DK, PK_LT], rx: -0.44},
        )
        for (const [u, v] of [[-0.065, 0.16], [0.065, 0.22], [0.0, 0.29]])
          b.ball(0.024, u, v * cos(0.44) + 0.02, -0.068 + v * sin(0.44), {c: '#5c1c34', detail: 0})
      })
    }
  })

  // 6. Real arms with bent elbows, mossy cuffs, and wide padded cream hands cradling the keystone wedge
  for (const s of [-1, 1]) {
    const sh = [s * 0.64, 1.20, -0.06],
      el = [s * 0.94, 0.96, -0.46],
      wr = [s * 0.68, 0.94, -0.96]
    b.bar([sh, el], t => 0.19 - 0.02 * t, {c: [MS2, MS], n: 7, seg: 3})
    b.ball(0.18, ...el, {c: [MS2, MS_HI], detail: 0})
    b.bar([el, wr], t => 0.165 - 0.03 * t, {c: [MS, MS_HI], n: 7, seg: 3})
    // Wide padded cream-bark hands wrapping around the sides & bottom of the keystone wedge (ends at x = +-0.58, z = -1.10)
    b.at(s * 0.60, 0.94, -1.06, -s * 0.25, () => {
      b.chamfer(0.16, 0.22, 0.26, 0, 0, 0, {c: [BK_MD, BK_HI], r: 0.05})
      // Broad thumb pressing on top edge & curved fingers cradling underneath
      b.box(0.12, 0.075, 0.18, -s * 0.06, 0.11, -0.04, {c: BK_HI, rz: s * 0.2})
      b.box(0.14, 0.08, 0.20, -s * 0.08, -0.11, -0.03, {c: BK, rz: -s * 0.15})
    })
  }

  // 7. Butter-yellow keystone wedge with coral center stripe & stitched cream seam held cleanly in both hands
  b.at(
    0,
    0.98,
    -1.1,
    0,
    () => {
      b.slab([[-0.8, 0.1], [0.72, 0.24], [0.8, -0.05], [0.6, -0.2], [-0.72, -0.16]], 0.5, 0, 0, 0, {c: [B0, B1], bevel: 0.06})
      b.slab([[-0.2, 0.18], [0.14, 0.21], [0.2, -0.2], [-0.16, -0.19]], 0.64, 0, 0, 0, {c: C1})
      b.bar(
        [[-0.84, 0.12, -0.3], [0.76, 0.28, -0.3], [0.86, -0.06, -0.3], [0.62, -0.26, -0.3], [-0.76, -0.21, -0.3]],
        0.022,
        {c: CREAM, n: 4, closed: true, smooth: false},
      )
    },
    0.74,
  )
}
// The north wall: a star quilt 3.3 m wide over the shelves, sewn from cloth the yard has worn out. One patch is still missing.
const QUILT = {x: 32.6, y: 1.74, z: 39.72, k: 0.92}

function quilt(b) {
  const W = 3.6,
    H = 2.8,
    INK = '#472a58',
    TEAL = '#3f8f96',
    CLOTH = '#f6e2bf',
    RING = ['#fff3c8', B2, '#ffbe86', C2, LAV2, LAV, TEAL],
    e8 = PI / 4
  // a cushion on any four corners, listed against the clock as the room sees them
  const puff = (q, z, up, c) => {
    const M = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, z - up]
    q.forEach((P, i) => {
      const Q = q[(i + 1) % 4],
        lie = Math.atan2(Q[1] - P[1], Q[0] - P[0]),
        k = cos(lie)
      b.tri([...P, z], [...Q, z], M, {c: k > 0 ? mix(c, INK, 0.2 * k) : mix(c, '#fffaf0', -0.22 * k)})
    })
  }
  const flat = (P, z, c, glow) => {
    for (let i = 1; i < P.length - 1; i++) b.tri([...P[0], z], [...P[i], z], [...P[i + 1], z], {c, glow})
  }
  const stitch = (P, Q, z, c = CREAM) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      k = Math.max(2, Math.round(L / 0.085))
    for (let i = 0; i < k; i++) {
      const t = (i + 0.5) / k
      b.box(0.045, 0.013, 0.008, P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t, z, {c, rz: Math.atan2(Q[1] - P[1], Q[0] - P[0])})
    }
  }
  b.at(
    QUILT.x,
    QUILT.y,
    QUILT.z,
    0,
    () => {
      b.box(W + 0.1, H + 0.1, 0.04, 0, H / 2, -0.02, {c: INK})
      b.box(W - 0.4, H - 0.4, 0.02, 0, H / 2, -0.05, {c: [mix(CLOTH, INK, 0.1), CLOTH]})
      // the border: every square from another worn-out thing
      const g = 0.2,
        nx = Math.round(W / g),
        ny = Math.round(H / g),
        CO = [S1, C1, B1, LAV, TEAL, S2, C2, B2, LAV2]
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          if (i && j && i < nx - 1 && j < ny - 1) continue
          const x = -W / 2 + i * g + 0.008,
            y = j * g + 0.008,
            s = g - 0.016
          puff([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], -0.042, 0.035, CO[(i * 2 + j * 5 + ((i * j) % 2)) % 9])
        }
      // the star: eight arms of sixteen diamonds, one color for every step away from the middle
      const l = 1.15 / (8 * cos(PI / 8)),
        cy = H / 2
      for (let k = 0; k < 8; k++) {
        const a = k * e8 - PI / 8,
          U = [l * cos(a), l * sin(a)],
          V = [l * cos(a + e8), l * sin(a + e8)],
          P = (i, j) => [i * U[0] + j * V[0], cy + i * U[1] + j * V[1]]
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) {
            if (k === 7 && i === 3 && j === 3) continue
            const c = RING[i + j],
              q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)],
              m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]
            puff(
              q.map(p => [m[0] + (p[0] - m[0]) * 0.955, m[1] + (p[1] - m[1]) * 0.955]),
              -0.064,
              0.036,
              c,
            )
          }
        // a leaf in every gap, and a line of stitches along the arm
        const w = a,
          d = 0.93,
          Q = r => o => [r * cos(w + o), cy + r * sin(w + o)]
        puff([Q(d - 0.17)(0), Q(d)(-0.09), Q(d + 0.17)(0), Q(d)(0.09)], -0.062, 0.03, k % 2 ? S1 : S2)
        for (const [r, o] of [[0.7, 0.0]]) b.ball(0.02, ...Q(r)(o), -0.07, {c: B1, gem: true})
      }
      b.ball(0.06, 0, cy, -0.1, {c: [B1, '#fff3c8'], detail: 1, s: [1, 1, 0.5]})
      // rows of stitches inside the border and round the star
      {
        const X = W / 2 - 0.27,
          Y = [0.27, H - 0.27]
        for (const y of Y) stitch([-X, y], [X, y], -0.062, LAV2)
        for (const q of [-1, 1]) stitch([q * X, Y[0]], [q * X, Y[1]], -0.062, LAV2)
        for (let k = 0; k < 8; k++) {
          const O = o => [1.3 * cos(k * e8 + o), cy + 1.1 * sin(k * e8 + o)]
          if (k % 4 !== 2) stitch(O(-0.2), O(0.2), -0.062, C2)
        }
      }
      // the open place: the wadding shows, the needle hangs from its thread
      {
        const a = 7 * e8,
          T = [1.15 * cos(a), cy + 1.15 * sin(a)]
        for (let k = 0; k < 4; k++)
          b.ball(0.05, T[0] - 0.06 - 0.035 * k, T[1] + 0.05 + 0.04 * k, -0.062, {
            c: k % 2 ? '#ffffff' : '#efe2f4',
            detail: 0,
            s: [1, 1, 0.5],
          })
        b.bar(
          [
            [T[0] - 0.03, T[1] + 0.1, -0.09],
            [T[0] + 0.12, T[1] - 0.02, -0.16],
            [T[0] + 0.1, T[1] - 0.3, -0.15],
            [T[0] + 0.2, T[1] - 0.46, -0.13],
          ],
          0.008,
          {c: C1, n: 4, seg: 9},
        )
        b.bar(
          [[T[0] + 0.2, T[1] - 0.46, -0.13], [T[0] + 0.17, T[1] - 0.8, -0.12]],
          t => 0.014 * (1 - 0.75 * t),
          {c: '#eef4ff', n: 5, seg: 2},
        )
      }
      // four corners, four sleepers of the yard: a moon, a cloud with eyes shut, a three-eyed pillow, a shooting star
      const shut = (x, y, w, z) =>
        b.bar([[x - w, y, z], [x, y - w * 0.55, z - 0.006], [x + w, y, z]], 0.008, {c: INK, n: 3, seg: 4})
      {
        const X = -1.36,
          Y = H - 0.44
        for (let i = 0; i < 9; i++) {
          const r = 0.17,
            t0 = -2.3 + i * 0.45,
            t1 = t0 + 0.45,
            I = t => 0.62 * r * cos(t * 0.68) ** 2
          flat(
            [
              [X + r * cos(t0), Y + r * sin(t0)],
              [X + r * cos(t1), Y + r * sin(t1)],
              [X + (r - I(t1)) * cos(t1), Y + (r - I(t1)) * sin(t1)],
              [X + (r - I(t0)) * cos(t0), Y + (r - I(t0)) * sin(t0)],
            ],
            -0.075,
            i % 2 ? B2 : '#ffe6a6',
          )
        }
      }
      {
        const X = 1.32,
          Y = H - 0.44
        for (const [u, v, r] of [[-0.13, 0, 0.1], [0, 0.05, 0.13], [0.13, 0, 0.1]])
          b.ball(r, X + u, Y + v, -0.055, {c: ['#d9c6ec', '#ffffff'], s: [1, 0.85, 0.4], detail: 1})
        shut(X - 0.05, Y + 0.02, 0.026, -0.112)
        shut(X + 0.05, Y + 0.02, 0.026, -0.112)
      }
      {
        const X = -1.36,
          Y = 0.44
        b.ball(0.19, X, Y, -0.05, {c: [TEAL, '#8fd8cf'], s: [1, 0.78, 0.42], detail: 1})
        for (const [u, v] of [[-0.075, 0.02], [0, 0.055], [0.075, 0.02]])
          shut(X + u, Y + v, 0.024, -0.133)
        for (const q of [-1, 1])
          b.bar([[X + q * 0.05, Y + 0.12, -0.08], [X + q * 0.1, Y + 0.2, -0.09]], 0.011, {c: TEAL, n: 4, seg: 2})
      }
      {
        const X = 1.36,
          Y = 0.62,
          R = 0.12
        for (let i = 0; i < 5; i++) {
          const t = PI / 2 + (i * tau) / 5
          flat(
            [
              [X, Y],
              [X + R * 0.45 * cos(t - PI / 5), Y + R * 0.45 * sin(t - PI / 5)],
              [X + R * cos(t), Y + R * sin(t)],
              [X + R * 0.45 * cos(t + PI / 5), Y + R * 0.45 * sin(t + PI / 5)],
            ],
            -0.078 - 0.002 * i,
            i % 2 ? C1 : C2,
          )
        }
        for (let i = 0; i < 3; i++)
          stitch([X - 0.07 - 0.03 * i, Y - 0.13 - 0.02 * i], [X - 0.18 - 0.03 * i, Y - 0.3 - 0.0 * i], -0.066, [B1, C1, LAV][i])
      }
      // the rail it hangs from
      b.bar([[-W / 2 - 0.16, H + 0.17, -0.1], [W / 2 + 0.16, H + 0.17, -0.1]], 0.035, {c: [B0, '#f3c46a'], n: 7, seg: 1})
      for (const q of [-1, 1]) b.ball(0.075, q * (W / 2 + 0.18), H + 0.17, -0.1, {c: C1, detail: 1})
      for (let i = 0; i < 10; i++) {
        const x = -W / 2 + 0.12 + (i * (W - 0.24)) / 9
        b.box(0.09, 0.2, 0.09, x, H + 0.11, -0.085, {c: CO[(i * 4) % 9], bevel: 0.015})
      }
    },
    QUILT.k,
  )
  ctx.group('signs0')
  ctx.sign('One patch to go', QUILT.x + 0.62 * QUILT.k, QUILT.y + 0.3 * QUILT.k, QUILT.z - 0.08, 0.52, 0.095, CREAM, 0, INK)
}
// The sewing corner, east of the star quilt: the next quilt hangs half rolled over a shelf of thread, patches and pins.
const SEW = {x: 38, z: 39.7}

function sewing(b) {
  const INK = '#472a58',
    TEAL = '#3f8f96',
    CLOTH = '#f6e2bf',
    CO = [C1, B1, LAV, TEAL, S2, C2, B2, LAV2, S1],
    e = 0.21
  const puff = (x, y, s, z, c) => {
    const q = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]],
      M = [x + s / 2, y + s / 2, z - 0.045]
    q.forEach((P, i) => {
      const Q = q[(i + 1) % 4],
        k = [0.7, 0, -0.7, 0][i]
      b.tri([...P, z], [...Q, z], M, {c: k > 0 ? mix(c, INK, 0.25) : k < 0 ? mix(c, '#fffaf0', 0.22) : c})
    })
  }
  const reel = (x, y, z, s, c) => {
    b.cyl(0.13 * s, 0.045 * s, x, y + 0.022 * s, z, {c: [B0, B1], n: 12})
    b.cyl(0.13 * s, 0.045 * s, x, y + 0.3 * s, z, {c: [B0, B1], n: 12})
    for (let i = 0; i < 5; i++)
      b.cyl((i % 2 ? 0.1 : 0.108) * s, 0.047 * s, x, y + (0.068 + 0.048 * i) * s, z, {c: i % 2 ? c : mix(c, '#fffaf0', 0.18), n: 12})
  }
  const patch = (x, y, z, s, c, rx, ry) => b.chamfer(s, 0.025, s, x, y, z, {c: [mix(c, INK, 0.15), c], r: 0.01, rx, ry})
  const basket = (x, y, z, s) => {
    b.lathe([[0.17, 0], [0.24, 0.1], [0.27, 0.24], [0.25, 0.26], [0.2, 0.2], [0.001, 0.18]], x, y, z, {c: ['#a8713e', '#e2b06a'], n: 12, s})
    for (const [q, h] of [[0.215, 0.06], [0.252, 0.15], [0.268, 0.245]])
      b.ring(q * s, 0.018 * s, x, y + h * s, z, {c: h > 0.2 ? C1 : '#c98f4e', n: 12, rx: PI / 2, m: 5})
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        q = 0.13 * s * Math.sqrt((i + 0.5) / 8) * 1.3
      patch(x + q * cos(a), y + (0.23 + 0.035 * (i % 3)) * s, z + q * sin(a), 0.15 * s, CO[(i * 4) % 9], 0.5 * sin(a * 1.7), a)
    }
  }
  b.at(SEW.x, 0, SEW.z, 0, () => {
    // cloth roll on two padded hooks
    const Y = 3.2,
      Z = -0.3,
      L = 1.95
    b.cyl(0.2, L, 0, Y, Z, {c: [mix(CLOTH, INK, 0.12), CLOTH], n: 16, rz: PI / 2})
    for (const s of [-1, 1]) {
      for (const [q, c] of [[0.17, C1], [0.125, LAV2], [0.08, B1]])
        b.ring(q, 0.017, s * (L / 2 + 0.005), Y, Z, {c, n: 16, ry: PI / 2, m: 5})
      b.bar([[s * 0.8, Y + 0.34, 0.05], [s * 0.8, Y + 0.36, -0.2], [s * 0.8, Y + 0.23, -0.32]], 0.045, {c: [B0, B1], n: 6})
      b.bar(
        [[s * 0.8, Y - 0.23, 0.05], [s * 0.8, Y - 0.25, -0.25], [s * 0.8, Y - 0.16, -0.42], [s * 0.8, Y - 0.02, -0.53]],
        0.045,
        {c: [B0, B1], n: 6},
      )
    }
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 2; k++)
        b.box(e - 0.02, 0.012, 0.13, -L / 2 + 0.03 + e * (i + 0.5), Y + 0.13 + 0.05 * k * 0, Z - 0.15 - 0.0 * k, {
          c: CO[(i * 2 + k) % 9],
          rx: -0.72,
        })
    // the part that is sewn: nine patches wide, five rows, the lowest ones still to come
    const z0 = -0.5,
      top = Y - 0.02
    b.box(L - 0.02, 1.12, 0.02, 0, top - 0.56, z0 + 0.02, {c: [mix(CLOTH, INK, 0.1), CLOTH]})
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 9; i++) {
        if ((j === 4 && i > 3) || (j === 3 && i > 6)) continue
        puff(-L / 2 + 0.035 + e * i, top - e * (j + 1) - 0.02, e - 0.014, z0, CO[(i * 2 + j * 5 + ((i * j) % 2)) % 9])
      }
    for (let i = 0; i < 14; i++) b.box(0.05, 0.012, 0.008, -L / 2 + 0.1 + i * 0.13, top - 1.09, z0 - 0.0, {c: C1})
    // shelf with everything a quilter needs
    b.chamfer(2.35, 0.07, 0.46, 0.1, 1.79, -0.2, {c: [B0, B1], r: 0.02})
    for (const s of [-0.85, 1.05])
      b.slab([[0, 0], [0, -0.32], [-0.32, 0]], 0.07, s, 1.76, 0, {c: [S0, S1], ry: PI / 2})
    b.bar([[-1.07, 1.83, -0.44], [1.27, 1.83, -0.44]], 0.018, {c: CREAM, n: 5, smooth: false})
    basket(0.98, 1.825, -0.2, 0.95)
    for (const [x, s, c] of [[-0.88, 0.95, C1], [-0.6, 0.75, TEAL], [0.42, 0.7, LAV]])
      reel(x, 1.825, -0.24, s, c)
    // on the floor, in the corner: a reel as big as a stool and the big basket
    reel(1.28, 0.14, -0.38, 1.75, LAV)
    patch(1.28, 0.7, -0.38, 0.3, C2, 0.0, 0.3)
    patch(1.27, 0.725, -0.39, 0.25, B2, 0, 0.75)
    basket(0.72, 0.14, -0.36, 1.15)
    for (let i = 0; i < 5; i++) pad(b, 0.34, 0.94, 0.34, 1.72, 0.6 + i * 0.96, 0.02, [S1, C2, S2, C1, S1][i], {seam: false}) // a padded post shuts the slit where the two walls meet
    patch(0.98, 0.16, -0.62, 0.2, S2, 0, 0.4)
    patch(1.05, 0.185, -0.6, 0.17, C1, 0, 1.1)
  })
}

// Pinnow: a round cushion that walked off its shelf. Six sewn segments with a top button, sturdy small feet,
// large-headed pins in its back, and a face pressed gently into the front cloth.
function pinnow(b) {
  const P = '#e8648c',
    P_LT = '#ffaec4',
    P_MD = '#d9537e',
    P_DK = '#a6345c',
    SEAM = '#7c2246',
    INK = '#3c1e4f',
    FOOT = '#b83c66',
    SOLE = '#4a2144',
    STEEL = '#eef4ff'

  // 1. Six sewn tufted cloth segments (24 angular steps = 6 plump lobes x 4 facets, pinched cleanly at the 6 seams)
  const N = 24,
    prof = [
      // [y, rx, rz, lobeDepth]
      [0.048, 0.085, 0.078, 0.04],
      [0.088, 0.155, 0.142, 0.11],
      [0.150, 0.184, 0.168, 0.14], // widest tufted belly
      [0.218, 0.162, 0.148, 0.13],
      [0.268, 0.105, 0.096, 0.09],
      [0.284, 0.042, 0.040, 0.02], // button dimple rim
    ]
  const rings = prof.map(([y, rx, rz, pinch], ri) =>
    Array.from({length: N}, (_, i) => {
      // Shift by -PI/2 + PI/6 so a full plump lobe faces directly front (-z, a = -PI/2) and seams sit at +-30, +-90, +-150 deg!
      const a = -PI / 2 - PI / 6 + (i * tau) / N,
        seg = i % 4,
        // seg === 0 is the deeply tucked seam valley; seg === 2 is the plump lobe crest
        lobe = seg === 0 ? 1 - pinch : seg === 2 ? 1 + pinch * 0.42 : 1 + pinch * 0.12
      let px = rx * lobe * cos(a),
        pz = rz * lobe * sin(a),
        py = y
      // Gently press the front lobe (facing -z) slightly inward so the face sits pressed into the plush cloth
      if (pz < -0.06 && ri >= 1 && ri <= 3) {
        const facePress = Math.max(0, 1 - (px / 0.11) ** 2) * (ri === 2 ? 0.022 : 0.012)
        pz += facePress
      }
      return [px, py, pz]
    }),
  )
  // Outward-wound loft for the 6-segment pincushion (cos a, y, +sin a with prop-kit z-mirroring)
  for (let r = 0; r < rings.length - 1; r++) {
    const A0 = rings[r],
      B0 = rings[r + 1]
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N,
        seg = i % 4,
        inValley = seg === 0 || seg === 3,
        lobeIdx = Math.floor(i / 4)
      let c
      if (inValley && r >= 1 && r <= 3) c = r === 1 ? SEAM : P_DK
      else if (r === 0) c = P_DK
      else if (r >= 4) c = P_LT
      else c = lobeIdx % 2 === 0 ? (r === 3 ? P_LT : P) : r === 3 ? P : P_MD
      b.tri(A0[i], A0[j], B0[j], {c})
      b.tri(A0[i], B0[j], B0[i], {c})
    }
  }
  // Close bottom & recessed button socket at top
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    b.tri([0, 0.042, 0], rings[0][j], rings[0][i], {c: SEAM})
    b.tri([0, 0.264, 0], rings.at(-1)[i], rings.at(-1)[j], {c: SEAM})
  }
  // Crisp cream running-stitch seam cords tucked into all 6 valleys
  for (let k = 0; k < 6; k++) {
    const idx = k * 4,
      pts = [1, 2, 3, 4, 5].map(r => {
        const p = rings[r][idx]
        return [p[0] * 1.02, p[1], p[2] * 1.02]
      })
    b.bar(pts, 0.0045, {c: CREAM, n: 3, seg: 4})
  }

  // 2. Recessed plump wooden sewing button on top with 4 thread holes & crossed thread
  b.cyl(0.044, 0.018, 0, 0.282, 0, {c: [B1, CREAM], n: 10})
  b.ring(0.038, 0.007, 0, 0.291, 0, {c: C1, n: 10, m: 3, rx: PI / 2})
  for (const [hx, hz] of [[-0.013, -0.013], [0.013, -0.013], [-0.013, 0.013], [0.013, 0.013]])
    b.box(0.007, 0.005, 0.007, hx, 0.293, hz, {c: INK})
  b.bar([[-0.013, 0.296, -0.013], [0.013, 0.296, 0.013]], 0.004, {c: C1, n: 3, smooth: false})
  b.bar([[-0.013, 0.296, 0.013], [0.013, 0.296, -0.013]], 0.004, {c: C1, n: 3, smooth: false})

  // 3. Sturdy small stitched feet with flat dark soles planted firmly on the shelf
  for (const s of [-1, 1]) {
    b.cyl(0.048, 0.018, s * 0.082, 0.009, -0.032, {c: SOLE, n: 8, s: [0.95, 1, 1.38]})
    b.ball(0.048, s * 0.082, 0.034, -0.035, {c: [P_DK, FOOT], detail: 1, s: [0.95, 0.72, 1.36]})
    // Little cream ankle/toe stitch accent
    b.box(0.036, 0.007, 0.008, s * 0.082, 0.038, -0.098, {c: CREAM})
  }

  // 4. Padded plush cloth arms curving softly forward low enough to keep the face completely clear
  for (const s of [-1, 1]) {
    b.bar(
      [[s * 0.155, 0.128, -0.035], [s * 0.185, 0.124, -0.135], [s * 0.042, 0.118, -0.198]],
      t => 0.025 - 0.005 * t,
      {c: [P_DK, P_LT], n: 5, seg: 4},
    )
    b.ball(0.023, s * 0.030, 0.118, -0.20, {c: P_LT, detail: 0})
  }

  // 5. Expressive 3-eyed face pressed into the front cloth dimple (pupils, glints, blush, stitched smile)
  for (const [x, y, z, r] of [
    [-0.058, 0.182, -0.154, 0.028],
    [0.058, 0.182, -0.154, 0.028],
    [0, 0.228, -0.138, 0.025],
  ]) {
    b.ball(r * 1.18, x, y, z + 0.008, {c: SEAM, detail: 0, s: [1, 1.05, 0.45]})
    b.ball(r, x, y, z, {c: '#fff7e6', detail: 1, s: [1, 1.08, 0.58]})
    b.ball(r * 0.58, x, y - 0.002, z - r * 0.48, {c: INK, detail: 0, s: [1, 1.15, 0.48]})
    b.ball(r * 0.22, x - r * 0.25, y + r * 0.28, z - r * 0.72, {c: '#ffffff', detail: 0})
  }
  for (const s of [-1, 1]) b.ball(0.02, s * 0.092, 0.152, -0.142, {c: '#ff7898', detail: 0, s: [1.2, 0.75, 0.45]})
  b.bar([[-0.036, 0.144, -0.158], [0, 0.128, -0.164], [0.036, 0.144, -0.158]], 0.0065, {c: INK, n: 4, seg: 3})

  // 6. Large-headed glass sewing pins emerging cleanly from the upper back & side segments
  const pins = [
    [0.0, 0.255, 0.085, 0.0, 0.405, 0.155, B1],
    [-0.088, 0.242, 0.068, -0.168, 0.378, 0.138, '#6fd8cf'],
    [0.092, 0.240, 0.062, 0.172, 0.374, 0.128, LAV2],
    [-0.122, 0.212, -0.015, -0.215, 0.335, -0.025, C1],
    [0.122, 0.212, -0.015, 0.215, 0.335, -0.025, B2],
    [-0.065, 0.220, 0.125, -0.125, 0.325, 0.228, '#ff90b4'],
    [0.068, 0.218, 0.122, 0.132, 0.322, 0.224, '#6fd8cf'],
  ]
  for (const [px, py, pz, ox, oy, oz, col] of pins) {
    b.bar([[px, py, pz], [ox, oy, oz]], 0.005, {c: STEEL, n: 4, smooth: false})
    b.ball(0.026, ox, oy, oz, {c: col, detail: 1, glow: true})
  }

  // 7. Upright silver sewing needle with eye & flowing coral thread held in front
  b.bar([[0.0, 0.105, -0.205], [0.0, 0.355, -0.195]], 0.007, {c: STEEL, n: 4, smooth: false})
  b.ring(0.014, 0.004, 0.0, 0.365, -0.195, {c: STEEL, n: 6, m: 3})
  b.bar([[0, 0.365, -0.195], [-0.1, 0.425, -0.205], [-0.24, 0.305, -0.195], [-0.36, 0.365, -0.175]], 0.006, {c: C1, n: 4, seg: 8})
}

export function buildSoftPlay() {
  hero('Tumble Grove · sewing corner', 'shell0', sewing)
  const N = mover('Tumble Grove · pin cushion', 'shell0', SEW.x - 0.1, 1.825, SEW.z - 0.24, 0.12, pinnow)
  every(t => {
    const h = Math.max(0, Math.sin(t * 2.1)) * (Math.sin(t * 0.35) > 0.4 ? 1 : 0)
    N.position.y = 1.825 + 0.05 * h
    N.rotation.z = 0.05 * Math.sin(t * 1.05)
  })
  hero('Tumble Grove · floor', 'shell0', floor)
  hero('Tumble Grove · keystone arch', 'shell0', keystone)
  hero('Tumble Grove · play mat', 'shell0', mat)
  hero('Tumble Grove · ball run', 'shell0', ballrun)
  hero('Tumble Grove · walls and canopy', 'lid0', walls)
  hero('Tumble Grove · star quilt', 'shell0', quilt)
  const K = mover('Tumble Grove · keeper', 'shell0', 36, 0.12, 31.2, -0.8, keeper)
  const ball = mover('Tumble Grove · rolling ball', 'shell0', 0, 0, 0, 0, b => {
    b.ball(0.13, 0, 0, 0, {c: B2, detail: 1})
  })
  const at = t => {
    const s = t * (RUN.length - 1),
      i = Math.min(RUN.length - 2, s | 0),
      f = s - i
    return RUN[i].map((v, k) => v + (RUN[i + 1][k] - v) * f)
  }
  every(t => {
    K.scale.set(1 + 0.012 * Math.sin(t * 1.1), 1 + 0.02 * Math.sin(t * 1.1 + 1.4), 1 + 0.012 * Math.sin(t * 1.1))
    const u = (0.35 + t * 0.16) % 1.25,
      p = at(Math.min(1, u * u * 0.5 + u * 0.5))
    ball.visible = u < 1
    ball.position.set(p[0], p[1] + 0.4, -p[2])
    ball.rotation.x = t * 5
  })
}
