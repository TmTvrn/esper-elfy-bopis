// The Big Tick: the pendulum of the Clockwork Garden. It hangs from a wheel under the Loop's ceiling, goes down through the opening
// beside the marble run and swings over the Station's hall, east to west along the reed wall. The bob is wide awake and looks where
// it is going. Somebody fell asleep on top of it and is never woken. Below, Brine follows it with his eyes.
import {PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingModel} from '../../motion/merged-models.mjs'
import {rim} from '../../building/stair-openings.mjs'
import {every} from '../../core/clock.mjs'
import {cueAt} from '../../sound/index.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {TOP} from '../../core/place-model.mjs'
const INK = '#1a1030',
  CREAM = '#fff0c8',
  DARK = '#0b2a30',
  L = LANDS.clock,
  [BR, BR2] = L.metal
const PY = 11.28,
  LEN = 8,
  T = 5.7,
  A = 0.139 // axle height, rod to the middle of the bob, seconds for a full swing, 8 degrees
const phase = t => t / T + 0.09,
  angle = t => A * sin(tau * phase(t))
const beats = t => {
  const p = phase(t) * 2 - 0.5,
    n = Math.floor(p),
    u = Math.min(1, (p - n) * 7)
  return n + u * u * (3 - 2 * u)
} // one step at each end of the swing

function toothed(b, R, n, w, x, y, z, c, c2, spokes) {
  // a wheel that stands upright, its axle to the north
  const out = []
  for (let i = 0; i < n; i++)
    for (const [d, r] of [[-0.3, R * 0.88], [-0.1, R], [0.12, R], [0.26, R * 0.88]])
      out.push([r * sin(((i + d) * tau) / n), r * cos(((i + d) * tau) / n)])
  for (let i = 0; i < n; i++) {
    const k = i * 4,
      q = [out[k], out[k + 1], out[k + 2], out[k + 3]]
    b.slab(q, w, x, y, z, {c: [c2, c]})
  }
  b.ring(R * 0.84, R * 0.075, x, y, z, {c: [c2, c], n: n, m: 4})
  for (let i = 0; i < spokes; i++) b.box(R * 0.09, R * 1.66, w * 0.7, x, y, z, {c: [c2, c], rz: (i * PI) / spokes})
  b.cyl(R * 0.2, w * 1.5, x, y, z, {c: CREAM, n: 8, rx: PI / 2})
}

// ---- the Loop: housing under the ceiling and the open rail
function housing(b, x, z) {
  b.box(2.04, 0.05, 2.04, x, 11.6, z, {c: DARK})
  for (const s of [-1, 1]) {
    b.box(2.1, 0.16, 0.12, x, 11.54, z + s * 0.98, {c: [BR2, BR]})
    b.box(0.12, 0.16, 2.1, x + s * 0.98, 11.54, z, {c: [BR2, BR]})
  }
  for (const s of [-1, 1]) {
    const Z = z + s * 0.52
    b.slab([[-0.34, 0.34], [0.34, 0.34], [0.12, -0.1], [0, -0.2], [-0.12, -0.1]], 0.07, x, PY, Z, {c: [BR2, '#ffc67a']})
    b.cyl(0.1, 0.06, x, PY, Z + s * 0.05, {c: BR, n: 8, rx: PI / 2})
  }
  b.bar([[x, PY, z - 0.6], [x, PY, z + 0.6]], 0.035, {c: CREAM, n: 6})
  b.bar(
    [
      [x - 0.62, 11.55, z + 0.34],
      [x - 0.3, 11.05, z + 0.34],
      [x, 10.62, z + 0.34],
      [x + 0.3, 11.05, z + 0.34],
      [x + 0.62, 11.55, z + 0.34],
    ],
    0.04,
    {c: BR2, n: 5, smooth: false},
  )
}

function railing(b, [x, z, w, d]) {
  const P = [[x - 0.1, 41.93], [x - 0.1, z - 0.1], [x + w + 0.1, z - 0.1], [x + w + 0.1, 41.93]],
    line = (h, r, o) =>
      b.bar(
        P.map(([u, v]) => [u, TOP + h, v]),
        r,
        {smooth: false, n: 6, ...o},
      )
  line(1.07, 0.045, {c: [BR2, BR]})
  line(0.1, 0.035, {c: BR2, n: 4})
  P.forEach(([u, v], i) => {
    if (i === 0 || i === 3) return
    b.lathe(
      [[0.09, 0], [0.07, 0.07], [0.045, 0.14], [0.045, 1], [0.08, 1.06], [0.08, 1.12], [0, 1.15]],
      u,
      TOP,
      v,
      {n: 8, c: [L.wall[1], BR]},
    )
    b.ball(0.075, u, TOP + 1.2, v, {c: i % 2 ? L.pop : L.leaf[1], gem: true})
  })
  for (let i = 0; i < 3; i++) {
    const [u, v] = P[i],
      [s, t] = P[i + 1],
      len = Math.hypot(s - u, t - v),
      a = Math.atan2(t - v, s - u),
      n = Math.round(len / 0.125)
    for (let j = 1; j < n; j++) {
      const q = (j / n - 0.5) * len,
        k = Math.abs(q) < 0.3 ? Math.sqrt(0.09 - q * q) : 0,
        X = (u + s) / 2 + q * cos(a),
        Z = (v + t) / 2 + q * sin(a),
        c = j % 2 ? L.metal[0] : L.wall[2] || L.metal[1]
      for (const [y0, y1] of k
        ? [[0.12, 0.58 - k], [0.58 + k, 1.04]]
        : [[0.12, 1.04]])
        if (y1 - y0 > 0.03)
          b.bar([[X, TOP + y0, Z], [X, TOP + y1, Z]], 0.014, {n: 3, seg: 1, smooth: false, c})
    }
    b.at((u + s) / 2, TOP + 0.58, (v + t) / 2, a, () => {
      b.ring(0.3, 0.03, 0, 0, 0, {c: [BR2, BR], n: 18, m: 4})
      for (let i = 0; i < 8; i++) {
        const g = (i * PI) / 4
        b.box(0.06, 0.05, 0.05, 0.345 * cos(g), 0.345 * sin(g), 0, {rz: g, c: L.pop})
      }
    })
  } // an open ring to look through
}

// ---- the pendulum, drawn from its axle at height 0
function rod(b) {
  b.bar([[0, 0, 0], [0, -LEN + 0.5, 0]], 0.034, {c: [BR2, CREAM], n: 6})
  for (const y of [-1.6, -3.2, -4.8, -6.4])
    b.lathe([[0.034, -0.1], [0.075, -0.05], [0.075, 0.05], [0.034, 0.1]], 0, y, 0, {n: 8, c: [BR2, BR]})
  b.slab(
    [
      [-0.5, -0.52],
      [-0.56, -0.4],
      [-0.36, -0.1],
      [0, 0.12],
      [0.36, -0.1],
      [0.56, -0.4],
      [0.5, -0.52],
      [0.4, -0.42],
      [0.24, -0.2],
      [0, -0.1],
      [-0.24, -0.2],
      [-0.4, -0.42],
    ],
    0.06,
    0,
    0,
    0.16,
    {c: ['#a8602c', '#ffc67a']},
  )
  b.cyl(0.11, 0.4, 0, 0, 0.04, {c: BR, n: 10, rx: PI / 2})
}

function bob(b) {
  b.at(0, -LEN, 0, 0, () => {
    b.lathe(
      [[0, -0.24], [0.25, -0.21], [0.4, -0.09], [0.43, 0], [0.4, 0.09], [0.25, 0.21], [0, 0.24]],
      0,
      0,
      0,
      {n: 20, rx: PI / 2, c: ['#1f7a6c', '#8fe6c8']},
    )
    b.ring(0.43, 0.045, 0, 0, 0, {c: [BR2, BR], n: 24, m: 5})
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) * tau) / 16
      if (cos(a) < 0.9) b.box(0.07, 0.09, 0.09, 0.49 * sin(a), 0.49 * cos(a), 0, {rz: -a, c: i % 2 ? BR : BR2})
    }
    // the face: a lit dial with cheeks, brows and a small round mouth
    b.cyl(0.335, 0.03, 0, -0.01, -0.205, {c: ['#ffd27a', '#fff2c8'], glow: true, n: 20, rx: PI / 2})
    b.ring(0.335, 0.024, 0, -0.01, -0.215, {c: BR, n: 20, m: 4})
    for (const q of [-1, 1]) {
      b.ball(0.115, q * 0.135, 0.05, -0.21, {c: '#fffdf4', detail: 1, s: [1, 1.12, 0.62]})
      b.ball(0.05, q * 0.23, -0.12, -0.215, {c: '#ff8f8a', detail: 0, s: [1.2, 0.7, 0.4]})
      b.bar([[q * 0.05, 0.21, -0.25], [q * 0.14, 0.255, -0.255], [q * 0.23, 0.215, -0.24]], 0.017, {c: '#7a3a20', n: 4, seg: 3})
    }
    b.lathe([[0, -0.02], [0.055, -0.01], [0.06, 0.02], [0.03, 0.03]], 0, -0.165, -0.225, {n: 8, rx: -PI / 2, c: '#6a1f34'})
    b.ball(0.03, 0, -0.18, -0.25, {c: '#ff7f92', detail: 0, s: [1.1, 0.6, 0.6]})
    // its back carries a wheel of its own
    toothed(b, 0.26, 10, 0.04, 0, 0, 0.23, BR, BR2, 2)
    b.lathe([[0, -0.13], [0.05, -0.03], [0.07, 0.03], [0.03, 0.06]], 0, -0.52, 0, {n: 7, c: [BR2, BR]})
    // the sleeper, curled round the rod in a nightcap, one blanket and two feet over the edge
    b.at(0, 0.45, 0, 0, () => {
      b.ball(0.2, -0.09, 0.13, 0.02, {detail: 1, s: [1.45, 0.72, 0.95], c: ['#6a4fc0', '#b79bff']})
      b.lathe(
        [[0.31, -0.1], [0.29, 0.05], [0.2, 0.17], [0.06, 0.215], [0, 0.2]],
        -0.13,
        0.055,
        0.01,
        {n: 9, s: [1.05, 1, 0.78], c: ['#d43f86', '#ffb27a']},
      )
      for (let i = 0; i < 4; i++) b.ball(0.03, -0.31 + 0.12 * i, 0.2 - 0.035 * Math.abs(i - 1.4), -0.17, {gem: true, c: CREAM})
      for (const s of [-0.08, 0.06]) b.ball(0.065, -0.44, 0.0 + s * 0.2, s, {detail: 0, s: [1.5, 0.8, 0.9], c: '#9a7ff0'})
      b.ball(0.15, 0.22, 0.13, -0.07, {detail: 1, s: [1.08, 0.92, 1], c: ['#8468dc', '#cdb6ff']})
      for (const q of [-1, 1])
        b.bar(
          [[0.22 + q * 0.07 - 0.035, 0.13, -0.213], [0.22 + q * 0.07, 0.112, -0.222], [0.22 + q * 0.07 + 0.035, 0.13, -0.213]],
          0.011,
          {c: INK, n: 3, seg: 3},
        )
      b.ball(0.03, 0.225, 0.085, -0.225, {c: '#ff9ab8', detail: 0})
      b.bar([[0.1, 0.1, -0.1], [0.02, 0.2, -0.13], [-0.05, 0.24, -0.03], [0.0, 0.24, 0.07]], 0.03, {c: '#b79bff', n: 5, seg: 5})
      b.lathe([[0.145, 0], [0.15, 0.04], [0.11, 0.12], [0.05, 0.22]], 0.23, 0.2, -0.05, {n: 8, rz: -0.35, c: ['#1f8f86', '#6af0d0']})
      b.ring(0.145, 0.03, 0.23, 0.205, -0.055, {rx: PI / 2, rz: -0.35, c: CREAM, n: 10, m: 4})
      b.bar([[0.3, 0.4, -0.05], [0.4, 0.42, -0.06], [0.46, 0.3, -0.07]], 0.032, {c: '#6af0d0', n: 4, seg: 4})
      b.ball(0.045, 0.465, 0.255, -0.07, {c: CREAM, detail: 0})
    })
  })
}

export function buildBigTickPendulum() {
  const H = (ctx.P?.parts || []).find(q => q.kind === 'pendulum')
  if (!H) return
  const h = H.b,
    x = H.x,
    z = H.z
  gatherStillModel('Big Tick · opening', 'props1', b => {
    rim(b, h, TOP, 5.6, 'clock', 'tide')
    railing(b, h)
    housing(b, x, z)
  })
  gatherMovingModel(
    'Big Tick · wheel',
    'props1',
    [x, 10.62, z + 0.18],
    b => toothed(b, 0.56, 12, 0.06, 0, 0, 0, BR, BR2, 3),
    (o, t) => {
      o.rotation.z = (-beats(t) * tau) / 24
    },
  )
  // everything on the pendulum turns about the axle; du, dv shift a part along the swinging frame
  const hang = (o, t, u = 0, v = 0) => {
    const a = angle(t),
      c = cos(a),
      s = sin(a)
    o.rotation.z = a
    o.position.set(x + u * c - v * s, PY + u * s + v * c, -z)
  }
  gatherMovingModel(
    'Big Tick · pendulum',
    'props1',
    [x, PY, z],
    b => {
      rod(b)
      bob(b)
    },
    (o, t) => hang(o, t),
  )
  const look = t => cos(tau * (phase(t) + 0.06)) // a little ahead of the swing
  gatherMovingModel(
    'Big Tick · eyes',
    'props1',
    [x, PY, z],
    b => {
      for (const q of [-1, 1]) {
        b.ball(0.056, q * 0.135, -LEN + 0.045, -0.272, {c: INK, detail: 1, s: [1, 1.1, 0.5]})
        b.ball(0.016, q * 0.135 + 0.018, -LEN + 0.07, -0.302, {c: '#ffffff', gem: true})
      }
    },
    (o, t) => hang(o, t, 0.052 * look(t), -0.012 * Math.abs(look(t))),
  )
  gatherMovingModel(
    'Big Tick · breath',
    'props1',
    [x, PY, z],
    b => b.ball(0.07, 0, 0, 0, {c: '#bff7f0', glass: true, detail: 1}),
    (o, t) => {
      const k = 0.35 + 0.65 * (0.5 - 0.5 * cos(t * 1.5))
      hang(o, t, 0.235 + 0.04 * k, -LEN + 0.535 - 0.03 * k)
      o.position.z = -z + 0.24 + 0.05 * k
      o.scale.setScalar(k)
    },
  )
  // Brine, on his plinth: two eyes that go with the bob
  const E = [[-16, 1.655, 40.9], [-15.83, 1.67, 40.9]]
  gatherStillModel('Big Tick · Brine looks', 'props0', b => {
    for (const [u, v, w] of E) {
      b.ball(0.075, u, v, w, {c: '#fff6dc', detail: 1})
      b.ring(0.075, 0.016, u, v + 0.012, w - 0.012, {c: '#42604a', n: 10, m: 3})
    }
  })
  for (const [u, v, w] of E)
    gatherMovingModel(
      'Big Tick · Brine looks',
      'props0',
      [u, v, w],
      b => b.ball(0.036, 0, 0.035, -0.052, {c: INK, detail: 1}),
      (o, t) => {
        o.rotation.y = (0.75 * angle(t)) / A
      },
    )
  let last = null
  every(t => {
    const n = Math.floor(phase(t) * 2 - 0.5)
    if (last !== null && n === last + 1) {
      const a = n % 2 ? -A : A
      cueAt('tap_thud', x + LEN * sin(a), PY - LEN * cos(a), z, 13, 0.3)
    }
    last = n
  })
}
