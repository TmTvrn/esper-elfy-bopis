// Ink Arcade: a press as tall as the room, its ribbon of folded paper, a mountain cut from paper and the spirit that paints it.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {randomAt2} from '../../core/random.mjs'
import {LANDS} from '../../core/lands.mjs'
const PAPER = '#f6e5c0',
  PAPER2 = '#d9ba86',
  RED = '#d8362c',
  RED2 = '#7a1a26',
  [BRASS, BRASS2] = LANDS.paper.metal,
  WOOD = '#2b2456',
  WOOD2 = '#4a3f8c',
  TEAL = '#1f8f8c',
  TEAL2 = '#11575c',
  INK = '#191426'

const star = (r, k = 0.46, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })
const two = (b, p, q, r, o) => {
  b.tri(p, q, r, o)
  b.tri(p, r, q, o)
}
// Outline star of brushed strokes, flat on a plane at depth z.
const inkStar = (b, x, y, z, r, c = RED, rz = 0) =>
  b.bar(
    star(r).map(([u, v]) => [x + u * cos(rz) - v * sin(rz), y + u * sin(rz) + v * cos(rz), z]),
    r * 0.075,
    {c, closed: true, n: 4, smooth: false},
  )

function press(b) {
  // Frame against the east wall; the drums lie north to south so the prints face the court.
  const X = 22,
    Z0 = 57.75,
    Z1 = 62.1
  for (const z of [Z0, Z1]) {
    b.slab(
      [[-0.55, 0], [0.6, 0], [0.6, 6.5], [0.2, 6.9], [-0.25, 6.5], [-0.5, 5.2], [-0.42, 2.6], [-0.6, 1.2]],
      0.26,
      X + 0.15,
      0.08,
      z,
      {c: [mix(WOOD, '#000000', 0.2), WOOD2], bevel: 0.03},
    )
    b.chamfer(1.4, 0.3, 0.5, X + 0.15, 0.23, z, {c: [BRASS2, BRASS]})
    b.chamfer(1.0, 0.2, 0.42, X + 0.1, 6.9, z, {c: [BRASS2, BRASS]})
    for (const y of [3.15, 4.62]) {
      b.cyl(0.3, 0.44, X - 0.1, y, z, {c: [BRASS2, BRASS], n: 12, rx: PI / 2})
      b.cyl(0.16, 0.56, X - 0.1, y, z, {c: RED, n: 10, rx: PI / 2})
    }
    for (const y of [1.6, 5.7]) b.cyl(0.06, 0.32, X + 0.1, y, z, {c: BRASS, n: 8, rx: PI / 2})
  }
  for (const y of [2.2, 6.2])
    b.bar([[X + 0.35, y, Z0], [X + 0.35, y, Z1]], 0.09, {c: [BRASS2, BRASS], n: 8, smooth: false})
  b.box(0.1, 5.2, 4.1, 22.82, 3.2, 59.92, {c: [INK, WOOD]})
  for (let i = 0; i < 5; i++) b.box(0.14, 5.2, 0.1, 22.8, 3.2, 58.1 + i * 0.92, {c: WOOD2})
  for (const y of [1.5, 3.9, 5.7]) b.box(0.14, 0.1, 4.1, 22.78, y, 59.92, {c: WOOD2})
  // proofs pinned between the slats, as they came off the drums
  for (const [z, y, h, k] of [[58.56, 2.75, 1.7, 0], [60.4, 2.6, 1.9, 1], [61.32, 2.9, 1.45, 2]])
    b.at(22.755, y, z, -PI / 2, () => {
      b.box(0.7, h, 0.02, 0, 0, 0, {c: [mix(PAPER, '#c98a4a', 0.25), PAPER], rz: (k - 1) * 0.025})
      for (const s of [-1, 1]) b.ball(0.03, s * 0.29, h / 2 - 0.07, -0.02, {c: BRASS, detail: 1})
      if (k === 0) {
        inkStar(b, 0, 0.3, -0.03, 0.27, RED, 0.1)
        for (let i = 0; i < 3; i++)
          b.bar(
            [-0.24, -0.08, 0.08, 0.24].map(x => [x, -0.25 - i * 0.14 + 0.05 * sin(x * 14), -0.025]),
            0.02,
            {c: TEAL, n: 4, smooth: false},
          )
      }
      if (k === 1) {
        for (const [r, c] of [[0.27, RED], [0.17, TEAL]])
          b.ring(r, 0.022, 0, 0.35, -0.025, {c, n: 20})
        b.bar(
          [[-0.27, -0.35, -0.025], [-0.08, -0.08, -0.025], [0.06, -0.28, -0.025], [0.18, -0.12, -0.025], [0.28, -0.38, -0.025]],
          0.026,
          {c: WOOD, n: 4, smooth: false},
        )
        inkStar(b, 0.12, -0.62, -0.03, 0.13, RED, 0.3)
      }
      if (k === 2)
        for (let i = 0; i < 4; i++)
          b.bar(
            [-0.24, -0.08, 0.08, 0.24].map(x => [x, 0.4 - i * 0.26 + 0.07 * sin(x * 12 + i), -0.025]),
            t => 0.012 + 0.03 * sin(t * PI),
            {c: i % 2 ? RED : WOOD, n: 4},
          )
    })
}
const drum = dir => b => {
  // axis along z, 3.6 long
  b.cyl(0.62, 2.9, 0, 0, 0, {c: PAPER, n: 18, rx: PI / 2})
  for (const s of [-1, 1]) {
    b.cyl(0.645, 0.34, 0, 0, s * 1.6, {c: [RED2, RED], n: 18, rx: PI / 2})
    b.cyl(0.66, 0.06, 0, 0, s * 1.42, {c: BRASS, n: 18, rx: PI / 2})
    b.cyl(0.2, 0.14, 0, 0, s * 1.82, {c: BRASS, n: 10, rx: PI / 2})
  }
  for (let i = 0; i < 4; i++) {
    const t = (i * tau) / 4 + (dir > 0 ? 0 : 0.6)
    const at = (u, v) => [0.64 * cos(t + u / 0.63), 0.64 * sin(t + u / 0.63), v],
      zc = i % 2 ? 0.62 : -0.62
    if (i % 2 === 0) {
      const s = star(0.42)
      for (let k = 0; k < 10; k++) {
        const [a, c] = s[k],
          [d, e] = s[(k + 1) % 10]
        b.bar([at(a, zc + c), at((a + d) / 2, zc + (c + e) / 2), at(d, zc + e)], 0.028, {c: RED, n: 4, smooth: false})
      }
    } else
      for (let k = 0; k < 4; k++)
        b.bar(
          Array.from({length: 8}, (_, j) => at(-0.42 + j * 0.12, zc - 0.3 + k * 0.13 + 0.2 * sin(j * 0.9))),
          0.024,
          {c: TEAL, n: 4, smooth: false},
        )
    b.box(0.02, 0.13, 0.13, 0.64 * cos(t + 0.75), 0.64 * sin(t + 0.75), -zc * 0.6, {c: BRASS, rz: t + 0.75})
  }
}
const gear = (R, n) => b => {
  b.ring(R * 0.82, R * 0.11, 0, 0, 0, {c: [BRASS2, BRASS], n: 24, ry: PI / 2, m: 5})
  for (let i = 0; i < n; i++) {
    const t = (i * tau) / n
    b.box(0.12, R * 0.16, R * 0.16, 0, R * 0.96 * sin(t), R * 0.96 * cos(t), {c: BRASS, rx: t})
  }
  for (let i = 0; i < 5; i++) {
    const t = (i * tau) / 5
    b.bar([[0, 0, 0], [0, R * 0.8 * sin(t), R * 0.8 * cos(t)]], R * 0.06, {c: BRASS2, n: 5, smooth: false})
  }
  b.cyl(R * 0.2, 0.2, 0, 0, 0, {c: [BRASS2, BRASS], n: 10, rz: PI / 2})
}

function ribbon(b) {
  // Folded paper from the upper drum, up over the room and out towards the balcony.
  const way = [[21.4, 4.9, 60], [20.6, 6.3, 59.9], [19.4, 7.2, 59.5], [18, 7.3, 58.8], [16.9, 6.7, 58.2]],
    at = t => {
      const s = t * (way.length - 1),
        i = Math.min(way.length - 2, s | 0),
        f = s - i
      return way[i].map((v, k) => v + (way[i + 1][k] - v) * f)
    }
  const N = 9,
    W = 1.25,
    E = []
  for (let i = 0; i <= N; i++) {
    const p = at(i / N),
      up = i % 2 ? 0.34 : -0.34
    E.push([[p[0] + up * 0.4, p[1] + up, p[2] - W], [p[0] + up * 0.4, p[1] + up, p[2] + W]])
  }
  for (let i = 0; i < N; i++) {
    const [a, c] = E[i],
      [d, e] = E[i + 1],
      k = i % 2 ? PAPER : mix(PAPER, '#c98a4a', 0.35)
    two(b, a, c, e, {c: k})
    two(b, a, e, d, {c: k})
    const m = (s, t) => [0, 1, 2].map(q => (a[q] * (1 - t) + c[q] * t) * (1 - s) + (d[q] * (1 - t) + e[q] * t) * s)
    if (i % 2 === 1) {
      const S = star(0.4).map(([u, v]) => {
        const p = m(0.5 + u * 0.95, 0.3 + v * 0.36)
        return [p[0], p[1] - 0.02, p[2]]
      })
      b.bar(S, 0.026, {c: RED, closed: true, n: 4, smooth: false})
    }
    if (i % 2 === 0)
      for (let j = 0; j < 4; j++)
        b.bar(
          [0.1, 0.35, 0.6, 0.9].map(s => {
            const p = m(s, 0.55 + j * 0.1 + 0.06 * sin(s * 7))
            return [p[0], p[1] - 0.02, p[2]]
          }),
          0.022,
          {c: TEAL, n: 4, smooth: false},
        )
    if (i % 3 === 0) {
      const p = m(0.5, 0.85)
      b.box(0.14, 0.03, 0.14, p[0], p[1] - 0.03, p[2], {c: BRASS, rz: i % 2 ? 0.5 : -0.5})
    }
  }
  // Lower sheet: down from the lower drum to the counter end.
  const low = [[21.42, 3.0, 59.9], [21.1, 2.2, 60.1], [20.5, 1.55, 60.8], [19.9, 1.2, 61.5]],
    L = low.map(([x, y, z]) => [[x, y, z - 0.95], [x, y, z + 0.8]])
  for (let i = 0; i < 3; i++) {
    const [a, c] = L[i],
      [d, e] = L[i + 1]
    two(b, a, c, e, {c: PAPER})
    two(b, a, e, d, {c: mix(PAPER, PAPER2, 0.3)})
  }
}

function mountain(b) {
  // North wall. Back light, three cut layers, a teal river and clouds with rolled ends.
  b.box(7.6, 7.6, 0.1, 19, 4, 65.94, {c: ['#8a4a92', '#241f5c']})
  const range = (z, pts, c) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        m = (x0 + x1) / 2,
        k = i % 2 ? 0.0 : 0.2
      b.tri([x0, 0.1, z], [x1, y1, z], [x0, y0, z], {c: [mix(c[0], '#8a5a3c', k * 0.4), mix(c[1], PAPER2, k)]})
      b.tri([x0, 0.1, z], [x1, 0.1, z], [x1, y1, z], {c: [mix(c[0], '#8a5a3c', k * 0.4), mix(c[1], PAPER2, k)]})
      if (i % 3 === 1) {
        const j = y1 > y0 ? i + 1 : i,
          [px, py] = pts[j],
          l = pts[j - 1] || pts[j],
          r = pts[j + 1] || pts[j],
          q = (v, k) => [px + (v[0] - px) * k, py + (v[1] - py) * k, z - 0.02]
        two(b, [px, py, z - 0.02], q(l, 0.75), [px - 0.1, py * 0.62, z - 0.02], {c: [TEAL2, TEAL]})
        two(b, [px, py, z - 0.02], q(r, 0.75), [px - 0.1, py * 0.62, z - 0.02], {c: [TEAL2, mix(TEAL, '#000000', 0.2)]})
      }
      b.bar([[x0, y0, z - 0.01], [x1, y1, z - 0.01]], 0.018, {c: BRASS, n: 4, smooth: false})
    }
  }
  const r = (n, base, amp, seed, peak) =>
    Array.from({length: n + 1}, (_, i) => {
      const u = i / n
      return [15.25 + 7.55 * u, base + amp * randomAt2(i, seed) * (i % 2 ? 1 : 0.35) + 3.1 * Math.exp(-(((u - peak) * 3.6) ** 2))]
    })
  range(65.8, r(13, 3.2, 1.5, 3, 0.45), ['#4a3a8c', '#8a78c8'])
  range(65.62, r(11, 2.5, 1.2, 8, 0.62), ['#5a3f8a', '#a88ad0'])
  range(65.44, r(10, 1.4, 0.9, 5, 0.2), ['#7a3f78', '#d88aa8'])
  for (let k = 0; k < 4; k++)
    b.bar(
      [
        [19.3 + k * 0.09, 5.2, 65.52],
        [19.8 + k * 0.1, 4.6, 65.5],
        [18.9 + k * 0.11, 4.05, 65.47],
        [19.2 + k * 0.13, 3.5, 65.4],
        [17.9 + k * 0.13, 3.0, 65.36],
        [16.7 + k * 0.14, 2.75, 65.34],
      ],
      0.035,
      {c: TEAL, n: 4, seg: 22},
    )
  inkStar(b, 19.9, 5.7, 65.55, 0.55, RED, 0.1)
  inkStar(b, 17.1, 3.5, 65.36, 0.4, RED, -0.12)
  inkStar(b, 21.7, 4.2, 65.4, 0.34, RED, 0.2)
  for (const [x, y, s] of [[16.4, 6.6, 1], [21.6, 6.9, 0.85], [21.9, 3.1, 0.7], [15.9, 1.6, 0.9]]) {
    const puff = [
      [-0.95, 0],
      [-0.85, 0.16],
      [-0.6, 0.18],
      [-0.5, 0.4],
      [-0.2, 0.46],
      [0, 0.34],
      [0.12, 0.6],
      [0.45, 0.62],
      [0.6, 0.36],
      [0.8, 0.3],
      [0.95, 0.08],
      [0.9, 0],
    ].map(([u, v]) => [u * s, v * s])
    b.slab(puff, 0.08, x, y, 65.3, {c: ['#ffd08a', PAPER]})
    b.bar(
      puff.map(([u, v]) => [x + u, y + v, 65.25]),
      0.018,
      {c: BRASS, n: 4, closed: true, smooth: false},
    )
    b.bar(
      Array.from({length: 11}, (_, i) => {
        const t = 2.6 - i * 0.55,
          q = 0.2 * s * (1 - i / 13)
        return [x + 0.3 * s + q * cos(t), y + 0.36 * s + q * sin(t), 65.24]
      }),
      0.022 * s,
      {c: BRASS, n: 4, smooth: false},
    )
  }
  b.box(7.7, 0.3, 0.35, 19, 0.23, 65.7, {c: [BRASS2, WOOD2]})
  b.box(7.7, 0.05, 0.4, 19, 0.4, 65.68, {c: BRASS})
}

function frame(b) {
  // Dark timber: posts at the open corners, beams, brackets and paper lanterns.
  for (const [x, z] of [[15.2, 56.2], [22.8, 56.2], [15.2, 65.75]]) {
    b.chamfer(0.34, 7.9, 0.34, x, 4, z, {c: [WOOD, WOOD2], r: 0.05})
    b.chamfer(0.5, 0.4, 0.5, x, 0.28, z, {c: [BRASS2, BRASS]})
    b.box(0.4, 0.1, 0.4, x, 5.5, z, {c: BRASS})
  }
  for (const y of [5.35, 7.85]) {
    b.chamfer(7.7, 0.3, 0.26, 19, y, 56.2, {c: [WOOD, WOOD2], r: 0.04})
    b.chamfer(0.26, 0.3, 9.6, 15.2, y, 61, {c: [WOOD, WOOD2], r: 0.04})
  }
  for (let i = 0; i < 9; i++) {
    b.box(0.06, 2.2, 0.06, 15.9 + i * 0.78, 6.6, 56.2, {c: WOOD2})
  }
  b.box(7.4, 0.06, 0.08, 19, 6.6, 56.2, {c: BRASS})
  for (const [x, z, dx, dz] of [[15.2, 56.2, 1, 0], [22.8, 56.2, -1, 0], [15.2, 56.2, 0, 1], [15.2, 65.75, 0, -1]])
    b.bar(
      [[x + dx * 0.1, 4.2, z + dz * 0.1], [x + dx * 0.35, 4.9, z + dz * 0.35], [x + dx * 1.1, 5.25, z + dz * 1.1]],
      0.1,
      {c: [WOOD, WOOD2], n: 6},
    )
  for (const [x, y, z, s] of [
    [16.6, 4.1, 57.6, 1],
    [18.8, 4.7, 57.2, 0.8],
    [16.4, 4.6, 61.4, 0.85],
    [16.3, 4.3, 58.9, 0.7],
    [20.2, 3.9, 63.4, 0.75],
  ]) {
    b.bar([[x, y + 0.5 * s, z], [x, 8.2, z]], 0.012, {c: BRASS, n: 4, smooth: false})
    b.lathe([[0.12, -0.42], [0.42, -0.02], [0.3, 0.34], [0.1, 0.44]], x, y, z, {c: ['#ffb861', '#fff0cf'], n: 6, s, glow: true})
    b.lathe([[0.14, -0.46], [0.13, -0.4]], x, y, z, {c: BRASS, n: 6, s})
    for (let i = 0; i < 6; i++) {
      const t = (i * tau) / 6,
        R = (r, h) => [x + s * r * sin(t), y + s * h, z - s * r * cos(t)]
      b.bar([R(0.12, -0.42), R(0.43, -0.02), R(0.31, 0.34), R(0.1, 0.44)], 0.016, {c: BRASS, n: 4, smooth: false})
    }
    b.bar(
      [[x, y - 0.45 * s, z], [x, y - 0.8 * s, z]],
      t => 0.02 + 0.035 * t,
      {c: RED, n: 6},
    )
  }
}

function counter(b) {
  // Curved counter: open cubbies with boxed stock below, demonstration on top. South face is the front.
  const C = [18.4, 62.1]
  b.at(C[0], 0.08, C[1], 0, () => {
    const out = []
    for (let i = 0; i <= 8; i++) {
      const t = PI / 2 + ((PI / 2) * i) / 8
      out.push([-1.35 + 0.55 * cos(t), 0.0 + 0.55 * sin(t) * 1])
    }
    b.chamfer(3.3, 0.1, 1.05, 0, 0.06, 0, {c: BRASS2})
    b.chamfer(3.2, 0.8, 0.5, 0, 0.5, 0.22, {c: [TEAL2, '#1b6a72']})
    for (const x of [-1.55, -0.55, 0.5, 1.55]) b.box(0.09, 0.82, 0.92, x, 0.5, -0.02, {c: ['#0d3f49', '#1b6a72']})
    b.box(3.15, 0.05, 0.5, 0, 0.2, -0.25, {c: BRASS})
    b.chamfer(3.5, 0.12, 1.15, 0, 0.95, 0, {c: ['#4a1f36', '#8a3a50'], r: 0.05})
    b.box(3.52, 0.05, 1.17, 0, 0.9, 0, {c: BRASS})
    const kinds = [['#2b2456', BRASS], [PAPER, TEAL], ['#6c3a9c', RED]]
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) {
          const x = -1.05 + k * 1.04 + (i - 1) * 0.27
          b.box(0.24, 0.27, 0.28, x, 0.36 + j * 0.28, -0.24 - j * 0.02, {c: kinds[k][0]})
          if (k === 2) b.slab(star(0.08), 0.02, x, 0.36 + j * 0.28, -0.4, {c: '#ffc23a'})
          else b.box(0.12, 0.12, 0.02, x, 0.36 + j * 0.28, -0.39, {c: kinds[k][1], rz: k ? 0 : PI / 4})
        }
    // three show boards
    for (const [x, c] of [[-1.4, '#2b2456'], [-1.0, PAPER], [-0.6, PAPER]])
      b.box(0.36, 0.5, 0.05, x, 1.27, -0.22, {c, rx: 0.22})
    for (let i = 0; i < 3; i++) b.box(0.05, 0.3, 0.03, -1.5 + i * 0.1, 1.27, -0.27, {c: BRASS, rx: 0.22})
    b.ring(0.06, 0.02, -1.0, 1.42, -0.27, {c: TEAL, n: 10})
    b.bar([[-1, 1.36, -0.27], [-1.06, 1.25, -0.28], [-0.95, 1.12, -0.3]], 0.025, {c: TEAL, n: 5})
    b.slab(star(0.16, 0.55), 0.05, -0.6, 1.28, -0.27, {c: '#e63e78', rx: 0.22})
    b.slab(star(0.1, 0.55), 0.08, -0.6, 1.28, -0.28, {c: '#ffc23a', rx: 0.22})
    // folded map with three pawns
    for (let i = 0; i < 4; i++) {
      const x = -0.2 + i * 0.24,
        u = i % 2 ? 0.05 : 0,
        v = i % 2 ? 0 : 0.05
      two(b, [x, 1.02 + u, -0.42], [x + 0.24, 1.02 + v, -0.42], [x + 0.24, 1.02 + v, 0.02], {c: i % 2 ? PAPER2 : PAPER})
      two(b, [x, 1.02 + u, -0.42], [x + 0.24, 1.02 + v, 0.02], [x, 1.02 + u, 0.02], {c: i % 2 ? PAPER2 : PAPER})
    }
    for (const [x, z, c] of [[-0.05, -0.2, RED], [0.3, -0.3, '#ffc23a'], [0.55, -0.1, TEAL]])
      b.lathe([[0.05, 0], [0.03, 0.05], [0.02, 0.1], [0.04, 0.13], [0.001, 0.17]], x, 1.07, z, {c, n: 8})
    // tin with the ink sprite
    b.cyl(0.23, 0.2, 1.35, 1.11, -0.1, {c: [RED2, RED], n: 14})
    b.ring(0.23, 0.015, 1.35, 1.2, -0.1, {c: BRASS, n: 16, rx: PI / 2})
    b.cyl(0.24, 0.05, 1.62, 1.2, 0.2, {c: RED, n: 14, rx: 1.1, rz: -0.3})
    b.lathe([[0.17, 0], [0.19, 0.1], [0.1, 0.24], [0.05, 0.36], [0.001, 0.44]], 1.35, 1.2, -0.1, {c: ['#5a5480', '#c9c2e8'], n: 7})
    for (const s of [-1, 1]) b.box(0.06, 0.03, 0.02, 1.35 + s * 0.06, 1.33, -0.28, {c: '#ff5fc4', glow: true, rz: s * 0.4})
  })
}

// The drawing table by the press shows its back to the street: a sheet that everybody adds something to, and crayons to do it with.
function doodles(b) {
  b.at(17.6, 0.08, 59.08, PI, () => {
    // local x runs west, -z is the street
    b.chamfer(1.42, 0.66, 0.05, 0, 0.33, 0, {c: [TEAL2, TEAL], r: 0.03})
    b.box(1.28, 0.5, 0.012, 0, 0.33, -0.032, {c: [PAPER2, PAPER]})
    const line = (pts, c, r = 0.012) =>
      b.bar(
        pts.map(([u, v]) => [u, 0.33 + v, -0.044]),
        r,
        {c, n: 4, smooth: false},
      )
    line(
      Array.from({length: 22}, (_, i) => {
        const a = i * 0.62,
          q = 0.012 + i * 0.0056
        return [-0.46 + q * cos(a), 0.07 + q * sin(a)]
      }),
      RED,
    )
    inkStar(b, -0.14, 0.44, -0.044, 0.1, '#e8a21c', 0.2)
    line([[-0.58, -0.16], [-0.5, -0.08], [-0.42, -0.17], [-0.34, -0.08], [-0.26, -0.17], [-0.18, -0.08], [-0.1, -0.16]], '#7a48d8')
    // somebody's best friend: three eyes, one hat
    line(
      Array.from({length: 13}, (_, i) => [0.22 + 0.15 * cos((i * tau) / 12), -0.02 + 0.17 * sin((i * tau) / 12)]),
      TEAL2,
    )
    for (const u of [-0.07, 0, 0.07]) b.cyl(0.02, 0.012, 0.22 + u, 0.36 + 0.01 * (u ? 0 : 3), -0.044, {c: INK, n: 8, rx: PI / 2})
    line([[0.15, -0.09], [0.19, -0.12], [0.25, -0.12], [0.29, -0.09]], INK, 0.009)
    line([[0.12, 0.15], [0.22, 0.23], [0.32, 0.15]], RED)
    line([[0.44, -0.2], [0.44, 0.0], [0.5, 0.12], [0.56, 0.0], [0.56, -0.2], [0.44, -0.2]], '#2f7fd0')
    line([[0.5, 0.12], [0.5, 0.2], [0.58, 0.17], [0.5, 0.15]], RED, 0.009)
    // on top: a new sheet, a tin of crayons, three left lying about
    b.box(1.2, 0.012, 0.3, -0.04, 0.675, 0.2, {c: PAPER, ry: 0.03})
    for (const [x, z, a, c] of [[-0.42, 0.16, 0.5, RED], [-0.3, 0.24, -0.3, '#e8a21c'], [0.1, 0.14, 1.2, '#7a48d8']])
      b.cyl(0.016, 0.16, x, 0.697, z, {c, n: 6, rz: PI / 2, ry: a})
    b.cyl(0.06, 0.15, 0.5, 0.75, 0.2, {c: [RED2, RED], n: 12})
    for (let i = 0; i < 6; i++)
      b.bar(
        [
          [0.5 + 0.025 * cos(i * 1.05), 0.72, 0.2 + 0.025 * sin(i * 1.05)],
          [0.5 + 0.06 * cos(i * 1.05), 0.92 + 0.02 * (i % 3), 0.2 + 0.06 * sin(i * 1.05)],
        ],
        0.012,
        {c: [RED, TEAL, '#e8a21c', '#7a48d8', '#2f7fd0', PAPER][i], n: 5},
      )
  })
}

// The paper imp behind the counter: a creased kite for a head, an ink-blot eye, a quiver of brushes.
function imp(b) {
  b.lathe([[0.36, 0], [0.3, 0.3], [0.2, 0.62], [0.1, 0.74]], 0, 0.1, 0, {c: ['#a8a0a0', '#e6dccb'], n: 7})
  b.ring(0.23, 0.03, 0, 0.45, 0, {c: RED, n: 10, rx: PI / 2})
  b.slab([[0, -0.34], [0.38, 0.02], [0.05, 0.44], [-0.36, 0.06]], 0.14, 0, 1.05, -0.08, {c: [PAPER2, PAPER], bevel: 0.02})
  b.bar([[0.05, 1.48, -0.05], [0.0, 1.6, 0], [0.14, 1.74, 0.02], [0.36, 1.72, 0.05]], 0.025, {c: INK, n: 5})
  b.ball(0.1, -0.15, 1.1, -0.19, {c: INK, detail: 0, s: [1, 1, 0.25]})
  for (let i = 0; i < 7; i++) {
    const t = (i * tau) / 7
    b.bar(
      [[-0.15 + 0.06 * cos(t), 1.1 + 0.06 * sin(t), -0.18], [-0.15 + 0.16 * cos(t), 1.1 + 0.16 * sin(t), -0.17]],
      0.01,
      {c: INK, n: 4, smooth: false},
    )
  }
  b.ball(0.04, 0.16, 1.12, -0.19, {c: INK, detail: 0, s: [1, 1, 0.3]})
  b.bar([[-0.04, 0.92, -0.18], [0.08, 0.89, -0.18], [0.2, 0.97, -0.17]], 0.013, {c: INK, n: 4})
  b.bar([[-0.2, 0.66, -0.08], [-0.46, 0.86, -0.3], [-0.6, 1.02, -0.5], [-0.6, 0.9, -0.56]], 0.05, {c: PAPER, n: 6})
  b.bar([[0.2, 0.62, -0.08], [0.42, 0.5, -0.35], [0.4, 0.42, -0.55]], 0.05, {c: PAPER, n: 6})
  b.cyl(0.08, 0.36, 0.2, 0.8, 0.18, {c: BRASS, n: 8, rz: -0.4})
  for (let i = 0; i < 3; i++)
    b.bar([[0.24 + 0.03 * i, 0.95, 0.18], [0.38 + 0.06 * i, 1.25, 0.2 - 0.04 * i]], 0.018, {c: i % 2 ? RED : PAPER2, n: 4, smooth: false})
  b.ball(0.035, -0.6, 0.78, -0.56, {c: INK, s: [1, 1.7, 1], detail: 1})
}

// The brush spirit floats before its mountain, white mask cut by one stroke, robe thinning into ink.
function spirit(b) {
  const G = '#9a93a8',
    G2 = '#4c4660',
    G3 = '#cbc4d4'
  b.bar(
    [[0.55, -1.75, 0.1], [0.2, -1.45, 0.05], [-0.12, -1.05, 0], [-0.1, -0.5, 0], [0, 0.1, 0]],
    t => 0.04 + 0.36 * t * (1.25 - 0.35 * t),
    {c: [INK, G], n: 9, seg: 14},
  )
  b.lathe([[0.4, -0.3], [0.34, 0.1], [0.42, 0.42], [0.26, 0.66], [0.12, 0.74]], 0, 0, 0, {c: [G2, G], n: 9, s: [1, 1, 0.72]})
  b.ring(0.36, 0.045, 0, -0.02, 0, {c: G3, n: 14, rx: PI / 2, s: [1, 0.72, 1]})
  b.box(0.24, 0.3, 0.12, -0.32, -0.16, -0.12, {c: INK, bevel: 0.03})
  b.bar([[0.24, 0.62, -0.24], [-0.02, 0.3, -0.33], [-0.2, 0.02, -0.3]], 0.05, {c: G3, n: 5})
  b.bar([[-0.24, 0.62, -0.24], [0.02, 0.3, -0.32]], 0.05, {c: G3, n: 5})
  b.ball(0.27, 0, 1.02, 0, {c: INK, detail: 1, s: [0.92, 1.15, 1]})
  b.ball(0.24, 0, 1.02, -0.09, {c: '#fbf7ee', detail: 2, s: [0.86, 1.15, 0.86]})
  b.bar(
    [[-0.17, 1.12, -0.27], [0, 1.0, -0.31], [0.18, 0.96, -0.26]],
    t => 0.012 + 0.03 * sin(t * PI),
    {c: INK, n: 5},
  )
  // raised arm and lower arm, wide sleeves
  b.bar(
    [[-0.32, 0.56, 0], [-0.66, 0.72, -0.12], [-0.6, 1.12, -0.3]],
    t => 0.17 - 0.1 * t,
    {c: [G2, G], n: 7},
  )
  b.bar(
    [[0.32, 0.54, 0], [0.7, 0.3, -0.16], [0.58, 0.06, -0.36]],
    t => 0.17 - 0.09 * t,
    {c: [G2, G], n: 7},
  )
  for (const [x, y, z, s] of [[-0.66, 0.62, -0.1, 1], [0.68, 0.22, -0.14, -1]]) {
    two(b, [x - 0.2, y + 0.12, z], [x + 0.2, y + 0.06, z], [x - 0.12 * s, y - 0.72, z + 0.12], {c: G})
    two(b, [x - 0.2, y + 0.12, z], [x - 0.12 * s, y - 0.72, z + 0.12], [x - 0.34 * s, y - 0.5, z + 0.16], {c: G2})
  }
  b.bar([[-0.95, 1.62, -0.34], [0.95, -0.5, -0.42]], 0.062, {c: [PAPER2, PAPER], n: 8, smooth: false})
  for (const t of [0.2, 0.45, 0.7])
    b.ring(0.07, 0.014, -0.95 + 1.9 * t, 1.62 - 2.12 * t, -0.34 - 0.08 * t, {c: PAPER2, n: 8, rx: PI / 2 - 0.7, ry: 0})
  b.bar([[0.95, -0.5, -0.42], [1.06, -0.62, -0.42]], 0.11, {c: BRASS, n: 8, smooth: false})
  b.bar(
    [[1.06, -0.62, -0.42], [1.3, -0.92, -0.44], [1.62, -1.12, -0.46]],
    t => 0.14 * (1 - t * 0.92),
    {c: '#e9e2da', n: 9, seg: 5},
  )
  b.bar(
    [[1.32, -0.93, -0.45], [1.64, -1.13, -0.47]],
    t => 0.13 * (1 - t * 0.9),
    {c: INK, n: 8, seg: 3},
  )
  for (const [x, y, z] of [[-0.6, 1.2, -0.36], [0.56, -0.05, -0.42]]) {
    b.ball(0.085, x, y, z, {c: INK, detail: 1})
  }
}

// The east wall behind the gears: a proof drying in folds, ink in glass over a drip tray, and rollers hung to dry above the
// flat-file cabinet. The Doodlevolt case stands on the cabinet (moved there in plan_north.py).
function inkwall(b) {
  b.at(22.86, 0, 63.75, -PI / 2, () => {
    // local x runs south, -z is the room
    b.box(2.95, 6.9, 0.04, 0, 3.53, 0.0, {c: ['#4a2f6a', '#7a4a92']})
    for (const y of [1.42, 3.9, 5.7]) b.box(2.95, 0.1, 0.09, 0, y, -0.03, {c: WOOD2})
    for (const x of [-1.42, -0.42, 1.42]) b.box(0.1, 6.9, 0.09, x, 3.53, -0.03, {c: WOOD2})
    // cabinet: flat drawers under the case, one not quite shut, and a lower press for blotting paper beside it
    b.chamfer(1.4, 0.45, 0.82, 0.32, 0.315, -0.42, {c: [WOOD, WOOD2], r: 0.03})
    b.chamfer(0.62, 0.56, 0.36, -0.72, 0.37, -0.2, {c: [WOOD, WOOD2], r: 0.03})
    b.box(0.66, 0.045, 0.4, -0.72, 0.67, -0.2, {c: ['#4a1f36', '#8a3a50']})
    for (let j = 0; j < 3; j++) {
      const o = j === 2 ? 0.06 : 0
      b.box(1.28, 0.12, 0.03, 0.32, 0.17 + j * 0.14, -0.84 - o, {c: [TEAL2, TEAL]})
      for (const s of [-0.4, 0.4]) b.box(0.2, 0.04, 0.03, 0.32 + s, 0.18 + j * 0.14, -0.865 - o, {c: PAPER})
      if (o) b.box(1.18, 0.012, 0.1, 0.32, 0.5, -0.83, {c: PAPER})
    }
    for (let j = 0; j < 5; j++) b.box(0.5, 0.05, 0.03, -0.72, 0.2 + j * 0.09, -0.385, {c: j % 2 ? PAPER2 : PAPER})
    b.box(0.52, 0.1, 0.3, -0.72, 0.74, -0.2, {c: PAPER})
    b.slab(star(0.12), 0.02, -0.72, 0.74, -0.36, {c: RED})
    // rollers, still wet
    for (const s of [-0.36, 0.98]) b.chamfer(0.08, 0.98, 0.1, s, 1.86, -0.09, {c: [WOOD, WOOD2], r: 0.02})
    ;[[RED2, RED], [TEAL2, TEAL], ['#c9822a', '#ffc23a']].forEach((c, i) => {
      const y = 1.55 + i * 0.3
      b.cyl(0.1, 0.98, 0.31, y, -0.24, {c, n: 12, rz: PI / 2})
      for (const s of [-1, 1]) {
        b.cyl(0.035, 0.16, 0.31 + s * 0.56, y, -0.24, {c: PAPER2, n: 8, rz: PI / 2})
        b.bar([[0.31 + s * 0.62, y, -0.24], [0.31 + s * 0.67, y + 0.05, -0.14]], 0.022, {c: BRASS, n: 5, smooth: false})
      }
      for (let k = 0; k < 3; k++) {
        const x = 0.0 + k * 0.27 + 0.09 * i
        b.bar(
          [[x, y - 0.09, -0.27], [x + 0.01, y - 0.13 - 0.03 * ((k + i) % 3), -0.28]],
          t => 0.016 + 0.012 * t,
          {c: c[1], n: 5, seg: 2},
        )
      }
    })
    // three jars, a tap under each, one pipe that feeds them all
    b.bar([[-1.3, 4.05, -0.12], [-1.3, 3.1, -0.12], [-1.2, 2.92, -0.16], [-0.55, 2.92, -0.16]], 0.045, {c: [BRASS2, BRASS], n: 7})
    ;[RED, TEAL, '#7a48d8'].forEach((c, i) => {
      const x = -1.2 + i * 0.3,
        y = 1.95
      b.bar([[x, 2.92, -0.16], [x, 2.5, -0.2]], 0.026, {c: BRASS, n: 6, smooth: false})
      b.cyl(0.12, 0.05, x, 2.48, -0.2, {c: [BRASS2, BRASS], n: 12})
      b.cyl(0.115, 0.38 - 0.09 * i, x, 2.05 + (0.38 - 0.09 * i) / 2, -0.2, {c, n: 12, glow: true})
      b.cyl(0.118, 0.09 * i + 0.03, x, 2.43 - (0.09 * i) / 2, -0.2, {c: '#e8dcf0', n: 12})
      b.cyl(0.13, 0.06, x, 2.02, -0.2, {c: [BRASS2, BRASS], n: 12})
      b.bar([[x, 2.0, -0.2], [x, 1.8, -0.2], [x, 1.74, -0.28]], 0.024, {c: BRASS, n: 6})
      b.box(0.12, 0.025, 0.025, x, 1.88, -0.25, {c: RED})
      b.ball(0.022, x, 1.66, -0.285, {c, detail: 1, s: [1, 1.6, 1]})
    })
    b.chamfer(0.98, 0.08, 0.3, -0.9, 1.44, -0.24, {c: [BRASS2, BRASS], r: 0.02})
    b.box(0.88, 0.02, 0.22, -0.9, 1.482, -0.24, {c: INK})
    // the proof: folds of paper under the roof beam, one print to a fold
    const N = 9,
      W = 0.42,
      X = -0.88,
      at = i => [-0.1 - (i % 2 ? 0.3 : 0.04), 6.75 - i * 0.4]
    b.bar([[X - W - 0.1, 6.78, -0.14], [X + W + 0.1, 6.78, -0.14]], 0.04, {c: [BRASS2, BRASS], n: 7, smooth: false})
    for (let i = 0; i < N; i++) {
      const [z0, y0] = at(i),
        [z1, y1] = at(i + 1),
        c = i % 2 ? mix(PAPER, '#c98a4a', 0.3) : PAPER,
        q = (u, v) => [X + u * W, y0 + (y1 - y0) * v, z0 + (z1 - z0) * v - 0.012]
      two(b, [X - W, y0, z0], [X + W, y0, z0], [X + W, y1, z1], {c})
      two(b, [X - W, y0, z0], [X + W, y1, z1], [X - W, y1, z1], {c})
      if (i % 2 === 0) {
        const S = star(0.42).map(([u, v]) => q(u * 1.0, 0.5 - v))
        b.bar(S, 0.02, {c: RED, closed: true, n: 4, smooth: false})
      } else
        for (let k = 0; k < 3; k++)
          b.bar(
            [-0.7, -0.3, 0.15, 0.6].map(s => q(s, 0.28 + k * 0.2 + 0.09 * sin(s * 6))),
            0.018,
            {c: TEAL, n: 4, smooth: false},
          )
    }
  })
}

export function buildPrintShop() {
  hero('Ink Arcade · drawing table', 'shell0', doodles)
  hero('Ink Arcade · ink wall', 'shell0', inkwall)
  hero('Ink Arcade · press', 'shell0', press)
  hero('Ink Arcade · ribbon', 'lid0', ribbon)
  hero('Ink Arcade · paper mountain', 'shell0', mountain)
  hero('Ink Arcade · timber', 'lid0', frame)
  hero('Ink Arcade · counter', 'shell0', counter)
  const A = mover('Ink Arcade · upper drum', 'shell0', 21.92, 4.62, 59.92, 0, drum(1)),
    B = mover('Ink Arcade · lower drum', 'shell0', 21.92, 3.15, 59.92, 0, drum(-1)),
    g1 = mover('Ink Arcade · gear', 'shell0', 22.35, 4.4, 62.75, 0, gear(0.95, 16)),
    g2 = mover('Ink Arcade · pinion', 'shell0', 22.35, 2.95, 63.2, 0, gear(0.55, 9))
  const K = mover('Ink Arcade · brush spirit', 'shell0', 20.9, 5.0, 63.6, 0.5, spirit),
    I = mover('Ink Arcade · paper imp', 'shell0', 18.9, 0.5, 62.95, 0, imp)
  every(t => {
    A.rotation.z = t * 0.16
    B.rotation.z = -t * 0.16
    g1.rotation.x = t * 0.2
    g2.rotation.x = 0.17 - (t * 0.2 * 16) / 9
    K.position.y = 5.0 + 0.12 * Math.sin(t * 0.9)
    K.rotation.z = 0.05 * Math.sin(t * 0.7)
    I.rotation.z = 0.04 * Math.sin(t * 1.9)
  })
}
