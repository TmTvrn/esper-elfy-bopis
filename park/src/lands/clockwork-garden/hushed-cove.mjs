// Hushed Cove: a low room by the goo portholes. A cloth of night sky overhead, a long padded seat under the round windows,
// a moon rug, floor cushions, books, and a crescent niche on the end wall. Nothing in here flashes.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const CREAM = '#fff0cc',
  WARM = '#ffdc98',
  WINE = '#8f2742',
  TEAL = '#1f5a52',
  DEEP = '#143a3c',
  PLUM = '#4b2f6b',
  LILAC = '#a48bdc'
const rnd = i => {
  const s = sin(i * 91.7 + 1.3) * 43758.5
  return s - Math.floor(s)
}

export function buildHushedCove() {
  setLandMetal('clock')
  gatherStillModel('Hushed Cove', 'props1', b => {
    const x0 = -30.5,
      x1 = -24.9,
      z0 = 25.12,
      z1 = 34.7,
      Y = TOP + 3.62
    // ceiling: eight sagging strips of cloth between brass battens, with sewn stars
    const N = 8,
      M = 8,
      dz = (z1 - z0) / N
    for (let i = 0; i < N; i++) {
      const a = z0 + dz * i,
        q = (u, v) => [x0 + (x1 - x0) * u, Y - 0.17 * sin(PI * v) - 0.05 * sin(PI * u), a + dz * v],
        c = i % 2 ? ['#2a2a5c', '#3a3a78'] : ['#1f4a56', '#2f6a72']
      for (let j = 0; j < M; j++)
        for (let k = 0; k < 4; k++) {
          const A = q(j / M, k / 4),
            B = q((j + 1) / M, k / 4),
            C = q((j + 1) / M, (k + 1) / 4),
            D = q(j / M, (k + 1) / 4),
            t = mix(c[0], c[1], k / 3)
          b.tri(A, B, C, {c: t})
          b.tri(A, C, D, {c: t})
          b.tri(A, C, B, {c: t})
          b.tri(A, D, C, {c: t})
        }
      b.box(x1 - x0, 0.05, 0.06, (x0 + x1) / 2, Y - 0.03, a, {c: BR})
      for (let j = 0; j < 5; j++) {
        const u = 0.1 + 0.8 * rnd(i * 7 + j),
          v = 0.2 + 0.6 * rnd(i * 11 + j + 3),
          p = q(u, v)
        b.ball(0.022 + 0.02 * rnd(i + j), p[0], p[1] - 0.02, p[2], {c: j % 2 ? WARM : CREAM, glow: true, detail: 0})
      }
    }
    // moon rug: rings of cloth, a crescent and stars, a fringe
    const [cx, cz] = [-27.5, 29.8],
      disc = (x, z, r, y, c, n = 36) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * tau,
            d = ((i + 1) / n) * tau
          b.tri([x, y, z], [x + r * cos(d), y, z + r * sin(d)], [x + r * cos(a), y, z + r * sin(a)], {c})
          b.tri([x, y, z], [x + r * cos(a), y, z + r * sin(a)], [x + r * cos(d), y, z + r * sin(d)], {c})
        }
      }
    disc(cx, cz, 1.75, TOP + 0.012, BR)
    disc(cx, cz, 1.66, TOP + 0.016, PLUM)
    disc(cx, cz, 1.3, TOP + 0.02, BR)
    disc(cx, cz, 1.25, TOP + 0.024, '#24305e')
    disc(cx - 0.1, cz, 0.72, TOP + 0.028, '#f3d48c')
    disc(cx + 0.18, cz + 0.1, 0.62, TOP + 0.032, '#24305e')
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * tau
      disc(cx + 1.47 * cos(a), cz + 1.47 * sin(a), i % 2 ? 0.07 : 0.11, TOP + 0.02, i % 2 ? CREAM : LILAC, 5)
    }
    for (let i = 0; i < 5; i++)
      disc(cx + 0.3 + 0.55 * rnd(i + 2) * (i % 2 ? 1 : 0.4), cz - 0.7 + 1.4 * rnd(i + 30), 0.05, TOP + 0.036, CREAM, 4)
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * tau
      b.bar(
        [[cx + 1.74 * cos(a), TOP + 0.012, cz + 1.74 * sin(a)], [cx + 1.88 * cos(a), TOP + 0.01, cz + 1.88 * sin(a)]],
        0.012,
        {c: CREAM, n: 3},
      )
    }
    // long seat under the portholes, in padded bays, with cushions and a shelf of books below
    b.box(0.56, 0.12, 7.6, -30.42, TOP + 0.06, 29.9, {c: BR2})
    b.box(0.5, 0.26, 7.6, -30.42, TOP + 0.24, 29.9, {c: [DEEP, TEAL]})
    for (let i = 0; i < 8; i++) {
      const z = 26.58 + i * 0.95
      b.chamfer(0.6, 0.15, 0.92, -30.4, TOP + 0.44, z, {c: i % 2 ? [PLUM, '#6d4a96'] : [TEAL, '#2f7a6c'], r: 0.05})
      b.box(0.03, 0.17, 0.7, -30.155, TOP + 0.24, z, {c: '#0d2426'})
      for (let k = 0; k < 5; k++)
        if (rnd(i * 5 + k) > 0.2)
          b.box(0.035, 0.1 + 0.05 * rnd(i + k * 3), 0.07 + 0.03 * rnd(k + i), -30.14, TOP + 0.2, z - 0.26 + k * 0.125, {
            c: ['#d2573a', BR, LILAC, '#56d6b4', CREAM][(i + k) % 5],
          })
    }
    for (const z of [26.05, 33.75])
      b.lathe([[0.1, 0], [0.07, 0.1], [0.08, 0.5], [0.12, 0.62], [0.05, 0.72], [0, 0.78]], -30.3, TOP, z, {n: 8, c: [BR2, BR]})
    for (const [z, c, r] of [
      [27.1, '#e0688a', 0.3],
      [27.5, BR, -0.2],
      [30.6, '#56d6b4', 0.2],
      [32.9, LILAC, -0.3],
      [33.3, '#e0688a', 0.15],
    ])
      b.chamfer(0.13, 0.36, 0.4, -30.45, TOP + 0.7, z, {c: [mix(c, '#1a1030', 0.3), c], r: 0.06, rz: -0.2, rx: r * 0.5})
    // settee on the south wall, scalloped back
    for (let i = 0; i < 4; i++) {
      const x = -29.1 + i * 0.76
      b.chamfer(0.74, 0.17, 0.62, x, TOP + 0.42, 25.52, {c: [WINE, '#c9486a'], r: 0.05})
      b.lathe(
        [[0, 0], [0.36, 0], [0.38, 0.42], [0.3, 0.6], [0, 0.68]],
        x,
        TOP + 0.42,
        25.26,
        {n: 10, c: [mix(WINE, '#1a1030', 0.2), '#c9486a'], s: [1, 1, 0.3]},
      )
      b.ball(0.03, x, TOP + 0.78, 25.38, {c: BR, detail: 0})
    }
    b.box(3.06, 0.32, 0.56, -27.96, TOP + 0.18, 25.5, {c: [BR2, '#3a2030']})
    for (const x of [-29.56, -26.36])
      b.lathe([[0.1, 0], [0.07, 0.12], [0.09, 0.6], [0.13, 0.66], [0.02, 0.76]], x, TOP, 25.62, {n: 8, c: [BR2, BR]})
    // floor cushions, one with an open book
    for (const [x, z, c, s] of [[-26.0, 28.2, '#e0688a', 1], [-25.75, 29.6, '#56d6b4', 0.9], [-26.35, 31.3, BR, 1.05]]) {
      b.lathe(
        [[0.0, 0], [0.3, 0.0], [0.38, 0.1], [0.36, 0.2], [0.2, 0.27], [0, 0.28]],
        x,
        TOP + 0.01,
        z,
        {n: 12, c: [mix(c, '#1a1030', 0.45), c], s: [s, s, s]},
      )
      b.ball(0.035, x, TOP + 0.29 * s, z, {c: CREAM, detail: 0})
    }
    for (const s of [-1, 1]) b.box(0.2, 0.02, 0.28, -26.35 + s * 0.1, TOP + 0.335, 31.3, {c: CREAM, rz: s * 0.16})
    // end wall: a padded arch with a crescent lamp and hanging stars
    b.at(-29.45, TOP, 34.72, 0, () => {
      b.box(2.7, 0.18, 0.1, 0, 0.09, -0.03, {c: BR2})
      b.box(2.7, 0.06, 0.12, 0, 0.98, -0.04, {c: BR})
      for (let i = 0; i < 6; i++)
        b.chamfer(0.42, 0.76, 0.08, -1.1 + i * 0.44, 0.58, -0.03, {c: i % 2 ? [DEEP, TEAL] : [PLUM, '#6d4a96'], r: 0.03})
      b.slab(
        [[-1.0, 1.05], [1.0, 1.05], [1.0, 2.1], [0.82, 2.62], [0.45, 2.95], [0, 3.1], [-0.45, 2.95], [-0.82, 2.62], [-1.0, 2.1]],
        0.05,
        0,
        0,
        -0.03,
        {c: ['#1b2450', '#3a4a8c']},
      )
      b.bar(
        [
          [-1.0, 1.02, -0.07],
          [-1.0, 2.1, -0.07],
          [-0.82, 2.62, -0.07],
          [-0.45, 2.95, -0.07],
          [0, 3.1, -0.07],
          [0.45, 2.95, -0.07],
          [0.82, 2.62, -0.07],
          [1.0, 2.1, -0.07],
          [1.0, 1.02, -0.07],
        ],
        0.04,
        {c: BR, n: 6},
      )
      const o = [],
        p = []
      for (let i = 0; i <= 12; i++) {
        const a = 0.65 + (i / 12) * (tau - 1.3)
        o.push([0.48 * cos(a), 2.0 + 0.48 * sin(a)])
        p.unshift([0.17 + 0.36 * cos(0.95 + (i / 12) * (tau - 1.9)), 2.0 + 0.36 * sin(0.95 + (i / 12) * (tau - 1.9))])
      }
      b.slab([...o, ...p], 0.07, 0, 0, -0.1, {c: WARM, glow: true})
      for (let i = 0; i < 6; i++) {
        const x = -0.78 + i * 0.31,
          y = 1.35 + 0.28 * rnd(i + 5)
        b.bar([[x, 2.55, -0.08], [x, y, -0.08]], 0.005, {c: BR, n: 3})
        b.ball(0.04, x, y, -0.08, {c: i % 2 ? CREAM : '#9fe8ff', glow: true, detail: 0})
      }
    })
    // a trailing plant in a hanging bowl at the way in
    b.bar([[-25.5, Y, 33.9], [-25.5, TOP + 2.5, 33.9]], 0.01, {c: BR, n: 4})
    b.lathe([[0, 0], [0.2, 0.06], [0.26, 0.22], [0.22, 0.22]], -25.5, TOP + 2.28, 33.9, {n: 10, c: [BR2, BR]})
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        r = 0.24 + 0.1 * rnd(i),
        h = 0.3 + 0.6 * rnd(i + 4)
      b.bar(
        [
          [-25.5 + 0.1 * cos(a), TOP + 2.5, 33.9 + 0.1 * sin(a)],
          [-25.5 + r * cos(a), TOP + 2.5, 33.9 + r * sin(a)],
          [-25.5 + (r + 0.06) * cos(a), TOP + 2.45 - h, 33.9 + (r + 0.06) * sin(a)],
        ],
        t => 0.022 * (1 - t * 0.6),
        {c: i % 2 ? '#47a67c' : '#86c95d', n: 4},
      )
      b.ball(0.045, -25.5 + (r + 0.06) * cos(a), TOP + 2.42 - h, 33.9 + (r + 0.06) * sin(a), {c: i % 3 ? '#86c95d' : '#ffb4d0', detail: 0})
    }
  })
}
