// Sky Gate: the Loop's front door for everyone who comes by train. Two enamel piers carry a name beam; on it stands a brass
// ring as tall as the roof is high, with a slow wheel of six lanterns turning in it. A fan of coloured glass opens from each
// pier over the benches, and a bell hangs from each pier and rings when a train is due.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {
  gatherStillModel,
  gatherMovingModel,
  gatherMovingCopies,
  hourActStrength,
  hourActTurn,
  hourActSeconds,
  BR,
  BR2,
  setLandMetal,
} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const X = -4.7,
  Z = 82.15,
  HALF = 3.6,
  BEAM = TOP + 2.95,
  WY = BEAM + 3.42,
  R = 2.35
const GREEN = '#1f6a4d',
  DEEP = '#0f3b38',
  NIGHT = '#2a2a6e',
  NIGHT2 = '#4b3aa0',
  WARM = '#ffd98a',
  TEAL = '#66f0df',
  ROSE = '#ff7fae',
  CREAM = '#fff0c8'
const FAN = ['#38c9a4', '#ffc25a', '#ff7f7c', '#8f79f0', '#5bc6f2']

function pier(b, s) {
  b.at(X + s * HALF, TOP, Z, 0, () => {
    b.chamfer(1.35, 0.5, 1.35, 0, 0.25, 0, {c: [DEEP, '#1b4f49'], r: 0.08})
    b.chamfer(1.15, 0.12, 1.15, 0, 0.56, 0, {c: BR, r: 0.04})
    b.lathe([[0.5, 0.6], [0.46, 0.8], [0.36, 1], [0.33, 2.2], [0.37, 2.32]], 0, 0, 0, {n: 8, c: [GREEN, '#2f8c62']})
    b.around(8, (i, a) => b.box(0.07, 1.15, 0.05, 0, 1.62, -0.35, {c: BR, bevel: 0.015}))
    // a band of small lit panes at eye height, so the pier glows from inside
    b.around(
      8,
      () => {
        b.slab(
          [[-0.09, -0.2], [0.09, -0.2], [0.09, 0.1], [0, 0.24], [-0.09, 0.1]],
          0.03,
          0.0,
          1.55,
          -0.335,
          {c: ['#ff9a4a', CREAM], glow: true},
        )
      },
      PI / 8,
    )
    for (const [y, r] of [[1.02, 0.41], [2.3, 0.42]])
      b.cyl(r, 0.09, 0, y, 0, {c: BR, n: 8})
    // leaf capital
    b.lathe([[0.34, 2.34], [0.5, 2.62], [0.66, 2.86], [0.62, 2.95]], 0, 0, 0, {n: 8, c: [GREEN, '#58b47a']})
    b.around(8, () => {
      b.bar(
        [[0, 2.36, -0.36], [0, 2.6, -0.55], [0, 2.84, -0.76], [0, 2.76, -0.86]],
        t => 0.055 - 0.03 * t,
        {c: BR, n: 5, seg: 8},
      )
    })
    // finial lantern above the beam
    b.chamfer(1.1, 0.75, 1.0, 0, 3.33, 0, {c: [NIGHT, NIGHT2], r: 0.08})
    b.chamfer(1.25, 0.12, 1.15, 0, 3.76, 0, {c: BR, r: 0.04})
    b.around(4, () =>
      b.slab([[0, 0.2], [0.14, 0], [0, -0.2], [-0.14, 0]], 0.05, 0, 3.34, -0.53, {c: BR}),
    )
    b.lathe([[0.12, 0], [0.3, 0.2], [0.36, 0.55], [0.2, 0.9]], 0, 3.85, 0, {n: 7, c: ['#ffb04a', CREAM], glow: true})
    b.around(7, () =>
      b.bar([[0, 3.84, -0.16], [0, 4.05, -0.35], [0, 4.4, -0.41], [0, 4.76, -0.24]], 0.022, {c: BR, n: 4, seg: 7}),
    )
    b.lathe([[0.3, 4.72], [0.2, 4.86], [0.05, 5.2], [0.015, 5.7]], 0, 0, 0, {n: 7, c: [BR, WARM]})
    b.ball(0.075, 0, 5.72, 0, {c: ROSE, glow: true, gem: true})
  })
}

function beam(b) {
  const L = HALF * 2 - 1.0
  b.box(L, 0.92, 0.62, X, BEAM + 0.42, Z, {c: [NIGHT, NIGHT2], bevel: 0.04})
  for (const y of [-0.06, 0.9]) b.box(L + 0.1, 0.13, 0.8, X, BEAM + y, Z, {c: BR, bevel: 0.03})
  // drops along the underside, a lit line on both faces
  for (let i = 0; i < 13; i++)
    b.lathe([[0.01, -0.24], [0.07, -0.12], [0.05, 0]], X - 2.88 + i * 0.48, BEAM - 0.12, Z, {n: 6, c: i % 2 ? TEAL : WARM, glow: true})
  for (const s of [-1, 1]) b.box(L - 0.2, 0.03, 0.03, X, BEAM + 0.78, Z + s * 0.33, {c: TEAL, glow: true})
  // brackets into the piers
  for (const s of [-1, 1])
    for (const d of [-0.22, 0.22])
      b.bar(
        [[X + s * 3.2, TOP + 2.15, Z + d], [X + s * 2.95, TOP + 2.6, Z + d], [X + s * 2.3, BEAM - 0.1, Z + d]],
        0.045,
        {c: BR, n: 6, seg: 10},
      )
}

function ringFrame(b) {
  b.ring(R + 0.12, 0.17, X, WY, Z, {c: BR, n: 36, m: 6})
  b.ring(R + 0.42, 0.075, X, WY, Z, {c: GREEN, n: 36, m: 6})
  b.ring(R + 0.55, 0.045, X, WY, Z, {c: BR, n: 36, m: 5})
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    b.ball(0.062, X + (R + 0.29) * cos(a), WY + (R + 0.29) * sin(a), Z - 0.02, {
      c: i % 4 ? WARM : ROSE,
      glow: true,
      detail: 0,
      s: [1, 1, 3.4],
    })
  }
  // cradle that carries it, stays to the pier tops
  b.slab(
    [[-1.9, -R - 0.05], [1.9, -R - 0.05], [1.35, -R + 0.32], [0.7, -R - 0.02], [0, -R - 0.16], [-0.7, -R - 0.02], [-1.35, -R + 0.32]],
    0.5,
    X,
    WY - 0.3,
    Z,
    {c: [NIGHT2, NIGHT], bevel: 0.03},
  )
  for (const s of [-1, 1]) {
    b.bar(
      [[X + s * 3.1, BEAM + 1.0, Z], [X + s * 2.75, BEAM + 1.7, Z], [X + s * 2.95, BEAM + 2.5, Z], [X + s * 2.65, WY + 0.2, Z]],
      t => 0.1 - 0.04 * t,
      {c: BR, n: 6, seg: 12},
    )
    // feathers: three leaves on each side, so the ring reads as a winged sun from the train
    for (let i = 0; i < 4; i++) {
      const a = 0.05 + i * 0.3,
        l = 1.95 - 0.3 * i,
        p = [cos(a), sin(a)],
        q = [-p[1], p[0]],
        o = (u, v) => [(p[0] * u + q[0] * v) * s, p[1] * u + q[1] * v]
      b.slab(
        [o(R + 0.55, -0.15), o(R + 0.55 + l * 0.55, -0.26), o(R + 0.55 + l, 0.03), o(R + 0.55 + l * 0.55, 0.2), o(R + 0.55, 0.15)],
        0.09,
        X,
        WY,
        Z + 0.05 * i,
        {c: [mix(GREEN, NIGHT2, i / 4), mix('#6fd08c', '#a48bff', i / 4)], bevel: 0.015},
      )
      b.bar(
        [[...o(R + 0.6, 0), -0.08], [...o(R + 0.5 + l * 0.9, 0.02), -0.08]].map(([x, y, z]) => [X + x, WY + y, Z + z]),
        0.02,
        {c: BR, n: 4},
      )
    }
  }
  b.slab([[-0.5, 0], [0.5, 0], [0.34, 0.34], [0, 0.62], [-0.34, 0.34]], 0.3, X, WY + R + 0.5, Z, {c: [BR2, BR], bevel: 0.03})
  b.ball(0.2, X, WY + R + 0.78, Z - 0.18, {c: TEAL, glow: true, gem: true})
  b.lathe([[0.1, 0], [0.05, 0.35], [0.015, 0.95]], X, WY + R + 1.1, Z, {n: 6, c: BR})
}
const wheel = b => {
  b.ring(R - 0.32, 0.05, 0, 0, 0, {c: BR, n: 30, m: 5})
  b.ring(1.05, 0.05, 0, 0, 0, {c: BR, n: 18, m: 5})
  b.cyl(0.34, 0.34, 0, 0, 0, {c: BR, n: 12, rx: PI / 2})
  // sun and moon halves of the hub
  for (const s of [-1, 1]) {
    b.ball(0.27, 0, 0, s * 0.17, {c: s > 0 ? WARM : '#cfe4ff', glow: true, detail: 1, s: [1, 1, 0.45]})
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6,
      u = [cos(a), sin(a)],
      n = [-u[1], u[0]]
    if (!(i % 2))
      b.bar([[u[0] * 0.3, u[1] * 0.3, 0], [u[0] * (R - 0.3), u[1] * (R - 0.3), 0]], 0.045, {c: BR, n: 5})
    const p = (r, w) => [u[0] * r + n[0] * w, u[1] * r + n[1] * w]
    b.slab(
      i % 2
        ? [p(0.42, -0.05), p(0.98, -0.2), p(0.98, 0.2), p(0.42, 0.05)]
        : [p(1.12, 0.14), p(1.86, 0.34), p(1.92, 0), p(1.86, -0.34), p(1.12, -0.14)].map(([x, y]) => [x, y]),
      0.035,
      0,
      0,
      0,
      {c: i % 2 ? [NIGHT2, '#7d6cf2'] : [FAN[(i / 2) % 5], mix(FAN[(i / 2) % 5], '#ffffff', 0.35)], glass: !(i % 2)},
    )
    if (i % 2) b.ball(0.05, ...p(1.45, 0), 0, {c: CREAM, glow: true, gem: true})
  }
}
const boat = (b, c) => {
  // one hanging lantern boat; its hook is the origin
  b.bar([[0, 0, 0], [0, -0.13, 0]], 0.018, {c: BR, n: 4})
  b.lathe([[0.06, -0.36], [0.14, -0.3], [0.16, -0.2], [0.05, -0.12]], 0, 0, 0, {n: 7, c: [c, CREAM], glow: true})
  b.slab(
    [[-0.3, -0.36], [-0.2, -0.52], [0.2, -0.52], [0.3, -0.36], [0.36, -0.27], [0.18, -0.38], [-0.18, -0.38], [-0.36, -0.27]],
    0.2,
    0,
    0,
    0,
    {c: [BR2, BR], bevel: 0.02},
  )
}

function wing(b, s) {
  // origin at the pier's head; seven ribs, six panes
  const ox = X + s * (HALF + 0.35),
    oy = BEAM + 0.12,
    oz = Z + 0.25,
    N = 6
  const rib = i => {
    const a = (i / N) * 1.42 + 0.02,
      L = 4.6 - 1.1 * sin(a) - 0.2,
      dx = s * cos(a),
      dz = sin(a)
    return u => [ox + dx * L * u, oy + 0.75 * sin(u * 2.1) - 0.12 * u * u, oz + dz * L * u]
  }
  const U = [0.06, 0.3, 0.55, 0.8, 1]
  for (let i = 0; i <= N; i++) {
    const f = rib(i)
    b.bar([0, 0.2, 0.45, 0.7, 1].map(f), t => 0.06 - 0.025 * t, {c: BR, n: 6, seg: 12})
    const e = f(1)
    b.ball(0.1, e[0], e[1] - 0.06, e[2], {c: i % 2 ? WARM : ROSE, glow: true, detail: 1})
  }
  for (let i = 0; i < N; i++) {
    const f = rib(i),
      g = rib(i + 1),
      c = FAN[(i + (s > 0 ? 2 : 0)) % 5]
    for (let k = 0; k < 4; k++) {
      const p = f(U[k]),
        q = g(U[k]),
        r = g(U[k + 1]),
        t = f(U[k + 1])
      b.tri(p, q, r, {c: mix(c, '#ffffff', 0.1 + 0.1 * k), glass: true})
      b.tri(p, r, t, {c: mix(c, '#ffffff', 0.1 + 0.1 * k), glass: true})
    }
    const p = f(1),
      q = g(1),
      m = [(p[0] + q[0]) / 2 + (p[0] + q[0] - 2 * ox) * 0.03, (p[1] + q[1]) / 2 - 0.16, (p[2] + q[2]) / 2 + (p[2] + q[2] - 2 * oz) * 0.03]
    b.bar([p, m, q], 0.03, {c: BR, n: 5, seg: 6})
  }
  // one hanging lantern under the middle of the fan
  const m = rib(3)(0.6)
  b.bar([m, [m[0], m[1] - 0.45, m[2]]], 0.012, {c: BR2, n: 4})
  b.lathe([[0.05, -0.42], [0.2, -0.26], [0.24, -0.04], [0.1, 0.1]], m[0], m[1] - 0.5, m[2], {n: 8, c: ['#ffa94a', CREAM], glow: true})
  b.cyl(0.14, 0.05, m[0], m[1] - 0.41, m[2], {c: BR, n: 8})
}

// Framed travel pictures, 1.7 m wide: layered enamel hills, a small coach on its line, a lamp above.
function travel(b, x, z, a, k) {
  const sky = [['#3a2a86', '#ff9a6a'], ['#0f4f7a', '#7fe0e0']][k],
    w = 0.8,
    box = (p, c, d) => b.slab(p, 0.03, 0, 0, d, {c})
  b.at(x, TOP + 1.9, z, a, () => {
    b.box(1.86, 2.26, 0.08, 0, 0, 0, {c: [BR2, BR], bevel: 0.03})
    b.box(1.66, 2.06, 0.03, 0, 0, -0.045, {c: sky})
    if (k === 0) {
      b.cyl(0.34, 0.02, 0.3, 0.42, -0.065, {c: '#ffe0a0', glow: true, n: 22, rx: PI / 2})
      box([[-w, -1], [w, -1], [w, -0.15], [0.45, 0.25], [0.1, -0.1], [-0.3, 0.52], [-w, -0.05]], '#5a3a9a', -0.07)
      box([[-w, -1], [w, -1], [w, -0.5], [0.35, -0.05], [-0.1, -0.45], [-0.5, -0.12], [-w, -0.4]], '#b0457a', -0.09)
      box([[-w, -1], [w, -1], [w, -0.72], [0.1, -0.55], [-w, -0.78]], '#1f6a4d', -0.11)
      b.bar([[-w, 0.0, -0.12], [0, -0.1, -0.13], [w, 0.12, -0.12]], 0.014, {c: CREAM, n: 4})
      for (let i = 0; i < 3; i++) {
        b.chamfer(0.26, 0.17, 0.04, -0.36 + i * 0.32, -0.2 + 0.02 * i, -0.13, {c: [TEAL, '#ffc25a', ROSE][i], r: 0.03})
        for (const s of [-1, 1]) b.box(0.06, 0.06, 0.01, -0.36 + i * 0.32 + s * 0.06, -0.18 + 0.02 * i, -0.157, {c: WARM, glow: true})
      }
    } else {
      b.cyl(0.56, 0.03, 0, 0.2, -0.07, {c: '#2a2a6e', n: 26, rx: PI / 2})
      b.ring(0.56, 0.035, 0, 0.2, -0.09, {c: '#ffc25a', n: 26, m: 5})
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4
        b.bar([[0, 0.2, -0.09], [0.56 * cos(t), 0.2 + 0.56 * sin(t), -0.09]], 0.014, {c: BR, n: 4})
        b.ball(0.055, 0.56 * cos(t), 0.2 + 0.56 * sin(t), -0.11, {c: i % 2 ? ROSE : TEAL, glow: true, detail: 0})
      }
      b.ball(0.1, 0, 0.2, -0.11, {c: WARM, glow: true})
      for (let r = 0; r < 3; r++)
        box(
          [[-w, -1], [w, -1], ...Array.from({length: 9}, (_, i) => [w - (w * i) / 4, -0.44 - r * 0.17 + 0.05 * (i % 2)])],
          ['#1f7f9a', '#2fb0b8', '#8ff0e0'][r],
          -0.1 - 0.02 * r,
        )
    }
    for (const [y, r] of [[1.13, 0.05], [-1.13, 0.05]])
      b.bar([[-0.95, y, -0.03], [0.95, y, -0.03]], r, {c: BR, n: 6})
    b.bar([[0, 1.15, 0], [0, 1.42, -0.12], [0, 1.38, -0.4]], 0.025, {c: BR2, n: 5})
    b.lathe([[0.2, 0], [0.12, 0.1], [0.04, 0.13]], 0, 1.27, -0.42, {n: 9, c: [DEEP, GREEN]})
    b.box(0.2, 0.03, 0.1, 0, 1.265, -0.42, {c: WARM, glow: true})
  })
}

export function buildSkyGate() {
  setLandMetal('tide')
  gatherStillModel('Sky Gate · travel pictures', 'props1', b => {
    travel(b, 4.72, 79.75, -PI / 2, 0)
    travel(b, 6.4, 81.28, PI, 1)
  })
  gatherStillModel('Sky Gate · piers and beam', 'props1', b => {
    for (const s of [-1, 1]) {
      const x = X + s * 2.62
      b.bar([[X + s * 3.25, TOP + 2.42, Z], [x + s * 0.1, TOP + 2.62, Z], [x, TOP + 2.5, Z]], 0.035, {c: BR, n: 5, seg: 8})
    }
    pier(b, -1)
    pier(b, 1)
    beam(b)
    ringFrame(b)
  })
  gatherStillModel('Sky Gate · glass fans', 'props1', b => {
    wing(b, -1)
    wing(b, 1)
  })
  gatherMovingModel('Sky Gate · wheel', 'props1', [X, WY, Z], wheel, (o, t) => (o.rotation.z = t * 0.11 + hourActTurn(X, Z, 2)))
  // on the hour the wheel runs round twice, the boats swing out and both bells ring
  gatherMovingCopies(
    'Sky Gate · lantern boats',
    'props1',
    6,
    b => boat(b, TEAL),
    (o, t, i) => {
      const u = (i * PI) / 3 + t * 0.11 + hourActTurn(X, Z, 2),
        r = R - 0.32
      o.position.set(X + r * cos(u), WY + r * sin(u), -Z)
      o.rotation.z = 0.12 * sin(t * 0.9 + i) + 0.45 * hourActStrength(X, Z) * sin(t * 3 + i)
      o.scale.setScalar(1 + 0.18 * hourActStrength(X, Z) * (1 + sin(t * 6 - i)))
    },
  )
  for (const s of [-1, 1]) {
    gatherMovingModel(
      'Sky Gate · bell',
      'props1',
      [X + s * 2.62, TOP + 2.5, Z],
      b => {
        b.lathe([[0.03, 0], [0.09, -0.05], [0.13, -0.2], [0.21, -0.34], [0.2, -0.37], [0.02, -0.34]], 0, 0, 0, {n: 10, c: [BR, '#fff0b8']})
        b.ball(0.045, 0, -0.4, 0, {c: BR2, detail: 0})
      },
      (o, t) => {
        const u = (t + 6) % 36,
          h = hourActSeconds(X, Z),
          k = u < 6 ? Math.exp(-u * 0.6) : 0
        o.rotation.z = h >= 0 ? s * 0.6 * hourActStrength(X, Z) * sin(h * 5.2) : s * 0.55 * k * sin(u * 5.2)
      },
    )
  }
}
