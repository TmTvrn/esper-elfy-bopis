// The pack room. Three benches at hand height, each with paper, tape, labels, a scale and a parcel chute; tubes carry the
// finished parcels over the room to the ready shelves beside the gate, where every order has a numbered place.
import {fit} from '../../style/walls.mjs'
import {define, place, mix, PI, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {TUBES} from '../../props/pack-room-tubes.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  PALE = '#c9dde0',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WARM = '#fff0c8',
  WOOD = '#e0a868',
  WOOD2 = '#a8703f',
  KRAFT = '#d2a06a',
  TEAL = '#4cb6b0',
  PINK = '#ff7583',
  GO = '#7dff9a'
// Worker stands on the south side (-z). 5.4 m long, top at .94 m.
define('bench_pack', b => {
  const L = 5.4
  for (const x of [-2.5, -0.85, 0.85, 2.5]) {
    b.chamfer(0.14, 0.86, 0.9, x, 0.45, 0.02, {c: [INK, NAVY], r: 0.03})
    b.box(0.2, 0.05, 1, x, 0.03, 0.02, {c: ORANGE})
  }
  b.chamfer(L, 0.09, 1.08, 0, 0.93, 0, {c: [WOOD2, WOOD], r: 0.03})
  b.box(L - 0.1, 0.02, 0.96, 0, 0.98, 0, {c: WOOD})
  b.chamfer(L + 0.04, 0.07, 0.07, 0, 0.91, -0.54, {c: ORANGE, r: 0.02})
  b.box(L - 0.3, 0.05, 0.8, 0, 0.3, 0.06, {c: STEEL2})
  b.box(1.5, 0.012, 0.62, 0.1, 0.992, -0.12, {c: '#2f6f74'})
  for (let i = 0; i < 9; i++) b.box(0.012, 0.014, 0.6, -0.6 + i * 0.175, 0.995, -0.12, {c: '#7fc9c4'}) // cutting mat with a grid
  // flat cartons on edge under the top, by size
  for (let i = 0; i < 22; i++)
    b.box(0.035, 0.42 + 0.05 * (i % 4), 0.62, -2.32 + i * 0.062, 0.55, 0.05, {
      c: [KRAFT, '#b9854f', '#e6bd86'][i % 3],
      rz: ((i % 5) - 2) * 0.02,
    })
  for (let i = 0; i < 4; i++)
    b.at(0.98 + i * 0.4, 0, 0, 0, () => {
      b.chamfer(0.36, 0.3, 0.6, 0, 0.5, 0, {c: [mix([TEAL, PINK, POP, '#8b6fd6'][i], INK, 0.25), [TEAL, PINK, POP, '#8b6fd6'][i]], r: 0.03})
      b.box(0.18, 0.06, 0.02, 0, 0.52, -0.31, {c: PALE})
    })
  // kraft paper on a yoke, its end pulled over the top
  for (const s of [-1, 1]) b.box(0.05, 0.5, 0.1, -2.05 + s * 0.42, 1.2, 0.28, {c: ORANGE, bevel: 0.015})
  b.cyl(0.2, 0.78, -2.05, 1.36, 0.28, {c: [KRAFT, '#e6bd86'], rz: PI / 2, n: 14})
  b.cyl(0.05, 0.92, -2.05, 1.36, 0.28, {c: INK, rz: PI / 2, n: 8})
  b.box(0.76, 0.012, 0.7, -2.05, 1.0, -0.15, {c: '#e6bd86'})
  b.box(0.76, 0.012, 0.3, -2.05, 1.07, 0.13, {c: '#dcae76', rx: -0.55})
  b.box(0.84, 0.05, 0.05, -2.05, 1.04, -0.02, {c: STEEL})
  // a box half packed: tissue, an oddly shaped toy, flaps open
  b.box(0.62, 0.34, 0.5, 0.1, 1.16, -0.08, {c: [KRAFT, '#e6bd86']})
  b.box(0.54, 0.02, 0.42, 0.1, 1.335, -0.08, {c: '#6d4a2d'})
  for (const [x, z, rz, rx] of [[-0.36, 0, 0.75, 0], [0.36, 0, -0.75, 0]])
    b.box(0.24, 0.015, 0.48, 0.1 + x, 1.41, -0.08, {c: '#e6bd86', rz: -rz})
  b.box(0.6, 0.015, 0.2, 0.1, 1.41, 0.24, {c: '#dcae76', rx: 0.7})
  for (let i = 0; i < 7; i++)
    b.ball(0.1, 0.1 - 0.2 + 0.066 * i, 1.35, -0.08 + 0.09 * sin(i * 2.1), {c: ['#fff4ec', '#ffd9e0', '#f3f0ff'][i % 3], detail: 0})
  b.ball(0.13, 0.14, 1.45, -0.06, {c: TEAL, detail: 1})
  for (const s of [-1, 1])
    b.bar([[0.14 + s * 0.05, 1.54, -0.06], [0.14 + s * 0.12, 1.68, -0.08]], 0.018, {c: POP, n: 5})
  // tape gun, ribbon spools, pens
  b.at(0.75, 0.99, -0.2, 0.5, () => {
    b.cyl(0.09, 0.06, 0, 0.09, 0, {c: POP, rx: PI / 2, n: 12})
    b.cyl(0.045, 0.07, 0, 0.09, 0, {c: INK, rx: PI / 2, n: 8})
    b.box(0.24, 0.05, 0.05, 0.12, 0.06, 0, {c: ORANGE, bevel: 0.01})
    b.box(0.05, 0.15, 0.05, 0.2, 0.0, 0, {c: ORANGE, rz: 0.5})
  })
  // label printer with a ticket coming out, and its scale
  b.chamfer(0.38, 0.3, 0.36, 1.3, 1.13, 0.16, {c: [INK, NAVY], r: 0.05})
  b.box(0.26, 0.02, 0.22, 1.3, 1.1, -0.12, {c: '#ffffff', rx: 0.35})
  b.box(0.22, 0.1, 0.02, 1.3, 1.22, -0.03, {c: '#9eeee4', glow: true})
  b.box(0.05, 0.2, 0.012, 1.38, 1.1, -0.215, {c: PINK})
  b.chamfer(0.46, 0.07, 0.4, -0.95, 1.03, -0.1, {c: STEEL, r: 0.02})
  b.box(0.42, 0.02, 0.36, -0.95, 1.075, -0.1, {c: PALE})
  b.box(0.3, 0.16, 0.04, -0.95, 1.14, 0.16, {c: INK, rx: -0.2})
  b.box(0.22, 0.08, 0.02, -0.95, 1.15, 0.13, {c: GO, glow: true})
  // pegboard back with ribbons, scissors and the next ticket
  for (const x of [-2.6, 2.6]) b.box(0.07, 1.5, 0.07, x, 1.7, 0.46, {c: NAVY})
  b.box(5.2, 0.62, 0.04, 0, 1.62, 0.48, {c: ['#3f6a86', BLUE]})
  b.box(5.26, 0.05, 0.08, 0, 1.95, 0.46, {c: ORANGE})
  b.box(5.26, 0.05, 0.08, 0, 1.3, 0.46, {c: ORANGE})
  for (let i = 0; i < 6; i++) {
    const x = -1.35 + i * 0.24,
      c = [PINK, POP, TEAL, '#8b6fd6', '#86c95d', '#ff9a52'][i]
    b.cyl(0.1, 0.08, x, 1.72, 0.4, {c, rx: PI / 2, n: 10})
    b.cyl(0.035, 0.09, x, 1.72, 0.4, {c: PALE, rx: PI / 2, n: 6})
    b.box(0.035, 0.2, 0.012, x + 0.09, 1.6, 0.37, {c})
  }
  for (const s of [-1, 1]) {
    b.ring(0.05, 0.014, 0.45 + s * 0.055, 1.5, 0.42, {c: ORANGE, n: 8, m: 4})
    b.box(0.03, 0.24, 0.015, 0.45 - s * 0.03, 1.68, 0.42, {c: STEEL, rz: s * 0.16})
  }
  b.box(0.7, 0.44, 0.05, 1.3, 1.66, 0.43, {c: INK, bevel: 0.03})
  // on the back of the board: sheets of wrapping paper, one for every land, for the bench behind
  for (let i = 0; i < 9; i++) {
    const c = ['#c4633f', '#2fb8b0', '#8b6fd6', '#ffd54a', '#d44bb0', '#5fb88c', '#f3e2bd', '#d2563f', '#5d7f9a'][i],
      x = -2.2 + i * 0.55
    b.box(0.42, 0.5, 0.02, x, 1.6, 0.515, {c: [mix(c, INK, 0.2), c]})
    b.box(0.44, 0.03, 0.05, x, 1.87, 0.52, {c: ORANGE})
    for (let k = 0; k < 3; k++) b.box(0.42, 0.035, 0.024, x, 1.45 + k * 0.14, 0.518, {c: mix(c, '#ffffff', 0.35), rz: 0.18})
  }
  // parcel chute: a round mouth with a sprung flap at the right end
  b.chamfer(0.86, 0.94, 0.62, 2.2, 1.44, 0.18, {c: [NAVY, BLUE], r: 0.08})
  b.cyl(0.33, 0.08, 2.2, 1.44, -0.14, {c: ORANGE, rx: PI / 2, n: 14})
  b.cyl(0.27, 0.1, 2.2, 1.44, -0.145, {c: INK, rx: PI / 2, n: 14})
  for (let i = 0; i < 5; i++) b.box(0.09, 0.44, 0.02, 2.0 + i * 0.1, 1.42, -0.2, {c: '#2f9aa0', rz: (i - 2) * 0.05})
  for (let i = 0; i < 8; i++)
    b.ball(0.022, 2.2 + 0.3 * cos((i * PI) / 4), 1.44 + 0.3 * sin((i * PI) / 4), -0.19, {c: WARM, glow: true, gem: 1})
  for (let i = 0; i < 4; i++) b.cyl(0.03, 0.5, 2.2, 1.02, -0.48 + i * 0.09, {c: STEEL, rz: PI / 2, n: 6})
  // the lamp over the bench: the brightest thing in the crew wing
  b.chamfer(5.0, 0.13, 0.5, 0, 2.52, 0.05, {c: [NAVY, ORANGE], r: 0.05, top: [1, 0.5]})
  b.box(4.8, 0.03, 0.3, 0, 2.45, 0.05, {c: '#ffe9b8', glow: true})
  for (const x of [-2.6, 2.6])
    b.bar([[x, 2.4, 0.46], [x * 0.95, 2.52, 0.2]], 0.03, {c: NAVY, n: 5})
})
// Ready shelf: four columns, three rows, a tote in most places; front south.
define('ready_shelf', b => {
  const W = 2.7
  b.chamfer(W, 0.16, 0.66, 0, 0.08, 0, {c: INK, r: 0.03})
  for (const x of [-1.32, -0.66, 0, 0.66, 1.32]) b.box(0.07, 2.1, 0.62, x, 1.1, 0, {c: [NAVY, BLUE]})
  for (const y of [0.2, 0.84, 1.48, 2.12]) {
    b.box(W, 0.05, 0.62, 0, y, 0, {c: WOOD})
    b.box(W, 0.09, 0.03, 0, y - 0.01, -0.32, {c: ORANGE})
  }
  b.box(W, 2.1, 0.04, 0, 1.1, 0.3, {c: '#2a3a4e'})
  b.chamfer(W + 0.14, 0.2, 0.74, 0, 2.26, 0, {c: ORANGE, r: 0.06})
  b.box(W - 0.3, 0.03, 0.08, 0, 2.15, -0.34, {c: '#ffe9b8', glow: true})
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 4; k++) {
      if ((r * 4 + k) % 6 === 4) continue
      const c = ['#ffb845', '#8fdcff', '#8b6fd6', '#4cb6b0'][(k + r) % 4],
        x = -0.99 + k * 0.66,
        y = 0.24 + r * 0.64
      b.chamfer(0.52, 0.32, 0.48, x, y + 0.17, -0.02, {c: [mix(c, INK, 0.35), c], r: 0.03})
      b.box(0.55, 0.04, 0.51, x, y + 0.32, -0.02, {c: mix(c, '#ffffff', 0.25)})
      b.box(0.2, 0.12, 0.18, x - 0.08, y + 0.4, 0, {c: KRAFT, ry: 0.3})
      if ((r + k) % 2) b.ball(0.08, x + 0.12, y + 0.4, -0.04, {c: PINK, gem: 1})
      b.box(0.16, 0.05, 0.02, x, y + 0.2, -0.27, {c: INK})
    }
})

export function buildPackRoom({level = '0', y = 0}) {
  const at = (name, x, z, a) => place(name, level, x, y, z, a)
  // worker faces south at the first two; the third backs onto the second aisle
  at('bench_pack', -61, 10.2, PI)
  at('bench_pack', -61, 14.9, PI)
  at('bench_pack', -61, 18.05, 0)
  for (const [z, a, t] of [[10.2, PI, ['4471', '2 of 3']], [14.9, PI, ['4468', 'pack']], [18.05, 0, ['4470', 'gift']]])
    board({
      key: 'tick' + t[0],
      level,
      x: -61,
      y,
      z,
      ang: a,
      p: {x: 1.3, y: 1.66, w: 0.6, h: 0.34, z: 0.395},
      bg: '#0f2233',
      px: 420,
      draw: (g, W, H, L) => {
        L(g, t[0], W * 0.06, H * 0.34, H * 0.34, W * 0.85, '#7ef3ff', '#0f2233', '#0f2233', 'left')
        L(g, t[1], W * 0.06, H * 0.76, H * 0.2, W * 0.85, '#ffd54a', '#0f2233', '#0f2233', 'left')
      },
    })
  at('ready_shelf', -65.0, 15.7, PI / 2)
  at('ready_shelf', -65.0, 18.55, PI / 2)
  for (const [z, n0] of [[15.7, 4452], [18.55, 4464]])
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 4; k++)
        board({
          key: 'rdy' + (n0 + r * 4 + k),
          level,
          x: -65.0,
          y,
          z,
          ang: PI / 2,
          p: {x: -0.99 + k * 0.66, y: 0.835 + r * 0.64, w: 0.34, h: 0.085, z: -0.338},
          bg: INK,
          px: 420,
          draw: (g, W, H, L) => L(g, String(n0 + r * 4 + k), W / 2, H / 2, H * 0.6, W * 0.9, '#fff4da', INK, INK),
        })
  // numbers over the three temperature racks, one for each column
  ;[[1, 4480], [9, 4486], [17, 4492]].forEach(([z, n0]) => {
    for (let i = 0; i < 6; i++)
      board({
        key: 'cub' + (n0 + i),
        level,
        x: -55.8,
        y,
        z: z + 0.55 + i * 1.1,
        ang: -PI / 2,
        p: {x: 0, y: 1.88, w: 0.5, h: 0.15, z: -0.03},
        bg: INK,
        px: 300,
        draw: (g, W, H, L) => L(g, String(n0 + i), W / 2, H / 2, H * 0.62, W * 0.9, '#fff4da', INK, INK),
      })
  })
  fit(
    'pack|tubes',
    b => {
      // the parcel tubes: up from each chute, along the ceiling, down behind the ready shelves
      for (const path of TUBES) {
        b.bar(path, 0.24, {c: '#2fd0d6', glass: true, smooth: false, n: 10})
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1],
            c = path[i],
            L = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
            n = Math.max(1, Math.round(L / 2))
          for (let k = 0; k <= n; k++) {
            const t = k / n,
              p = a.map((v, j) => v + (c[j] - v) * t),
              up = Math.abs(c[1] - a[1]) > 0.1,
              ew = Math.abs(c[0] - a[0]) > 0.1
            b.ring(0.26, 0.05, ...p, {c: ORANGE, n: 8, m: 3, rx: up ? PI / 2 : 0, ry: !up && ew ? PI / 2 : 0})
            if (k < n && (k + i) % 2 === 0)
              b.box(0.26, 0.2, 0.26, ...a.map((v, j) => v + (c[j] - v) * (t + 0.5 / n)), {c: [KRAFT, PINK, TEAL][(k + i) % 3], ry: 0.3})
          }
        }
      }
      // the check stand, right beside the gate: read the bay number once more before the order leaves
      b.at(-64.35, 0, 8.95, PI / 2, () => {
        b.chamfer(0.5, 0.95, 0.5, 0, 0.48, 0, {c: [NAVY, BLUE], r: 0.06})
        b.chamfer(0.56, 0.06, 0.56, 0, 0.97, 0, {c: ORANGE, r: 0.02})
        b.box(0.42, 0.3, 0.06, 0, 1.25, 0.12, {c: INK, rx: -0.25, bevel: 0.02})
        b.box(0.35, 0.22, 0.02, 0, 1.25, 0.08, {c: '#9eeee4', glow: true, rx: -0.25})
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
  stations({level, y})
}
// The four steps, left to right as you come in from the clock: one long beam with a panel each, and the same number, colour
// and lamp again over the place itself and on its floor.
const STEPS = [
  ['1', 'Stage', '#ffb52e', -56.6, -57.2, 13],
  ['2', 'Pack', '#ff7f9f', -59.35, -61, 12.55],
  ['3', 'Check', '#5fe0ff', -62.1, -64.1, 8.6],
  ['4', 'Hand off', '#7dff9a', -64.75, -64.55, 11.75],
]

function stations({level, y}) {
  const Z = 21.2,
    H = 3.2
  fit(
    'pack|beam',
    b => {
      b.box(11.3, 0.16, 0.2, -60.7, H + 0.58, Z, {c: [NAVY, BLUE], bevel: 0.04})
      for (const x of [-65.7, -61.4, -57.4]) b.cyl(0.03, 0.9, x, H + 1.1, Z, {c: INK, n: 5})
      STEPS.forEach(([, , c, x], i) => {
        const w = i > 2 ? 2.05 : 2.5
        b.slab(
          [[-w / 2, -0.42], [w / 2 - 0.18, -0.42], [w / 2, 0], [w / 2 - 0.18, 0.42], [-w / 2, 0.42]].map(([u, v]) => [-u, v]),
          0.12,
          x,
          H,
          Z,
          {c: [INK, NAVY]},
        )
        b.box(w - 0.24, 0.05, 0.18, x, H - 0.47, Z, {c, glow: true})
        for (const s of [-1, 1]) b.box(0.07, 0.2, 0.07, x + s * w * 0.35, H + 0.47, Z, {c: ORANGE})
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
  STEPS.forEach(([n, t, c, x, sx, sz], i) => {
    const w = i > 2 ? 1.75 : 2.15,
      draw = (g, W, H, L) => {
        g.fillStyle = c
        g.beginPath()
        g.arc(H * 0.5, H / 2, H * 0.45, 0, 7)
        g.fill()
        L(g, n, H * 0.5, H / 2, H * 0.68, H * 0.7, INK, c, c)
        L(g, t, H * 1.08, H / 2, H * 0.46, W - H * 1.15, '#fff4da', '#1c1826', '#1c1826', 'left')
      }
    // read from the north door, and from the bays on the way back in
    for (const a of [PI, 0])
      board({
        key: 'step' + n + (a ? 'n' : 's'),
        level,
        x,
        y: y + H,
        z: Z,
        ang: a,
        p: {x: a ? 0.06 : -0.06, y: 0, w, h: 0.68, z: -0.068},
        px: 200,
        bg: '#1c1826',
        draw,
      })
    fit(
      'pack|lamp' + n,
      b => {
        b.cyl(0.022, 1.0, 0, 0.8, 0, {c: INK, n: 5})
        b.lathe([[0.07, 0.36], [0.2, 0.3], [0.4, 0.05], [0.46, 0]], 0, 0, 0, {c, n: 14})
        b.lathe([[0.07, 0.36], [0.2, 0.3], [0.4, 0.05], [0.46, 0]], 0, -0.012, 0, {c: mix(c, INK, 0.3), n: 14})
        b.cyl(0.36, 0.05, 0, 0.02, 0, {c: mix(c, '#ffffff', 0.35), glow: true, n: 12})
        b.ring(0.46, 0.03, 0, 0, 0, {c, glow: true, rx: PI / 2, n: 16, m: 4})
      },
      'crew',
      level,
      sx,
      y + 3.15,
      sz,
      0,
      false,
    )
    const fx = [-57.9, -61, -63.6, -63.1][i],
      fz = [15.6, 12.55, 8.0, 11.75][i],
      r = i === 2 ? 0.5 : 0.72
    fit(
      'pack|disc' + n,
      b => {
        b.cyl(r, 0.008, 0, 0.004, 0, {c: INK, n: 24})
        b.ring(r * 0.92, 0.03, 0, 0.006, 0, {c, rx: PI / 2, n: 24, m: 3})
      },
      'crew',
      level,
      fx,
      y + 0.035,
      fz,
      0,
      false,
    )
    floorDigit(level, fx, y + 0.052, fz, n, c, r)
  })
}
// a number painted on the floor, its foot towards the north door
const DIGIT = {
  1: [[0, 0.62, 0, -0.62, 0.2], [-0.2, 0.42, 0.02, 0.62, 0.16]],
  2: [
    [-0.32, 0.6, 0.3, 0.6, 0.2],
    [0.3, 0.6, 0.3, 0.02, 0.2],
    [-0.32, 0.02, 0.3, 0.02, 0.2],
    [-0.32, 0.02, -0.32, -0.6, 0.2],
    [-0.32, -0.6, 0.34, -0.6, 0.2],
  ],
  3: [[-0.32, 0.6, 0.3, 0.6, 0.2], [0.3, 0.6, 0.3, -0.6, 0.2], [-0.18, 0.02, 0.3, 0.02, 0.2], [-0.32, -0.6, 0.3, -0.6, 0.2]],
  4: [[-0.32, 0.62, -0.32, -0.05, 0.2], [-0.32, -0.05, 0.36, -0.05, 0.2], [0.2, 0.62, 0.2, -0.64, 0.2]],
}

function floorDigit(level, x, y, z, n, c, r) {
  fit(
    'pack|dig' + n,
    b => {
      for (const [u, v, p, q, w] of DIGIT[n]) {
        const L = Math.hypot(p - u, q - v) + w
        b.box(L * r, 0.008, w * r, ((u + p) / 2) * r, 0, ((v + q) / 2) * r, {c, ry: Math.atan2(q - v, p - u)})
      }
    },
    'crew',
    level,
    x,
    y,
    z,
    PI,
    false,
  )
}
