// One great lamp for each Attic land, large enough to be read from the other side of the spring: a sleeping moon for the Cloud Garden,
// a folded lantern dragonet for Paper Lane, an open blossom for the Orchard Trail. And in each land one small thing at knee height.
import {ctx} from '../../core/scene-context.mjs'
import {mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  PALE = '#ffe3a6',
  BARK = '#6b4126'
const both = (b, P, Q, R, o) => {
  b.tri(P, Q, R, o)
  b.tri(P, R, Q, o)
}
const thread = (b, x, y, z, top) =>
  b.bar([[x, y, z], [x, top, z]], 0.014, {c: GOLD, n: 4, smooth: false})

// ---- the moon asleep: twelve sewn wedges, a face that dreams towards the spring, three clouds for a pillow
function moon(b) {
  b.at(-18.3, F + 4.08, 34.7, PI / 2, () => {
    const R = 1.42,
      n = 14,
      a0 = rad => -2.5 + rad * 5.0,
      out = i => {
        const a = a0(i / n) + PI
        return [R * cos(a), R * sin(a)]
      },
      inn = i => {
        const u = i / n,
          a = a0(u) + PI,
          k = sin(PI * u),
          q = R * (1 - 0.02 - 0.62 * Math.pow(k, 0.75))
        return [q * cos(a) + 0.0, q * sin(a)]
      }
    const INK = ['#fff0b8', '#ffdf8e', '#ffd070', '#f7bd5c']
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        const [ax, ay] = out(i),
          [bx, by] = out(i + 1),
          [cx, cy] = inn(i + 1),
          [dx, dy] = inn(i),
          k = j => 0.3 * sin((PI * j) / n),
          m = j => {
            const [p, q] = out(j),
              [r, t] = inn(j)
            return [p * 0.45 + r * 0.55, q * 0.45 + t * 0.55, s * k(j)]
          }
        const A = [ax, ay, 0],
          B = [bx, by, 0],
          C = [cx, cy, 0],
          D = [dx, dy, 0],
          M = m(i),
          N = m(i + 1),
          c = INK[(i * 3 + (s > 0)) % 4]
        both(b, A, B, N, {c: mix(c, '#e08a5a', 0.12), glow: true})
        both(b, A, N, M, {c, glow: true})
        both(b, M, N, C, {c: mix(c, '#c9709a', 0.22), glow: true})
        both(b, M, C, D, {c: mix(c, '#c9709a', 0.34), glow: true})
      }
    b.bar(
      Array.from({length: n + 1}, (_, i) => [...out(i), 0]),
      0.035,
      {c: GOLD, n: 4, smooth: false},
    )
    for (const s of [-1, 1]) {
      // lashes, a smile and a warm cheek on either side
      b.bar([[-1.16, 0.2, s * 0.27], [-1.0, 0.09, s * 0.335], [-0.82, 0.16, s * 0.32]], 0.024, {c: '#6a3a78', n: 4})
      for (let i = 0; i < 3; i++)
        b.bar(
          [[-1.1 + 0.11 * i, 0.12 - 0.02 * (i === 1), s * 0.32], [-1.14 + 0.12 * i, 0.0, s * 0.36]],
          0.014,
          {c: '#6a3a78', n: 3, smooth: false},
        )
      b.bar([[-1.02, -0.36, s * 0.3], [-0.88, -0.43, s * 0.31], [-0.76, -0.34, s * 0.29]], 0.022, {c: '#b0486a', n: 4})
      b.ball(0.11, -1.14, -0.2, s * 0.26, {c: '#ff9a8a', glow: true, s: [1.2, 0.7, 0.4]})
    }
    for (const [x, y, z, r] of [
      [-0.75, -1.36, 0.1, 0.4],
      [-0.25, -1.5, -0.12, 0.5],
      [0.35, -1.42, 0.1, 0.42],
      [0.72, -1.5, -0.06, 0.27],
      [-1.12, -1.46, -0.05, 0.27],
    ])
      b.ball(r, x, y, z, {c: ['#8f7bd8', '#e4d8ff'], glow: true, s: [1.15, 0.72, 0.8], detail: 1})
    for (let i = 0; i < 7; i++) {
      const x = -0.35 + i * 0.26,
        l = 0.4 + 0.55 * randomAt2Offset(i, 3) + 0.1 * (i % 3)
      b.bar([[x, 0.95 - 0.12 * i, 0], [x, 0.95 - 0.12 * i - l, 0]], 0.008, {c: GOLD, n: 3, smooth: false})
      b.ball(0.075 + 0.03 * (i % 2), x, 0.9 - 0.12 * i - l, 0, {c: i % 2 ? '#9fe6ff' : '#fff2c8', gem: true, glow: true, s: [1, 1.5, 0.6]})
    }
    for (const x of [-0.6, 0.45]) thread(b, x, x < 0 ? 1.28 : 1.34, 0, 2.0)
  })
}

// ---- the dragonet: a folded paper train that looks across the water
function dragonet(b) {
  const N = 44,
    x0 = -8.6,
    x1 = 9.2,
    p = u => [lerp(x0, x1, u), F + 3.75 + 0.42 * sin(u * 11) + 0.5 * u * u, 13.05 + 0.2 * sin(u * 8 + 1)],
    r = u => 0.42 * Math.pow(sin(PI * Math.min(1, u * 0.52 + 0.05)), 0.7),
    INK = ['#ffcf7a', '#f0683c', '#ffe2ac', '#e04a3a', '#ffcf7a', '#38a8b0'],
    n = 8
  const ring = i => {
    const u = i / N,
      c = p(u),
      q = r(u) * (i % 2 ? 1 : 0.7)
    return Array.from({length: n}, (_, j) => {
      const a = (tau * (j + 0.5)) / n
      return [c[0], c[1] + q * sin(a), c[2] + q * cos(a) * 0.92]
    })
  }
  for (let i = 0; i < N; i++) {
    const A = ring(i),
      B = ring(i + 1),
      c = INK[i % 6]
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        o = {c: mix(c, '#8a2a4a', 0.32 * (0.5 - 0.5 * sin((tau * (j + 1)) / n))), glow: true}
      both(b, A[j], A[k], B[k], o)
      both(b, A[j], B[k], B[j], o)
    }
    if (i % 3 === 1 && i > 2) {
      const [x, y, z] = p(i / N),
        q = r(i / N)
      both(b, [x - 0.2, y + q * 0.7, z], [x + 0.2, y + q * 0.7, z], [x - 0.12, y + q + 0.34, z], {c: i % 2 ? '#fff3da' : '#e8583c'})
    }
  }
  for (const u of [0.1, 0.36, 0.62, 0.86]) {
    const [x, y, z] = p(u)
    thread(b, x, y + r(u) * 0.8, z, F + 6.7)
  }
  // tail of three streamers
  for (let k = -1; k <= 1; k++)
    both(b, [x0 + 0.1, F + 3.8, 13.2], [x0 - 1.1, F + 3.9 + 0.42 * k, 13.2 + 0.15 * k], [x0 - 0.7, F + 3.78 + 0.3 * k, 13.2], {
      c: ['#e8583c', '#fff3da', '#38a8b0'][k + 1],
    })
  // the head turns north, over the rail
  const [hx, hy, hz] = p(1)
  b.at(hx + 0.35, hy + 0.05, hz + 0.12, PI - 0.25, () => {
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12,
        q = a + tau / 24,
        s = a - tau / 24,
        R = i % 2 ? 1.02 : 0.82
      both(b, [0.45 * cos(s), 0.45 * sin(s), 0.1], [0.45 * cos(q), 0.45 * sin(q), 0.1], [R * cos(a), R * sin(a), 0.24], {
        c: ['#e8583c', '#fff3da', '#38a8b0'][i % 3],
        glow: i % 3 === 1,
      })
    }
    b.ball(0.56, 0, 0, 0, {c: ['#f0683c', '#ffd98c'], glow: true, s: [1.05, 0.95, 0.8], detail: 1})
    for (const [x, y, s] of [[-0.25, 0.1, 1], [0.25, 0.1, 1], [0, 0.34, 0.7]]) {
      b.ball(0.15 * s, x, y, -0.4, {c: '#fffaf0', glow: true, s: [1, 1.1, 0.5], detail: 1})
      b.ball(0.075 * s, x, y - 0.01, -0.47, {c: '#24163c', s: [1, 1.2, 0.5], detail: 1})
    }
    b.bar([[-0.17, -0.17, -0.42], [0, -0.25, -0.45], [0.17, -0.17, -0.42]], 0.022, {c: '#7a2438', n: 4})
    for (const s of [-1, 1])
      for (let k = 0; k < 2; k++)
        b.bar(
          [[s * 0.35, -0.06 - 0.12 * k, -0.32], [s * 0.75, 0.02 - 0.2 * k, -0.42], [s * 1.02, -0.12 - 0.26 * k, -0.36]],
          0.014,
          {c: PALE, n: 3},
        )
  })
}

// ---- the great blossom hangs open over the way to the peak
function blossom(b) {
  b.at(22.5, F + 4.5, 20.5, 0, () => {
    const petal = (a, W, pts, c0, c1) => {
      for (let k = 0; k < pts.length - 1; k++) {
        const P = (j, s) => {
            const [r, y, w] = pts[j],
              q = s * w * W
            return [r * cos(a) - q * sin(a), y - Math.abs(s) * 0.1 * w, r * sin(a) + q * cos(a)]
          },
          t = k / (pts.length - 1),
          c = mix(c0, c1, t + 0.1)
        for (const s of [-1, 1]) {
          const o = {c: s > 0 ? c : mix(c, '#fff0d0', 0.08), glow: true}
          both(b, P(k, 0), P(k, s), P(k + 1, s), o)
          both(b, P(k, 0), P(k + 1, s), P(k + 1, 0), o)
        }
      }
    }
    for (let i = 0; i < 8; i++)
      petal(
        (tau * i) / 8,
        0.46,
        [[0.18, 0.75, 0.35], [0.75, 0.5, 0.9], [1.35, 0.02, 1], [1.78, -0.42, 0.5], [1.95, -0.62, 0.04]],
        '#d42f68',
        '#f28a62',
      )
    for (let i = 0; i < 6; i++)
      petal((tau * (i + 0.5)) / 6, 0.34, [[0.12, 0.5, 0.4], [0.5, 0.2, 0.9], [0.9, -0.22, 0.8], [1.12, -0.6, 0.05]], '#e0683a', '#ffc862')
    for (let i = 0; i < 9; i++) {
      const a = (tau * i) / 8,
        r = i < 8 ? 0.34 : 0,
        l = 0.3 + 0.32 * randomAt2Offset(i, 5)
      b.bar([[r * 0.6 * cos(a), 0.2, r * 0.6 * sin(a)], [r * cos(a), -0.35 - l, r * sin(a)]], 0.012, {c: '#ffd98c', n: 3, smooth: false})
      b.lathe(
        [[0, -0.14], [0.09, -0.04], [0.06, 0.1], [0, 0.13]],
        r * cos(a),
        -0.42 - l,
        r * sin(a),
        {n: 6, c: ['#ffc24a', '#fff6d0'], glow: true},
      )
    }
    b.lathe([[0.42, 0.66], [0.34, 0.92], [0.1, 1.12], [0.05, 1.3]], 0, 0, 0, {n: 8, c: ['#2a8f74', '#5fbf6e']})
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5 + 0.3
      both(b, [0.2 * cos(a), 0.95, 0.2 * sin(a)], [0.9 * cos(a - 0.22), 1.02, 0.9 * sin(a - 0.22)], [1.5 * cos(a), 0.72, 1.5 * sin(a)], {
        c: '#2f9a68',
      })
      both(b, [0.2 * cos(a), 0.95, 0.2 * sin(a)], [1.5 * cos(a), 0.72, 1.5 * sin(a)], [0.9 * cos(a + 0.22), 1.02, 0.9 * sin(a + 0.22)], {
        c: '#5fbf6e',
      })
    }
    b.bar([[0, 1.25, 0], [0.12, 1.7, 0.05], [0, 2.5, 0]], 0.05, {c: BARK, n: 5})
  })
}

// ---- knee height -------------------------------------------------------------------------------------------------------
// Cloud Garden: a low chest under the pipes. The bottom drawer is open a hand's width; somebody small is asleep in it.
function napDrawer(b) {
  b.at(-34.72, F, 36.36, PI, () => {
    b.chamfer(0.98, 0.07, 0.46, 0, 0.045, 0, {c: '#3a2560'})
    for (const s of [-1, 1]) b.box(0.05, 0.6, 0.42, s * 0.45, 0.37, 0, {c: ['#5a4490', '#7d62ad']})
    b.box(0.9, 0.6, 0.03, 0, 0.37, 0.19, {c: '#3a2560'})
    b.chamfer(1, 0.05, 0.48, 0, 0.69, 0, {c: ['#8d5a2b', GOLD], r: 0.015})
    b.box(0.86, 0.22, 0.03, 0, 0.54, -0.2, {c: ['#7a5fc0', '#a48be0']})
    for (const x of [-0.33, 0.33]) b.ball(0.035, x, 0.54, -0.22, {c: '#ffd0e6', gem: true})
    b.box(0.86, 0.02, 0.4, 0, 0.42, 0, {c: '#2a1a4c'})
    const z = -0.3
    b.box(0.86, 0.25, 0.03, 0, 0.235, z - 0.2, {c: ['#7a5fc0', '#a48be0']})
    for (const s of [-1, 1]) b.box(0.03, 0.2, 0.4, s * 0.41, 0.21, z, {c: '#8d5a2b'})
    b.box(0.82, 0.03, 0.42, 0, 0.12, z, {c: '#8d5a2b'})
    b.ring(0.05, 0.012, 0, 0.26, z - 0.23, {c: GOLD, n: 8})
    // pillow, sleeper, blanket in six patches, a night light the size of a bead
    b.ball(0.17, -0.26, 0.22, z, {c: '#fff3dc', s: [0.9, 0.45, 1]})
    for (const [x, y, q, r] of [[-0.24, 0.31, 0, 0.11], [-0.13, 0.3, 0.05, 0.09], [-0.17, 0.38, -0.03, 0.075], [-0.31, 0.36, 0.03, 0.06]])
      b.ball(r, x, y, z + q, {c: ['#c9b9ff', '#fbf6ff'], detail: 1})
    for (const s of [-1, 1])
      b.bar(
        [
          [-0.235 + s * 0.045 - 0.018, 0.325, z - 0.108],
          [-0.235 + s * 0.045, 0.315, z - 0.114],
          [-0.235 + s * 0.045 + 0.018, 0.325, z - 0.108],
        ],
        0.006,
        {c: '#4a2a6a', n: 3},
      )
    b.ball(0.018, -0.235, 0.29, z - 0.115, {c: '#ff9ab8'})
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        b.box(0.145, 0.03, 0.16, 0.03 + i * 0.15, 0.3 - 0.012 * i * i + 0.01 * j, z - 0.085 + j * 0.17, {
          c: ['#8fe0cf', '#ffd98c', '#ff9ec4', '#9fb4f0', '#fff3dc', '#c9a4ff'][(i * 2 + j * 3) % 6],
          rz: -0.08 * i,
        })
    b.ball(0.028, 0.33, 0.36, z + 0.14, {c: '#ffe28a', glow: true, gem: true})
    b.cyl(0.01, 0.1, 0.33, 0.29, z + 0.14, {c: GOLD, n: 4})
  })
}

// Paper Lane: a front door for somebody forty centimetres tall, cut in the foot of the gate, with the town behind it lit in layers.
function lowDoor(b) {
  b.at(-8.42, F, 12.1, PI / 2, () => {
    const w = 0.3,
      a = [[-w, 0], [-w, 0.42], [-w * 0.7, 0.6], [0, 0.7], [w * 0.7, 0.6], [w, 0.42], [w, 0]],
      o = [[-0.44, 0], [-0.44, 0.55], [-0.3, 0.78], [0, 0.9], [0.3, 0.78], [0.44, 0.55], [0.44, 0]]
    for (let i = 0; i < 6; i++) {
      const P = q => [...q, -0.2]
      both(b, P(a[i]), P(o[i]), P(o[i + 1]), {c: i % 2 ? '#f7ead0' : '#ffd9b8'})
      both(b, P(a[i]), P(o[i + 1]), P(a[i + 1]), {c: i % 2 ? '#ffe9cc' : '#f2c8a0'})
      const O = (q, z) => [...q, z]
      both(b, O(o[i], -0.2), O(o[i], 0.1), O(o[i + 1], 0.1), {c: '#a8364f'})
      both(b, O(o[i], -0.2), O(o[i + 1], 0.1), O(o[i + 1], -0.2), {c: '#c9485c'})
    }
    b.bar(
      a.map(q => [...q, -0.21]),
      0.014,
      {c: GOLD, n: 4, smooth: false},
    )
    b.box(0.6, 0.7, 0.01, 0, 0.35, 0.09, {c: ['#ff9a6a', '#4a3a9c'], glow: true})
    for (let j = 0; j < 3; j++) {
      const z = 0.06 - j * 0.07
      for (let i = 0; i < 4 - j; i++) {
        const x = -0.24 + j * 0.05 + i * (0.17 - 0.0 * j),
          h = 0.44 - 0.12 * j + 0.07 * randomAt2Offset(i, j + 4),
          c = ['#5a4aa8', '#c9547f', '#f2c867'][j]
        b.box(0.12, h, 0.012, x, h / 2, z, {c})
        both(b, [x - 0.08, h, z], [x + 0.08, h, z], [x, h + 0.09, z], {c: mix(c, '#fff2d8', 0.3)})
        for (let k = 0; k < 2; k++)
          b.box(0.028, 0.04, 0.006, x - 0.025 + k * 0.05, h - 0.09 - 0.03 * ((k * i) % 2), z - 0.01, {c: '#fff0a8', glow: true})
      }
    }
    // the door stands open; the owner waves from the step, and has dropped a ticket on the lane
    both(b, [w, 0, -0.2], [w, 0.44, -0.2], [w + 0.12, 0.44, -0.44], {c: '#38a8b0'})
    both(b, [w, 0, -0.2], [w + 0.12, 0.44, -0.44], [w + 0.12, 0, -0.44], {c: '#2a8f97'})
    b.ball(0.015, w + 0.1, 0.22, -0.42, {c: GOLD, gem: true})
    b.box(0.66, 0.04, 0.16, 0, 0.02, -0.28, {c: '#a8364f'})
    b.lathe([[0.055, 0], [0.04, 0.09], [0.0, 0.13]], -0.12, 0.04, -0.27, {n: 5, c: ['#e8583c', '#ffb07a']})
    b.ball(0.045, -0.12, 0.19, -0.27, {c: '#fff6e0', detail: 0})
    for (const s of [-1, 1]) b.ball(0.009, -0.12 + s * 0.017, 0.195, -0.314, {c: '#24163c', gem: true})
    b.bar([[-0.08, 0.12, -0.28], [-0.03, 0.19, -0.29]], 0.008, {c: '#fff6e0', n: 3, smooth: false})
    both(b, [-0.19, 0.22, -0.27], [-0.05, 0.22, -0.27], [-0.12, 0.31, -0.27], {c: '#38a8b0'})
    b.box(0.15, 0.006, 0.075, 0.14, 0.006, -0.62, {c: '#ffd98c', ry: 0.5})
    b.box(0.1, 0.008, 0.012, 0.14, 0.007, -0.62, {c: '#c8442e', ry: 0.5})
    b.box(0.022, 0.009, 0.05, 0.175, 0.007, -0.605, {c: '#c8442e', ry: 0.5})
  })
}

// Orchard Trail: a round burrow in the foot of the ridge gate, where two seed folk sort the berry post.
function burrow(b) {
  b.at(16.12, F, 14.2, PI / 2, () => {
    const n = 10,
      R = 0.36,
      Y = 0.4,
      q = (a, r, z) => [r * cos(a), Math.max(0, Y + r * sin(a)), z]
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        e = (tau * (i + 1)) / n,
        w = 0.55 + 0.12 * randomAt2Offset(i, 2),
        v = 0.55 + 0.12 * randomAt2Offset((i + 1) % n, 2)
      both(b, q(a, R, -0.12), q(a, w, -0.02), q(e, v, -0.02), {c: i % 2 ? '#7a5238' : '#8f6444'})
      both(b, q(a, R, -0.12), q(e, v, -0.02), q(e, R, -0.12), {c: i % 2 ? '#96603a' : '#a5764f'})
      both(b, q(a, R, -0.12), q(e, R, -0.12), q(e, R, 0.3), {c: '#4a2a30'})
      both(b, q(a, R, -0.12), q(e, R, 0.3), q(a, R, 0.3), {c: '#5a3340'})
      both(b, q(a, w, -0.02), q(e, v, -0.02), q(a, w + 0.05, 0.4), {c: '#5a4030'})
      both(b, q(e, v, -0.02), q(e, v + 0.05, 0.4), q(a, w + 0.05, 0.4), {c: '#4f382c'})
    }
    b.cyl(R, 0.02, 0, Y, 0.3, {c: '#ffb45a', glow: true, rx: PI / 2, n: 10})
    b.bar(
      Array.from({length: 11}, (_, i) => q((tau * i) / 10, R, -0.135)),
      0.016,
      {c: GOLD, n: 4, smooth: false},
    )
    b.box(0.6, 0.03, 0.34, 0, 0.1, 0.06, {c: '#8a5238'})
    b.box(0.3, 0.02, 0.14, 0, 0.24, 0.1, {c: '#c98a4c'})
    for (const s of [-1, 1]) b.box(0.02, 0.13, 0.12, s * 0.12, 0.17, 0.1, {c: BARK})
    for (const [x, c, k] of [[-0.19, '#8fc65a', 0], [0.2, '#ff9d6c', 1]]) {
      b.lathe([[0.05, 0], [0.075, 0.06], [0.05, 0.16], [0, 0.19]], x, 0.115, 0.02, {n: 6, c: [mix(c, '#3a5a2a', 0.3), c]})
      b.ball(0.06, x, 0.33, 0.02, {c, detail: 1})
      for (const s of [-1, 1]) b.ball(0.019, x + s * 0.026, 0.34, -0.038, {c: '#fff8e0', glow: true, detail: 0})
      for (const s of [-1, 1]) b.ball(0.009, x + s * 0.026, 0.34, -0.056, {c: '#2a163e', gem: true})
      both(b, [x, 0.38, 0.02], [x + 0.09, 0.45, 0.0], [x + 0.02, 0.49, 0.02], {c: '#5fbf6e'})
    }
    for (let i = 0; i < 6; i++)
      b.ball(0.026, -0.1 + i * 0.04, 0.27 + 0.012 * (i % 2), 0.07 + 0.03 * (i % 3), {
        c: ['#ff5a7a', '#8a5cc0', '#ffc24a'][i % 3],
        detail: 0,
      })
    for (let i = 0; i < 3; i++)
      b.box(0.07, 0.05, 0.004, -0.02 + i * 0.06, 0.14, -0.09, {c: ['#f7ead0', '#ffd0b0', '#d8f0d0'][i], rz: 0.1 * (i - 1)})
    b.cyl(0.012, 0.06, 0, 0.68, 0.02, {c: GOLD, n: 4})
    b.ball(0.04, 0, 0.63, 0.02, {c: '#fff0a8', glow: true, detail: 0})
    for (const [x, h, c] of [[-0.62, 0.2, '#ff7f8f'], [-0.74, 0.13, '#ffb35c'], [0.6, 0.16, '#ffb35c'], [0.72, 0.24, '#ff7f8f']]) {
      b.cyl(0.025, h, x, h / 2, -0.06, {c: '#ffe9cc', n: 5})
      b.lathe([[0.0, -0.01], [0.1, 0], [0.07, 0.06], [0, 0.09]], x, h, -0.06, {n: 7, c: [sunlit(c, 0.4), c], glow: h > 0.18})
    }
  })
}

export function buildGreatLamps() {
  const b = builder()
  moon(b)
  dragonet(b)
  blossom(b)
  addTopFloorMeshes(b, 'evening lamps')
  const l = builder()
  napDrawer(l)
  lowDoor(l)
  burrow(l)
  addTopFloorMeshes(l, 'low finds')
  ctx.group('trail2')
  ctx.sign('Mind the nap', -34.72, F + 0.545, 36.36 + 0.235, 0.42, 0.07, '#3a2560', PI, '#ffe9b0')
  ctx.sign('Knock low', -8.42 + 0.215, F + 0.82, 12.1, 0.34, 0.07, '#a8364f', PI / 2, '#fff3da')
  ctx.sign('Berry post', 16.12 + 0.16, F + 0.95, 14.2, 0.5, 0.09, '#4a2a20', PI / 2, '#ffe3a6')
}
