// The laundry below the crew wing. Dirty comes down the chute in the west, is sorted into three nets and washed; clean is
// dried, pressed, folded and leaves in the east. The two ways are painted on the floor and never cross.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {builder, solid, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {every} from '../../core/clock.mjs'
import {buildCostume} from '../costume-wardrobe.mjs'
import {drawText} from '../../core/canvas.mjs'
import {LANDS} from '../../core/lands.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  PALE = '#c9dde0',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WARM = '#ffe4a6',
  CREAM = '#fff4da',
  WOOD = '#e0a868',
  WOOD2 = '#a8703f',
  TEAL = '#4cb6b0',
  TEAL2 = '#1f6a6f',
  PINK = '#ff7583',
  LILAC = '#8b6fd6',
  BRASS = '#e2b45c',
  MINT = '#7dffc0',
  ROSE = '#a8446a'
const SET = [TEAL, PINK, POP, LILAC, ORANGE, '#86c95d', CREAM, '#5a7af0'],
  W_ = -PI / 2,
  E_ = PI / 2
const rnd = n => {
  const s = sin(n * 127.1 + 31.7) * 43758.5453
  return s - Math.floor(s)
}

const F = 0.075 // floor paint starts here, everything stands on it
const MX = -66.72,
  MZ = 39.62,
  COL = 1.52,
  ROW = [0.86, 2.12] // the machine wall: middle, front face, pitch, heights of the round doors
const doors = []
for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) doors.push({x: MX + (k - 1.5) * COL, h: ROW[r], wet: k < 2, k, r})

// One machine front, middle of its door at 0,0; front face at z 0.
function front(b, q, i) {
  const c = q.wet ? TEAL : ORANGE,
    d = q.wet ? TEAL2 : '#a8502a'
  b.chamfer(1.44, 1.2, 0.14, 0, 0, -0.02, {c: q.wet ? ['#a9d6d6', '#e4f6f2'] : ['#efc79a', '#fff0d2'], r: 0.05})
  b.cyl(0.5, 0.02, 0, 0, -0.1, {c: q.wet ? ['#1a5a70', '#8fe6f0'] : ['#c4581e', '#ffd27a'], rx: PI / 2, n: 22, glow: true})
  for (let k = 0; k < 3; k++)
    b.box(0.05, 0.4, 0.05, 0.3 * sin((k * tau) / 3), 0.3 * cos((k * tau) / 3), -0.12, {
      c: q.wet ? '#bfeef0' : '#ffdf9a',
      rz: (-k * tau) / 3,
    })
  b.ring(0.54, 0.1, 0, 0, -0.2, {c: STEEL, n: 26, m: 8})
  b.ring(0.56, 0.045, 0, 0, -0.3, {c, n: 26, m: 6})
  b.chamfer(0.1, 0.3, 0.1, 0.62, 0, -0.24, {c: d, r: 0.03})
  b.box(0.12, 0.12, 0.12, -0.6, 0, -0.2, {c: STEEL2, bevel: 0.02})
  for (let k = 0; k < 3; k++)
    b.tri([-0.3 + k * 0.05, 0.3 - k * 0.03, -0.345], [-0.24 + k * 0.05, 0.33 - k * 0.03, -0.345], [-0.34 + k * 0.05, 0.08, -0.345], {
      c: '#ffffff',
      glass: true,
    })
  // controls over the door: soap drawer, dial, three lamps
  b.box(0.34, 0.1, 0.05, -0.48, 0.53, -0.11, {c: d, bevel: 0.015})
  b.box(0.14, 0.02, 0.03, -0.48, 0.53, -0.145, {c: STEEL})
  b.cyl(0.06, 0.05, 0.62, 0.52, -0.12, {c: INK, rx: PI / 2, n: 12})
  b.box(0.015, 0.06, 0.02, 0.62, 0.54, -0.15, {c: POP})
  for (let k = 0; k < 3; k++)
    b.ball(0.024, 0.36 + k * 0.075, 0.535, -0.1, {c: k <= i % 3 ? (q.wet ? MINT : '#ffcf6a') : '#4a5568', glow: k <= i % 3, gem: 1})
}
const folded = (b, x, y, z, n, s, seed) => {
  for (let i = 0; i < n; i++) {
    const c = SET[Math.floor(rnd(seed + i * 3) * 8)]
    b.chamfer(0.42 * s, 0.075, 0.34 * s, x + 0.015 * sin(i * 2 + seed), y + 0.04 + i * 0.08, z, {
      c: [mix(c, INK, 0.22), c],
      r: 0.03,
      ry: 0.05 * sin(seed + i),
    })
    b.box(0.06, 0.078, 0.345 * s, x + 0.1 * s, y + 0.041 + i * 0.08, z - 0.002, {c: mix(c, '#ffffff', 0.55)})
  }
}

export function buildUnderwayLaundryLine({level = 'B', y = 0}) {
  // ---- floor: aqua tiles, the dirty way in lilac dots, the clean way in mint arrows
  fit(
    'laun|floor',
    b => {
      b.box(6.4, 0.05, 10, -66.8, F - 0.025, 36, {c: '#5fa0a6'})
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 13; j++)
          if ((i + j) % 2)
            b.box(0.76, 0.006, 0.74, -69.6 + i * 0.8, F + 0.004, 31.4 + j * 0.767, {c: (i * 7 + j * 3) % 5 ? '#6fb0b4' : '#7dbdbd'})
      const way = (p, c, w) => {
        for (let i = 1; i < p.length; i++) {
          const [ax, az] = p[i - 1],
            [x, z] = p[i],
            L = Math.hypot(x - ax, z - az)
          b.box(Math.abs(x - ax) + w, 0.006, Math.abs(z - az) + w, (x + ax) / 2, F + 0.012 + i * 0.0021, (z + az) / 2, {c})
        }
      }
      way([[-68.35, 32.4], [-68.35, 38.75], [-67.0, 38.75]], LILAC, 0.34)
      for (let i = 0; i < 9; i++) b.cyl(0.09, 0.006, -68.35, F + 0.026, 32.7 + i * 0.7, {c: CREAM, n: 12})
      way([[-65.6, 38.75], [-64.72, 38.75], [-64.72, 31.32]], '#3fcf9a', 0.34)
      for (let i = 0; i < 8; i++)
        b.slab([[0, -0.16], [0.13, 0.08], [0, 0.02], [-0.13, 0.08]], 0.006, -64.72, F + 0.026, 37.9 - i * 0.88, {c: CREAM, rx: -PI / 2})
      for (const [x, w, c] of [[-66.72, 0.9, CREAM]]) b.box(w, 0.006, 0.34, x, F + 0.012, 38.75, {c})
      for (const [x, z, w, d] of [[-66.8, 31.04, 6.4, 0.1], [-69.95, 36, 0.1, 10]])
        b.box(w, 0.008, d, x, F + 0.014, z, {c: POP})
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- the wall of drums
  fit(
    'laun|drums',
    b =>
      b.at(MX, F, MZ, 0, () => {
        b.box(6.3, 2.94, 1.15, 0, 1.47, 0.64, {c: [INK, NAVY]})
        b.box(6.34, 0.14, 0.2, 0, 0.07, 0, {c: INK})
        b.chamfer(6.5, 0.3, 0.5, 0, 3.02, 0.12, {c: [NAVY, BLUE], r: 0.05})
        b.box(6.3, 0.04, 0.06, 0, 2.86, -0.13, {c: WARM, glow: true})
        for (const u of [-3.12, 0, 3.12]) b.box(0.14, 2.8, 0.16, u, 1.46, -0.03, {c: u ? ORANGE : POP, bevel: 0.03})
        doors.forEach((q, i) => b.at(q.x - MX, q.h - F, 0, 0, () => front(b, q, i)))
        // supply pipes, a lint door, the rolling step for the upper row
        for (let i = 0; i < 4; i++)
          b.bar([[-2.9 + i * 0.12, 3.1, 0.2], [-2.9 + i * 0.12, 3.5, 0.2]], 0.04, {c: i % 2 ? '#4f8fd0' : PINK, n: 6})
        b.bar([[2.3, 3.1, 0.2], [2.3, 3.36, 0.2], [2.9, 3.4, 0.2]], 0.13, {c: STEEL, n: 8})
      }),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'laundrums',
    level,
    x: MX,
    y: y + F,
    z: MZ,
    ang: 0,
    p: {x: 0, y: 3.02, w: 6.2, h: 0.22, z: -0.15},
    bg: NAVY,
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'WASH  ·  cool', W * 0.25, H * 0.54, H * 0.74, '#9ff3f0', 'center')
      drawText(g, 'DRY  ·  warm', W * 0.75, H * 0.54, H * 0.74, '#ffd08a', 'center')
    },
  })
  // ---- west: the chute, the heap, three nets, the odd sock board, soap
  fit(
    'laun|west',
    b => {
      b.at(-69.4, F, 32.3, E_, () => {
        b.cyl(0.34, 1.75, 0, 2.95, 0.02, {c: [STEEL2, STEEL], n: 14})
        b.box(1.25, 0.38, 0.06, 0, 2.62, -0.51, {c: INK, bevel: 0.02})
        for (const s of [-1, 1]) b.box(0.05, 0.05, 0.5, s * 0.4, 2.7, -0.28, {c: STEEL2})
        for (const h of [2.3, 2.95, 3.6]) b.ring(0.37, 0.04, 0, h, 0.02, {c: ORANGE, rx: PI / 2, n: 16, m: 5})
        b.cyl(0.33, 0.5, 0, 1.96, -0.06, {c: [STEEL2, STEEL], n: 14, rx: 0.3})
        b.at(0, 1.72, -0.2, 0, () => {
          b.lathe([[0.33, 0.12], [0.5, -0.16], [0.52, -0.2], [0.47, -0.2], [0.3, 0.06]], 0, 0, 0, {c: ['#c9602a', ORANGE], n: 18, rx: 0.45})
          b.lathe([[0.3, 0.05], [0.001, 0.05]], 0, 0, 0, {c: INK, n: 14, rx: 0.45})
        })
        for (let k = 0; k < 3; k++)
          b.ball(0.15, -0.16 + k * 0.16, 1.5 - 0.07 * (k % 2), -0.3, {c: SET[(k * 3) % 8], detail: 1, s: [0.8, 1.15, 0.7]})
        b.slab([[-0.1, 0], [0.1, 0], [0.14, -0.5], [0.03, -0.42], [-0.12, -0.52]], 0.03, 0.04, 1.46, -0.42, {c: [PINK, ROSE]})
        // a rolling basket under it, full to the brim
        b.lathe([[0.4, 0.18], [0.52, 0.72], [0.54, 0.74], [0.5, 0.74]], 0, 0, -0.3, {c: [WOOD2, WOOD], n: 16})
        for (const h of [0.32, 0.5, 0.72])
          b.ring(0.4 + (0.12 * (h - 0.18)) / 0.54, 0.028, 0, h, -0.3, {c: '#c98f55', rx: PI / 2, n: 16, m: 4})
        for (const s of [-1, 1]) for (const t of [-1, 1]) b.ball(0.07, s * 0.27, 0.09, -0.3 + t * 0.27, {c: INK, detail: 1})
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = 0.1 + 0.3 * rnd(i)
          b.ball(0.2, r * cos(a), 0.76 + 0.12 * (1 - r * 2), -0.3 + r * sin(a), {c: SET[(i * 5) % 8], detail: 1, s: [1.2, 0.6, 1]})
        }
        b.slab([[-0.12, 0], [0.12, 0], [0.2, -0.5], [0.02, -0.42], [-0.16, -0.52]], 0.03, 0.2, 0.8, -0.82, {c: [ROSE, PINK]})
      })
      // three nets on hoops
      ;[
        [34.0, CREAM, ['#fff4da', '#f3d9e8', '#d9efe8']],
        [35.2, '#ff8a4a', ['#ff7583', '#ffd54a', '#ff9a52']],
        [36.4, LILAC, ['#5a7af0', '#8b6fd6', '#2f8a86']],
      ].forEach(([z, c, L], n) =>
        b.at(-69.38, F, z, E_, () => {
          for (const s of [-1, 1]) {
            b.bar([[s * 0.5, 0, 0.12], [s * 0.5, 1.12, 0.12], [s * 0.42, 1.16, -0.1]], 0.03, {c: STEEL2, n: 6})
            b.box(0.07, 0.05, 0.7, s * 0.5, 0.03, -0.05, {c: INK})
          }
          b.ring(0.44, 0.035, 0, 1.12, -0.1, {c, rx: PI / 2, n: 18})
          b.lathe(
            [[0.05, 0.2], [0.27, 0.3], [0.36, 0.6], [0.38, 0.86], [0.42, 1.1]],
            0,
            0,
            -0.1,
            {c: [mix(c, INK, 0.45), mix(c, INK, 0.1)], n: 10},
          )
          for (let k = 0; k < 10; k++) {
            const a = (k * tau) / 10
            b.bar(
              [
                [0.43 * cos(a), 1.1, -0.1 + 0.43 * sin(a)],
                [0.395 * cos(a + 0.3), 0.8, -0.1 + 0.395 * sin(a + 0.3)],
                [0.34 * cos(a), 0.46, -0.1 + 0.34 * sin(a)],
                [0.1 * cos(a + 0.3), 0.2, -0.1 + 0.1 * sin(a + 0.3)],
              ],
              0.011,
              {c: CREAM, n: 3, smooth: false},
            )
          }
          for (let i = 0; i < 7; i++) {
            const a = i * 2.4,
              r = 0.26 * rnd(i + n * 9)
            b.ball(0.17, r * cos(a), 1.12 + 0.09 * rnd(i), -0.1 + r * sin(a), {c: L[i % 3], detail: 1, s: [1.2, 0.6, 1]})
          }
        }),
      )
      // odd sock board: a line for each shape of foot
      b.at(-69.86, 0, 35.3, E_, () => {
        b.box(2.7, 1.02, 0.05, 0, 2.0, 0, {c: ['#23344a', '#2f4a66']})
        for (const h of [1.48, 2.52]) b.box(2.8, 0.08, 0.1, 0, h, -0.01, {c: ORANGE})
        for (const h of [2.24, 1.84])
          b.bar([[-1.28, h, -0.06], [0, h - 0.03, -0.07], [1.28, h, -0.06]], 0.01, {c: CREAM, n: 3})
        for (let i = 0; i < 13; i++) {
          const u = -1.16 + (i % 7) * 0.385 + (i > 6 ? 0.18 : 0),
            h = i > 6 ? 1.82 : 2.22,
            c = SET[(i * 3 + 1) % 8],
            d = mix(c, '#ffffff', 0.6)
          b.at(u, h, -0.08, 0, () => {
            b.box(0.04, 0.06, 0.03, 0, 0.01, -0.01, {c: WOOD})
            if (i % 4 === 2)
              for (const q of [-1, 0, 1])
                b.slab([[-0.03, 0], [0.03, 0], [0.045, -0.2], [-0.045, -0.2]], 0.03, q * 0.06, -0.02, 0, {c, rz: q * 0.35})
            else
              b.slab(
                [[-0.05, 0], [0.05, 0], [0.05, -0.17], [0.14, -0.21], [0.13, -0.27], [-0.05, -0.26]],
                0.03,
                0,
                -0.02,
                0,
                {c: [mix(c, INK, 0.2), c]},
              )
            b.box(0.1, 0.03, 0.035, 0, -0.045, 0, {c: d})
          })
        }
      })
      // soap: three glass jars with taps, a scoop, the shift bell
      b.at(-69.68, F, 38.35, E_, () => {
        b.box(1.5, 0.06, 0.44, 0, 1.12, -0.02, {c: [WOOD2, WOOD]})
        b.box(1.5, 0.06, 0.44, 0, 0.42, -0.02, {c: [WOOD2, WOOD]})
        for (const s of [-1, 1]) b.box(0.06, 1.15, 0.42, s * 0.72, 0.58, -0.02, {c: NAVY})
        ;[[-0.48, '#6ee7e0'], [0, '#ffb0d0'], [0.48, '#ffd54a']].forEach(([u, c]) => {
          b.lathe([[0.17, 0], [0.19, 0.05], [0.19, 0.4], [0.11, 0.52], [0.11, 0.56]], u, 1.15, 0, {c: '#dff6f6', n: 12, glass: true})
          b.lathe([[0.16, 0.02], [0.175, 0.05], [0.175, 0.34], [0.001, 0.35]], u, 1.15, 0, {c: [mix(c, INK, 0.15), c], n: 12})
          b.cyl(0.13, 0.07, u, 1.74, 0, {c: WOOD2, n: 10})
          b.bar([[u, 1.24, -0.18], [u, 1.24, -0.27], [u, 1.18, -0.28]], 0.02, {c: BRASS, n: 5})
        })
        for (let i = 0; i < 4; i++)
          b.chamfer(0.3, 0.34 + 0.05 * (i % 2), 0.3, -0.5 + i * 0.34, 0.64, -0.02, {
            c: [mix(SET[(i * 2) % 8], INK, 0.3), SET[(i * 2) % 8]],
            r: 0.04,
          })
      })
      b.at(-69.8, F, 33.18, E_, () => {
        b.box(0.16, 0.4, 0.05, 0, 1.7, 0, {c: WOOD2})
        b.lathe([[0.13, 0], [0.11, 0.03], [0.07, 0.14], [0.02, 0.17]], 0, 1.5, -0.16, {c: BRASS, n: 12})
        b.bar([[0, 1.86, 0], [0, 1.86, -0.16], [0, 1.68, -0.16]], 0.018, {c: BRASS, n: 5})
        b.bar([[0, 1.5, -0.16], [0.02, 1.28, -0.16]], 0.01, {c: PINK, n: 4})
        b.ball(0.03, 0.02, 1.27, -0.16, {c: PINK})
      })
      // a stool with a cushion somebody sewed from odd socks
      b.at(-67.75, F, 37.75, 0, () => {
        for (let k = 0; k < 3; k++) {
          const a = (k * tau) / 3
          b.bar([[0.2 * cos(a), 0, 0.2 * sin(a)], [0.12 * cos(a), 0.48, 0.12 * sin(a)]], 0.025, {c: WOOD2, n: 5})
        }
        b.lathe([[0.2, 0.46], [0.23, 0.5], [0.22, 0.57], [0.001, 0.6]], 0, 0, 0, {c: [ROSE, PINK], n: 12})
        b.ball(0.03, 0, 0.6, 0, {c: POP})
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'laundirty',
    level,
    x: -69.4,
    y: y + F,
    z: 32.3,
    ang: E_,
    p: {x: 0, y: 2.62, w: 1.15, h: 0.3, z: -0.56},
    bg: ORANGE,
    px: 260,
    draw: (g, W, H) => drawText(g, 'From Wardrobe ↓', W / 2, H * 0.54, H * 0.42, INK, 'center'),
  })
  ;[[34.0, 'Light', CREAM, INK], [35.2, 'Bright', '#ff8a4a', INK], [36.4, 'Dark', LILAC, CREAM]].forEach(([z, t, c, f]) =>
    board({
      key: 'laun' + t,
      level,
      x: -69.38,
      y: y + F,
      z,
      ang: E_,
      p: {x: 0, y: 0.86, w: 0.5, h: 0.17, z: -0.53},
      bg: c,
      px: 300,
      draw: (g, W, H) => drawText(g, t, W / 2, H * 0.54, H * 0.7, f, 'center'),
    }),
  )
  board({
    key: 'launsock',
    level,
    x: -69.86,
    y,
    z: 35.3,
    ang: E_,
    p: {x: 0, y: 2.64, w: 2.3, h: 0.17, z: -0.04},
    bg: ORANGE,
    px: 220,
    draw: (g, W, H) => drawText(g, 'Single socks. Some of us have three feet.', W / 2, H * 0.54, H * 0.62, INK, 'center'),
  })
  // ---- the island: press in the south, folding table behind it
  fit(
    'laun|island',
    b => {
      b.at(-66.4, F, 32.6, PI, () => {
        b.chamfer(1.2, 0.78, 0.76, 0, 0.4, 0, {c: [INK, NAVY], r: 0.05})
        b.box(1.0, 0.05, 0.03, 0, 0.62, 0.385, {c: ORANGE})
        for (let k = 0; k < 3; k++) b.cyl(0.055, 0.04, -0.34 + k * 0.17, 0.42, 0.39, {c: [POP, TEAL, PINK][k], rx: PI / 2, n: 10})
        b.cyl(0.11, 0.03, 0.36, 0.42, 0.39, {c: CREAM, rx: PI / 2, n: 14})
        b.box(0.012, 0.08, 0.02, 0.38, 0.44, 0.41, {c: PINK, rz: -0.5})
        b.chamfer(1.24, 0.1, 0.66, 0, 0.86, 0, {c: [STEEL, CREAM], r: 0.04})
        b.slab([[-0.3, 0], [0.3, 0], [0.24, 0.42], [-0.24, 0.42]], 0.02, 0, 0.925, 0.1, {c: TEAL, rx: -PI / 2})
        b.at(
          0,
          1.02,
          0.34,
          0,
          () => {
            for (const s of [-1, 1])
              b.bar([[s * 0.5, -0.2, 0.05], [s * 0.5, 0.2, 0.05], [s * 0.45, 0.3, -0.05]], 0.035, {c: STEEL2, n: 6})
            b.chamfer(1.14, 0.12, 0.62, 0, 0.42, -0.22, {c: ['#a8502a', ORANGE], r: 0.05, rx: -0.75})
            b.chamfer(1.06, 0.04, 0.56, 0, 0.37, -0.27, {c: PALE, rx: -0.75})
            b.bar([[-0.3, 0.76, -0.52], [0, 0.8, -0.56], [0.3, 0.76, -0.52]], 0.03, {c: INK, n: 6})
          },
          0.8,
        )
      })
      b.at(-66.4, F, 35.3, E_, () => {
        const L = 3.2
        b.chamfer(L, 0.08, 1.24, 0, 0.92, 0, {c: [WOOD2, WOOD], r: 0.03})
        for (let k = 0; k < 4; k++) b.box(L - 0.1, 0.006, 0.01, 0, 0.964, -0.4 + k * 0.27, {c: WOOD2})
        b.box(L - 0.3, 0.05, 1.0, 0, 0.26, 0, {c: WOOD2})
        for (const s of [-1, 1]) for (const t of [-1, 1]) b.chamfer(0.12, 0.88, 0.12, s * 1.48, 0.44, t * 0.5, {c: [INK, NAVY], r: 0.02})
        b.box(L - 0.2, 0.1, 0.04, 0, 0.83, -0.58, {c: NAVY})
        b.box(L - 0.2, 0.1, 0.04, 0, 0.83, 0.58, {c: NAVY})
        // baskets below, stacks on top, a coat half folded, a ruler set in brass
        for (let k = 0; k < 4; k++) {
          const u = -1.1 + k * 0.73
          b.chamfer(0.6, 0.34, 0.8, u, 0.46, 0, {
            c: [[TEAL2, TEAL], [ROSE, PINK], ['#a8742f', POP], ['#5a4a86', LILAC]][k],
            r: 0.05,
            top: [1.06, 1.04],
          })
          b.box(0.66, 0.05, 0.88, u, 0.62, 0, {c: CREAM, bevel: 0.015})
          for (let i = 0; i < 3; i++)
            b.ball(0.16, u - 0.14 + i * 0.14, 0.67, ((i % 2) - 0.5) * 0.4, {c: SET[(k * 3 + i) % 8], detail: 1, s: [1.2, 0.55, 1.3]})
        }
        folded(b, -1.25, 0.96, 0.25, 5, 1, 3)
        folded(b, -0.75, 0.96, 0.28, 3, 1, 11)
        folded(b, -1.22, 0.96, -0.3, 2, 1, 21)
        folded(b, 1.2, 0.96, 0.26, 6, 1, 31)
        folded(b, 0.72, 0.96, 0.3, 4, 1, 43)
        b.box(1.2, 0.012, 0.05, -0.1, 0.966, 0.55, {c: BRASS})
        for (let k = 0; k < 12; k++) b.box(0.008, 0.014, 0.03, -0.65 + k * 0.1, 0.967, 0.55, {c: INK})
        b.chamfer(0.62, 0.03, 0.52, 0.1, 0.98, -0.12, {c: [LILAC, '#b9a4f0'], r: 0.01})
        b.chamfer(0.3, 0.05, 0.5, 0.28, 1.0, -0.12, {c: '#9f86e2', r: 0.02, rz: 0.1})
        b.slab(
          [[-0.2, 0], [0.2, 0], [0.25, -0.36], [0.1, -0.3], [-0.02, -0.38], [-0.24, -0.34]],
          0.025,
          0.06,
          0.965,
          -0.65,
          {c: [LILAC, '#b9a4f0']},
        )
        for (const u of [-0.06, 0.1]) b.ball(0.025, u, 1.0, -0.2, {c: POP, gem: 1})
        b.lathe([[0.06, 0], [0.07, 0.1], [0.06, 0.1], [0.001, 0.02]], -0.42, 0.96, -0.42, {c: CREAM, n: 9})
        b.lathe([[0.1, 0], [0.13, 0.05], [0.001, 0.03]], 1.28, 0.96, -0.35, {c: PINK, n: 10})
        for (let i = 0; i < 5; i++) b.ball(0.025, 1.28 + 0.05 * cos(i * 1.3), 1.01, -0.35 + 0.05 * sin(i * 1.3), {c: SET[i], gem: 1})
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- east: folded sets by name, open to both sides, and the rail that goes up in the lift
  const N = [['Pell', 'Mib', 'Rix', 'Oona'], ['Tamm', 'Quill', 'Zib', 'Arra'], ['Vash', 'Nim', 'Wim', 'Obo']]
  fit(
    'laun|east',
    b => {
      b.at(-63.55, F, 36.75, W_, () => {
        const L = 2.7
        for (let k = 0; k <= 4; k++) b.box(0.06, 2.05, 0.52, -L / 2 + (k * L) / 4, 1.03, 0, {c: [NAVY, BLUE]})
        for (const h of [0.12, 0.72, 1.32, 1.92]) b.box(L + 0.06, 0.05, 0.54, 0, h, 0, {c: [WOOD2, WOOD]})
        b.chamfer(L + 0.2, 0.14, 0.66, 0, 2.1, 0, {c: ORANGE, r: 0.04})
        b.box(L - 0.1, 0.03, 0.05, 0, 2.01, -0.29, {c: WARM, glow: true})
        b.box(L - 0.1, 0.03, 0.05, 0, 2.01, 0.29, {c: WARM, glow: true})
        b.box(L + 0.06, 0.1, 0.54, 0, 0.05, 0, {c: INK})
        for (let r = 0; r < 3; r++)
          for (let k = 0; k < 4; k++) {
            if (r === 1 && k === 2) {
              b.lathe(
                [[0.17, 0], [0.17, 0.03], [0.1, 0.05], [0.11, 0.2], [0.001, 0.21]],
                -L / 2 + ((k + 0.5) * L) / 4,
                1.35 - 0.6,
                0,
                {c: TEAL, n: 10},
              )
              continue
            }
            folded(b, -L / 2 + ((k + 0.5) * L) / 4, 0.15 + r * 0.6, 0, 2 + ((r * 5 + k * 3) % 4), 1.05, r * 17 + k * 7 + 50)
          }
        for (let i = 0; i < 3; i++)
          b.lathe(
            [[0.16, 0], [0.17, 0.02], [0.17, 0.2], [0.18, 0.21], [0.001, 0.24]],
            -0.95 + i * 0.5,
            2.17,
            0,
            {c: [[ROSE, PINK], [TEAL2, TEAL], ['#a8742f', POP]][i], n: 12},
          )
        b.lathe([[0.14, 0], [0.18, 0.12], [0.15, 0.24]], 0.95, 2.17, 0, {c: CREAM, n: 10})
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4
          b.slab(
            [[0, 0], [0.06, 0.16], [0, 0.36], [-0.05, 0.16]],
            0.012,
            0.95 + 0.08 * cos(a),
            2.36,
            0.08 * sin(a),
            {c: ['#2f8a5a', '#86c95d'][i % 2], ry: a, rx: 0.5},
          )
        }
      })
      b.at(-63.5, F, 32.85, W_, () => {
        b.box(1.8, 0.05, 0.5, 0, 0.14, 0, {c: STEEL2})
        for (const s of [-1, 1]) {
          b.bar([[s * 0.86, 0.14, 0], [s * 0.86, 1.86, 0]], 0.03, {c: BRASS, n: 7})
          for (const t of [-1, 1]) b.ball(0.07, s * 0.78, 0.08, t * 0.19, {c: INK, detail: 1})
        }
        b.bar([[-0.86, 1.86, 0], [0.86, 1.86, 0]], 0.03, {c: BRASS, n: 7})
        for (let i = 0; i < 6; i++)
          b.at(-0.64 + i * 0.255, 1.83, 0, E_ + 0.12 * sin(i * 3), () =>
            buildCostume(b, LANDS[['tide', 'orchard', 'dig', 'collect', 'cloud', 'pipe'][i]], i % 3, i),
          )
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  N.forEach((row, r) => {
    for (const [s, a] of [[1, W_], [-1, E_]])
      board({
        key: 'launname' + r + s,
        level,
        x: -63.55,
        y: y + F,
        z: 36.75,
        ang: a,
        p: {x: 0, y: 0.12 + (2 - r) * 0.6, w: 2.7, h: 0.09, z: -0.275},
        bg: NAVY,
        px: 300,
        draw: (g, W, H) =>
          (s > 0 ? row : [...row].reverse()).forEach((t, k) => {
            g.fillStyle = CREAM
            g.fillRect((W * (k + 0.5)) / 4 - W * 0.075, H * 0.1, W * 0.15, H * 0.8)
            drawText(g, t, (W * (k + 0.5)) / 4, H * 0.55, H * 0.7, INK, 'center')
          }),
      })
  })
  for (const [a, z] of [[0, 31.05], [PI, 31.05]])
    board({
      key: 'launsign' + (a ? 1 : 0),
      level,
      x: -66.4,
      y,
      z,
      ang: a,
      p: {x: 0, y: 3.05, w: 2.6, h: 0.42, z: -0.04},
      bg: TEAL2,
      px: 200,
      draw: (g, W, H) => {
        drawText(g, a ? 'Clean goes up' : 'Laundry', W * 0.56, H * 0.54, H * 0.62, CREAM, 'center')
        for (let i = 0; i < 3; i++) {
          g.strokeStyle = ['#9ff3f0', '#ffd54a', '#ff9ab0'][i]
          g.lineWidth = H * 0.07
          g.beginPath()
          g.arc(W * (0.07 + i * 0.055), H * (0.62 - 0.2 * (i % 2)), H * 0.16, 0, tau)
          g.stroke()
        }
      },
    })
  // ---- the costume track under the ceiling: rail, hangers from the beams, a motor
  const TX = -66.4,
    TZ = 35.35,
    HL = 1.55,
    R = 1.45,
    TY = 3.17,
    P2 = 4 * HL + tau * R
  const on = s => {
    s = ((s % P2) + P2) % P2
    if (s < 2 * HL) return [TX + R, TZ - HL + s, 0]
    s -= 2 * HL
    if (s < PI * R) {
      const a = s / R
      return [TX + R * cos(a), TZ + HL + R * sin(a), a]
    }
    s -= PI * R
    if (s < 2 * HL) return [TX - R, TZ + HL - s, PI]
    s -= 2 * HL
    const a = PI + s / R
    return [TX + R * cos(a), TZ - HL + R * sin(a), a]
  }
  fit(
    'laun|track',
    b => {
      const p = k => {
        const [x, z] = on((k * P2) / 40)
        return [x, TY, z]
      }
      b.bar(
        Array.from({length: 40}, (_, k) => p(k)),
        0.035,
        {c: BRASS, n: 6, closed: true, seg: 80},
      )
      b.bar(
        Array.from({length: 40}, (_, k) => {
          const q = p(k)
          return [q[0], TY + 0.12, q[2]]
        }),
        0.02,
        {c: ORANGE, n: 4, closed: true, seg: 60},
      )
      for (let k = 0; k < 8; k++) {
        const [x, , z] = p(k * 5 + 2)
        b.bar([[x, TY, z], [x, 3.85, z]], 0.018, {c: STEEL2, n: 4})
        b.box(0.12, 0.2, 0.12, x, TY + 0.08, z, {c: INK, bevel: 0.02})
      }
      b.chamfer(0.5, 0.34, 0.4, TX, TY + 0.2, TZ - HL - R, {c: [INK, NAVY], r: 0.05})
      b.ball(0.05, TX, TY + 0.16, TZ - HL - R - 0.22, {c: MINT, glow: true})
      for (const x of [-67.6, -65.2])
        b.bar([[x, 3.25, 31.05], [x, 3.85, 31.05]], 0.015, {c: INK, n: 4})
      b.box(2.7, 0.06, 0.08, -66.4, 3.29, 31.05, {c: ORANGE})
      b.box(2.7, 0.06, 0.08, -66.4, 2.81, 31.05, {c: ORANGE})
      for (const z of [34.4, 36.3]) {
        b.bar([[TX, 3.85, z], [TX, 2.62, z]], 0.014, {c: INK, n: 4})
        b.lathe([[0.3, 0], [0.26, 0.1], [0.1, 0.24], [0.05, 0.3]], TX, 2.4, z, {c: [ORANGE, '#a8502a'], n: 14})
        b.lathe([[0.001, -0.06], [0.18, -0.03], [0.24, 0.03]], TX, 2.42, z, {c: WARM, n: 12, glow: true})
      }
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- what moves
  const add = (m, name) => {
      m.name = name
      m.userData.moving = m.userData.plan = true
      m.frustumCulled = false
      ctx.group('movesB').add(m)
      return m
    },
    o = new T.Object3D(),
    q = new T.Color()
  const shape = fn => {
    const b = builder()
    fn(b)
    return b.done(false).solid
  }
  const cloth = (C, seed) =>
    shape(b => {
      for (let i = 0; i < 8; i++) {
        const a = PI * (1.02 + 0.96 * rnd(seed + i)) + 0.0,
          r = 0.2 + 0.17 * rnd(seed + i * 3)
        b.ball(0.15, r * cos(a), r * sin(a), -0.02 + 0.06 * rnd(i), {c: C[i % C.length], detail: 1, s: [1.35, 0.75, 0.55], rz: a})
      }
      for (let i = 0; i < 4; i++) {
        const a = PI * (1.1 + 0.27 * i)
        b.slab(
          [[-0.07, 0], [0.08, 0.02], [0.1, 0.3], [0.02, 0.25], [-0.06, 0.33]],
          0.03,
          0.2 * cos(a),
          0.2 * sin(a),
          -0.1,
          {c: C[(i + 2) % C.length], rz: 0.5 - i * 0.4},
        )
      }
    })
  const wet = add(new T.InstancedMesh(cloth(['#ff7583', '#5a7af0', '#ffd54a', '#8b6fd6', '#fff4da'], 3), solid, 4), 'washer drums'),
    dry = add(new T.InstancedMesh(cloth(['#c94a5e', '#2f8a86', '#fff4da', '#e0893a', '#6b4fb8'], 13), solid, 4), 'dryer drums')
  const nb = 56,
    suds = add(new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({color: '#f2fdff'}), nb), 'suds'),
    nq = 14,
    puff = add(
      new T.InstancedMesh(
        new T.IcosahedronGeometry(1, 1),
        new T.MeshBasicMaterial({color: '#eafffb', transparent: true, opacity: 0.35, depthWrite: false}),
        nq,
      ),
      'press steam',
    )
  const LK = ['tide', 'orchard', 'clock', 'midway', 'market', 'dig'],
    kinds = LK.map((k, i) =>
      add(
        new T.InstancedMesh(
          shape(b => buildCostume(b, LANDS[k], i % 3, i)),
          solid,
          3,
        ),
        'costume track ' + k,
      ),
    ),
    NG = 18
  const wd = doors.filter(d => d.wet),
    dd = doors.filter(d => !d.wet)
  every((t, dt, view) => {
    const c = view?.cam?.position
    if (c && dt && (c.y > 1 || Math.hypot(c.x + 66.5, -c.z - 35) > 34)) return
    const spin = (m, L, v) => {
      L.forEach((d, i) => {
        o.position.copy(V(d.x, y + d.h, MZ - 0.2))
        o.rotation.set(0, 0, 0.7 * (i - 1.5) + (i % 2 ? 1 : -1) * t * v * (1 + 0.13 * i) + 0.18 * sin(t * 2.1 + i))
        o.scale.setScalar(1)
        o.updateMatrix()
        m.setMatrixAt(i, o.matrix)
      })
      m.instanceMatrix.needsUpdate = true
    }
    spin(wet, wd, 1.5)
    spin(dry, dd, 2.3)
    o.rotation.set(0, 0, 0)
    for (let i = 0; i < nb; i++) {
      const d = wd[i % 4],
        u = (t * (0.1 + 0.06 * rnd(i)) + rnd(i * 3)) % 1,
        w = (rnd(i * 7) - 0.5) * 0.8,
        h = -0.42 + u * (0.35 + 0.4 * rnd(i * 5)),
        k = Math.hypot(w, h) > 0.44 ? 0.44 / Math.hypot(w, h) : 1
      o.position.copy(V(d.x + w * k + 0.02 * sin(t * 2 + i), y + d.h + h * k, MZ - 0.285))
      o.scale.setScalar((0.025 + 0.04 * rnd(i * 11)) * (1 - u * u * u) * Math.min(1, u * 7))
      o.updateMatrix()
      suds.setMatrixAt(i, o.matrix)
    }
    suds.instanceMatrix.needsUpdate = true
    const blow = t % 9 < 3.2 ? sin(((t % 9) / 3.2) * PI) : 0
    for (let i = 0; i < nq; i++) {
      const u = (t * 0.45 + i / nq) % 1,
        a = i * 2.4
      o.position.copy(V(-66.4 + (rnd(i) - 0.5) * 1.1 + 0.1 * sin(a + t), y + 0.86 + u * 0.9, 32.6 + 0.35 * cos(a) * (0.4 + u)))
      o.scale.setScalar(Math.max(0.0001, (0.05 + 0.2 * u) * (1 - u) * 2 * Math.min(1, u * 7) * (0.25 + 0.75 * blow)))
      o.updateMatrix()
      puff.setMatrixAt(i, o.matrix)
    }
    puff.instanceMatrix.needsUpdate = true
    for (let i = 0; i < NG; i++) {
      const [x, z, a] = on((i * P2) / NG + t * 0.16)
      o.position.copy(V(x, y + TY - 0.05, z))
      o.rotation.set(0, a + PI / 2 + 0.0, 0.05 * sin(t * 1.7 + i))
      o.scale.setScalar(0.8)
      o.updateMatrix()
      kinds[i % 6].setMatrixAt((i / 6) | 0, o.matrix)
    }
    for (const m of kinds) m.instanceMatrix.needsUpdate = true
  })(0)
}
