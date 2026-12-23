// Understone: a giant mech asleep along the back wall. Its shell plates are the shelf alcoves, its raised hand points a soft
// green light at the build table. Coordinates are the plan's.
import {mix, PI, sin, cos, define, place} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {strata} from '../../building/rock-strata.mjs'
import {LANDS} from '../../core/lands.mjs'
const RED = '#d8472c',
  RED2 = '#7c1f2c',
  BONE = '#ecd9c0',
  BONE2 = '#a08a8c',
  [BRASS, BRASS2] = LANDS.dig.metal,
  JADE = '#3df0b4',
  ROCK = '#3d2768',
  ROCK2 = '#6b43a5'
const screw = (b, x, y, z, r = 0.13) => {
  b.cyl(r, 0.08, x, y, z, {c: BRASS, n: 12, rx: PI / 2})
  b.box(r * 1.3, 0.03, 0.03, x, y, z - 0.05, {c: BRASS2, rz: 0.7})
  b.box(r * 1.3, 0.03, 0.03, x, y, z - 0.05, {c: BRASS2, rz: 0.7 + PI / 2})
}

// One arched plate of the shell: faceted hood from a to c, open below, h high at the crown.
function hood(b, x, w, h, z, d, o = {}) {
  const N = 8,
    pt = (i, f, y = 0) => {
      const t = (PI * i) / N
      return [x - (w / 2) * f * cos(t), 0.0 + h * 0.42 + h * 0.58 * sin(t) * f + y]
    }
  for (let i = 0; i < N; i++) {
    const a = pt(i, 1),
      c = pt(i + 1, 1),
      e = pt(i, 0.76),
      g = pt(i + 1, 0.76),
      tone = mix(o.c || RED, i % 2 ? '#ff9a5c' : '#7c1f2c', i % 2 ? 0.12 : 0.22)
    const q = (p, r, s, t, k) => {
      b.tri(p, s, r, {c: k})
      b.tri(p, t, s, {c: k})
      b.tri(p, r, s, {c: k})
      b.tri(p, s, t, {c: k})
    }
    q([...e, z], [...g, z], [...c, z + 0.18], [...a, z + 0.18], tone) // front bevel
    q([...a, z + 0.18], [...c, z + 0.18], [c[0], c[1] - 0.1, z + d], [a[0], a[1] - 0.1, z + d], mix(tone, '#ffd0a0', 0.12)) // back over the wall
    q([...g, z], [...e, z], [...e, z + d * 0.7], [...g, z + d * 0.7], '#4a1826') // inside
    b.bar([[...e, z - 0.02], [...g, z - 0.02]], 0.045, {c: BRASS, n: 5, smooth: false})
  }
  for (const s of [-1, 1]) {
    b.box(w * 0.08 + 0.06, h * 0.44, 0.5, x + s * w * 0.46, h * 0.22, z + 0.25, {c: [RED2, mix(RED, '#7c1f2c', 0.2)], bevel: 0.04})
    b.box(w * 0.08 + 0.12, 0.16, 0.56, x + s * w * 0.46, 0.13, z + 0.25, {c: BRASS2})
  }
  b.box(w * 0.66, 0.05, 0.08, x, h * 0.74, z + 0.1, {c: '#ffcf7a', glow: true})
}

function finger(b, p, q, r) {
  // one bone segment with its jade cuff
  b.bar([p, q], t => r * (1 - 0.22 * t), {c: [BONE2, BONE], n: 7, seg: 1, smooth: false})
  const m = [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * 0.12),
    e = [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * 0.2)
  b.bar([m, e], r * 1.06, {c: JADE, n: 7, glow: true, smooth: false})
  b.ball(r * 0.8, ...p, {c: '#4a3a48', detail: 1})
}

function mech(b) {
  for (const [x, w, h] of [[-1.05, 2.5, 3], [1.45, 2.55, 3.25], [3.9, 2.4, 3]])
    hood(b, x, w, h, 68.35, 1.55)
  // rock closes the slot over the hoods; warm seams run through it
  for (let i = 0; i < 12; i++) {
    const x = i < 6 ? -3.7 + i * 0.18 : 5.6 + (i - 6) * 0.22
    b.ball(0.62, x, 3.0 + 0.7 * (((i * 7) % 5) / 5), 69.55, {c: [ROCK, ROCK2], detail: 0, ry: i, s: [1.2, 1, 0.7]})
    b.ball(0.6, x + 0.3, 4.3, 69.3, {c: [ROCK, ROCK2], detail: 0, ry: i * 2, s: [1.2, 0.8, 0.9]})
  }
  // back and shoulder humps
  // One broad back fills the wall above the alcoves, cut into plates that overlap like tiles.
  const back = [[-2.6, 2.3], [-2.75, 3.3], [-2.2, 4.25], [-1, 4.72], [1.2, 4.86], [3.4, 4.76], [4.9, 4.3], [5.4, 3.2], [5.2, 2.3]]
  b.slab(back, 0.9, 0, 0, 69.4, {c: ['#5a1626', RED2], bevel: 0.05})
  for (const [x, y, w, h, z, c] of [
    [-1.75, 3.55, 1.5, 1.5, 68.72, RED],
    [-0.35, 3.95, 1.6, 1.5, 68.6, '#e25a30'],
    [1.2, 3.98, 1.7, 1.7, 68.52, RED],
    [2.85, 3.9, 1.75, 1.6, 68.46, '#e25a30'],
    [4.3, 3.6, 1.5, 1.5, 68.55, RED],
  ]) {
    b.slab(
      [
        [-w / 2, -h * 0.42],
        [-w * 0.34, -h * 0.55],
        [w * 0.34, -h * 0.55],
        [w / 2, -h * 0.42],
        [w * 0.46, h * 0.3],
        [w * 0.2, h * 0.5],
        [-w * 0.2, h * 0.5],
        [-w * 0.46, h * 0.3],
      ],
      0.3,
      x,
      y,
      z,
      {c: [mix(c, '#5a1626', 0.5), c], bevel: 0.08},
    )
    b.bar([[x - w * 0.4, y - h * 0.5, z - 0.24], [x + w * 0.4, y - h * 0.5, z - 0.24]], 0.03, {c: BRASS, n: 5, smooth: false})
  }
  for (let i = 0; i < 4; i++) b.ring(0.36, 0.06, 1.16 + i * 0.1, 3.7, 68.1, {c: i % 2 ? BRASS : '#4a3a48', n: 12, ry: PI / 2})
  screw(b, 1.2, 3.6, 68.28, 0.16)
  screw(b, -1.75, 3.7, 68.48, 0.13)
  for (const [x, y] of [[1, 4.3], [1.3, 4.12], [-0.3, 4.25]])
    b.box(0.42, 0.06, 0.03, x, y, 68.28, {c: JADE, glow: true, rz: -0.12})
  // the head, resting on the last hood, turned a little to the door
  b.at(
    5.2,
    3.2,
    67.35,
    -0.32,
    () => {
      b.lathe(
        [[0.55, -0.72], [0.86, -0.5], [0.98, -0.05], [0.88, 0.42], [0.5, 0.74], [0.001, 0.82]],
        0,
        0,
        0,
        {c: [BONE2, BONE], n: 9, s: [1.08, 1, 0.9], rz: 0.12},
      )
      b.lathe([[1.06, -0.02], [1.0, 0.38], [0.6, 0.84], [0.001, 0.96]], 0, 0.04, 0.06, {c: [RED2, RED], n: 9, s: [1.12, 1, 0.98], rz: 0.12})
      b.box(0.36, 1.0, 0.2, 0.05, 0.35, -0.86, {c: [RED2, RED], bevel: 0.05, rz: 0.12})
      for (const [x, y] of [[-0.3, -0.1], [0.3, -0.16], [0.02, -0.42]]) {
        b.box(0.27, 0.27, 0.08, x, y, -0.84, {c: '#4a3a48', rz: PI / 4})
        b.box(0.2, 0.2, 0.08, x, y, -0.87, {c: JADE, rz: PI / 4, glow: true})
      } // three eyes, dimmed in sleep
      b.bar([[-0.16, -0.6, -0.72], [0, -0.64, -0.74], [0.18, -0.6, -0.7]], 0.02, {c: '#4a3a48', n: 5})
      for (const s of [-1, 1]) {
        screw(b, s * 0.72, 0.42, -0.62, 0.12)
        b.bar([[s * 0.4, 0.85, 0], [s * 0.5, 1.05, -0.1], [s * 0.8, 1.12, -0.35], [s * 0.9, 0.98, -0.5]], 0.05, {c: BRASS, n: 7})
        b.ball(0.1, s * 0.9, 0.95, -0.52, {c: JADE, glow: true, detail: 0})
      }
    },
    1.22,
  )
  for (let i = 0; i < 3; i++)
    b.ring(0.5 - 0.03 * i, 0.09, 4.35 - 0.1 * i, 3.15, 68.2, {c: i % 2 ? BRASS : '#4a3a48', n: 12, ry: PI / 2 - 0.3})
  // cockpit window in the chest: somebody has tea in there
  b.at(3.0, 3.72, 68.12, 0, () => {
    b.slab(
      [[-0.75, -0.2], [-0.5, -0.4], [0.5, -0.4], [0.75, -0.2], [0.75, 0.2], [0.5, 0.4], [-0.5, 0.4], [-0.75, 0.2]],
      0.16,
      0,
      0,
      0,
      {c: BRASS, bevel: 0.02},
    )
    b.box(1.2, 0.58, 0.04, 0, 0, -0.1, {c: ['#5a2a4a', '#ffb861'], glow: true})
    b.ball(0.17, 0.1, -0.1, -0.12, {c: '#4a86a8', detail: 1, s: [1, 1.1, 0.4]})
    b.bar([[-0.02, 0.05, -0.14], [-0.1, 0.2, -0.14]], 0.03, {c: '#4a86a8', n: 4})
    b.bar([[0.2, 0.06, -0.14], [0.32, 0.18, -0.14]], 0.03, {c: '#4a86a8', n: 4})
    b.box(0.5, 0.05, 0.05, -0.3, -0.22, -0.13, {c: BRASS2})
    b.cyl(0.06, 0.09, -0.3, -0.16, -0.13, {c: BONE, n: 8})
    for (const s of [-1, 1]) b.ball(0.022, 0.1 + s * 0.06, -0.05, -0.2, {c: '#221428', detail: 0})
  })
  // the arm comes over the room under the ceiling; the hand hangs, one finger lights the work
  const S = [-1.6, 3.95, 68.2],
    E = [-1.9, 4.1, 65.9],
    W = [-0.2, 4.02, 64.2]
  b.ball(0.62, ...S, {c: [RED2, RED], detail: 1, s: [1, 0.9, 1]})
  b.bar([S, E], 0.3, {c: '#4a3a48', n: 8, smooth: false})
  b.bar([[-1.68, 3.98, 67.6], [-1.86, 4.08, 66.2]], 0.45, {c: [BONE2, BONE], n: 7, smooth: false})
  b.ball(0.4, ...E, {c: '#4a3a48', detail: 1})
  for (const t of [-0.12, 0.12]) b.ring(0.41, 0.05, E[0] + t, E[1], E[2], {c: BRASS, n: 12, ry: PI / 2})
  b.bar([E, W], 0.26, {c: '#4a3a48', n: 8, smooth: false})
  b.bar([[-1.6, 4.08, 65.6], [-0.5, 4.03, 64.5]], 0.42, {c: [RED2, RED], n: 7, smooth: false})
  b.bar([[-0.62, 4.04, 64.62], [-0.5, 4.03, 64.5]], 0.44, {c: JADE, n: 7, glow: true, smooth: false})
  b.chamfer(1.05, 0.5, 0.9, 0.1, 3.98, 63.9, {c: [RED2, RED], r: 0.12, ry: -0.6})
  screw(b, 0.0, 4.0, 63.36, 0.1)
  const K = [[0.95, 3.85, 63.45], [1.28, 3.35, 63.4], [1.42, 2.72, 63.42]]
  finger(b, [0.5, 3.95, 63.6], K[0], 0.17)
  finger(b, K[0], K[1], 0.18)
  finger(b, K[1], K[2], 0.17)
  for (const [x, z] of [[0.35, 63.15], [-0.15, 63.0]]) {
    finger(b, [x - 0.1, 3.9, 63.5], [x + 0.2, 3.65, z], 0.16)
    finger(b, [x + 0.2, 3.65, z], [x + 0.32, 3.15, z - 0.1], 0.15)
  }
  finger(b, [-0.35, 3.85, 63.7], [-0.5, 3.35, 63.45], 0.16)
  b.cyl(0.1, 0.05, 1.42, 2.66, 63.42, {c: JADE, n: 8, glow: true})
  // cables along the ceiling
  for (let k = 0; k < 4; k++)
    b.bar(
      [[-3.8 + k * 0.5, 4.55, 66.6], [-1.5 + k * 0.4, 4.15 - 0.12 * k, 66.8], [1.2, 4.5, 67.1], [3.9, 4.35 - 0.1 * k, 67.2]],
      0.03,
      {c: k % 2 ? BRASS : BRASS2, n: 5},
    )
}
// Round table for trying kits: agate ring, lit windows round the drum, parts trays, two half-built robots.
define('north_buildtable', b => {
  lean(b)
  b.lathe(
    [[1.0, 0], [1.12, 0.06], [1.05, 0.14], [0.98, 0.62], [1.2, 0.74], [1.24, 0.8], [1.2, 0.84], [0.001, 0.84]],
    0,
    0,
    0,
    {c: [BRASS2, '#8a5a78'], n: 24},
  )
  b.ring(1.22, 0.035, 0, 0.8, 0, {c: BRASS, n: 28, rx: PI / 2})
  b.cyl(1.08, 0.02, 0, 0.85, 0, {c: '#d9b8c4', n: 24})
  b.cyl(0.55, 0.02, 0, 0.865, 0, {c: '#a97fc0', n: 18})
  b.around(10, () => {
    b.slab([[-0.2, 0.2], [0.2, 0.2], [0.24, 0.5], [0, 0.62], [-0.24, 0.5]], 0.05, 0, 0, -1.03, {c: '#ffb24a', glow: true})
    b.bar([[-0.29, 0.12, -1.06], [-0.27, 0.6, -1.04]], 0.025, {c: BRASS, n: 5, smooth: false})
  })
  const bot = (x, z, a, k, c) =>
    b.at(
      x,
      0.86,
      z,
      a,
      () => {
        for (const s of [-1, 1]) {
          b.chamfer(0.09, 0.16, 0.13, s * 0.07, 0.08, 0, {c: [mix(c, '#3a1826', 0.4), c]})
          b.chamfer(0.09, 0.2, 0.1, s * 0.19, 0.29, -0.01, {c: BONE, rz: s * 0.3})
        }
        b.chamfer(0.24, 0.2, 0.17, 0, 0.28, 0, {c: [mix(c, '#3a1826', 0.35), c]})
        b.box(0.07, 0.07, 0.02, 0, 0.3, -0.095, {c: JADE, glow: true, rz: PI / 4})
        b.chamfer(0.15, 0.12, 0.13, 0, 0.44, 0, {c: BONE})
        for (const s of [-1, 1]) b.box(0.03, 0.03, 0.02, s * 0.035, 0.45, -0.07, {c: JADE, glow: true})
      },
      k,
    )
  bot(0, 0.05, 0.2, 1.25, RED)
  bot(0.62, 0.4, -0.6, 0.8, '#4a86c8')
  for (const [x, z, a, c] of [[-0.45, -0.62, 0.2, RED], [0.5, -0.6, -0.25, '#ffb24a'], [-0.75, 0.25, 1.2, '#7d62ad']])
    b.at(x, 0.87, z, a, () => {
      for (const u of [-0.17, 0, 0.17]) {
        b.box(0.012, 0.02, 0.3, u, 0.01, 0, {c})
      }
      for (const v of [-0.14, 0.14]) b.box(0.36, 0.02, 0.012, 0, 0.01, v, {c})
      for (const [u, v] of [[-0.09, 0.06], [0.08, -0.06], [0.09, 0.08], [-0.08, -0.07]])
        b.box(0.07, 0.03, 0.06, u, 0.015, v, {c: mix(c, '#ffffff', 0.2), ry: u * 9})
    })
  for (const [x, z] of [[0.1, 0.75], [-0.3, 0.7]]) {
    b.cyl(0.09, 0.14, x, 0.93, z, {c: [BRASS2, BRASS], n: 8})
    for (let i = 0; i < 3; i++)
      b.bar([[x, 1, z], [x + 0.05 * (i - 1), 1.2, z + 0.03 * i]], 0.01, {c: ['#ff8a5c', '#58d6ff', BONE][i], n: 4, smooth: false})
  }
})
define('north_stool', b => {
  lean(b)
  b.lathe([[0.2, 0], [0.17, 0.06], [0.07, 0.12], [0.07, 0.4], [0.2, 0.46]], 0, 0, 0, {c: [BRASS2, BRASS], n: 8})
  b.lathe([[0.21, 0], [0.23, 0.05], [0.2, 0.1], [0.001, 0.12]], 0, 0.45, 0, {c: ['#5a2440', '#a3405a'], n: 10})
})

// Bright Street sees the back of the Vault Cross mine: a cut bank of violet rock with crystal pockets and lamps on iron arms.
function bank(b) {
  const pal = ['#2e1c52', '#3a2566', '#4a2d7c', '#5d3a94', '#6b3f8c', '#7d4a9e', '#44307a']
  b.at(0, 0, 56.12, 0, () =>
    strata(b, {u0: -7.25, u1: -1, y0: 0, y1: 4.75, depth: 0.34, seed: 14, rough: 0.24, step: 0.52, thin: 0.4, pal}),
  )
  // A gold seam wanders along at eye height, with the holes the miners drilled beside it and their tally of finds.
  for (const [y, f, c] of [[1.55, 1.1, '#ffc24a'], [2.15, 1.7, '#e8903a'], [0.8, 1.4, '#3fd6c0']])
    for (let i = 0; i < 22; i++) {
      const X = k => -7.1 + k * 0.275,
        Y = k => y + 0.16 * sin(k * f) + 0.07 * sin(k * 2.7)
      if ((i * 5 + ((y * 10) | 0)) % 7)
        b.bar(
          [[X(i), Y(i), 55.86], [X(i + 0.9), Y(i + 0.9), 55.86]],
          0.028 + (0.02 * ((i * 3) % 4)) / 3,
          {c: [BRASS2, c], n: 5, smooth: false},
        )
    }
  for (let i = 0; i < 11; i++) {
    const x = -6.8 + i * 0.55,
      y = 1.12 + 0.12 * sin(i * 2)
    b.cyl(0.055, 0.05, x, y, 55.84, {c: '#12091f', n: 8, rx: PI / 2})
    b.ring(0.06, 0.012, x, y, 55.82, {c: '#a98bd6', n: 8, m: 4})
  }
  for (let i = 0; i < 9; i++)
    b.bar([[-4.75 + i * 0.09, 1.86, 55.8], [-4.73 + i * 0.09 + (i % 5 === 4 ? -0.36 : 0), 2.06, 55.8]], 0.011, {c: '#f0dcc0', n: 4})
  for (const [x, y, n] of [[-6.2, 1.5, 5], [-3.9, 2.5, 6], [-1.9, 1.2, 5]])
    for (let i = 0; i < n; i++) {
      const a = -1.1 + (2.2 * i) / (n - 1),
        l = 0.42 + 0.3 * cos(a * 1.3) - 0.06 * (i % 2),
        c = [['#7b3ff0', '#d9b0ff'], ['#1aa89c', '#a8fff0'], ['#e85a9a', '#ffd0e6']][i % 3]
      b.tri(
        [x + 0.1 * i - 0.2, y, 55.9],
        [x + sin(a) * l + 0.1, y + cos(a) * l, 55.42],
        [x + sin(a) * l * 0.55 - 0.14, y + cos(a) * l * 0.5, 55.5],
        {c},
      )
      b.bar(
        [[x + 0.06 * (i - n / 2), y, 55.95], [x + sin(a) * l, y + cos(a) * l, 55.45]],
        t => 0.12 * (1 - t * 0.86),
        {c, n: 5, smooth: false},
      )
    }
  for (const x of [-5.1, -2.9]) {
    b.bar([[x, 3.25, 56], [x, 3.4, 55.5], [x, 3.2, 55.32]], 0.035, {c: BRASS2, n: 6})
    b.cyl(0.16, 0.07, x, 3.12, 55.32, {c: BRASS, n: 8})
    b.ball(0.12, x, 2.98, 55.32, {c: '#ffd58a', glow: true, detail: 1})
    b.cyl(0.09, 0.05, x, 2.84, 55.32, {c: BRASS, n: 8})
  }
}

// Three lit niches in the back wall of the Riftwick stand: one crystal of each colour the mine gave up.
function niches(b) {
  b.at(0.85, 0.08, 56.9, 0, () => {
    b.chamfer(3.5, 2.75, 0.12, 0, 1.5, 0.04, {c: ['#24163f', '#3d2768'], r: 0.04})
    b.box(3.6, 0.3, 0.34, 0, 0.15, -0.04, {c: ['#2a1838', '#5d3a94'], bevel: 0.04})
    b.box(3.6, 0.06, 0.3, 0, 0.33, -0.04, {c: BRASS})
    for (let i = 0; i < 3; i++) {
      const x = -1.14 + i * 1.14,
        c = [['#4a2596', '#8a6ab4'], ['#126a66', '#5aa8a0'], ['#8e3868', '#b0809c']][i],
        A = Array.from({length: 9}, (_, k) => {
          const t = (PI * k) / 8
          return [x - 0.44 * cos(t), 1.85 + 0.6 * sin(t)]
        })
      b.slab([[x - 0.44, 0.75], [x + 0.44, 0.75], ...A.slice().reverse()], 0.03, 0, 0, -0.04, {c: ['#160b28', '#3a1f5c']})
      b.bar([[x - 0.44, 0.75, -0.07], ...A.map(([p, q]) => [p, q, -0.07]), [x + 0.44, 0.75, -0.07]], 0.045, {
        c: [BRASS2, BRASS],
        n: 6,
        smooth: false,
      })
      b.box(1.0, 0.08, 0.26, x, 0.72, -0.12, {c: BRASS})
      for (let k = 0; k < 5; k++) {
        const a = -0.44 + k * 0.22,
          l = 0.62 + 0.4 * cos(a * 1.8) - 0.08 * (k % 2)
        b.bar(
          [[x + 0.08 * (k - 2), 0.78, -0.1], [x + 0.08 * (k - 2) + sin(a) * l, 0.78 + cos(a) * l, -0.16]],
          t => 0.1 * (1 - t * 0.85),
          {c, n: 5, smooth: false},
        )
      }
      b.ball(0.05, x, 2.28, -0.1, {c: '#ffe0a0', glow: true, detail: 1})
      b.cyl(0.09, 0.06, x, 2.35, -0.1, {c: BRASS, n: 8})
    }
  })
}

// The Sighing Arch breathes light: a warm seam round the way through, on both faces, and a crown of lit crystals along its back.
function sigh(b) {
  b.at(-9.4, 0.08, 58.6, -0.55, () => {
    const In = [[0.6, 0.1], [0.645, 0.8], [0.65, 1.35], [0.58, 1.65], [0.4, 1.93], [0.2, 2.07], [0, 2.1]],
      path = [
        ...In,
        ...In.slice(0, -1).reverse()
          .map(([x, y]) => [-x, y]),
      ]
    for (const f of [-1, 1])
      b.bar(
        path.map(([x, y]) => [x, y, f * (0.6 - 0.055 * y)]),
        0.042,
        {c: ['#ff8a2a', '#ffe6a0'], n: 5, seg: 24, glow: true},
      )
    for (const [x, y, a, l] of [
      [1.33, 1.95, 1.05, 0.34],
      [1.08, 2.36, 0.8, 0.42],
      [0.72, 2.72, 0.45, 0.5],
      [0.2, 2.94, 0.1, 0.6],
      [-0.32, 2.84, -0.25, 0.52],
      [-0.72, 2.5, -0.6, 0.44],
      [-1.12, 2.24, -0.85, 0.38],
      [-1.33, 1.85, -1.1, 0.32],
    ])
      b.bar(
        [[x - 0.05 * sin(a), y - 0.08, 0], [x + sin(a) * l, y + cos(a) * l, 0]],
        t => 0.085 * (1 - t * 0.9),
        {c: ['#ff9a3a', '#fff0b8'], n: 5, smooth: false, glow: true},
      )
  })
}

export function buildSleepingMech() {
  hero('Fossil Dig · light on the arch', 'shell0', sigh)
  hero('Understone · crystal niches', 'shell0', niches)
  hero('Understone · street bank', 'shell0', bank)
  hero('Understone · sleeping mech', 'shell0', mech)
  place('north_buildtable', '0', 1.7, 0.08, 60.3, 0.3)
  for (const a of [0.4, 1.7, 2.9, 4.2, 5.3]) place('north_stool', '0', 1.7 + 1.62 * cos(a), 0.08, 60.3 + 1.62 * sin(a), a)
  // The model under the finger floats and turns; the light breathes.
  const nut = mover('Understone · test piece', 'shell0', 1.42, 2.02, 63.42, 0, b => {
    b.ring(0.17, 0.055, 0, 0, 0, {c: BRASS, n: 6, m: 5})
    b.ball(0.07, 0, 0, 0, {c: JADE, glow: true, gem: true})
  })
  const halo = mover('Understone · beam', 'shell0', 1.42, 0, 63.42, 0, b => {
    for (const [y, r] of [[2.48, 0.1], [2.3, 0.15], [1.78, 0.19]])
      b.ring(r, 0.008, 0, y, 0, {c: JADE, n: 16, rx: PI / 2, glow: true})
    b.cyl(0.012, 0.95, 0, 2.15, 0, {c: JADE, n: 5, glow: true})
  })
  every(t => {
    nut.rotation.y = 0.5 + t * 0.8
    nut.position.y = 2.02 + 0.03 * Math.sin(t * 1.6)
    halo.scale.x = halo.scale.z = 1 + 0.12 * Math.sin(t * 2.1)
  })
}
