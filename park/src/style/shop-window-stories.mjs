// The stories themselves, land by land.
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {
  INK,
  flat,
  starP,
  disc,
  gearP,
  moonP,
  hill,
  frame,
  sky,
  halo,
  rays,
  stars,
  pip,
  leafP,
  parcel,
  stamp,
  CREAM,
  rnd,
} from './shop-window-paper.mjs'

/** By land, the stories its windows tell. Each draws into builder b for a window w of the size given by the wall. */
export const STORY = {}
const S = STORY
const deco =
  n =>
  (u, h = 0.12) =>
    h * (1 + Math.floor((1 - Math.abs(((((u * n) % 1) + 1) % 1) - 0.5) * 2) * 3) / 2)
S.star = [
  // the parcel balloon is losing its stamps; next time it hangs lower and the clerk clings on below
  (b, w, k) => {
    const {hw, y0, move} = w,
      [A, B] = [['#ff6f4f', '#fff0cf'], ['#8a5ae0', '#ffd24a']][k % 2],
      cx = -0.06
    sky(b, w, '#3fc4b4', '#0d4a54')
    halo(b, cx, y0 + 1.22, 0.92, ['#1f7f83', '#49b9a8', '#ffe39a'])
    rays(b, cx, y0 + 1.22, 0.62, 1.5, 12, '#3aa79c')
    stars(b, w, 7, CREAM, 3, 0.6)
    hill(b, w, -0.085, u => 0.34 + 0.1 * Math.abs(sin(u * 5 + 1)), ['#157a80', '#2f9b98'])
    hill(b, w, -0.115, u => 0.1 + deco(5)(u, 0.13), ['#0c4650', '#157a80'])
    hill(b, w, -0.245, u => 0.07 + 0.03 * Math.abs(sin(u * 9)), '#08333c')
    frame(b, w, t => 0.05 + 0.035 * Math.floor(3 * Math.abs(((t * 3) % 1) - 0.5) * 2), '#08333c')
    const balloon = q => {
      q.at(
        0,
        0,
        0,
        k ? 0.0 : 0,
        () => {
          for (let i = 0; i < 12; i++)
            q.lathe(
              [[0.06, -0.5], [0.2, -0.4], [0.42, -0.05], [0.44, 0.16], [0.32, 0.38], [0.05, 0.48]],
              0,
              0,
              0,
              {n: 1, arc: (tau / 12) * 1.03, ry: (i * tau) / 12, c: i % 2 ? [mix(A, INK, 0.25), A] : [mix(B, '#c98a4a', 0.35), B]},
            )
          q.slab(starP(0.17), 0.03, 0, 0.1, -0.44, {c: ['#ff9a2e', '#ffe07a']})
          q.ring(0.21, 0.03, 0, -0.42, 0, {c: '#ccd5e8', rx: PI / 2, n: 14, m: 5})
          for (const s of [-1, 1])
            for (const z of [-0.12, 0.1])
              q.bar([[s * 0.18, -0.42, z], [s * 0.15, -0.8, z]], 0.012, {c: CREAM, n: 3, seg: 1})
          q.box(0.4, 0.27, 0.34, 0, -0.93, 0, {c: ['#9a5a2c', '#e0a05a'], bevel: 0.02})
          q.box(0.05, 0.28, 0.35, 0, -0.93, 0, {c: '#ff5f7a'})
          q.box(0.41, 0.04, 0.35, 0, -0.95, 0, {c: '#ff5f7a'})
        },
        [1, 1, 0.42],
      )
      if (k % 2)
        pip(q, 0.02, -1.4, 0.4, {a: '#ffb53f', d: '#ff6f8f', crest: 'cap', z: 0, hands: [[-0.16, 1.0], [0.2, 1.02]]})
      else
        pip(q, 0.0, -0.84, 0.36, {a: '#a878ff', d: '#ffd24a', crest: 'cap', z: 0.02, sit: true, hands: [[-0.32, 0.5], [0.5, 0.12]]})
    }
    const yy = y0 + (k % 2 ? 1.46 : 1.32)
    move
      ? move(cx, yy, -0.165, balloon, (o, t) => {
          o.position.y += 0.025 * sin(t * 0.6)
          o.rotation.z = 0.03 * sin(t * 0.43)
        })
      : b.at(cx, yy, -0.165, 0, () => balloon(b))
    const C = ['#ff5f7a', '#4cb6ff', '#ffb53f', '#5fd38a', '#b46bff']
    for (let i = 0; i < 9; i++) {
      const t = i / 8
      stamp(
        b,
        0.3 + 0.32 * t + 0.1 * sin(i * 2.3),
        y0 + 1.0 - 0.8 * t + 0.08 * rnd(i),
        1.4 * sin(i * 1.9),
        C[i % 5],
        -0.2 - 0.02 * (i % 3),
        1 + 0.25 * (i % 2),
      )
    }
    for (let i = 0; i < (k % 2 ? 9 : 5); i++)
      stamp(b, hw * 0.5 + 0.13 * (i % 4) - 0.12, y0 + 0.13 + 0.045 * (i >> 2), rnd(i + 4) * 3, C[(i + 2) % 5], -0.225)
    parcel(b, -hw * 0.66, y0 + 0.17, 0.26, 0.22, -0.18, '#e8b06a', '#4cb6ff')
    parcel(b, -hw * 0.6, y0 + 0.35, 0.17, 0.14, -0.18, '#ff9fb4', '#fff0cf', 0.1)
  },
  // one letter, much too big, and three who carry it up the stairs
  (b, w) => {
    const {y0, hw} = w,
      Y = y0 + 1.2
    sky(b, w, '#ffb978', '#8a2f6a')
    halo(b, 0, Y, 0.95, ['#a8447a', '#e2707a', '#ffc07a', '#ffe39a'])
    rays(b, 0, Y, 0.95, 1.7, 14, '#c0567c')
    stars(b, w, 6, CREAM, 11, 0.6)
    hill(b, w, -0.1, u => 0.2 + deco(3)(u, 0.2), ['#5a2a66', '#8a3f7c'])
    frame(b, w, t => 0.05 + 0.03 * (Math.floor(t * 9) % 3), '#3a1a4a')
    for (let i = 0; i < 4; i++)
      b.box(2 * hw * (1 - 0.0 * i), 0.09, 0.17 - 0.035 * i, 0, y0 + 0.045 + 0.08 * i, -0.18 + 0.018 * i, {c: i % 2 ? '#157a80' : '#4db3b0'})
    b.at(0, Y, -0.18, 0, () => {
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++)
          b.slab(
            [[0, -0.05], [0.5 - 0.07 * i, 0.02], [0.56 - 0.08 * i, 0.09], [0.44 - 0.06 * i, 0.1], [0, 0.07]].map(([x, y]) => [s * x, y]),
            0.02,
            s * 0.5,
            0.2 - 0.1 * i,
            0.05 - 0.012 * i,
            {c: i % 2 ? '#4db3b0' : '#ccfff0', rz: s * (0.62 - 0.24 * i)},
          )
      b.box(1.12, 0.74, 0.07, 0, 0, 0, {c: ['#f0c890', '#fff4dc'], bevel: 0.015})
      b.tri([-0.55, 0.36, -0.04], [0, -0.06, -0.055], [0.55, 0.36, -0.04], {c: '#ff8f6a'})
      for (const s of [-1, 1])
        b.bar([[s * 0.54, -0.35, -0.04], [s * 0.12, 0.02, -0.042]], 0.01, {c: '#c98a5a', n: 3, seg: 1})
      b.slab(starP(0.16), 0.04, 0, -0.04, -0.075, {c: ['#c9304a', '#ff6f7a']})
      b.ball(0.05, 0, -0.04, -0.1, {c: '#ffd24a', gem: true})
      stamp(b, 0.42, 0.2, 0.08, '#5f6fe0', -0.05, 1.7)
      for (let i = 0; i < 3; i++) b.box(0.3 - 0.06 * i, 0.022, 0.006, -0.3 + 0.03 * i * -1, -0.12 - 0.06 * i, -0.04, {c: '#8a5a7a'})
    })
    pip(b, -0.44, y0 + 0.3, 0.57, {a: '#5fd38a', d: '#ffd24a', crest: 'stalk', hands: [[-0.2, 0.98], [0.24, 0.98]]})
    pip(b, 0, y0 + 0.3, 0.51, {a: '#ff8a5a', d: '#5ff0e0', eyes: 1, crest: 'cap', hands: [[-0.3, 1.09], [0.3, 1.09]]})
    pip(b, 0.44, y0 + 0.3, 0.555, {a: '#8f7af0', d: '#ff8fc0', crest: 'fan', eyes: 3, hands: [[-0.24, 1], [0.2, 1]]})
  },
  // the night sorter has eight arms and still not enough
  (b, w) => {
    const {y0, hw} = w,
      Y = y0 + 1.0
    sky(b, w, '#4a3aa8', '#1a1650')
    stars(b, w, 8, '#ffe39a', 21, 0.7)
    halo(b, 0, Y, 0.98, ['#2f2a7a', '#5f56c8', '#ffd98a'])
    frame(b, w, t => 0.05 + 0.035 * Math.abs(sin(t * 14)), '#120f3a')
    hill(b, w, -0.245, u => 0.09, '#120f3a')
    const C = ['#ff7a5a', '#ffd24a', '#5fd3a0', '#4cb6ff', '#ff8fc0']
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * tau) / 8,
        x = 0.78 * cos(a),
        y = Y + 0.02 + 0.78 * sin(a)
      b.box(0.3, 0.26, 0.05, x, y, -0.1, {c: ['#0c4d56', '#1f8a8c'], rz: 0})
      b.box(0.23, 0.19, 0.02, x, y, -0.13, {c: '#0a2230'})
      for (let j = 0; j < 2; j++) b.box(0.17, 0.02, 0.02, x, y - 0.06 + 0.05 * j, -0.145, {c: j ? CREAM : C[(i + j) % 5]})
      const A = a + 0.05 * sin(i * 3),
        ex = 0.58 * cos(A),
        ey = 0.58 * sin(A)
      b.bar(
        [[0.2 * cos(a), Y - 0.05 + 0.16 * sin(a), -0.17], [0.42 * cos(a + 0.35), Y + 0.42 * sin(a + 0.35), -0.2], [ex, Y + ey, -0.215]],
        t => 0.05 * (1 - t) + 0.024,
        {c: ['#d0508f', '#ff9fc8'], n: 5, seg: 6},
      )
      b.ball(0.045, ex, Y + ey, -0.215, {c: '#5ff0e0', detail: 0})
      if (i % 2) parcel(b, ex * 1.12, Y + ey * 1.14, 0.15, 0.12, -0.215, C[i % 5], CREAM, 0.3 * sin(i))
      else {
        b.box(0.2, 0.13, 0.012, ex * 1.1, Y + ey * 1.16, -0.235, {c: '#fff4dc', rz: 0.3 * cos(i * 2)})
        b.ball(0.022, ex * 1.1, Y + ey * 1.16, -0.245, {c: C[(i >> 1) % 5], gem: true})
      }
    }
    b.at(0, Y - 0.14, -0.17, 0, () => {
      b.lathe(
        [[0.14, -0.3], [0.3, -0.18], [0.3, 0.08], [0.2, 0.26], [0.03, 0.36]],
        0,
        0,
        0,
        {n: 10, c: ['#a02f78', '#ff8fc0'], s: [1, 1, 0.45]},
      )
      for (const [x, y, r] of [[-0.14, 0.1, 0.075], [0.14, 0.1, 0.075], [0, 0.18, 0.095]]) {
        b.cyl(r, 0.03, x, y, -0.13, {c: '#ffffff', n: 9, rx: PI / 2})
        b.cyl(r * 0.5, 0.02, x + 0.012, y - 0.01, -0.15, {c: INK, n: 7, rx: PI / 2})
      }
      b.bar([[-0.09, -0.05, -0.135], [0, -0.09, -0.142], [0.09, -0.05, -0.135]], 0.014, {c: INK, n: 3, seg: 3})
      b.slab([[-0.22, 0], [0.22, 0], [0.18, 0.1], [-0.18, 0.1]], 0.12, 0, 0.3, -0.04, {c: ['#0c4d56', '#2fa5a5']})
      b.slab(starP(0.07), 0.03, 0, 0.36, -0.12, {c: '#ffd24a'})
    })
    parcel(b, -hw * 0.62, y0 + 0.16, 0.3, 0.2, -0.2, '#e8b06a', '#ff5f7a')
    parcel(b, hw * 0.62, y0 + 0.18, 0.24, 0.24, -0.2, '#5fb8d8', '#ffd24a')
    parcel(b, hw * 0.35, y0 + 0.14, 0.18, 0.14, -0.21, '#ff9f6a', '#fff0cf')
  },
]
S.tide = [
  // a wave stands up and a very small boat rides it; next time the boat has left the water
  (b, w, k) => {
    const {y0, hw, move} = w,
      m = k % 2 ? -1 : 1
    sky(b, w, k % 2 ? '#ffc27a' : '#7fe0e0', k % 2 ? '#c04a8a' : '#3a4fb0')
    halo(b, m * 0.42, y0 + 0.6, 0.34, k % 2 ? ['#e8688a', '#ffd98a'] : ['#8fd8e8', '#fff0cf'])
    hill(b, w, -0.085, u => 0.24 + 0.05 * sin(u * 8), ['#2a6fa8', '#4aa0c8'])
    frame(b, w, t => 0.04 + 0.025 * sin(t * 16) ** 2, '#2f2350')
    b.at(
      0,
      y0,
      -0.15,
      0,
      () => {
        const W = [
          [-0.8, -0.02],
          [-0.42, 0.12],
          [-0.14, 0.38],
          [0.08, 0.66],
          [0.32, 0.78],
          [0.56, 0.68],
          [0.6, 0.48],
          [0.46, 0.36],
          [0.32, 0.44],
          [0.38, 0.55],
        ]
        for (let j = 0; j < 4; j++) {
          const q = 1 - 0.17 * j
          b.bar(
            W.slice(0, j > 2 ? 8 : 10).map(([x, y]) => [
              m * (0.4 + (x - 0.4) * q),
              0.52 + (y - 0.52) * q - 0.05 * j * (x < 0 ? 1 : 0),
              -0.024 * j,
            ]),
            t => (0.13 - 0.02 * j) * (1 - t * 0.72),
            {c: [['#14607a', '#1f98a8'], ['#1f98a8', '#4fd0c8'], ['#4fd0c8', '#a8f4e4'], ['#d8fff4', '#ffffff']][j], n: 5, seg: 14},
          )
        }
      },
      [1, 1, 0.8],
    )
    for (let i = 0; i < 9; i++)
      b.ball(0.024 + 0.02 * rnd(i), m * (0.3 + 0.42 * rnd(i + 3)), y0 + 0.2 + 0.18 * rnd(i + 8), -0.2, {c: '#ffffff', detail: 0})
    const boat = q => {
      q.at(0, 0, 0, 0, () => {
        q.slab([[-0.24, 0.1], [0.24, 0.1], [0.15, -0.05], [-0.13, -0.05]], 0.13, 0, 0, 0, {c: ['#c9442f', '#ff8a5a']})
        q.box(0.02, 0.42, 0.02, 0.02, 0.3, 0, {c: '#e0a34a'})
        q.slab([[0, 0], [0.22, 0.05], [0, 0.36]], 0.014, 0.035, 0.14, 0, {c: ['#ffd27a', '#fff4dc']})
        q.slab([[0, 0], [0, 0.26], [-0.14, 0.03]], 0.014, 0.005, 0.16, 0, {c: '#ff8fb0'})
      })
      pip(q, -0.12, 0.04, 0.2, {a: '#b46bff', d: '#ffd24a', crest: 'curl', z: -0.05, sit: true})
    }
    const bx = -m * (k % 2 ? 0.3 : 0.46),
      by = y0 + (k % 2 ? 0.6 : 0.36)
    move
      ? move(bx, by, -0.18, boat, (o, t) => {
          o.rotation.z = 0.1 + 0.09 * sin(t * 0.7)
          o.position.y += 0.015 * sin(t * 0.9)
        })
      : b.at(bx, by, -0.18, 0, () => b.at(0, 0, 0, 0, () => boat(b)))
    hill(b, w, -0.235, u => 0.13 + 0.035 * sin(u * 11 + (k ? 2 : 0)), ['#14506e', '#1f7f9a'], '#a8f4e4')
    if (k % 2) for (let i = 0; i < 5; i++) b.ball(0.02, bx - 0.18 + 0.09 * i, by - 0.12 - 0.03 * (i % 2), -0.2, {c: '#d8fff4', gem: true})
  },
  // the moon sits in a boat and has a star on the line
  (b, w) => {
    const {y0, hw} = w
    sky(b, w, '#8a6ae0', '#231a55')
    stars(b, w, 10, '#ffe8b0', 5, 0.45)
    halo(b, -0.2, y0 + 0.5, 0.44, ['#5a45b0', '#8f78e0', '#ffcf9a'])
    frame(b, w, t => 0.04 + 0.025 * Math.abs(sin(t * 11)), '#1c1440')
    hill(b, w, -0.09, u => 0.2 + 0.03 * sin(u * 9), ['#2f4fa8', '#5a80d8'])
    b.at(-0.24, y0 + 0.24, -0.16, 0, () => {
      b.slab([[-0.42, 0.1], [0.42, 0.16], [0.26, -0.08], [-0.26, -0.08]], 0.15, 0, 0, 0, {c: ['#1c6a70', '#4fd0b8']})
      b.box(0.75, 0.025, 0.16, 0, 0.1, 0, {c: '#e0a34a', rz: 0.07})
      b.slab(moonP(0.31, 12), 0.07, 0.02, 0.32, 0, {c: ['#ffb45a', '#fff0b8'], rz: 0.18, bevel: 0.015})
      b.bar([[-0.2, 0.36, -0.06], [-0.16, 0.33, -0.065], [-0.11, 0.35, -0.06]], 0.012, {c: '#8a3f2f', n: 3, seg: 3})
      b.ball(0.045, -0.12, 0.25, -0.05, {c: '#ff8a6a', detail: 0, s: [1, 1, 0.3]})
      b.bar(
        [[0.0, 0.2, -0.05], [0.24, 0.42, -0.06], [0.62, 0.62, -0.04]],
        t => 0.016 * (1 - t) + 0.007,
        {c: '#e0a34a', n: 4, seg: 5},
      )
      b.bar([[0.0, 0.18, -0.05], [0.12, 0.25, -0.06], [0.2, 0.36, -0.06]], 0.028, {c: '#ffd27a', n: 4, seg: 3})
      b.bar([[0.62, 0.62, -0.04], [0.67, 0.3, -0.04], [0.68, 0.1, -0.04]], 0.005, {c: CREAM, n: 3, seg: 2})
    })
    b.slab(starP(0.16, 5, 0.48), 0.06, 0.45, y0 + 0.3, -0.18, {c: ['#ff9a2e', '#fff0a0'], glow: true, rz: 0.25})
    for (const s of [-1, 1]) b.ball(0.018, 0.43 + s * 0.04, y0 + 0.32, -0.216, {c: INK, gem: true})
    for (let i = 0; i < 3; i++)
      b.ring(0.16 + 0.09 * i, 0.012, 0.46, y0 + 0.19, -0.17, {c: i ? '#7fa8f0' : '#fff0cf', rx: PI / 2 - 0.35, n: 14, m: 3, s: [1, 1, 1]})
    hill(b, w, -0.235, u => 0.12 + 0.03 * sin(u * 12 + 1), ['#1c2f80', '#3558b8'], '#b8ccff')
    for (const x of [-hw * 0.78, hw * 0.8])
      for (let i = 0; i < 3; i++)
        b.slab(leafP(0.3 + 0.08 * i, 0.05), 0.02, x + (i - 1) * 0.05, y0 + 0.05, -0.25, {
          c: i % 2 ? '#3fb7a6' : '#7fe0a8',
          rz: (i - 1) * 0.35,
        })
  },
  // the spring caught one drop with a garden in it
  (b, w) => {
    const {y0, hw} = w,
      Y = y0 + 0.52
    sky(b, w, '#ffd9a0', '#e2708a')
    halo(b, 0, Y, 0.52, ['#f0909a', '#ffc0a0', '#fff0cf'])
    rays(b, 0, Y, 0.5, 1.1, 16, '#f7a89a')
    frame(b, w, t => 0.04 + 0.028 * Math.abs(sin(t * 9)), '#4b2a6a')
    hill(b, w, -0.1, u => 0.13 + 0.05 * cos(u * 6), ['#8a4a9a', '#b46ab0'])
    b.lathe(
      [[0.0, -0.3], [0.16, -0.27], [0.28, -0.13], [0.3, 0.02], [0.22, 0.18], [0.09, 0.32], [0, 0.44]],
      0,
      Y,
      -0.165,
      {n: 14, c: ['#4fc8e8', '#d8fbff'], glass: true, s: [1, 1, 0.42]},
    )
    b.bar(
      [[-0.2, 0.12, -0.29], [-0.24, 0, -0.292], [-0.2, -0.12, -0.29]].map(([x, y, z]) => [x, Y + y, z + 0.02]),
      0.014,
      {c: '#ffffff', n: 3, seg: 4, glow: true},
    )
    b.slab([[-0.22, 0], [0.22, 0], [0.14, -0.1], [0, -0.14], [-0.14, -0.1]], 0.12, 0, Y - 0.1, -0.14, {c: ['#7a5340', '#5fb87a']})
    b.box(0.13, 0.12, 0.08, -0.05, Y - 0.04, -0.15, {c: '#fff0cf'})
    b.slab([[-0.1, 0], [0.1, 0], [0, 0.12]], 0.1, -0.05, Y + 0.02, -0.15, {c: '#ff6f5a'})
    b.box(0.035, 0.06, 0.01, -0.05, Y - 0.065, -0.195, {c: '#ffb53f', glow: true})
    b.bar([[0.1, Y - 0.1, -0.15], [0.11, Y + 0.03, -0.15]], 0.012, {c: '#8a5a3a', n: 3, seg: 1})
    for (const [x, y, r] of [[0.1, 0.08, 0.065], [0.15, 0.04, 0.045], [0.06, 0.05, 0.04]])
      b.ball(r, x, Y + y, -0.15, {c: ['#2f9b7a', '#9be88a'], detail: 0})
    for (const s of [-1, 1]) {
      b.bar(
        [
          [s * 0.1, y0 + 0.04, -0.17],
          [s * 0.34, y0 + 0.14, -0.17],
          [s * 0.44, y0 + 0.36, -0.17],
          [s * 0.34, y0 + 0.52, -0.17],
          [s * 0.27, y0 + 0.42, -0.18],
          [s * 0.33, y0 + 0.36, -0.18],
        ],
        t => 0.03 * (1 - t) + 0.012,
        {c: ['#8d5a2b', '#f0b65a'], n: 5, seg: 12},
      )
      b.ball(0.03, s * 0.33, y0 + 0.37, -0.19, {c: '#ff8fb0', gem: true})
    }
    b.lathe(
      [[0.3, 0], [0.26, 0.05], [0.12, 0.09], [0.1, 0.18], [0.17, 0.22]],
      0,
      y0,
      -0.17,
      {n: 12, c: ['#8d5a2b', '#ffd27a'], s: [1, 1, 0.45]},
    )
    pip(b, -hw * 0.74, y0 + 0.04, 0.36, {a: '#4fc8b8', d: '#ff8fb0', crest: 'fan', hands: [[-0.2, 0.9], [0.42, 0.75]]})
    pip(b, hw * 0.74, y0 + 0.04, 0.31, {a: '#ffb05a', d: '#b46bff', eyes: 1, crest: 'curl', hands: [[-0.4, 0.8], [0.3, 0.25]]})
    hill(b, w, -0.25, u => 0.05 + 0.02 * sin(u * 14), '#3a2058')
  },
]
S.collect = [
  // the greatest eye in the quarter looks at the smallest thing in it
  (b, w, k) => {
    const {y0, hw} = w,
      [I, J, K] = [['#1f9a7a', '#a8f0b0', '#5a2a7a'], ['#d8622f', '#ffd27a', '#1f5a6a'], ['#6a5ae0', '#c8c0ff', '#8a2f4a']][k % 3],
      x = -0.12,
      Y = y0 + 0.86
    sky(b, w, '#e8f0a8', '#3b7d57')
    rays(b, x, Y, 0.3, 1.8, 16, '#6aa86a')
    frame(b, w, t => 0.05 + 0.03 * sin(t * 13) ** 2, '#143528')
    hill(b, w, -0.08, u => 0.34 + 0.14 * cos(u * 3), ['#2f6b52', '#4f8f68'])
    b.lathe(
      [[0.62, 0], [0.6, 0.4], [0.46, 0.8], [0.3, 1.12], [0.05, 1.26]],
      x - 0.06,
      y0,
      -0.11,
      {n: 10, c: [mix(K, INK, 0.3), mix(K, '#ffffff', 0.15)], s: [1, 1, 0.12]},
    )
    flat(b, disc(0.36, 18), -0.18, '#fffbe8', x, Y, 0, false)
    flat(b, disc(0.24, 16), -0.19, [I, J], x + 0.03, Y - 0.05, 0, false)
    flat(b, disc(0.11, 12), -0.2, INK, x + 0.04, Y - 0.07, 0, false)
    flat(b, disc(0.045, 8), -0.21, '#ffffff', x - 0.04, Y + 0.03, 0, false)
    flat(
      b,
      Array.from({length: 10}, (_, i) => {
        const a = PI * (0.1 + (0.8 * i) / 9)
        return [0.37 * cos(a), 0.37 * sin(a)]
      }).map(([u, v], i) => [u, v - 0.24]),
      -0.212,
      mix(K, '#ffffff', 0.3),
      x,
      Y + 0.24,
      0,
      false,
    )
    b.ring(0.39, 0.042, x, Y, -0.225, {c: ['#8a7a3a', '#fff0b8'], n: 22, m: 5})
    b.bar([[x - 0.27, Y - 0.28, -0.225], [x - 0.56, Y - 0.62, -0.225]], 0.04, {c: ['#5a1a31', '#a83a56'], n: 6, seg: 1})
    b.bar(
      [[x - 0.8, y0 + 0.1, -0.17], [x - 0.78, y0 + 0.28, -0.2], [x - 0.52, Y - 0.58, -0.23]],
      0.075,
      {c: mix(K, '#ffffff', 0.18), n: 5, seg: 4},
    )
    for (let i = 0; i < 5; i++)
      b.slab(leafP(0.2, 0.05), 0.03, x - 0.24 + 0.12 * i, Y + 0.38 - 0.03 * (i - 2) ** 2, -0.12, {c: i % 2 ? I : J, rz: 0.35 - 0.17 * i})
    const px = hw * 0.62
    b.tri([px - 0.13, y0 + 0.36, -0.1], [px + 0.13, y0 + 0.36, -0.1], [px + 0.03, y0 + 1.3, -0.1], {
      c: mix('#fff0b8', '#9fce62', 0.35),
      glow: true,
    })
    b.lathe(
      [[0.2, 0], [0.19, 0.04], [0.1, 0.08], [0.08, 0.22], [0.17, 0.28], [0.17, 0.31]],
      px,
      y0,
      -0.18,
      {n: 10, c: ['#667060', '#eef0e0'], s: [1, 1, 0.55]},
    )
    b.ball(0.13, px, y0 + 0.34, -0.18, {c: '#c93a5a', n: 8, s: [1, 0.4, 0.6]})
    pip(b, px, y0 + 0.37, 0.17, {
      a: J,
      d: '#ff7a9a',
      crest: ['curl', 'stalk', 'ears'][k % 3],
      eyes: 1,
      hands:
        k % 3 === 1
          ? [[-0.2, 0.95], [0.3, 0.95]]
          : [[-0.34, 0.25], [0.34, 0.25]],
      z: -0.19,
    })
    if (k % 3 === 2) {
      b.ring(0.05, 0.009, px - 0.1, y0 + 0.5, -0.23, {c: '#fff0b8', n: 9, m: 3})
    }
    hill(b, w, -0.25, u => 0.05, '#143528')
  },
  // a key grew into a tree; the locks are ripe
  (b, w, k) => {
    const {y0, hw} = w,
      m = k % 2 ? -1 : 1
    sky(b, w, k % 2 ? '#a8d8f0' : '#ffd9a0', k % 2 ? '#3a4a9a' : '#b04a5a')
    halo(b, 0, y0 + 0.86, 0.72, k % 2 ? ['#5a78c0', '#90b8e0', '#e8fbff'] : ['#cf6a68', '#f0a07a', '#fff0c0'])
    frame(b, w, t => 0.05 + 0.035 * Math.abs(sin(t * 8)), k % 2 ? '#1c2250' : '#4a1428')
    hill(b, w, -0.09, u => 0.16 + 0.07 * cos(u * 4 + 1), k % 2 ? ['#2a3a80', '#4a62b0'] : ['#7a2a44', '#a84a58'])
    const G = ['#9a7420', '#ffe38a']
    b.bar(
      [[0, y0 + 0.05, -0.16], [0.02, y0 + 0.3, -0.16], [0, y0 + 0.68, -0.16]],
      t => 0.07 - 0.02 * t,
      {c: G, n: 7, seg: 4},
    )
    for (const [y, l] of [[0.16, 0.2], [0.28, 0.14]])
      b.box(l, 0.075, 0.07, m * (0.05 + l / 2), y0 + y, -0.16, {c: '#e8c050'})
    b.ring(0.055, 0.03, 0, y0 + 0.6, -0.16, {c: '#fff0b8', rx: PI / 2, n: 10, m: 4})
    for (let i = 0; i < 3; i++) {
      const a = PI / 2 + (i - 1) * 1.75
      b.ring(0.17, 0.042, 0.21 * cos(a), y0 + 0.9 + 0.2 * sin(a), -0.16, {c: G, n: 12, m: 4})
    }
    for (let i = 0; i < 7; i++) {
      const a = PI * (-0.12 + (i / 6) * 1.24)
      b.slab(leafP(0.21, 0.06), 0.02, 0.4 * cos(a), y0 + 0.9 + 0.36 * sin(a), -0.14, {c: i % 2 ? '#3f9a5a' : '#a8dc62', rz: a - PI / 2})
    }
    const L = ['#4cb6d8', '#ff7a5a', '#b46bff', '#5fd38a', '#ffb53f']
    ;[[-0.55, 0.88], [0.55, 0.86], [-0.34, 0.62], [0.36, 0.6], [0, 0.88]].forEach(([x, y], i) => {
      const X = x,
        z = -0.2,
        c = L[(i + k * 2) % 5]
      b.bar([[X * 0.72, y0 + y + 0.2, -0.17], [X, y0 + y + 0.12, z]], 0.008, {c: '#7a5a2a', n: 3, seg: 1})
      b.ring(0.05, 0.013, X, y0 + y + 0.07, z, {c: '#eef0e0', n: 7, m: 3, arc: PI})
      b.lathe(
        [[0.0, -0.1], [0.07, -0.07], [0.09, 0.0], [0.07, 0.06], [0, 0.07]],
        X,
        y0 + y,
        z,
        {n: 8, c: [mix(c, INK, 0.3), c], s: [1, 1, 0.5]},
      )
      b.cyl(0.02, 0.01, X, y0 + y, z - 0.045, {c: INK, n: 6, rx: PI / 2})
      b.slab([[-0.012, 0], [0.012, 0], [0.018, -0.045], [-0.018, -0.045]], 0.008, X, y0 + y, z - 0.046, {c: INK})
    })
    const x = m * -hw * 0.5
    for (const s of [-1, 1])
      b.bar([[x - m * 0.06 + s * 0.05, y0 + 0.03, -0.21], [x + m * 0.14 + s * 0.05, y0 + 0.5, -0.2]], 0.012, {c: '#c98a4a', n: 3, seg: 1})
    for (let i = 0; i < 4; i++) b.box(0.1, 0.014, 0.014, x - m * 0.03 + m * 0.042 * i, y0 + 0.1 + 0.1 * i, -0.205, {c: '#e8b06a'})
    pip(b, x + m * 0.08, y0 + 0.34, 0.3, {
      a: k % 2 ? '#ffb05a' : '#5fc8c0',
      d: '#ff6f9a',
      crest: k % 2 ? 'stalk' : 'cap',
      hands:
        m > 0
          ? [[-0.1, 0.2], [0.36, 0.92]]
          : [[-0.36, 0.92], [0.1, 0.2]],
      z: -0.22,
    })
    const u = m * hw * 0.6
    b.lathe([[0.13, 0], [0.17, 0.12], [0.16, 0.13], [0.1, 0.02]], u, y0 + 0.02, -0.2, {n: 9, c: ['#8a5a2a', '#e8b06a'], s: [1, 1, 0.6]})
    for (let i = 0; i < 3; i++) b.ball(0.05, u - 0.06 + 0.06 * i, y0 + 0.17 + 0.02 * (i % 2), -0.2, {c: L[i + 1], detail: 0})
    hill(b, w, -0.25, u => 0.05, k % 2 ? '#1c2250' : '#4a1428')
  },
  // one inside the other inside the other, and the last one looks out
  (b, w, k) => {
    const {y0, hw} = w,
      P = k % 2 ? ['#2f7fc0', '#ffd24a', '#ff6f8f', '#7be0b0', '#b46bff'] : ['#c93a5a', '#ffb53f', '#5fc8a0', '#8f7af0', '#ff8f6a']
    sky(b, w, k % 2 ? '#ffd0b0' : '#b8ecd8', k % 2 ? '#a8487a' : '#2a6a6a')
    halo(b, -0.3, y0 + 0.66, 0.72, k % 2 ? ['#c06a88', '#f0a090', '#fff0cf'] : ['#3f8a80', '#80c8a8', '#f0ffd8'])
    frame(b, w, t => 0.05 + 0.03 * (Math.floor(t * 12) % 2), k % 2 ? '#3a1440' : '#12363a')
    hill(b, w, -0.09, u => 0.13 + deco(2.5)(u, 0.09), k % 2 ? ['#7a2f66', '#a04a78'] : ['#1f5a5a', '#3a8078'])
    // the biggest stands open: its upper half floats above, and a smaller one rises out of it
    const shell = (x, y, r, c, d, lid, z = -0.165) => {
      b.lathe(
        [[r * 0.62, 0], [r * 0.98, r * 0.28], [r, r * 0.8], [r * 0.97, r * 0.86]],
        x,
        y,
        z,
        {n: 10, c: [mix(c, INK, 0.35), c], s: [1, 1, 0.45]},
      )
      b.ring(r * 0.98, r * 0.05, x, y + r * 0.86, z, {c: '#fff0b8', rx: PI / 2, n: 10, m: 3, s: [1, 0.45, 1]})
      for (let i = -1; i <= 1; i++)
        flat(b, starP(r * 0.16, 4, 0.4), z - r * 0.43 + Math.abs(i) * r * 0.09 - 0.012, d, x + i * r * 0.55, y + r * 0.45, 0, false)
      if (lid != null)
        b.at(x, y + r * 0.9 + lid, z, 0, () => {
          b.lathe(
            [[r * 0.97, 0], [r * 0.95, r * 0.35], [r * 0.7, r * 0.78], [r * 0.22, r * 1.0], [0, r * 1.02]],
            0,
            0,
            0,
            {n: 10, c: [c, mix(c, '#ffffff', 0.25)], s: [1, 1, 0.45]},
          )
          b.ring(r * 0.98, r * 0.05, 0, 0, 0, {c: '#fff0b8', rx: PI / 2, n: 10, m: 3, s: [1, 0.45, 1]})
          for (const s of [-1, 1]) {
            b.cyl(r * 0.17, 0.02, s * r * 0.34, r * 0.42, -r * 0.42, {c: '#ffffff', n: 8, rx: PI / 2})
            b.cyl(r * 0.09, 0.02, s * r * 0.34 + 0.01, r * 0.4, -r * 0.42 - 0.012, {c: INK, n: 6, rx: PI / 2})
          }
          b.ball(r * 0.14, 0, r * 1.08, 0, {c: d, detail: 0})
        })
    }
    shell(-0.34, y0 + 0.04, 0.33, P[0], P[1], 0.36)
    b.bar([[-0.62, y0 + 0.34, -0.17], [-0.7, y0 + 0.5, -0.17], [-0.6, y0 + 0.68, -0.17]], 0.014, {c: '#fff0b8', n: 3, seg: 3})
    b.bar([[-0.06, y0 + 0.34, -0.17], [0.02, y0 + 0.5, -0.17], [-0.08, y0 + 0.68, -0.17]], 0.014, {c: '#fff0b8', n: 3, seg: 3})
    pip(b, -0.34, y0 + 0.3, 0.4, {a: P[2], d: P[3], crest: 'ears', hands: [[-0.5, 0.85], [0.5, 0.85]], sit: true})
    shell(0.24, y0 + 0.04, 0.2, P[1], P[0], 0, -0.18)
    shell(0.54, y0 + 0.04, 0.13, P[3], P[1], 0, -0.2)
    shell(0.74, y0 + 0.04, 0.085, P[4], P[1], 0.05, -0.215)
    pip(b, 0.74, y0 + 0.1, 0.09, {a: P[1], d: P[0], eyes: 1, crest: 'curl', sit: true, z: -0.215})
    for (let i = 0; i < 4; i++)
      flat(b, starP(0.03 + 0.012 * (i % 2), 4, 0.35), -0.1, '#fff8d8', -0.34 + 0.42 * cos(i * 1.1 + 0.2), y0 + 0.95 + 0.2 * sin(i * 1.9), 0)
    hill(b, w, -0.25, u => 0.045, k % 2 ? '#3a1440' : '#12363a')
  },
]
const cogs = (b, L) => {
  for (const [x, y, r, n, c, z = -0.09] of L) {
    flat(b, gearP(r, n), z, c, x, y, rnd(x * 9) * 0.4, true)
    flat(b, disc(r * 0.42, 10), z - 0.008, mix(c, INK, 0.45), x, y)
  }
}
S.clock = [
  // breakfast: the clock opens its door and its own winged key feeds it a cog; next time the key has overdone it
  (b, w, k) => {
    const {y0, hw} = w,
      Y = y0 + 1.12
    sky(b, w, k % 2 ? '#ffd0a0' : '#c8f0c0', k % 2 ? '#7a3a6a' : '#1f6a5a')
    cogs(b, [
      [-hw * 0.72, y0 + 1.5, 0.3, 10, k % 2 ? '#a85a74' : '#4c9d88'],
      [hw * 0.76, y0 + 1.0, 0.34, 12, k % 2 ? '#a85a74' : '#4c9d88'],
      [-hw * 0.7, y0 + 0.7, 0.22, 8, k % 2 ? '#c87a7a' : '#7cc0a0'],
    ])
    halo(b, 0, Y + 0.12, 0.62, k % 2 ? ['#e09a80', '#ffe0b0'] : ['#9ad8a8', '#fff4c8'])
    frame(b, w, t => 0.045 + 0.03 * Math.abs(sin(t * 10)), '#12332d')
    hill(b, w, -0.1, u => 0.16 + 0.06 * cos(u * 5), k % 2 ? ['#4a2450', '#6a3a6a'] : ['#1f5a4c', '#327566'])
    const W = ['#6a2f1c', '#c9693f']
    b.box(0.6, 0.98, 0.2, 0, y0 + 0.6, -0.15, {c: W, bevel: 0.03})
    b.box(0.72, 0.08, 0.22, 0, y0 + 0.09, -0.155, {c: '#7d4429', bevel: 0.02})
    for (const s of [-1, 1]) b.ball(0.06, s * 0.25, y0 + 0.05, -0.2, {c: '#e39468', detail: 0})
    b.cyl(0.45, 0.13, 0, Y + 0.12, -0.165, {c: ['#7d4429', '#ffb878'], n: 18, rx: PI / 2})
    b.cyl(0.375, 0.02, 0, Y + 0.12, -0.24, {c: '#fff4d8', n: 18, rx: PI / 2})
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      b.box(0.02, i % 3 ? 0.04 : 0.075, 0.012, 0.32 * sin(a), Y + 0.12 + 0.32 * cos(a), -0.252, {c: '#7d4429', rz: -a})
    }
    for (const s of [-1, 1]) {
      b.cyl(0.085, 0.015, s * 0.13, Y + 0.2, -0.252, {c: '#ffffff', n: 9, rx: PI / 2})
      b.cyl(0.042, 0.015, s * 0.13 + (k % 2 ? 0 : 0.025), Y + 0.18, -0.262, {c: INK, n: 7, rx: PI / 2})
      b.slab(
        [[-0.1, 0], [0.1, 0], [0.08, 0.05], [-0.08, 0.05]],
        0.02,
        s * 0.13,
        Y + (k % 2 ? 0.23 : 0.3),
        -0.262,
        {c: '#e39468', rz: s * (k % 2 ? -0.1 : -0.25)},
      )
      b.slab(leafP(0.27, 0.09), 0.04, s * 0.3, Y + 0.46, -0.16, {c: ['#1f6a56', '#5fb88c'], rz: -s * 0.6})
    }
    b.cyl(0.15, 0.02, 0, Y - 0.06, -0.252, {c: INK, n: 12, rx: PI / 2, s: [1, 1, k % 2 ? 0.55 : 1.0]})
    b.cyl(0.09, 0.02, 0, Y - 0.1, -0.262, {c: '#ff7a8a', n: 9, rx: PI / 2, s: [1, 1, 0.5]})
    b.box(0.36, 0.5, 0.02, 0, y0 + 0.42, -0.252, {c: '#2a1418'})
    for (let i = 0; i < (k % 2 ? 9 : 4); i++)
      flat(
        b,
        gearP(0.05 + 0.02 * (i % 3), 7),
        -0.27,
        ['#ffd27a', '#e39468', '#9ad8bf'][i % 3],
        -0.11 + 0.11 * (i % 3),
        y0 + 0.25 + 0.12 * Math.floor(i / 3),
        i,
        false,
      )
    const kx = k % 2 ? 0.4 : 0.42,
      ky = k % 2 ? y0 + 0.3 : Y + 0.1
    b.at(
      kx,
      ky,
      -0.2,
      0,
      () => {
        const G = ['#c98a2f', '#ffe9a0']
        b.bar([[0.0, 0, 0], [0.24, 0.05, 0]], 0.022, {c: G, n: 5, seg: 1})
        b.ring(0.075, 0.022, 0.31, 0.1, 0, {c: G, n: 12, m: 4})
        b.ring(0.075, 0.022, 0.31, -0.02, 0, {c: G, n: 12, m: 4})
        b.box(0.05, 0.11, 0.03, 0.04, -0.05, 0, {c: '#ffd27a'})
        for (let i = 0; i < 3; i++)
          b.slab(leafP(0.34 - 0.06 * i, 0.06), 0.014, 0.14, 0.04, 0.02 - 0.012 * i, {
            c: i % 2 ? '#f2d6ff' : '#b68ae0',
            rz: (k % 2 ? -1.2 : 0.55) - 0.42 * i,
          })
        b.ball(0.03, 0.1, 0.05, -0.03, {c: INK, gem: true})
      },
      k % 2 ? 0.8 : 0.95,
    )
    if (!(k % 2)) b.slab(gearP(0.085, 8), 0.03, 0.36, Y - 0.01, -0.24, {c: ['#d8622f', '#ffc07a']})
    pip(b, -hw * 0.7, y0 + 0.06, 0.38, {
      a: k % 2 ? '#ff9f5a' : '#b68ae0',
      d: '#ffe07a',
      crest: 'cap',
      hands:
        k % 2
          ? [[-0.3, 0.95], [0.3, 0.95]]
          : [[-0.3, 0.3], [0.34, 0.5]],
    })
    b.lathe(
      [[0.1, 0], [0.17, 0.1], [0.18, 0.11], [0.1, 0.02]],
      -hw * 0.7 + 0.2,
      y0 + (k % 2 ? 0.05 : 0.2),
      -0.23,
      {n: 8, c: '#9ad8bf', s: [1, 1, 0.6]},
    )
    hill(b, w, -0.25, u => 0.055 + 0.02 * sin(u * 10), '#12332d')
  },
  // day and night on one seesaw
  (b, w) => {
    const {y0, hw, move} = w,
      Y = y0 + 0.92,
      n = 9
    sky(b, w, '#ffe0a0', '#e8806a')
    b.box(hw, w.top - y0, 0.012, hw / 2, (y0 + w.top) / 2, -0.056, {c: ['#7a62c8', '#251c5a'], glow: true})
    rays(b, -hw * 0.5, Y + 0.4, 0.3, 0.85, 12, '#ffd08a', -0.064)
    for (let i = 0; i < 9; i++)
      flat(b, starP(0.02 + 0.016 * rnd(i), 4, 0.3), -0.066, '#fff0c0', hw * (0.12 + 0.8 * rnd(i + 3)), y0 + 0.7 + 1.1 * rnd(i + 7))
    frame(b, w, t => 0.045 + 0.028 * Math.abs(sin(t * 12)), '#1c2f3a')
    hill(b, w, -0.09, u => 0.2 + 0.06 * cos(u * 7), ['#327566', '#4c9d88'])
    for (const s of [-1, 1])
      b.lathe(
        s < 0
          ? [[0.24, 0], [0.22, 0.1], [0.05, 0.34]]
          : [[0.05, 0], [0.22, 0.24], [0.24, 0.34]],
        0,
        y0 + (s < 0 ? 0.12 : 0.46),
        -0.17,
        {n: 10, c: s < 0 ? ['#ffd27a', '#ffe9a0'] : ['#bfeee0', '#e8fffa'], glass: s > 0, s: [1, 1, 0.45]},
      )
    for (const y of [0.09, 0.81])
      b.lathe([[0.3, 0], [0.3, 0.04], [0.24, 0.07]], 0, y0 + y - 0.03, -0.17, {n: 10, c: ['#7d4429', '#f0a070'], s: [1, 1, 0.45]})
    for (const s of [-1, 1])
      b.bar([[s * 0.26, y0 + 0.1, -0.17], [s * 0.29, y0 + 0.45, -0.17], [s * 0.26, y0 + 0.8, -0.17]], 0.018, {c: '#e39468', n: 4, seg: 3})
    b.lathe([[0.17, 0], [0.02, 0.12]], 0, y0 + 0.5, -0.17, {n: 8, c: '#ffc04a', rx: 0, s: [1, 1, 0.4]})
    const beam = q => {
      const L = hw * 0.62
      q.box(2 * L + 0.1, 0.05, 0.09, 0, 0, 0, {c: ['#a0582f', '#ffb878']})
      q.slab(gearP(0.11, 9), 0.05, 0, 0, -0.07, {c: ['#7d4429', '#ffe0a0']})
      q.ball(0.035, 0, 0, -0.1, {c: '#f2d6ff', gem: true})
      q.cyl(0.2, 0.09, -L, 0.27, 0, {c: ['#ff8a2e', '#ffe07a'], n: 14, rx: PI / 2})
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        q.slab(
          [[-0.045, 0], [0.045, 0], [0, i % 2 ? 0.12 : 0.08]],
          0.03,
          -L + 0.21 * cos(a),
          0.27 + 0.21 * sin(a),
          0,
          {c: i % 2 ? '#ffb53f' : '#ff7a4a', rz: a - PI / 2},
        )
      }
      for (const s of [-1, 1]) {
        q.cyl(0.04, 0.015, -L + s * 0.075, 0.3, -0.052, {c: '#ffffff', n: 7, rx: PI / 2})
        q.ball(0.022, -L + s * 0.075 + 0.008, 0.295, -0.062, {c: INK, gem: true})
      }
      q.bar([[-L - 0.06, 0.2, -0.052], [-L, 0.17, -0.056], [-L + 0.06, 0.2, -0.052]], 0.01, {c: '#8a2f1c', n: 3, seg: 3})
      q.slab(moonP(0.27, 12), 0.08, L + 0.02, 0.3, 0, {c: ['#8f8ae0', '#f4f0ff'], bevel: 0.012})
      q.bar([[L - 0.18, 0.33, -0.06], [L - 0.14, 0.3, -0.062], [L - 0.09, 0.32, -0.06]], 0.01, {c: INK, n: 3, seg: 3})
      q.lathe([[0.12, 0], [0.09, 0.08], [0.02, 0.2]], L + 0.0, 0.56, 0, {n: 7, c: ['#4a3aa8', '#b68ae0'], s: [1, 1, 0.5], rz: -0.4})
      q.ball(0.03, L + 0.1, 0.73, 0, {c: '#ffe07a', detail: 0})
    }
    move
      ? move(0, Y, -0.175, beam, (o, t) => {
          o.rotation.z = 0.11 * sin(t * 0.35)
        })
      : b.at(0, Y, -0.175, 0, () => beam(b))
    pip(b, -hw * 0.66, y0 + 0.05, 0.36, {a: '#5fb88c', d: '#ffcf7a', crest: 'fan', hands: [[-0.32, 0.9], [0.3, 0.95]]})
    pip(b, hw * 0.68, y0 + 0.05, 0.34, {a: '#e39468', d: '#f2d6ff', crest: 'stalk', eyes: 1, hands: [[-0.3, 0.2], [0.3, 0.2]]})
    hill(b, w, -0.25, u => 0.055 + 0.02 * cos(u * 12), '#1c2f3a')
  },
  // springs in bloom, and the one that jumped out of its pot
  (b, w) => {
    const {y0, hw} = w
    sky(b, w, '#f8e0ff', '#8a5ab0')
    halo(b, 0.02, y0 + 1.38, 0.64, ['#a878c8', '#d0a8e0', '#fff4d8'])
    cogs(b, [[-hw * 0.75, y0 + 1.62, 0.26, 9, '#a070c0']])
    frame(b, w, t => 0.045 + 0.03 * sin(t * 11) ** 2, '#2a1c44')
    hill(b, w, -0.09, u => 0.25 + 0.07 * sin(u * 6), ['#3a7a6a', '#5fa88c'])
    hill(b, w, -0.115, u => 0.15 + 0.05 * cos(u * 8), ['#1f5a4c', '#327566'])
    const spring = (x, y, h, r, n, c, lean = 0, z = -0.17) => {
      const p = []
      for (let i = 0; i <= n * 6; i++) {
        const t = i / n / 6,
          a = t * n * tau
        p.push([x + lean * t * t + r * (1 - 0.25 * t) * cos(a), y + h * t, z + r * 0.45 * sin(a)])
      }
      b.bar(p, 0.017, {c, n: 3, seg: n * 5, smooth: true})
    }
    const bloom = (x, y, r, a, d, n = 8, z = -0.19) => {
      for (let i = 0; i < n; i++)
        b.slab(leafP(r, r * 0.3), 0.02, x, y, z + 0.008 * (i % 2), {
          c: i % 2 ? [mix(a, INK, 0.2), a] : [a, mix(a, '#ffffff', 0.35)],
          rz: (i * tau) / n,
        })
      flat(b, gearP(r * 0.42, 8), z - 0.034, ['#c98a2f', '#ffe9a0'], x, y, 0, false)
      for (const s of [-1, 1]) {
        b.cyl(r * 0.11, 0.012, x + s * r * 0.15, y + 0.02, z - 0.045, {c: '#ffffff', n: 7, rx: PI / 2})
        b.ball(r * 0.06, x + s * r * 0.15, y + 0.015, z - 0.055, {c: INK, gem: true})
      }
    }
    const pot = (x, y, r, c, rz = 0, z = -0.18) =>
      b.at(x, y, z, 0, () => {
        b.lathe(
          [[r * 0.7, 0], [r, r * 1.2], [r * 1.12, r * 1.25], [r * 1.12, r * 1.5], [r * 0.9, r * 1.5]],
          0,
          0,
          0,
          {n: 8, c: [mix(c, INK, 0.3), c], s: [1, 1, 0.55], rz},
        )
      })
    pot(0.0, y0 + 0.05, 0.2, '#e39468')
    spring(0.0, y0 + 0.34, 0.82, 0.1, 6, ['#7d4429', '#ffcf9a'], 0.04)
    bloom(0.04, y0 + 1.36, 0.36, '#ff7a6a', '#ffe07a', 9)
    for (const s of [-1, 1]) b.slab(leafP(0.36, 0.09), 0.03, s * 0.03, y0 + 0.36, -0.2, {c: ['#1f6a56', '#7fd8a0'], rz: -s * 1.05})
    pot(-hw * 0.62, y0 + 0.05, 0.14, '#9ad8bf')
    spring(-hw * 0.62, y0 + 0.25, 0.42, 0.07, 5, ['#2b6c5e', '#9af0c8'], -0.05)
    bloom(-hw * 0.62 - 0.05, y0 + 0.8, 0.2, '#ffc04a', '#ff7a6a', 7)
    // the jumper: pot and all in the air, dotted line behind it
    spring(hw * 0.58, y0 + 0.42, 0.28, 0.09, 3, ['#6a4aa8', '#e0c0ff'], 0)
    pot(hw * 0.52, y0 + 0.68, 0.13, '#ffb04a', 0.25)
    b.slab(leafP(0.18, 0.05), 0.02, hw * 0.55, y0 + 0.88, -0.19, {c: '#7fd8a0', rz: 0.4})
    bloom(hw * 0.6, y0 + 1.06, 0.15, '#5fd0e0', '#ffe07a', 6)
    for (let i = 0; i < 4; i++) b.ball(0.014, hw * (0.2 + 0.1 * i), y0 + 0.14 + 0.09 * Math.sqrt(i) * 1.4, -0.23, {c: '#fff4d8', gem: true})
    pip(b, hw * 0.3, y0 + 0.05, 0.34, {a: '#4c9d88', d: '#ffcf7a', crest: 'cap', hands: [[-0.35, 0.3], [0.45, 0.85]]})
    b.lathe([[0.06, 0], [0.08, 0.12], [0.05, 0.13]], -hw * 0.3, y0 + 0.05, -0.23, {n: 8, c: ['#a0582f', '#ffb878']})
    b.bar([[-hw * 0.3 + 0.06, y0 + 0.08, -0.23], [-hw * 0.3 + 0.16, y0 + 0.18, -0.23]], 0.014, {c: '#ffb878', n: 4, seg: 1})
    hill(b, w, -0.25, u => 0.05 + 0.02 * sin(u * 13), '#2a1c44')
  },
]
const puffs = (b, L, c, z = -0.17, d = 1) => {
  for (const [x, y, r] of L) b.ball(r, x, y, z, {c, detail: d, s: [1, 0.88, 0.4]})
}
S.cloud = [
  // somebody knits a cloud; every time it is another weather
  (b, w, k) => {
    const {y0, hw, move} = w,
      [A, B, Y1] = [['#fff4f8', '#e0c8ff', '#ffb8d0'], ['#8f98d8', '#c8d0ff', '#ffd27a'], ['#ffc89a', '#ffeec8', '#8fe0d0']][k % 3],
      Y = y0 + 1.12
    sky(b, w, ['#ffc8d8', '#5a68b0', '#ff9f8a'][k % 3], ['#8a5ab8', '#231c55', '#7a3a88'][k % 3])
    halo(b, 0, Y, 0.86, [['#a878c8', '#d8a0d0', '#ffe8c8'], ['#3a3f88', '#6a78c0', '#e8f0ff'], ['#b05a90', '#e88a8a', '#fff0c0']][k % 3])
    stars(b, w, 7, '#ffe8b5', 31 + k, 0.6)
    frame(b, w, t => 0.05 + 0.035 * Math.abs(sin(t * 9.4)), '#33204a')
    hill(b, w, -0.09, u => 0.14 + 0.08 * Math.abs(sin(u * 5)), ['#7a4f86', '#a878b0'])
    puffs(b, [[-0.3, Y, 0.24], [0, Y + 0.14, 0.32], [0.3, Y + 0.02, 0.25]], [B, A], -0.16)
    puffs(b, [[-0.12, Y - 0.12, 0.22], [0.16, Y - 0.12, 0.22]], [B, A], -0.17)
    // the open edge: rows of loops, still on the needle
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 7 - r; i++)
        b.ring(0.044, 0.014, -0.27 + 0.045 * r + 0.09 * i, Y - 0.28 - 0.07 * r, -0.235, {
          c: r % 2 ? B : A,
          n: 5,
          m: 3,
          arc: PI * 1.25,
          rz: PI * 0.87,
        })
    const needles = q => {
      for (const s of [-1, 1]) {
        q.bar(
          [[s * 0.62, 0.26, -0.01 * s], [-s * 0.3, -0.16, -0.01 * s]],
          t => 0.022 - 0.012 * t,
          {c: ['#c98a4a', '#ffe0a0'], n: 5, seg: 1},
        )
        q.ball(0.05, s * 0.64, 0.275, -0.01 * s, {c: Y1, detail: 0})
      }
    }
    move
      ? move(0, Y - 0.34, -0.25, needles, (o, t) => {
          o.rotation.z = 0.05 * sin(t * 1.1)
          o.position.y += 0.008 * sin(t * 2.2)
        })
      : b.at(0, Y - 0.34, -0.25, 0, () => needles(b))
    b.bar(
      [[0.18, Y - 0.42, -0.24], [0.36, Y - 0.62, -0.23], [0.2, y0 + 0.3, -0.23], [0.42, y0 + 0.1, -0.23], [hw * 0.62, y0 + 0.2, -0.2]],
      0.011,
      {c: B, n: 3, seg: 16},
    )
    b.ball(0.17, hw * 0.62, y0 + 0.22, -0.17, {c: [mix(Y1, INK, 0.15), Y1], detail: 1, s: [1, 1, 0.6]})
    for (let i = 0; i < 3; i++)
      b.ring(0.172, 0.012, hw * 0.62, y0 + 0.22, -0.17, {c: mix(Y1, '#ffffff', 0.4), n: 14, m: 3, rz: i, ry: 0.5 * i, s: [1, 1, 0.62]})
    // a tall stool of cushions with the knitter on it
    for (let i = 0; i < 3; i++)
      b.ball(0.24 - 0.02 * i, -hw * 0.55, y0 + 0.12 + 0.13 * i, -0.17, {
        c: [['#a8567a', '#ff9fb8'], ['#5a68c0', '#a8b8ff'], ['#c98a3f', '#ffe0a0']][i],
        n: 8,
        s: [1, 0.36, 0.5],
      })
    pip(b, -hw * 0.55, y0 + 0.42, 0.44, {
      a: ['#8f7af0', '#ff9a6a', '#5fc0b8'][k % 3],
      d: Y1,
      crest: ['curl', 'ears', 'stalk'][k % 3],
      sit: true,
      hands: [[-0.1, 0.42], [0.52, 0.72]],
    })
    if (k % 3 === 1)
      for (let i = 0; i < 5; i++) b.ball(0.02, -0.24 + 0.12 * i, Y - 0.62 - 0.07 * (i % 2), -0.2, {c: '#a8e8ff', gem: true, s: [1, 1.8, 1]})
    if (k % 3 === 2) b.slab(moonP(0.12, 8), 0.01, hw * 0.6, Y + 0.5, -0.1, {c: '#fff4c8', rz: 0.4, glow: true})
    hill(b, w, -0.25, u => 0.05 + 0.025 * Math.abs(sin(u * 8)), '#33204a')
  },
  // bedtime for the moon; one night later it will not lie down
  (b, w, k) => {
    const {y0, hw} = w,
      up = k % 2
    sky(b, w, up ? '#ffb8a0' : '#8a8ae8', up ? '#6a2f78' : '#201a50')
    stars(b, w, 10, '#ffe8b5', 41, 0.45)
    halo(b, -0.1, y0 + (up ? 1.3 : 0.98), 0.8, up ? ['#8f4a88', '#d0708a', '#ffe0b0'] : ['#38307a', '#5f58b8', '#ffe8b5'])
    frame(b, w, t => 0.05 + 0.03 * sin(t * 9) ** 2, '#1c1440')
    b.box(1.5, 0.2, 0.2, 0, y0 + 0.24, -0.16, {c: ['#a3708a', '#f3cdc6'], bevel: 0.02})
    for (const s of [-1, 1]) {
      b.bar(
        [
          [s * 0.76, y0 + 0.03, -0.17],
          [s * 0.77, y0 + (s < 0 ? 0.8 : 0.45), -0.17],
          [s * 0.84, y0 + (s < 0 ? 0.96 : 0.56), -0.17],
          [s * 0.9, y0 + (s < 0 ? 0.88 : 0.5), -0.17],
        ],
        0.035,
        {c: ['#a3708a', '#ffe8dc'], n: 5, seg: 6},
      )
      b.ball(0.055, s * 0.76, y0 + 0.05, -0.17, {c: '#f3cdc6', detail: 0})
    }
    b.slab([[-0.02, 0], [0.02, 0], [0.02, 0.5], [-0.02, 0.5]], 0.16, -0.74, y0 + 0.3, -0.15, {c: '#c79ad0'})
    b.ball(0.3, -0.46, y0 + 0.46, -0.16, {c: ['#e0c8ff', '#ffffff'], n: 9, s: [1, 0.5, 0.42]})
    b.slab(moonP(0.44, 14, 0.52), 0.09, up ? -0.05 : -0.2, y0 + (up ? 1.18 : 0.72), -0.17, {
      c: ['#ffb45a', '#fff4c0'],
      rz: up ? -0.15 : 0.85,
      bevel: 0.015,
    })
    const [mx, my] = up ? [-0.36, y0 + 1.24] : [-0.46, y0 + 0.6]
    if (up) {
      for (const s of [0, 1]) {
        b.cyl(0.05, 0.015, mx + 0.02 + s * 0.13, my + 0.03, -0.232, {c: '#ffffff', n: 8, rx: PI / 2})
        b.ball(0.028, mx + 0.03 + s * 0.13, my + 0.03, -0.245, {c: INK, gem: true})
      }
      b.cyl(0.045, 0.012, mx + 0.1, my - 0.12, -0.232, {c: '#8a2f3a', n: 8, rx: PI / 2})
    } else {
      for (const s of [0, 1])
        b.bar(
          [
            [mx + s * 0.13, my + 0.12 - s * 0.05, -0.235],
            [mx + 0.04 + s * 0.13, my + 0.085 - s * 0.05, -0.238],
            [mx + 0.085 + s * 0.13, my + 0.1 - s * 0.05, -0.235],
          ],
          0.011,
          {c: '#8a3f2f', n: 3, seg: 3},
        )
      b.ball(0.04, mx + 0.12, my - 0.04, -0.225, {c: '#ff8a6a', detail: 0, s: [1, 1, 0.3]})
    }
    b.at(up ? -0.02 : -0.62, y0 + (up ? 1.58 : 0.92), -0.18, 0, () => {
      b.bar(
        [[0, 0, 0], [up ? 0.16 : -0.08, 0.18, 0], [up ? 0.32 : 0.04, 0.24, 0], [up ? 0.4 : 0.16, 0.1, 0]],
        t => 0.14 * (1 - t) + 0.02,
        {c: ['#3f6ac0', '#8fc8ff'], n: 7, seg: 8},
      )
      b.ball(0.045, up ? 0.41 : 0.17, 0.07, 0, {c: '#ffe07a', detail: 0})
    })
    // the quilt: puffed squares over the foot of the bed
    const Q = ['#ff9fb8', '#8fc8ff', '#ffe0a0', '#b8a0f0', '#a0e8d0']
    const at = (u, v, z = 0) => [
      -0.06 + 0.86 * u - 0.03 * sin(v * 5),
      y0 + 0.62 - 0.03 * u - 0.42 * v + (up ? 0.05 * sin(u * 7) - 0.12 : 0.09 * sin(PI * Math.min(1, u * 1.5 + 0.2))),
      -0.25 - 0.028 * v - z * 0.6,
    ]
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const p = (a, d) => at((i + a) / 5, (j + d) / 3),
          m = at((i + 0.5) / 5, (j + 0.5) / 3, 0.03),
          c = Q[(i + j * 2) % 5],
          q = [p(0, 1), p(1, 1), p(1, 0), p(0, 0)]
        q.forEach((a, k) => b.tri(a, q[(k + 1) % 4], m, {c: mix(c, k === 0 ? INK : '#ffffff', [0.2, 0.05, 0.25, 0.05][k])}))
      }
    b.box(0.16, 0.3, 0.12, hw * 0.82, y0 + 0.18, -0.19, {c: '#a3708a'})
    b.lathe([[0.05, 0], [0.02, 0.03], [0.02, 0.12]], hw * 0.82, y0 + 0.33, -0.19, {n: 6, c: '#f3cdc6'})
    b.lathe([[0.13, 0], [0.06, 0.12]], hw * 0.82, y0 + 0.44, -0.19, {n: 8, c: ['#ffd98a', '#fff4d0'], glow: true, s: [1, 1, 0.6]})
    pip(b, 0.52, y0 + (up ? 0.33 : 0.62), 0.34, {
      a: '#74d4e8',
      d: '#ff9ac0',
      crest: 'ears',
      sit: !up,
      hands: up
        ? [[-0.36, 1.0], [0.36, 1.0]]
        : [[-0.42, 0.4], [0.32, 0.3]],
      z: up ? -0.19 : -0.24,
    })
    hill(b, w, -0.255, u => 0.05 + 0.02 * Math.abs(sin(u * 9)), '#1c1440')
  },
  // the pillow ship under a quilt sail
  (b, w, k) => {
    const {y0, hw} = w,
      m = k % 2 ? -1 : 1
    sky(b, w, k % 2 ? '#a8e0f0' : '#ffe0b8', k % 2 ? '#4a5ab8' : '#d8709a')
    halo(b, m * 0.1, y0 + 1.2, 0.74, k % 2 ? ['#7098d8', '#a8d0f0', '#fff8e0'] : ['#e890a8', '#ffbca8', '#fff4d0'])
    frame(b, w, t => 0.05 + 0.04 * Math.abs(sin(t * 7.8)), '#4a2f6a')
    const wave = (a, h, f) => u => h + 0.09 * Math.abs(sin(u * f + a))
    hill(b, w, -0.085, wave(1, 0.42, 4), k % 2 ? ['#7a90d8', '#c8dcff'] : ['#d88ab8', '#ffd0e0'])
    hill(b, w, -0.115, wave(2, 0.24, 5), k % 2 ? ['#5a70c0', '#a0b8f8'] : ['#b06aa8', '#f0a8c8'])
    b.at(0, y0 + 0.42, -0.17, 0, () => {
      b.ball(0.62, 0, 0.02, 0, {c: ['#7a62c8', '#d8c8ff'], n: 12, s: [1.12, 0.36, 0.24]})
      for (let i = -3; i <= 3; i++) b.ball(0.026, i * 0.17, 0.03 - 0.012 * i * i, -0.145 + 0.006 * i * i, {c: '#ffe0a0', gem: true})
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          b.lathe(
            [[0.0, 0], [0.06, 0.1], [0.07, 0.12]],
            s * 0.67,
            0.04,
            0,
            {n: 6, c: '#ffb8d0', rz: s * (-PI / 2 - 0.5 * t), s: [1, 1, 0.5]},
          )
      b.bar([[0, 0.18, 0], [m * 0.02, 1.22, 0]], 0.022, {c: ['#a3708a', '#ffe8dc'], n: 5, seg: 1})
      b.bar([[-0.38, 1.08, -0.01], [0.4, 1.1, -0.01]], 0.016, {c: '#ffe8dc', n: 4, seg: 1})
      // sail of patches, bellied by the wind
      const Q = ['#ff8fa8', '#ffe0a0', '#74d4e8', '#b8a0f0', '#ffffff', '#ffb878'],
        P = (u, v) => [
          m * (0.04 + 0.09 * sin(v * PI)) + (u - 0.5) * (0.72 + 0.1 * v),
          0.28 + 0.8 * (1 - v),
          -0.02 - 0.075 * sin(v * PI) * sin(u * PI),
        ]
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const q = (a, d) => P((i + a) / 4, (j + d) / 4),
            c = Q[(i * 2 + j * 3 + k) % 6]
          b.tri(q(0, 1), q(1, 1), q(1, 0), {c})
          b.tri(q(0, 1), q(1, 0), q(0, 0), {c: mix(c, '#ffffff', 0.18)})
        }
      b.slab(
        [[0, 0], [m * -0.26, 0.05], [0, 0.12]].sort((p, q) => p[0] - q[0] || p[1] - q[1]),
        0.012,
        m * 0.02,
        1.2,
        0,
        {c: '#ff6f8f'},
      )
    })
    pip(b, m * 0.4, y0 + 0.55, 0.36, {
      a: '#ffb05a',
      d: '#4cb6ff',
      crest: 'cap',
      hands:
        m > 0
          ? [[-0.3, 0.4], [0.42, 0.8]]
          : [[-0.42, 0.8], [0.3, 0.4]],
      sit: true,
    })
    b.bar(
      [[m * 0.52, y0 + 0.8, -0.23], [m * 0.74, y0 + 0.87, -0.23]],
      t => 0.02 + 0.018 * t,
      {c: ['#a3708a', '#ffe0a0'], n: 6, seg: 1},
    )
    pip(b, -m * 0.36, y0 + 0.56, 0.27, {a: '#8fe0c0', d: '#ff8fc0', eyes: 1, crest: 'curl', sit: true})
    b.bar([[-m * 0.62, y0 + 0.5, -0.2], [-m * 0.76, y0 + 0.3, -0.21], [-m * 0.72, y0 + 0.12, -0.22]], 0.009, {c: '#fff0cf', n: 3, seg: 4})
    b.slab(moonP(0.1, 8), 0.04, -m * 0.72, y0 + 0.12, -0.225, {c: '#ffe07a', rz: PI / 2})
    hill(b, w, -0.245, wave(0, 0.1, 6), k % 2 ? ['#4a5ab0', '#88a0e8'] : ['#8a4a90', '#d888b8'], '#ffffff')
  },
]
S.dig = [
  // the geode opens like a stage: the band has been waiting for a very long time; next time the encore
  (b, w, k) => {
    const {y0, hw} = w,
      D = k % 2 ? -0.36 : 0,
      [A, B] = k % 2 ? ['#1f8a8c', '#a8fff0'] : ['#8a3fc0', '#f0b8ff'],
      Y = y0 + 0.86
    b.box(2 * hw, w.top - y0, 0.012, 0, (y0 + w.top) / 2, -0.05, {c: ['#5a3a2a', '#2c1d47'], glow: true})
    for (let i = 0; i < 5; i++)
      hill(
        b,
        w,
        -0.056 - 0.004 * i,
        u => 1.95 - 0.4 * i + 0.07 * sin(u * 4 + i * 1.7),
        ['#3a2550', '#6a3a4a', '#8a5438', '#b07a48', '#d8a868'][i],
        undefined,
        10,
      )
    frame(b, w, t => 0.05 + 0.05 * rnd(Math.round(t * 9)), '#241538')
    b.at(D, 0, 0, 0, () => {
      // the second window has a map board before its right half
      // bands of agate, outside in, each a rough ring
      const rough = (r, q, s = 1) =>
        Array.from({length: 16}, (_, i) => {
          const a = (i * tau) / 16,
            g = r * (1 + q * (rnd(i + Math.round(r * 50)) - 0.5))
          return [g * cos(a) * s, g * sin(a)]
        })
      ;[
        [0.86, '#7a5a4a'],
        [0.79, '#f7ecd2'],
        [0.74, mix(A, INK, 0.25)],
        [0.68, mix(B, '#ffffff', 0.2)],
        [0.63, A],
        [0.57, mix(A, INK, 0.55)],
      ].forEach(([r, c], i) => flat(b, rough(r, 0.09), -0.1 - 0.01 * i, c, 0, Y, 0, i > 2))
      rays(b, 0, Y - 0.2, 0.08, 0.52, 9, mix(B, A, 0.45), -0.168)
      for (let i = 0; i < 11; i++) {
        const a = -0.15 + (i * (PI + 0.3)) / 10,
          l = 0.13 + 0.1 * rnd(i + 3 + k)
        b.at(0.58 * cos(a), Y + 0.58 * sin(a), -0.18, 0, () =>
          b.cyl(0.036, l, 0, 0, 0, {c: [B, i % 3 ? A : '#ffffff'], n: 5, r2: 0.004, rz: a + PI / 2, glow: i % 4 === 0}),
        )
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          b.box(0.075, 0.62 - 0.09 * i, 0.03, s * (0.5 - 0.075 * i), Y + 0.08 + 0.05 * i, -0.19 + 0.006 * (i % 2), {
            c: i % 2 ? '#c93a5a' : '#ff7a7a',
          })
      b.box(1.12, 0.09, 0.16, 0, Y - 0.42, -0.18, {c: ['#a3653a', '#ffcf8a']})
      for (let i = 0; i < 5; i++) b.ball(0.03, -0.42 + 0.21 * i, Y - 0.39, -0.262, {c: '#fff0b8', glow: true, gem: true})
      const C = k % 2 ? ['#ff8f5a', '#ffd24a', '#ff8fc0'] : ['#5ff0d8', '#ffb04a', '#ff7a9a']
      pip(b, 0, Y - 0.38, 0.46, {
        a: C[0],
        d: C[1],
        crest: 'fan',
        hands:
          k % 2
            ? [[-0.42, 0.98], [0.42, 0.98]]
            : [[-0.3, 0.55], [0.28, 0.62]],
      })
      if (!(k % 2)) {
        b.bar([[0.06, Y - 0.36, -0.24], [0.05, Y - 0.1, -0.24]], 0.009, {c: '#e9d8b0', n: 3, seg: 1})
        b.ball(0.035, 0.05, Y - 0.08, -0.245, {c: '#ffd24a', detail: 0})
      }
      pip(b, -0.33, Y - 0.38, 0.33, {a: C[1], d: C[2], eyes: 1, crest: 'stalk', hands: [[-0.3, 0.5], [0.34, 0.45]]})
      b.cyl(0.09, 0.1, -0.3, Y - 0.3, -0.24, {c: ['#6d4226', '#ff9e6b'], n: 8})
      pip(b, 0.33, Y - 0.38, 0.33, {a: C[2], d: C[0], eyes: 3, crest: 'ears', hands: [[-0.36, 0.4], [0.4, 0.8]]})
      b.bar(
        [[0.2, Y - 0.3, -0.24], [0.32, Y - 0.2, -0.25], [0.48, Y - 0.08, -0.24]],
        t => 0.012 + 0.05 * t * t,
        {c: ['#86704c', '#ffe9a0'], n: 6, seg: 4},
      )
      if (k % 2)
        for (let i = 0; i < 8; i++) flat(b, starP(0.03, 4, 0.5), -0.225, C[i % 3], -0.45 + 0.13 * i, Y - 0.12 + 0.3 * rnd(i), i * 2)
    })
    for (let i = 0; i < 4; i++)
      b.ball(0.075, (i - 1.5) * hw * 0.46, y0 + 0.1, -0.235, {c: ['#3d2768', '#6b43a5'], detail: 0, s: [1.1, 1, 0.6]})
    hill(b, w, -0.258, u => 0.05 + 0.03 * rnd(Math.round(u * 8 + 9)), '#241538')
  },
  // the borer comes out where nobody asked for it
  (b, w) => {
    const {y0, hw, move} = w,
      Y = y0 + 0.86
    sky(b, w, '#d8a868', '#3a2550')
    for (let i = 0; i < 5; i++)
      hill(
        b,
        w,
        -0.056 - 0.005 * i,
        u => 1.86 - 0.38 * i + 0.08 * sin(u * 3.4 + i * 2) + 0.06 * u,
        ['#4a2a68', '#6b43a5', '#a05a5a', '#c97f4a', '#e8b878'][i],
        undefined,
        12,
      )
    frame(b, w, t => 0.05 + 0.05 * rnd(Math.round(t * 9) + 4), '#2a1838')
    flat(
      b,
      Array.from({length: 18}, (_, i) => {
        const a = (i * tau) / 18,
          r = i % 2 ? 0.72 : 0.86
        return [r * cos(a), r * sin(a)]
      }),
      -0.1,
      '#2a1838',
      0.08,
      Y,
    )
    flat(b, disc(0.6, 14), -0.108, '#120a20', 0.08, Y)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4
      b.ball(
        0.05 + 0.04 * rnd(i),
        0.08 + (0.7 + 0.18 * rnd(i + 5)) * cos(a),
        Y + (0.68 + 0.15 * rnd(i + 2)) * sin(a),
        -0.18 - 0.03 * rnd(i),
        {c: [['#6b43a5', '#b078e6'], ['#a3653a', '#e8b878'], ['#1f8a8c', '#7ff0e0']][i % 3], detail: 0, s: [1, 1, 0.6]},
      )
    }
    b.at(0.1, Y, -0.16, 0, () => {
      b.cyl(0.33, 0.52, 0.2, 0, 0, {c: ['#a8442a', '#ff9a5a'], n: 12, rz: PI / 2, s: [1, 1, 0.38]})
      for (const x of [-0.05, 0.44]) b.ring(0.335, 0.03, x, 0, 0, {c: '#e9d8b0', ry: PI / 2, n: 14, m: 4, s: [0.38, 1, 1]})
      b.cyl(0.17, 0.03, 0.2, 0.05, -0.125, {c: '#e9d8b0', n: 12, rx: PI / 2})
      b.cyl(0.135, 0.02, 0.2, 0.05, -0.142, {c: '#ffe0a0', n: 12, rx: PI / 2, glow: true})
      for (let i = 0; i < 5; i++) b.ball(0.02, -0.0 + 0.1 * i, -0.2, -0.115, {c: '#55e0d2', gem: true})
      b.box(0.6, 0.09, 0.13, 0.2, -0.33, 0, {c: '#4a342b'})
      for (let i = 0; i < 4; i++) b.cyl(0.075, 0.05, -0.03 + 0.155 * i, -0.36, -0.06, {c: '#86704c', n: 8, rx: PI / 2})
      b.bar([[0.3, 0.3, 0], [0.34, 0.52, 0], [0.48, 0.56, 0]], 0.035, {c: '#86704c', n: 5, seg: 4})
      for (const [x, y, r] of [[0.56, 0.6, 0.07], [0.67, 0.68, 0.09], [0.6, 0.77, 0.06]])
        b.ball(r, x, y, 0, {c: '#e8d8f0', detail: 0, s: [1, 1, 0.5]})
    })
    const cone = q => {
      q.cyl(0.31, 0.52, 0, 0, 0, {c: ['#7a6a9a', '#fff4dc'], n: 10, r2: 0.012, rz: PI / 2})
      for (let j = 0; j < 2; j++) {
        const p = []
        for (let i = 0; i <= 16; i++) {
          const t = i / 16,
            a = t * tau * 1.8 + j * PI,
            r = 0.325 * (1 - t)
          p.push([0.25 - 0.5 * t, r * cos(a), r * sin(a)])
        }
        q.bar(p, 0.024, {c: ['#a8442a', '#ffb84a'], n: 3, seg: 22})
      }
    }
    b.at(-0.2, Y, -0.16, 0, () => b.cyl(0.34, 0.05, -0.0, 0, 0, {c: '#e9d8b0', n: 12, rz: PI / 2, s: [1, 1, 0.38]}))
    move
      ? move(
          -0.46,
          Y,
          -0.155,
          q => q.at(0, 0, 0, 0, () => cone(q)),
          (o, t) => {
            o.scale.z = 0.34
            o.rotation.z = 0.012 * sin(t * 3)
          },
        )
      : b.at(-0.46, Y, -0.155, 0, () => cone(b), [1, 1, 0.34])
    pip(b, 0.3, Y - 0.12, 0.3, {a: '#8fdc6a', d: '#ffb04a', crest: 'cap', sit: true, z: -0.262, hands: [[-0.3, 0.75], [0.25, 0.3]]})
    b.bar([[hw * 0.7, y0 + 0.05, -0.2], [hw * 0.7, y0 + 0.5, -0.2]], 0.018, {c: '#a3653a', n: 4, seg: 1})
    b.box(0.3, 0.18, 0.02, hw * 0.7, y0 + 0.55, -0.21, {c: ['#c9a05a', '#ffe9c0'], rz: -0.12})
    for (const s of [-1, 1]) b.box(0.13, 0.03, 0.01, hw * 0.7, y0 + 0.555, -0.225, {c: '#c93a2f', rz: s * 0.75 - 0.12})
    pip(b, -hw * 0.74, y0 + 0.05, 0.36, {a: '#b078e6', d: '#55e0d2', crest: 'stalk', hands: [[-0.36, 0.98], [0.36, 0.98]]})
    for (let i = 0; i < 4; i++) b.ball(0.08, -0.3 + 0.24 * i, y0 + 0.09, -0.23, {c: ['#6d4226', '#c98a52'], detail: 0, s: [1.2, 0.9, 0.6]})
    hill(b, w, -0.258, u => 0.05 + 0.03 * rnd(Math.round(u * 8 + 4)), '#2a1838')
  },
  // nobody knows how the old bones went together, so everybody helps
  (b, w) => {
    const {y0, hw} = w
    sky(b, w, '#ffcf8a', '#a8484a')
    halo(b, 0, y0 + 1.05, 0.88, ['#c06050', '#e8905a', '#fff0b8'])
    frame(b, w, t => 0.05 + 0.05 * rnd(Math.round(t * 9) + 8), '#3a1c30')
    hill(b, w, -0.085, u => 0.46 + 0.1 * sin(u * 5 + 1), ['#7a3a5a', '#a8586a'])
    hill(b, w, -0.11, u => 0.24 + 0.05 * sin(u * 7), ['#5a2a50', '#8a4a68'])
    const N = ['#c9a878', '#fff8e0'],
      bone = (p, r = 0.03) => {
        b.bar(p, r, {c: N, n: 4, seg: p.length > 2 ? 4 : 1})
        for (const q of [p[0], p.at(-1)]) b.ball(r * 1.7, ...q, {c: '#fff4d8', detail: 0})
      }
    bone([[-0.5, y0 + 0.62, -0.16], [-0.15, y0 + 0.82, -0.16], [0.22, y0 + 0.86, -0.16], [0.44, y0 + 1.08, -0.16]], 0.035)
    for (let i = 0; i < 5; i++) {
      const x = -0.36 + 0.14 * i,
        y = y0 + 0.74 + 0.03 * i
      b.bar(
        [[x, y, -0.16], [x - 0.09, y - 0.16, -0.21], [x + 0.02, y - 0.34, -0.22]],
        t => 0.024 * (1 - t) + 0.008,
        {c: N, n: 4, seg: 4},
      )
    }
    for (let i = 0; i < 4; i++)
      b.slab(
        [[-0.05, 0], [0.05, 0], [0.02, 0.15]],
        0.03,
        -0.32 + 0.16 * i,
        y0 + 0.8 + 0.035 * i,
        -0.16,
        {c: i % 2 ? '#55e0d2' : '#fff4d8', rz: 0.15},
      )
    for (const [x, y, l] of [[-0.32, 0.64, -0.06], [0.18, 0.76, 0.07]]) {
      bone([[x, y0 + y, -0.18], [x + l, y0 + y - 0.28, -0.2], [x + l * 0.3, y0 + 0.13, -0.19]])
      b.ball(0.075, x + l * 0.3 - 0.03, y0 + 0.09, -0.2, {c: N, detail: 0, s: [1.5, 0.5, 1]})
    }
    // the skull: three sockets, horns that curl the wrong way
    b.at(0.52, y0 + 1.22, -0.175, 0, () => {
      b.ball(0.27, 0, 0, 0, {c: N, n: 10, s: [1.12, 0.92, 0.42]})
      b.slab([[-0.24, 0], [0.2, 0], [0.28, -0.08], [0.1, -0.2], [-0.14, -0.18]], 0.12, 0.02, -0.16, 0, {c: N})
      for (let i = 0; i < 5; i++)
        b.slab([[-0.025, 0], [0.0, -0.07], [0.025, 0]], 0.03, -0.13 + 0.08 * i, -0.3, -0.06, {c: '#ffffff'})
      for (const [x, y, r] of [[-0.13, 0.03, 0.08], [0.13, 0.03, 0.08], [0, 0.15, 0.055]]) {
        b.cyl(r, 0.02, x, y, -0.115, {c: '#3a1c30', n: 9, rx: PI / 2})
        b.ball(r * 0.3, x, y, -0.128, {c: '#ffb04a', glow: true, gem: true})
      }
      for (const s of [-1, 1])
        b.bar(
          [[s * 0.2, 0.14, 0], [s * 0.36, 0.3, 0], [s * 0.26, 0.46, 0], [s * 0.13, 0.38, 0]],
          t => 0.06 * (1 - t) + 0.012,
          {c: ['#a3653a', '#ffd8a0'], n: 6, seg: 7},
        )
    })
    bone([[-0.5, y0 + 0.62, -0.16], [-0.72, y0 + 0.82, -0.16], [-0.78, y0 + 1.04, -0.17]], 0.024)
    flat(b, gearP(0.11, 8), -0.21, ['#1f8a8c', '#7ff0e0'], -0.79, y0 + 1.08, 0, false)
    const lx = -0.12
    for (const s of [-1, 1])
      b.bar([[lx + s * 0.06 - 0.05, y0 + 0.05, -0.235], [lx + s * 0.06 + 0.05, y0 + 0.9, -0.2]], 0.013, {c: '#a3653a', n: 3, seg: 1})
    for (let i = 0; i < 6; i++) b.box(0.12, 0.016, 0.016, lx - 0.04 + 0.016 * i, y0 + 0.15 + 0.13 * i, -0.232 + 0.005 * i, {c: '#e8b06a'})
    pip(b, lx + 0.03, y0 + 0.86, 0.36, {a: '#5fc8b8', d: '#ff9a4a', crest: 'cap', hands: [[-0.34, 0.2], [0.5, 0.9]], z: -0.235})
    bone([[lx + 0.16, y0 + 1.16, -0.25], [lx + 0.34, y0 + 1.3, -0.25]], 0.018)
    pip(b, -hw * 0.72, y0 + 0.05, 0.4, {a: '#ff8f6a', d: '#ffe07a', eyes: 3, crest: 'ears', hands: [[-0.3, 0.4], [0.36, 0.4]]})
    b.box(0.27, 0.2, 0.012, -hw * 0.72 + 0.02, y0 + 0.21, -0.255, {c: '#fff4dc', rz: 0.1})
    for (let i = 0; i < 3; i++)
      b.box(0.17 - 0.04 * i, 0.014, 0.006, -hw * 0.72 + 0.02, y0 + 0.26 - 0.045 * i, -0.264, {c: '#5a78c0', rz: 0.1})
    bone([[hw * 0.5, y0 + 0.09, -0.22], [hw * 0.72, y0 + 0.12, -0.22]], 0.026)
    hill(b, w, -0.258, u => 0.05 + 0.025 * rnd(Math.round(u * 8 + 1)), '#3a1c30')
  },
]
S.market = [
  // the pie with a volcano: today's crust is still active
  (b, w) => {
    const {y0, hw, move} = w,
      Y = y0 + 0.42
    sky(b, w, '#ffd98a', '#d8503c')
    rays(b, 0, Y + 0.7, 0.2, 1.7, 14, '#f08a4a')
    halo(b, 0, Y + 0.78, 0.62, ['#ff9a5a', '#ffc87a', '#fff4c8'])
    frame(b, w, t => 0.05 + 0.04 * Math.abs(sin(t * 9.4)), '#5a1c34')
    hill(b, w, -0.09, u => 0.3 + 0.09 * Math.abs(sin(u * 4 + 1)), ['#1f6a64', '#3fa08a'])
    hill(b, w, -0.115, u => 0.16 + 0.07 * Math.abs(cos(u * 5)), ['#14504e', '#23786a'])
    b.lathe(
      [[0.34, 0], [0.32, 0.04], [0.1, 0.09], [0.1, 0.22], [0.5, 0.3], [0.66, 0.38], [0.7, 0.38]],
      0,
      y0 + 0.02,
      -0.17,
      {n: 14, c: ['#ab7048', '#fff0cf'], s: [1, 1, 0.34]},
    )
    b.lathe(
      [[0.5, 0], [0.66, 0.2], [0.72, 0.22], [0.7, 0.28], [0.5, 0.3]],
      0,
      Y - 0.06,
      -0.17,
      {n: 16, c: ['#b0622c', '#ffc87a'], s: [1, 1, 0.33]},
    )
    for (let i = 0; i < 9; i++)
      b.ball(0.07, -0.6 + 0.15 * i, Y + 0.2, -0.25 + 0.0014 * (i - 4) ** 2 * 6, {
        c: i % 2 ? '#ffb45a' : '#ffd99a',
        detail: 0,
        s: [1.1, 0.8, 0.6],
      })
    b.lathe(
      [[0.5, 0], [0.36, 0.2], [0.24, 0.48], [0.2, 0.62], [0.15, 0.6], [0.1, 0.5]],
      0,
      Y + 0.18,
      -0.17,
      {n: 11, c: ['#8a3f24', '#e89a4a'], s: [1, 1, 0.36]},
    )
    flat(
      b,
      disc(0.17, 12).map(([x, y]) => [x, y * 0.35]),
      -0.2,
      '#fff0a0',
      0,
      Y + 0.79,
    )
    for (const [x, l, r] of [[-0.12, 0.42, 0.045], [0.02, 0.56, 0.055], [0.14, 0.34, 0.04]]) {
      b.bar(
        [[x * 0.9, Y + 0.8, -0.2], [x * 1.6, Y + 0.8 - l * 0.5, -0.245], [x * 2.3, Y + 0.8 - l, -0.262]],
        t => r * (1 - 0.2 * t),
        {c: ['#c9205a', '#ff6f8f'], n: 5, seg: 4},
      )
      b.ball(r * 1.25, x * 2.3, Y + 0.8 - l, -0.262, {c: '#e8386a', detail: 0})
    }
    const spout = q => {
      q.bar(
        [[0, 0, 0], [0.02, 0.22, 0], [-0.02, 0.42, 0]],
        t => 0.1 * (1 - t * 0.6),
        {c: ['#ff5f7a', '#ffd24a'], n: 6, seg: 4, glow: true},
      )
      ;[
        [-0.32, 0.5, 0.075, '#ff4f7a'],
        [0.3, 0.56, 0.085, '#8a4fe0'],
        [-0.1, 0.66, 0.07, '#ffb53f'],
        [0.14, 0.76, 0.055, '#5fd38a'],
        [-0.46, 0.24, 0.06, '#8a4fe0'],
        [0.48, 0.28, 0.065, '#ff4f7a'],
      ].forEach(([x, y, r, c]) => {
        q.ball(r, x, y, 0, {c: [mix(c, INK, 0.3), mix(c, '#ffffff', 0.2)], detail: 1, s: [1, 1, 0.6]})
        q.slab([[-0.02, 0], [0.03, 0.02], [0.05, 0.09]], 0.012, x, y + r * 0.8, 0, {c: '#86c95d'})
      })
    }
    move
      ? move(0, Y + 0.8, -0.17, spout, (o, t) => {
          o.position.y += 0.03 * Math.abs(sin(t * 0.8))
          o.rotation.z = 0.025 * sin(t * 0.5)
        })
      : b.at(0, Y + 0.8, -0.17, 0, () => spout(b))
    pip(b, -hw * 0.72, y0 + 0.05, 0.5, {a: '#5fc8a0', d: '#fff4e0', crest: 'cap', hands: [[-0.3, 0.3], [0.42, 0.75]]})
    b.cyl(0.15, 0.03, -hw * 0.72 + 0.21, y0 + 0.41, -0.255, {c: ['#a8b0c0', '#fff8e8'], n: 12, rx: PI / 2, ry: 0.2})
    b.ball(0.03, -hw * 0.72 + 0.21, y0 + 0.41, -0.275, {c: '#ab7048', gem: true})
    pip(b, hw * 0.72, y0 + 0.05, 0.42, {a: '#ff9a5a', d: '#56d6b4', eyes: 3, crest: 'fan', hands: [[-0.45, 0.95], [0.3, 0.3]]})
    b.bar([[hw * 0.72 - 0.17, y0 + 0.42, -0.24], [hw * 0.72 - 0.28, y0 + 0.6, -0.24]], 0.012, {c: '#fff0cf', n: 4, seg: 1})
    b.ball(0.045, hw * 0.72 - 0.29, y0 + 0.62, -0.24, {c: '#fff0cf', n: 6, s: [0.8, 1.2, 0.4]})
    hill(b, w, -0.258, u => 0.05 + 0.025 * Math.abs(sin(u * 10)), '#5a1c34')
  },
  // nine bowls, one waiter at the side (the safety cabinet stands before the middle), and a guest who sees it coming
  (b, w) => {
    const {y0, hw} = w
    sky(b, w, '#a8f0dc', '#1f6a7a')
    rays(b, -0.05, y0 + 1.1, 0.3, 1.8, 14, '#4aa8a0')
    halo(b, -0.05, y0 + 1.15, 0.7, ['#4fb0a0', '#90dcc0', '#fff8dc'])
    frame(b, w, t => 0.05 + 0.04 * Math.abs(sin(t * 9.4)), '#0f3f48')
    hill(b, w, -0.09, u => 0.2 + 0.08 * Math.abs(sin(u * 5)), ['#c9543c', '#f08a5a'])
    hill(b, w, -0.115, u => 0.1 + 0.05 * Math.abs(cos(u * 6)), ['#8a2f3c', '#c9543c'])
    const C = ['#ff6f7a', '#ffd24a', '#5fc8d8', '#ff9a4a', '#b48af0', '#7fd87a'],
      X = t => 0.64 - 0.6 * t * t + 0.09 * sin(t * 6)
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        x = X(t),
        y = y0 + 0.62 + 0.135 * i,
        q = 0.21 - 0.045 * ((i * 5) % 3) * 0.8
      b.lathe(
        [[q * 0.35, 0], [q * 0.8, 0.05], [q, 0.13], [q * 0.9, 0.13]],
        x,
        y,
        -0.17,
        {n: 9, c: [mix(C[i % 6], INK, 0.25), C[i % 6]], s: [1, 1, 0.5], rz: 0.16 * cos(t * 5.2 + 0.4) * (0.4 + t)},
      )
      if (i % 3 === 1) b.ring(q * 0.93, 0.01, x, y + 0.08, -0.17, {c: CREAM, n: 9, m: 3, rx: PI / 2, s: [1, 0.5, 1]})
    }
    const tx = X(1),
      ty = y0 + 1.84
    for (const [x, y, q, c] of [[-0.08, 0.06, 0.06, '#ff5f8a'], [0.06, 0.05, 0.065, '#ffb53f'], [-0.01, 0.11, 0.055, '#86d95d']])
      b.ball(q, tx + x, ty + y, -0.17, {c, detail: 0, s: [1, 1, 0.6]})
    pip(b, 0.66, y0 + 0.03, 0.6, {a: '#ff8a5a', d: '#fff4e0', crest: 'none', hands: [[-0.34, 0.93], [0.34, 0.93]]})
    b.box(0.44, 0.03, 0.2, 0.66, y0 + 0.6, -0.18, {c: ['#ab7048', '#fff0cf']})
    b.slab([[-0.1, 0], [0.1, 0], [0.13, -0.17], [-0.13, -0.17]], 0.02, 0.66, y0 + 0.25, -0.265, {c: '#fff4e0'})
    pip(b, -hw * 0.7, y0 + 0.05, 0.4, {a: '#5fc8b8', d: '#ff8fb0', eyes: 1, crest: 'stalk', hands: [[-0.35, 0.95], [0.35, 0.9]]})
    hill(b, w, -0.265, u => 0.045 + 0.02 * Math.abs(sin(u * 10)), '#0f3f48')
  },
  // the melon is rented out, floor by floor
  (b, w) => {
    const {y0, hw} = w,
      Y = y0 + 0.86,
      R = 0.74
    sky(b, w, '#ffe6a0', '#5a4fb0')
    halo(b, 0, Y + 0.2, 0.95, ['#7a6ac8', '#c08ac0', '#ffc890'])
    stars(b, w, 4, CREAM, 61, 0.7)
    frame(b, w, t => 0.05 + 0.04 * Math.abs(sin(t * 9.4)), '#3a1f4a')
    hill(b, w, -0.09, u => 0.24 + 0.08 * Math.abs(sin(u * 4 + 2)), ['#1f6a64', '#3fa08a'])
    const half = (r, z, c) => flat(b, disc(r, 22), z, c, 0, Y, 0.1, false)
    b.cyl(R, 0.14, 0, Y, -0.13, {c: ['#1f6f4a', '#7fd06a'], n: 22, rx: PI / 2})
    half(R * 0.94, -0.203, '#e8f8b8')
    half(R * 0.86, -0.206, ['#ff4f6a', '#ff9a8a'])
    b.box(R * 1.66, 0.03, 0.05, 0, Y - 0.12, -0.225, {c: '#fff0cf'})
    b.box(R * 1.4, 0.03, 0.05, 0, Y + 0.28, -0.225, {c: '#fff0cf'})
    const room = (x, y, q, h, p) => {
      const o = [
        [-q, 0],
        [q, 0],
        [q, h * 0.65],
        [q * 0.6, h * 0.93],
        [0, h],
        [-q * 0.6, h * 0.93],
        [-q, h * 0.65],
      ].map(([u, v]) => [u, v - h / 2])
      flat(
        b,
        o.map(([u, v]) => [u * 1.16, v * 1.12]),
        -0.209,
        '#a82f4f',
        x,
        y + h / 2,
        0,
        false,
      )
      flat(b, o, -0.212, ['#ffb85a', '#fff0b0'], x, y + h / 2)
      if (p) pip(b, x, y, h * 0.86, {sit: true, z: -0.235, ...p})
    }
    room(-0.34, Y - 0.1, 0.13, 0.34, {a: '#5fc8b8', d: '#ff8fb0', crest: 'curl', hands: [[-0.35, 0.9], [0.3, 0.3]]})
    room(0, Y - 0.1, 0.13, 0.34)
    room(0.34, Y - 0.1, 0.13, 0.34, {a: '#b48af0', d: '#ffd24a', crest: 'ears', eyes: 1})
    room(-0.17, Y + 0.3, 0.12, 0.3, {a: '#ff9a4a', d: '#5fd8c8', crest: 'stalk'})
    room(0.17, Y + 0.3, 0.12, 0.3)
    b.lathe([[0.08, 0.0], [0.03, 0.04], [0.02, 0.12]], 0, Y + 0.14, -0.225, {n: 6, c: '#1f6f8a'})
    b.bar([[0.17, Y + 0.32, -0.23], [0.17, Y + 0.42, -0.23]], 0.01, {c: '#1f6f4a', n: 3, seg: 1})
    for (let i = 0; i < 3; i++) b.slab(leafP(0.13, 0.035), 0.01, 0.17, Y + 0.4, -0.235, {c: '#3fa85a', rz: (i - 1) * 0.8})
    room(0, Y - 0.6, 0.14, 0.42)
    b.box(0.2, 0.36, 0.02, 0, Y - 0.42, -0.226, {c: ['#14605e', '#2fa59a']})
    b.ball(0.02, 0.06, Y - 0.42, -0.245, {c: '#ffd27a', gem: true})
    for (let i = 0; i < 5; i++)
      b.slab(
        [[-0.045, 0], [0.045, 0], [0.045, -0.09], [0, -0.13], [-0.045, -0.09]],
        0.02,
        -0.18 + 0.09 * i,
        Y - 0.17,
        -0.25,
        {c: i % 2 ? '#fff4e0' : '#ff7a4a', rx: 0},
      )
    for (let i = 0; i < 7; i++)
      b.slab(
        [[-0.02, 0], [0, 0.035], [0.02, 0], [0, -0.035]],
        0.008,
        (i % 2 ? 1 : -1) * (0.27 + 0.09 * (i % 4)),
        Y - 0.24 - 0.07 * (i % 5),
        -0.21,
        {c: '#3a1428', rz: 0.3 * i},
      )
    b.bar([[0.3, Y + 0.62, -0.13], [0.36, Y + 0.8, -0.13], [0.32, Y + 0.92, -0.13]], 0.045, {c: ['#2f7f4a', '#9bd86a'], n: 6, seg: 4})
    for (const [x, y, q] of [[0.36, 1.0, 0.05], [0.45, 1.08, 0.065]])
      b.ball(q, x, Y + y, -0.13, {c: '#fff4e8', detail: 0, s: [1, 1, 0.5]})
    for (const s of [-1, 1]) {
      b.bar([[hw * 0.62 + s * 0.05, y0 + 0.04, -0.24], [0.47 + s * 0.05, Y - 0.12, -0.235]], 0.012, {c: '#e8b06a', n: 3, seg: 1})
    }
    for (let i = 0; i < 5; i++)
      b.box(0.1, 0.014, 0.014, hw * 0.62 + ((0.47 - hw * 0.62) * (i + 0.6)) / 5.6, y0 + 0.04 + ((Y - 0.16 - y0) * (i + 0.6)) / 5.6, -0.24, {
        c: '#ffd9a0',
      })
    pip(b, -hw * 0.68, y0 + 0.05, 0.42, {a: '#ff7a8a', d: '#fff0cf', crest: 'cap', eyes: 3, hands: [[-0.3, 0.3], [0.4, 0.85]]})
    b.box(0.22, 0.17, 0.1, -hw * 0.68 + 0.27, y0 + 0.13, -0.22, {c: ['#7a4a2a', '#d08a4a']})
    hill(b, w, -0.265, u => 0.045 + 0.02 * Math.abs(sin(u * 10)), '#3a1f4a')
  },
]
