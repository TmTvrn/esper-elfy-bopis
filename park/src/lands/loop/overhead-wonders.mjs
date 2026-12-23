// One thing to look up at in each land: melon balloons sailing down the Canopy Market, a brass orrery over the wind-up
// table, a ring of surprise capsules at the gate of the Collectors' Quarter, and a sleepy moon on a swing over the Showground.
// All of them hang at least 2.6 m above the floor.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherMovingModel, hourActStrength, hourActTurn, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const WARM = '#ffdf9c',
  CREAM = '#fff0cc',
  INK = '#22103a'
const MELON = [['#2f9e5b', '#8fe07a', '#ff5f7a'], ['#e2632c', '#ffc04a', '#7a2a8c'], ['#8a2f8f', '#ff8ac0', '#36c8b4']]
const BOATS = [[9.2, 10.3], [2.4, 11], [-4.6, 10.5]],
  ORRERY = [-21.2, 34.9],
  CAPSULES = [-4.7, 57.3],
  MOON = [23, 36.3]

// a ribbed melon for a balloon, a leaf crown, ropes, and a basket of fruit with two small passengers
function balloon(b, [dark, light, trim]) {
  const n = 14
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n
    b.lathe(
      [[0.1, -0.62], [0.42, -0.42], [0.66, -0.05], [0.68, 0.18], [0.52, 0.48], [0.12, 0.66]],
      0,
      1.35,
      0,
      {n: 1, arc: (tau / n) * 1.02, c: i % 2 ? [dark, mix(dark, light, 0.35)] : [light, mix(light, '#ffffff', 0.35)], ry: a},
    )
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    b.bar(
      [[0.04 * cos(a), 2.0, 0.04 * sin(a)], [0.24 * cos(a), 2.13, 0.24 * sin(a)], [0.44 * cos(a), 2.0, 0.44 * sin(a)]],
      t => 0.07 * (1 - t) + 0.012,
      {c: ['#2f8f4e', '#9be25a'], n: 4, seg: 3},
    )
  }
  b.bar([[0, 1.98, 0], [0.03, 2.2, 0.02], [0.14, 2.32, 0]], 0.035, {c: BR2, n: 5, seg: 4})
  b.ring(0.585, 0.035, 0, 1.1, 0, {c: BR, rx: PI / 2, n: 16, m: 4})
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    b.ball(0.05, 0.61 * cos(a), 1.04, 0.61 * sin(a), {c: WARM, glow: true, detail: 0})
    b.slab(
      [[-0.15, 0.02], [0.15, 0.02], [0, -0.2]],
      0.012,
      0.6 * cos(a + 0.39),
      1.08,
      0.6 * sin(a + 0.39),
      {c: i % 2 ? trim : CREAM, ry: PI / 2 + a + 0.39},
    )
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + PI / 4
    b.bar([[0.56 * cos(a), 1.06, 0.56 * sin(a)], [0.33 * cos(a), 0.4, 0.33 * sin(a)]], 0.012, {c: CREAM, n: 3})
  }
  b.lathe([[0.02, 0], [0.24, 0.02], [0.33, 0.2], [0.35, 0.36], [0.31, 0.36], [0.27, 0.2]], 0, 0.04, 0, {n: 10, c: ['#7a4a22', '#d79b4c']})
  b.ring(0.35, 0.03, 0, 0.4, 0, {c: trim, rx: PI / 2, n: 12, m: 4})
  b.ring(0.32, 0.018, 0, 0.2, 0, {c: BR, rx: PI / 2, n: 12, m: 4})
  ;[
    [-0.17, 0.42, 0.1, 0.1, '#ff5f4a'],
    [0.02, 0.41, 0.19, 0.09, '#ffd04a'],
    [0.18, 0.42, 0.06, 0.1, '#b45ce0'],
    [-0.05, 0.42, -0.18, 0.09, '#7fd84a'],
  ].forEach(([x, y, z, r, c]) => b.ball(r, x, y, z, {c: [mix(c, INK, 0.35), c], detail: 1}))
  for (const [x, z, c] of [[-0.12, -0.05, '#4fd0c8'], [0.12, -0.08, '#ffa14f']]) {
    b.lathe([[0.09, 0], [0.12, 0.1], [0.1, 0.24], [0.02, 0.3]], x, 0.42, z, {n: 7, c: [mix(c, INK, 0.3), c]})
    for (const s of [-1, 1]) {
      b.ball(0.034, x + s * 0.045, 0.61, z - 0.09, {c: CREAM, detail: 0})
      b.ball(0.018, x + s * 0.045, 0.61, z - 0.12, {c: INK, detail: 0})
      b.bar([[x + s * 0.04, 0.7, z], [x + s * 0.08, 0.82, z]], 0.01, {c, n: 3})
      b.ball(0.024, x + s * 0.08, 0.83, z, {c: WARM, glow: true, detail: 0})
    }
  }
}

function cog(b, r, tube, c) {
  setLandMetal('clock')
  b.ring(r, tube, 0, 0, 0, {c, n: 28, m: 4})
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20
    b.box(0.07, 0.09, 0.05, (r + 0.05) * cos(a), (r + 0.05) * sin(a), 0, {c, rz: a - PI / 2})
  }
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) * tau) / 20
    b.ball(0.016, r * cos(a), r * sin(a), -tube, {c: WARM, detail: 0})
  }
}

function planet(b, x, z, r, c, k) {
  setLandMetal('clock')
  b.ball(r, x, 0, z, {c: [mix(c, INK, 0.45), mix(c, '#ffffff', 0.25)], n: 12})
  b.cyl(0.014, 0.22, x, -r - 0.1, z, {c: BR, n: 5})
  if (k === 1) b.ring(r * 1.55, 0.028, x, 0, z, {c: [BR, CREAM], rx: PI / 2 - 0.35, n: 20, m: 4})
  if (k === 2)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4
      b.ball(r * 0.24, x + r * 0.88 * cos(a), r * 0.55 * sin(a * 1.7), z + r * 0.8 * sin(a), {c: mix(c, CREAM, 0.5), detail: 0})
    }
  if (k === 3) {
    b.ball(r * 0.3, x + r * 1.8, 0.08, z, {c: CREAM})
    b.ring(r * 1.8, 0.008, x, 0, z, {c: BR, rx: PI / 2, n: 18, m: 3})
  }
}
// the arms of the orrery, one speed each
const ARMS = [
  [0.78, 0.13, '#ff7a4a', 0, 0.42],
  [1.12, 0.17, '#45d6c4', 2, 0.27],
  [1.5, 0.22, '#b06cff', 1, 0.17],
  [1.86, 0.18, '#ffc93f', 3, 0.1],
]

function arm(b, [R, r, c, k], i) {
  setLandMetal('clock')
  const y = -0.1 - 0.07 * i
  b.cyl(0.07, 0.06, 0, y, 0, {c: BR, n: 10})
  b.bar([[-0.32, y, 0], [R * 0.5, y, 0], [R, -r - 0.2, 0]], 0.02, {c: [BR2, BR], n: 5, seg: 4})
  b.ball(0.06, -0.34, y, 0, {c: BR, n: 8})
  planet(b, R, 0, r, c, k)
}

// a brass wheel with eight capsules: a coloured shell, a pale window, and somebody small inside
const FRIEND = ['#ff6f8f', '#ffb53f', '#7be05a', '#4fd8d0', '#58a0ff', '#a878ff', '#ff8ae0', '#fff0a0']

function wheel(b) {
  setLandMetal('collect')
  for (const [r, y, q] of [[1.2, 0, 0.035], [0.5, 0.42, 0.025]]) {
    b.ring(r, q, 0, y, 0, {c: BR, rx: PI / 2, n: 24, m: 4})
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      x = 1.2 * cos(a),
      z = 1.2 * sin(a)
    b.bar([[0.5 * cos(a), 0.42, 0.5 * sin(a)], [0.95 * cos(a), 0.3, 0.95 * sin(a)], [x, 0, z]], 0.018, {c: BR2, n: 4, seg: 4})
    b.bar([[x, 0, z], [x, -0.18 - (i % 2) * 0.16, z]], 0.009, {c: CREAM, n: 3})
    capsule(b, x, -0.42 - (i % 2) * 0.16, z, -a - PI / 2, i)
    const m = a + PI / 8
    b.ball(0.05, 1.2 * cos(m), -0.06, 1.2 * sin(m), {c: WARM, glow: true, detail: 0})
  }
  b.lathe([[0.02, -0.12], [0.13, -0.02], [0.16, 0.1], [0.06, 0.24], [0.03, 0.62]], 0, 0.36, 0, {n: 10, c: [BR2, BR]})
  star(b, 0, 0.12, 0, 0.2)
}

function star(b, x, y, z, r) {
  const p = []
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5,
      q = i % 2 ? r * 0.45 : r
    p.push([q * cos(a), q * sin(a)])
  }
  b.slab(p, 0.05, x, y, z, {c: ['#ff9a3d', '#ffe07a'], glow: true})
}

function capsule(b, x, y, z, ry, i) {
  setLandMetal('collect')
  const c = FRIEND[i],
    d = FRIEND[(i + 3) % 8]
  b.at(x, y, z, ry, () => {
    b.lathe([[0.02, -0.24], [0.14, -0.21], [0.23, -0.1], [0.25, 0], [0.235, 0], [0.2, -0.09]], 0, 0, 0, {n: 9, c: [mix(c, INK, 0.4), c]})
    b.lathe([[0.25, 0.03], [0.23, 0.12], [0.14, 0.22], [0.02, 0.25]], 0, 0, 0, {n: 9, c: [c, mix(c, '#ffffff', 0.45)]})
    b.ring(0.25, 0.022, 0, 0.015, 0, {c: BR, rx: PI / 2, n: 10, m: 4})
    b.ring(0.05, 0.012, 0, 0.27, 0, {c: BR, n: 8, m: 4})
    b.cyl(0.13, 0.03, 0, 0.02, -0.2, {c: CREAM, n: 10, rx: PI / 2})
    b.ring(0.135, 0.018, 0, 0.02, -0.215, {c: BR, n: 10, m: 4})
    b.ball(0.085, 0, 0.0, -0.215, {c: [mix(d, INK, 0.25), d], n: 8})
    for (const s of [-1, 1]) {
      b.ball(0.026, s * 0.035, 0.025, -0.29, {c: CREAM, detail: 0})
      b.ball(0.014, s * 0.035, 0.025, -0.312, {c: INK, detail: 0})
      b.bar([[s * 0.03, 0.075, -0.22], [s * 0.06, 0.125, -0.235]], 0.009, {c: d, n: 3})
    }
  })
}

// the moon faces the way in from the south-west, asleep, with a nightcap star and a small rider in the crook
function moon(b) {
  setLandMetal('midway')
  const R = 0.95,
    out = [],
    inn = [],
    n = 18
  for (let i = 0; i <= n; i++) {
    const a = PI * 0.33 + (i / n) * PI * 1.34
    out.push([R * cos(a), R * sin(a)])
  }
  const [ax, ay] = out[0],
    cx = 0.5,
    q = Math.hypot(ax - cx, ay),
    a0 = Math.atan2(ay, ax - cx)
  for (let i = 1; i < n; i++) {
    const a = tau - a0 - (i / n) * (tau - 2 * a0)
    inn.push([cx + q * cos(a), q * sin(a)])
  }
  const pts = [...out, ...inn]
  b.slab(pts, 0.2, 0, 0, 0, {c: ['#e88a3a', '#ffe9a8'], bevel: 0.05})
  b.slab(
    pts.map(([x, y]) => [x * 0.93 - 0.025, y * 0.93]),
    0.03,
    0,
    0,
    -0.17,
    {c: ['#ffb85a', '#fff6d0'], glow: true},
  )
  b.bar(
    out.map(([x, y]) => [x * 1.03, y * 1.03, 0]),
    0.035,
    {c: BR, n: 5},
  )
  for (let i = 0; i <= n; i += 1.5) {
    const [x, y] = out[Math.floor(i)]
    b.ball(0.045, x * 1.08, y * 1.08, -0.04, {c: WARM, glow: true, detail: 0})
  }
  b.bar([[-0.72, 0.2, -0.2], [-0.62, 0.13, -0.21], [-0.5, 0.17, -0.2]], 0.02, {c: '#7a2f1c', n: 4, seg: 5})
  for (const k of [-0.7, -0.62, -0.54])
    b.bar([[k, 0.145, -0.2], [k - 0.02, 0.08, -0.21]], 0.011, {c: '#7a2f1c', n: 3})
  b.bar([[-0.58, -0.32, -0.2], [-0.48, -0.4, -0.21], [-0.36, -0.36, -0.2]], 0.022, {c: '#b03a3a', n: 4, seg: 5})
  b.ball(0.09, -0.76, -0.12, -0.17, {c: '#ff8a6a', s: [1, 1, 0.3]})
  b.lathe([[0.09, 0], [0.07, 0.07], [0.02, 0.11]], -0.45, -0.02, -0.17, {n: 7, c: '#ffc46a', rx: -PI / 2})
  // cap
  b.bar(
    [[0.02, 1.0, 0], [0.34, 1.22, 0], [0.62, 1.1, 0], [0.72, 0.82, 0]],
    t => 0.23 * (1 - t) + 0.03,
    {c: ['#4a1f9c', '#ff5fae'], n: 8, seg: 8},
  )
  b.bar([[-0.22, 1.02, -0.14], [0.0, 0.98, -0.2], [0.28, 0.9, -0.14]], 0.06, {c: CREAM, n: 6, seg: 5})
  star(b, 0.73, 0.68, -0.02, 0.15)
  // rider
  const x = 0.02,
    y = -0.62
  b.lathe([[0.15, 0], [0.19, 0.14], [0.13, 0.34], [0.05, 0.4]], x, y, 0, {n: 8, c: ['#1f6f8c', '#5ff0e0']})
  b.ball(0.16, x, y + 0.5, 0, {c: ['#c25a9c', '#ff9fd0'], n: 9})
  for (const s of [-1, 1]) {
    b.ball(0.045, x + s * 0.065, y + 0.53, -0.13, {c: CREAM})
    b.ball(0.024, x + s * 0.065, y + 0.53, -0.172, {c: INK, detail: 0})
    b.bar([[x + s * 0.07, y + 0.63, 0], [x + s * 0.16, y + 0.78, 0]], 0.014, {c: '#ff9fd0', n: 4})
    b.ball(0.032, x + s * 0.16, y + 0.79, 0, {c: WARM, glow: true, detail: 0})
    b.bar([[x + s * 0.13, y + 0.28, 0], [x + s * 0.27, y + 0.36, -0.03], [x + s * 0.33, y + 0.54, 0]], 0.03, {c: '#ff9fd0', n: 4, seg: 4})
    b.bar(
      [[x + s * 0.08, y + 0.04, -0.1], [x + s * 0.11, y - 0.02, -0.26], [x + s * 0.12, y - 0.18, -0.28]],
      0.036,
      {c: '#1f6f8c', n: 4, seg: 4},
    )
  }
  // the swing ropes up to the cloth, with paper stars
  for (const s of [[-0.62, 0.72], [0.62, 1.1]])
    b.bar([[s[0], s[1], 0], [s[0] * 0.7, 2.5, 0]], 0.014, {c: CREAM, n: 4})
  ;[[-0.52, 1.5], [0.52, 1.75], [-0.46, 2.1]].forEach(([u, v]) => star(b, u, v, -0.02, 0.1))
}

export function buildOverheadWonders() {
  setLandMetal('market')
  BOATS.forEach(([x, z], i) =>
    gatherMovingModel(
      'Canopy Market · balloons',
      'props1',
      [x, TOP + 2.75, z],
      b => balloon(b, MELON[i]),
      (o, t) => {
        o.position.y = TOP + 2.75 + 0.07 * sin(t * 0.7 + i * 2)
        o.rotation.y = 0.35 * sin(t * 0.23 + i * 1.7) + hourActTurn(x, z, 1, 8)
        o.rotation.z = 0.03 * sin(t * 0.6 + i)
      },
    ),
  )
  const [X, Z] = ORRERY,
    Y = TOP + 3.55
  setLandMetal('clock')
  gatherMovingModel(
    'Clockwork · orrery sun',
    'props1',
    [X, Y, Z],
    b => {
      b.ball(0.34, 0, 0.05, 0, {c: ['#ff9a2e', '#ffe9a0'], glow: true, n: 14})
      for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10
        b.slab([[-0.07, 0], [0.07, 0], [0, 0.24]], 0.03, 0.36 * cos(a), 0.05 + 0.36 * sin(a), 0, {c: BR, rz: a - PI / 2})
      }
      b.cyl(0.035, 1.9, 0, 1.2, 0, {c: [BR2, BR], n: 7})
      b.cyl(0.04, 0.5, 0, -0.4, 0, {c: BR, n: 7})
      b.lathe([[0.01, -0.2], [0.09, -0.1], [0.05, 0]], 0, -0.62, 0, {n: 8, c: BR})
      b.at(0, 0.72, 0, 0, () =>
        b.lathe([[0.05, -0.1], [0.2, 0], [0.14, 0.1], [0.05, 0.16]], 0, 0, 0, {n: 10, c: [BR2, BR]}),
      )
    },
    (o, t) => (o.rotation.y = 0),
  )
  gatherMovingModel(
    'Clockwork · orrery hoop',
    'props1',
    [X, Y, Z],
    b => cog(b, 2.2, 0.04, BR),
    (o, t) => {
      o.rotation.x = PI / 2 - 0.16
      o.rotation.z = t * 0.05 + hourActTurn(X, Z, 0.5, 10)
    },
  )
  ARMS.forEach((A, i) =>
    gatherMovingModel(
      'Clockwork · orrery planets',
      'props1',
      [X, Y, Z],
      b => arm(b, A, i),
      (o, t) => (o.rotation.y = 0.9 + i * 1.9 + t * A[4] + hourActTurn(X, Z, 4 - i, 10)),
    ),
  )
  const [cx, cz] = CAPSULES
  gatherMovingModel(
    'Collectors · capsules',
    'props1',
    [cx, TOP + 3.5, cz],
    wheel,
    (o, t) => (o.rotation.y = 0.2 - t * 0.12 - hourActTurn(cx, cz, 2, 10)),
  )
  const [mx, mz] = MOON
  gatherMovingModel(
    'Showground · moon',
    'props1',
    [mx, TOP + 4.35 + 2.4, mz],
    b => b.at(0, -2.4, 0, -0.8, () => moon(b), 1.3),
    (o, t) => (o.rotation.z = (0.05 + 0.12 * hourActStrength(mx, mz, 10)) * sin(t * 0.9)),
  )
}
