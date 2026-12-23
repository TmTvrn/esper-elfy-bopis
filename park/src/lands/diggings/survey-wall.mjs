// The dig crew's survey of the sleeping machine in Understone, drawn life size on six dark boards across from the real one.
// Same shapes and metres as mech() in north-under.mjs, 0.3 m lower so the back fits. Chalk is flat strips, no pictures.
// Color: found. Dots: still missing. Red: drawn wrong first.
import {mix, shaded, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {randomAt} from '../../core/random.mjs'
import {LANDS} from '../../core/lands.mjs'
const [BRASS, BRASS2] = LANDS.dig.metal,
  BOARD = '#231a33',
  CHALK = '#f6ecd8',
  SOFT = '#a99bb4',
  FAINT = '#4a3d60',
  RED = '#ff5f5a',
  JADE = '#5cf0c0',
  GOLD = '#ffc861',
  WOOD = '#9a5f48',
  WOOD2 = '#63384a'
const MID = 1.6,
  DROP = 0.3,
  LOW = 0.14 // machine x in the middle of the wall, how far it is sunk, lowest chalk

let seed = 1

/** One chalk line through [[x,y]...] in the machine's own metres. dots: broken into dots that long. */
function line(b, pts, w, c, o = {}) {
  const {z = -0.022, dots = 0, wob = 0.007, raw = false, glow = false} = o,
    P = pts.map(([x, y]) => [x - (raw ? 0 : MID), y - (raw ? 0 : DROP)]),
    out = []
  const quad = (p, q, k = 1) => {
    const dx = q[0] - p[0],
      dy = q[1] - p[1],
      l = Math.hypot(dx, dy) || 1,
      nx = ((-dy / l) * w * k) / 2,
      ny = ((dx / l) * w * k) / 2,
      e = w * 0.3,
      ax = p[0] - (dx / l) * e,
      ay = p[1] - (dy / l) * e,
      bx = q[0] + (dx / l) * e,
      by = q[1] + (dy / l) * e
    if (Math.min(p[1], q[1]) < LOW) return
    out.push(
      [ax - nx, ay - ny, z],
      [bx - nx, by - ny, z],
      [bx + nx, by + ny, z],
      [ax - nx, ay - ny, z],
      [bx + nx, by + ny, z],
      [ax + nx, ay + ny, z],
    )
  }
  let run = 0
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1],
      q = P[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = dots ? Math.max(1, Math.round(l / (dots * 2))) : Math.max(1, Math.round(l / 0.55)),
      at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    let last = p
    for (let k = 1; k <= n; k++) {
      if (dots) {
        quad(at((k - 1) / n), at((k - 0.5) / n))
        continue
      }
      const s = seed++ + run,
        e = k === n ? q : at(k / n).map((v, j) => v + (randomAt(s * 2 + j) - 0.5) * wob * 2)
      quad(last, e, 0.75 + 0.5 * randomAt(s))
      last = e
    }
  }
  if (out.length) b.tri(...out, {c, glow})
}
const loop = p => [...p, p[0]],
  ring = (x, y, r, n = 14, k = 1) => Array.from({length: n + 1}, (_, i) => [x + r * k * cos((i * tau) / n), y + r * sin((i * tau) / n)])

/** A drawn part: found parts are filled and outlined twice, missing ones only dotted. */
function part(b, p, state, c) {
  if (state === 'missing') return line(b, loop(p), 0.034, SOFT, {dots: 0.055})
  if (state === 'found') {
    b.slab(
      p.map(([x, y]) => [x - MID, Math.max(LOW, y - DROP)]),
      0.003,
      0,
      0,
      -0.017,
      {c: mix(BOARD, c, 0.5)},
    )
    const xs = p.map(q => q[0]),
      ys = p.map(q => q[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys)
    const inside = (x, y) => {
      let r = false
      for (let i = 0, j = p.length - 1; i < p.length; j = i++)
        if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r
      return r
    }
    for (let d = x0 - (y1 - y0); d < x1; d += 0.16) {
      let a = null,
        z = null
      for (let t = 0; t <= 1; t += 0.04) {
        const x = d + (y1 - y0) * t,
          y = y0 + (y1 - y0) * t
        if (inside(x, y)) {
          a ??= [x, y]
          z = [x, y]
        }
      }
      if (a && z[1] - a[1] > 0.08) line(b, [a, z], 0.02, mix(BOARD, c, 0.95), {z: -0.02})
    }
  }
  line(b, loop(p), 0.038, CHALK)
  line(b, loop(p), 0.014, CHALK, {wob: 0.022})
}
const plate = (x, y, w, h) =>
  [
    [-w / 2, -h * 0.42],
    [-w * 0.34, -h * 0.55],
    [w * 0.34, -h * 0.55],
    [w / 2, -h * 0.42],
    [w * 0.46, h * 0.3],
    [w * 0.2, h * 0.5],
    [-w * 0.2, h * 0.5],
    [-w * 0.46, h * 0.3],
  ].map(([a, c]) => [x + a, y + c])
const arch = (x, w, h, f) =>
  Array.from({length: 9}, (_, i) => {
    const t = (PI * i) / 8
    return [x - (w / 2) * f * cos(t), h * 0.42 + h * 0.58 * sin(t) * f]
  })
const bone = (p, q, r) => {
  const dx = q[0] - p[0],
    dy = q[1] - p[1],
    l = Math.hypot(dx, dy),
    nx = (-dy / l) * r,
    ny = (dx / l) * r
  return [[p[0] - nx, p[1] - ny], [q[0] - nx * 0.8, q[1] - ny * 0.8], [q[0] + nx * 0.8, q[1] + ny * 0.8], [p[0] + nx, p[1] + ny]]
}

function hand(b, ox, oy, draw) {
  draw(plate(ox + 0.1, oy + 3.98, 1.05, 0.52), 0)
  ;[
    [[0.5, 3.8], [0.95, 3.72], 0.17],
    [[0.95, 3.72], [1.28, 3.28], 0.17],
    [[1.28, 3.28], [1.42, 2.72], 0.15],
    [[0.25, 3.74], [0.55, 3.6], 0.15],
    [[0.55, 3.6], [0.67, 3.12], 0.14],
    [[-0.25, 3.74], [0.05, 3.5], 0.15],
    [[0.05, 3.5], [0.17, 3.0], 0.14],
    [[-0.35, 3.78], [-0.5, 3.3], 0.15],
  ].forEach(([p, q, r], i) => draw(bone([ox + p[0], oy + p[1]], [ox + q[0], oy + q[1]], r), i + 1))
}

function drawing(b) {
  // a chalk cross at every metre, so the parts can be measured off
  for (let i = -3; i <= 6; i++)
    for (let j = 1; j <= 4; j++) {
      const y = j + DROP
      line(b, [[i - 0.05, y], [i + 0.05, y]], 0.014, FAINT, {z: -0.017})
      line(b, [[i, y - 0.05], [i, y + 0.05]], 0.014, FAINT, {z: -0.017})
    }
  // the back, then the three hoods the shelves stand in
  line(b, [[-2.6, 0.5], [-2.6, 2.3], [-2.75, 3.3], [-2.2, 4.25], [-1, 4.72], [1.2, 4.86], [3.4, 4.76], [4.5, 4.42]], 0.06, CHALK)
  line(b, [[-2.62, 2.3], [-2.77, 3.3], [-2.2, 4.27], [-1, 4.74], [1.2, 4.88], [3.4, 4.78]], 0.016, CHALK, {wob: 0.03})
  for (const [x, w, h, s] of [[-1.05, 2.5, 3, 'missing'], [1.45, 2.55, 3.25, 'found'], [3.9, 2.4, 3, 'seen']]) {
    const A = arch(x, w, h, 1),
      I = arch(x, w, h, 0.76),
      foot = k => [x + (k * w) / 2, 0.44],
      inn = k => [x + k * w * 0.38, 0.44],
      O = [foot(-1), ...A, foot(1), inn(1), ...I.slice().reverse(), inn(-1)]
    part(b, O, s, '#e2603a')
    if (s !== 'missing') for (let i = 1; i < 8; i++) line(b, [I[i], A[i]], 0.018, CHALK)
  }
  // plates of the back
  for (const [x, y, w, h, s, c] of [
    [-1.75, 3.55, 1.5, 1.5, 'seen'],
    [1.2, 3.98, 1.7, 1.7, 'found', '#e2603a'],
    [2.85, 3.9, 1.75, 1.6, 'found', '#f08a45'],
    [4.3, 3.6, 1.5, 1.5, 'missing'],
  ])
    part(b, plate(x, y, w, h), s, c)
  for (const [x, y] of [[1.2, 3.6], [-1.75, 3.0], [2.2, 4.3]]) {
    line(b, ring(x, y, 0.13, 10), 0.022, GOLD)
    line(b, [[x - 0.07, y - 0.05], [x + 0.07, y + 0.05]], 0.02, GOLD)
    line(b, [[x - 0.05, y + 0.07], [x + 0.05, y - 0.07]], 0.02, GOLD)
  }
  // the window in the chest, with whoever has tea in there
  part(
    b,
    [
      [-0.75, -0.2],
      [-0.5, -0.4],
      [0.5, -0.4],
      [0.75, -0.2],
      [0.75, 0.2],
      [0.5, 0.4],
      [-0.5, 0.4],
      [-0.75, 0.2],
    ].map(([a, c]) => [3 + a, 3.72 + c]),
    'found',
    '#ffc24a',
  )
  line(b, ring(3.1, 3.62, 0.16, 12), 0.022, CHALK)
  for (const s of [-1, 1]) {
    line(b, [[3.1 + s * 0.06, 3.76], [3.1 + s * 0.17, 3.95]], 0.02, CHALK)
    line(b, ring(3.1 + s * 0.055, 3.66, 0.018, 6), 0.018, CHALK)
  }
  line(b, [[2.64, 3.5], [2.66, 3.62], [2.78, 3.62], [2.8, 3.5], [2.64, 3.5]], 0.018, CHALK)
  // the arm, folded over the room, and the hand: thumb side found, two fingers still in the rock
  part(b, bone([-1.75, 4.15], [-0.45, 4.02], 0.36), 'found', '#d8b79a')
  line(b, ring(-1.75, 4.1, 0.42, 14), 0.036, CHALK)
  line(b, ring(-1.75, 4.1, 0.2, 10), 0.02, GOLD)
  hand(b, 0, 0, (p, i) => part(b, p, i > 5 ? 'missing' : 'found', i ? '#d8b79a' : '#e2603a'))
  line(b, ring(1.42, 2.62, 0.1, 10), 0.024, JADE)
  for (let i = 0; i < 5; i++) {
    const a = -PI * (0.15 + 0.175 * i)
    line(b, [[1.42 + 0.17 * cos(a), 2.6 + 0.17 * sin(a)], [1.42 + 0.3 * cos(a), 2.6 + 0.3 * sin(a)]], 0.02, JADE)
  }
  // the head, asleep on the last hood
  const H = ([x, y]) => {
      const X = x * 1.22,
        Y = y * 1.22,
        a = 0.12
      return [5.2 + X * cos(a) - Y * sin(a), 3.2 + X * sin(a) + Y * cos(a)]
    },
    half = P =>
      [
        ...P,
        ...P.slice().reverse()
          .map(([x, y]) => [-x, y]),
      ].map(H)
  part(b, half([[0.59, -0.72], [0.93, -0.5], [1.06, -0.05], [1.08, 0.05]]), 'seen')
  part(b, half([[1.18, 0.0], [1.12, 0.42], [0.67, 0.86], [0.25, 0.98]]), 'found', '#e2603a')
  line(b, loop([[-0.13, -0.15], [0.23, -0.15], [0.23, 0.85], [-0.13, 0.85]].map(H)), 0.026, CHALK)
  for (const [x, y] of [[-0.3, -0.1], [0.3, -0.16], [0.02, -0.42]]) {
    const D = r =>
      [[x - r, y], [x, y - r], [x + r, y], [x, y + r]].map(H)
    part(b, D(0.19), 'found', JADE)
    line(b, [[x - 0.11, y], [x + 0.11, y]].map(H), 0.026, CHALK)
  }
  line(b, [[-0.17, -0.6], [0, -0.64], [0.18, -0.6]].map(H), 0.024, CHALK)
  for (const s of [-1, 1])
    line(b, [[s * 0.42, 0.88], [s * 0.52, 1.05], [s * 0.78, 1.1], [s * 0.9, 0.96]].map(H), 0.03, CHALK)
  for (const [i, x] of [[0, 3.92], [1, 4.04], [2, 4.16]])
    line(b, ring(x, 3.2, 0.46 - 0.03 * i, 12, 0.24), 0.024, CHALK)
  // drawn wrong first: the hand hung under the chin. Struck out, with an arrow to where it belongs
  const M = ([x, y]) => [5.35 + (x - 0.3) * 0.62, 1.62 + (y - 3.5) * 0.62]
  hand(b, 0, 0, p => line(b, loop(p.map(M)), 0.02, mix(BOARD, RED, 0.62)))
  line(b, [[4.72, 1.12], [6.12, 2.06]], 0.05, RED)
  line(b, [[4.76, 2.04], [6.1, 1.16]], 0.05, RED)
  const Q = t => [(1 - t) ** 2 * 4.66 + 2 * t * (1 - t) * 3.3 + t * t * 1.74, (1 - t) ** 2 * 2.0 + 2 * t * (1 - t) * 2.3 + t * t * 2.42]
  line(
    b,
    Array.from({length: 13}, (_, i) => Q(i / 12)),
    0.03,
    RED,
  )
  line(b, [[1.98, 2.27], [1.7, 2.43], [2.0, 2.52]], 0.034, RED)
  // somebody for scale: three eyes, two feelers, one long coat, arms up
  line(b, [[-3.5, 0.5], [-3.42, 1.3], [-3.3, 1.5], [-3.1, 1.5], [-2.98, 1.3], [-2.9, 0.5]], 0.026, JADE)
  line(b, ring(-3.2, 1.72, 0.2, 12, 1.1), 0.026, JADE)
  for (const s of [-1, 1]) {
    line(b, [[-3.2 + s * 0.08, 1.92], [-3.2 + s * 0.16, 2.14]], 0.02, JADE)
    line(b, [[-3.2 + s * 0.17, 1.42], [-3.2 + s * 0.36, 1.62], [-3.2 + s * 0.32, 1.95]], 0.022, JADE)
  }
  for (let i = -1; i < 2; i++) line(b, ring(-3.2 + i * 0.1, 1.74, 0.02, 6), 0.018, JADE)
}

/** A measuring string from p to q, a hand's breadth off the board, with a pin at each end and tags that turn a little. */
function string(b, p, q, n, c = GOLD) {
  const f = ([x, y, z = -0.08]) => [x - MID, y - DROP, z],
    A = f(p),
    B = f(q),
    at = (t, s = 0.05) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - s * 4 * t * (1 - t), -0.08]
  b.bar(
    [0, 0.25, 0.5, 0.75, 1].map(t => at(t)),
    0.008,
    {c, n: 4, seg: 8, smooth: true},
  )
  for (const E of [A, B]) {
    b.cyl(0.012, 0.1, E[0], E[1], -0.05, {c: BRASS2, n: 5, rx: PI / 2})
    b.ball(0.035, E[0], E[1], -0.1, {c: RED, detail: 0})
  }
  for (let i = 1; i <= n; i++) {
    const [x, y] = at(i / (n + 1)),
      r = (randomAt(i * 7 + p[0] * 3) - 0.5) * 0.5
    b.bar([[x, y, -0.08], [x + r * 0.05, y - 0.07, -0.085]], 0.004, {c, n: 3, smooth: false})
    b.at(x + r * 0.05, y - 0.15, -0.085, r, () => {
      b.slab(
        [[-0.06, -0.08], [0.06, -0.08], [0.06, 0.05], [0.03, 0.085], [-0.03, 0.085], [-0.06, 0.05]],
        0.008,
        0,
        0,
        0,
        {c: i % 3 ? '#fff0d0' : '#ffd1c0'},
      )
      for (let k = 0; k < 1 + (i % 4); k++) b.box(0.01, 0.06, 0.004, -0.036 + k * 0.022, -0.01, -0.006, {c: WOOD2})
      b.box(0.08, 0.008, 0.004, 0, -0.055, -0.006, {c: i % 2 ? '#c4472f' : '#1f8f7a'})
    })
  }
}

/** A note pinned to the board: x,y in metres on the wall, tilt, and a small drawing. */
function note(b, x, y, w, h, rz, fn) {
  const R = (u, v) => [x + u * cos(rz) - v * sin(rz), y + u * sin(rz) + v * cos(rz)]
  b.box(w, h, 0.008, x, y, -0.03, {c: '#f4e6c8', rz})
  b.cyl(0.016, 0.02, ...R(0, h * 0.43), -0.045, {c: RED, n: 7, rx: PI / 2})
  fn((p, c = WOOD2, k = 0.012) =>
    line(
      b,
      p.map(([u, v]) => R(u, v)),
      k,
      c,
      {raw: true, z: -0.037, wob: 0.002},
    ),
  )
}

function survey(b) {
  // six boards on two rails, not quite level with each other: they were hung one at a time
  b.at(6.8, 0.08, 63.6, -PI / 2, () => {
    for (const y of [0.42, 4.3]) b.box(10.5, 0.09, 0.03, 0, y, 0.028, {c: WOOD2})
    for (let i = 0; i < 6; i++) {
      const x = -4.375 + i * 1.75,
        d = [0, 0.012, -0.006, 0.01, 0, 0.008][i]
      b.box(1.738, 4.5, 0.03, x, 2.34 + d, 0, {c: [shaded(BOARD, 0.12), mix(BOARD, '#5a3a5e', 0.12 + 0.05 * (i % 3))]})
      for (const s of [-1, 1]) for (const y of [0.42, 4.3]) b.cyl(0.026, 0.02, x + s * 0.78, y + d, -0.024, {c: BRASS, n: 7, rx: PI / 2})
    }
    drawing(b)
    string(b, [-2.8, 2.72], [6.4, 2.72], 9)
    string(b, [6.68, 4.5], [6.68, 1.0], 4)
    string(b, [-1.05, 3.18], [1.42, 2.45], 2, '#8fe8ff')
    // days: a stroke for every morning, five to a bundle; the last bundle has only three
    for (let k = 0; k < 6; k++)
      for (let i = 0; i < (k === 5 ? 3 : 5); i++) {
        const x = 4.0 + (k % 3) * 0.3,
          y = 1.98 - ((k / 3) | 0) * 0.2
        line(
          b,
          i < 4
            ? [[x + i * 0.045, y - 0.06], [x + i * 0.045 + 0.008, y + 0.06]]
            : [[x - 0.03, y - 0.05], [x + 0.17, y + 0.05]],
          0.012,
          CHALK,
          {raw: true, wob: 0.003},
        )
      }
    // notes at eye height by the table
    note(b, 2.05, 1.55, 0.34, 0.42, 0.07, l => {
      for (const s of [-1, 1]) {
        l([[s * 0.07 - 0.05, 0.05], [s * 0.07, 0.02], [s * 0.07 + 0.05, 0.05]], WOOD2)
      }
      l([[-0.05, -0.03], [0, -0.05], [0.05, -0.03]], WOOD2)
      l(ring(0, 0, 0.13, 14), '#c4472f')
      for (let i = 0; i < 3; i++)
        l(
          [
            [0.06 + i * 0.035, 0.1 + i * 0.03],
            [0.09 + i * 0.035, 0.1 + i * 0.03],
            [0.06 + i * 0.035, 0.07 + i * 0.03],
            [0.09 + i * 0.035, 0.07 + i * 0.03],
          ],
          '#1f8f7a',
          0.008,
        )
      l([[-0.12, -0.17], [0.12, -0.17]], SOFT)
    })
    note(b, 2.55, 1.34, 0.4, 0.3, -0.05, l => {
      for (let i = 0; i < 4; i++)
        l([[-0.15, 0.08 - i * 0.055], [0.02 + 0.03 * ((i * 5) % 4), 0.08 - i * 0.055]], SOFT)
      l(ring(0.1, -0.02, 0.065, 12), '#b07a4a', 0.014)
      l([[-0.16, -0.12], [-0.13, -0.14], [-0.08, -0.09]], '#1f8f7a', 0.016)
    })
    note(b, 2.98, 1.6, 0.26, 0.32, 0.1, l => {
      l([[0, -0.1], [0, 0.03]], '#1f8f7a')
      for (let i = 0; i < 5; i++) {
        const a = PI / 2 + (i - 2) * 0.6
        l([[0, 0.02], [0.09 * cos(a), 0.02 + 0.09 * sin(a)]], ['#e0588a', '#ff8a5c'][i % 2], 0.02)
      }
      l([[0, -0.06], [0.06, -0.02]], '#1f8f7a')
    })
  })
  // the table at its foot
  b.at(6.42, 0.08, 61, -PI / 2, () => {
    b.box(1.66, 0.045, 0.54, 0, 0.8, 0, {c: [WOOD2, WOOD], bevel: 0.012})
    for (const s of [-1, 1]) {
      for (const k of [-1, 1])
        b.bar([[s * 0.62, 0.78, k * 0.05], [s * 0.68, 0.02, k * 0.23]], 0.028, {c: [WOOD2, WOOD], n: 4, smooth: false})
      b.box(0.05, 0.05, 0.36, s * 0.65, 0.32, 0, {c: WOOD2})
      b.box(0.09, 0.05, 0.46, s * 0.62, 0.755, 0, {c: WOOD2})
    }
    b.box(1.22, 0.035, 0.05, 0, 0.33, 0, {c: WOOD2})
    // rolled drawings, three on the shelf bar and two on top, tied with string
    const roll = (x, y, z, l, ry, c) =>
      b.at(x, y, z, ry, () => {
        b.cyl(0.045, l, 0, 0, 0, {c: '#efe0c0', n: 9, rz: PI / 2})
        for (const s of [-1, 1]) b.cyl(0.026, 0.006, (s * l) / 2, 0, 0, {c: WOOD2, n: 7, rz: PI / 2})
        b.cyl(0.048, 0.02, 0.08, 0, 0, {c, n: 9, rz: PI / 2})
        b.cyl(0.048, 0.02, -0.1, 0, 0, {c, n: 9, rz: PI / 2})
      })
    roll(-0.05, 0.395, -0.05, 1.0, 0.05, RED)
    roll(0.04, 0.395, 0.05, 0.9, -0.04, JADE)
    roll(0, 0.475, 0, 0.96, 0.02, GOLD)
    roll(-0.42, 0.868, 0.17, 0.7, 0.06, JADE)
    roll(-0.36, 0.868, 0.07, 0.6, -0.09, RED)
    // the sheet that is being worked on: one hood, half filled in, and a chip of the real shell on its corner
    b.box(0.62, 0.006, 0.4, 0.12, 0.826, -0.04, {c: '#f4e6c8', ry: -0.08})
    const S = (p, c, w = 0.012) => {
      const o = []
      for (let i = 1; i < p.length; i++) {
        const [a, d] = [p[i - 1], p[i]],
          dx = d[0] - a[0],
          dz = d[1] - a[1],
          l = Math.hypot(dx, dz) || 1,
          nx = ((-dz / l) * w) / 2,
          nz = ((dx / l) * w) / 2
        o.push(
          [a[0] - nx, 0.832, a[1] - nz],
          [d[0] - nx, 0.832, d[1] - nz],
          [d[0] + nx, 0.832, d[1] + nz],
          [a[0] - nx, 0.832, a[1] - nz],
          [d[0] + nx, 0.832, d[1] + nz],
          [a[0] + nx, 0.832, a[1] + nz],
        )
      }
      b.tri(...o, {c})
    }
    for (const r of [0.15, 0.11])
      S(
        Array.from({length: 9}, (_, i) => [0.1 - r * cos((PI * i) / 8), -0.1 + r * 1.1 * sin((PI * i) / 8)]),
        WOOD2,
      )
    for (let i = 0; i < 4; i++) {
      const a = (PI * (i + 0.6)) / 8
      S([[0.1 - 0.115 * cos(a), -0.1 + 0.125 * sin(a)], [0.1 - 0.145 * cos(a), -0.1 + 0.16 * sin(a)]], '#c4472f', 0.02)
    }
    b.slab([[-0.05, -0.03], [0.04, -0.04], [0.06, 0.02], [-0.01, 0.05]], 0.03, 0.38, 0.845, -0.17, {c: ['#7c1f2c', '#e2603a'], rx: PI / 2})
    // lamp on a bent arm
    b.lathe([[0.09, 0], [0.085, 0.03], [0.02, 0.05], [0.001, 0.05]], -0.68, 0.823, 0.12, {c: [BRASS2, BRASS], n: 10})
    b.bar([[-0.68, 0.86, 0.12], [-0.74, 1.14, 0.12], [-0.5, 1.36, 0.0]], 0.013, {c: BRASS, n: 5, smooth: false})
    b.ball(0.024, -0.74, 1.14, 0.12, {c: BRASS2, detail: 0})
    b.at(-0.46, 1.32, -0.02, 0, () => {
      b.lathe([[0.115, -0.09], [0.1, -0.05], [0.045, 0.03], [0.001, 0.04]], 0, 0, 0, {c: ['#0f4f52', '#2aa79a'], n: 10, rz: 0.35})
      b.ball(0.045, 0.028, -0.075, 0, {c: '#ffe0a0', glow: true, detail: 1})
    })
    // cup, still half full, and the ring it left
    b.lathe(
      [[0.035, 0], [0.045, 0.02], [0.048, 0.1], [0.04, 0.1], [0.036, 0.07], [0.001, 0.07]],
      0.75,
      0.823,
      -0.15,
      {c: ['#7a3aa8', '#c07af0'], n: 10},
    )
    b.cyl(0.037, 0.004, 0.75, 0.896, -0.15, {c: '#3a1c22', n: 9})
    b.ring(0.028, 0.008, 0.75, 0.875, -0.205, {c: '#c07af0', n: 8, m: 4, ry: PI / 2})
    b.ring(0.04, 0.004, 0.66, 0.826, 0.08, {c: '#b07a4a', n: 12, m: 3, rx: PI / 2})
    // the smallest of the crew, asleep on its pencil
    b.at(0.43, 0.823, -0.1, 0.35, () => {
      b.bar([[-0.26, 0.028, -0.035], [0.14, 0.028, -0.035]], 0.022, {c: '#ffb52e', n: 6, smooth: false})
      b.bar(
        [[-0.26, 0.028, -0.035], [-0.33, 0.028, -0.035]],
        t => 0.022 * (1 - t * 0.9),
        {c: '#f4e6c8', n: 6, seg: 2},
      )
      b.cyl(0.024, 0.03, 0.15, 0.028, -0.035, {c: RED, n: 6, rz: PI / 2})
      b.ball(0.105, 0.06, 0.075, 0.03, {c: ['#1c8f8a', '#6fe0cf'], detail: 1, s: [1.25, 0.8, 0.95]})
      b.ball(0.082, -0.08, 0.1, -0.005, {c: ['#2aa79a', '#8ff0dc'], detail: 1, s: [1.05, 0.88, 1]})
      for (const s of [-1, 1]) {
        b.bar(
          [[-0.1 + s * 0.035, 0.095, -0.078], [-0.1 + s * 0.035, 0.087, -0.086], [-0.075 + s * 0.035, 0.095, -0.082]],
          0.005,
          {c: '#173a44', n: 4, smooth: false},
        )
        b.bar(
          [[-0.08 + s * 0.03, 0.165, 0], [-0.11 + s * 0.07, 0.21, 0.01], [-0.16 + s * 0.07, 0.2, -0.01]],
          0.007,
          {c: '#6fe0cf', n: 4, smooth: false},
        )
        b.ball(0.016, -0.16 + s * 0.07, 0.198, -0.01, {c: '#ffd27a', detail: 0, glow: s > 0})
      }
      b.bar([[-0.03, 0.06, -0.06], [-0.08, 0.055, -0.075], [-0.14, 0.052, -0.05]], 0.018, {c: '#6fe0cf', n: 5})
      b.bar(
        [[0.16, 0.05, 0.05], [0.24, 0.03, 0.02], [0.22, 0.025, -0.05]],
        t => 0.024 * (1 - t * 0.6),
        {c: '#2aa79a', n: 5},
      )
      for (let i = 0; i < 3; i++) b.ball(0.016, 0.03 + i * 0.045, 0.158 - 0.01 * i * i, 0.03, {c: '#ff8fb0', detail: 0})
    })
  })
}

export function buildSurveyWall() {
  hero('Understone · survey of the sleeper', 'shell0', survey)
}
