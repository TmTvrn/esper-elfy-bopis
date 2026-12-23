// Walls between the big rooms of the Attic. Each one is meant to be read three times: a shape from across the floor, a thing with a
// use from five metres, and something small that rewards a guest who stops in front of it.
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {hangingVine, addFlower} from '../../props/small-plants.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  PALE = '#ffe3a6',
  WOOD = ['#5a3520', '#8a5a34'],
  W = -PI / 2
const both = (b, P, Q, R, o) => {
  b.tri(P, Q, R, o)
  b.tri(P, R, Q, o)
}
const quad = (b, A, B, C, D, o) => {
  both(b, A, B, C, o)
  both(b, A, C, D, o)
}
const sheet = (b, x0, y0, x1, y1, z, o) => quad(b, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], o)
const eyes = (b, x, y, z, s, n = 2) => {
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * 0.075 * s
    b.ball(0.032 * s, u, y, z, {c: '#fff8e2', glow: true, detail: 0})
    b.ball(0.017 * s, u, y, z - 0.024 * s, {c: '#1a1024', detail: 0})
  }
}

// The back of the charm counter: the button cabinet. A peacock of cut opal over thirty small drawers, one of them left open.
function buttons(b) {
  const x0 = -14.24,
    x1 = -10.92,
    cx = (x0 + x1) / 2,
    OP = ['#ff9ad8', '#8fe9ff', '#ffe08a', '#b79bff', '#9ff5cf']
  b.at(cx, F, 3.29, 0, () => {
    const w = (x1 - x0) / 2
    sheet(b, -w, 1.32, w, 2.56, -0.01, {c: '#4a1c5a'})
    for (const [y, h] of [[2.55, 0.09], [1.32, 0.07], [0.62, 0.07]])
      b.box(2 * w, h, 0.12, 0, y, -0.05, {c: GOLD})
    for (const s of [-1, 1]) b.box(0.08, 1.95, 0.1, s * (w - 0.04), 1.58, -0.04, {c: GOLD})
    // three rows of feathers, each a folded kite, the eye of every feather a set stone
    for (const [r0, r1, n, z] of [[0.62, 1.16, 13, -0.03], [0.4, 0.82, 10, -0.07], [0.16, 0.5, 7, -0.11]])
      for (let i = 0; i < n; i++) {
        const a0 = (PI * i) / n,
          a1 = (PI * (i + 1)) / n,
          m = (a0 + a1) / 2,
          k = 1.32,
          q = (a, r, d) => [Math.max(-w + 0.06, Math.min(w - 0.06, k * r * cos(a))), 1.36 + r * sin(a), d],
          c = OP[(i + n) % 5]
        const A = q(a0, r0, z),
          B = q(a1, r0, z),
          T = q(m, r1, z),
          M = q(m, lerp(r0, r1, 0.55), z - 0.05),
          L = q(a0 + 0.02, lerp(r0, r1, 0.6), z),
          R = q(a1 - 0.02, lerp(r0, r1, 0.6), z)
        both(b, A, M, L, {c: mix(c, '#3a1a5a', 0.35)})
        both(b, L, M, T, {c})
        both(b, B, R, M, {c: mix(c, '#3a1a5a', 0.15)})
        both(b, R, T, M, {c: mix(c, '#ffffff', 0.25)})
        both(b, A, B, M, {c: mix(c, '#3a1a5a', 0.5)})
        if (r1 > 0.6) b.ball(0.034, M[0], M[1], z - 0.06, {c: i % 2 ? '#fff2c8' : '#7ff0ea', gem: true, glow: true, s: [1, 1.3, 0.5]})
      }
    b.ball(0.15, 0, 1.42, -0.11, {c: ['#ffcf6a', '#fff2c8'], gem: true, s: [1, 1.1, 0.5]})
    const N = 10,
      u = (2 * w - 0.16) / N
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < N; i++) {
        const x = -w + 0.08 + u * (i + 0.5),
          y = 0.75 + j * 0.19,
          open = i === 6 && j === 1,
          c = ['#7a3a86', '#8c4a9a', '#6a2f78'][(i * 2 + j) % 3]
        if (open) {
          b.box(u - 0.03, 0.16, 0.15, x, y, -0.1, {c: '#c07ad0'})
          for (let k = 0; k < 7; k++)
            b.cyl(0.026, 0.014, x - 0.1 + 0.034 * k, y + 0.09 + 0.012 * (k % 2), -0.13 + 0.04 * (k % 3), {
              c: OP[k % 5],
              n: 6,
              rx: 0.5 * (k % 2),
            })
          eyes(b, x, y + 0.13, -0.06, 0.75, 3)
        } else b.box(u - 0.03, 0.16, 0.035, x, y, -0.03, {c})
        b.ball(0.02, x, y - (open ? 0.01 : 0), open ? -0.19 : -0.06, {c: OP[(i + j * 3) % 5], gem: true, detail: 0})
      }
    // a tape measure hangs out of the top row, marked in thumbs
    b.bar([[-1.1, 0.66, -0.09], [-1.08, 0.4, -0.2], [-0.95, 0.16, -0.2], [-0.8, 0.12, -0.21]], 0.02, {c: '#ffd45c', n: 4, smooth: false})
  })
  ctx.group('trail2')
  ctx.sign('Buttons by mood', cx, F + 0.655, 3.17, 0.9, 0.075, '#3a1a4a', 0, '#ffe3a6')
}

// The back of the wand stand: ribbons on their reels, tails hanging, one reel being wound by somebody small.
function ribbons(b) {
  b.at(-9.7, F, 2.8, W, () => {
    sheet(b, -0.68, 0.14, 0.68, 2.56, -0.005, {c: '#3a2560'})
    for (const s of [-1, 1]) b.box(0.05, 2.44, 0.06, s * 0.68, 1.35, -0.03, {c: GOLD})
    for (const y of [0.14, 2.57]) b.box(1.4, 0.06, 0.08, 0, y, -0.03, {c: GOLD})
    const C = ['#ff7fb4', '#ffc857', '#5fd0c8', '#a48be0', '#ff8a5a', '#8fe07a']
    for (let j = 0; j < 3; j++) {
      const y = 2.16 - j * 0.72
      b.box(1.26, 0.035, 0.05, 0, y + 0.17, -0.03, {c: WOOD[1]})
      for (let i = 0; i < 3; i++) {
        const x = -0.42 + i * 0.42,
          c = C[(i * 2 + j) % 6],
          l = 0.32 + 0.16 * randomAt2Offset(i, j + 4)
        b.cyl(0.13, 0.09, x, y, -0.09, {c: [c, mix(c, '#ffffff', 0.3)], rx: PI / 2, n: 9})
        b.cyl(0.045, 0.11, x, y, -0.1, {c: PALE, rx: PI / 2, n: 6})
        const P = [[x + 0.12, y, -0.09], [x + 0.13, y - l * 0.5, -0.13], [x + 0.1 + 0.05 * (i - 1), y - l, -0.08]]
        for (let k = 0; k < 2; k++) {
          const a = P[k],
            d = P[k + 1]
          quad(b, [a[0] - 0.035, a[1], a[2]], [a[0] + 0.035, a[1], a[2]], [d[0] + 0.035, d[1], d[2]], [d[0] - 0.035, d[1], d[2]], {
            c: mix(c, '#2a1040', k * 0.18),
          })
        }
      }
    }
    b.ball(0.085, -0.13, 0.86, -0.1, {c: ['#5fbf9a', '#a8f0c8'], s: [1, 1.15, 0.8]})
    eyes(b, -0.13, 0.9, -0.17, 0.9)
    b.bar([[-0.07, 0.83, -0.13], [0, 0.8, -0.17], [0.06, 0.76, -0.15]], 0.014, {c: '#5fbf9a', n: 3})
  })
}

// End of Paper Lane: a town cut from five sheets under the window, and beside it a honeycomb of rolled papers with one tenant.
function paper(b) {
  b.at(20.85, F, 0.02, PI, () => {
    const w = 1,
      C = ['#38306e', '#6a3f86', '#b0506e', '#e8835a', '#ffd9a0']
    for (let k = 0; k < 5; k++) {
      const z = -0.03 - 0.035 * k,
        top = i => {
          const h = [2.45, 2.05, 1.6, 1.12, 0.62][k]
          return h + (0.16 * sin(i * 1.7 + k * 2) + (i % 2 ? 0.16 : -0.06)) * (k < 4 ? 1 : 0.4)
        },
        n = 8
      for (let i = 0; i < n; i++) {
        const a = lerp(-w, w, i / n),
          c = lerp(-w, w, (i + 1) / n)
        quad(b, [a, 0.04, z], [c, 0.04, z], [c, top(i + 1), z], [a, top(i), z], {c: mix(C[k], '#ffffff', i % 2 ? 0.06 : 0)})
      }
      if (k && k < 4)
        for (let i = 0; i < 4; i++) {
          const x = -0.78 + 0.5 * i + 0.12 * (k % 2),
            y = [0, 1.5, 1.05, 0.68][k] + 0.12 * randomAt2Offset(i, k)
          sheet(b, x - 0.045, y, x + 0.045, y + 0.15, z - 0.006, {c: '#ffe08a', glow: true})
        }
    }
    b.ring(0.2, 0.018, 0.45, 2.62, -0.05, {c: GOLD, n: 12})
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 9
      both(
        b,
        [0.45, 2.62, -0.05],
        [0.45 + 0.19 * cos(a), 2.62 + 0.19 * sin(a), -0.05],
        [0.45 + 0.19 * cos(a + 0.55), 2.62 + 0.19 * sin(a + 0.55), -0.08],
        {c: i % 2 ? '#fff3da' : '#ffd98c', glow: i % 3 === 0},
      )
    }
    // two neighbours on the lowest roof share one umbrella
    for (const [x, c] of [[-0.3, '#38a8b0'], [-0.17, '#a8364f']]) {
      b.lathe([[0.055, 0], [0.03, 0.1], [0, 0.13]], x, 0.7, -0.2, {n: 5, c})
      b.ball(0.035, x, 0.85, -0.2, {c: '#fff3da', detail: 0})
    }
    b.bar([[-0.235, 0.78, -0.2], [-0.235, 1.02, -0.2]], 0.007, {c: GOLD, n: 3})
    b.lathe([[0.15, 0], [0.08, 0.07], [0, 0.1]], -0.235, 0.98, -0.2, {n: 7, c: ['#ffc857', '#f0683c']})
  })
  b.at(21.93, F, 2.4, PI / 2, () => {
    const C = ['#fff3da', '#ffcf7a', '#f0683c', '#38a8b0', '#a8364f', '#c9a4ff'],
      r = 0.13
    b.box(1.5, 0.06, 0.24, 0, 0.52, -0.1, {c: WOOD[1]})
    for (const s of [-1, 1]) b.box(0.06, 0.4, 0.2, s * 0.66, 0.3, -0.08, {c: WOOD[0]})
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < (j % 2 ? 5 : 6); i++) {
        const x = (i - (j % 2 ? 2 : 2.5)) * 0.25,
          y = 0.68 + j * 0.217
        if (y > 2.1 && Math.abs(x) > 0.45) continue
        const home = j === 4 && i === 2,
          c = C[Math.floor(randomAt2Offset(i + 3, j) * 6)],
          d = home ? 0.05 : 0.06 + 0.14 * randomAt2Offset(j, i),
          P = k => [x + r * cos(PI / 6 + (k * PI) / 3), y + r * sin(PI / 6 + (k * PI) / 3)]
        for (let k = 0; k < 6; k++) {
          const A = P(k),
            B = P(k + 1),
            q = 0.62,
            a = [x + (A[0] - x) * q, y + (A[1] - y) * q],
            e = [x + (B[0] - x) * q, y + (B[1] - y) * q]
          quad(b, [...A, 0], [...B, 0], [...B, -d], [...A, -d], {c: mix(c, '#5a2a40', 0.18 + 0.05 * k)})
          quad(b, [...A, -d], [...B, -d], [...e, -d], [...a, -d], {c: mix(c, '#ffffff', 0.2)})
          both(b, [...a, -d], [...e, -d], [x, y, -d + 0.05], {c: home ? '#ffb765' : mix(c, '#3a1a30', 0.5), glow: home})
        }
        if (home) {
          b.ball(0.055, x, y - 0.03, -0.07, {c: ['#c9a4ff', '#e8d8ff']})
          eyes(b, x, y, -0.12, 0.6)
          b.box(0.09, 0.05, 0.01, x + 0.02, y - 0.07, -0.13, {c: '#fff3da', rx: -0.5})
        }
      }
  })
  ctx.group('trail2')
  ctx.sign('Paper by the armful', 21.93 - 0.23, F + 0.52, 2.4, 0.8, 0.075, '#a8364f', W, '#fff3da')
}

// Beside the roof door it already smells of outside: cans on their rail, a weather glass, seedlings, vines that came in on their own.
function garden(b) {
  b.at(-40.17, F, 49.45, W, () => {
    // the watering rack
    for (const y of [1.0, 1.78]) b.box(2.2, 0.1, 0.05, 0, y, -0.05, {c: WOOD})
    for (const x of [-0.98, 0, 0.98]) b.box(0.09, 1.7, 0.05, x, 1.12, -0.025, {c: WOOD[0]})
    const can = (x, y, c, s) => {
      b.lathe([[0.0, 0], [0.14, 0], [0.12, 0.24], [0.1, 0.25], [0.07, 0.18]], x, y, -0.24, {n: 9, c: [mix(c, '#1a1a2a', 0.3), c]})
      b.bar([[x + s * 0.1, y + 0.06, -0.24], [x + s * 0.26, y + 0.22, -0.24], [x + s * 0.31, y + 0.29, -0.24]], 0.02, {c, n: 5})
      b.cyl(0.045, 0.03, x + s * 0.32, y + 0.3, -0.24, {c: GOLD, n: 7, rz: -s * 0.8})
      b.ring(0.105, 0.013, x - s * 0.1, y + 0.18, -0.24, {c: GOLD, n: 9})
      b.bar([[x, y + 0.34, -0.06], [x, y + 0.3, -0.2], [x, y + 0.25, -0.2]], 0.012, {c: GOLD, n: 4})
    }
    ;[
      ['#ff8a5a', -0.78, 1.36],
      ['#4fc0a0', -0.02, 1.38],
      ['#ffc857', 0.72, 1.36],
      ['#a48be0', -0.4, 0.6],
      ['#5fb0e0', 0.36, 0.6],
    ].forEach(([c, x, y], i) => can(x, y, c, i % 2 ? -1 : 1))
    for (let k = 0; k < 3; k++) b.ring(0.24 - 0.035 * k, 0.025, 0.92, 0.78, -0.09 - 0.035 * k, {c: k % 2 ? '#3f8f5a' : '#57b070', n: 14}) // the hose
    b.ball(0.05, -0.02, 1.76, -0.24, {c: ['#ff93c0', '#ffd0e2']})
    eyes(b, -0.02, 1.79, -0.29, 0.7) // somebody bathes in the green one
  })
  b.at(-40.17, F, 51.86, W, () => {
    // the weather glass
    b.lathe([[0.4, 0], [0.44, 0.05], [0.36, 0.09]], 0, 1.52, 0, {n: 16, c: ['#8d5a2b', GOLD], rx: -PI / 2})
    b.cyl(0.36, 0.02, 0, 1.52, -0.06, {c: '#fff3da', rx: PI / 2, n: 16})
    const C = ['#5fb0e0', '#8fd0e8', '#c9d8e8', '#ffe08a', '#ffc257']
    for (let i = 0; i < 5; i++) {
      const a = PI * 1.1 - (i * PI * 1.2) / 5,
        e = a - (PI * 1.2) / 5 + 0.04,
        q = (t, r) => [r * cos(t), 1.52 + r * sin(t), -0.075]
      quad(b, q(a, 0.2), q(e, 0.2), q(e, 0.33), q(a, 0.33), {c: C[i], glow: i > 2})
    }
    both(b, [-0.03, 1.5, -0.09], [0.03, 1.53, -0.09], [0.2, 1.76, -0.09], {c: '#d23a3a'})
    b.ball(0.03, 0, 1.52, -0.09, {c: GOLD})
    b.cyl(0.035, 0.62, 0, 0.78, -0.06, {c: '#ffe9cc', n: 6})
    b.cyl(0.02, 0.4, 0, 0.68, -0.09, {c: '#ff5a5a', glow: true, n: 5})
    b.ball(0.07, 0, 0.44, -0.07, {c: '#ff5a5a', gem: true, glow: true})
    b.box(0.3, 0.9, 0.03, 0, 0.78, -0.02, {c: WOOD})
  })
  b.box(0.34, 0.05, 3.0, -40.36, F + 0.24, 50, {c: WOOD[1]})
  for (const z of [48.6, 50, 51.4]) b.box(0.28, 0.24, 0.06, -40.34, F + 0.12, z, {c: WOOD[0]})
  for (let i = 0; i < 8; i++) {
    const z = 48.68 + i * 0.38,
      c = ['#c2603a', '#e0854a'][i % 2]
    b.lathe([[0.06, 0], [0.085, 0.13], [0.095, 0.15]], -40.37, F + 0.265, z, {n: 7, c})
    addFlower(b, -40.37, F + 0.38, z, 0.75 + 0.4 * randomAt2Offset(i, 2), ['#ff9ec4', '#ffc857', '#c9a4ff'][i % 3])
  }
  for (const [z, l, s] of [[48.35, 1.1, 1], [50.75, 1.7, 2], [51.25, 1.2, 3], [52.3, 1.9, 4]])
    hangingVine(b, -40.46, F + 2.36, z, l, s)
  for (const z of [52.42]) {
    b.box(0.05, 0.5, 0.05, -40.5, F + 2.05, z, {c: GOLD})
    b.ball(0.1, -40.58, F + 1.86, z, {c: '#ffe2a0', gem: true, glow: true, s: [1, 1.5, 1]})
  }
  ctx.group('trail2')
  ctx.sign('Full left. Empty right.', -40.26, F + 1.0, 49.45, 0.9, 0.08, '#5a3520', W, '#ffe3a6')
  ctx.sign('Garden weather', -40.27, F + 1.03, 51.86, 0.42, 0.07, '#5a3520', W, '#ffe3a6')
}

// The outer wall of the Orchard shop: the range at dusk, cut in wood, over the shelf where walkers leave ropes, lamps and boots.
function gear(b) {
  b.at(28.72, F, 51.99, PI, () => {
    const w = 1.52
    sheet(b, -w, 1.95, w, 5.0, -0.012, {c: '#6a3f86'})
    const L = [['#ffb27a', 3.9, 0.5], ['#e0708a', 3.45, 0.6], ['#8a3f7c', 2.95, 0.55], ['#3a5a6e', 2.45, 0.4], ['#2f7a5c', 2.15, 0.18]]
    L.forEach(([c, h, a], k) => {
      const n = 7,
        z = -0.03 - 0.035 * k,
        Y = i => h + a * ((i + k) % 2 ? 1 : 0.1) * (0.6 + 0.5 * randomAt2Offset(i, k + 2))
      for (let i = 0; i < n; i++) {
        const x = lerp(-w, w, i / n),
          X = lerp(-w, w, (i + 1) / n)
        quad(b, [x, 1.95, z], [X, 1.95, z], [X, Y(i + 1), z], [x, Y(i), z], {c: mix(c, '#2a1040', i % 2 ? 0.14 : 0)})
      }
    })
    b.ball(0.27, 0.62, 4.45, -0.05, {c: ['#ffd98c', '#fff2c8'], glow: true, s: [1, 1, 0.25]})
    b.ring(0.42, 0.022, 0.62, 4.45, -0.06, {c: GOLD, n: 18, s: [1, 1, 1]})
    for (let i = 0; i < 9; i++)
      b.ball(0.028, -1.3 + i * 0.3, 4.55 + 0.3 * randomAt2Offset(i, 8), -0.03, {c: '#fff2c8', glow: true, detail: 0})
    for (const [y, h] of [[5.02, 0.1], [1.93, 0.09]])
      b.box(2 * w + 0.1, h, 0.14, 0, y, -0.06, {c: WOOD})
    for (const s of [-1, 1]) b.box(0.1, 3.1, 0.12, s * w, 3.45, -0.05, {c: WOOD})
    // a lit path of pins climbs the range
    for (const [i, [x, y]] of [[-1.2, 2.25], [-0.8, 2.55], [-0.35, 2.5], [0.05, 2.85], [0.45, 3.1], [0.3, 3.5]].entries())
      b.ball(0.03, x, y, -0.2, {c: i === 5 ? '#ff7f8f' : '#ffe28a', glow: true, gem: true})
    // pegs: ropes in three colours, two lamps
    for (let i = 0; i < 5; i++) {
      const x = -1.2 + i * 0.6
      b.cyl(0.022, 0.16, x, 1.74, -0.08, {c: GOLD, rx: PI / 2, n: 5})
      if (i % 2) {
        b.bar([[x, 1.74, -0.12], [x, 1.6, -0.12]], 0.01, {c: GOLD, n: 3})
        b.lathe([[0.0, 0], [0.08, 0.03], [0.09, 0.18], [0.04, 0.25]], x, 1.34, -0.13, {n: 6, c: ['#ffcf6a', '#fff2c8'], glow: true})
        b.lathe([[0.1, 0], [0.05, 0.07], [0, 0.09]], x, 1.56, -0.13, {n: 6, c: '#8a5a34'})
      } else
        for (let k = 0; k < 3; k++)
          b.ring(0.15 - 0.012 * k, 0.018, x, 1.56, -0.07 - 0.035 * k, {c: ['#ff8a5a', '#5fd0c8', '#ffc857'][i / 2], n: 10, s: [1, 1.25, 1]})
    }
    // the boot shelf, and the one boot that has been let
    b.box(2.9, 0.06, 0.32, 0, 0.56, -0.16, {c: WOOD})
    b.box(2.9, 0.06, 0.32, 0, 0.12, -0.16, {c: WOOD})
    for (const s of [-1.4, 0, 1.4]) b.box(0.07, 0.56, 0.28, s, 0.3, -0.15, {c: WOOD[0]})
    const boot = (x, y, c, s) => {
      b.lathe(
        [[0.075 * s, 0], [0.07 * s, 0.2 * s], [0.085 * s, 0.24 * s], [0.06 * s, 0.23 * s]],
        x,
        y,
        -0.13,
        {n: 7, c: [mix(c, '#1a1024', 0.3), c]},
      )
      b.ball(0.085 * s, x, y + 0.055 * s, -0.13 - 0.09 * s, {c, s: [0.85, 0.62, 1.3]})
      b.box(0.15 * s, 0.025, 0.3 * s, x, y + 0.01, -0.13 - 0.05 * s, {c: '#2a1a24'})
    }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 6; i++) {
        const y = j ? 0.59 : 0.15,
          x = -1.22 + i * 0.49,
          c = ['#d2694a', '#4f9a8a', '#e0a84a', '#8a5fb0', '#c0506e'][(i + j * 2) % 5],
          s = 0.8 + 0.4 * randomAt2Offset(i, j + 5)
        if (j && i === 3) {
          boot(x, y, '#e0a84a', 1.35)
          b.ball(0.075, x, y + 0.36, -0.13, {c: ['#8fd86a', '#d0f0a0']})
          eyes(b, x, y + 0.38, -0.2, 0.9, 3)
          for (const q of [-1, 1])
            b.bar([[x + q * 0.03, y + 0.42, -0.13], [x + q * 0.07, y + 0.5, -0.13]], 0.008, {c: '#8fd86a', n: 3})
        } else for (const d of [-0.085, 0.085]) boot(x + d, y, c, s)
      }
  })
  ctx.group('trail2')
  ctx.sign('Dry boots walk further', 28.72, F + 1.1, 51.99 + 0.035, 1.1, 0.075, '#5a3520', PI, '#ffe3a6')
  // outside the rail the pier of the house wears a fall of blossom
  for (let i = 0; i < 9; i++) {
    const z = 52.25 + i * 0.27
    hangingVine(b, 39.8, F + 2.6 + 0.25 * (i % 3), z, 1.1 + 1.3 * randomAt2Offset(i, 6), i * 1.7)
    if (i % 2)
      b.ball(0.09, 39.72, F + 1.7 + 0.5 * randomAt2Offset(i, 3), z, {c: i % 4 === 1 ? '#ff93c0' : '#ffd0e2', gem: true, s: [1, 1.4, 1]})
  }
  b.bar([[39.8, F + 2.62, 52.1], [39.76, F + 2.9, 53.2], [39.8, F + 2.7, 54.6]], 0.05, {c: WOOD[1], n: 5})
}

// The dial sign's back carries the tide it tells.
function dial(b) {
  b.at(-13.86, F, 11.35, 0, () => {
    b.box(0.8, 0.86, 0.012, 0, 2.16, -0.004, {c: '#17304e'})
    b.ring(0.33, 0.03, 0, 2.18, -0.03, {c: GOLD, n: 16})
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 6; i++) {
        const x = -0.27 + i * 0.09,
          h = 0.1 + 0.07 * ((i + k) % 2),
          y = 1.94 + k * 0.1,
          z = -0.02 - 0.012 * k
        quad(b, [x, y, z], [x + 0.09, y, z], [x + 0.09, y + 0.1 + 0.07 * ((i + k + 1) % 2), z], [x, y + h, z], {
          c: ['#8fe9ff', '#3f9fd0', '#2a6aa8'][k],
        })
      }
    b.ball(0.055, 0.1, 2.36, -0.04, {c: '#ffe08a', glow: true, gem: true})
  })
}

// Hushery is looked after: a scarf, a darned place, a pocket for notes nobody reads aloud.
function hushery(b) {
  const F = 12.24 // on a cushion of moss
  b.lathe([[1.2, -0.16], [1.05, -0.03], [0.9, 0.0], [0, 0.0]], -29.4, F, 3.1, {n: 14, c: ['#1f6a5c', '#3f9a7a']})
  const C = ['#ff9ab0', '#ffd98c', '#8fe0cf']
  for (let k = 0; k < 5; k++)
    b.lathe([[0.2, 0], [0.262, 0.03], [0.2, 0.062]], -29.87, F + 1.0 + k * 0.055, 3.37, {n: 9, c: C[k % 3], s: [1, 1, 1.02]})
  b.at(-29.82, F, 3.66, PI, () => {
    for (let k = 0; k < 6; k++) b.box(0.13, 0.06, 0.035, 0.012 * k, 0.98 - k * 0.062, -0.02 - 0.012 * k, {c: C[k % 3]})
    for (let i = 0; i < 4; i++)
      b.bar([[0.02 + i * 0.033, 0.62, -0.085], [0.025 + i * 0.036, 0.53, -0.09]], 0.007, {c: '#fff3da', n: 3, smooth: false})
  })
  b.at(-28.87, F + 1.42, 3.47, PI, () => {
    sheet(b, -0.1, -0.13, 0.1, 0.12, -0.012, {c: '#e0708a'})
    sheet(b, -0.05, -0.04, 0.07, 0.07, -0.018, {c: '#ffc857'})
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        b.box(0.045, 0.012, 0.012, s * 0.1, -0.11 + i * 0.052, -0.018, {c: '#fff3da'})
        if (i < 4) b.box(0.012, 0.045, 0.012, -0.075 + i * 0.05, s * 0.125, -0.018, {c: '#fff3da'})
      }
  })
  b.at(-29.4, F, 4.03, PI, () => {
    both(b, [-0.2, 0.56, -0.0], [0.2, 0.56, -0.0], [0, 0.25, -0.05], {c: '#6a4ab0'})
    both(b, [-0.2, 0.56, 0], [-0.13, 0.3, -0.03], [0, 0.25, -0.05], {c: '#5a3a9a'})
    both(b, [0.2, 0.56, 0], [0.13, 0.3, -0.03], [0, 0.25, -0.05], {c: '#7d5cc4'})
    b.box(0.4, 0.035, 0.03, 0, 0.565, -0.012, {c: '#ffd98c'})
    for (const [x, r, c] of [[-0.08, 0.2, '#fff3da'], [0.05, -0.15, '#ffd0e2']])
      b.box(0.13, 0.16, 0.008, x, 0.63, 0.005, {c, rz: r})
    b.ball(0.03, 0, 0.33, -0.055, {c: GOLD, gem: true})
    b.ball(0.045, 0.16, 0.62, -0.03, {c: ['#c9a4ff', '#f0e4ff']})
    eyes(b, 0.16, 0.64, -0.07, 0.5)
  })
}

// Above the roof door: a fan of canes for the climbers, and the kite that got away from Paper Lane.
function canes(b) {
  b.at(-40.44, F, 50.1, W, () => {
    const q = (t, r, z = -0.05) => [2.75 * r * cos(t), 2.72 + 2.45 * r * sin(t), z],
      G = ['#2f7f4f', '#4fae62', '#8fd06a', '#ff93c0']
    for (let i = 0; i < 11; i++) {
      const t = (PI * (i + 0.5)) / 11
      b.bar([q(t, 0.12), q(t, 1)], 0.028, {c: WOOD, n: 4, seg: 1})
    }
    for (const r of [0.42, 0.72, 1])
      b.bar(
        Array.from({length: 13}, (_, i) => q(PI * (0.045 + (0.91 * i) / 12), r, -0.085)),
        0.022,
        {c: WOOD[1], n: 4, seg: 16},
      )
    b.box(5.7, 0.08, 0.1, 0, 2.66, -0.05, {c: WOOD})
    for (let i = 0; i < 66; i++) {
      const r = i < 24 ? 0.72 : i < 50 ? 1 : 0.42,
        t = PI * (0.05 + 0.9 * randomAt2Offset(i, 1)),
        p = q(t + 0.03 * sin(i), r + 0.09 * (randomAt2Offset(i, 2) - 0.5), -0.12)
      b.ball(0.075 + 0.06 * randomAt2Offset(i, 3), ...p, {c: G[i % 9 === 4 ? 3 : i % 3], gem: true, s: [1.1, 1.5, 0.6]})
    }
    const K = [-1.35, 4.05, -0.24],
      k = (x, y, z = 0) => [K[0] + x * 0.9 - y * 0.35, K[1] + y * 0.9 + x * 0.35, K[2] + z],
      T = k(0, 0.72),
      L = k(-0.46, 0.18, 0.04),
      R = k(0.46, 0.18, 0.04),
      B = k(0, -0.75),
      M = k(0, 0.18, -0.1)
    for (const [P, Q, c] of [[T, L, '#ff7a55'], [R, T, '#ffcf5a'], [L, B, '#ffe9c4'], [B, R, '#e8583c']])
      both(b, P, Q, M, {c})
    b.bar([B, k(0.25, -1.05), k(-0.05, -1.35), k(0.3, -1.7), k(0.05, -2)], 0.012, {c: '#ffe3a6', n: 3, seg: 10})
    for (const [x, y, c] of [[0.2, -1.02, '#8fd6d0'], [0, -1.38, '#ffb7c4'], [0.26, -1.72, '#8fd6d0']]) {
      const o = k(x, y, -0.02)
      for (const e of [-1, 1]) both(b, o, [o[0] + e * 0.15, o[1] + 0.08, o[2]], [o[0] + e * 0.15, o[1] - 0.08, o[2]], {c})
    }
  })
}

// The Atelier workshop seen through its window: three gowns on their stands against the lamp, and the smallest seamstress at the sill.
function workshop(b) {
  b.at(-10, F, 0.44, PI, () => {
    const w = 0.8,
      y0 = 0.78,
      y1 = 2.95,
      M = GOLD,
      INK = '#4a2358',
      arch = []
    for (let i = 0; i <= 10; i++) {
      const a = (PI * i) / 10
      arch.push([w * cos(a), y1 - 0.5 + 0.5 * sin(a)])
    }
    // lamplit pane in four steps, pale in the middle
    const pane = (k, z, c) => {
      const P = [[w * k, y0 + 0.04], ...arch.map(([x, y]) => [x * k, lerp(y0 + 1, y, 0.4 + 0.6 * k)]), [-w * k, y0 + 0.04]]
      for (let i = 1; i < P.length - 1; i++) both(b, [...P[0], z], [...P[i], z], [...P[i + 1], z], {c})
    }
    sheet(b, -0.86, 0.12, 0.86, 3.1, 0.0, {c: '#5a2a74'})
    pane(1, -0.01, '#ffb27a')
    pane(0.82, -0.014, '#ffc48a')
    pane(0.6, -0.018, '#ffd9a4')
    // gowns as cut shapes: a bell, a comet, a tower of puffs, each on one leg
    const cut = (cx, z, s, pts) => {
      const P = [
        ...pts,
        ...pts.slice().reverse()
          .map(([x, y]) => [-x, y]),
      ]
      for (let i = 0; i < pts.length - 1; i++) {
        const [r0, h0] = pts[i],
          [r1, h1] = pts[i + 1]
        quad(
          b,
          [cx - r0 * s, y0 + h0 * s, z],
          [cx + r0 * s, y0 + h0 * s, z],
          [cx + r1 * s, y0 + h1 * s, z],
          [cx - r1 * s, y0 + h1 * s, z],
          {c: INK},
        )
      }
      b.box(0.02, 0.34 * s, 0.01, cx, y0 + 0.17 * s, z, {c: INK})
      b.box(0.2 * s, 0.02, 0.01, cx, y0 + 0.05, z, {c: INK})
    }
    cut(0.46, -0.03, 1.08, [[0.27, 0.3], [0.22, 0.5], [0.07, 0.95], [0.13, 1.22], [0.045, 1.34], [0.045, 1.4], [0.21, 1.55], [0.0, 1.48]])
    cut(-0.05, -0.045, 1.2, [[0.12, 0.28], [0.1, 0.7], [0.065, 0.95], [0.12, 1.18], [0.04, 1.3], [0.05, 1.36], [0.0, 1.36]])
    both(b, [-0.12, y0 + 0.95, -0.045], [-0.42, y0 + 0.3, -0.045], [-0.16, y0 + 0.34, -0.045], {c: INK})
    for (const q of [-1, 1])
      b.bar(
        [[-0.05 + q * 0.1, y0 + 1.4, -0.045], [-0.05 + q * 0.24, y0 + 1.62, -0.045], [-0.05 + q * 0.17, y0 + 1.78, -0.045]],
        0.014,
        {c: INK, n: 4, seg: 3},
      )
    cut(-0.53, -0.03, 1, [
      [0.18, 0.3],
      [0.21, 0.42],
      [0.12, 0.56],
      [0.17, 0.68],
      [0.1, 0.82],
      [0.13, 0.94],
      [0.06, 1.02],
      [0.12, 1.2],
      [0.04, 1.32],
      [0.0, 1.32],
    ])
    b.bar([[0.12, y1 - 0.02, -0.03], [0.12, 2.62, -0.03]], 0.008, {c: INK, n: 3, seg: 1})
    b.lathe([[0.13, -0.02], [0.05, 0.1], [0.02, 0.13]], 0.12, 2.52, -0.04, {n: 7, c: INK})
    b.ball(0.045, 0.12, 2.5, -0.05, {c: '#fff4cf', glow: true, detail: 0})
    // frame, glazing bars and a deep sill
    b.bar(
      [[w, y0, -0.05], [w, y1 - 0.5, -0.05], ...arch.slice(1, -1).map(p => [...p, -0.05]), [-w, y1 - 0.5, -0.05], [-w, y0, -0.05]],
      0.045,
      {c: M, n: 5, seg: 22, smooth: false},
    )
    for (const x of [-0.27, 0.27]) b.box(0.024, 1.9, 0.03, x, y0 + 0.95, -0.05, {c: M})
    b.box(2 * w, 0.024, 0.03, 0, y0 + 1.02, -0.05, {c: M})
    b.box(1.76, 0.06, 0.24, 0, y0 - 0.03, -0.11, {c: ['#e8c8b4', '#fff0e2']})
    for (const s of [-1, 1]) b.box(0.07, 0.2, 0.16, s * 0.6, y0 - 0.15, -0.08, {c: M})
    // on the sill: reels, a pincushion fruit, and a worm with a thimble hat threading a needle
    for (const [x, c] of [[0.62, '#ff7fb4'], [0.5, '#5fd0c8']]) {
      b.cyl(0.045, 0.09, x, y0 + 0.05, -0.14, {c, n: 8})
      for (const y of [0, 0.095]) b.cyl(0.055, 0.014, x, y0 + y + 0.005, -0.14, {c: '#fff0c8', n: 8})
    }
    b.ball(0.075, -0.56, y0 + 0.06, -0.14, {c: ['#c23a5a', '#ff7f8f'], detail: 1, s: [1, 0.8, 1]})
    for (let i = 0; i < 5; i++)
      b.bar(
        [[-0.56, y0 + 0.06, -0.14], [-0.56 + 0.1 * cos(i * 1.3), y0 + 0.17, -0.14 + 0.06 * sin(i * 1.3)]],
        0.004,
        {c: '#ffffff', n: 3, seg: 1},
      )
    b.bar(
      [[0.2, y0 + 0.02, -0.15], [0.1, y0 + 0.05, -0.15], [0.04, y0 + 0.13, -0.15], [0.03, y0 + 0.2, -0.15]],
      t => 0.034 - 0.004 * t,
      {c: ['#7fc8ff', '#c9ecff'], n: 6, seg: 7},
    )
    b.lathe([[0.045, 0], [0.036, 0.05], [0, 0.06]], 0.03, y0 + 0.225, -0.15, {n: 7, c: M})
    eyes(b, 0.03, y0 + 0.19, -0.18, 0.62, 3)
    b.bar([[-0.06, y0 + 0.03, -0.17], [-0.1, y0 + 0.26, -0.17]], 0.006, {c: '#ffffff', n: 3, seg: 1})
    // the lower wall: a smocked panel, so the plain part under the sill has a hand in it
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 3; j++) {
        const x = -0.77 + 0.22 * i,
          y = 0.16 + 0.17 * j,
          d = (i + j) % 2
        both(b, [x - 0.11, y + 0.085, -0.012], [x, y, -0.05], [x + 0.11, y + 0.085, -0.012], {c: d ? '#8a4aa0' : '#9d5cb4'})
        both(b, [x - 0.11, y + 0.085, -0.012], [x, y + 0.17, -0.05], [x + 0.11, y + 0.085, -0.012], {c: d ? '#7a3a90' : '#b070c4'})
      }
  })
  ctx.sign('Sewn tonight, worn tomorrow', -10, F + 0.745, 0.69, 0.9, 0.055, '#5a2a74', PI, '#ffe3a6')
}

// The back of the Lamp Studio: a fruit tree trained flat along wires, in a tub somebody has moved into.
function espalier(b) {
  b.at(27.45, F, 47.13, PI, () => {
    const tx = 0.72,
      M = GOLD,
      G = ['#2f7f4f', '#4fae62', '#8fd06a']
    for (const y of [1.5, 2.05, 2.6]) {
      b.bar([[-0.98, y, -0.05], [0.98, y, -0.05]], 0.007, {c: M, n: 3, seg: 1})
      for (const s of [-1, 1]) b.ball(0.022, s * 0.98, y, -0.05, {c: M, detail: 0})
    }
    b.lathe([[0.17, 0], [0.23, 0.36], [0.25, 0.38], [0.22, 0.4]], tx, 0, -0.27, {n: 9, c: ['#b5522f', '#e88a4a']})
    b.ball(0.2, tx, 0.37, -0.27, {c: '#3a2436', detail: 1, s: [1, 0.25, 1]})
    b.bar(
      [[tx, 0.36, -0.24], [tx + 0.03, 1, -0.12], [tx - 0.02, 1.8, -0.07], [tx, 2.72, -0.06]],
      t => 0.05 * (1 - 0.55 * t),
      {c: WOOD, n: 6, seg: 12},
    )
    for (const [y, l] of [[1.5, 0.55], [2.05, 1.55], [2.6, 1.62]]) {
      b.bar(
        [[tx, y - 0.14, -0.08], [tx - 0.16, y - 0.01, -0.07], [tx - l, y + 0.01, -0.06]],
        t => 0.03 * (1 - 0.6 * t),
        {c: WOOD, n: 5, seg: 7},
      )
      b.bar([[tx, y - 0.12, -0.08], [tx + 0.12, y, -0.07], [tx + 0.24, y + 0.02, -0.06]], 0.018, {c: WOOD, n: 4, seg: 4})
      const n = Math.round(l / 0.085)
      for (let i = 0; i < n; i++) {
        const x = tx + 0.22 - ((l + 0.2) * (i + 0.5)) / n,
          u = randomAt2Offset(i, y * 7),
          a = (i % 2 ? 1 : -1) * (0.5 + 0.6 * u),
          L = 0.17 + 0.07 * u,
          c = G[i % 3],
          q = [x + L * sin(a), y + 0.02 + L * cos(a) * (i % 3 ? 1 : -0.8)],
          m = [(x + q[0]) / 2, (y + q[1]) / 2],
          d = [(q[1] - y) * 0.32, -(q[0] - x) * 0.32],
          z = -0.075 - 0.05 * u
        both(b, [x, y, z], [m[0] + d[0], m[1] + d[1], z - 0.035], [...q, z - 0.02], {c})
        both(b, [x, y, z], [...q, z - 0.02], [m[0] - d[0], m[1] - d[1], z - 0.03], {c: mix(c, '#133a2c', 0.3)})
      }
      for (let i = 0; i < Math.round(l * 2.6); i++) {
        const x = tx - 0.1 - ((l - 0.1) * (i + 0.6)) / Math.round(l * 2.6),
          c = ['#ff8a4a', '#ff5f7a', '#ffcf5a'][(i + Math.round(y * 3)) % 3]
        b.bar([[x, y, -0.07], [x, y - 0.1, -0.11]], 0.007, {c: WOOD[0], n: 3, seg: 1})
        b.ball(0.068, x, y - 0.17, -0.12, {c: [mix(c, '#8a2030', 0.3), c], detail: 1, s: [1, 1.15, 0.9]})
      }
    }
    // the tub's tenant, a tiny lamp, and a wicker tray with two windfalls
    eyes(b, tx - 0.04, 0.44, -0.46, 0.8, 3)
    b.ball(0.05, tx - 0.04, 0.42, -0.42, {c: '#6fbf8a', detail: 1})
    b.bar([[tx + 0.14, 0.4, -0.33], [tx + 0.16, 0.6, -0.38], [tx + 0.09, 0.62, -0.42]], 0.008, {c: M, n: 3, seg: 4})
    b.ball(0.028, tx + 0.09, 0.585, -0.42, {c: '#ffe3a0', glow: true, detail: 0})
    b.at(tx - 0.42, 0, -0.3, 0.3, () => {
      b.lathe([[0.12, 0], [0.17, 0.09], [0.15, 0.09], [0.11, 0.02]], 0, 0, 0, {n: 9, c: ['#a5703a', '#d9a25a']})
      for (const s of [-1, 1]) b.ball(0.055, s * 0.055, 0.075, 0.02 * s, {c: s > 0 ? '#ff8a4a' : '#ffcf5a', detail: 1})
    })
  })
  ctx.sign('Windfalls are for whoever bends down', 26.95, F + 1.24, 47.2, 0.62, 0.07, '#5a2f22', PI, '#ffe3a6')
}

export function buildWallCorners() {
  const b = builder()
  buttons(b)
  ribbons(b)
  paper(b)
  garden(b)
  gear(b)
  dial(b)
  hushery(b)
  workshop(b)
  espalier(b)
  canes(b)
  addTopFloorMeshes(b, 'wall corners')
}
