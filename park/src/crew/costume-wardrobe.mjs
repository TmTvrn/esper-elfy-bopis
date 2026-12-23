// The costume wall at the end of the rehearsal hall: four bulb-lit alcoves with a whole character waiting in each, a mirror
// between them, drawers below and hats on top.
import {fit} from '../style/walls.mjs'
import {mix, sunlit, PI, sin, cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {crest} from '../style/crests.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  PALE = '#c9dde0',
  WARM = '#ffe4a6',
  PLUM = '#4a2347',
  ROSE = '#a8446a'
const eye = (b, x, y, z, r, c = '#1c1826') => {
  b.ball(r, x, y, z, {c: '#fff8e8', detail: 1})
  b.ball(r * 0.55, x, y, z - r * 0.62, {c, detail: 0})
}
// four invented characters: a moth conductor, a reef diver, a clockwork cook, a comet
const CAST = [
  b => {
    b.lathe([[0.5, 0], [0.42, 0.5], [0.26, 1.0], [0.2, 1.2]], 0, 0, 0, {c: ['#5a2f7a', '#a766d8'], n: 10})
    for (const s of [-1, 1]) {
      b.slab([[0, 0], [s * 0.7, 0.35], [s * 0.62, -0.4], [s * 0.2, -0.75]], 0.05, 0, 1.05, 0.12, {c: ['#ff9ac0', '#ffd08a']})
      b.ball(0.09, s * 0.42, 1.0, 0.06, {c: POP, detail: 0})
    }
    b.ball(0.34, 0, 1.52, 0, {c: ['#7d4fae', '#d1a0f2'], detail: 1})
    for (const s of [-1, 1]) {
      eye(b, s * 0.17, 1.58, -0.26, 0.12, '#3a1a5a')
      b.bar([[s * 0.1, 1.8, 0], [s * 0.24, 2.05, 0], [s * 0.42, 2.1, -0.05]], 0.028, {c: '#5a2f7a', n: 5})
      b.ball(0.06, s * 0.44, 2.1, -0.05, {c: POP, glow: true, gem: 1})
    }
    b.box(0.05, 0.9, 0.05, 0.5, 1.0, -0.2, {c: PALE, rz: -0.3})
  },
  b => {
    b.lathe([[0.36, 0], [0.4, 0.4], [0.34, 0.95], [0.22, 1.15]], 0, 0, 0, {c: ['#0f5f68', '#2fb8b0'], n: 10})
    for (let i = 0; i < 4; i++) b.ring(0.4 - 0.03 * i, 0.03, 0, 0.25 + i * 0.22, 0, {c: POP, rx: PI / 2, n: 12, m: 4})
    b.ball(0.42, 0, 1.5, 0, {c: '#a6f4ee', glass: true, detail: 2})
    b.ball(0.28, 0, 1.46, 0, {c: ['#ff7583', '#ffb08a'], detail: 1})
    for (const s of [-1, 1]) {
      eye(b, s * 0.12, 1.54, -0.23, 0.09, '#0f3f48')
      b.bar([[s * 0.34, 0.95, 0], [s * 0.52, 0.6, -0.05], [s * 0.44, 0.3, -0.1]], 0.08, {c: '#1f8f90', n: 6})
    }
    b.ring(0.36, 0.06, 0, 1.18, 0, {c: ORANGE, rx: PI / 2, n: 14})
    for (const k of [-1, 0, 1])
      b.slab([[-0.05, 0], [0.05, 0], [0, 0.26]], 0.05, k * 0.12, 1.88, 0, {c: '#ff7583', rz: -k * 0.4})
  },
  b => {
    b.chamfer(0.72, 0.86, 0.5, 0, 0.5, 0, {c: ['#7a3d2a', '#d2693f'], r: 0.1})
    b.cyl(0.2, 0.06, 0, 0.56, -0.27, {c: POP, rx: PI / 2, n: 8})
    b.chamfer(0.6, 0.44, 0.46, 0, 1.36, 0, {c: ['#c9a25a', '#ffe0a0'], r: 0.1})
    for (const s of [-1, 1]) {
      eye(b, s * 0.14, 1.4, -0.24, 0.1)
      b.bar([[s * 0.36, 0.8, 0], [s * 0.56, 0.62, -0.06], [s * 0.5, 0.36, -0.12]], 0.07, {c: PALE, n: 6})
      b.cyl(0.09, 0.06, s * 0.32, 1.36, 0, {c: ORANGE, rz: PI / 2, n: 8})
    }
    b.lathe([[0.26, 0], [0.28, 0.1], [0.4, 0.26], [0.34, 0.42], [0.001, 0.46]], 0, 1.58, 0, {c: '#fff4ec', n: 9})
    b.box(0.3, 0.04, 0.03, 0, 1.2, -0.24, {c: INK})
  },
  b => {
    b.lathe([[0.44, 0], [0.3, 0.55], [0.24, 1.05]], 0, 0, 0, {c: ['#1f2d6a', '#5a7af0'], n: 8})
    for (let i = 0; i < 9; i++) b.ball(0.035, 0.3 * cos(i * 2.4), 0.2 + i * 0.09, -0.3 + 0.02 * i, {c: WARM, glow: true, gem: 1})
    b.ball(0.34, 0, 1.42, 0, {c: ['#ffb845', '#fff0b0'], detail: 1})
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.42
      b.slab([[-0.1, 0.24], [0.1, 0.24], [0, 0.78]], 0.06, 0, 1.42, 0.06, {c: i % 2 ? ORANGE : '#ffd98a', rz: -a})
    }
    for (const s of [-1, 1]) eye(b, s * 0.14, 1.46, -0.28, 0.1, '#1f2d6a')
    b.slab([[-0.5, -0.9], [0.5, -0.9], [0.24, 0], [-0.24, 0]], 0.04, 0, 1.1, 0.2, {c: ['#ff7583', '#ffd08a']})
  },
]

export function buildCostumeAlcoves({level = '1', x, z, y = 0, ang = 0, W = 9.4, H = 5.2}) {
  fit(
    'costume|' + W,
    b => {
      const n = 4,
        bw = W / n
      b.box(W, H, 0.14, 0, H / 2, 0.12, {c: [PLUM, '#6e3a68']})
      b.chamfer(W, 0.42, 0.95, 0, 0.21, -0.3, {c: [INK, PLUM], r: 0.05})
      b.box(W, 0.06, 1.0, 0, 0.44, -0.3, {c: ORANGE})
      for (let i = 0; i <= n; i++) {
        const u = -W / 2 + i * bw
        b.chamfer(0.24, H - 0.4, 0.6, Math.max(-W / 2 + 0.12, Math.min(W / 2 - 0.12, u)), (H - 0.4) / 2, -0.16, {c: [INK, ROSE], r: 0.05})
        b.ball(0.12, Math.max(-W / 2 + 0.12, Math.min(W / 2 - 0.12, u)), 3.45, -0.5, {c: WARM, glow: true, detail: 1})
      }
      for (let i = 0; i < n; i++)
        b.at(-W / 2 + (i + 0.5) * bw, 0, 0, 0, () => {
          const w = bw - 0.3,
            r = w / 2 - 0.12,
            arch = [[-r, 0.46], [r, 0.46], [r, 2.4]]
          for (let k = 1; k < 9; k++) {
            const a = (k * PI) / 9
            arch.push([r * cos(a), 2.4 + r * 0.75 * sin(a)])
          }
          arch.push([-r, 2.4])
          b.slab(arch, 0.05, 0, 0, 0.03, {
            c: [['#1a1030', '#2a4a6a'], ['#0f2a34', '#1f6a70'], ['#2f1a14', '#7a4a2a'], ['#141a3a', '#3a4a9a']][i],
          })
          for (let k = 0; k <= 12; k++) {
            const a = (k * PI) / 12
            b.ball(0.052, (r + 0.06) * cos(a), 2.42 + (r * 0.75 + 0.06) * sin(a), -0.03, {c: WARM, glow: true, gem: 1})
          }
          for (const s of [-1, 1])
            for (let k = 0; k < 6; k++) b.ball(0.052, s * (r + 0.06), 0.72 + k * 0.3, -0.03, {c: WARM, glow: true, gem: 1})
          b.cyl(0.52, 0.12, 0, 0.52, -0.28, {c: [INK, NAVY], n: 12})
          b.ring(0.52, 0.025, 0, 0.58, -0.28, {c: POP, rx: PI / 2, n: 16, m: 4})
          b.at(0, 0.58, -0.26, (i - 1.5) * -0.12, () => CAST[i](b))
          for (const s of [-1, 1]) {
            b.box(w / 2 - 0.06, 0.24, 0.05, (s * w) / 4, 0.2, -0.8, {c: [ROSE, '#d2693f']})
            b.ball(0.035, (s * w) / 4, 0.2, -0.84, {c: POP, gem: 1})
          }
          // hats on the shelf above
          b.box(bw, 0.07, 0.55, 0, 3.72, -0.16, {c: ORANGE})
          const h = u => b.at(u, 3.76, -0.18, 0, () => {})
          h(0)
          b.lathe([[0.34, 0], [0.34, 0.04], [0.2, 0.05], [0.17, 0.34], [0.001, 0.36]], -0.55, 3.76, -0.18, {c: [NAVY, '#5a7af0'], n: 9})
          b.lathe(
            [[0.24, 0], [0.2, 0.2], [0.05, 0.5], [0.001, 0.56]],
            0.05,
            3.76,
            -0.18,
            {c: [['#ff7583', '#ffd08a'], ['#4cb6b0', '#c9f5e0'], ['#ffd54a', '#fff0b0'], ['#8b6fd6', '#e0c8ff']][i], n: 8},
          )
          b.ball(0.07, 0.05, 4.34, -0.18, {c: POP, gem: 1})
          b.ball(0.21, 0.6, 3.94, -0.18, {c: ['#86c95d', '#d2563f', '#fff4ec', '#2fb8b0'][i], detail: 1, s: [1, 0.8, 1]})
          for (const s of [-1, 1])
            b.bar([[0.6 + s * 0.1, 4.06, -0.18], [0.6 + s * 0.2, 4.26, -0.18]], 0.03, {c: INK, n: 5})
        })
      b.box(W, 0.3, 0.5, 0, H - 0.25, -0.14, {c: [ROSE, PLUM], bevel: 0.06})
      b.box(W - 0.3, 0.05, 0.06, 0, H - 0.44, -0.4, {c: WARM, glow: true})
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
  )
}
// ---- The wardrobe: every land's costumes on the rails, each land under its own sign, and the table where they are made.
const RAILS = [
  [44, ['star', 'tide', 'pipe', 'dig']],
  [45.8, ['yard', 'orchard', 'market', 'clock']],
  [47.6, ['collect', 'midway', 'paper', 'cloud']],
]

// One costume on a hanger. The rail is at 0 and everything hangs below it. cut 0 long coat, 1 bell dress, 2 cape and tunic.
export function buildCostume(b, L, cut, n) {
  const M = L.metal[0],
    A = cut === 1 ? L.wall[2] : cut ? L.seat[0] : L.wall[1],
    D = mix(A, INK, 0.45),
    T = n % 2 ? L.glow : L.pop,
    sleeve = (s, p, r, c, q) => {
      b.bar(
        p.map(([x, y, z]) => [s * x, y, z]),
        r,
        {c, n: 5, smooth: false},
      )
      b.cyl(r * 1.25, 0.06, s * p.at(-1)[0], p.at(-1)[1] + 0.02, p.at(-1)[2], {c: q, n: 7})
    }
  b.bar([[0, 0.03, 0], [0.03, -0.02, 0], [0, -0.07, 0]], 0.012, {c: '#d9c08a', n: 4})
  b.bar([[-0.19, -0.15, 0], [0, -0.07, 0], [0.19, -0.15, 0]], 0.018, {c: '#a8703f', n: 4, smooth: false})
  if (cut === 0) {
    b.slab(
      [[-0.22, -0.17], [-0.08, -0.11], [0.08, -0.11], [0.22, -0.17], [0.16, -0.56], [0.26, -1.28], [-0.26, -1.28], [-0.16, -0.56]],
      0.17,
      0,
      0,
      0,
      {c: [D, A]},
    )
    for (const s of [-1, 1]) {
      b.slab(
        [[0, -0.42], [s * 0.03, -0.12], [s * 0.13, -0.14], [s * 0.12, -0.28]].map(p => p),
        0.03,
        0,
        0,
        -0.1,
        {c: T},
      )
      sleeve(s, [[0.2, -0.19, 0], [0.29, -0.48, -0.02], [0.27, -0.76, -0.06]], 0.058, mix(A, INK, 0.12), M)
      b.ball(0.085, s * 0.21, -0.17, 0, {c: M, detail: 0, s: [1.1, 0.55, 1.2]})
      for (let k = 0; k < 3; k++) b.ball(0.021, s * 0.05, -0.46 - k * 0.11, -0.1, {c: M, gem: 1})
      b.box(0.11, 0.03, 0.03, s * 0.13, -0.74, -0.1, {c: T})
    }
    b.box(0.35, 0.05, 0.2, 0, -0.57, 0, {c: M})
    b.slab([[-0.262, -1.28], [0.262, -1.28], [0.252, -1.2], [-0.252, -1.2]], 0.185, 0, 0, 0, {c: T})
    b.box(0.02, 0.64, 0.02, 0, -0.9, -0.09, {c: D})
  } else if (cut === 1) {
    b.lathe(
      [[0.31, -1.24], [0.27, -0.98], [0.2, -0.74], [0.12, -0.54], [0.155, -0.3], [0.09, -0.13]],
      0,
      0,
      0,
      {c: [D, A], n: 8, s: [1, 1, 0.62]},
    )
    for (const [r, h, c] of [[0.315, -1.22, T], [0.265, -0.95, M], [0.2, -0.74, T]])
      b.ring(r, 0.024, 0, h, 0, {c, rx: PI / 2, n: 8, m: 3, s: [1, 0.62, 1]})
    b.box(0.27, 0.06, 0.19, 0, -0.54, 0, {c: M})
    b.slab([[-0.1, 0], [0, 0.03], [0.1, 0], [0.06, -0.13], [0, -0.05], [-0.06, -0.13]], 0.03, 0.05, -0.55, -0.11, {c: T})
    for (const s of [-1, 1]) {
      b.ball(0.095, s * 0.17, -0.2, 0, {c: sunlit(A, 0.18), detail: 0})
      sleeve(s, [[0.2, -0.25, 0], [0.24, -0.46, -0.03]], 0.036, A, T)
    }
    b.ring(0.085, 0.022, 0, -0.13, 0, {c: M, rx: PI / 2, n: 10, m: 4})
    for (let k = 0; k < 5; k++) b.ball(0.026, -0.2 + k * 0.1, -1.1 + 0.03 * (k % 2), -0.18, {c: L.glow, gem: 1})
  } else {
    b.slab(
      [[-0.24, -0.16], [0.24, -0.16], [0.4, -1.16], [0.2, -1.06], [0, -1.2], [-0.2, -1.06], [-0.4, -1.16]],
      0.035,
      0,
      0,
      0.09,
      {c: [mix(L.wall[0], INK, 0.1), L.wall[2]]},
    )
    b.slab(
      [[-0.19, -0.16], [-0.07, -0.11], [0.07, -0.11], [0.19, -0.16], [0.16, -0.52], [0.21, -0.86], [-0.21, -0.86], [-0.16, -0.52]],
      0.15,
      0,
      0,
      -0.02,
      {c: [D, A]},
    )
    b.slab([[-0.05, -0.12], [0.05, -0.12], [0.07, -0.86], [-0.07, -0.86]], 0.02, 0, 0, -0.1, {c: T})
    for (const s of [-1, 1]) {
      b.slab([[0, 0], [s * 0.17, 0.05], [s * 0.22, -0.07], [s * 0.05, -0.09]], 0.16, s * 0.1, -0.16, 0, {c: M})
      for (let k = 0; k < 3; k++) b.ball(0.024, s * (0.17 + 0.045 * k), -0.24, -0.05, {c: L.glow, gem: 1})
      sleeve(s, [[0.2, -0.2, 0], [0.27, -0.46, -0.03]], 0.055, mix(A, INK, 0.12), M)
    }
    b.box(0.36, 0.055, 0.18, 0, -0.54, -0.02, {c: M})
    b.cyl(0.055, 0.03, 0, -0.54, -0.12, {c: L.glow, rx: PI / 2, n: 8})
    b.at(0, -0.33, -0.115, 0, () => b.ball(0.05, 0, 0, 0, {c: M, gem: 1}))
  }
}
const hat = (b, x, y, z, k, c, t) => {
  if (k === 0) {
    b.lathe([[0.2, 0], [0.2, 0.025], [0.11, 0.04], [0.12, 0.2], [0.001, 0.21]], x, y, z, {c, n: 10})
    b.ring(0.115, 0.02, x, y + 0.06, z, {c: t, rx: PI / 2, n: 10, m: 4})
  } else if (k === 1) {
    b.lathe([[0.17, 0], [0.15, 0.05], [0.03, 0.36], [0.001, 0.4]], x, y, z, {c, n: 9, rz: 0.12})
    b.ball(0.045, x - 0.04, y + 0.4, z, {c: t, detail: 0})
  } else if (k === 2) {
    b.lathe([[0.15, 0], [0.17, 0.08], [0.12, 0.17], [0.001, 0.2]], x, y, z, {c, n: 9})
    for (let i = 0; i < 5; i++)
      b.slab([[-0.03, 0], [0.03, 0], [0, 0.18]], 0.03, x + (i - 2) * 0.055, y + 0.15, z, {c: t, rz: (2 - i) * 0.25})
  } else {
    b.ball(0.15, x, y + 0.1, z, {c, detail: 1, s: [1.15, 0.9, 1.1]})
    for (const s of [-1, 1]) b.ball(0.09, x + s * 0.14, y + 0.05, z, {c: t, detail: 0})
  }
}

export function buildCostumeRails({level = '1', y = 0}) {
  fit(
    'wardrobe|rails',
    b => {
      RAILS.forEach(([z, keys], r) => {
        b.cyl(0.032, 6.9, -49.9, 1.86, z, {c: '#e2b45c', rz: PI / 2, n: 8})
        for (const x of [-53.3, -49.9, -46.5]) {
          b.cyl(0.036, 1.86, x, 0.93, z, {c: ['#a8742f', '#e2b45c'], n: 8})
          b.box(0.7, 0.05, 0.09, x, 0.05, z, {c: '#a8742f', ry: PI / 2})
        }
        b.box(6.6, 0.05, 0.4, -49.9, 0.12, z, {c: ['#6b3f5c', '#8d5577']})
        keys.forEach((k, i) => {
          const L = LANDS[k],
            x0 = -53.15 + i * 1.66
          for (let j = 0; j < 2; j++)
            b.at(x0 + 0.3 + j * 0.74, 1.84, z, (j - 0.5) * 0.24 + (r % 2 ? PI : 0) + 0.28, () => buildCostume(b, L, (j + i + r) % 3, i + j))
          // the land's own sign stands on the rail; shoe boxes or boots below
          b.at(x0 + 0.78, 2.16, z, 0, () => {
            b.box(0.05, 0.3, 0.04, 0, -0.16, 0, {c: L.metal[1]})
            for (const f of [0, PI])
              b.at(0, 0.08, f ? 0.03 : -0.03, f, () => {
                b.cyl(0.25, 0.05, 0, 0, 0, {c: L.metal[0], rx: PI / 2, n: 16})
                b.cyl(0.215, 0.06, 0, 0, 0, {c: L.wall[0], rx: PI / 2, n: 12})
                if (!f === !(r % 2)) b.at(0, 0, -0.03, 0, () => crest(b, k, 0, -0.03, 0, 0.72))
              })
          })
          for (let j = 0; j < 2; j++)
            if ((i + j + r) % 3) {
              b.box(0.36, 0.17, 0.28, x0 + 0.3 + j * 0.74, 0.235, z, {c: j % 2 ? L.wall[1] : L.seat[0]})
              b.box(0.37, 0.04, 0.29, x0 + 0.3 + j * 0.74, 0.32, z, {c: L.metal[0]})
            } else
              for (const s of [-1, 1]) {
                b.box(0.09, 0.2, 0.1, x0 + 0.3 + j * 0.74 + s * 0.08, 0.26, z + 0.03, {c: L.wall[0]})
                b.box(0.1, 0.08, 0.2, x0 + 0.3 + j * 0.74 + s * 0.08, 0.19, z - 0.03, {c: L.metal[1]})
              }
        })
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
  )
  fit(
    'wardrobe|table',
    b => {
      // hat trees either side of the way in to costume care
      for (const [x, z, q] of [[-53.0, 48.95, 0], [-46.1, 48.95, 3]]) {
        b.lathe([[0.32, 0], [0.28, 0.05], [0.05, 0.1], [0.04, 1.95], [0.001, 2.0]], x, 0, z, {c: ['#8a5b3a', '#e2b45c'], n: 9})
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 2 + (k > 3 ? 0.8 : 0),
            h = k > 3 ? 0.82 : 1.42,
            L = LANDS[Object.keys(LANDS)[(k + q) % 12]]
          b.bar([[x, h - 0.12, z], [x + 0.26 * cos(a), h, z + 0.26 * sin(a)]], 0.02, {c: '#e2b45c', n: 4})
          hat(b, x + 0.3 * cos(a), h, z + 0.3 * sin(a), (k + q) % 4, [L.wall[0], L.wall[2]], L.glow)
        }
        hat(b, x, 1.98, z, 1, ['#a8446a', '#ff9ab8'], POP)
      }
      // sewing table: treadle, machine with a hand wheel, lamp, cloth running off the end, spools and a pin cushion
      b.at(-48, 0, 50.7, 0, () => {
        b.chamfer(2.5, 0.08, 0.95, 0, 0.82, 0, {c: ['#a8703f', '#e0a868'], r: 0.025})
        for (const s of [-1, 1]) {
          b.bar([[s * 1.05, 0.78, -0.35], [s * 0.92, 0.4, 0], [s * 1.08, 0.03, -0.36]], 0.035, {c: ROSE, n: 5})
          b.bar([[s * 1.05, 0.78, 0.35], [s * 0.92, 0.4, 0], [s * 1.08, 0.03, 0.36]], 0.035, {c: ROSE, n: 5})
        }
        b.ring(0.24, 0.025, -0.1, 0.38, 0, {c: '#e2b45c', n: 14})
        b.box(0.6, 0.04, 0.34, -0.1, 0.12, -0.05, {c: INK, rx: 0.2})
        b.box(1.9, 0.04, 0.04, 0, 0.4, 0, {c: ROSE})
        b.box(0.74, 0.07, 0.26, -0.2, 0.9, 0, {c: [INK, '#3a2348'], bevel: 0.02})
        b.box(0.13, 0.34, 0.17, 0.08, 1.08, 0, {c: [PLUM, ROSE], bevel: 0.03})
        b.bar([[0.1, 1.24, 0], [-0.18, 1.27, 0], [-0.42, 1.2, 0]], 0.075, {c: ROSE, n: 7})
        b.box(0.09, 0.24, 0.12, -0.44, 1.09, 0, {c: [PLUM, ROSE], bevel: 0.02})
        b.box(0.015, 0.14, 0.015, -0.44, 0.97, 0, {c: '#e8eef2'})
        b.cyl(0.13, 0.04, 0.2, 1.16, 0, {c: '#e2b45c', rz: PI / 2, n: 14})
        b.cyl(0.03, 0.09, -0.04, 1.36, 0, {c: POP, n: 7})
        for (const u of [-0.3, -0.1]) b.ball(0.025, u, 1.24, -0.08, {c: POP, gem: 1})
        b.box(0.9, 0.02, 0.5, -0.78, 0.87, -0.05, {c: '#2fb8b0'})
        b.box(0.02, 0.5, 0.5, -1.25, 0.64, -0.05, {c: ['#1c7d80', '#2fb8b0']})
        b.box(0.3, 0.02, 0.52, -1.4, 0.4, -0.05, {c: '#2fb8b0', rz: 0.3})
        b.box(0.9, 0.022, 0.06, -0.78, 0.872, -0.28, {c: POP})
        b.lathe([[0.1, 0], [0.03, 0.03], [0.025, 0.42]], 0.98, 0.86, 0.28, {c: '#e2b45c', n: 8})
        b.bar([[0.98, 1.27, 0.28], [0.86, 1.44, 0.12], [0.62, 1.38, -0.02]], 0.02, {c: '#e2b45c', n: 5})
        b.lathe([[0.15, 0], [0.07, 0.13], [0.03, 0.15]], 0.6, 1.24, -0.03, {c: '#a8446a', n: 9})
        b.ball(0.075, 0.6, 1.25, -0.03, {c: WARM, glow: true, detail: 0})
        for (let k = 0; k < 6; k++)
          b.cyl(0.036, 0.12, 0.5 + k * 0.095, 0.92, -0.32, {c: ['#ff7583', '#4cb6b0', POP, '#8b6fd6', '#86c95d', ORANGE][k], n: 7})
        b.ball(0.075, 0.32, 0.9, -0.3, {c: '#d2363c', detail: 0, s: [1, 0.75, 1]})
        for (let k = 0; k < 5; k++) b.ball(0.013, 0.32 + 0.05 * cos(k * 1.26), 0.96, -0.3 + 0.05 * sin(k * 1.26), {c: '#fff4da', gem: 1})
        b.lathe([[0.2, 0], [0.17, 0.08], [0.17, 0.38], [0.21, 0.42]], 0.1, 0.02, -0.95, {c: ['#1f6a6f', '#4cb6b0'], n: 9})
        b.cyl(0.21, 0.05, 0.1, 0.46, -0.95, {c: ORANGE, n: 9})
      })
      // the form: a coat half made, one sleeve still missing, a tape round its neck
      b.at(-45.7, 0, 50.7, 0.7, () => {
        b.lathe([[0.26, 0], [0.2, 0.05], [0.035, 0.1], [0.03, 0.85]], 0, 0, 0, {c: ['#8a5b3a', '#e2b45c'], n: 8})
        b.lathe(
          [[0.14, 0.8], [0.2, 1.0], [0.13, 1.22], [0.19, 1.45], [0.14, 1.62], [0.05, 1.68], [0.05, 1.76], [0.001, 1.8]],
          0,
          0,
          0,
          {c: '#ead7c4', n: 10, s: [1, 1, 0.75]},
        )
        b.slab([[-0.24, 1.6], [-0.06, 1.6], [-0.04, 0.7], [-0.34, 0.66], [-0.17, 1.2]], 0.32, 0, 0, 0, {c: ['#5a2f7a', '#8b6fd6']})
        b.bar([[-0.22, 1.56, 0], [-0.36, 1.3, -0.03], [-0.33, 1.0, -0.08]], 0.06, {c: '#8b6fd6', n: 6})
        b.ball(0.09, -0.22, 1.58, 0, {c: POP, detail: 0})
        for (const s of [-1, 1])
          b.bar([[s * 0.03, 1.68, -0.06], [s * 0.1, 1.5, -0.17], [s * 0.12, 1.2, -0.16]], 0.014, {c: POP, n: 4})
      })
      // three-way mirror with bulbs over a round step, on the west side
      b.at(-53.4, 0, 51.0, PI / 2, () => {
        for (const [u, a, v] of [[-0.82, 0.5, -0.16], [0, 0, 0], [0.82, -0.5, -0.16]])
          b.at(u, 0, v, a, () => {
            const w = a ? 0.72 : 0.95,
              h = a ? 2.1 : 2.4
            b.box(w, h, 0.08, 0, h / 2 + 0.08, 0, {c: ['#a8742f', '#e2b45c'], bevel: 0.02})
            b.box(w - 0.14, h - 0.16, 0.03, 0, h / 2 + 0.08, -0.045, {c: ['#4a6a9a', '#cfe6f4']})
            for (const q of [-0.12, 0.02])
              b.slab(
                [[-0.03 - 0.18, -0.7], [0.03 - 0.18, -0.7], [0.03 + 0.18, 0.7], [-0.03 + 0.18, 0.7]],
                0.01,
                q,
                h / 2 + 0.1,
                -0.065,
                {c: '#f2fbff'},
              )
            for (let k = 0; k < 7; k++)
              for (const s of [-1, 1])
                b.ball(0.045, s * (w / 2 - 0.035), 0.35 + (k * (h - 0.45)) / 6.4, -0.06, {c: WARM, glow: true, gem: 1})
          })
        b.lathe([[0.5, 0], [0.5, 0.1], [0.46, 0.14], [0.001, 0.14]], 0, 0, -0.95, {c: [PLUM, ROSE], n: 14})
        b.ring(0.48, 0.02, 0, 0.12, -0.95, {c: '#e2b45c', rx: PI / 2, n: 18, m: 4})
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
  )
  // back of the costume lockers, seen from the show control side
  fit(
    'wardrobe|back',
    b => {
      const W = 6.4
      b.box(W, 2.25, 0.05, 0, 1.12, 0.02, {c: [PLUM, '#6e3a68']})
      for (let i = 0; i <= 5; i++) b.box(0.1, 2.25, 0.1, -W / 2 + 0.05 + (i * (W - 0.1)) / 5, 1.12, -0.02, {c: [INK, ROSE], bevel: 0.02})
      b.box(W, 0.12, 0.12, 0, 2.28, -0.03, {c: '#e2b45c'})
      b.box(W, 0.2, 0.12, 0, 0.1, -0.03, {c: INK})
      b.box(W, 0.1, 0.24, 0, 2.62, -0.05, {c: '#77818e'})
      for (const [k, c] of [ORANGE, '#7ef3ff', POP, '#86c95d'].entries()) b.cyl(0.026, W, 0, 2.69, -0.13 + k * 0.055, {c, rz: PI / 2, n: 5})
      for (const u of [-2.6, 0, 2.6]) b.box(0.06, 0.4, 0.06, u, 2.46, 0, {c: INK})
      // cork board with the running order, coats on hooks, folded stage maps in a pocket
      b.box(1.14, 1.0, 0.04, -1.9, 1.35, -0.03, {c: '#b98a5a'})
      for (let k = 0; k < 9; k++)
        b.box(0.26, 0.2 + 0.05 * (k % 2), 0.012, -2.28 + 0.36 * (k % 3), 1.66 - 0.3 * ((k / 3) | 0), -0.06, {
          c: ['#fff4da', '#ffd54a', '#9fe8e0', '#ffb0c4'][k % 4],
          rz: ((k % 3) - 1) * 0.06,
        })
      for (let k = 0; k < 9; k++) b.ball(0.02, -2.28 + 0.36 * (k % 3), 1.75 - 0.3 * ((k / 3) | 0), -0.075, {c: '#ff5f6e', gem: 1})
      b.box(2.35, 0.1, 0.04, 0.55, 1.92, -0.03, {c: '#e0a868'})
      ;[['star', 0], ['paper', 2], ['orchard', 0], ['midway', 1]].forEach(([k, c], i) => {
        b.bar([[-0.3 + i * 0.56, 1.92, -0.05], [-0.3 + i * 0.56, 1.94, -0.16]], 0.018, {c: '#e2b45c', n: 4})
        b.at(-0.3 + i * 0.56, 1.9, -0.17, (i - 1.5) * 0.1, () => buildCostume(b, LANDS[k], c, i))
      })
      b.box(1.05, 0.5, 0.16, 2.52, 0.95, -0.06, {c: ['#1f6a6f', '#4cb6b0'], bevel: 0.03})
      for (let k = 0; k < 5; k++)
        b.cyl(0.04, 0.6, 2.16 + k * 0.18, 1.24, -0.06, {c: ['#fff4da', '#ffd9a0'][k % 2], n: 7, rz: (k - 2) * 0.04})
      b.box(0.96, 0.6, 0.04, 2.52, 1.86, -0.03, {c: ['#8a5b3a', '#c79a66'], bevel: 0.01})
      for (let k = 0; k < 5; k++)
        b.box(0.13, 0.2 + 0.05 * (k % 2), 0.02, 2.16 + k * 0.18, 1.88, -0.06, {
          c: ['#fff4da', '#ff9ac0', '#7ee0d4', POP, '#c98bff'][k],
          rz: 0.07 * ((k % 3) - 1),
        })
      b.box(0.8, 0.03, 0.05, 2.52, 2.2, -0.06, {c: WARM, glow: true})
    },
    'crew',
    level,
    -53.03,
    y,
    39.2,
    -PI / 2,
  )
}
