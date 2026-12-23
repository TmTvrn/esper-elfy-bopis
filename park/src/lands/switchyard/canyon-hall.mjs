// The canyon hall over Skiff Works, Cycles, Crawler Canyon and the east half of the Switchyard: rock vault with open skylights,
// layered cliff wall to the east, two natural arches across the lane, pennants and rock planting.
import {mix, PI, tau, sin, cos, clamp} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {define, place} from '../../core/prop-kit.mjs'
import {randomAt2} from '../../core/random.mjs'
import {strata, CLAY} from '../../building/rock-strata.mjs'
import {SKY} from '../../building/canyon-skylights.mjs'
import {mixPoints} from '../../core/points.mjs'
const TEAL = '#179a9c',
  TEAL2 = '#0d5b62',
  BONE = '#f1dfc0'
const oval = (u, y, a, h) => v => {
  const t = (v - y) / h
  return Math.abs(t) >= 1 ? null : [u - a * Math.sqrt(1 - t * t), u + a * Math.sqrt(1 - t * t)]
}
const arch = (u, w, h) => v => {
  const s = h * 0.52
  if (v >= h) return null
  if (v <= s) return [u - w / 2, u + w / 2]
  const t = (v - s) / (h - s),
    r = (w / 2) * Math.sqrt(1 - t * t)
  return [u - r, u + r]
}
// Ring of worked stone or metal round an opening, in the same plane.
const collar = (b, u, y, a, h, r, z, c, n = 26) =>
  b.bar(
    Array.from({length: n}, (_, i) => [u + a * cos((i * tau) / n), y + h * sin((i * tau) / n), z]),
    r,
    {c, closed: true, n: 5, smooth: false},
  )

function vault(b) {
  // Heights of the rock ceiling, from the plan's grid. The Loop's corner deck and balcony stay clear.
  const X0 = 14.05,
    X1 = 39.9,
    Z0 = 56.3,
    Z1 = 86.3,
    nx = 35,
    nz = 40,
    dx = (X1 - X0) / nx,
    dz = (Z1 - Z0) / nz
  const P = [],
    inside = (x, z) => Math.min(...SKY.map(([u, v, a, d]) => Math.hypot((x - u) / a, (z - v) / d)))
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      let x = X0 + i * dx,
        z = Z0 + j * dz
      if (i && j && i < nx && j < nz) {
        x += (randomAt2(i, j) - 0.5) * dx * 0.5
        z += (randomAt2(j, i + 9) - 0.5) * dz * 0.5
      }
      for (const [u, v, a, d] of SKY) {
        const r = Math.hypot((x - u) / a, (z - v) / d)
        if (r > 0.86 && r < 1.16) {
          x = u + (x - u) / r
          z = v + (z - v) / r
        }
      }
      const edge = Math.min(x - X0, X1 - x, Z1 - z, z - Z0 + 1.2),
        r = inside(x, z)
      const y =
        9.75 - 1.25 * Math.exp(-edge / 1.5) * (z > 84 ? 0.2 : 1) - 0.85 * randomAt2(i * 3 + 1, j * 5 + 2) * clamp(r - 1, 0, 0.5) * 2 - 0.22
      P.push([x, Math.max(8.35, y), z, r])
    }
  const at = (i, j) => P[j * (nx + 1) + i]
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
        cx = (q[0][0] + q[2][0]) / 2,
        cz = (q[0][2] + q[2][2]) / 2
      if ((cx < 18.7 && cz < 59) || (cx < 16.2 && cz < 70.1)) continue
      if (cz > 74.4 && cx < 15.2) continue
      for (const t of [[0, 1, 2], [0, 2, 3]]) {
        const f = t.map(k => q[k])
        if (f.reduce((s, v) => s + v[3], 0) / 3 < 1 - 0.001) continue
        const r = Math.min(...f.map(v => v[3])),
          light = clamp(1.75 - r),
          s = randomAt2(i * 5 + t[1], j * 3)
        const c = mix(mix(CLAY[1 + ((s * 4) | 0)], CLAY[3], 0.4), '#ffc27e', light * 0.55)
        b.tri(...f.map(v => [v[0], v[1], v[2]]).reverse(), {c})
      }
    }
  for (const [x, z, a, d] of SKY) {
    // The well through the roof, and its steel ribs against the sky.
    const N = 26,
      R = k => [x + a * cos((k * tau) / N), z + d * sin((k * tau) / N)]
    for (let k = 0; k < N; k++) {
      const [p, q] = R(k),
        [u, v] = R(k + 1),
        c = ['#ffb877', '#ffe2b0']
      for (const T of [[[p, 9.3, q], [u, 9.3, v], [u, 10.55, v]], [[p, 9.3, q], [u, 10.55, v], [p, 10.55, q]]]) {
        b.tri(...T, {c})
        b.tri(...T.reverse(), {c})
      }
    }
    const loop = (f, y, r, c) =>
      b.bar(
        Array.from({length: N}, (_, k) => [x + a * f * cos((k * tau) / N), y, z + d * f * sin((k * tau) / N)]),
        r,
        {c, closed: true, n: 5, smooth: false},
      )
    loop(1, 9.35, 0.2, TEAL2)
    loop(0.94, 9.28, 0.07, '#ffb14a')
    loop(0.42, 10.5, 0.09, TEAL)
    for (let k = 0; k < 10; k++) {
      const t = (k * tau) / 10
      b.bar(
        [
          [x + a * cos(t), 9.5, z + d * sin(t)],
          [x + a * 0.72 * cos(t), 10.35, z + d * 0.72 * sin(t)],
          [x + a * 0.42 * cos(t), 10.5, z + d * 0.42 * sin(t)],
        ],
        0.075,
        {c: k % 2 ? TEAL : BONE, n: 4, seg: 3},
      )
    }
    for (let k = 0; k < 8; k++) {
      const t = (k * tau) / 8 + 0.2
      b.ball(0.11, x + a * 1.1 * cos(t), 9.12, z + d * 1.1 * sin(t), {c: '#ffd27a', glow: true, detail: 0})
    }
  }
}

function cliffs(b) {
  // East wall, seen from the west. Its openings look out to the ridge; the last one is the Canyon exit.
  const turn = fn => b.at(40.1, 0, 0, -PI / 2, fn) // u is minus z, front faces west
  turn(() => {
    strata(b, {
      u0: -86.3,
      u1: -56.1,
      y0: 0,
      y1: 10.2,
      depth: 1.1,
      seed: 3,
      rough: 0.5,
      step: 1.5,
      gaps: [arch(-72.25, 4.4, 4.6), oval(-61.6, 6.4, 2.5, 1.75), oval(-66.8, 6.9, 1.5, 1.25), oval(-80.4, 5.6, 2.3, 2.3)],
    })
    for (const [u, y, a, h] of [[-61.6, 6.4, 2.5, 1.75], [-66.8, 6.9, 1.5, 1.25], [-80.4, 5.6, 2.3, 2.3]]) {
      collar(b, u, y, a + 0.12, h + 0.12, 0.2, -0.72, CLAY[4])
      collar(b, u, y, a - 0.05, h - 0.05, 0.075, -0.86, TEAL)
    }
    // exit portal: teal steel over the rock, lit
    b.bar(
      [
        [-74.5, 0, -0.78],
        ...Array.from({length: 11}, (_, i) => [-72.25 - 2.25 * cos((PI * i) / 10), 2.4 + 2.25 * sin((PI * i) / 10), -0.78]),
        [-70, 0, -0.78],
      ],
      0.17,
      {c: TEAL, n: 6, smooth: false},
    )
    for (let i = 0; i < 9; i++) {
      const t = (PI * (i + 0.5)) / 9
      b.ball(0.09, -72.25 - 2.45 * cos(t), 2.4 + 2.35 * sin(t), -1, {c: '#ffd27a', glow: true, detail: 0})
    }
  })
  // South face of the hall above the street: the cliff's cut edge.
  // West side: the back of Ink Arcade is rock on this side, and the cliff goes on over the Cycles wall.
  b.at(23.35, 0, 0, PI / 2, () =>
    strata(b, {u0: 56.3, u1: 68.6, y0: 0, y1: 9, depth: 0.55, seed: 9, rough: 0.4, step: 1.4, gaps: [v => (v < 2.6 ? [66.2, 70] : null)]}),
  )
  b.at(15.2, 0, 0, -PI / 2, () => strata(b, {u0: -86.2, u1: -74.7, y0: 5.3, y1: 9.2, depth: 0.6, seed: 6, rough: 0.45}))
  // Two gaps line up with the torn places in the Showground's canvas, one floor up.
  b.at(0, 0, 56.35, PI, () =>
    strata(b, {
      u0: -39.6,
      u1: -18.7,
      y0: 5.6,
      y1: 9.6,
      depth: 0.7,
      seed: 5,
      gaps: [[-25, -23.6], [-33, -31.6]].map(g => v => (v > 7.6 && v < 9.55 ? g : null)),
    }),
  )
}

function archway(b, x, w, h, seed) {
  b.at(x, 0, 72.25, PI / 2, () => {
    for (const [d, k, s] of [[1.5, 0, 0], [1.05, 0.28, 2]])
      strata(b, {
        u0: -w / 2 - 1.05 - k,
        u1: w / 2 + 1.05 + k,
        y0: 0,
        y1: 9.2,
        depth: d,
        seed: seed + s,
        rough: 0.6,
        step: 0.8,
        thin: 0.62,
        edge: 0.9,
        gaps: [
          v => {
            const g = arch(0, w + k, h + k)(v)
            return g
          },
        ],
      })
    for (const s of [-1, 1]) {
      b.bar(
        [
          [-w / 2 + 0.02, 0.1, s * 0.74],
          ...Array.from({length: 11}, (_, i) => [
            -(w / 2 - 0.02) * cos((PI * i) / 10),
            h * 0.52 + (h * 0.48 - 0.03) * sin((PI * i) / 10),
            s * 0.74,
          ]),
          [w / 2 - 0.02, 0.1, s * 0.74],
        ],
        0.1,
        {c: TEAL, n: 6, smooth: false},
      )
      for (let i = 0; i < 7; i++) {
        const t = (PI * (i + 0.5)) / 7
        b.ball(0.085, -(w / 2 - 0.1) * cos(t), h * 0.52 + (h * 0.48 - 0.1) * sin(t), s * 0.86, {
          c: i % 2 ? '#ffd27a' : '#d6f04a',
          glow: true,
          detail: 0,
        })
      }
    }
  })
}

// chequered pennants on a slack line
function pennants(b, p, q, sag, n) {
  const at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - sag * 4 * t * (1 - t), p[2] + (q[2] - p[2]) * t]
  b.bar(
    Array.from({length: 13}, (_, i) => at(i / 12)),
    0.022,
    {c: '#3a2028', n: 4, smooth: false},
  )
  for (let i = 0; i < n; i++) {
    const a = at((i + 0.12) / n),
      c = at((i + 0.88) / n),
      m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 0.52, (a[2] + c[2]) / 2]
    const top = mixPoints(a, c, 0.5),
      l = mixPoints(a, m, 0.5),
      r = mixPoints(c, m, 0.5),
      A = i % 3 ? BONE : '#d6f04a',
      B = i % 3 ? '#2a1c2c' : TEAL
    for (const [f, g] of [[[a, top, l], A], [[top, c, r], A], [[l, top, r], B], [[l, r, m], A]]) {
      b.tri(...f, {c: g})
      b.tri(f[0], f[2], f[1], {c: g})
    }
  }
}
define('north_agave', b => {
  lean(b)
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 7; i++) {
      const t = (i * tau) / 7 + r * 0.45,
        l = r ? 0.34 : 0.52,
        h = r ? 0.5 : 0.3,
        u = [cos(t), sin(t)],
        w = 0.09,
        p = [-u[1] * w, u[0] * w]
      const c = r ? ['#c8402e', '#ff9a5c'] : ['#8f2f34', '#ff6a48'],
        m = [u[0] * l * 0.45, h * 0.55 + 0.05, u[1] * l * 0.45],
        e = [u[0] * l, h, u[1] * l]
      for (const s of [-1, 1]) {
        b.tri([0, 0.02, 0], [m[0] + s * p[0], m[1], m[2] + s * p[1]], e, {c})
        b.tri([0, 0.02, 0], e, [m[0] + s * p[0], m[1], m[2] + s * p[1]], {c})
      }
    }
})
define('north_boulder', b => {
  lean(b)
  b.ball(0.62, 0, 0.3, 0, {c: [CLAY[1], CLAY[4]], detail: 1, s: [1.15, 0.72, 0.9]})
  b.ball(0.36, 0.55, 0.18, -0.28, {c: [CLAY[0], CLAY[3]], detail: 0})
  b.ball(0.22, -0.6, 0.12, -0.3, {c: [CLAY[1], CLAY[5]], detail: 0})
})
define('north_fin', b => {
  lean(b) // painted sail of steel, the canyon's own marker
  const pts = [[-0.55, 0], [0.5, 0], [0.62, 1.1], [0.38, 2.3], [-0.35, 3.5], [-0.05, 2.2], [-0.2, 1.1]]
  b.slab(pts, 0.2, 0, 0, 0, {c: [TEAL2, TEAL], bevel: 0.03})
  b.slab([[-0.24, 1.3], [0.6, 1.3], [0.52, 1.75], [-0.16, 1.75]], 0.28, 0, 0, 0, {c: BONE})
  b.slab([[-0.1, 2], [0.46, 2], [0.36, 2.35], [-0.1, 2.35]], 0.28, 0, 0, 0, {c: '#ff7a34'})
  b.box(1.3, 0.22, 0.6, 0, 0.11, 0, {c: CLAY[2], bevel: 0.05})
})

export function buildCanyonHall() {
  hero('Canyon · vault', 'roof', vault)
  hero('Canyon · cliffs', 'shell0', b => {
    cliffs(b)
  })
  hero('Canyon · arches', 'shell0', b => {
    archway(b, 23.2, 4.3, 5.4, 1)
  })
  hero('Canyon · pennants', 'lid0', b => {
    // Pit lamps on long cords, one for each bay
    for (const [x, y, z] of [
      [18.6, 5.4, 72.6],
      [26.6, 5.2, 72.6],
      [31.4, 5.5, 72.2],
      [36, 5.2, 72.6],
      [27, 5.6, 66],
      [37, 5.8, 66.5],
      [33, 6.2, 57.8],
      [27.2, 5.6, 79],
      [34.6, 5.8, 80],
      [19.2, 5.6, 78],
    ]) {
      b.bar([[x, y + 0.3, z], [x, 8.9, z]], 0.02, {c: '#2a1c2c', n: 4, smooth: false})
      b.lathe([[0.5, 0], [0.46, 0.08], [0.16, 0.3], [0.1, 0.42]], x, y, z, {c: [TEAL, TEAL2], n: 12})
      b.lathe([[0.45, 0.03], [0.2, -0.06], [0.001, -0.1]], x, y, z, {c: '#ffd98a', n: 12, glow: true})
      b.ring(0.5, 0.03, x, y + 0.01, z, {c: '#ff8a3c', n: 14, rx: PI / 2})
    }
    pennants(b, [23.4, 6.2, 70.4], [39.3, 6.5, 70.6], 0.7, 17)
    pennants(b, [23.5, 7.4, 75], [39.3, 6.4, 57.2], 0.9, 22)
    pennants(b, [24, 7, 57], [36, 7.6, 74.6], 0.8, 17)
  })
  for (const [x, z, s, a] of [[39.1, 69.2, 1.1, 0.5], [39.2, 75.3, 0.9, 2], [24.1, 69.2, 0.7, 1], [38.9, 56.9, 0.9, 4]])
    place('north_boulder', '0', x, 0.08, z, a, s)
  for (const [x, z, s] of [[38.6, 69.5, 1], [39, 75.9, 1.1], [24.5, 69.5, 0.8], [38.4, 57, 1.2]])
    place('north_agave', '0', x, 0.1, z, x, s)
  for (const z of [56.9, 75.1]) place('north_fin', '0', z < 60 ? 39.2 : 22.9, 0.08, z, PI / 2 + (z < 60 ? 0.3 : 0), z < 60 ? 1.2 : 1.15)
}
