// The two openings beside the south-east stair, one above the other: from the Attic the eye falls through the Loop to the Station.
// Each has the rail of its land and a lit rim underneath. Through both hangs the Long Hello: five acrobats, each holding the feet of
// the one above, the smallest at the top with everybody's weight, the biggest at the bottom with a lantern for the arrivals.
import {mix, sunlit, PI, sin, cos} from '../core/prop-kit.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel, addMovingModel} from '../core/place-model.mjs'
const INK = '#1a1030',
  CREAM = '#fff0d0'
const CUT = 0.42 // the corners of the square cut are closed to an octagon
const ring = ([x, z, w, d], o = 0) => {
  const a = x - o,
    c = x + w + o,
    e = z - o,
    f = z + d + o,
    k = CUT - o * 0.4
  return [[a + k, e], [c - k, e], [c, e + k], [c, f - k], [c - k, f], [a + k, f], [a, f - k], [a, e + k]]
}

export function rim(b, h, y, under, land, below) {
  const L = LANDS[land],
    U = LANDS[below],
    o = ring(h),
    [x, z, w, d] = h
  // corner plates: floor on top, ceiling below
  for (const [cx, cz, sx, sz] of [[x, z, 1, 1], [x + w, z, -1, 1], [x + w, z + d, -1, -1], [x, z + d, 1, -1]]) {
    const A = [cx, cz],
      B = [cx + sx * CUT, cz],
      C = [cx, cz + sz * CUT],
      flip = sx * sz < 0
    const face = (yy, up, c) => {
      const p = [A, B, C].map(([u, v]) => [u, yy, v])
      up === flip ? b.tri(p[0], p[2], p[1], {c}) : b.tri(p[0], p[1], p[2], {c})
    }
    face(y + 0.004, true, L.metal[1])
    face(under - 0.02, false, U.wall[0])
  }
  // the lining of the cut, seen from both floors
  o.forEach(([u, v], i) => {
    const [s, t] = o[(i + 1) % 8],
      len = Math.hypot(s - u, t - v),
      mx = (u + s) / 2,
      mz = (v + t) / 2,
      a = Math.atan2(t - v, s - u)
    b.box(len + 0.03, y - under + 0.03, 0.04, mx, (y + under) / 2, mz, {ry: a, c: [U.metal[1], L.wall[0]]})
  })
  const loop = (yy, off, r, p) =>
    b.bar(
      ring(h, off).map(([u, v]) => [u, yy, v]),
      r,
      {n: 4, closed: true, smooth: false, ...p},
    )
  loop(y + 0.02, 0.0, 0.035, {c: L.metal[0]})
  loop(under - 0.03, -0.035, 0.03, {c: U.glow, glow: true})
  loop(under - 0.02, 0.03, 0.04, {c: U.metal[0]})
}
// The guarded side runs from parapet to parapet; the window side already has the land's rail.
const path = ([x, z, w, d]) => [
  [x + w + 0.06, z - 0.05],
  [x + CUT - 0.04, z - 0.05],
  [x - 0.05, z + CUT - 0.04],
  [x - 0.05, z + d - CUT + 0.04],
  [x + CUT - 0.04, z + d + 0.05],
  [x + w + 0.06, z + d + 0.05],
]

function railing(b, h, y, land) {
  const L = LANDS[land],
    P = path(h),
    wood = land === 'orchard',
    top = wood ? '#8a5a38' : L.metal[0],
    post = wood ? '#6b4126' : L.seat[0]
  b.bar(
    P.map(([u, v]) => [u, y + 1.07, v]),
    0.045,
    {n: 6, smooth: false, c: top},
  )
  b.bar(
    P.map(([u, v]) => [u, y + 0.12, v]),
    0.03,
    {n: 4, smooth: false, c: wood ? '#8a5a38' : L.metal[1]},
  )
  if (!wood)
    b.bar(
      P.map(([u, v]) => [u, y + 0.98, v]),
      0.016,
      {n: 4, smooth: false, c: L.pop, glow: true},
    )
  P.forEach(([u, v], i) => {
    b.lathe(
      [[0.075, 0], [0.06, 0.05], [0.045, 0.12], [0.045, 1.02], [0.07, 1.06], [0.07, 1.1], [0, 1.14]],
      u,
      y,
      v,
      {n: 6, c: [mix(post, INK, 0.25), post]},
    )
    if (wood)
      for (const s of [-1, 1])
        b.slab(
          [[0, 0], [0.05, 0.07], [0.02, 0.17], [-0.03, 0.1]],
          0.02,
          u + s * 0.03,
          y + 1.1,
          v,
          {ry: PI / 2, rz: -s * 0.6, c: [L.leaf[0], L.leaf[1]]},
        )
    else b.ball(0.075, u, y + 1.18, v, {detail: 0, c: i % 2 ? L.pop : L.leaf[2]})
  })
  for (let i = 0; i < P.length - 1; i++) {
    const [u, v] = P[i],
      [s, t] = P[i + 1],
      len = Math.hypot(s - u, t - v),
      a = Math.atan2(t - v, s - u),
      n = Math.max(2, Math.round(len / (wood ? 0.36 : 0.13)))
    for (let j = wood ? 0 : 1; j < n; j++) {
      const q = (j + (wood ? 0.5 : 0)) / n,
        X = u + (s - u) * q,
        Z = v + (t - v) * q
      if (wood) {
        const w = (len / n) * 0.5,
          e = [cos(a), sin(a)],
          at = (k, yy) => [X + e[0] * k, y + yy, Z + e[1] * k]
        b.bar([at(0, 0.12), at(0, 0.5), at(-w, 1.03)], 0.02, {n: 4, smooth: false, c: ['#4f7a4c', '#a3c088']})
        b.bar([at(0, 0.5), at(w, 1.03)], 0.02, {n: 4, smooth: false, c: '#a3c088'})
        if (j % 2) b.ball(0.035, ...at(0, 0.52), {detail: 0, c: L.pop})
      } else b.box(0.028, 0.84, 0.028, X, y + 0.55, Z, {ry: a, c: j % 2 ? L.wall[2] || L.metal[1] : L.metal[0]})
    }
  }
}
// ---- the Long Hello. A figure hangs from its hands at height 0; its feet are 2.02 s lower.
const eye = (b, x, y, z, r, up = 0.2) => {
  b.ball(r, x, y, z, {c: '#fffaf0', detail: 1, s: [1, 1, 0.7]})
  b.ball(r * 0.55, x, y + r * up, z - r * 0.5, {c: INK, detail: 1, s: [1, 1, 0.6]})
}

function acrobat(b, H, s, k) {
  const [a, d, trim] = [
    ['#5cbf6a', '#ffb0d0', '#a3c088'],
    ['#ff7fa0', '#fff0b4', '#7a3f78'],
    ['#ffb84a', '#d43f86', '#5ff0e0'],
    ['#58c8d8', '#8a2560', '#ffd9a0'],
    ['#8f7af0', '#157a80', '#ffd24a'],
  ][k]
  b.at(0, H, 0, 0, () => {
    for (const q of [-1, 1]) {
      b.bar(
        [[q * 0.13, -0.03, 0], [q * 0.4, -0.45, -0.02], [q * 0.2, -0.9, 0]],
        t => 0.06 + 0.02 * t,
        {n: 6, seg: 6, c: [a, mix(a, INK, 0.12)]},
      )
      b.ball(0.085, q * 0.13, -0.01, 0, {detail: 1, c: d})
      b.ring(0.085, 0.025, q * 0.17, -0.12, -0.0, {n: 8, m: 4, rx: PI / 2, c: trim})
      b.bar(
        [[q * 0.12, -1.34, 0], [q * 0.19, -1.62, -0.04], [q * 0.12, -1.95, 0]],
        t => 0.085 - 0.03 * t,
        {n: 6, seg: 6, c: [mix(d, INK, 0.2), d]},
      )
      b.ball(0.1, q * 0.12, -1.98, -0.04, {detail: 1, c: trim, s: [0.8, 0.7, 1.35]})
    }
    b.lathe([[0.0, 0], [0.2, 0.05], [0.27, 0.2], [0.22, 0.42], [0.13, 0.56], [0, 0.58]], 0, -1.42, 0, {n: 10, c: [mix(a, INK, 0.2), a]})
    for (let i = 0; i < 3; i++)
      b.ring([0.245, 0.262, 0.215][i], 0.022, 0, [-1.29, -1.19, -1.04][i], 0, {n: 12, m: 4, rx: PI / 2, c: i % 2 ? CREAM : d})
    b.ball(0.29, 0, -0.62, 0, {n: 10, c: [mix(a, INK, 0.14), sunlit(a, 0.2)], s: [1.08, 0.92, 1]})
  })
  b.at(0, H, 0, 0, () => {
    const f = -0.27
    if (k === 0) {
      // tiny and calm
      for (const q of [-1, 1]) {
        eye(b, q * 0.11, -0.6, f, 0.095, 0)
        b.bar([[q * 0.03, -0.49, f - 0.03], [q * 0.19, -0.45, f]], 0.02, {n: 4, seg: 1, c: INK})
      }
      b.bar([[-0.07, -0.76, f + 0.02], [0, -0.775, f - 0.01], [0.07, -0.76, f + 0.02]], 0.018, {n: 4, seg: 3, c: INK})
      for (let i = 0; i < 5; i++)
        b.slab(
          [[0, 0], [0.07, 0.12], [0, 0.3], [-0.07, 0.12]],
          0.025,
          0,
          -0.39,
          0,
          {rz: (i - 2) * 0.5, c: [LANDS.orchard.leaf[0], LANDS.orchard.leaf[1]]},
        )
    }
    if (k === 1) {
      // a berry, delighted by the view
      for (const [x, y, r] of [[-0.15, -0.6, 0.09], [0.15, -0.6, 0.09], [0, -0.5, 0.11]])
        eye(b, x, y, f + (x ? 0.02 : 0), r, -0.35)
      b.ball(0.09, 0, -0.75, f + 0.03, {detail: 1, c: '#6a1f4a', s: [1, 0.8, 0.5]})
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4
        b.slab(
          [[0, 0], [0.05, 0.1], [0, 0.19], [-0.05, 0.1]],
          0.02,
          0.1 * cos(t),
          -0.36,
          0.1 * sin(t),
          {ry: -t + PI / 2, rx: 0.9, c: i % 2 ? '#fff0b4' : '#ff84b3'},
        )
      }
    }
    if (k === 2) {
      // a jester with two horned bells
      eye(b, 0, -0.6, f - 0.02, 0.15, 0.1)
      b.bar([[-0.12, -0.76, f + 0.03], [0, -0.82, f], [0.12, -0.76, f + 0.03]], 0.02, {n: 4, seg: 4, c: INK})
      for (const q of [-1, 1]) {
        b.bar(
          [[q * 0.08, -0.4, 0], [q * 0.3, -0.26, 0], [q * 0.44, -0.42, 0]],
          t => 0.13 * (1 - t) + 0.03,
          {n: 7, seg: 7, c: q > 0 ? '#d43f86' : '#5a2a9a'},
        )
        b.ball(0.065, q * 0.45, -0.48, 0, {detail: 1, c: '#5ff0e0'})
      }
      b.ring(0.24, 0.035, 0, -0.44, 0, {n: 12, m: 4, rx: PI / 2, c: CREAM})
    }
    if (k === 3) {
      // laughing, in a ruff
      for (const q of [-1, 1]) eye(b, q * 0.13, -0.55, f + 0.01, 0.105, 0.25)
      b.slab([[-0.15, 0.03], [0.15, 0.03], [0.11, -0.08], [0, -0.12], [-0.11, -0.08]], 0.05, 0, -0.71, f + 0.0, {c: '#5a1030'})
      b.slab([[-0.07, -0.05], [0.07, -0.05], [0, -0.11]], 0.02, 0, -0.71, f - 0.03, {c: '#ff8fa0'})
      for (let i = 0; i < 14; i++) {
        const t = (i * PI) / 7
        b.ball(0.075, 0.23 * cos(t), -0.9 + (i % 2 ? 0.015 : -0.015), 0.23 * sin(t), {detail: 0, c: i % 2 ? '#fff0d0' : '#ff8fc8'})
      }
      for (const q of [-1, 1])
        b.lathe([[0.0, 0], [0.07, 0.04], [0.0, 0.26]], q * 0.17, -0.39, 0, {n: 5, rz: -q * 0.45, c: '#8a2560'})
    }
    if (k === 4) {
      // the mail carrier, who only wanted to wave
      for (const [x, y, r] of [[-0.14, -0.61, 0.1], [0.14, -0.61, 0.1]])
        eye(b, x, y, f, r, -0.45)
      b.bar([[-0.1, -0.76, f + 0.02], [0, -0.81, f - 0.01], [0.1, -0.76, f + 0.02]], 0.02, {n: 4, seg: 4, c: INK})
      b.lathe([[0.3, 0], [0.31, 0.08], [0.34, 0.16], [0.2, 0.24], [0, 0.26]], 0, -0.5, 0, {n: 10, c: ['#0c4d56', '#1fa0a0']})
      b.slab([[-0.24, 0], [0.24, 0], [0.17, -0.13], [-0.17, -0.13]], 0.03, 0, -0.49, -0.33, {rx: 1.1, c: '#ffd24a'})
      star(b, 0.11, 0, -0.35, -0.34)
      b.box(0.34, 0.24, 0.1, 0.3, -1.22, 0.02, {ry: 0.4, c: ['#8a4f2a', '#c98a4a']})
      b.bar([[-0.17, -0.95, -0.2], [0.1, -1.05, -0.27], [0.32, -1.1, -0.02]], 0.02, {n: 4, seg: 5, c: '#8a4f2a'})
      // the lantern between the feet
      b.bar([[-0.12, -2.04, -0.04], [0, -2.12, 0], [0.12, -2.04, -0.04]], 0.018, {n: 4, seg: 4, c: trim})
      b.lathe([[0, -0.42], [0.17, -0.3], [0.2, -0.17], [0.1, -0.03], [0, 0]], 0, -2.1, 0, {n: 8, glow: true, c: ['#ffb24a', '#fff2c0']})
      for (const y of [-2.13, -2.5]) b.ring(y < -2.2 ? 0.06 : 0.12, 0.02, 0, y, 0, {n: 8, m: 4, rx: PI / 2, c: trim})
    }
  })
}
const star = (b, r, x, y, z) =>
  b.slab(
    Array.from({length: 10}, (_, i) => {
      const a = PI / 2 + (i * PI) / 5,
        q = i % 2 ? r * 0.45 : r
      return [q * cos(a), q * sin(a)]
    }),
    0.03,
    x,
    y,
    z,
    {c: '#fff2c0'},
  )

export function buildStairOpenings() {
  const H = (ctx.P?.parts || []).find(q => q.kind === 'opening')
  if (!H) return
  const h = H.b,
    x = h[0] + h[2] / 2,
    z = h[1] + h[3] / 2,
    TOP = 19.3
  addStillModel('Stair openings · Loop', 'props1', b => {
    rim(b, h, 6.08, 5.6, 'midway', 'star')
    railing(b, h, 6.08, 'midway')
  })
  addStillModel('Stair openings · Attic', 'props2', b => {
    rim(b, h, 12.08, 11.62, 'orchard', 'midway')
    railing(b, h, 12.08, 'orchard')
  })
  const S = [0.95, 1.1, 1.25, 1.4, 1.32],
    G = []
  let y = 15.2
  for (const s of S) {
    G.push([y - TOP, s])
    y -= 2.02 * s
  }
  addMovingModel(
    'The Long Hello',
    'props2',
    [x, TOP, z],
    b => {
      b.lathe([[0.05, -0.1], [0.16, -0.02], [0.2, 0.1], [0.1, 0.2]], 0, 0.05, 0, {n: 8, c: LANDS.orchard.metal})
      b.bar([[0, 0.1, 0], [0, (15.2 - TOP) / 2, 0], [0, 15.2 - TOP - 0.1, 0]], 0.028, {n: 5, seg: 4, c: ['#8a5a38', '#e0b070']})
      b.ball(0.09, 0, 15.2 - TOP - 0.12, 0, {detail: 0, c: '#e0b070'})
      for (let i = 0; i < 7; i++)
        b.slab(
          [[0, 0], [0.08, 0.1], [0, 0.26], [-0.08, 0.1]],
          0.02,
          0,
          -0.5 - i * 0.45,
          0,
          {ry: i * 1.3, rz: i % 2 ? 1.1 : -1.1, c: [LANDS.orchard.leaf[0], LANDS.orchard.leaf[1]]},
        )
      G.forEach(([Y, s], k) => b.at(0, Y, 0, k % 2 ? 0.25 : -0.2, () => acrobat(b, 0, s, k), s))
    },
    (o, t) => {
      o.rotation.set(0.007 * sin(t * 0.55), -PI / 2 + 0.75 * sin(t * 0.12), 0.008 * sin(t * 0.43 + 1), 'YXZ')
    },
  )
}
