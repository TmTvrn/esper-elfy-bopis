// Two small friends on the climbing hill of the Tumble Yard. Bop takes the yellow steps and comes down the slide; Lully goes up
// hand over hand and bumps down the soft side on her seat. Both look round at the top, rest at the bottom and walk back.
// One loop takes 36 seconds and they are never at the same place in it. At t = 0 Bop waves from the top while Lully climbs.
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {mover} from './plan-mover.mjs'
import {every} from '../core/clock.mjs'
import {ease01} from '../core/math.mjs'
const CREAM = '#fff1d6',
  INK = '#22123a',
  LOOP = 36,
  G = 0.1
const TURN = 3.0 // they wave to the door first, then to the bench
const SH = 0.4 // how high the arms begin

function bop(b) {
  // round, mint, two great eyes that touch, a sprout of three leaves
  b.lathe(
    [
      [0.001, 0.03],
      [0.15, 0.04],
      [0.235, 0.13],
      [0.25, 0.25],
      [0.225, 0.37],
      [0.235, 0.46],
      [0.235, 0.56],
      [0.19, 0.67],
      [0.1, 0.735],
      [0.001, 0.75],
    ],
    0,
    0,
    0,
    {c: ['#138a86', '#7ff0d0'], n: 13},
  )
  b.ball(0.185, 0, 0.25, -0.13, {c: ['#ffd98a', CREAM], detail: 1, s: [1, 1, 0.82]})
  for (const s of [-1, 1]) {
    b.ball(0.075, s * 0.12, 0.04, -0.09, {c: '#ff9a4a', detail: 1, s: [1, 0.62, 1.45]})
    b.ball(0.112, s * 0.1, 0.56, -0.175, {c: '#fffaf0', detail: 1, s: [1, 1.12, 0.7]})
    b.ball(0.06, s * 0.085, 0.555, -0.243, {c: INK, detail: 1, s: [1, 1.25, 0.5]})
    b.ball(0.02, s * 0.085 - 0.02, 0.59, -0.275, {c: '#ffffff', detail: 0})
    b.ball(0.04, s * 0.19, 0.44, -0.17, {c: '#ff8f9a', detail: 0, s: [1.2, 0.75, 0.6]})
  }
  b.bar([[-0.07, 0.43, -0.225], [0, 0.405, -0.235], [0.07, 0.43, -0.225]], 0.014, {c: INK, n: 4})
  for (const [a, l] of [[-0.6, 0.15], [0, 0.2], [0.6, 0.15]])
    b.bar(
      [[0, 0.73, 0], [sin(a) * l * 0.6, 0.73 + l * 0.7, 0], [sin(a) * l * 1.3, 0.73 + l, -0.01]],
      t => 0.012 + 0.03 * sin(t * 2.7),
      {c: ['#5a9a24', '#d8f05a'], n: 5, seg: 4},
    )
}

function lully(b) {
  // tall pear, violet to rose, three eyes in a row, two long soft ears with a stripe
  b.lathe(
    [
      [0.001, 0.03],
      [0.17, 0.04],
      [0.245, 0.12],
      [0.25, 0.22],
      [0.2, 0.38],
      [0.185, 0.47],
      [0.215, 0.56],
      [0.205, 0.66],
      [0.13, 0.75],
      [0.001, 0.78],
    ],
    0,
    0,
    0,
    {c: ['#7a3fc0', '#ffa6cf'], n: 13},
  )
  for (let i = 0; i < 3; i++) b.ring(0.252 - 0.018 * i, 0.014, 0, 0.17 + 0.075 * i, 0, {c: '#ffd24a', n: 13, m: 4, rx: PI / 2})
  for (const s of [-1, 1]) {
    b.ball(0.075, s * 0.12, 0.04, -0.09, {c: '#ffd24a', detail: 1, s: [1, 0.62, 1.45]})
    b.ball(0.072, s * 0.14, 0.6, -0.14, {c: '#fffaf0', detail: 1, s: [1, 1.1, 0.7]})
    b.ball(0.038, s * 0.135, 0.598, -0.187, {c: INK, detail: 0, s: [1, 1.25, 0.5]})
    b.bar(
      [[s * 0.1, 0.74, 0.02], [s * 0.25, 0.8, 0.03], [s * 0.36, 0.64, 0.02], [s * 0.37, 0.45, 0]],
      t => 0.035 + 0.045 * sin(t * 2.4),
      {c: ['#ffa6cf', '#a05ad8'], n: 6, seg: 6},
    )
    b.ball(0.05, s * 0.37, 0.44, 0, {c: '#ffd24a', detail: 0})
    b.ball(0.036, s * 0.17, 0.5, -0.12, {c: '#ff6f9a', detail: 0, s: [1.2, 0.75, 0.6]})
  }
  b.ball(0.092, 0, 0.62, -0.17, {c: '#fffaf0', detail: 1, s: [1, 1.12, 0.7]})
  b.ball(0.05, 0, 0.617, -0.226, {c: INK, detail: 1, s: [1, 1.25, 0.5]})
  b.ball(0.018, -0.018, 0.645, -0.252, {c: '#ffffff', detail: 0})
  b.ball(0.035, 0, 0.49, -0.2, {c: INK, detail: 0, s: [1, 0.8, 0.5]})
}
const arm = (s, c, hand) => b => {
  b.bar(
    [[0, 0, 0], [s * 0.05, -0.09, -0.01], [s * 0.045, -0.19, -0.03]],
    t => 0.042 - 0.008 * t,
    {c, n: 6, seg: 4},
  )
  b.ball(0.055, s * 0.045, -0.22, -0.035, {c: hand, detail: 1})
}
// ---- the ways. [second, x, height, z, how to get here]
const A = [
  [0, 29.45, G, 29.35],
  [1.8, 30.02, 0.26, 29.75, 'climb'],
  [3.6, 30.45, 0.56, 30.0, 'climb'],
  [5.4, 30.82, 0.86, 30.25, 'climb'],
  [7, 31.12, 0.99, 30.42, 'climb'],
  [8.6, 32.08, 1.27, 30.72, 'climb'],
  [13, 32.08, 1.27, 30.72, 'look'],
  [14.3, 32.18, 1.64, 31.38, 'hop'],
  [14.9, 32.5, 1.5, 31.8, 'slide'],
  [15.5, 32.74, 1.15, 32.5, 'slide'],
  [16.1, 32.7, 0.75, 33.2, 'slide'],
  [16.6, 32.45, 0.55, 33.75, 'slide'],
  [17, 32.22, 0.52, 34.0, 'slide'],
  [17.6, 31.98, 0.17, 34.42, 'hop'],
  [23, 31.98, 0.17, 34.42, 'rest'],
  [25.2, 30.9, G, 34.35, 'walk'],
  [28, 29.55, G, 33.3, 'walk'],
  [31, 28.98, G, 31.5, 'walk'],
  [33.6, 28.98, G, 29.95, 'walk'],
  [36, 29.45, G, 29.35, 'walk'],
]
const B = [
  [0, 29.62, G, 31.9],
  [2, 30.12, 0.39, 31.66, 'climb'],
  [4, 30.6, 0.69, 31.4, 'climb'],
  [6, 31.0, 0.99, 31.18, 'climb'],
  [8, 31.55, 1.27, 30.98, 'climb'],
  [12, 31.55, 1.27, 30.98, 'look'],
  [13, 32.2, 1.27, 30.68, 'walk'],
  [14.2, 32.77, 0.93, 30.6, 'bump'],
  [15.4, 33.14, 0.63, 30.56, 'bump'],
  [16.6, 33.52, 0.33, 30.54, 'bump'],
  [17.8, 33.98, 0.08, 30.5, 'bump'],
  [22.4, 33.98, 0.08, 30.5, 'rest'],
  [24.4, 34.1, G, 29.35, 'walk'],
  [27, 33.05, G, 28.2, 'walk'],
  [29.8, 31.35, G, 27.8, 'walk'],
  [32, 29.75, G, 28.35, 'walk'],
  [33.8, 28.95, G, 29.7, 'walk'],
  [35, 28.98, G, 31.1, 'walk'],
  [36, 29.62, G, 31.9, 'walk'],
]
const near = (a, b) => a + Math.atan2(sin(b - a), cos(b - a))
const dir = (p, q) => Math.atan2(q[1] - p[1], -(q[3] - p[3]))

/** Place, turn, lean and arms at second u of a way. `face` is where to look at the top, `sit` where to look while resting. */
function pose(W, u, face, sit) {
  let i = 1
  while (i < W.length - 1 && u >= W[i][0]) i++
  const p = W[i - 1],
    q = W[i],
    how = q[4],
    f = (u - p[0]) / (q[0] - p[0]),
    turnOf = j => {
      const h = W[j][4]
      return h === 'look'
        ? face + (j === i && how === 'look' ? 0 : TURN)
        : h === 'rest'
          ? sit
          : h === 'bump'
            ? near(0, dir(W[j - 1], W[j]))
            : dir(W[j - 1], W[j])
    }
  const last = i > 1 ? turnOf(i - 1) : turnOf(W.length - 1),
    k = how === 'slide' || how === 'climb' ? ease01(f * 4) : ease01(f * 2.5),
    o = {x: 0, y: 0, z: 0, ang: last + (near(last, turnOf(i)) - last) * k, lean: 0, roll: 0, sq: 1, l: 0.25, r: 0.25, spread: 0.3}
  const at = (a, b) => {
    o.x = p[1] + (q[1] - p[1]) * a
    o.z = p[3] + (q[3] - p[3]) * a
    o.y = p[2] + (q[2] - p[2]) * b
  }
  if (how === 'climb') {
    // one hand up, the other hand up, then the seat follows
    at(ease01((f - 0.45) / 0.5), ease01((f - 0.3) / 0.5))
    o.lean = 0.34 * sin(PI * Math.min(1, f * 1.1))
    const h = ease01(f / 0.18),
      g = ease01((f - 0.16) / 0.18),
      d = 1 - ease01((f - 0.72) / 0.28)
    o.l = 0.25 + 2.2 * h * d
    o.r = 0.25 + 2.2 * g * d
    o.roll = 0.12 * sin(f * tau) * d
  } else if (how === 'walk') {
    at(f, f)
    const n = Math.max(2, Math.round(Math.hypot(q[1] - p[1], q[3] - p[3]) / 0.3)),
      w = sin(f * n * PI)
    o.y += 0.035 * Math.abs(w)
    o.roll = 0.1 * w
    o.l = 0.5 * w
    o.r = -0.5 * w
  } else if (how === 'look') {
    at(f, f)
    const s = u - p[0]
    o.ang = last + (near(last, face) - last) * ease01(s * 1.4) + TURN * ease01((s - 2.1) * 0.9) + 0.12 * sin(s * 2.2)
    const w = ease01((s - 0.6) * 3) * ease01((2.3 - s) * 3) + ease01((s - 3) * 3) * ease01((q[0] - p[0] - 0.2 - s) * 3)
    o.r = 0.25 + 2.5 * w
    o.roll = 0.07 * sin(s * 7) * w
    o.spread = 0.3 + 0.25 * sin(s * 7) * w
    o.sq = 1 + 0.02 * sin(s * 3)
  } else if (how === 'hop' || how === 'bump') {
    at(ease01(f), f < 0.35 && q[2] < p[2] ? 0 : ease01(q[2] < p[2] ? (f - 0.35) / 0.6 : f * 1.5))
    o.y += 0.16 * sin(PI * Math.min(1, f * 1.25))
    o.l = o.r = 0.4 + 1.5 * sin(PI * f)
    o.spread = 0.8
    o.lean = how === 'bump' ? -0.22 : 0
    o.sq = 1 - 0.14 * Math.max(0, 1 - Math.abs(f - 0.93) * 12)
  } else if (how === 'slide') {
    at(f, f)
    o.lean = -0.62
    o.l = o.r = 2.7
    o.spread = 0.45 + 0.1 * sin(u * 18)
    o.roll = 0.05 * sin(u * 9)
  } else if (how === 'rest') {
    at(f, f)
    const s = u - p[0],
      d = ease01(f * 8) * ease01((1 - f) * 8)
    o.lean = -0.2 * d
    o.sq = 1 - d * (0.09 + 0.025 * sin(s * 2.4))
    o.ang += 0.3 * sin(s * 0.8) * d
    o.l = 0.55 * d
    o.r = 0.55 * d
    o.spread = 0.5
  }
  return o
}

export function climbers() {
  const make = (name, body, c, hand, W, face, sit, start, size) => {
    const g = mover('Tumble Grove · ' + name, 'shell0', 0, 0, 0, 0, body)
    g.rotation.order = 'YXZ'
    const arms = [-1, 1].map(s => {
      const o = mover('Tumble Grove · ' + name + ' arm', 'shell0', 0, 0, 0, 0, arm(s, c, hand))
      o.position.set(s * 0.205, SH, 0.03)
      g.add(o)
      return o
    })
    return t => {
      const o = pose(W, (t + start) % LOOP, face, sit)
      g.position.set(o.x, o.y, -o.z)
      g.rotation.set(o.lean, o.ang, o.roll)
      g.scale.set(size * (2 - o.sq), size * o.sq, size * (2 - o.sq))
      arms[0].rotation.set(-o.l, 0, -o.spread)
      arms[1].rotation.set(-o.r, 0, o.spread)
    }
  }
  const go = [
    make('small climber Bop', bop, ['#138a86', '#4fd0b8'], '#ff9a4a', A, -0.65, 0.35, 10.2, 1),
    make('small climber Lully', lully, ['#8a48c8', '#d078d0'], '#ffd24a', B, -0.65, 2.3, 19.6, 1),
  ]
  const step = t => go.forEach(f => f(t))
  step(0)
  every(step)
}
