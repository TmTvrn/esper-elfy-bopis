// Street furniture of Clockwork Garden: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_clock' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, moon, valance, ch, disc, steps, band, hull, leaf, sprig, openings, rail2, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== CLOCKWORK GARDEN: crescents, gears, keys, springs, long leaves */
{
  const L = LANDS.clock,
    [g0, g1, g2] = L.wall,
    [br, brd] = L.metal,
    [sea, sead] = L.seat,
    [lf, lf2, bl] = L.leaf,
    glassA = '#cfe9c8',
    glassB = L.pop
  const gear = (b, R, n, depth, x, y, z, c, o = {}) => {
    const p = []
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        s = tau / n
      for (const [f, r] of [[0, 0.8], [0.28, 1], [0.62, 1]])
        p.push([cos(a + s * f) * R * r, sin(a + s * f) * R * r])
    }
    b.slab(p, depth, x, y, z, {c, ...o})
  }
  // wind-up key: stem pointing east with two round lobes
  const key = (b, x, y, z, s, c, o = {}) =>
    b.at(x, y, z, o.ry || 0, () => {
      b.cyl(0.025 * s, 0.14 * s, 0.07 * s, 0, 0, {c, rz: PI / 2, n: 6})
      for (const d of [1, -1]) b.ring(0.07 * s, 0.024 * s, 0.16 * s, d * 0.082 * s, 0, {c, m: 3, n: 7})
      b.box(0.07 * s, 0.07 * s, 0.05 * s, 0.145 * s, 0, 0, {c})
    })
  const coil = (b, x, y0, y1, z, R, turns, r, c, n = 8) => {
    const p = []
    for (let i = 0; i <= turns * n; i++) {
      const a = (tau * i) / n
      p.push([x + cos(a) * R, y0 + ((y1 - y0) * i) / (turns * n), z + sin(a) * R])
    }
    b.bar(p, r, {c, n: 4, smooth: false})
  }
  define('bin_clock', b => {
    for (const x of [-0.6, 0.6]) {
      gear(b, 0.13, 6, 0.1, x, 0.12, -0.17, brd)
      b.box(0.12, 0.2, 0.1, x, 0.1, 0.17, {c: brd})
    }
    ch(b, 1.4, 0.08, 0.5, 0, 0.2, 0, 0.025, {c: br})
    b.slab([[-0.7, 0], [0.7, 0], [0.7, 0.86], [0.45, 0.98], [0, 1.03], [-0.45, 0.98], [-0.7, 0.86]], 0.44, 0, 0.23, 0, {c: g0})
    b.slab([[-0.63, 0.06], [0.63, 0.06], [0.63, 0.47], [-0.63, 0.47]], 0.03, 0, 0.23, -0.222, {c: g1})
    for (const x of [-0.21, 0.21]) b.box(0.03, 0.41, 0.05, x, 0.49, -0.23, {c: br})
    openings(b, 0.93, -0.222, br)
    b.bar(
      [[-0.72, 1.09, -0.19], [-0.45, 1.22, -0.19], [0, 1.27, -0.19], [0.45, 1.22, -0.19], [0.72, 1.09, -0.19]],
      0.032,
      {c: br, seg: 14, n: 5},
    )
    b.bar(
      [[-0.72, 1.09, 0.19], [-0.45, 1.22, 0.19], [0, 1.27, 0.19], [0.45, 1.22, 0.19], [0.72, 1.09, 0.19]],
      0.032,
      {c: br, seg: 14, n: 5},
    )
    gear(b, 0.11, 7, 0.05, 0, 0.48, -0.245, br)
    disc(b, 0.04, 0.07, 0, 0.48, -0.25, {c: g2}, 8)
    key(b, 0.69, 0.62, 0, 0.7, br)
  })
  define('bin1_clock', b => {
    b.lathe([[0.27, 0], [0.27, 0.07], [0.2, 0.075]], 0, 0, 0, {c: brd, n: 10})
    b.lathe([[0.2, 0.06], [0.25, 0.12], [0.25, 0.58], [0.21, 0.63]], 0, 0, 0, {c: [g0, g1], n: 12})
    for (const y of [0.16, 0.52]) band(b, 0.25, y, br, 0.024, 10)
    coil(b, 0, 0.63, 0.78, 0, 0.16, 2, 0.02, br, 7)
    b.cyl(0.09, 0.16, 0, 0.71, 0, {c: HOLE, n: 8})
    b.lathe([[0.14, 0.8], [0.24, 0.79], [0.26, 0.83], [0.18, 0.93], [0.09, 0.95], [0.08, 0.9]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.085, 0.91], [0, 0.905]], 0, 0, 0, {c: HOLE, n: 12})
    key(b, 0.23, 0.38, 0, 0.65, br)
  })
  define('bench_clock', b => {
    for (const x of [-0.85, 0.85]) {
      gear(b, 0.19, 8, 0.1, x, 0.19, -0.16, brd)
      b.box(0.12, 0.32, 0.1, x, 0.16, 0.2, {c: brd})
      disc(b, 0.05, 0.13, x, 0.19, -0.16, {c: br}, 6)
    }
    ch(b, 2.14, 0.09, 0.56, 0, 0.345, 0, 0.025, {c: br})
    ch(b, 2.06, 0.08, 0.54, 0, 0.425, -0.02, 0.035, {c: sea})
    // back of long curved leaves fanning from the middle
    const blade = (x, h, lean, c, z) =>
      b.slab(
        [[-0.07, 0], [0.07, 0], [0.11 + lean * 0.5, h * 0.55], [lean * 1.35, h], [-0.09 + lean * 0.45, h * 0.5]],
        0.05,
        x,
        0.47,
        z,
        {c, rx: -0.12, bevel: 0.008},
      )
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) / 4
      blade(u * 0.86, 0.44 - Math.abs(u) * 0.1, u * 0.12, i % 2 ? g1 : g2, 0.23 + (i % 2) * 0.012)
    }
    b.bar([[-1.02, 0.74, 0.27], [-0.5, 0.87, 0.3], [0, 0.91, 0.31], [0.5, 0.87, 0.3], [1.02, 0.74, 0.27]], 0.03, {c: br, seg: 16, n: 5})
    for (const x of [-1.02, 1.02]) b.cyl(0.028, 0.4, x, 0.56, 0.27, {c: br, n: 6})
    b.box(0.07, 0.3, 0.07, -1.06, 0.5, -0.18, {c: brd})
    b.box(0.07, 0.3, 0.07, -1.06, 0.5, 0.2, {c: brd})
    ch(b, 0.11, 0.055, 0.52, -1.06, 0.66, 0, 0.02, {c: br})
    b.slab(moon(0.19, 0.09, 8), 0.07, -1.04, 0.67, -0.25, {c: br, rz: -0.35})
  })
  define('perch_clock', b => {
    b.lathe([[0.21, 0], [0.2, 0.05], [0.06, 0.08], [0.05, 0.3]], 0, 0, 0, {c: brd, n: 8})
    coil(b, 0, 0.1, 0.31, 0, 0.11, 2, 0.024, br, 7)
    gear(b, 0.25, 8, 0.06, 0, 0.36, 0, br, {rx: PI / 2})
    b.lathe([[0.21, 0.38], [0.19, 0.44], [0, 0.46]], 0, 0, 0, {c: sea, n: 10})
  })
  define('lamp_clock', b => {
    gear(b, 0.22, 10, 0.08, 0, 0.04, 0, brd, {rx: PI / 2})
    b.lathe([[0.16, 0.07], [0.1, 0.16], [0.07, 0.42], [0.09, 0.47], [0.05, 0.52]], 0, 0, 0, {c: br, n: 8})
    b.bar(
      [[0, 0.5, 0], [0, 1.6, 0], [-0.03, 2.5, 0], [-0.04, 3, 0]],
      t => 0.052 - 0.018 * t,
      {c: br, n: 6, seg: 10},
    )
    for (const [y, s] of [[1.05, 1], [1.45, -1]])
      leaf(b, [0, y, 0], [s * 0.24, y + 0.42, 0], 0.07, lf2, 0.02)
    gear(b, 0.1, 8, 0.07, 0, 1.75, 0, brd)
    b.slab(moon(0.33, 0.14, 10), 0.07, 0.06, 2.99, 0, {c: br, bevel: 0.012})
    shade(b, 0.13, 2.97, 0, [[0.19, -0.17], [0.15, 0.02], [0.05, 0.17]], [g1, br], L.glow, {n: 10, up: 0.06, r: 0.07})
    b.ring(0.19, 0.014, 0.13, 2.8, 0, {c: br, rx: PI / 2, m: 3, n: 10})
    b.cyl(0.012, 0.12, 0.13, 3.2, 0, {c: br, n: 4})
    b.ball(0.035, 0.13, 2.79, 0, {c: br, gem: true})
    b.ball(0.04, 0.06, 3.34, 0, {c: br, gem: true})
  })
  define(
    'pendant_clock',
    b => {
      gear(b, 0.13, 8, 0.04, 0, -0.02, 0, brd, {rx: PI / 2})
      for (let i = 0; i < 3; i++) b.ring(0.06, 0.014, 0, -0.12 - i * 0.15, 0, {c: br, ry: ((i % 2) * PI) / 2, m: 3, n: 7, s: [0.7, 1.4, 1]})
      gear(b, 0.2, 8, 0.05, 0, -0.57, 0, br, {rx: PI / 2})
      b.cyl(0.05, 0.12, 0, -0.66, 0, {c: br, n: 8})
      b.around(8, i => {
        const c = i % 2 ? glassA : L.glow,
          a = tau / 16
        hull(
          b,
          [
            [[0, -0.66, 0], [sin(a) * 0.26, -0.82, cos(a) * 0.26], [-sin(a) * 0.26, -0.82, cos(a) * 0.26]],
            [[sin(a) * 0.26, -0.82, cos(a) * 0.26], [0, -1.08, 0.4], [-sin(a) * 0.26, -0.82, cos(a) * 0.26]],
            [[sin(a) * 0.26, -0.82, cos(a) * 0.26], [sin(a) * 0.3, -1, cos(a) * 0.3], [0, -1.08, 0.4]],
            [[-sin(a) * 0.26, -0.82, cos(a) * 0.26], [0, -1.08, 0.4], [-sin(a) * 0.3, -1, cos(a) * 0.3]],
            [[0, -0.66, 0], [0, -1, 0], [sin(a) * 0.26, -0.82, cos(a) * 0.26]],
            [[0, -0.66, 0], [-sin(a) * 0.26, -0.82, cos(a) * 0.26], [0, -1, 0]],
            [[0, -1, 0], [0, -1.08, 0.4], [sin(a) * 0.3, -1, cos(a) * 0.3]],
            [[0, -1, 0], [-sin(a) * 0.3, -1, cos(a) * 0.3], [0, -1.08, 0.4]],
          ],
          {c, glow: true},
        )
        b.bar(
          [[0, -0.64, 0.03], [sin(a) * 0.27, -0.815, cos(a) * 0.27], [sin(a) * 0.31, -1.01, cos(a) * 0.31]],
          0.011,
          {c: br, smooth: false, n: 3},
        )
      })
      b.ball(0.09, 0, -1.14, 0, {c: L.glow, glow: true, detail: 0})
      b.lathe([[0, -1.3], [0.035, -1.23], [0, -1.2]], 0, 0, 0, {c: br, n: 6})
    },
    {ground: false},
  )
  define(
    'sconce_clock',
    b => {
      gear(b, 0.13, 7, 0.04, 0, 0, -0.02, brd)
      b.cyl(0.022, 0.18, 0, -0.02, -0.12, {c: br, rx: PI / 2, n: 6})
      b.slab(moon(0.19, 0.09, 8), 0.04, 0, 0, -0.2, {c: br, rz: PI / 2, bevel: 0.006})
      shade(b, 0, 0, -0.22, [[0.13, -0.14], [0.1, 0.02], [0.03, 0.11]], [g1, br], L.glow, {up: 0.03, r: 0.05})
      b.ball(0.028, 0, 0.13, -0.22, {c: br, gem: true})
    },
    {ground: false},
  )
  define('planter_clock', b => {
    for (const x of [-0.72, 0.72]) {
      gear(b, 0.1, 6, 0.09, x, 0.09, -0.24, brd)
      b.box(0.1, 0.16, 0.09, x, 0.08, 0.24, {c: brd})
    }
    ch(b, 1.74, 0.38, 0.62, 0, 0.34, 0, 0.05, {c: g0})
    ch(b, 1.8, 0.07, 0.7, 0, 0.54, 0, 0.025, {c: br})
    b.box(1.64, 0.02, 0.54, 0, 0.575, 0, {c: '#21160f'})
    for (const x of [-0.52, 0, 0.52]) {
      b.ring(0.17, 0.018, x, 0.2, -0.32, {c: br, m: 3, n: 10, arc: PI})
      b.box(0.026, 0.24, 0.026, x, 0.3, -0.32, {c: br})
      b.box(0.3, 0.026, 0.026, x, 0.19, -0.32, {c: br})
    }
    const blade = (x, z, tx, h, c) => leaf(b, [x, 0.56, z], [tx, h, z - 0.05], 0.14, c, 0.22, 0.025)
    for (const [x, h] of [[-0.5, 1.28], [0.08, 1.5], [0.55, 1.18]]) {
      blade(x, 0, x - 0.3, h - 0.2, lf)
      blade(x, 0.08, x + 0.3, h - 0.12, lf2)
      blade(x, -0.1, x + 0.05, h - 0.36, g2)
      blade(x, 0.14, x - 0.06, h, lf)
      blade(x, -0.16, x - 0.26, 0.78, lf2)
      blade(x, -0.16, x + 0.28, 0.74, lf)
    }
    for (const x of [-0.62, -0.2, 0.24, 0.66]) sprig(b, x, 0.57, 0.02, 5, 0.26, 0.16, x > 0 ? lf : lf2, 0.09, x * 4)
    for (const [x, y] of [[-0.32, 1], [0.34, 1.14], [0.7, 0.84]]) {
      coil(b, x, 0.56, y - 0.06, -0.14, 0.028, 2, 0.012, br, 5)
      gear(b, 0.09, 7, 0.04, x, y, -0.14, bl)
      b.box(0.04, 0.04, 0.06, x, y, -0.14, {c: br, rz: PI / 4})
    }
  })
  define('tree_clock', b => {
    b.lathe([[0.66, 0], [0.72, 0.08], [0.64, 0.14], [0.62, 0.36], [0.68, 0.4]], 0, 0, 0, {c: [g0, g1], n: 16})
    b.lathe([[0.68, 0.39], [0.75, 0.42], [0.74, 0.47], [0.6, 0.48], [0.55, 0.38]], 0, 0, 0, {c: br, n: 16})
    b.lathe([[0.56, 0.39], [0, 0.45]], 0, 0, 0, {c: '#21160f', n: 12})
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8
      leaf(b, [0, 0.44, 0], [sin(a) * 0.52, 0.62 + (i % 2) * 0.18, cos(a) * 0.52], 0.09, i % 2 ? lf : lf2, 0.18, 0.02)
    }
    b.cyl(0.11, 1.7, 0, 1.3, 0, {c: brd, r2: 0.075, n: 8})
    coil(b, 0, 0.5, 1.9, 0, 0.13, 4, 0.026, br, 8)
    gear(b, 0.2, 10, 0.1, 0, 2.15, 0, br)
    // a great crescent holding a wheel, crowned with long leaves
    b.slab(moon(0.82, 0.3, 14), 0.14, 0, 2.98, 0, {c: br, rz: PI * 0.28, bevel: 0.02})
    b.slab(moon(0.74, 0.13, 12), 0.18, 0, 2.98, 0, {c: L.wall[2], rz: PI * 0.28})
    gear(b, 0.34, 12, 0.07, 0.14, 3.05, 0, brd)
    b.ring(0.2, 0.035, 0.14, 3.05, -0.04, {c: br, m: 4, n: 14})
    b.ball(0.11, 0.14, 3.05, -0.06, {c: L.glow, glow: true, detail: 1})
    for (let i = 0; i < 4; i++) b.box(0.42, 0.035, 0.03, 0.14, 3.05, -0.045, {c: br, rz: (i * PI) / 4})
    for (const [tx, ty, tz, c] of [
      [-1, 2.6, 0.1, lf],
      [1.05, 2.75, -0.1, lf2],
      [-0.85, 3.55, 0, lf2],
      [0.95, 3.62, 0.1, lf],
      [0.25, 3.95, 0, lf2],
      [-0.3, 3.8, -0.1, lf],
    ])
      leaf(b, [tx * 0.12, 2.3 + (ty - 2.6) * 0.2, 0.1], [tx, ty, 0.1 + tz], 0.13, c, 0.25, 0.025)
    for (const [x, y] of [[-0.62, 2.35], [0.7, 2.42]]) {
      b.cyl(0.007, 0.26, x, y + 0.13, -0.02, {c: br, n: 4, open: true})
      b.ball(0.07, x, y - 0.03, -0.02, {c: bl, detail: 0})
    }
    key(b, 0.09, 1.45, 0, 1.6, br)
  })
  const panel = b => {
    b.box(2, 0.09, 0.09, 0, 0.045, 0, {c: brd})
    b.box(1.94, 0.86, 0.04, 0.02, 0.5, 0, {c: g0})
    for (let i = 0; i < 3; i++) {
      const x = -0.62 + i * 0.64
      b.bar(
        [[x - 0.25, 0.66, -0.03], [x - 0.18, 0.82, -0.03], [x, 0.89, -0.03], [x + 0.18, 0.82, -0.03], [x + 0.25, 0.66, -0.03]],
        0.022,
        {c: br, smooth: false},
      )
      for (const d of [-0.25, 0.25]) b.box(0.04, 0.54, 0.07, x + d, 0.39, 0, {c: br})
      if (i == 1) gear(b, 0.13, 7, 0.07, x, 0.58, 0, br)
      else disc(b, 0.08, 0.07, x, 0.58, 0, {c: br}, 6)
    }
    b.box(1.94, 0.06, 0.07, 0.02, 0.96, 0, {c: g2})
    rail2(b, 1.065, br, 0.04)
  }
  const post = (b, x) => {
    b.lathe([[0.09, 0], [0.08, 0.05], [0, 0.06]], x, 0, 0, {c: brd, n: 6})
    b.box(0.09, 1.03, 0.09, x, 0.54, 0, {c: br})
    b.ball(0.06, x, 1.12, 0, {c: L.pop, detail: 0})
  }
  define('rail_clock', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_clock', b => {
    post(b, 0)
  })
  define('queue_clock', b => {
    b.lathe([[0.17, 0], [0.16, 0.05], [0, 0.07]], 0, 0, 0, {c: brd, n: 8})
    b.cyl(0.028, 0.76, 0, 0.43, 0, {c: br})
    key(b, 0, 0.86, 0, 0.55, br, {})
    b.cyl(0.02, 0.1, 0, 0.85, 0, {c: br, n: 6})
    b.cyl(0.022, 1.44, 0.75, 0.77, 0, {c: br, rz: PI / 2, n: 6})
    b.ball(0.055, 0.75, 0.77, 0, {c: L.pop, detail: 0})
  })
  define('stall_clock', b => {
    for (const x of [-1.19, 1.19]) {
      gear(b, 0.36, 10, 0.09, x, 0.36, 0.14, br, {ry: PI / 2})
      disc(b, 0.18, 0.11, x, 0.36, 0.14, {c: brd, ry: PI / 2}, 8)
      disc(b, 0.06, 0.14, x, 0.36, 0.14, {c: br, ry: PI / 2}, 6)
    }
    ch(b, 2.18, 0.57, 0.72, 0, 0.555, 0.14, 0.07, {c: g0})
    for (const x of [-0.7, 0, 0.7]) {
      b.slab(
        [[-0.24, -0.2], [0.24, -0.2], [0.24, 0.06], [0.16, 0.17], [0, 0.22], [-0.16, 0.17], [-0.24, 0.06]],
        0.03,
        x,
        0.55,
        -0.225,
        {c: g1},
      )
      gear(b, 0.1, 6, 0.04, x, 0.55, -0.245, br)
    }
    ch(b, 2.32, 0.07, 0.86, 0, 0.865, 0.12, 0.025, {c: br})
    ch(b, 2.2, 0.03, 0.76, 0, 0.91, 0.12, 0.01, {c: g2})
    steps(b, g0, g2, br)
    for (const x of [-1.16, 1.16]) {
      b.cyl(0.035, 1.7, x, 1.75, 0.46, {c: br, n: 6})
      b.bar([[x, 0.88, -0.26], [x, 1.9, -0.34], [x, 2.6, -0.5]], 0.032, {c: br, n: 5, seg: 6})
      gear(b, 0.09, 8, 0.07, x, 1.9, -0.34, brd)
    }
    // canopy: a stained-glass barrel of leaf panes
    for (let i = 0; i < 8; i++) {
      const x0 = -1.3 + i * 0.325,
        x1 = x0 + 0.325,
        c = [g2, glassA, g1, L.glow][i % 4]
      for (const [z0, y0, z1, y1] of [[-0.72, 2.6, -0.36, 2.8], [-0.36, 2.8, 0.08, 2.88], [0.08, 2.88, 0.5, 2.8], [0.5, 2.8, 0.76, 2.6]])
        hull(
          b,
          [
            [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1]],
            [[x0, y0, z0], [x1, y1, z1], [x0, y1, z1]],
            [[x0, y0 - 0.025, z0], [x1, y1 - 0.025, z1], [x1, y0 - 0.025, z0]],
            [[x0, y0 - 0.025, z0], [x0, y1 - 0.025, z1], [x1, y1 - 0.025, z1]],
          ],
          {c},
        )
    }
    for (let i = 0; i <= 4; i++) {
      const x = -1.3 + i * 0.65
      b.bar([[x, 2.6, -0.72], [x, 2.81, -0.36], [x, 2.89, 0.08], [x, 2.81, 0.5], [x, 2.6, 0.76]], 0.022, {c: br, smooth: false, n: 4})
    }
    for (const z of [-0.72, 0.76]) b.cyl(0.032, 2.62, 0, 2.6, z, {c: br, rz: PI / 2, n: 6})
    b.slab(valance(2.6, 0.02, 0.09, 10, true), 0.025, 0, 2.58, -0.72, {c: br})
    b.cyl(0.02, 0.2, 0, 2.95, 0.08, {c: br})
    b.slab(moon(0.22, 0.1, 8), 0.05, 0, 3.13, 0.08, {c: br, rz: -PI / 2})
    key(b, 1.09, 0.62, 0.14, 1.5, br)
  })
}
