// The Glass Movement: the inside of the garden's own clock behind an arched window, on the end wall beside the northwest stairs.
// One great wheel turns, two pinions run against it, a glass pendulum swings below, and all of it runs on by a full turn when the hour strikes.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingModel, hourActTurn, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
import {LANDS} from '../../core/lands.mjs'
const X = -39.96,
  Z = 41.22,
  L = LANDS.clock,
  DARK = '#0b2a30',
  DEEP = '#123f42',
  CREAM = '#fff0d0',
  WARM = '#ffd58a',
  GEMS = ['#ff8a5c', '#ffd24a', '#5ff0c8', '#59b8ff', '#c79bff']
// place(b,fn): local x runs along the wall, -z comes out of it
const wall = (b, y, fn) => b.at(X, TOP + y, Z, PI / 2, fn)
const wheel = (b, R, n, c, c2, spokes) => {
  // a toothed wheel round its own middle, flat to the wall
  const rim = []
  for (let i = 0; i < n; i++)
    for (const [d, r] of [[-0.3, R * 0.9], [-0.17, R], [0.17, R], [0.3, R * 0.9]])
      rim.push([r * sin(((i + d) * tau) / n), r * cos(((i + d) * tau) / n)])
  for (let i = 0; i < n; i++) {
    const k = i * 4,
      A = rim[k],
      B = rim[k + 1],
      C = rim[k + 2],
      D = rim[k + 3]
    b.slab([[A[0] * 0.99, A[1] * 0.99], B, C, [D[0] * 0.99, D[1] * 0.99]], 0.05, 0, 0, 0, {c: [c2, c], bevel: 0})
  }
  b.ring(R * 0.86, R * 0.075, 0, 0, 0, {c: [c2, c], n: Math.max(20, (n * 1.2) | 0), m: 4})
  b.ring(R * 0.66, R * 0.03, 0, 0, -0.01, {c: CREAM, n: 20, m: 3})
  for (let i = 0; i < spokes; i++) {
    const a = (i * tau) / spokes,
      u = sin(a),
      v = cos(a)
    b.bar(
      [[u * R * 0.12, v * R * 0.12, 0], [u * R * 0.45 + v * R * 0.1, v * R * 0.45 - u * R * 0.1, -0.01], [u * R * 0.84, v * R * 0.84, 0]],
      t => R * (0.06 - 0.025 * Math.abs(t - 0.5)),
      {c: [c2, c], n: 4, seg: 4},
    )
  }
  b.cyl(R * 0.2, 0.09, 0, 0, -0.02, {c: [c2, c], n: 10, rx: PI / 2})
  b.ball(R * 0.12, 0, 0, -0.08, {c: WARM, glow: true, s: [1, 1, 0.5], detail: 1})
}

export function buildGlassMovement() {
  setLandMetal('clock')
  const W = 1.5,
    SP = 2.55,
    arch = (r, n = 18) => Array.from({length: n + 1}, (_, i) => [r * cos((PI * i) / n), SP + r * sin((PI * i) / n)])
  gatherStillModel('Clock Garden · glass movement', 'props1', b =>
    wall(b, 0, () => {
      // the case: dark back, stepped foot, two pilasters and a double arch of the land's metal
      b.slab([[W, 0.1], ...arch(W), [-W, 0.1]], 0.05, 0, 0, -0.03, {c: [DARK, DEEP]})
      b.box(3.42, 0.34, 0.24, 0, 0.17, -0.13, {c: [L.wall[2] || DEEP, L.wall[1] || DEEP], bevel: 0.02})
      b.box(3.5, 0.07, 0.3, 0, 0.37, -0.15, {c: [BR2, BR], bevel: 0.02})
      for (const s of [-1, 1]) {
        b.box(0.2, 2.2, 0.16, s * (W + 0.08), 1.48, -0.1, {c: [DEEP, L.wall[1] || DEEP], bevel: 0.02})
        for (const y of [0.5, 2.56]) b.box(0.28, 0.1, 0.22, s * (W + 0.08), y, -0.12, {c: [BR2, BR], bevel: 0})
        for (let i = 0; i < 4; i++)
          b.slab(
            [[0, 0.13], [0.055, 0], [0, -0.13], [-0.055, 0]],
            0.03,
            s * (W + 0.08),
            0.86 + i * 0.45,
            -0.19,
            {c: GEMS[i], glow: true, bevel: 0},
          )
      }
      b.bar(
        arch(W + 0.08, 24).map(([x, y]) => [x, y, -0.12]),
        0.085,
        {c: [BR2, BR], n: 6, seg: 22},
      )
      b.bar(
        arch(W - 0.1, 24).map(([x, y]) => [x, y, -0.09]),
        0.03,
        {c: CREAM, n: 4, seg: 20},
      )
      // stained glass fan in the head of the arch, lit from behind
      for (let i = 0; i < 9; i++) {
        const a = (PI * (i + 0.06)) / 9,
          c = (PI * (i + 0.94)) / 9,
          p = (r, t) => [r * cos(t), SP + r * sin(t)]
        b.slab([p(1.0, a), p(1.33, a), p(1.36, (a + c) / 2), p(1.33, c), p(1.0, c)], 0.03, 0, 0, -0.07, {
          c: [mix(GEMS[i % 5], DARK, 0.35), GEMS[i % 5]],
          glow: true,
          bevel: 0,
        })
      }
      // a pale moon of milk glass behind the great wheel
      b.cyl(0.92, 0.02, 0, SP - 0.18, -0.065, {c: ['#2b8f8a', '#bff7e0'], glow: true, n: 24, rx: PI / 2})
      // bridge plates that carry the axles
      b.bar(
        [[-1.35, 1.06, -0.1], [-0.5, 1.22, -0.1], [0, 1.18, -0.1], [0.5, 1.22, -0.1], [1.35, 1.06, -0.1]],
        0.05,
        {c: [BR2, BR], n: 5, seg: 8},
      )
      // keystone: a small sun over the arch
      b.lathe([[0.0, -0.05], [0.2, -0.03], [0.22, 0.02], [0.1, 0.08]], 0, SP + W + 0.12, -0.16, {n: 12, c: [BR2, BR], s: [1, 1, 1]})
      for (let i = 0; i < 7; i++) {
        const a = (PI * (i + 0.5)) / 7
        b.slab(
          [[-0.03, 0], [0, 0.2], [0.03, 0]].map(([u, v]) => [u * sin(a) + (v + 0.2) * cos(a), (v + 0.2) * sin(a) - u * cos(a)]),
          0.03,
          0,
          SP + W + 0.1,
          -0.15,
          {c: [BR2, BR], bevel: 0},
        )
      }
    }),
  )
  const part = (name, x, y, z, build, step) =>
    gatherMovingModel('Clock Garden · glass movement', 'props1', [X - z, TOP + y, Z + x], build, (o, t) => {
      o.rotation.y = PI / 2
      o.rotation.z = step(t)
    })
  // the great wheel has 24 teeth and the pinions 12, so they turn twice as fast the other way; on the hour all run on by a full turn
  const angle = t => t * 0.11 + hourActTurn(X, Z, 1, 14),
    HY = 2.37
  part(
    'wheel',
    0,
    HY,
    -0.15,
    b => wheel(b, 0.95, 24, BR, BR2, 6),
    t => angle(t),
  )
  for (const s of [-1, 1])
    part(
      'pinion',
      s * 0.965,
      HY - 0.965,
      -0.15,
      b => wheel(b, 0.46, 12, s < 0 ? '#7fe0c4' : '#ffc67a', s < 0 ? '#1f7a6c' : '#a8602c', 4),
      t => -2 * angle(t),
    )
  // the pendulum hangs from the hub: a thin rod and a drop of glass in a metal ring
  part(
    'pendulum',
    0,
    HY,
    -0.24,
    b => {
      b.bar([[0, 0, 0], [0, -1.42, 0]], 0.022, {c: [BR2, CREAM], n: 5})
      b.ring(0.2, 0.03, 0, -1.6, 0, {c: [BR2, BR], n: 20, m: 5})
      b.ball(0.165, 0, -1.6, 0, {c: ['#2fb7a4', '#d8fff0'], glow: true, s: [1, 1, 0.45]})
      b.lathe([[0.0, -0.12], [0.05, 0], [0, 0.02]], 0, -1.82, 0, {n: 6, c: BR})
    },
    t => 0.17 * sin(t * 2.1 + 0.6),
  )
}
