// Who lives on the lake, and the small things people leave along it. Drawn from park/land-out.mjs after the lake itself.
import {place, define, mix, sunlit, clamp, PI, tau, sin, cos, SOUTH, EAST} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {crowd} from '../people/travellers.mjs'
import {lawn, WALK} from './shore.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel, addMovingModel, addInstancedModel} from '../core/place-model.mjs'

const G = OUT.gold,
  PLUM = '#432a66',
  CREAM = '#ffeecf',
  CORAL = '#ff7a70',
  ICE = '#8ff6fa',
  WARM = '#ffd98a'

const ease = t => {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}
const two = (b, p, q, r, o) => {
  b.tri(p, q, r, o)
  b.tri(r, q, p, o)
}
const flat = {rx: PI / 2}

// ---------- Murmur, the old one under the lake ----------
// It comes up beside the promenade for forty seconds out of every two and a half minutes, looks round the shore, and sinks again.
const EVERY = 150,
  UP = 40
const surfaced = t => {
  const u = (((t + 12) % EVERY) + EVERY) % EVERY
  return ease(u / 4.5) * (1 - ease((u - UP) / 5))
}

function murmur() {
  const B = '#3f97b8',
    V = '#4a3a86',
    spot = (b, x, y, z, r = 0.12) => b.ball(r, x, y, z, {detail: 0, c: ICE, glow: true}),
    MX = -1.5,
    MZ = -57,
    TURN = -0.62
  // Three humps behind, each with its own row of fins. They stay put while the neck looks round.
  addMovingModel(
    'Murmur · back',
    'Site',
    [MX, 0, MZ],
    b => {
      for (const [x, z, r] of [[0.9, 5.2, 1.9], [2.6, 8.6, 1.6], [4.9, 11.4, 1.15]]) {
        b.ball(r, x, -0.75 * r + 0.35, z, {detail: 2, c: [V, B], s: [0.8, 1, 1.3]})
        for (let k = -1; k < 2; k++)
          two(
            b,
            [x, r * 0.22, z + k * r * 0.55 - 0.3],
            [x, r * 0.22, z + k * r * 0.55 + 0.35],
            [x + 0.06, r * 0.22 + 0.62 - 0.1 * Math.abs(k), z + k * r * 0.55 + 0.4],
            {c: k ? CORAL : '#ff9fbf'},
          )
        for (let k = 0; k < 4; k++) spot(b, x + (k % 2 ? -1 : 1) * r * 0.62, -0.05 * r + 0.12, z - r * 0.6 + k * r * 0.42, 0.1)
        b.ring(r * 0.86, 0.07, x, 0.06, z, {...flat, n: 16, m: 3, c: '#ffffff'})
      }
    },
    (o, t) => {
      const k = surfaced(t)
      o.visible = k > 0.004
      o.position.y = -3.4 * (1 - k) + 0.07 * sin(t * 0.8 + 1) * k
      o.rotation.y = TURN
    },
  )
  // Neck and head, drawn round the foot of the neck so that it can turn to either shore.
  addMovingModel(
    'Murmur',
    'Site',
    [MX - 1.5 * sin(TURN), 0, MZ + 1.5 * cos(TURN)],
    b => {
      const N = [[0, -3, 0.1], [0, -0.6, 0], [0, 1.7, -0.6], [0, 3.7, -0.95], [0, 5.0, -1.3], [0, 5.6, -2.0]]
      b.bar(N, t => 1.12 - 0.52 * t, {c: [V, B], n: 9, seg: 12})
      b.bar(
        N.map(([x, y, z], i) => [x, y, z - 0.62 + 0.06 * i]),
        t => 0.62 - 0.2 * t,
        {c: ['#d98fb0', '#ffd9c4'], n: 7, seg: 12},
      )
      for (let i = 0; i < 9; i++) {
        const t = 0.2 + i * 0.085,
          y = -0.4 + i * 0.68,
          z = 0.05 - 0.13 * i
        for (const s of [-1, 1]) spot(b, s * (0.98 - t * 0.42), y, z + 0.22, 0.09 + 0.03 * (i % 3))
      }
      for (let i = 0; i < 6; i++) {
        const y = 0.5 + i * 0.92,
          z = 0.65 - i * 0.17,
          h = 1.25 - 0.1 * i
        two(b, [0, y - 0.45, z - 0.25], [0, y + 0.5, z - 0.35], [0, y + 0.35, z + h], {c: i % 2 ? CORAL : '#ff9fbf'})
        b.bar([[0, y + 0.5, z - 0.35], [0, y + 0.35, z + h]], 0.045, {c: G, n: 4, smooth: false})
      }
      // The head: a broad, sleepy shovel with two pairs of eyes and lantern whiskers.
      b.at(0, 6.0, -2.6, 0, () => {
        b.ball(1.0, 0, 0, 0, {detail: 2, c: [V, B], s: [1.18, 0.86, 1.35]})
        b.ball(0.95, 0, -0.24, -1.0, {detail: 1, c: ['#3a6fa8', '#59b4c4'], s: [1.32, 0.52, 1.1]})
        b.ball(0.86, 0, -0.5, -0.95, {detail: 1, c: ['#d98fb0', '#ffd9c4'], s: [1.2, 0.34, 1.05]})
        for (const s of [-1, 1]) {
          b.ball(0.4, s * 0.66, 0.5, -0.62, {detail: 1, c: '#2c5d94'})
          b.ball(0.33, s * 0.74, 0.52, -0.78, {detail: 1, c: CREAM})
          b.ball(0.19, s * 0.77, 0.52, -1.02, {detail: 1, c: '#1b1236'})
          b.ball(0.06, s * 0.71, 0.62, -1.18, {detail: 0, c: '#ffffff', glow: true})
          b.lathe([[0.42, 0], [0.36, 0.14], [0.2, 0.22]], s * 0.72, 0.6, -0.72, {n: 8, c: '#3f86a8', rx: -0.35}) // heavy lids
          b.ball(0.17, s * 1.05, 0.1, -1.05, {detail: 1, c: CREAM})
          b.ball(0.1, s * 1.1, 0.1, -1.17, {detail: 0, c: '#1b1236'})
          b.ball(0.07, s * 0.3, -0.1, -2.0, {detail: 0, c: '#1b1236'})
          b.bar([[s * 0.8, -0.4, -1.6], [s * 1.5, -0.7, -1.9], [s * 1.75, -1.5, -1.7]], 0.055, {c: '#ff9fbf', n: 5, seg: 7})
          b.ball(0.16, s * 1.75, -1.6, -1.7, {detail: 1, c: WARM, glow: true})
          // Ears like folded sails.
          const e = [s * 0.95, 0.35, 0.25]
          two(b, e, [s * 2.3, 1.25, 0.7], [s * 1.9, 0.1, 0.95], {c: CORAL})
          two(b, e, [s * 1.7, 1.75, 0.5], [s * 2.3, 1.25, 0.7], {c: '#ff9fbf'})
          b.bar([e, [s * 1.7, 1.75, 0.5]], 0.05, {c: G, n: 4, smooth: false})
          b.bar([e, [s * 2.3, 1.25, 0.7]], 0.05, {c: G, n: 4, smooth: false})
        }
        b.bar([[-0.9, -0.52, -1.75], [-0.4, -0.62, -2.02], [0.4, -0.62, -2.02], [0.9, -0.52, -1.75]], 0.035, {c: '#1b1236', n: 4, seg: 8})
        // Water lilies have taken root on its brow.
        for (const [x, z, r] of [[0, 0.1, 0.62], [-0.55, 0.5, 0.4], [0.5, 0.55, 0.36]]) {
          b.cyl(r, 0.05, x, 0.86 - 0.12 * Math.abs(x), z, {n: 8, c: OUT.moss2, rz: -x * 0.4})
          for (let k = 0; k < 5; k++) {
            const a = (k * tau) / 5
            two(
              b,
              [x, 0.95 - 0.1 * Math.abs(x), z],
              [x + cos(a - 0.4) * r * 0.42, 1.1, z + sin(a - 0.4) * r * 0.42],
              [x + cos(a) * r * 0.6, 1.24, z + sin(a) * r * 0.6],
              {c: k % 2 ? '#ffd9e6' : '#ff9fbf'},
            )
          }
        }
      })
      b.ring(1.35, 0.07, 0, 0.06, 0, {...flat, n: 16, m: 3, c: '#ffffff'})
    },
    (o, t) => {
      const k = surfaced(t),
        u = (((t + 12) % EVERY) + EVERY) % EVERY
      // It looks along the shore walk first, then past the lookout and the ferry landing to the people at the front railing.
      o.visible = k > 0.004
      o.position.y = -8.4 * (1 - k) + 0.1 * sin(t * 0.9) * k
      o.rotation.set(0.03 * sin(t * 0.6), -0.5 + 3.5 * ease((u - 9) / 15) + 0.16 * sin(t * 0.31) * k, 0.025 * sin(t * 0.47))
    },
  )
}

// ---------- the bobbins: a floating family that keeps to the reeds ----------
function bobbins() {
  const L = [[-2.4, -62.4], [-0.2, -66.4], [3, -70.2], [6.4, -71.6], [9.4, -69.2], [6.6, -64.4], [2.8, -60.6], [-0.6, -59.8]],
    n = L.length
  const at = u => {
    const i = Math.floor(u),
      f = u - i,
      p = k => L[(((i + k) % n) + n) % n],
      q = [0, 1].map(
        d =>
          0.5 *
          (2 * p(0)[d] +
            (p(1)[d] - p(-1)[d]) * f +
            (2 * p(-1)[d] - 5 * p(0)[d] + 4 * p(1)[d] - p(2)[d]) * f * f +
            (3 * p(0)[d] - p(-1)[d] - 3 * p(1)[d] + p(2)[d]) * f * f * f),
      )
    return q
  }
  addInstancedModel(
    'Bobbins',
    'Site',
    7,
    b => {
      b.lathe(
        [[0, -0.22], [0.34, -0.16], [0.5, 0.06], [0.44, 0.3], [0.2, 0.46], [0, 0.5]],
        0,
        0,
        0,
        {n: 9, c: ['#2f8a86', '#a9f0d8'], s: [1, 1, 1.25]},
      )
      b.lathe([[0.62, 0.4], [0.66, 0.45], [0.2, 0.62], [0, 0.64]], 0, 0, 0.05, {n: 9, c: [OUT.moss, '#b9e07a']})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.16, 0.34, -0.42], [s * 0.24, 0.62, -0.56]], 0.035, {c: '#57cfc0', n: 4, smooth: false})
        b.ball(0.12, s * 0.25, 0.68, -0.58, {detail: 1, c: CREAM})
        b.ball(0.06, s * 0.26, 0.69, -0.69, {detail: 0, c: '#1b1236'})
        two(b, [s * 0.42, 0.1, 0.1], [s * 0.86, 0.04, 0.32], [s * 0.44, 0.02, 0.42], {c: CORAL})
      }
      b.ball(0.07, 0, 0.16, -0.64, {detail: 0, c: '#ff8f86'})
      two(b, [0, 0.2, 0.52], [0, 0.66, 0.94], [0, 0.02, 1.0], {c: '#ff9fbf'})
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5
        two(b, [0, 0.64, 0.05], [cos(a - 0.4) * 0.14, 0.74, 0.05 + sin(a - 0.4) * 0.14], [cos(a) * 0.22, 0.82, 0.05 + sin(a) * 0.22], {
          c: '#ffd9e6',
        })
      }
    },
    (i, t) => {
      const u = t * 0.028 - i * (i ? 0.13 : 0) - (i ? 0.12 : 0),
        [x, z] = at(u),
        [a, c] = at(u + 0.04),
        side = i ? (i % 2 ? 0.42 : -0.42) : 0,
        l = Math.hypot(a - x, c - z) || 1
      return [
        x - ((c - z) / l) * side,
        0.1 + 0.045 * sin(t * 1.7 + i * 1.3),
        z + ((a - x) / l) * side,
        -Math.atan2(a - x, c - z) + PI + 0.12 * sin(t * 0.8 + i),
        0.07 * sin(t * 1.5 + i),
        i ? 0.62 - 0.03 * i : 1.35,
      ]
    },
  )
}

// ---------- paper lanterns set out from the steps ----------
function lanterns() {
  addInstancedModel(
    'Lake lanterns',
    'Site',
    14,
    b => {
      b.box(0.62, 0.07, 0.62, 0, 0.02, 0, {c: '#b67d62', bevel: 0.02})
      b.lathe([[0.17, 0.06], [0.27, 0.24], [0.27, 0.5], [0.15, 0.7]], 0, 0, 0, {n: 6, c: ['#ffb45e', '#ffe9b0'], glow: true})
      for (let k = 0; k < 6; k++) {
        const a = (k * tau) / 6
        b.bar(
          [
            [cos(a) * 0.18, 0.05, sin(a) * 0.18],
            [cos(a) * 0.285, 0.25, sin(a) * 0.285],
            [cos(a) * 0.285, 0.5, sin(a) * 0.285],
            [cos(a) * 0.16, 0.72, sin(a) * 0.16],
          ],
          0.014,
          {c: PLUM, n: 3, smooth: false},
        )
      }
      b.ring(0.16, 0.02, 0, 0.71, 0, {...flat, n: 6, m: 3, c: G})
    },
    (i, t) => {
      const r = 5.5 + randomAt2(i, 1) * 9,
        a = randomAt2(i, 2) * tau + t * 0.006 * (randomAt2(i, 3) < 0.5 ? -1 : 1),
        x = 3.5 + cos(a) * r * 0.85 + 0.5 * sin(t * 0.11 + i),
        z = -50 + sin(a) * r * 0.42 + 0.4 * cos(t * 0.13 + i * 2)
      return [clamp(x, -7, 15), 0.02 + 0.03 * sin(t * 1.1 + i * 2), z, t * 0.05 + i, 0.05 * sin(t * 1.3 + i), 0.9 + randomAt2(i, 4) * 0.35]
    },
  )
  // The steps they leave from, with a crate of flat ones and a guest letting one go.
  addStillModel(
    'Lantern steps',
    'Site',
    b =>
      b.at(-12.7, 0, -46.6, -PI / 2 - 0.1, () => {
        for (let i = 0; i < 4; i++)
          b.box(3.6 - 0.2 * i, 0.2, 0.62, 0, 0.24 - 0.13 * i, 1.1 - 0.6 * i + 0.0, {c: mix('#8f7aa6', '#d3a58a', i * 0.25), bevel: 0.03})
        for (const s of [-1, 1]) {
          b.lathe([[0.3, -0.1], [0.26, 0.5], [0.32, 0.6], [0, 0.8]], s * 2.05, 0.1, 0.9, {n: 7, c: [PLUM, G]})
          b.ball(0.17, s * 2.05, 1.02, 0.9, {detail: 0, c: WARM, glow: true})
        }
        b.box(0.9, 0.42, 0.6, -1.2, 0.62, 1.5, {c: ['#8d5a3a', '#d09a62'], bevel: 0.04})
        for (let i = 0; i < 4; i++)
          b.lathe([[0.18, 0], [0.2, 0.05], [0.15, 0.09]], -1.42 + ((0.24 * i) % 0.6), 0.84 + 0.05 * i, 1.5, {n: 6, c: '#ffe0a0'})
      }),
    true,
  )
}

// ---------- the willow and other places to sit ----------
define('willow_out', b => {
  const T = [[0, 0, 0], [0.15, 1.7, -0.2], [0.05, 3.3, -0.75], [-0.1, 4.6, -1.5]]
  b.bar(T, t => 0.42 - 0.2 * t, {c: ['#5b3f52', '#b58a78'], n: 7, seg: 8})
  for (const [x, z, h] of [[1.7, -2.2, 4.9], [-1.8, -2.3, 4.8], [0.2, -3.4, 5.1], [1.4, 0.2, 5], [-1.5, 0.1, 4.9]])
    b.bar(
      [[0, 3.6, -1], [x * 0.5, h - 0.2, (z - 1) * 0.5], [x, h, z]],
      t => 0.17 - 0.09 * t,
      {c: '#a87c70', n: 5, seg: 6},
    )
  for (const [x, y, z, r, c] of [
    [0, 5.3, -1.6, 1.7, '#5fb56e'],
    [1.5, 5.1, -2.1, 1.15, '#8fd06e'],
    [-1.6, 5.05, -2.1, 1.2, '#3f9b73'],
    [0.1, 5.2, -3.1, 1.2, '#8fd06e'],
    [1.2, 5.1, -0.1, 1.05, '#3f9b73'],
    [-1.3, 5.1, -0.1, 1.05, '#6cc07a'],
  ])
    b.ball(r, x, y, z, {detail: 1, c: [mix(c, '#1d4a5a', 0.35), c], s: [1, 0.5, 1]})
  for (let i = 0; i < 26; i++) {
    const a = (i * tau) / 26 + randomAt2(i) * 0.2,
      r = 2.2 + randomAt2(i, 1) * 0.9,
      x = cos(a) * r,
      z = -1.6 + sin(a) * r,
      h = 1.5 + randomAt2(i, 2) * 1.9 + (z > 0.5 && Math.abs(x) < 1.5 ? 1.2 : 0),
      w = 0.13,
      ux = -sin(a) * w,
      uz = cos(a) * w,
      c = ['#6cc07a', '#a9d66a', '#4fae7c'][i % 3]
    two(b, [x - ux, 5.05, z - uz], [x + ux, 5.05, z + uz], [x * 1.05, h, -1.6 + (z + 1.6) * 1.05], {c: [c, sunlit(c, 0.18)]})
    if (i % 6 === 0) b.ball(0.1, x * 1.05, h - 0.05, -1.6 + (z + 1.6) * 1.05, {detail: 0, c: i % 4 ? WARM : '#ff9fbf', glow: true})
  }
})
define('buoypost_out', b => {
  b.cyl(0.09, 1.9, 0, 0.95, 0, {n: 7, c: [PLUM, '#157a80']})
  b.lathe([[0.26, 0], [0.22, 0.1], [0.1, 0.16]], 0, 0, 0, {n: 8, c: PLUM})
  b.box(0.9, 0.95, 0.08, 0, 1.35, 0.02, {c: CREAM, bevel: 0.03})
  b.ring(0.33, 0.085, 0, 1.35, -0.08, {n: 18, m: 6, c: CORAL})
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + 0.78
    b.box(0.14, 0.2, 0.19, cos(a) * 0.33, 1.35 + sin(a) * 0.33, -0.08, {c: CREAM, rz: a})
  }
  b.lathe([[0.62, 0], [0.5, 0.09], [0, 0.34]], 0, 1.84, 0, {n: 4, ry: PI / 4, c: ['#157a80', G]})
  b.bar([[-0.38, 1.0, -0.06], [-0.2, 0.86, -0.1], [0.2, 0.86, -0.1], [0.38, 1.0, -0.06]], 0.022, {c: G, n: 4, seg: 8})
})

function along() {
  const step = (k, o) => {
    const i = Math.round(k * (WALK.length - 1)),
      p = WALK[i],
      q = WALK[Math.min(i + 1, WALK.length - 1)],
      r = WALK[Math.max(0, i - 1)],
      l = Math.hypot(q[0] - r[0], q[1] - r[1]),
      x = p[0] - ((q[1] - r[1]) / l) * o,
      z = p[1] + ((q[0] - r[0]) / l) * o
    return [x, lawn(x, z) - 0.03, z]
  }
  // Under the willow: its hair hangs to seat height at the back, open to the water.
  const [wx, wy, wz] = step(0.47, -3.9),
    face = Math.atan2(12, -2)
  place('willow_out', 'out', wx, wy, wz, face, 1.05)
  const sx = wx + sin(face) * 1.5,
    sz = wz - cos(face) * 1.5
  place('bench_out', 'out', sx, lawn(sx, sz) - 0.03, sz, face)
  crowd('out', lawn(sx, sz) + 0.0, [{x: sx + 0.42 * cos(face), z: sz + 0.42 * sin(face), ang: face, pose: 'sit'}], 611)
  // Maps where a choice is made, water where people have walked a while, and a ring buoy in reach of every stretch.
  for (const [n, k, o, a] of [
    ['map_tide', 0.02, -2.0, EAST],
    ['water_tide', 0.55, -2.1, EAST],
    ['buoypost_out', 0.17, 1.75, EAST],
    ['buoypost_out', 0.72, 1.75, EAST],
  ]) {
    const [x, y, z] = step(k, o)
    place(n, 'out', x, y, z, a)
  }
  place('map_tide', 'out', 6.0, 0.16, -90.6, EAST)
  place('buoypost_out', 'out', 40.6, lawn(40.6, -30.6), -30.6, SOUTH)
  place('water_tide', 'out', 38.9, lawn(38.9, -23.2) - 0.02, -23.2, EAST)
}

export function buildLakeLife() {
  murmur()
  bobbins()
  lanterns()
  along()
}
