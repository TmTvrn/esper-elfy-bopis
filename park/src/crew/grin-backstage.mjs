// Backstage of the Grin theatre along the west walk: wind-up jaws, paint wall and prop shelves.
import {PI, cos, sin, mix, tau} from '../core/prop-kit.mjs'
import {fit} from '../style/walls.mjs'
import {POP, ORANGE, CREAM, E_, WOOD2, WOOD, INK, STEEL, W_, NAVY, STEEL2} from './street-kit.mjs'
import {buildCostume} from './costume-wardrobe.mjs'
import {board} from '../style/signage.mjs'
import {LANDS} from '../core/lands.mjs'

// One pair of wind-up jaws: gums, a row of teeth above and below, brass key, two flat feet.
function jaws(b, r, gap) {
  for (const s of [-1, 1]) {
    b.bar(
      Array.from({length: 7}, (_, k) => {
        const a = (PI * k) / 6
        return [-r * cos(a), s * r * 0.42, -r * 0.8 * sin(a) * 0.6]
      }),
      r * 0.2,
      {c: s > 0 ? '#ff7f8f' : '#e2556e', n: 6, smooth: false},
    )
    for (let k = 0; k < 6; k++) {
      if (gap && s > 0 && k === 3) continue
      const a = (PI * (k + 0.5)) / 6
      b.box(r * 0.29, r * 0.34, r * 0.14, -r * 0.95 * cos(a), s * r * 0.2, -r * 0.8 * sin(a) * 0.6 - r * 0.04, {
        c: '#fff4e0',
        ry: (k - 2.5) * 0.18,
        bevel: r * 0.03,
      })
    }
  }
  b.ball(r * 0.16, -r * 1.05, 0, 0.0, {c: '#e0a040', detail: 1})
  b.ball(r * 0.16, r * 1.05, 0, 0, {c: '#e0a040', detail: 1})
  b.bar([[r * 1.1, 0, 0], [r * 1.42, 0, 0]], r * 0.05, {c: '#e0a040', n: 5})
  for (const s of [-1, 1]) b.ring(r * 0.15, r * 0.05, r * 1.55, s * r * 0.15, 0, {c: '#e0a040', n: 9, m: 4})
  for (const s of [-1, 1]) b.box(r * 0.5, r * 0.16, r * 0.6, s * r * 0.42, -r * 0.85, -r * 0.25, {c: '#b3203f', bevel: r * 0.05})
}

export function buildGrinBackstage({level = '0', y = 0}) {
  fit(
    'stage|room',
    b => {
      for (let i = 0; i < 14; i++) b.box(0.27, 0.02, 25.6, -43.76 + i * 0.275, 0.036, 69.1, {c: ['#6b4a48', '#7a5650', '#5f4042'][i % 3]})
      for (const [x, z, c, a] of [
        [-43, 60, '#ff5fa8', 0.4],
        [-42.6, 64.6, POP, 0],
        [-43, 68.4, '#7ef3ff', 0.7],
        [-42.7, 73.4, ORANGE, 0.2],
        [-43.1, 78, '#b4f53a', 0.5],
      ])
        for (const s of [-1, 1]) b.box(0.5, 0.008, 0.07, x, 0.05, z, {c, ry: a + (s * PI) / 4})
      for (let i = 0; i < 12; i++) b.box(0.08, 0.006, 0.9, -41.95, 0.05, 57 + i * 2.1, {c: CREAM})
      for (let i = 0; i < 5; i++)
        b.slab([[0, 0.22], [0.18, -0.1], [0, -0.02], [-0.18, -0.1]], 0.006, -43.0, 0.05, 58.4 + i * 4.6, {c: '#7dff9a', rx: -PI / 2})
      // west wall: dado, a rope rail, the paint wall and a long shelf of props
      const CB = 76 - 69.1
      b.at(-43.98, 0, 69.1, E_, () => {
        b.box(25.6, 5.1, 0.06, 0, 2.55, 0.02, {c: ['#24102c', '#4a2a58']})
        b.box(25.6, 1.15, 0.09, 0, 0.58, 0, {c: ['#24102c', '#4a0f28']})
        b.box(25.6, 0.09, 0.14, 0, 1.18, -0.02, {c: '#e0a040'})
        for (let i = 0; i <= 10; i++) b.box(0.14, 5.1, 0.16, -12.7 + i * 2.54, 2.55, -0.02, {c: ['#24102c', '#6e1c38']})
        b.box(4.6, 0.12, 0.2, -10, 1.75, -0.12, {c: [WOOD2, WOOD]})
        b.box(4.6, 0.12, 0.2, -10, 2.35, -0.12, {c: [WOOD2, WOOD]})
        for (let i = 0; i < 9; i++) {
          const u = -12 + i * 0.5,
            c = ['#e8d9b8', '#d2a56a', '#c4633f'][i % 3]
          b.cyl(0.025, 0.5, u, 1.85, -0.2, {c: '#e0a040', n: 6})
          for (let k = 0; k < 3; k++) b.ring(0.1 + 0.015 * k, 0.028, u, 1.68 - 0.07 * k, -0.24, {c, n: 7, m: 3})
          b.bar([[u, 1.8, -0.2], [u + 0.05, 3.3, -0.14], [u, 4.85, -0.3]], 0.018, {c, n: 4})
        }
        // call board frame with the red and the green cue lamp over it
        b.box(2.2, 1.6, 0.07, CB, 2.5, -0.03, {c: ['#8d5a2b', '#e0a040'], bevel: 0.02})
        for (const [s, c] of [[-1, '#ff3a4a'], [1, '#5dff8a']]) {
          b.box(0.3, 0.34, 0.16, CB + s * 0.6, 3.52, -0.06, {c: INK, bevel: 0.03})
          b.ball(0.1, CB + s * 0.6, 3.52, -0.15, {c, glow: true, detail: 0})
        }
        // cloth samples, brushes and dripping pots
        b.at(1, 0, 0, 0, () => {
          b.box(3.9, 1.7, 0.05, 1.2, 2.4, -0.04, {c: '#e9e1d0'})
          Object.values(LANDS).slice(0, 12)
            .forEach((L, i) => {
              b.box(0.42, 0.5, 0.03, -0.35 + (i % 6) * 0.62, 2.82 - 0.68 * ((i / 6) | 0), -0.08, {
                c: [L.wall[0], L.wall[2]],
                rz: ((i % 3) - 1) * 0.04,
              })
              b.box(0.3, 0.09, 0.034, -0.35 + (i % 6) * 0.62, 2.72 - 0.68 * ((i / 6) | 0), -0.085, {c: L.metal[0]})
            })
          b.box(3.9, 0.06, 0.32, 1.2, 1.42, -0.18, {c: WOOD})
          for (let i = 0; i < 10; i++) {
            const u = -0.5 + i * 0.38,
              c = ['#ff7583', POP, '#4cb6b0', '#8b6fd6', ORANGE, '#86c95d'][i % 6]
            b.lathe([[0.1, 0], [0.11, 0.2], [0.12, 0.21]], u, 1.45, -0.18, {c: STEEL, n: 9})
            b.cyl(0.105, 0.03, u, 1.65, -0.18, {c, n: 9})
            b.box(0.04, 0.1 + 0.05 * (i % 3), 0.02, u + 0.05, 1.58, -0.29, {c})
            if (i % 2)
              b.bar([[u, 1.62, -0.18], [u + 0.05, 1.92, -0.14]], 0.014, {c: WOOD, n: 4})
          }
        })
        // Mab's spare jaws, six pairs, wound down and hung up by size
        b.at(-14.9, 0, 0, 0, () => {
          b.box(4.5, 2.3, 0.05, 9.2, 2.42, -0.03, {c: ['#4a0f28', '#6e1c38'], bevel: 0.02})
          for (const h of [1.3, 3.56]) b.box(4.6, 0.08, 0.1, 9.2, h, -0.06, {c: '#e0a040'})
          for (let i = 0; i < 6; i++) {
            const row = i < 3 ? 0 : 1,
              u = (row ? 7.55 : 7.75) + (i % 3) * 1.5,
              h = row ? 1.98 : 3.02,
              q = i === 2 ? 0.36 : 0.21 + 0.03 * ((i * 5) % 4)
            b.at(u, h, -0.2, ((i % 3) - 1) * 0.14, () => jaws(b, q, i === 2))
            b.cyl(0.022, 0.2, u, h + q * 1.5, -0.12, {c: '#e0a040', rx: PI / 2, n: 6})
            b.bar([[u, h + q * 1.5, -0.2], [u, h + q * 1.62, -0.24]], 0.02, {c: '#e0a040', n: 5})
            b.at(u + q * 0.9, h - q * 1.15, -0.26, 0, () => {
              b.box(0.17, 0.1, 0.012, 0, 0, 0, {c: '#fff0d0', rz: -0.2 + 0.1 * (i % 4)})
              b.box(0.1, 0.012, 0.014, 0, 0.015, -0.004, {c: '#4a0f28', rz: -0.2 + 0.1 * (i % 4)})
            })
          }
        })
      })
      // east wall: dark cloth in deep folds, and in front of it everything waiting for its cue
      b.at(-40.3, 0, 69, W_, () => {
        b.box(17.9, 5.1, 0.05, 0, 2.55, 0.05, {c: ['#24102c', '#4a0f28']})
        for (let i = 0; i < 20; i++) {
          const u = -8.65 + i * 0.911
          b.cyl(0.19, 4.7, u, 2.45, 0.02, {c: [i % 2 ? '#4a0f28' : '#5c1430', i % 2 ? '#8f1a36' : '#b3203f'], n: 6})
        }
        b.box(17.9, 0.16, 0.24, 0, 4.85, -0.05, {c: '#e0a040'})
      })
      // flats, backs out: pine frames, canvas, a stencil nobody on the other side will ever read
      b.at(-40.75, 0, 62, W_, () => {
        for (let i = 0; i < 4; i++)
          b.at(-1.4 + i * 0.75, 0, 0.1 - i * 0.13, 0.06 * (i - 1), () => {
            const h = [3.7, 3.2, 3.9, 2.9][i],
              w = 1.5
            b.box(w - 0.08, h - 0.08, 0.03, 0, h / 2, 0.05, {c: ['#d9cbb0', '#cdbf9f', '#e2d6bd', '#c9b795'][i], rx: -0.09})
            for (const s of [-1, 1]) b.box(0.1, h, 0.06, s * (w / 2 - 0.05), h / 2, 0, {c: [WOOD2, WOOD], rx: -0.09})
            for (const q of [0.05, 0.5, 0.96]) b.box(w, 0.1, 0.06, 0, h * q, 0.17 - h * q * 0.09, {c: WOOD, rx: -0.09})
            b.box(0.08, h * 0.62, 0.05, 0, h * 0.28, 0.09, {c: WOOD2, rx: -0.09, rz: 0.72})
          })
      })
      // the way onto the stage: a gold frame, red velvet tied back, a lamp that says wait
      b.at(-40.35, 0, 79.5, W_, () => {
        for (const q of [-1, 1]) {
          b.box(0.24, 3.3, 0.34, q * 1.62, 1.65, 0, {c: ['#8d5a2b', '#e0a040'], bevel: 0.04})
          for (let k = 0; k < 4; k++)
            b.bar(
              [
                [q * (1.42 - k * 0.1), 3.1, -0.05],
                [q * (1.4 - k * 0.09), 1.9, -0.1],
                [q * (1.5 - k * 0.02), 1.25, -0.1],
                [q * (1.42 - k * 0.05), 0.1, -0.08],
              ],
              t => 0.1 - 0.05 * Math.exp(-((t - 0.55) ** 2) * 60),
              {c: ['#6e1428', '#c42a48'], n: 6},
            )
          b.ring(0.15, 0.035, q * 1.47, 1.27, -0.1, {c: '#ffcf82', rx: PI / 2, n: 10, m: 4})
        }
        b.box(3.5, 0.66, 0.4, 0, 3.45, 0, {c: ['#8d5a2b', '#e0a040'], bevel: 0.05})
        b.box(1.9, 0.46, 0.1, 0, 3.45, -0.18, {c: INK})
        for (const q of [-1, 1]) b.ball(0.12, q * 1.25, 3.45, -0.24, {c: q < 0 ? '#ff3a4a' : '#2f7a4c', glow: q < 0, detail: 1})
      })
      // Devoura's quick change: four plum gowns, her other head of horns, and a mirror with bulbs
      const GOWN = {
        wall: ['#24102c', '#4a0f28', '#5a2a6e'],
        metal: ['#e0a040', '#8d5a2b'],
        seat: ['#4a0f28', '#24102c'],
        glow: '#ffcf82',
        pop: '#b3203f',
      }
      b.at(-40.95, 0, 66.1, W_, () => {
        b.cyl(0.03, 2.1, 0, 1.86, 0, {c: '#e0a040', rz: PI / 2, n: 8})
        for (const s of [-1, 1]) {
          b.cyl(0.032, 1.8, s * 1.02, 0.96, 0, {c: '#e0a040', n: 7})
          b.box(0.08, 0.06, 0.7, s * 1.02, 0.09, 0, {c: '#8d5a2b'})
          for (const q of [-1, 1]) b.cyl(0.05, 0.05, s * 1.02, 0.05, q * 0.3, {c: INK, rz: PI / 2, n: 7})
        }
        for (let i = 0; i < 4; i++)
          b.at(-0.75 + i * 0.5, 1.84, 0, 0.3 * (i % 2 ? 1 : -1), () =>
            buildCostume(b, {...GOWN, wall: [GOWN.wall[0], GOWN.wall[1], ['#5a2a6e', '#6e2f7e', '#4a2360', '#7a3a86'][i]]}, 1, i),
          )
      })
      b.at(-40.8, 0, 64.6, W_, () => {
        b.lathe([[0.2, 0], [0.17, 0.05], [0.035, 0.1], [0.03, 1.2]], 0, 0, 0, {c: ['#8d5a2b', '#e0a040'], n: 9})
        b.lathe([[0.08, 0], [0.16, 0.14], [0.17, 0.3], [0.001, 0.42]], 0, 1.2, 0, {c: '#e6c9a8', n: 9})
        b.ball(0.23, 0, 1.52, 0.03, {c: ['#24102c', '#5a2a6e'], detail: 1, s: [1.1, 0.8, 1]})
        for (const u of [-0.16, 0, 0.16]) {
          b.bar(
            [[u, 1.64, 0], [u * 1.5, 1.86, 0.02], [u * 1.35, 2.05 + (u ? 0 : 0.12), -0.03]],
            t => 0.05 * (1 - t * 0.85),
            {c: ['#b3203f', '#ffcf82'], n: 6},
          )
        }
      })
      b.at(-40.52, 0, 68.1, W_, () => {
        b.box(0.95, 1.6, 0.07, 0, 1.7, 0, {c: ['#8d5a2b', '#e0a040'], bevel: 0.02})
        b.box(0.72, 1.36, 0.03, 0, 1.7, -0.04, {c: ['#5a4a7a', '#cfdcf4']})
        b.slab([[-0.2, -0.5], [-0.1, -0.5], [0.24, 0.5], [0.14, 0.5]], 0.01, 0, 1.7, -0.06, {c: '#f4f8ff'})
        for (let k = 0; k < 6; k++)
          for (const s of [-1, 1]) b.ball(0.045, s * 0.42, 1.05 + k * 0.26, -0.06, {c: '#ffcf82', glow: true, gem: 1})
        for (let k = 0; k < 3; k++) b.ball(0.045, -0.25 + k * 0.25, 2.44, -0.06, {c: '#ffcf82', glow: true, gem: 1})
        b.box(1.0, 0.05, 0.3, 0, 0.84, -0.14, {c: WOOD})
        for (const [u, c] of [[-0.3, '#b3203f'], [-0.14, '#ffcf82'], [0.2, '#5a2a6e']])
          b.cyl(0.04, 0.1, u, 0.91, -0.16, {c, n: 7})
      })
      // the giant head: half still in primer, half already someone
      b.at(
        -40.98,
        0,
        70.7,
        W_ + 0.3,
        () => {
          b.lathe([[0.75, 0], [0.7, 0.1], [0.14, 0.2], [0.1, 0.7]], 0, 0, 0, {c: [INK, NAVY], n: 12})
          for (const [a, c] of [[0, '#d8d2c4'], [PI, '#2fb8b0']])
            b.lathe(
              [[0.001, 0], [0.5, 0.1], [0.8, 0.45], [0.86, 0.85], [0.7, 1.3], [0.36, 1.6], [0.001, 1.68]],
              0,
              0.62,
              0,
              {c, n: 8, arc: PI, ry: a + PI / 2},
            )
          for (const s of [-1, 1]) {
            b.ring(0.23, 0.05, s * 0.33, 1.62, -0.7, {c: s > 0 ? '#d8d2c4' : POP, n: 12, m: 4})
            b.ball(0.2, s * 0.33, 1.62, -0.66, {c: s > 0 ? '#eae4d6' : '#fff8e8', detail: 1})
            if (s < 0) b.ball(0.1, s * 0.33, 1.6, -0.83, {c: INK, detail: 1})
            b.bar([[s * 0.3, 2.2, 0], [s * 0.52, 2.6, -0.05], [s * 0.75, 2.66, -0.1]], 0.05, {c: s > 0 ? '#d8d2c4' : '#1c7d80', n: 6})
            b.ball(0.12, s * 0.78, 2.67, -0.1, {c: s > 0 ? '#eae4d6' : ORANGE, detail: 1})
          }
          b.bar([[-0.36, 1.12, -0.76], [0, 1.0, -0.86], [0.36, 1.12, -0.76]], 0.05, {c: '#ff7583', n: 6})
          for (let k = 0; k < 5; k++) b.ball(0.06, -0.62 + 0.06 * k, 1.25 - 0.09 * k, -0.55 - 0.05 * k, {c: POP, gem: 1})
          for (const s of [-1, 1]) {
            b.box(0.05, 1.5, 0.06, 1.1 + s * 0.2, 0.75, -0.35, {c: WOOD, rx: 0.14})
            b.box(0.05, 1.45, 0.06, 1.1 + s * 0.2, 0.74, 0.05, {c: WOOD2, rx: -0.14})
          }
          for (let k = 0; k < 4; k++) b.box(0.42, 0.04, 0.16, 1.1, 0.32 + k * 0.34, -0.42 + k * 0.045, {c: WOOD})
          b.lathe([[0.12, 0], [0.13, 0.2]], 1.1, 1.44, -0.2, {c: STEEL, n: 9})
          b.cyl(0.12, 0.02, 1.1, 1.64, -0.2, {c: '#2fb8b0', n: 9})
        },
        0.78,
      )
      // road cases
      const kase = (x, h, z, w, t, d, c, r = 0) =>
        b.at(x, h, z, r, () => {
          b.box(w, t, d, 0, t / 2, 0, {c: [mix(c, INK, 0.45), c]})
          for (const q of [0.03, t - 0.03]) b.box(w + 0.03, 0.05, d + 0.03, 0, q, 0, {c: STEEL})
          for (const s of [-1, 1])
            for (const v of [-1, 1]) {
              b.box(0.05, t, 0.05, (s * w) / 2, t / 2, (v * d) / 2, {c: STEEL})
              b.ball(0.055, (s * w) / 2, t - 0.02, (v * d) / 2, {c: STEEL2, gem: 1})
            }
          b.box(0.2, 0.12, 0.03, 0, t * 0.55, -d / 2 - 0.01, {c: INK})
          b.cyl(0.13, 0.02, w * 0.28, t * 0.55, -d / 2 - 0.012, {c: POP, rx: PI / 2, n: 10})
        })
      b.at(-40.9, 0, 73.3, W_, () => {
        for (const u of [-0.65, 0.6]) for (const s of [-1, 1]) b.cyl(0.06, 0.06, u + s * 0.4, 0.06, -0.2, {c: INK, rz: PI / 2, n: 8})
        kase(-0.65, 0.12, 0, 1.15, 0.9, 0.75, '#4a0f28')
        kase(-0.6, 1.03, 0, 0.9, 0.45, 0.65, '#c78a2a', 0.08)
        kase(0.6, 0.12, 0, 1.1, 0.6, 0.75, '#5a2a6e')
        kase(0.6, 0.73, 0, 0.85, 0.45, 0.65, '#b3203f', -0.08)
      })
      // the spare house curtain, folded over its trolley
      b.at(-40.9, 0, 76.1, W_, () => {
        b.box(2.5, 0.12, 0.72, 0, 0.24, 0, {c: [INK, '#8d5a2b']})
        for (const u of [-1.05, 1.05]) for (const s of [-1, 1]) b.cyl(0.09, 0.06, u, 0.1, s * 0.27, {c: INK, rz: PI / 2, n: 10})
        for (const s of [-1, 1])
          b.bar(
            [[s * 1.2, 0.28, -0.3], [s * 1.2, 1.25, -0.3], [s * 1.2, 1.25, 0.3], [s * 1.2, 0.28, 0.3]],
            0.03,
            {c: '#e0a040', n: 6, smooth: false},
          )
        for (let i = 0; i < 4; i++)
          b.chamfer(2.2 - 0.06 * i, 0.24, 0.62 - 0.03 * i, 0.02 * (i % 2), 0.42 + i * 0.21, 0, {
            c: [['#6e1428', '#b3203f'], ['#8f1a36', '#d23a52']][i % 2],
            r: 0.08,
          })
        for (let i = 0; i < 11; i++) {
          b.cyl(0.075, 0.62, -1.0 + i * 0.2, 0.86, -0.33, {c: ['#5c1430', i % 2 ? '#b3203f' : '#d23a52'], n: 6})
          b.box(0.17, 0.07, 0.05, -1.0 + i * 0.2, 0.53, -0.36, {c: '#e0a040'})
          b.ball(0.03, -1.0 + i * 0.2, 0.47, -0.37, {c: '#ffcf82', gem: 1})
        }
      })
      // the curtain keeper's corner: one stool, one kettle, one cup with a chip in it
      b.at(-43.8, 0, 79.5, E_, () => {
        b.box(1.4, 0.06, 0.36, 0, 1.3, -0.16, {c: [WOOD2, WOOD]})
        for (const s of [-1, 1])
          b.bar([[s * 0.55, 1.28, -0.28], [s * 0.55, 0.98, 0]], 0.022, {c: '#e0a040', n: 5})
        b.lathe([[0.13, 0], [0.16, 0.06], [0.13, 0.2], [0.05, 0.26], [0.03, 0.3]], -0.3, 1.33, -0.17, {c: ['#8f1a36', '#d23a52'], n: 11})
        b.bar([[-0.42, 1.5, -0.17], [-0.3, 1.72, -0.17], [-0.18, 1.5, -0.17]], 0.014, {c: '#e0a040', n: 5})
        b.bar([[-0.17, 1.42, -0.17], [-0.06, 1.5, -0.17], [-0.02, 1.56, -0.17]], 0.024, {c: '#d23a52', n: 5})
        b.cyl(0.05, 0.1, 0.12, 1.38, -0.17, {c: CREAM, n: 9})
        b.lathe([[0.07, 0], [0.08, 0.15], [0.05, 0.18]], 0.42, 1.33, -0.17, {c: '#5a2a6e', n: 9})
        b.lathe([[0.2, 0], [0.21, 0.07]], 0, 0.62, -0.42, {c: ['#4a0f28', '#b3203f'], n: 12})
        for (let k = 0; k < 3; k++) {
          const a = (k * tau) / 3 + 0.4
          b.bar([[0.1 * cos(a), 0.62, -0.42 + 0.1 * sin(a)], [0.2 * cos(a), 0.02, -0.42 + 0.2 * sin(a)]], 0.024, {c: WOOD, n: 5})
        }
        b.ring(0.15, 0.014, 0, 0.25, -0.42, {c: '#e0a040', rx: PI / 2, n: 12, m: 4})
        b.lathe([[0.14, 0], [0.05, 0.12]], 0.35, 2.05, -0.2, {c: '#e0a040', n: 9})
        b.ball(0.06, 0.35, 2.05, -0.2, {c: '#ffcf82', glow: true, detail: 0})
      })
      // the ghost light: always on, so the room is never quite empty
      b.at(-43.45, 0, 81.35, 0, () => {
        b.lathe([[0.34, 0], [0.3, 0.06], [0.05, 0.12], [0.035, 1.55]], 0, 0, 0, {c: [INK, '#e0a040'], n: 10})
        b.ball(0.15, 0, 1.74, 0, {c: '#fff0c0', glow: true, detail: 2})
        for (let k = 0; k < 6; k++) {
          const a = (k * PI) / 3
          b.bar(
            [[0.05 * cos(a), 1.55, 0.05 * sin(a)], [0.21 * cos(a), 1.74, 0.21 * sin(a)], [0.04 * cos(a), 1.97, 0.04 * sin(a)]],
            0.012,
            {c: '#e0a040', n: 4},
          )
        }
      })
      // over it all: pipes with drops rolled up, sandbags, and four coloured lamps
      for (let i = 0; i < 7; i++) {
        const z = 58 + i * 3.7
        b.cyl(0.04, 3.7, -42.15, 4.55, z, {c: STEEL, rz: PI / 2, n: 7})
        if (i % 2)
          b.cyl(0.2, 2.9, -42.15, 4.3, z, {
            c: [['#8a2c50', '#ff7583'], ['#1f6a6f', '#7ef3ff'], ['#4a3f86', '#d98aa8']][(i >> 1) % 3],
            rz: PI / 2,
            n: 10,
          })
        else
          for (const [u, c] of [[-1.1, '#ff7fc0'], [0, '#7ef3ff'], [1.0, '#ffc25a']]) {
            b.cyl(0.13, 0.3, -42.15 + u, 4.3, z, {c: INK, rx: 0.7, n: 9})
            b.cyl(0.11, 0.02, -42.15 + u, 4.18, z - 0.1, {c, glow: true, rx: 0.7, n: 9})
          }
        for (const u of [-1.5, 1.5]) {
          b.bar([[-42.15 + u, 4.5, z], [-42.15 + u, 3.75, z]], 0.014, {c: '#e8d9b8', n: 4})
          b.lathe([[0.001, -0.34], [0.13, -0.22], [0.1, -0.03], [0.03, 0]], -42.15 + u, 3.76, z, {c: '#a8703f', n: 7})
        }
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
  board({
    key: 'onstage',
    level,
    x: -40.42,
    y,
    z: 79.5,
    ang: W_,
    p: {x: 0, y: 3.42, w: 1.5, h: 0.34, z: -0.19},
    bg: '#3a0d16',
    px: 200,
    draw: (g, W, H, L) => L(g, 'STAGE · QUIET', W / 2, H / 2, H * 0.62, W * 0.92, '#ff9a8a', '#3a0d16', '#3a0d16'),
  })
  for (let i = 0; i < 9; i++)
    board({
      key: 'pin' + (i + 1),
      level,
      x: -43.98,
      y,
      z: 57.1 + i * 0.5,
      ang: E_,
      p: {x: 0, y: 2.12, w: 0.13, h: 0.13, z: -0.235},
      bg: '#24102c',
      px: 500,
      draw: (g, W, H, L) => L(g, String(i + 1), W / 2, H / 2, H * 0.8, W * 0.9, '#ffcf82', '#24102c', '#24102c'),
    })
  board({
    key: 'running',
    level,
    x: -43.98,
    y,
    z: 76,
    ang: E_,
    p: {x: 0, y: 2.5, w: 2.0, h: 1.4, z: -0.08},
    bg: '#15121f',
    px: 190,
    draw: (g, W, H, L) => {
      L(g, 'Tonight', W * 0.08, H * 0.14, H * 0.15, W * 0.8, '#ffd54a', '#15121f', '#15121f', 'left')
      ;['1  Doors, soft drums', '2  Grin wakes up', '3  Tooth dance', '4  Head no. 5: DRY?', '5  Parade out, east'].forEach((t, i) =>
        L(g, t, W * 0.08, H * (0.33 + i * 0.145), H * 0.1, W * 0.86, i === 3 ? '#ff9a8a' : '#e9f2f2', '#15121f', '#15121f', 'left'),
      )
    },
  })
}
