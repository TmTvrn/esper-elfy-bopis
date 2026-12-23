// Roof garden: a winding stone walk, raised beds with real planting, vines and lamps on the pergola, and a round lookout
// at the south end where the crew can see the whole car park, the harbour and the train line.
import {fit} from '../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {randomAt} from '../core/random.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  WARM = '#ffe4a6',
  STONE = ['#c9b8a8', '#b7a6a0', '#d8c9b4', '#a99a9c'],
  SOIL = '#4b3340',
  WOOD = '#c08a5a',
  WOOD2 = '#8a5b3a'
const LEAF = ['#2f7565', '#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a'],
  BLOOM = ['#ff7f9f', '#ffd08a', '#8b6fd6', '#ff9a52', '#7ef3ff']

// a tuft of blades, a leafy mound with blossom, or a tall seed-lantern plant
function tuft(b, x, y, z, s, k) {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + k,
      l = s * (0.7 + 0.4 * randomAt(i + k))
    b.tri(
      [x - 0.05 * s * cos(a), y, z + 0.05 * s * sin(a)],
      [x + 0.05 * s * cos(a), y, z - 0.05 * s * sin(a)],
      [x + sin(a) * l * 0.5, y + l, z + cos(a) * l * 0.5],
      {c: LEAF[(i + k) % 5]},
    )
    b.tri(
      [x + 0.05 * s * cos(a), y, z - 0.05 * s * sin(a)],
      [x - 0.05 * s * cos(a), y, z + 0.05 * s * sin(a)],
      [x + sin(a) * l * 0.5, y + l, z + cos(a) * l * 0.5],
      {c: LEAF[(i + k + 1) % 5]},
    )
  }
}

function mound(b, x, y, z, s, k) {
  b.ball(0.5 * s, x, y + 0.18 * s, z, {c: [LEAF[(k + 3) % 5], LEAF[(k + 2) % 5]], detail: 1, s: [1.1, 0.8, 1]})
  b.ball(0.32 * s, x + 0.36 * s, y + 0.12 * s, z - 0.18 * s, {c: LEAF[(k + 1) % 5], detail: 0})
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + k,
      r = 0.34 * s
    b.ball(0.075 * s, x + r * cos(a), y + 0.42 * s + 0.1 * s * sin(i * 3), z + r * sin(a), {c: BLOOM[(k + (i > 4 ? 1 : 0)) % 5], gem: 1})
  }
}

function lantern(b, x, y, z, s, k) {
  b.bar([[x, y, z], [x + 0.05 * s, y + 0.7 * s, z], [x + 0.22 * s, y + 1.25 * s, z]], 0.035 * s, {c: LEAF[0], n: 5})
  b.bar([[x + 0.03 * s, y + 0.55 * s, z], [x - 0.2 * s, y + 1.0 * s, z + 0.05]], 0.028 * s, {c: LEAF[0], n: 5})
  for (const [u, h] of [[0.28, 1.1], [-0.24, 0.88]]) {
    b.lathe([[0.02, 0.16], [0.13, 0.06], [0.11, -0.08], [0.02, -0.17]], x + u * s, y + h * s, z, {c: BLOOM[k % 5], n: 5, s})
    b.ball(0.055 * s, x + u * s, y + (h - 0.17) * s, z, {c: WARM, glow: true, gem: 1})
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + k
    b.ball(0.2 * s, x + 0.18 * s * cos(a), y + 0.1 * s, z + 0.18 * s * sin(a), {c: LEAF[(i + k) % 5], detail: 0, s: [1, 0.45, 1]})
  }
}

// What feet, seeds and a mower do to a lawn in a summer: earth worn bare between the gate, the tables and the beds, patches of
// clover, and drifts of flowers where nobody walks.
function lawn(b) {
  const EARTH = ['#b99368', '#c7a478', '#a98660'],
    blob = (x, z, w, d, h, c, k, n = 9) => {
      n = Math.max(6, n - 1)
      const P = Array.from({length: n}, (_, j) => {
        const a = (j * tau) / n,
          q = 0.78 + 0.4 * randomAt(j * 3 + k)
        return [x + w * q * cos(a), h + 0.003, z + d * q * sin(a)]
      })
      for (let j = 1; j < n - 1; j++) b.tri(P[0], P[j], P[j + 1], {c})
    }
  const walk = z => -49.2 + 0.28 * sin(z * 0.33)
  for (let i = 0; i < 52; i++) {
    const z = 2.6 + i * 0.95
    blob(walk(z) + 0.12 * sin(i), z, 0.95 + 0.2 * randomAt(i), 0.75, 0.0935 + 0.0004 * (i % 3), EARTH[i % 3], i)
  }
  // short cuts: to every table, to the beds on both sides, to the side paths
  const cut = (x0, z0, x1, z1, k) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(2, Math.round(L / 0.8))
    for (let i = 0; i <= n; i++) {
      const t = i / n
      blob(
        x0 + (x1 - x0) * t + 0.1 * sin(i * 2 + k),
        z0 + (z1 - z0) * t,
        0.42 + 0.12 * randomAt(i + k),
        0.4,
        0.092 + 0.0004 * ((i + k) % 3),
        EARTH[(i + k) % 3],
        i + k * 7,
        7,
      )
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = 11 + i * 6
    cut(walk(z) - 0.6, z - 0.5, -50.6, z, i)
  }
  for (const [z, k] of [[11.6, 1], [20.4, 2], [27.7, 3], [37.4, 4], [45.6, 5]])
    cut(walk(z) + 0.6, z + 0.4, -47.3, z, k)
  for (const [z, k] of [[6.6, 6], [24.4, 7], [41, 8], [51.1, 9]])
    cut(walk(z) + 0.5, z, -44.2, z, k)
  // clover mats, darker and lighter than the grass, away from the walk
  for (let i = 0; i < 34; i++) {
    const x = -53.7 + 11 * randomAt(i * 5 + 1),
      z = 3 + 49 * randomAt(i * 3 + 8)
    if (Math.abs(x - walk(z)) < 1.5) continue
    blob(x, z, 0.5 + 0.6 * randomAt(i), 0.4 + 0.5 * randomAt(i + 9), 0.0922 + 0.0003 * (i % 4), i % 3 ? '#5c9d5c' : '#97d083', i, 8)
  }
  // drifts: a few dozen heads of one or two colours, thick in the middle, thin at the edge
  for (const [x, z, w, d, c, q] of [
    [-52.6, 14.2, 0.9, 1.5, 0, 2],
    [-47.2, 15.8, 0.8, 1.9, 1, 4],
    [-52.8, 26, 0.9, 1.4, 3, 1],
    [-46.4, 32.6, 1.0, 2.4, 2, 0],
    [-52.7, 38.2, 0.8, 1.6, 4, 1],
    [-47.0, 41.9, 0.8, 0.9, 0, 3],
    [-52.6, 50.0, 1.0, 1.2, 1, 2],
    [-46.6, 49.0, 1.1, 1.6, 3, 0],
  ])
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        r = Math.sqrt((i + 0.5) / 16) * (0.85 + 0.3 * randomAt(i)),
        u = x + w * r * cos(a),
        v = z + d * r * sin(a),
        h = 0.17 + 0.12 * randomAt(i + c * 9)
      b.tri([u - 0.025, 0.09, v], [u + 0.025, 0.09, v], [u, h, v], {c: LEAF[i % 5]})
      b.ball(0.055 + 0.014 * (i % 3), u, h, v, {c: BLOOM[i % 4 ? c : q], gem: 1, s: [1, 0.45, 1]})
    }
}

// The gardener's corner at the north end: a lean-to with the long tools, a potting shelf, a can, and a barrel under the gutter.
function toolCorner(b) {
  b.at(-52.6, 0, 52.2, 0, () => {
    b.box(2.9, 2.15, 0.07, 0, 1.1, 0.3, {c: [WOOD2, WOOD]})
    for (let i = 0; i < 7; i++) b.box(0.03, 2.1, 0.02, -1.25 + i * 0.42, 1.1, 0.255, {c: WOOD2})
    b.box(3.2, 0.08, 1.0, 0, 2.3, -0.02, {c: [NAVY, '#3f6a86'], rx: -0.22})
    b.box(3.24, 0.09, 0.09, 0, 2.18, -0.5, {c: ORANGE})
    for (const s of [-1, 1]) b.box(0.09, 2.1, 0.09, s * 1.42, 1.05, -0.42, {c: WOOD2})
    const pole = (x, h, c) => b.cyl(0.022, h, x, 0.12 + h / 2, 0.16, {c, n: 6})
    pole(-1.15, 1.3, WOOD)
    b.slab([[-0.12, 0], [0.12, 0], [0.1, -0.3], [0, -0.38], [-0.1, -0.3]], 0.02, -1.15, 0.5, 0.14, {c: '#b7bfc7'})
    b.box(0.22, 0.04, 0.04, -1.15, 1.44, 0.16, {c: ORANGE})
    pole(-0.8, 1.4, WOOD)
    b.box(0.26, 0.04, 0.03, -0.8, 0.42, 0.14, {c: '#b7bfc7'})
    for (let k = 0; k < 4; k++) b.box(0.018, 0.3, 0.02, -0.905 + k * 0.07, 0.27, 0.14, {c: '#b7bfc7'})
    pole(-0.45, 1.55, WOOD)
    b.box(0.42, 0.05, 0.04, -0.45, 1.7, 0.13, {c: '#4cb6b0'})
    for (let k = 0; k < 8; k++) b.box(0.016, 0.1, 0.03, -0.63 + k * 0.052, 1.76, 0.13, {c: '#4cb6b0'})
    b.box(1.35, 0.06, 0.42, 0.65, 0.86, 0.05, {c: [WOOD2, WOOD]})
    for (const s of [-1, 1]) b.box(0.06, 0.84, 0.36, 0.65 + s * 0.6, 0.42, 0.05, {c: WOOD2})
    for (let k = 0; k < 5; k++) {
      b.lathe(
        [[0.07, 0], [0.1, 0.14], [0.11, 0.16]],
        0.14 + k * 0.24,
        0.89,
        0.08,
        {c: k % 2 ? ['#1f6a6f', '#4cb6b0'] : ['#c4633f', '#ee8a55'], n: 8},
      )
      if (k !== 2) b.ball(0.07, 0.14 + k * 0.24, 1.1, 0.08, {c: LEAF[k], gem: 1})
    }
    for (let k = 0; k < 3; k++)
      b.lathe([[0.13 - 0.01 * k, 0], [0.18, 0.24]], 0.3 + k * 0.42, 0.04, 0.05, {c: ['#c4633f', '#ee8a55'], n: 9})
    // watering can with a face worn on by thumbs
    b.at(-0.2, 0, -0.62, 0.5, () => {
      b.cyl(0.17, 0.3, 0, 0.18, 0, {c: ['#c79a1e', POP], n: 12})
      b.bar([[0.15, 0.12, 0], [0.36, 0.36, 0], [0.42, 0.4, 0]], 0.03, {c: POP, n: 6})
      b.lathe([[0.03, 0], [0.08, 0.06]], 0.44, 0.4, 0, {c: ORANGE, n: 8, rz: -0.9})
      b.bar([[-0.14, 0.1, 0], [-0.3, 0.26, 0], [-0.12, 0.42, 0], [0.1, 0.36, 0]], 0.018, {c: ORANGE, n: 5})
      for (const s of [-1, 1]) b.ball(0.022, s * 0.06, 0.22, -0.165, {c: INK, detail: 0})
    })
    // gloves on a peg, twine
    for (const s of [-1, 1]) b.ball(0.07, 0.95 + s * 0.1, 1.5, 0.2, {c: '#ff7f9f', gem: 1, s: [0.8, 1.5, 0.5]})
    b.ring(0.09, 0.035, 0.45, 1.55, 0.2, {c: '#d9c49a', n: 10, m: 4})
    // rain barrel: staves, three hoops, a tap, a lily that moved in; the gutter runs into it
    b.at(1.95, 0, -0.1, 0, () => {
      b.lathe([[0.36, 0], [0.45, 0.25], [0.48, 0.5], [0.45, 0.78], [0.38, 1.02]], 0, 0.1, 0, {c: [WOOD2, WOOD], n: 14})
      for (const [h, r] of [[0.22, 0.43], [0.6, 0.5], [1.0, 0.42]])
        b.ring(r, 0.028, 0, h, 0, {c: NAVY, rx: PI / 2, n: 16, m: 4})
      b.cyl(0.36, 0.02, 0, 1.08, 0, {c: '#3fb6d0', n: 14})
      b.cyl(0.13, 0.02, 0.08, 1.1, 0.05, {c: LEAF[1], n: 8})
      b.ball(0.05, 0.1, 1.14, 0.05, {c: BLOOM[0], gem: 1})
      b.cyl(0.03, 0.16, 0, 0.36, -0.5, {c: '#e2b45c', rx: PI / 2, n: 6})
      b.box(0.1, 0.03, 0.03, 0, 0.44, -0.52, {c: '#e2b45c'})
      for (const s of [-1, 1]) b.box(0.7, 0.1, 0.14, 0, 0.05, s * 0.2, {c: WOOD2})
      b.bar([[-0.4, 2.12, -0.42], [-0.12, 2.05, -0.36], [0, 1.7, -0.1], [0, 1.3, 0]], 0.04, {c: ORANGE, n: 6})
    })
  })
}

export function buildRoofGarden({level = '2', y = 0}) {
  fit(
    'roof|garden',
    b => {
      // mown bands and round lawns break the flat green
      for (let i = 0; i < 26; i++) b.box(11.9, 0.014, 1.98, -48.05, 0.084, 3.0 + i * 2, {c: i % 2 ? '#7dbd70' : '#6dac69'})
      lawn(b)
      // the walk: broad flat stones that wander between the tables
      for (let i = 0; i < 40; i++) {
        const z = 4 + i * 1.17,
          x = -49.2 + 0.28 * sin(z * 0.33),
          r = 0.56 + 0.1 * randomAt(i)
        b.slab(
          Array.from({length: 7}, (_, j) => {
            const a = (j * tau) / 7 + randomAt(i * 7 + j) * 0.5
            return [r * 1.15 * cos(a), r * sin(a) * (0.8 + 0.2 * randomAt(j + i))]
          }),
          0.07,
          x,
          0.095,
          z,
          {c: STONE[i % 4], rx: -PI / 2, rz: randomAt(i + 3) * 0.4},
        )
        if (i % 6 === 3) {
          b.lathe([[0.11, 0], [0.08, 0.06], [0.06, 0.34], [0.13, 0.38], [0.13, 0.42]], x + 0.78, 0.05, z, {c: NAVY, n: 6})
          b.cyl(0.08, 0.1, x + 0.78, 0.42, z, {c: WARM, glow: true, n: 6})
          b.lathe([[0.2, 0], [0.05, 0.12]], x + 0.78, 0.5, z, {c: ORANGE, n: 6})
        }
      }
      // side paths to the paved promenade
      for (const z of [6.6, 24.4, 41, 51.1])
        for (let k = 0; k < 4; k++)
          b.slab(
            Array.from({length: 6}, (_, j) => [0.42 * cos((j * tau) / 6 + k), 0.36 * sin((j * tau) / 6 + k)]),
            0.07,
            -47.9 + k * 0.98,
            0.085,
            z + 0.12 * sin(k * 2),
            {c: STONE[(k + 1) % 4], rx: -PI / 2},
          )
      // raised beds: timber curb, dark soil, dense planting. East row stands between the seats, west row under the pergola posts.
      const bed = (x, z, w, d, k) => {
        b.chamfer(w, 0.42, d, x, 0.21, z, {c: [WOOD2, WOOD], r: 0.05})
        b.box(w + 0.08, 0.06, d + 0.08, x, 0.41, z, {c: ORANGE})
        b.box(w - 0.14, 0.04, d - 0.14, x, 0.44, z, {c: SOIL})
        const n = Math.round(Math.max(w, d) / 0.84),
          t = d > w
        for (let i = 0; i < n; i++) {
          const q = (i + 0.5) / n - 0.5,
            px = x + (t ? (randomAt(i + k) - 0.5) * (w - 0.5) : q * w),
            pz = z + (t ? q * d : (randomAt(i + k) - 0.5) * (d - 0.5)),
            m = (i * 2 + k) % 5
          if (m < 2) mound(b, px, 0.45, pz, 0.62 + 0.25 * randomAt(i * 3 + k), i + k)
          else if (m < 4) tuft(b, px, 0.45, pz, 0.75 + 0.3 * randomAt(i), i + k)
          else lantern(b, px, 0.45, pz, 0.75, i + k)
        }
      }
      for (const [z, d, k] of [[11.6, 2.6, 0], [20.4, 2.6, 2], [27.7, 2.3, 1], [37.4, 2.4, 3], [45.6, 2.6, 4]])
        bed(-46.7, z, 0.95, d, k)
      for (const [z, d, k] of [[11, 5, 1], [17, 5, 3], [23, 5, 0], [29, 5, 2], [35, 5, 4], [41, 5, 1], [47, 5, 3]])
        bed(-54.0, z, 0.9, d - 0.5, k)
      // pergola: vines up the posts, a leafy edge, bell lamps on long cords
      for (const z of [8, 14, 20, 26, 32, 38, 44, 50])
        for (const x of [-53.2, -48.2]) {
          for (let i = 0; i < 4; i++) {
            const a = i * 1.75 + z
            b.ball(0.32 + 0.07 * randomAt(i + z), x + 0.14 * cos(a), 0.6 + i * 0.78, z + 0.17 * sin(a), {
              c: LEAF[((i + z) % 5) | 0],
              detail: 0,
              s: [1, 1.05, 1],
            })
            if (i % 4 === 1) b.ball(0.06, x + 0.33 * cos(a), 0.56 + i * 0.33, z + 0.33 * sin(a), {c: BLOOM[((i + z) % 5) | 0], gem: 1})
          }
          b.box(0.42, 0.5, 0.42, x, 0.27, z, {c: [INK, NAVY], bevel: 0.05})
          b.box(0.3, 0.08, 0.3, x, 3.2, z, {c: ORANGE})
        }
      for (const x of [-53.2, -48.2])
        for (let i = 0; i < 19; i++) {
          const z = 7.6 + i * 2.33
          b.ball(0.56 + 0.12 * randomAt(i + x), x + 0.24 * (randomAt(i * 2) - 0.5), 3.52 - 0.16 * randomAt(i), z, {
            c: LEAF[(i * 3) % 5],
            detail: 0,
            s: [1, 0.72, 1.75],
          })
          if (i % 3 === 1)
            b.bar([[x, 3.4, z], [x + 0.08, 3.0 - 0.4 * randomAt(i), z + 0.05]], 0.03, {c: LEAF[1], n: 4})
          if (i % 4 === 2) b.ball(0.07, x + 0.05, 3.22, z + 0.1, {c: BLOOM[i % 5], gem: 1})
        }
      for (let i = 0; i < 8; i++) {
        const z = 9.4 + i * 5.6,
          x = -50.7 + (i % 2 ? 0.7 : -0.7)
        b.cyl(0.012, 0.9, x, 3.0, z, {c: INK, n: 4})
        b.lathe([[0.05, 0.3], [0.12, 0.26], [0.28, 0.02], [0.3, 0]], x, 2.32, z, {c: [ORANGE, POP, '#4cd6c5'][i % 3], n: 9})
        b.ball(0.12, x, 2.35, z, {c: WARM, glow: true, detail: 1})
      }
      // the blank side of the skylights: timber trellis with climbers and seed lamps
      for (const [z0, n] of [[12.9, 4], [31.9, 4]])
        for (let i = 0; i < n; i++)
          b.at(-55.92, 0, z0 + 1.75 + i * 3.55, -PI / 2, () => {
            for (let k = 0; k < 5; k++) b.box(0.07, 2.5, 0.06, -1.4 + k * 0.7, 1.55, 0, {c: [WOOD2, WOOD]})
            for (let k = 0; k < 4; k++) b.box(3.1, 0.07, 0.06, 0, 0.6 + k * 0.65, -0.05, {c: WOOD})
            b.chamfer(3.1, 0.4, 0.5, 0, 0.25, -0.2, {c: [INK, NAVY], r: 0.05})
            for (let k = 0; k < 8; k++) {
              const u = -1.35 + 0.385 * k,
                h = 0.55 + 2.1 * randomAt(k * 3 + i) * (0.6 + 0.4 * Math.abs(sin(u * 2 + i)))
              b.ball(0.34 + 0.1 * randomAt(k), u, h, -0.14, {c: LEAF[(k + i) % 5], detail: 0, s: [1, 0.85, 0.6]})
              if (k % 5 === 0) b.ball(0.08, u + 0.16, h + 0.1, -0.3, {c: BLOOM[(k + i) % 5], gem: 1})
            }
            b.bar([[-1.4, 2.75, -0.1], [-0.7, 2.55, -0.2], [0, 2.75, -0.1], [0.7, 2.55, -0.2], [1.4, 2.75, -0.1]], 0.015, {c: INK, n: 4})
            for (const u of [-0.7, 0.7]) b.ball(0.08, u, 2.46, -0.2, {c: WARM, glow: true, gem: 1})
          })
      // loose flowers and low hedges on the lawn by the south door
      for (let i = 0; i < 24; i++) {
        const x = -53.8 + 8.4 * randomAt(i + 2),
          z = 2.8 + 8 * randomAt(i * 5 + 1)
        if (Math.abs(x + 49.2) < 1.1 || (x > -48.2 && z > 5.6 && z < 9.2)) continue
        if (i % 3) tuft(b, x, 0.05, z, 0.32, i)
        else
          for (let k = 0; k < 4; k++)
            b.ball(0.07, x + 0.2 * cos(k * 1.7), 0.16 + 0.05 * (k % 2), z + 0.2 * sin(k * 1.7), {c: BLOOM[i % 5], gem: 1})
      }
      toolCorner(b)
      bed(-50.9, 8.1, 1.7, 0.9, 1)
      bed(-52.0, 3.3, 0.9, 2.4, 2)
      // under the pergola: round stone tables with a flower bowl, three felt stools each
      for (let i = 0; i < 7; i++) {
        const z = 11 + i * 6,
          x = -51.4 + 0.3 * (i % 2)
        b.cyl(1.7, 0.03, x, 0.09, z, {c: STONE[(i + 1) % 4], n: 12})
        b.cyl(1.5, 0.034, x, 0.092, z, {c: STONE[(i + 2) % 4], n: 12})
        b.lathe([[0.34, 0], [0.2, 0.08], [0.12, 0.4], [0.16, 0.68]], x, 0.08, z, {c: [INK, NAVY], n: 8})
        b.cyl(0.72, 0.08, x, 0.8, z, {c: [WOOD2, WOOD], n: 12})
        b.ring(0.72, 0.03, x, 0.8, z, {c: ORANGE, rx: PI / 2, n: 12, m: 3})
        b.lathe([[0.08, 0], [0.2, 0.1], [0.22, 0.14]], x, 0.84, z, {c: [ORANGE, POP, '#4cd6c5'][i % 3], n: 8})
        mound(b, x, 0.93, z, 0.34, i)
        for (let k = 0; k < 3; k++) {
          const a = (k * tau) / 3 + i,
            u = x + 1.12 * cos(a),
            v = z + 1.12 * sin(a)
          b.lathe(
            [[0.24, 0], [0.28, 0.1], [0.26, 0.38], [0.2, 0.44]],
            u,
            0.08,
            v,
            {c: [['#c2662c', ORANGE], ['#1f6a6f', '#4cb6b0'], ['#c79a1e', POP]][(i + k) % 3], n: 9},
          )
        }
      }
      // lookout at the south end: a round timber deck, an outer bench, two spotting scopes, a compass in the floor
      b.at(-57, 0, 2.45, 0, () => {
        b.cyl(1.95, 0.06, 0, 0.03, 0.1, {c: [WOOD2, WOOD], n: 16})
        b.ring(1.95, 0.05, 0, 0.06, 0.1, {c: ORANGE, rx: PI / 2, n: 24, m: 4})
        for (let i = 0; i < 8; i++) {
          const a = (i * tau) / 8,
            q = (u, v) => [u * cos(a) - v * sin(a), u * sin(a) + v * cos(a) + 0]
          b.slab([q(-0.1, 0.35), q(0.1, 0.35), q(0, i % 2 ? 1.05 : 1.6)], 0.02, 0, 0.068, 0.3, {c: i % 2 ? NAVY : POP, rx: -PI / 2})
        }
        for (const u of [-1.1, 1.1])
          b.at(u, 0.05, -1.3, u * 0.18, () => {
            b.lathe([[0.26, 0], [0.2, 0.08], [0.06, 0.14], [0.05, 1.0], [0.1, 1.06]], 0, 0, 0, {c: [INK, NAVY], n: 8})
            b.at(0, 1.26, 0, 0, () => {
              b.chamfer(0.44, 0.26, 0.5, 0, 0, 0, {c: [ORANGE, '#ffb56e'], r: 0.07})
              for (const s of [-1, 1]) {
                b.cyl(0.085, 0.34, s * 0.11, 0.01, -0.34, {c: NAVY, rx: PI / 2, n: 10})
                b.cyl(0.07, 0.02, s * 0.11, 0.01, -0.52, {c: '#9eeee4', glow: true, rx: PI / 2, n: 10})
                b.cyl(0.05, 0.1, s * 0.09, 0.03, 0.29, {c: INK, rx: PI / 2, n: 8})
              }
              b.ball(0.06, 0.26, 0, 0, {c: POP, detail: 0})
            })
          })
      })
      for (const [x, z, k] of [[-61.2, 1.35, 2], [-52.6, 1.35, 0], [-46.5, 1.35, 3]])
        bed(x, z, 2.6, 0.95, k)
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}

// The long wall beside the walk: raised beds, wires with climbers, three trained trees, and above them the crew's own mural:
// the ridge as it looks at the end of a double shift, with the night team pushing one last cart up it.
export function buildGardenWall({level = '2', y = 0}) {
  fit(
    'roof|wall',
    b => {
      const X = -40.52,
        bed = (z0, z1) => {
          b.chamfer(0.66, 0.56, z1 - z0, X, 0.28, (z0 + z1) / 2, {c: [WOOD2, WOOD], r: 0.05})
          b.box(0.72, 0.06, z1 - z0 + 0.06, X, 0.56, (z0 + z1) / 2, {c: ORANGE})
          b.box(0.54, 0.04, z1 - z0 - 0.12, X, 0.6, (z0 + z1) / 2, {c: SOIL})
          for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.62) {
            const k = Math.round(z * 3)
            randomAt(k) < 0.5
              ? mound(b, X - 0.04, 0.6, z, 0.42 + 0.16 * randomAt(k + 1), k % 5)
              : randomAt(k) < 0.85
                ? tuft(b, X, 0.6, z, 0.6, k % 5)
                : lantern(b, X, 0.6, z, 0.62, k % 5)
          }
        }
      for (const [a, c] of [[21.6, 31.8], [33.0, 43.6]]) {
        bed(a, c)
        for (let z = a + 0.25; z < c; z += 0.62) b.cyl(0.012, 2.35, -40.28, 1.75, z, {c: '#aeb8c4', n: 4})
        for (const h of [1.1, 2.0, 2.85]) b.box(0.03, 0.03, c - a, -40.28, h, (a + c) / 2, {c: '#aeb8c4'})
        for (let i = 0; i < 20; i++) {
          const z = a + ((c - a) * (i + randomAt(i * 5 + a))) / 20,
            h = 0.7 + 2.1 * Math.pow(randomAt(i * 3 + c), 1.3) * (0.55 + 0.45 * Math.abs(sin(z * 1.1)))
          b.ball(0.33 + 0.1 * randomAt(i), -40.36, h, z, {c: LEAF[i % 5], detail: 0, s: [0.6, 0.85, 1]})
          if (i % 6 === 0) b.ball(0.06, -40.5, h + 0.05, z + 0.1, {c: BLOOM[((i / 6) % 5) | 0], gem: 1})
        }
      }
      // trained trees: a straight trunk, three pairs of level arms, fruit like small lamps
      for (const [n, z] of [[0, 24.6], [1, 29.4], [2, 37.2]]) {
        const F = ['#ff9a52', '#ff7f9f', '#ffd54a'][n]
        b.bar(
          [[-40.55, 0.5, z], [-40.5, 1.6, z + 0.04], [-40.5, 2.75, z]],
          t => 0.085 - 0.04 * t,
          {c: ['#5f3d2c', '#8f6449'], n: 7},
        )
        for (const [k, h] of [1.1, 1.75, 2.4].entries())
          for (const s of [-1, 1]) {
            const L = 1.75 - k * 0.25
            b.bar(
              [[-40.5, h - 0.12, z], [-40.52, h, z + s * 0.35], [-40.52, h + 0.04, z + s * L]],
              t => 0.05 - 0.025 * t,
              {c: '#7a5038', n: 5},
            )
            for (let i = 0; i < 6; i++) {
              const q = z + s * (0.35 + (i * (L - 0.35)) / 5)
              b.ball(0.2, -40.55, h + 0.13 + 0.05 * (i % 2), q, {c: LEAF[(i + k + n) % 5], detail: 0, s: [0.7, 0.8, 1.1]})
              if (i % 2) b.ball(0.095, -40.68, h - 0.12, q + 0.08, {c: F, detail: 0})
              if (i === 3) b.ball(0.05, -40.72, h + 0.12, q, {c: WARM, glow: true, gem: 1})
            }
          }
      }
      // herbs for the crew kitchen: three steps of pots, snips on a hook, a crate ready to go down in the lift
      b.at(X, 0, 14.1, -PI / 2, () => {
        for (let r = 0; r < 3; r++) {
          b.box(4.2, 0.07, 0.3, 0, 0.3 + r * 0.36, -0.22 + r * 0.2, {c: ['#a8703f', '#e0a868']})
          for (let k = 0; k < 9; k++) {
            const u = -1.85 + k * 0.46,
              h = 0.335 + r * 0.36,
              w = -0.22 + r * 0.2
            b.lathe(
              [[0.09, 0], [0.125, 0.17], [0.135, 0.19]],
              u,
              h,
              w,
              {c: [['#c4633f', '#ee8a55'], ['#1f6a6f', '#4cb6b0'], ['#c79a1e', POP]][(k + r) % 3], n: 7},
            )
            const g = ['#3f8a5c', '#86c95d', '#2f7565', '#b7a2e0', '#a9dd8c'][(k * 2 + r) % 5]
            if (k % 3)
              for (let j = 0; j < 5; j++)
                b.ball(0.06, u + 0.06 * cos(j * 1.3), h + 0.25 + 0.05 * (j % 3), w + 0.06 * sin(j * 1.3), {c: g, gem: 1})
            else
              for (let j = 0; j < 4; j++)
                b.cyl(0.012, 0.3, u + 0.04 * cos(j * 1.6), h + 0.32, w + 0.04 * sin(j * 1.6), {c: g, n: 4, rz: 0.12 * (j - 1.5)})
          }
        }
        for (const s of [-1, 1])
          b.slab(
            [[-0.34, 0], [0.34, 0], [0.34, 0.2], [0, 1.1], [-0.34, 1.1]].map(([p, q]) => [p, q]),
            0.05,
            s * 2.08,
            0,
            0,
            {c: WOOD2},
          )
        b.box(4.3, 0.08, 0.08, 0, 1.62, 0.2, {c: WOOD})
        for (const s of [-1, 1]) b.box(0.08, 1.7, 0.08, s * 2.08, 0.85, 0.2, {c: WOOD2})
        for (let k = 0; k < 7; k++) {
          b.cyl(0.01, 0.2, -1.7 + k * 0.57, 1.5, 0.14, {c: INK, n: 4})
          for (let j = 0; j < 4; j++)
            b.ball(0.06, -1.7 + k * 0.57 + 0.03 * (j % 2), 1.38 - 0.07 * j, 0.14, {
              c: ['#86c95d', '#b7a2e0', '#3f8a5c'][k % 3],
              gem: 1,
              s: [1, 1.4, 1],
            })
        }
      })
      // mural
      b.at(-40.98, 0, 32.6, -PI / 2, () => {
        const W = 22,
          hw = W / 2,
          ridge = (f, n) => {
            const p = [[-hw, 0]]
            for (let i = 0; i <= n; i++) p.push([-hw + (W * i) / n, f(i)])
            p.push([hw, 0])
            return p
          }
        b.box(W + 0.3, 3.75, 0.06, 0, 5.0, 0.12, {c: ['#7a4a86', '#ff9a7a']})
        b.box(W + 0.5, 0.14, 0.2, 0, 3.1, 0.03, {c: ORANGE})
        b.box(W + 0.5, 0.14, 0.2, 0, 6.92, 0.03, {c: ORANGE})
        for (const s of [-1, 1]) b.box(0.16, 3.9, 0.2, s * (hw + 0.17), 5.0, 0.03, {c: ORANGE})
        b.cyl(1.0, 0.05, -6.6, 5.6, 0.07, {c: '#ffe3a0', rx: PI / 2, n: 20})
        b.ring(1.25, 0.03, -6.6, 5.6, 0.07, {c: '#ffc27a', n: 22, m: 4})
        b.slab(
          ridge(i => 1.5 + 0.8 * randomAt(i * 3 + 1) + (i % 2 ? 0.7 : 0), 22),
          0.04,
          0,
          3.14,
          0.06,
          {c: ['#8b5aa8', '#d98aa8']},
        )
        b.slab(
          ridge(i => 0.9 + 0.6 * randomAt(i * 5 + 4) + (i % 3 === 1 ? 0.75 : 0), 17),
          0.05,
          0,
          3.14,
          0.02,
          {c: ['#4a3f86', '#7a63b8']},
        )
        // the sleeping mountain: closed eyes, a hard hat, and a snore
        b.slab(
          [[-3.2, 0], [-2.2, 1.3], [-1.2, 2.45], [0.2, 2.7], [1.4, 2.1], [2.5, 1.0], [3.4, 0]],
          0.07,
          1.2,
          3.14,
          -0.02,
          {c: ['#2c4560', '#4c86a0']},
        )
        for (const s of [-1, 1]) {
          b.bar(
            [[1.1 + s * 0.62 - 0.3, 4.75, -0.08], [1.1 + s * 0.62, 4.62, -0.08], [1.1 + s * 0.62 + 0.3, 4.75, -0.08]],
            0.035,
            {c: '#fff4da', n: 5},
          )
          b.ball(0.2, 1.1 + s * 1.15, 4.42, -0.04, {c: '#ff9a9a', detail: 1, s: [1, 0.7, 0.2]})
        }
        b.bar([[0.75, 4.2, -0.08], [1.1, 4.08, -0.08], [1.5, 4.22, -0.08]], 0.04, {c: '#fff4da', n: 5})
        b.slab(
          [[-1.35, 0], [1.35, 0], [1.1, 0.34], [0.9, 0.8], [0.3, 1.05], [-0.3, 1.05], [-0.9, 0.8], [-1.1, 0.34]],
          0.09,
          1.1,
          5.5,
          -0.05,
          {c: [ORANGE, POP]},
        )
        b.box(3.0, 0.14, 0.12, 1.1, 5.5, -0.07, {c: ORANGE})
        b.ball(0.17, 1.1, 5.95, -0.12, {c: WARM, glow: true, detail: 1})
        for (const [u, h, s] of [[3.0, 5.5, 0.34], [3.6, 5.95, 0.46], [4.4, 6.35, 0.6]]) {
          b.box(s, s * 0.18, 0.04, u, h + s * 0.45, -0.04, {c: '#fff4da'})
          b.box(s, s * 0.18, 0.04, u, h - s * 0.45, -0.04, {c: '#fff4da'})
          b.box(s * 1.15, s * 0.18, 0.04, u, h, -0.04, {c: '#fff4da', rz: 0.75})
        }
        // front slope with the night team and their cart; boxes have a mind of their own
        b.slab(
          [[-hw, 0], [-hw, 0.55], [-7, 0.8], [-3, 0.5], [1, 0.45], [5, 1.0], [8, 1.9], [hw, 2.2], [hw, 0]],
          0.09,
          0,
          3.14,
          -0.06,
          {c: ['#1f6a6f', '#4cb6b0']},
        )
        const body = (u, h, c, l) => {
          b.slab([[-0.2, 0], [0.2, 0], [0.13, 0.55], [-0.13, 0.55]], 0.05, u, h, -0.12, {c, rz: l})
          b.ball(0.2, u - l * 0.6, h + 0.7, -0.12, {c: mix(c, '#ffffff', 0.3), detail: 1, s: [1, 0.9, 0.35]})
          for (const s of [-1, 1]) {
            b.bar([[u - l * 0.6 + s * 0.07, h + 0.85, -0.12], [u - l * 0.6 + s * 0.17, h + 1.08, -0.12]], 0.02, {c: INK, n: 4})
            b.ball(0.045, u - l * 0.6 + s * 0.17, h + 1.1, -0.12, {c: POP, gem: 1})
            b.ball(0.035, u - l * 0.6 + s * 0.07, h + 0.72, -0.2, {c: '#fff8e8', detail: 0})
          }
        }
        body(3.6, 3.85, '#ff7f9f', -0.25)
        body(4.4, 3.98, '#8b6fd6', -0.25)
        b.at(5.7, 4.25, -0.12, 0, () => {
          b.box(1.4, 0.1, 0.06, 0, 0.2, 0, {c: POP, rz: 0.24})
          for (const s of [-1, 1]) b.cyl(0.13, 0.08, s * 0.45, 0.02 + s * 0.12, 0, {c: INK, rx: PI / 2, n: 9})
          for (const [u, h, w, c] of [
            [-0.35, 0.36, 0.4, '#c98f55'],
            [0.12, 0.46, 0.44, '#e0a868'],
            [0.5, 0.52, 0.34, '#c4633f'],
            [-0.12, 0.78, 0.36, '#e6c08a'],
          ])
            b.box(w, 0.32, 0.06, u, h, 0, {c, rz: 0.24})
        })
        for (const [u, h, q] of [[2.6, 4.3, 0.5], [1.4, 3.85, -0.4], [-1.0, 3.9, 0.9], [-3.4, 3.95, 0.2]])
          b.box(0.34, 0.3, 0.05, u, h, -0.13, {c: '#e0a868', rz: q})
        body(-5.2, 3.86, '#7fc58a', 0.1)
        for (let i = 0; i < 11; i++) {
          const u = -10 + i * 2
          b.box(0.05, 0.3, 0.04, u, 3.35, -0.13, {c: LEAF[4]})
          b.ball(0.16, u, 3.6, -0.13, {c: BLOOM[i % 5], detail: 1, s: [1, 1, 0.3]})
        }
        for (let i = 0; i < 9; i++) {
          const u = -10.5 + i * 2.62
          b.bar([[u, 7.0, -0.02], [u, 7.18, -0.3]], 0.03, {c: NAVY, n: 4})
          b.lathe([[0.13, 0], [0.05, 0.12]], u, 7.06, -0.36, {c: ORANGE, n: 7})
          b.ball(0.075, u, 7.05, -0.36, {c: WARM, glow: true, gem: 1})
        }
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  fit(
    'roof|night',
    b => {
      // festoons from the pergola over the walk; the lowest lamp hangs at 2.75 m
      for (let i = 0; i < 7; i++) {
        const z = 11 + i * 6,
          P = []
        for (let k = 0; k <= 10; k++) {
          const t = k / 10
          P.push([-48.2 + 7.2 * t, 3.45 - 0.62 * 4 * t * (1 - t) - 0.05 * t, z + (i % 2 ? 1 : -1) * 1.6 * t])
        }
        b.bar(P, 0.012, {c: INK, n: 3, smooth: false})
        for (let k = 1; k < 10; k++) {
          const [x, h, v] = P[k]
          b.cyl(0.025, 0.06, x, h - 0.04, v, {c: INK, n: 4})
          b.ball(0.06, x, h - 0.11, v, {c: k % 3 === 1 ? '#ffc27a' : k % 3 ? WARM : '#a6fff2', glow: true, gem: 1})
        }
      }
      for (const x of [-53.2, -48.2])
        for (let i = 0; i < 7; i++) {
          const z = 8 + i * 6,
            P = []
          for (let k = 0; k <= 8; k++) P.push([x + (x < -50 ? 0.35 : -0.35), 3.3 - 0.4 * 4 * (k / 8) * (1 - k / 8), z + k * 0.75])
          b.bar(P, 0.01, {c: INK, n: 3, smooth: false})
          for (let k = 1; k < 8; k++) b.ball(0.05, P[k][0], P[k][1] - 0.06, P[k][2], {c: WARM, glow: true, gem: 1})
        }
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // the quiet seat: hedge on three sides, nothing in front but the ridge
  fit(
    'roof|quiet',
    b => {
      for (let i = 0; i < 30; i++) {
        const t = (i / 29) * 2 - 1,
          x = t * 2.3,
          z = 0.72 - (Math.abs(t) > 0.72 ? (Math.abs(t) - 0.72) * 3.4 : 0)
        for (let h = 0; h < 2; h++)
          b.ball(0.42, x + 0.08 * randomAt(i + h), 0.36 + h * 0.6, z + 0.08 * randomAt(i * 2 + h), {
            c: LEAF[(i + h * 2) % 4],
            detail: 0,
            s: [1, 0.95, 1],
          })
        if (i % 4 === 1) b.ball(0.07, x, 1.0, z - 0.3, {c: '#fff0f6', gem: 1})
      }
      b.chamfer(2.1, 0.12, 0.6, 0, 0.46, 0.05, {c: [WOOD2, WOOD], r: 0.04})
      b.chamfer(2.0, 0.1, 0.52, 0, 0.56, 0.04, {c: ['#1f6a6f', '#4cb6b0'], r: 0.045})
      b.chamfer(2.1, 0.5, 0.1, 0, 0.9, 0.34, {c: [WOOD2, WOOD], r: 0.04})
      for (const s of [-1, 1]) {
        b.box(0.12, 0.42, 0.5, s * 0.85, 0.21, 0.05, {c: NAVY, bevel: 0.03})
        b.box(0.1, 0.08, 0.6, s * 1.02, 0.78, 0.05, {c: WOOD, bevel: 0.03})
      }
      b.chamfer(0.42, 0.36, 0.14, -0.6, 0.78, 0.22, {c: ORANGE, r: 0.05, rx: 0.25})
      b.box(0.24, 0.035, 0.32, 0.2, 0.63, -0.02, {c: '#a8446a', ry: 0.3})
      b.box(0.22, 0.02, 0.3, 0.2, 0.655, -0.02, {c: '#fff4da', ry: 0.3})
      b.cyl(0.05, 0.1, 0.8, 0.67, -0.05, {c: POP, n: 8})
      b.lathe([[0.14, 0], [0.05, 0.05], [0.04, 1.7]], 1.5, 0, 0.1, {c: NAVY, n: 7})
      b.bar([[1.5, 1.68, 0.1], [1.4, 1.86, 0.05], [1.15, 1.84, 0]], 0.03, {c: NAVY, n: 5})
      b.lathe([[0.17, 0], [0.06, 0.13]], 1.12, 1.68, 0, {c: ORANGE, n: 8})
      b.ball(0.08, 1.12, 1.69, 0, {c: WARM, glow: true, detail: 0})
    },
    'crew',
    level,
    -59,
    y,
    6.05,
    0,
  )
}

// Late-order lay-by: when a car misses its slot the runner waits here, under a small folded roof, with the order still cold.
export function buildLayby({level = '0', x, z, y = 0, ang = 0}) {
  fit(
    'layby',
    b => {
      b.box(5.2, 0.1, 2.1, 0, 0.05, 0.1, {c: '#4b5f70'})
      b.box(5.2, 0.02, 0.12, 0, 0.11, -0.86, {c: POP})
      for (const s of [-1, 1]) {
        b.chamfer(0.34, 0.5, 0.34, s * 2.2, 0.32, 0.7, {c: [INK, NAVY], r: 0.05})
        b.bar([[s * 2.2, 0.5, 0.7], [s * 2.2, 2.2, 0.7], [s * 1.9, 2.8, 0.3]], 0.075, {c: ORANGE, n: 6})
      }
      for (let i = 0; i < 6; i++) {
        const u = -2.5 + i,
          c = i % 2 ? ['#c2662c', ORANGE] : ['#1f6a6f', '#4cb6b0']
        b.slab([[-0.5, 0], [0, 0.24], [0.5, 0], [0.5, -0.06], [0, 0.18], [-0.5, -0.06]], 2.3, u, 2.86, -0.05, {c, rx: -0.1})
        b.slab([[-0.5, 0], [0.5, 0], [0.3, -0.26], [0, -0.34], [-0.3, -0.26]], 0.05, u, 2.98, -1.2, {c})
      }
      b.box(5, 0.05, 0.06, 0, 2.72, -1.02, {c: WARM, glow: true})
      // cool chest with a clock face over it, a perch seat, a lamp that says wait or go
      b.at(-1.2, 0, 0.62, 0, () => {
        b.chamfer(1.7, 0.95, 0.72, 0, 0.58, 0, {c: ['#1f5a7a', '#5ab4d8'], r: 0.08})
        b.box(1.74, 0.08, 0.76, 0, 1.04, 0, {c: '#dff6ff'})
        for (const s of [-1, 1]) {
          b.box(0.72, 0.62, 0.03, s * 0.42, 0.58, -0.37, {c: '#2f7fa8'})
          b.box(0.3, 0.05, 0.06, s * 0.42, 0.8, -0.4, {c: ORANGE})
        }
        for (const [u, c] of [[-0.5, ORANGE], [0.1, '#8b6fd6'], [0.56, POP]])
          b.chamfer(0.46, 0.3, 0.42, u, 1.24, 0, {c: [mix(c, INK, 0.3), c], r: 0.03})
      })
      b.chamfer(1.7, 0.12, 0.5, 1.1, 0.52, 0.62, {c: ['#8a5b3a', WOOD], r: 0.04})
      for (const s of [-1, 1]) b.box(0.1, 0.42, 0.42, 1.1 + s * 0.66, 0.26, 0.62, {c: NAVY})
      b.cyl(0.4, 0.1, 0.35, 2.1, 0.76, {c: [INK, NAVY], rx: PI / 2, n: 16})
      b.cyl(0.34, 0.12, 0.35, 2.1, 0.76, {c: '#fff4da', rx: PI / 2, n: 16})
      b.ring(0.4, 0.04, 0.35, 2.1, 0.7, {c: ORANGE, n: 16})
      b.box(0.035, 0.24, 0.02, 0.35, 2.2, 0.68, {c: INK})
      b.box(0.2, 0.035, 0.02, 0.44, 2.1, 0.68, {c: '#ff7583'})
      b.box(0.06, 1.7, 0.06, 0.35, 1.0, 0.82, {c: NAVY})
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
  )
}

// Window walk: one spotting scope between the seats.
export function buildSpyglass({level = '1', x, z, y = 0, ang = 0}) {
  fit(
    'scope',
    b => {
      b.lathe([[0.3, 0], [0.24, 0.08], [0.07, 0.16], [0.055, 1.02], [0.12, 1.1]], 0, 0, 0, {c: [INK, NAVY], n: 8})
      b.at(0, 1.24, 0, 0, () => {
        b.cyl(0.11, 0.7, 0, 0.03, -0.12, {c: [ORANGE, '#ffb56e'], rx: PI / 2 - 0.12, n: 12})
        b.cyl(0.14, 0.12, 0, 0.08, -0.5, {c: NAVY, rx: PI / 2 - 0.12, n: 12})
        b.cyl(0.11, 0.02, 0, 0.09, -0.57, {c: '#9eeee4', glow: true, rx: PI / 2 - 0.12, n: 12})
        b.cyl(0.06, 0.14, 0, -0.02, 0.28, {c: INK, rx: PI / 2 - 0.12, n: 8})
        for (const s of [-1, 1]) b.ball(0.055, s * 0.16, 0, 0, {c: POP, detail: 0})
      })
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
    false,
  )
}
