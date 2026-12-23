// The country round the bay: banded islands standing in the far water, the ridge the western roads tunnel through, and a viaduct.
// Same rock as the mountain (park/mountain.mjs), washed with a little sky so it sits back.
import {place, mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {mesher} from '../building/mountain.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel} from '../core/place-model.mjs'

const soft = (x, s) => {
  const i = Math.floor(x),
    t = x - i,
    u = t * t * (3 - 2 * t)
  return randomAt2(i, s) * (1 - u) + randomAt2(i + 1, s) * u
}
const SEA = -1.35,
  HAZE = '#a99ad0'

// One stepped island: cliff, ledge, cliff, ledge, cap. [x,z,height,radius,stretch,turn]
function island(m, [cx, cz, h, r, k = 1, turn = 0], seed) {
  const n = Math.min(15, Math.round(r * 0.35) + 6),
    steps = Math.max(2, Math.round(h / 8)),
    rings = [[1.16, SEA - 1.4], [1.03, 0.4]]
  for (let i = 0; i < steps; i++) {
    const y = 0.4 + (h - 0.4) * ((i + 1) / steps) ** 1.08,
      a = 1 - 0.82 * (i / steps) ** 1.2,
      b = 1 - 0.82 * ((i + 1) / steps) ** 1.2
    rings.push([a * 0.9, y - 0.4], [(a * 0.9 + b * 2) / 3, y])
  }
  const at = (j, i) => {
    const [q, y] = rings[j],
      a = ((i % n) * tau) / n,
      w = 0.72 + 0.56 * soft((i % n) * 0.83, seed) + (randomAt2(i % n, seed + j) - 0.5) * 0.13,
      u = cos(a) * r * q * w * k,
      v = (sin(a) * r * q * w) / k,
      c = cos(turn),
      s = sin(turn)
    return [cx + u * c - v * s, j < 1 ? y : y + (randomAt2(i % n, seed * 3 + j) - 0.5) * h * 0.07, cz + u * s + v * c]
  }
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const a = at(j, i),
        b = at(j, i + 1),
        c = at(j + 1, i + 1),
        d = at(j + 1, i)
      m.tri(a, b, c, seed * 97 + j * 17 + i)
      m.tri(a, c, d, seed * 97 + j * 17 + i + 0.5)
    }
  const J = rings.length - 1,
    top = [cx, h + 0.8 + randomAt2(seed, 5) * h * 0.12, cz]
  for (let i = 0; i < n; i++) m.tri(at(J, i), at(J, i + 1), top, seed * 97 + i)
  return {n, rings, at}
}
const ISLES = [
  // south, east, north, west; the gap in the north-east is where the ringed planet rises
  [-78, -152, 24, 21, 1.2, 0.3],
  [-26, -176, 37, 25, 1, 0.8],
  [18, -151, 17, 14, 1.3, 1.2],
  [60, -172, 46, 26, 0.9, 0.2],
  [101, -147, 29, 19, 1.15, 2],
  [146, -126, 41, 25, 1, 0.5],
  [172, -74, 27, 19, 1.2, 1.4],
  [186, -24, 52, 29, 0.9, 0.4],
  [166, 18, 19, 13, 1.3, 0.9],
  [188, 66, 36, 23, 1, 2.2],
  [168, 112, 25, 19, 1.2, 0.7],
  [118, 166, 30, 22, 1.1, 0.1],
  [62, 186, 44, 27, 1, 1],
  [8, 176, 26, 19, 1.25, 0.5],
  [-52, 190, 40, 26, 1, 0.2],
  [-112, 172, 27, 20, 1.2, 0.9],
  [-166, 146, 38, 24, 1, 0.6],
  [-214, 84, 42, 26, 1, 1.1],
  [-222, 22, 30, 23, 1.15, 0.2],
  [-212, -42, 46, 27, 1, 0.7],
  [-176, -106, 33, 23, 1.1, 0.4],
  [-126, -146, 39, 24, 1, 1.7],
]

function islands() {
  const m = mesher(k => mix(k, HAZE, 0.2))
  ISLES.forEach((I, s) => {
    const isle = island(m, I, s + 3),
      [cx, cz, h, r] = I
    // Trees on the ledges and along the foot; a few lit windows, so the far side is not empty after dark.
    for (let i = 0; i < 9; i++) {
      const j = 1 + 2 * (i % Math.min(3, ((isle.rings.length - 1) / 2) | 0)),
        a = isle.at(j, i * 2 + s),
        p = isle.at(Math.min(j + 1, isle.rings.length - 1), i * 2 + s),
        t = 0.55
      if (randomAt2(i, s) < 0.34) continue
      place(
        'ftree_' + 'abbd'[Math.floor(randomAt2(i, s + 9) * 4)],
        'out',
        a[0] + (p[0] - a[0]) * t,
        Math.min(a[1], p[1]) - 0.1,
        a[2] + (p[2] - a[2]) * t,
        i,
        1.1 + randomAt2(i, s + 4) * 0.8,
        ['#e6e0f6', '#dfeef2', '#efe2ec'][i % 3],
      )
    }
    if (s % 4 === 1) {
      const a = Math.atan2(24 - cz, -cx),
        x = cx + cos(a) * r * 0.86,
        z = cz + sin(a) * r * 0.86
      place(['crag_m_a', 'crag_m_b', 'crag_l_b'][s % 3], 'out', x, -1.2, z, Math.atan2(cos(a), -sin(a)), 1.25, '#e2d8f2')
    }
  })
  m.mesh('Far islands')
}

// ---------- the western ridge and its five mouths ----------
const FACE = -150.4
const MOUTHS = [
  [-25, 5.2, 6.6],
  [-9.5, 4.7, 6],
  [4.5, 4.7, 6],
  [26.5, 4.7, 6],
  [44, 3.4, 4.9],
  [70, 6.4, 7.8],
] // middle z, half width, height
const arch = (z, m) => m[2] * Math.sqrt(Math.max(0, 1 - ((z - m[0]) / m[1]) ** 2))

function ridge() {
  const m = mesher(),
    Z = []
  const marks = [-46, ...MOUTHS.flatMap(([c, w]) => [c - w, c - w * 0.86, c - w * 0.5, c, c + w * 0.5, c + w * 0.86, c + w]), 79]
  for (let i = 0; i + 1 < marks.length; i++) {
    const n = Math.max(1, Math.round((marks[i + 1] - marks[i]) / 3.4))
    for (let k = 0; k < n; k++) Z.push(marks[i] + ((marks[i + 1] - marks[i]) * k) / n)
  }
  Z.push(79)
  const H = z => {
    const e = Math.min(1, (z + 46) / 12, (79 - z) / 9)
    return Math.max(0.2, e) ** 0.7 * (10.5 + soft(z * 0.11 + 40, 2) * 8 + soft(z * 0.31, 5) * 3)
  }
  const low = (z, k) => {
    const o = MOUTHS.find(([c, w]) => z >= c - w - 0.01 && z <= c + w + 0.01)
    if (!o) return -0.5
    const inside = k ? Z[Z.indexOf(z) + k] : z
    return Math.abs(inside - o[0]) <= o[1] + 0.01 ? arch(z, o) : -0.5
  }
  const lay = [0, 0.34, 0.68, 1],
    P = (i, j, lo) => {
      const z = Z[i],
        h = H(z),
        y = lo + (h - lo) * lay[j],
        edge = j === 0 && lo > 0
      return [
        FACE - (edge ? 0 : Math.max(0, y) * 0.17 + (randomAt2(i, j + 2) - 0.5) * 1.7 * (j ? 1 : 0.5)),
        y,
        z + (edge || !j ? 0 : (randomAt2(i, j + 7) - 0.5) * 1.1),
      ]
    }
  for (let i = 0; i + 1 < Z.length; i++) {
    const la = low(Z[i], 1),
      lb = low(Z[i + 1], -1)
    for (let j = 0; j < 3; j++) {
      const a = P(i, j, la),
        b = P(i + 1, j, lb),
        c = P(i + 1, j + 1, lb),
        d = P(i, j + 1, la)
      m.tri(a, b, c, i * 7 + j)
      m.tri(a, c, d, i * 7 + j + 0.5)
    }
    // Over the top and down to the water behind.
    let A = P(i, 3, la),
      B = P(i + 1, 3, lb)
    for (let s = 1; s <= 4; s++) {
      const f = q => [
          FACE - 4 - s * 5.6,
          s === 4 ? SEA - 1 : H(Z[q]) * (1.06 - 0.2 * s) + (randomAt2(q, s + 20) - 0.5) * 2.4,
          Z[q] + (randomAt2(q, s + 30) - 0.5) * 1.4,
        ],
        C = f(i + 1),
        D = f(i)
      m.tri(A, B, C, i * 11 + s)
      m.tri(A, C, D, i * 11 + s + 0.5)
      A = D
      B = C
    }
  }
  m.mesh('Western ridge')
  for (let i = 2; i < Z.length - 2; i += 2) {
    if (randomAt2(i, 60) < 0.35) continue
    const h = H(Z[i])
    place(
      randomAt2(i, 61) < 0.5 ? 'ftree_b' : 'ftree_a',
      'out',
      FACE - 6 - randomAt2(i, 62) * 5,
      h * 0.88,
      Z[i],
      i,
      0.9 + randomAt2(i, 63) * 0.6,
    )
  }
  addStillModel('Tunnel mouths', 'Site', b => {
    for (const [c, w, h] of MOUTHS) {
      const N = 12,
        ell = (g, x) =>
          Array.from({length: N + 1}, (_, i) => {
            const a = (PI * i) / N
            return [x, Math.max(0, sin(a) * (h + g)), c - cos(a) * (w + g)]
          })
      b.bar(
        ell(0.35, FACE + 0.3).map(([x, y, z], i, A) => (i === 0 || i === N ? [x, -0.3, z] : [x, y, z])),
        0.52,
        {c: ['#54407c', '#8d72b4'], n: 6, smooth: false},
      )
      b.bar(ell(0.02, FACE + 0.62), 0.13, {c: OUT.gold, n: 5, smooth: false})
      for (let i = 1; i < N; i += 2) {
        const [x, y, z] = ell(0.42, FACE + 0.86)[i]
        b.ball(0.2, x, y, z, {detail: 0, c: i % 4 === 1 ? '#ffd98a' : '#8ff6fa', glow: true})
      }
      b.ball(0.62, FACE + 0.7, h + 0.75, c, {gem: true, c: '#8ff6fa', glow: true})
      for (const s of [-1, 1])
        b.lathe(
          [[0.75, -0.4], [0.7, 0.7], [0.5, 1.1], [0.55, 1.35], [0, 1.9]],
          FACE + 0.4,
          0,
          c + s * (w + 0.35),
          {n: 8, c: ['#432a66', OUT.gold]},
        )
      // The bore: a dark lining, hoops of lamplight, night at the end.
      for (let k = 0; k < 4; k++) {
        const p = ell(0, FACE - k * 3.6),
          q = ell(0, FACE - (k + 1) * 3.6),
          d = 0.62 - k * 0.16
        for (let i = 0; i < N; i++) {
          b.tri(p[i], q[i + 1], p[i + 1], {c: mix('#120a24', '#6a4f96', d)})
          b.tri(p[i], q[i], q[i + 1], {c: mix('#120a24', '#5b4385', d)})
        }
        b.bar(ell(-0.12, FACE - 1.8 - k * 3.6), 0.09, {c: k % 2 ? '#8ff6fa' : '#ffd98a', n: 4, smooth: false, glow: true})
      }
      const e = ell(0, FACE - 14.4)
      for (let i = 1; i < N; i++) b.tri(e[0], e[i + 1] ?? e[N], e[i], {c: '#120a24'})
      b.box(15.2, 0.2, w * 2, FACE - 7.2, -0.1, c, {c: '#3a3350'})
    }
  })
}

// ---------- the viaduct between two of the eastern islands ----------
function viaduct() {
  addStillModel('Far viaduct', 'Site', b => {
    const A = [160, -101],
      B = [173, -52],
      n = 8,
      at = t => [A[0] + (B[0] - A[0]) * t + sin(t * PI) * 6, 20 + 2 * t, A[1] + (B[1] - A[1]) * t],
      c = '#a798cf',
      l = '#d9cbea'
    for (let i = 0; i < n; i++) {
      const p = at(i / n),
        q = at((i + 1) / n),
        L = Math.hypot(q[0] - p[0], q[2] - p[2]),
        ry = Math.atan2(q[0] - p[0], -(q[2] - p[2])),
        x = (p[0] + q[0]) / 2,
        y = (p[1] + q[1]) / 2,
        z = (p[2] + q[2]) / 2
      b.box(2.4, 0.7, L + 0.2, x, y, z, {ry, c: [c, l]})
      b.box(2.8, 0.25, L + 0.2, x, y + 0.45, z, {ry, c: l})
      b.box(1.7, p[1] + 2, 1.5, p[0], (p[1] - 2) / 2, p[2], {ry, c: [mix(c, '#4a3a80', 0.5), l]})
      b.bar(
        Array.from({length: 9}, (_, k) => {
          const a = (PI * k) / 8,
            t = (1 - cos(a)) / 2
          return [p[0] + (q[0] - p[0]) * t, y - 3.2 + sin(a) * 2.9, p[2] + (q[2] - p[2]) * t]
        }),
        0.42,
        {c, n: 5, smooth: false},
      )
      b.ball(0.3, x, y + 0.9, z, {detail: 0, c: '#ffd98a', glow: true})
    }
  })
}

export function buildBayIslands() {
  islands()
  ridge()
  viaduct()
}
