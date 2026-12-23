// Pictures for the Underway. Every lift down here has a round picture on a post that says where it comes up, big enough to
// steer by from the far end of the street. In Orchard Row the garden above has pushed its roots through the vault.
import {fit} from '../../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
const NAVY = '#26364e',
  INK = '#171522',
  AMBER = '#ffc93f',
  CREAM = '#fff4da',
  WARM = '#ffe4a6'
const star = (n, r, q) => Array.from({length: n * 2}, (_, i) => [(i % 2 ? q : r) * sin((i * PI) / n), (i % 2 ? q : r) * cos((i * PI) / n)])
const PICS = {
  dock: [
    '#ff9a52',
    b => {
      b.box(0.62, 0.44, 0.06, 0, -0.12, 0, {c: '#d2a06a'})
      b.box(0.62, 0.06, 0.08, 0, -0.1, 0, {c: '#8a5b3a'})
      b.box(0.1, 0.44, 0.08, 0, -0.12, 0, {c: CREAM})
      b.slab([[-0.3, 0.14], [0.3, 0.14], [0.42, 0.34], [-0.42, 0.34]], 0.06, 0, 0, 0, {c: '#e6bd86'})
    },
  ],
  suit: [
    '#5d9fc4',
    b => {
      b.bar([[0, 0.42, 0], [0.08, 0.5, 0], [0, 0.55, 0]], 0.025, {c: CREAM, n: 5})
      b.slab(
        [
          [-0.42, 0.2],
          [0, 0.42],
          [0.42, 0.2],
          [0.34, 0.04],
          [0.2, 0.12],
          [0.2, -0.5],
          [0.04, -0.5],
          [0, -0.18],
          [-0.04, -0.5],
          [-0.2, -0.5],
          [-0.2, 0.12],
          [-0.34, 0.04],
        ],
        0.07,
        0,
        0,
        0,
        {c: CREAM},
      )
      b.box(0.4, 0.07, 0.09, 0, -0.06, 0, {c: '#ff9a52'})
    },
  ],
  box: [
    '#4cb6b0',
    b => {
      b.slab(
        [[-0.16, -0.5], [0.16, -0.5], [0.16, 0.04], [0.42, 0.04], [0, 0.5], [-0.42, 0.04], [-0.16, 0.04]],
        0.07,
        0,
        0.02,
        0,
        {c: CREAM},
      )
    },
  ],
  wheel: [
    '#8b6fd6',
    b => {
      b.ring(0.42, 0.06, 0, 0, 0, {c: CREAM, n: 18})
      for (let i = 0; i < 8; i++) {
        b.box(0.045, 0.4, 0.04, 0.2 * sin((i * PI) / 4), 0.2 * cos((i * PI) / 4), 0, {c: CREAM, rz: (-i * PI) / 4})
        b.ball(0.085, 0.42 * sin((i * PI) / 4), 0.42 * cos((i * PI) / 4), -0.03, {c: AMBER, detail: 0})
      }
    },
  ],
  pot: [
    '#ff7583',
    b => {
      b.lathe([[0.3, -0.36], [0.38, -0.28], [0.38, 0.08], [0.42, 0.1]], 0, 0, 0, {c: CREAM, n: 12, s: [1, 1, 0.25]})
      b.box(0.96, 0.07, 0.08, 0, 0.1, 0, {c: CREAM})
      for (const s of [-1, 0, 1])
        b.bar([[s * 0.2, 0.22, 0], [s * 0.2 + 0.07, 0.32, 0], [s * 0.2 - 0.03, 0.42, 0], [s * 0.2 + 0.05, 0.52, 0]], 0.03, {c: CREAM, n: 5})
    },
  ],
  wave: [
    '#1fa3b4',
    b => {
      for (const h of [-0.32, -0.08])
        b.bar(
          [[-0.52, h, 0], [-0.3, h + 0.16, 0], [-0.08, h, 0], [0.14, h + 0.16, 0], [0.36, h, 0], [0.54, h + 0.12, 0]],
          0.06,
          {c: CREAM, n: 6},
        )
      b.lathe([[0.001, 0.26], [0.13, -0.02], [0.09, -0.13], [0.001, -0.17]], 0, 0.32, 0, {c: '#a6fff2', n: 8, s: [1, 1, 0.4]})
    },
  ],
  gem: [
    '#8a4fd0',
    b => {
      b.slab([[0, 0.55], [0.3, 0.2], [0.24, -0.45], [-0.2, -0.45], [-0.32, 0.12]], 0.08, 0, 0, 0, {c: ['#c98bff', '#f0dcff']})
      b.slab([[0.28, 0.18], [0.52, -0.02], [0.46, -0.45], [0.24, -0.45]], 0.06, 0, 0, 0, {c: '#a566e8'})
      b.slab([[-0.3, -0.02], [-0.52, -0.2], [-0.46, -0.45], [-0.2, -0.45]], 0.06, 0, 0, 0, {c: '#e2baff'})
    },
  ],
  rail: [
    '#e2673a',
    b => {
      b.slab(star(9, 0.5, 0.39), 0.08, 0, 0, 0, {c: CREAM})
      b.cyl(0.2, 0.1, 0, 0, 0, {c: '#1a9196', rx: PI / 2, n: 12})
      b.cyl(0.09, 0.12, 0, 0, 0, {c: AMBER, rx: PI / 2, n: 10})
    },
  ],
  sun: [
    '#f2a23a',
    b => {
      b.slab(star(8, 0.55, 0.3), 0.07, 0, 0, 0, {c: CREAM})
      b.cyl(0.2, 0.1, 0, 0, 0, {c: '#ff84b3', rx: PI / 2, n: 12})
    },
  ],
  leaf: [
    '#57a860',
    b => {
      for (const s of [-1, 1])
        b.slab([[0, -0.4], [s * 0.4, -0.02], [s * 0.34, 0.4], [s * 0.04, 0.1]], 0.06, 0, 0, 0, {c: s < 0 ? CREAM : '#d9f5c4'})
      b.box(0.06, 0.5, 0.08, 0, -0.38, 0, {c: CREAM})
    },
  ],
}
// [picture, x, z, way the street sees it]: at the corner of each lift, out of the walking line
const POSTS = [
  ['suit', -59.2, 30.55, PI / 2],
  ['box', -40.0, 39.9, 0],
  ['box', -44.6, 45.1, 0],
  ['wheel', -44.4, 16.1, 0],
  ['pot', -35.0, 12.55, PI / 2],
  ['wave', -31.3, 12.55, PI / 2],
  ['sun', 35.5, 12.4, PI / 2],
  ['gem', -13.95, 47.6, PI / 2],
  ['rail', 16.2, 47.6, PI / 2],
  ['leaf', 4.35, 77.8, 0],
  ['dock', -52.2, 55.8, PI / 2],
  ['dock', -44.1, 55.8, PI / 2],
]

export function buildLiftPictures({level = 'B', y = 0}) {
  for (const [k, x, z, a] of POSTS) {
    const [c, draw] = PICS[k]
    fit(
      'lp|' + k,
      b => {
        b.lathe([[0.17, 0], [0.13, 0.08], [0.055, 0.14], [0.05, 2.0]], 0, 0, 0, {c: [INK, NAVY], n: 8})
        b.box(0.13, 0.1, 0.13, 0, 0.62, 0, {c: AMBER})
        b.box(0.13, 0.1, 0.13, 0, 0.82, 0, {c: INK})
        b.cyl(0.8, 0.12, 0, 2.82, 0, {c: [INK, NAVY], rx: PI / 2, n: 16})
        b.ring(0.79, 0.055, 0, 2.82, 0, {c: AMBER, n: 16, m: 3})
        b.cyl(0.7, 0.15, 0, 2.82, 0, {c: [mix(c, INK, 0.35), c], rx: PI / 2, n: 16})
        b.ring(0.71, 0.022, 0, 2.82, -0.08, {c: WARM, glow: true, n: 16, m: 3})
        b.ring(0.71, 0.022, 0, 2.82, 0.08, {c: WARM, glow: true, n: 16, m: 3})
        for (const f of [0, PI]) b.at(0, 2.8, f ? 0.11 : -0.11, f, () => draw(b))
      },
      'under',
      level,
      x,
      y,
      z,
      a,
    )
  }
}
const rnd = n => {
  const s = sin(n * 91.7 + 17.3) * 4758.5453
  return s - Math.floor(s)
}

// Three root knots: a burst in the vault, thick limbs along the ribs, thin ends with seed lamps that hang clear of heads.
export function buildRootsBelow({level = 'B', y = 0}) {
  for (const [n, [x, z]] of [[14.6, 13.9], [24.6, 13.4]].entries())
    fit(
      'roots|' + n,
      b => {
        const H = 3.86,
          BARK = ['#6b4a3a', '#8f6449'],
          TIP = '#d9a066'
        b.slab(
          Array.from({length: 11}, (_, i) => {
            const r = 1.1 + 0.45 * rnd(i + n * 9)
            return [r * cos((i * tau) / 11), r * 0.8 * sin((i * tau) / 11)]
          }),
          0.1,
          0,
          H - 0.03,
          0,
          {c: '#241a26', rx: PI / 2},
        )
        for (let i = 0; i < 9; i++) {
          const a = (i * tau) / 9 + rnd(i + n) * 0.5,
            r = 1.15 + 0.3 * rnd(i)
          b.ball(0.2 + 0.1 * rnd(i + 3), r * cos(a), H - 0.04, r * 0.8 * sin(a), {
            c: ['#7a6a72', '#94828a'][i % 2],
            detail: 0,
            s: [1, 0.5, 1],
          })
        }
        for (let i = 0; i < 8; i++) {
          const a = (i * tau) / 8 + 0.3 * n,
            L = 1.8 + 1.7 * rnd(i * 3 + n),
            up = i % 3,
            c = cos(a) * 1.35,
            s = sin(a) * 0.75,
            qq = (k, h, w) => [c * k - s * w, H - h, s * k + c * w],
            w = 0.34 * (i % 2 ? 1 : -1),
            p = [
              qq(0.12, -0.1, 0),
              qq(0.55, 0.3 + 0.1 * up, w * 0.5),
              qq(L * 0.45, 0.42, w),
              qq(L * 0.68, 0.18, w * 0.2),
              qq(L * 0.88, 0.3, -w * 0.7),
              qq(L * 1.08, 0.5, -w * 0.2),
            ]
          b.bar(p, t => 0.22 * (1 - t * 0.8), {c: i % 2 ? BARK : [BARK[0], '#a5775a'], n: 6, seg: 22})
          b.bar(
            [p[1], [c * 0.85, H - 0.85, s * 0.95], [c * 0.78 + 0.1 * sin(i), H - 1.15 - 0.25 * rnd(i), s * 1.05]],
            t => 0.07 * (1 - t * 0.8),
            {c: TIP, n: 5, seg: 6},
          )
          if (i % 2 === 0) {
            const q = [c * 0.78 + 0.1 * sin(i), H - 1.2 - 0.25 * rnd(i), s * 1.05]
            b.ball(0.1, ...q, {c: ['#ffd98a', '#ff9ac0', '#a6f58a'][((i / 2 + n) % 3) | 0], glow: true, detail: 0, s: [1, 1.35, 1]})
            b.lathe([[0.001, 0.17], [0.1, 0.08], [0.12, 0.02]],...q, {c: '#23705c', n: 6})
          }
        }
        for (let i = 0; i < 10; i++) {
          const a = i * 2.4,
            r = 0.5 + 0.9 * rnd(i + n * 5)
          b.ball(0.16, r * 1.2 * cos(a), H - 0.2, r * 0.8 * sin(a), {
            c: ['#23705c', '#74c678', '#3b8a78'][i % 3],
            detail: 0,
            s: [1.2, 0.5, 1],
          })
        }
      },
      'under',
      level,
      x,
      y,
      z,
      0,
      false,
    )
}
