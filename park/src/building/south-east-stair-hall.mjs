// South-east stair hall: the lobby between the Rail side, the Pond and the stair (x 35.5 to 39.9, z 9 to 12.4), and the
// stairwell behind its door (z 0 to 9). Lines in the floor split at the compass: left to the stair, right to the Pond.
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {starPlate} from '../core/star-plate.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel} from '../core/place-model.mjs'
const Y = 0.08,
  INK = '#1b1633',
  TEAL = '#157a80',
  DEEP = '#0d4a54',
  [GOLD, DIM] = LANDS.star.metal,
  CREAM = '#fff2d4',
  MINT = '#7dffe0',
  WARM = '#ffd98a',
  PLUM = '#3b2a6a',
  ROSE = '#ff8fb8'
const X0 = 35.6,
  X1 = 39.88,
  S = 0.4,
  N = 8.88
const line = (b, p, w, c, y = 0.012, glow = false) => {
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1],
      [bx, bz] = p[i],
      l = Math.hypot(bx - ax, bz - az)
    b.box(w, 0.012, l + w * 0.6, (ax + bx) / 2, Y + y, (az + bz) / 2, {c, glow, ry: Math.atan2(bx - ax, bz - az)})
  }
}

function wall(b, x, z, a, w, h = 5.3, gap = 0) {
  // boarding below, a warm line, stepped panels above; local x runs along the wall
  b.at(x, Y, z, a, () => {
    const bits = gap
      ? [[-w / 2, -gap / 2], [gap / 2, w / 2]]
      : [[-w / 2, w / 2]]
    for (const [p, q] of bits) {
      const l = q - p,
        m = (p + q) / 2
      b.box(l, 1.2, 0.08, m, 0.6, 0, {c: [DEEP, TEAL]})
      b.box(l, 0.09, 0.13, m, 1.22, -0.02, {c: GOLD, bevel: 0.02})
      b.box(l, 0.13, 0.11, m, 0.065, -0.02, {c: INK})
      for (let i = 0, n = Math.max(1, Math.round(l / 0.5)); i < n; i++)
        b.box(0.035, 1.02, 0.02, p + (l * (i + 0.5)) / n, 0.68, -0.05, {c: i % 2 ? DIM : GOLD})
      b.box(l, h - 1.25, 0.05, m, 1.25 + (h - 1.25) / 2, 0.01, {c: ['#5d4a9e', '#7a64bc']})
      for (let i = 0, n = Math.round(l / 1.45); i < n; i++) {
        const u = p + (l * (i + 0.5)) / n
        b.box(0.95, 2.5, 0.02, u, 3.05, -0.02, {c: '#46367f'})
        b.box(0.8, 2.34, 0.02, u, 3.05, -0.03, {c: '#6b56ac'})
        starPlate(b, 0.26, u, 3.35, -0.05, {c: i % 2 ? GOLD : '#3fa8a0', d: 0.03})
        b.bar([[u - 0.3, 2.3, -0.045], [u, 2.6, -0.045], [u + 0.3, 2.3, -0.045]], 0.018, {c: GOLD, n: 4, smooth: false})
      }
      b.box(l, 0.1, 0.14, m, h - 0.1, -0.03, {c: GOLD, bevel: 0.02})
      b.box(l - 0.1, 0.025, 0.03, m, h - 0.2, -0.06, {c: WARM, glow: true})
    }
    if (gap) {
      b.box(gap + 0.1, h - 2.6, 0.08, 0, 2.6 + (h - 2.6) / 2, 0, {c: PLUM})
      for (const s of [-1, 1]) b.box(0.12, 2.6, 0.16, (s * gap) / 2, 1.3, -0.03, {c: GOLD, bevel: 0.02})
      b.box(gap + 0.3, 0.12, 0.18, 0, 2.62, -0.03, {c: GOLD, bevel: 0.02})
    }
  })
}

function floor(b) {
  // Stairwell floor: teal and plum lozenges round a brass star.
  b.box(X1 - X0, 0.02, N - S, (X0 + X1) / 2, Y - 0.004, (N + S) / 2, {c: '#33306a'})
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 8; j++) {
      const x = X0 + 0.53 + i * 1.07,
        z = S + 0.55 + j * 1.09
      b.at(x, Y + 0.008, z, 0, () =>
        b.slab([[0, -0.5], [0.48, 0], [0, 0.5], [-0.48, 0]], 0.008, 0, 0, 0, {c: (i + j) % 2 ? '#1f6f86' : '#4d3c8c', rx: PI / 2}),
      )
    }
  // From the Rail side to the compass, then on to the stair and across to the Pond.
  line(b, [[37.75, 12.35], [37.75, 7.7]], 0.09, GOLD)
  for (const s of [-0.16, 0.16])
    line(b, [[37.75 + s, 12.35], [37.75 + s, 7.7]], 0.03, MINT, 0.012, true)
  line(b, [[37.75, 10.6], [35.62, 10.6]], 0.09, '#ff9cc4')
  line(b, [[37.75, 10.76], [35.62, 10.76]], 0.03, MINT, 0.012, true)
  line(b, [[37.75, 7.7], [38.9, 7.3]], 0.09, GOLD)
  b.cyl(0.62, 0.014, 37.75, Y + 0.014, 10.6, {c: DEEP, n: 24})
  b.ring(0.6, 0.022, 37.75, Y + 0.02, 10.6, {c: GOLD, rx: PI / 2, n: 28, m: 4})
  b.at(37.75, Y + 0.026, 10.6, 0, () => starPlate(b, 0.5, 0, 0, 0, {c: GOLD, rx: -PI / 2, d: 0.012}))
  for (let i = 0; i < 3; i++) {
    b.at(37.75, Y + 0.022, 9.75 - i * 0.32, 0, () =>
      b.slab([[-0.16, 0], [0, -0.14], [0.16, 0], [0, -0.06]], 0.01, 0, 0, 0, {c: CREAM, rx: PI / 2}),
    )
    b.at(36.85 - i * 0.36, Y + 0.022, 10.6, PI / 2, () =>
      b.slab([[-0.16, 0], [0, -0.14], [0.16, 0], [0, -0.06]], 0.01, 0, 0, 0, {c: '#ffd3e2', rx: PI / 2}),
    )
  }
}

function stairs(b) {
  const W = 1.98,
    step = (x, z, y, k) => {
      b.box(W, 0.18, 0.31, x, Y + y - 0.09, z, {c: k % 2 ? '#8f7fc8' : '#a08fd6'})
      b.box(W, 0.03, 0.07, x, Y + y - 0.005, z, {c: GOLD})
    }
  for (let i = 0; i < 15; i++) step(X1 - W / 2 - 0.04, 6.9 - i * 0.3, 0.18 * (i + 1), i)
  for (let i = 0; i < 15; i++) step(X0 + W / 2 + 0.04, 2.7 + i * 0.3, 2.7 + 0.18 * (i + 1), i)
  b.box(X1 - X0, 0.22, 2.3, (X0 + X1) / 2, Y + 2.6, S + 1.13, {c: ['#4d3c8c', '#8f7fc8']})
  b.box(X1 - X0 - 0.1, 0.03, 0.06, (X0 + X1) / 2, Y + 2.72, 2.52, {c: GOLD})
  // solid side under the first flight, a sloping soffit under the second
  b.at(X1 - W - 0.06, Y, 0, PI / 2, () =>
    b.slab([[2.4, 0], [7.05, 0], [2.4, 2.62]], 0.05, 0, 0, 0, {c: DEEP}),
  )
  for (const [x, a, c] of [[X1 - W - 0.06, [[7.0, 0.18], [2.4, 2.9]], 1], [X0 + W + 0.08, [[2.6, 2.9], [7.1, 5.5]], 2]]) {
    const [[z0, y0], [z1, y1]] = a
    b.bar([[x, Y + y0 + 0.95, z0], [x, Y + y1 + 0.95, z1]], 0.035, {c: GOLD, n: 6})
    b.bar([[x, Y + y0 + 0.05, z0], [x, Y + y1 + 0.05, z1]], 0.05, {c: DIM, n: 5})
    for (let i = 0; i <= 9; i++) {
      const u = i / 9,
        z = z0 + (z1 - z0) * u,
        y = y0 + (y1 - y0) * u
      b.bar([[x, Y + y, z], [x, Y + y + 0.95, z]], 0.014, {c: i % 3 ? TEAL : GOLD, n: 4})
      if (i % 3 === 1) b.ball(0.05, x, Y + y + 0.55, z, {c: MINT, glow: true, gem: true})
    }
  }
  // Warm light at the foot: a shell lamp on the newel post, two on the wall.
  b.lathe([[0.13, 0], [0.14, 0.1], [0.09, 0.18], [0.08, 1.05], [0.12, 1.12], [0.06, 1.18]], X1 - W - 0.06, Y, 7.25, {c: [DIM, GOLD], n: 10})
  b.ball(0.17, X1 - W - 0.06, Y + 1.36, 7.25, {c: '#fff0c4', glow: true, detail: 1})
  for (let i = 0; i < 6; i++)
    b.slab(
      [[0, -0.05], [0.07, 0.1], [0, 0.26], [-0.07, 0.1]],
      0.02,
      X1 - W - 0.06 + 0.17 * sin((i * tau) / 6),
      Y + 1.22,
      7.25 + 0.17 * cos((i * tau) / 6),
      {c: ROSE, ry: (i * tau) / 6, rx: 0.25},
    )
  for (const [z, y] of [[7.5, 2.3], [5.2, 3.6], [1.3, 4.4]])
    b.at(X1 - 0.06, Y + y, z, -PI / 2, () => {
      b.box(0.12, 0.4, 0.05, 0, 0, 0, {c: GOLD, bevel: 0.02})
      b.cyl(0.1, 0.05, 0, -0.14, -0.14, {c: GOLD, n: 8})
      b.ball(0.12, 0, 0.02, -0.14, {c: '#ffe2a0', glow: true, detail: 1, s: [1, 1.4, 1]})
    })
  // On the landing, for anyone who stops: a porthole with the seventh boat, its keeper aboard, and a lamp left on.
  b.at(37.74, Y + 4.0, S + 0.08, PI, () => {
    b.cyl(0.66, 0.05, 0, 0, 0.0, {c: '#123a6a', n: 22, rx: PI / 2})
    b.ring(0.68, 0.09, 0, 0, -0.05, {c: GOLD, n: 26, m: 6})
    for (let i = 0; i < 10; i++) b.ball(0.035, 0.68 * cos((i * tau) / 10), 0.68 * sin((i * tau) / 10), -0.14, {c: CREAM, detail: 0})
    for (let k = 0; k < 3; k++)
      b.bar(
        [
          [-0.58, -0.3 - 0.09 * k, -0.05 - 0.03 * k],
          [-0.25, -0.24 - 0.09 * k, -0.06 - 0.03 * k],
          [0.1, -0.32 - 0.09 * k, -0.06 - 0.03 * k],
          [0.55, -0.26 - 0.09 * k, -0.05 - 0.03 * k],
        ],
        0.045,
        {c: ['#2fa7b4', '#2a8d9c', '#1f6f86'][k], n: 5},
      )
    b.slab([[-0.3, -0.05], [0.3, -0.05], [0.2, -0.22], [-0.18, -0.22]], 0.14, 0, -0.02, -0.1, {c: ['#a4552f', '#c9784a']})
    b.bar([[0.02, -0.06, -0.1], [0.02, 0.42, -0.1]], 0.016, {c: DIM, n: 5})
    b.slab([[0.05, 0.38], [0.05, 0], [0.3, 0.02]], 0.015, 0, 0, -0.1, {c: ROSE})
    b.slab([[-0.01, 0.32], [-0.01, 0.02], [-0.2, 0.04]], 0.015, 0, 0, -0.1, {c: CREAM})
    b.ball(0.06, -0.1, 0.03, -0.18, {c: '#5cc07a', detail: 1})
    b.cyl(0.02, 0.01, -0.1, 0.05, -0.24, {c: CREAM, n: 8, rx: PI / 2})
    b.cyl(0.01, 0.01, -0.1, 0.05, -0.248, {c: INK, n: 6, rx: PI / 2})
    b.ball(0.035, 0.24, 0.02, -0.15, {c: WARM, glow: true, detail: 1})
    for (const [u, y] of [[-0.4, 0.35], [0.38, 0.4], [-0.1, 0.52], [0.45, 0.1]])
      starPlate(b, 0.05, u, y, -0.05, {c: CREAM, glow: true})
  })
  b.box(0.9, 0.4, 0.32, 37.74, Y + 2.9, S + 0.22, {c: [DEEP, TEAL], bevel: 0.02})
  b.box(1, 0.06, 0.4, 37.74, Y + 3.12, S + 0.24, {c: GOLD, bevel: 0.02})
  b.box(0.26, 0.05, 0.18, 37.55, Y + 3.17, S + 0.26, {c: ROSE, ry: 0.3})
  b.lathe([[0.045, 0], [0.05, 0.09], [0.03, 0.1]], 37.98, Y + 3.15, S + 0.26, {c: MINT, n: 8})
}

function shell(b) {
  wall(b, X0, (N + S) / 2, PI / 2, N - S)
  wall(b, X1, (N + S) / 2, -PI / 2, N - S)
  wall(b, (X0 + X1) / 2, S, PI, X1 - X0)
  wall(b, (X0 + X1) / 2, N, 0, X1 - X0, 5.3, 2.2)
}

export function buildSouthEastStairHall() {
  addStillModel('South-east stair · floor', 'props0', floor)
  addStillModel('South-east stair · walls', 'props0', shell)
  addStillModel('South-east stair · steps', 'props0', stairs)
  ctx.group('props0')
  ctx.sign('THE SEVENTH BOAT', 37.74, Y + 4.86, S + 0.14, 1.3, 0.14, '#0a3138', PI, '#ffe39a')
}
