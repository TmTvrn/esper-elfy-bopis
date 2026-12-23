// The orchard's own walls: bark cladding with nest boxes above the east windows, and the little root theatre on the ring side of the
// tree station. Plan coordinates, floor at 12.08.
import {mix, PI, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {hangingVine, grassTuft} from '../../props/small-plants.mjs'
import {ceiling} from '../../style/floors/ceilings.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
import {leafBlade} from '../../building/spring/plants.mjs'
const F = 12.08,
  BARK = '#6b4126',
  HONEY = '#b67a45',
  GOLD = '#e8ae48',
  GREEN = ['#1f7f83', '#3fb7a6', '#2a8f74', '#5cbf6a']
const BOARD = ['#96603f', '#ab7249', '#865540', '#b98052', '#93624a', '#a36c53']

// one nest box; look out into -x
function nest(b, x, y, z, s, seed) {
  const c = ['#d9663f', '#2f9c93', '#e0a53a', '#8a5cc0'][seed % 4]
  b.at(x, y, z, -PI / 2, () => {
    // local -z looks into the room
    b.chamfer(0.62 * s, 0.66 * s, 0.5 * s, 0, 0, -0.25 * s, {c: [mix(c, '#3a1a30', 0.3), c], r: 0.04})
    for (const q of [-1, 1])
      b.slab([[0, 0.62 * s], [q * 0.48 * s, 0.22 * s], [q * 0.48 * s, 0.3 * s], [0, 0.72 * s]], 0.62 * s, 0, 0, -0.27 * s, {c: BARK})
    b.slab([[-0.31 * s, 0.3 * s], [0.31 * s, 0.3 * s], [0, 0.6 * s]], 0.46 * s, 0, 0, -0.25 * s, {c: mix(c, '#fff2c0', 0.2)})
    b.ring(0.19 * s, 0.035 * s, 0, 0.02 * s, -0.51 * s, {c: '#ffd98a', n: 14})
    b.cyl(0.18 * s, 0.02, 0, 0.02 * s, -0.505 * s, {c: '#1a1024', rx: PI / 2, n: 14})
    b.cyl(0.02, 0.2 * s, 0, -0.26 * s, -0.58 * s, {c: BARK, rx: PI / 2, n: 5})
    if (seed % 5 === 4) {
      b.ball(0.1 * s, 0, 0.0, -0.5 * s, {c: '#ffcf6a', glow: true, detail: 1})
    } else {
      const f = ['#ff9ec4', '#8fe0d8', '#ffc46a', '#b9a2ff'][(seed * 3) % 4]
      b.ball(0.17 * s, 0, -0.02 * s, -0.47 * s, {c: f, detail: 2, s: [0.95, 0.9, 0.7]})
      const n = seed % 3 === 0 ? 1 : 2
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? (i - 0.5) * 0.14 * s : 0,
          r = (n > 1 ? 0.055 : 0.085) * s
        b.ball(r, u, 0.02 * s, -0.575 * s, {c: '#fffbe8', glow: true, detail: 2, s: [1, 1.1, 0.6]})
        b.ball(r * 0.5, u + 0.008, 0.02 * s, -0.575 * s - r * 0.45, {c: '#1a1024', detail: 1})
      }
      for (const q of [-1, 1])
        b.bar([[q * 0.06 * s, 0.12 * s, -0.5 * s], [q * 0.12 * s, 0.24 * s, -0.56 * s]], 0.018 * s, {c: f, n: 4, seg: 3})
    }
  })
}

// a board on the wall: its face and two edges, darker at the foot
function board(b, x, X, y, t, z, w, c0, c1) {
  for (const [p, q, o] of [[[x, z - w], [x, z + w], 1], [[X, z - w], [x, z - w], 0.8], [[x, z + w], [X, z + w], 0.8]]) {
    const A = [p[0], y, p[1]],
      B = [q[0], y, q[1]],
      C = [q[0], t, q[1]],
      D = [p[0], t, p[1]],
      c = mix('#1a1024', mix(c0, c1, 0.62), o)
    b.tri(A, B, C, {c})
    b.tri(A, C, D, {c})
  }
}

function cladding(X, z0, z1, y0, top, b = builder(), done = true) {
  const w = 0.36,
    n = Math.round((z1 - z0) / w)
  for (let i = 0; i < n; i++) {
    const z = lerp(z0, z1, (i + 0.5) / n),
      h = randomAt2Offset(i, 7),
      yb = y0 - 0.1 - 0.22 * h,
      t = top(z)
    let y = yb
    for (let k = 0; y < t - 0.05; k++) {
      const e = Math.min(t, y + 1.1 + 0.9 * randomAt2Offset(i, k)),
        c = BOARD[Math.floor(randomAt2Offset(i, k + 3) * 6)]
      board(b, X - 0.065 - 0.0175 * randomAt2Offset(k, i), X, y, e - 0.015, z, ((z1 - z0) / n - 0.02) / 2, mix(c, '#3a1f3c', 0.28), c)
      y = e
    }
    b.tri([X - 0.09, yb, z - w * 0.45], [X - 0.09, yb, z + w * 0.45], [X - 0.09, yb - 0.13 - 0.1 * h, z], {c: '#6e4636'})
    b.tri([X - 0.09, yb, z - w * 0.45], [X - 0.09, yb - 0.13 - 0.1 * h, z], [X - 0.09, yb, z + w * 0.45], {c: '#6e4636'})
  }
  for (const [y, r] of [[y0 + 0.02, 0.1], [y0 + 1.35, 0.055]])
    b.bar(
      Array.from({length: Math.ceil((z1 - z0) / 1.2) + 1}, (_, i) => [
        X - 0.16 - 0.03 * sin(i * 2.1),
        y + 0.05 * sin(i * 1.7),
        Math.min(z1, z0 + i * 1.2),
      ]),
      r,
      {c: [BARK, HONEY], n: 5, seg: Math.ceil((z1 - z0) * 1.6)},
    )
  const m = Math.round((z1 - z0) / 2.4)
  for (let i = 0; i <= m; i++) {
    const z = lerp(z0 + 0.2, z1 - 0.2, i / m),
      t = top(z)
    const e = done ? 0 : 0.12
    b.bar(
      [
        [X - 0.14, y0 - 0.55, z],
        [X - 0.24 + e, y0 + 0.4, z + 0.05],
        [X - 0.3 + e, y0 + 1.4, z - 0.05], // on a lift house, where people pass, ribs stay flat and nests hang overhead
        [X - 0.62, t - 0.35, z],
        [X - 1.3, t - 0.02, z + 0.1],
      ],
      u => 0.15 - 0.06 * u,
      {c: [BARK, '#94603a'], n: 6, seg: 8},
    )
    b.bar(
      [[X - 0.26, y0 + 1, z], [X - 0.3, y0 + 1.7, z + 0.45], [X - 0.34, t - 0.15, z + 0.95]],
      u => 0.07 - 0.035 * u,
      {c: BARK, n: 4, seg: 5},
    )
    b.bar(
      [[X - 0.26, y0 + 0.9, z], [X - 0.3, y0 + 1.6, z - 0.4], [X - 0.34, t - 0.15, z - 0.85]],
      u => 0.07 - 0.035 * u,
      {c: BARK, n: 4, seg: 5},
    )
    // bracket shelf fungus on the ribs
    if (done)
      for (let k = 0; k < 3; k++)
        b.lathe(
          [[0, 0], [0.16 - 0.03 * k, 0.05], [0.13, 0.08], [0, 0.1]],
          X - 0.3 - 0.05 * k,
          y0 + 0.35 + 0.28 * k,
          z + (k % 2 ? 0.1 : -0.08),
          {n: 6, c: ['#c9684a', '#ffcf8a'], s: [1, 1, 0.8]},
        )
    if (i === m) break
    const zm = z + (z1 - z0 - 0.4) / m / 2,
      k = i % 4
    if (k === 0 || k === 2) nest(b, X - 0.1, y0 + 0.98 + (done ? 0 : 0.95), zm + 0.1, 1 + 0.18 * randomAt2Offset(i, 2), i)
    if (k === 2) nest(b, X - 0.1, y0 + 0.55, zm - 0.62, 0.66, i + 5)
    if (k === 1 || k === 3) {
      // lantern on a bent twig between two leaves
      b.bar([[X - 0.12, y0 + 1.75, zm], [X - 0.55, y0 + 1.85, zm], [X - 0.7, y0 + 1.6, zm]], 0.03, {c: BARK, n: 5, seg: 7})
      b.lathe(
        [[0, -0.2], [0.16, -0.08], [0.19, 0.1], [0.09, 0.24], [0, 0.28]],
        X - 0.7,
        y0 + 1.25,
        zm,
        {n: 8, c: ['#ff9a4a', '#ffe39a'], glow: true},
      )
      b.cyl(0.11, 0.05, X - 0.7, y0 + 1.54, zm, {c: GOLD, n: 8})
      for (const s of [-1, 1]) leafBlade(b, [X - 0.6, y0 + 1.8, zm], PI + s * 0.9, 0.7, 0.2, GREEN[(i + (s > 0)) % 4], -0.2)
      if (k === 3)
        for (let q = 0; q < 3; q++) {
          const zz = zm - 0.6 + q * 0.6
          b.lathe([[0, 0], [0.14, 0.04], [0.17, 0.2], [0.12, 0.24]], X - 0.28, y0 + 0.22, zz, {n: 8, c: ['#a8502f', '#e08a56']})
          grassTuft(b, X - 0.28, y0 + 0.42, zz, 0.6, i * 7 + q, 5)
        }
    }
  }
  for (let i = 0; i < (z1 - z0) * 1.5; i++) {
    const z = lerp(z0, z1, randomAt2Offset(i, 40)),
      t = top(z)
    hangingVine(b, X - 0.28 - 0.18 * randomAt2Offset(i, 43), t - 0.12, z, 0.6 + 1.5 * randomAt2Offset(i, 41), i, 0, 0.12)
  }
  for (let i = 0; i < (z1 - z0) * 5; i++) {
    const z = lerp(z0, z1, randomAt2Offset(i, 50)),
      t = top(z)
    leafBlade(
      b,
      [X - 0.22, t - 0.1 - 0.35 * randomAt2Offset(i, 53), z],
      PI + (randomAt2Offset(i, 51) - 0.5) * 1.7,
      0.46 + 0.32 * randomAt2Offset(i, 52),
      0.19,
      GREEN[i % 4],
      -0.55,
    )
  }
  if (done) addTopFloorMeshes(b, 'orchard cladding')
}

// ---- the root theatre: a lit scene in a frame of living wood, with drawn curtains on either side ---------------------------
function theatre() {
  const b = builder(),
    X0 = 6.75,
    X1 = 12.75,
    Z = 45.5,
    H = 4.2,
    cx = 9.75,
    W = 1.35,
    hz = 0.42 // faces south, -z
  // three trunk posts and a branch that carries the pelmet
  for (const [x, s] of [[X0, -1], [cx - W - 0.16, -1], [cx + W + 0.16, 1], [X1, 1]]) {
    const big = x === X0 || x === X1
    b.bar(
      [
        [x + 0.14 * s, F - 0.02, Z - 0.2],
        [x, F + 0.6, Z - 0.16],
        [x + 0.05 * s, F + 2.2, Z - 0.18],
        [x - 0.05 * s, F + H - 0.2, Z - 0.2],
        [x + 0.1 * s, F + H + 0.45, Z - 0.24],
      ],
      u => (big ? 0.2 : 0.15) - 0.05 * u + 0.12 * Math.pow(1 - u, 8),
      {c: [BARK, '#9a6740'], n: 8, seg: 16},
    )
    for (let i = 0; i < 4; i++)
      b.bar(
        [[x, F + 0.35, Z - 0.2], [x + (i - 1.5) * 0.22, F + 0.1, Z - 0.42], [x + (i - 1.5) * 0.36, F, Z - 0.55 - 0.06 * (i % 2)]],
        u => 0.07 - 0.05 * u,
        {c: BARK, n: 5, seg: 5},
      )
  }
  b.bar(
    [[X0, F + H, Z - 0.2], [8, F + H + 0.14, Z - 0.24], [cx, F + H + 0.42, Z - 0.28], [11.5, F + H + 0.14, Z - 0.24], [X1, F + H, Z - 0.2]],
    0.17,
    {c: [BARK, '#a06c42'], n: 8, seg: 22},
  )
  // pelmet of overlapping petals with a gold edge, and tassels between
  const n = 20,
    C = ['#c2473f', '#e8873f', '#1f8f86', '#f2c867']
  for (let i = 0; i < n; i++) {
    const x = lerp(X0 + 0.1, X1 - 0.1, (i + 0.5) / n),
      w = 0.19,
      y = F + H + 0.05 + 0.34 * cos((((x - cx) / 3) * PI) / 2),
      c = C[i % 4],
      z = Z - 0.34 - 0.03 * (i % 2)
    const e = [[-w, 0.1], [w, 0.1], [w * 1.02, -0.32], [w * 0.6, -0.52], [0, -0.6], [-w * 0.6, -0.52], [-w * 1.02, -0.32]]
    b.slab(e, 0.035, x, y, z, {c: [mix(c, '#401a3a', 0.25), c]})
    b.bar(
      e.slice(2).map(([u, v]) => [x + u, y + v, z - 0.02]),
      0.014,
      {c: '#ffd98a', n: 4, seg: 8},
    )
    if (i % 2 === 0) {
      const xx = x + w
      b.ball(0.05, xx, y - 0.42, z - 0.03, {c: GOLD})
      b.lathe([[0.02, 0], [0.055, -0.06], [0.075, -0.26], [0, -0.27]].reverse(), xx, y - 0.44, z - 0.03, {n: 7, c: [GOLD, '#fff0b8']})
    }
  }
  // drawn curtains: each side falls from the branch and is gathered at a brass knot
  for (const s of [-1, 1]) {
    const xa = cx + s * (W + 0.3),
      xb = s > 0 ? X1 - 0.1 : X0 + 0.1,
      N = 16,
      cols = ['#a3264f', '#7c1a44', '#bd3c5c', '#8a1f49'],
      T = [xb - s * 0.35, F + 1.35],
      row = (q, v) => {
        const xt = lerp(xa, xb, q),
          y = lerp(F + H - 0.1, F + 0.05, v),
          k = Math.exp(-Math.pow((y - T[1]) / 0.75, 2)),
          x = lerp(xt, T[0] + (q - 0.5) * s * 0.4, k * 0.86)
        return [x, y, Z - 0.2 - 0.09 * sin(q * N * PI) * (1 - 0.4 * k) - 0.1 * k]
      }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 10; j++) {
        const a = row(i / N, j / 10),
          c = row((i + 1) / N, j / 10),
          d = row((i + 1) / N, (j + 1) / 10),
          e = row(i / N, (j + 1) / 10),
          o = {c: mix(cols[i % 4], '#ff9a7a', 0.12 * (1 - j / 10))}
        b.tri(a, c, d, o)
        b.tri(a, d, c, o)
        b.tri(a, d, e, o)
        b.tri(a, e, d, o)
      }
    b.bar([[T[0] - 0.26, T[1], Z - 0.32], [T[0], T[1] - 0.07, Z - 0.42], [T[0] + 0.26, T[1], Z - 0.32]], 0.045, {c: GOLD, n: 6, seg: 8})
    for (const u of [-0.1, 0.08]) {
      b.ball(0.06, T[0] + u, T[1] - 0.14, Z - 0.44, {c: GOLD})
      b.lathe([[0, -0.36], [0.085, -0.35], [0.05, -0.06], [0.02, 0]], T[0] + u, T[1] - 0.16, Z - 0.44, {n: 8, c: ['#ffe39a', GOLD]})
    }
    // behind them painted boards, so no gap opens on the far side
    b.box(Math.abs(xb - xa) + 0.2, H, 0.04, (xa + xb) / 2, F + H / 2, Z - 0.03, {c: ['#2c1744', '#4a2a66']})
    for (let i = 0; i < 9; i++)
      b.ball(0.035, lerp(xa, xb, randomAt2Offset(i, s + 2)), F + 1.9 + 1.8 * randomAt2Offset(i, s + 5), Z - 0.08, {
        c: '#ffe9a8',
        gem: true,
        glow: true,
        detail: 0,
      })
    // a planter at the foot and a hanging lamp in front
    b.chamfer(1.05, 0.34, 0.4, (xa + xb) / 2, F + 0.19, Z - 0.52, {c: ['#7a3f2c', '#c0714a'], r: 0.05})
    for (let i = 0; i < 4; i++) grassTuft(b, (xa + xb) / 2 - 0.36 + i * 0.24, F + 0.34, Z - 0.52, 0.9, i + s * 9 + 20, 6)
    b.bar([[(xa + xb) / 2, F + H + 0.1, Z - 0.5], [(xa + xb) / 2, F + 3.1, Z - 0.55]], 0.012, {c: GOLD, n: 4, seg: 2})
    b.lathe(
      [[0, -0.22], [0.18, -0.1], [0.22, 0.08], [0.1, 0.26], [0, 0.3]],
      (xa + xb) / 2,
      F + 2.85,
      Z - 0.55,
      {n: 8, c: ['#ffa24a', '#fff0b0'], glow: true},
    )
  }
  // the stage: a waist-high counter with a box behind the arch, layered hills, a trestle and the Sky Train under two moons
  const y0 = F + 0.95,
    yt = F + 3.35
  b.chamfer(2 * W + 0.1, 0.86, 0.5, cx, F + 0.45, Z - 0.27, {c: ['#5b3140', '#8a5140'], r: 0.04})
  b.box(2 * W + 0.3, 0.07, 0.66, cx, F + 0.91, Z - 0.33, {c: [BARK, HONEY]})
  for (let i = 0; i < 7; i++) {
    const x = cx + (i - 3) * 0.37
    b.slab(
      [[-0.14, 0.1], [-0.14, 0.5], [0, 0.68], [0.14, 0.5], [0.14, 0.1]],
      0.03,
      x,
      F + 0.08,
      Z - 0.535,
      {c: i % 2 ? '#2a8f86' : '#c9603f'},
    )
    b.ball(0.035, x, F + 0.42, Z - 0.565, {c: '#ffd98a', gem: true, glow: true, detail: 0})
  }
  b.box(2 * W, yt - y0 + 0.4, 0.03, cx, (y0 + yt) / 2 + 0.15, Z - 0.02, {c: ['#ff9f6e', '#3b2a8a']})
  for (const s of [-1, 1]) b.box(0.05, yt - y0 + 0.3, 0.44, cx + s * W, (y0 + yt) / 2, Z - 0.24, {c: '#3b2452'})
  for (let i = 0; i < 26; i++)
    b.ball(
      0.012 + 0.014 * randomAt2Offset(i, 1),
      cx + (randomAt2Offset(i, 2) - 0.5) * 2.5,
      y0 + 1.35 + 1.05 * randomAt2Offset(i, 3),
      Z - 0.05,
      {c: '#fff4cf', glow: true, detail: 0},
    )
  b.ball(0.23, cx + 0.72, y0 + 1.85, Z - 0.05, {c: '#fff0c4', glow: true, detail: 2, s: [1, 1, 0.2]})
  b.ball(0.12, cx + 0.36, y0 + 2.12, Z - 0.05, {c: '#ffc4a0', glow: true, detail: 2, s: [1, 1, 0.2]})
  const hill = (z, y, a, f, c, ph) => {
    const p = []
    for (let i = 0; i <= 22; i++) {
      const u = i / 22
      p.push([-W + 2 * W * u, y + a * sin(u * f + ph) + a * 0.4 * sin(u * f * 2.7 + ph)])
    }
    for (let i = 0; i < 22; i++) b.slab([[p[i][0], 0], p[i], p[i + 1], [p[i + 1][0], 0]], 0.03, cx, y0, z, {c: [mix(c, '#1a1040', 0.3), c]})
  }
  hill(Z - 0.09, 1.05, 0.3, 7, '#6a55b8', 0.5)
  hill(Z - 0.15, 0.78, 0.2, 9, '#3f7f9f', 2.4)
  hill(Z - 0.33, 0.3, 0.12, 8, '#2a8f74', 1.1)
  hill(Z - 0.42, 0.14, 0.07, 11, '#1f6f5a', 3)
  for (let i = 0; i < 9; i++) {
    const x = cx - 1.2 + i * 0.3
    b.bar(
      [[x - 0.05, y0 + 0.1, Z - 0.23], [x, y0 + 0.72, Z - 0.23], [x + 0.05, y0 + 0.1, Z - 0.23]],
      0.012,
      {c: '#d08a4a', n: 4, seg: 2, smooth: false},
    )
    b.box(0.3, 0.012, 0.02, x + 0.15, y0 + 0.42, Z - 0.23, {c: '#d08a4a'})
  }
  b.box(2 * W, 0.03, 0.12, cx, y0 + 0.74, Z - 0.23, {c: '#f0b45a'})
  ;[['#e0563f', 0.4], ['#1f9d8f', 0.36], ['#2f7fd0', 0.36], ['#8a57c8', 0.36]].forEach(([c, l], i) => {
    const x = cx + 0.72 - i * 0.44
    b.chamfer(l, 0.2, 0.1, x, y0 + 0.88, Z - 0.23, {c: [mix(c, '#301030', 0.25), c], r: 0.03})
    for (let k = 0; k < 3; k++) b.box(0.07, 0.07, 0.012, x - 0.11 + k * 0.11, y0 + 0.9, Z - 0.285, {c: '#fff0a8', glow: true})
    b.box(l + 0.02, 0.02, 0.12, x, y0 + 0.99, Z - 0.23, {c: GOLD})
  })
  b.lathe([[0.03, 0], [0.055, 0.1]], cx + 0.86, y0 + 1, Z - 0.23, {n: 7, c: GOLD})
  for (let i = 0; i < 5; i++)
    b.ball(0.05 + 0.018 * i, cx + 0.8 - i * 0.15, y0 + 1.2 + 0.06 * i, Z - 0.2, {c: '#fff0e0', glow: i < 2, detail: 1})
  for (let i = 0; i < 11; i++) {
    const x = cx - 1.2 + 2.4 * randomAt2Offset(i, 8),
      y = y0 + 0.22 + 0.12 * randomAt2Offset(i, 9),
      z = Z - 0.37
    b.cyl(0.014, 0.2, x, y + 0.1, z, {c: BARK, n: 4})
    b.ball(0.1 + 0.05 * randomAt2Offset(i, 6), x, y + 0.27, z, {c: ['#ff8a5a', '#ffc24a', '#3fb7a6', '#ff7fa8'][i % 4], detail: 1})
    b.ball(0.02, x - 0.05, y + 0.25, z - 0.1, {c: '#fff3b0', glow: true, detail: 0})
  }
  // arch and footlights
  const A = [[-W, y0 - F], [-W, 2.2], [-W * 0.8, 2.8], [-W * 0.42, 3.2], [0, 3.36], [W * 0.42, 3.2], [W * 0.8, 2.8], [W, 2.2], [W, y0 - F]]
  for (let i = 1; i < 7; i++) {
    const [a, c] = A[i],
      [d, e] = A[i + 1],
      q = [[cx + a, F + c], [cx + a, F + H], [cx + d, F + H], [cx + d, F + e]].map(p => [...p, Z - 0.47])
    b.tri(q[0], q[1], q[2], {c: '#5b3550'})
    b.tri(q[0], q[2], q[3], {c: '#5b3550'})
    b.tri(q[0], q[2], q[1], {c: '#5b3550'})
    b.tri(q[0], q[3], q[2], {c: '#5b3550'})
  }
  b.bar(
    A.map(([x, y]) => [cx + x, F + y, Z - 0.49]),
    0.06,
    {c: [HONEY, GOLD], n: 7, seg: 36},
  )
  b.bar(
    A.map(([x, y]) => [cx + x * 0.95, F + y - 0.05, Z - 0.46]),
    0.014,
    {c: '#ffe6a8', glow: true, n: 4, seg: 36},
  )
  for (let i = 0; i < 8; i++) b.ball(0.035, cx + (i - 3.5) * 0.33, y0 + 0.03, Z - 0.58, {c: '#ffd27a', glow: true, detail: 1})
  for (let i = 0; i < 34; i++) {
    const x = lerp(X0, X1, randomAt2Offset(i, 60)),
      y = F + H + 0.12 + 0.3 * cos((((x - cx) / 3) * PI) / 2)
    leafBlade(
      b,
      [x, y, Z - 0.3 + 0.2 * randomAt2Offset(i, 61)],
      -PI / 2 + (randomAt2Offset(i, 62) - 0.5) * 2.6,
      0.35 + 0.3 * randomAt2Offset(i, 63),
      0.13,
      GREEN[i % 4],
      -0.1,
    )
  }
  for (const x of [X0 + 0.15, X1 - 0.15]) hangingVine(b, x, F + H, Z - 0.42, 1.7, x, 0.1, 0)
  addTopFloorMeshes(b, 'root theatre')
}

// ---- the story circle: a painted night on canvas for the log seats round the fire, laced canvas on the camp's street side ----
function story() {
  const b = builder(),
    X = 34.25,
    Z = 23.98,
    w = 1.12,
    y0 = F + 0.62,
    h = 2.0,
    sky = ['#ff9a6a', '#d9608a', '#8a4aa8', '#4a3a9c', '#2a2a78', '#1a1c5a', '#141448']
  for (const s of [-1, 1]) {
    b.bar([[X + s * (w + 0.12), F, Z], [X + s * (w + 0.1), F + 2.85, Z]], 0.055, {c: [BARK, HONEY], n: 6, seg: 3})
    b.ball(0.08, X + s * (w + 0.1), F + 2.9, Z, {c: GOLD})
  }
  for (const y of [y0 - 0.1, y0 + h + 0.1])
    b.bar([[X - w - 0.2, y, Z], [X + w + 0.2, y, Z]], 0.045, {c: [BARK, HONEY], n: 6, seg: 3})
  for (let i = 0; i < 14; i++) {
    const u = i / 14,
      k = u * (sky.length - 1),
      c = mix(sky[Math.floor(k)], sky[Math.min(6, Math.floor(k) + 1)], k % 1)
    b.box(2 * w, h / 14 + 0.004, 0.03, X, y0 + (h * (i + 0.5)) / 14, Z, {c})
  }
  const f = Z - 0.022,
    at = (u, v) => [X + u, y0 + v]
  for (let i = 0; i < 40; i++) {
    const [x, y] = at((randomAt2Offset(i, 3) - 0.5) * 2.1, 0.95 + 1 * randomAt2Offset(i, 4))
    b.ball(0.008 + 0.01 * randomAt2Offset(i, 5), x, y, f, {c: '#fff4cf', glow: true, detail: 0})
  }
  for (const [u, v, r, c] of [[0.62, 1.55, 0.2, '#ffe9b4'], [0.3, 1.74, 0.1, '#ffc2b0']])
    b.ball(r, ...at(u, v), f + 0.01, {c, glow: true, detail: 2, s: [1, 1, 0.15]})
  // three star pictures joined by lines: a drifting seed pod, a leaf boat and an open hand
  for (const P of [
    [
      [-1, 1.72],
      [-0.8, 1.5],
      [-0.9, 1.36],
      [-0.7, 1.2],
      [-0.5, 1.36],
      [-0.6, 1.5],
      [-0.8, 1.5],
      [-0.7, 1.36],
      [-0.6, 1.5],
      [-0.62, 1.78],
      [-0.6, 1.5],
      [-0.36, 1.62],
    ],
    [[-0.3, 1.2], [-0.12, 1.08], [0.12, 1.08], [0.3, 1.22], [0, 1.42], [-0.12, 1.08]],
    [[0.7, 1.02], [0.62, 1.24], [0.78, 1.14], [0.86, 1.32], [0.92, 1.12], [1.03, 1.2]],
  ]) {
    b.bar(
      P.map(p => [...at(...p), f]),
      0.006,
      {c: '#9fe8ff', glow: true, n: 3, seg: P.length * 2, smooth: false},
    )
    for (const p of P) b.ball(0.022, ...at(...p), f, {c: '#e6fbff', glow: true, gem: true, detail: 0})
  }
  const ridge = (z, y, a, q, c, ph) => {
    const R = u => y + a * Math.abs(sin(u * q + ph)) + a * 0.3 * sin(u * q * 3 + ph)
    for (let i = 0; i < 20; i++) {
      const u = lerp(-w, w, i / 20),
        v = lerp(-w, w, (i + 1) / 20)
      b.slab([[u, 0], [u, R(u)], [v, R(v)], [v, 0]], 0.008, X, y0, z, {c})
    }
  }
  ridge(f, 0.55, 0.4, 2.6, '#7a3f8f', 0.4)
  ridge(f - 0.01, 0.35, 0.26, 3.4, '#43215e', 1.7)
  ridge(f - 0.02, 0.16, 0.1, 2.2, '#1a0f2c', 0.2)
  // shadow travellers with one real light between them
  ;[[-0.62, 0.9], [-0.3, 0.66], [0.02, 0.78], [0.34, 0.56]].forEach(([u, s], i) => {
    const [x, y] = at(u, 0.2),
      k = {c: '#150c24'}
    b.lathe([[0.15, 0], [0.12, 0.2], [0.05, 0.34], [0, 0.36]], x, y, f - 0.03, {n: 8,...k, s: [s, s, 0.12]})
    b.ball(0.1 * s, x + 0.02, y + 0.42 * s, f - 0.03, {...k, s: [1.25, 0.9, 0.2]})
    for (const q of [-1, 1]) {
      b.bar([[x + q * 0.05 * s, y + 0.48 * s, f - 0.03], [x + q * 0.13 * s, y + 0.6 * s, f - 0.03]], 0.01, {...k, n: 4, seg: 2})
      b.ball(0.02 * s, x + 0.05 + q * 0.04 * s, y + 0.43 * s, f - 0.056, {c: '#ffe28a', glow: true, detail: 1})
    }
    if (i === 2) {
      b.bar([[x + 0.06, y + 0.2, f - 0.03], [x + 0.2, y + 0.36, f - 0.03], [x + 0.2, y + 0.28, f - 0.03]], 0.012, {...k, n: 4, seg: 4})
      b.ball(0.045, x + 0.2, y + 0.24, f - 0.04, {c: '#ffb24a', glow: true, detail: 1, s: [1, 1.3, 0.6]})
    }
  })
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) {
      const y = y0 + 0.1 + i * 0.22
      b.ring(0.022, 0.006, X + s * (w - 0.03), y, f - 0.01, {c: '#ffe0a0', n: 8})
      b.bar([[X + s * (w - 0.03), y, f - 0.01], [X + s * (w + 0.12), y + 0.1, f - 0.05]], 0.011, {c: '#f0dcae', n: 4, seg: 2})
    }
  b.lathe(
    [[0, -0.16], [0.11, -0.07], [0.13, 0.06], [0, 0.18]],
    X - w - 0.12,
    F + 2.45,
    Z - 0.16,
    {n: 7, c: ['#ff9a4a', '#fff0b0'], glow: true},
  )
  b.bar([[X - w - 0.11, F + 2.82, Z], [X - w - 0.12, F + 2.62, Z - 0.16]], 0.01, {c: GOLD, n: 4, seg: 2})
  // street side: patched sailcloth over the back of the camp kit, laced to a pole frame, with a mug rail
  const x = 33.35,
    z0 = 24.32,
    z1 = 26.28,
    a = F + 0.94,
    t = F + 2.2,
    cloth = ['#e8d3a0', '#d9b77a', '#e0884f', '#2f9c93']
  for (const z of [z0 - 0.08, z1 + 0.08])
    b.bar([[x, F, z], [x, F + 2.5, z]], 0.05, {c: [BARK, HONEY], n: 6, seg: 3})
  b.bar([[x, F + 2.36, z0 - 0.25], [x, F + 2.36, z1 + 0.25]], 0.045, {c: HONEY, n: 6, seg: 3})
  b.bar([[x, F + 0.8, z0 - 0.2], [x, F + 0.8, z1 + 0.2]], 0.04, {c: HONEY, n: 6, seg: 3})
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const za = lerp(z0, z1, i / 4),
        zb = lerp(z0, z1, (i + 1) / 4),
        ya = lerp(a, t, j / 2),
        yb = lerp(a, t, (j + 1) / 2),
        c = cloth[(i * 3 + j * 2 + (i >> 1)) % 4]
      b.box(0.03, yb - ya - 0.01, zb - za - 0.01, x - 0.02, (ya + yb) / 2, (za + zb) / 2, {c: [mix(c, '#7a4a3a', 0.2), c]})
      for (let k = 0; k < 5; k++) b.box(0.01, 0.012, 0.045, x - 0.04, ya + 0.02, lerp(za, zb, (k + 0.5) / 5), {c: '#fff4dc'})
    }
  for (let i = 0; i < 9; i++) {
    const z = lerp(z0 + 0.05, z1 - 0.05, i / 8)
    b.bar([[x - 0.04, t - 0.05, z], [x - 0.03, F + 2.36, z + 0.09]], 0.011, {c: '#f0dcae', n: 4, seg: 2})
    b.bar([[x - 0.04, a + 0.05, z], [x - 0.03, F + 0.8, z + 0.09]], 0.011, {c: '#f0dcae', n: 4, seg: 2})
  }
  b.bar(
    [[x - 0.05, F + 1.5, z0 + 0.3], [x - 0.05, F + 1.85, z0 + 0.75], [x - 0.05, F + 1.35, z0 + 1.15], [x - 0.05, F + 1.8, z0 + 1.6]],
    0.013,
    {c: '#a8364f', n: 4, seg: 16},
  )
  for (const [y, z] of [[1.5, 0.3], [1.85, 0.75], [1.35, 1.15], [1.8, 1.6]])
    b.ball(0.05, x - 0.055, F + y, z0 + z, {c: '#ffcf5a', gem: true, glow: true, s: [0.4, 1, 1], detail: 0})
  for (let i = 0; i < 4; i++) {
    const z = z0 + 0.3 + i * 0.45
    b.bar([[x - 0.05, F + 0.8, z], [x - 0.12, F + 0.68, z]], 0.01, {c: GOLD, n: 4, seg: 2})
    b.lathe([[0.05, 0], [0.06, 0.11], [0.05, 0.115]], x - 0.13, F + 0.56, z, {n: 9, c: ['#d9663f', '#2f9c93', '#e0a53a', '#8a5cc0'][i]})
  }
  addTopFloorMeshes(b, 'story screen')
}

// The lift houses and shafts are lower than the leaves, so the roof over them gets the same boarded ceiling as the lane.
function overs() {
  for (const [x0, z0, x1, z1] of [
    [-5.4, 48.6, -3.4, 51.6],
    [-3.4, 48.6, 3.4, 52],
    [26.6, 12, 28.6, 15],
    [31.8, 12, 35, 15],
    [20.6, 24.6, 24.2, 31.4],
    [16.5, 48, 19.7, 51],
  ])
    ceiling({land: 'orchard', level: '2', y: 19.62, drop: 0.9, outline: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]})
  ceiling({land: 'cloud', level: '2', y: 18.2, drop: 0.9, outline: [[-24.2, 24.6], [-20.6, 24.6], [-20.6, 31.4], [-24.2, 31.4]]})
}

// The lift house by the ember log wears the same boards, roots and nests on the side that faces the camp.
function lifthouse() {
  const b = builder()
  b.at(24.24, 0, 28, PI, () => cladding(0, -3.3, 3.3, F + 0.95, () => F + 5.2, b, false))
  addTopFloorMeshes(b, 'lift house cladding')
  // the crew shafts wear them too, wherever a guest comes out beside one
  const c = builder()
  for (const [x, z, a, h] of [[35.3, 13.5, PI, 1.55], [-12.15, 51.26, -PI / 2, 1.62], [18.05, 51.26, -PI / 2, 1.62], [16.24, 49.6, 0, 1.6]])
    c.at(x, 0, z, a, () => cladding(0, -h, h, F + 0.4, () => F + 5.15, c, false))
  addTopFloorMeshes(c, 'shaft cladding')
}

export function buildBarkWallsAndRootTheatre() {
  lifthouse()
  overs()
  story()
  cladding(39.9, 12.3, 43, 15.3, () => 19.2)
  theatre()
}
