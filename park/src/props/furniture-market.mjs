// Street furniture of the Canopy Market: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_market' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix, shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, valance, fan, ch, disc, steps, hull, leaf, sprig, bloom, swag, openings, rail2, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== CANOPY MARKET: scallops, stacked discs, brass, fruit */
{
  const L = LANDS.market,
    [tile, tile2] = L.floor,
    [w0, w1, w2] = L.wall,
    [br, brd] = L.metal,
    [sea, sead] = L.seat,
    [lf, lf2, pink] = L.leaf,
    cream = '#fbe3b4'
  const flutes = (b, n, x0, x1, y, h, z, c) => {
    for (let i = 0; i < n; i++) b.cyl(0.036, h, x0 + ((x1 - x0) * i) / (n - 1), y, z, {c, n: 6, open: true})
  }
  define('bin_market', b => {
    ch(b, 1.46, 0.1, 0.52, 0, 0.05, 0, 0.025, {c: brd})
    ch(b, 1.42, 0.62, 0.45, 0, 0.4, 0, 0.03, {c: w0})
    flutes(b, 13, -0.63, 0.63, 0.4, 0.56, -0.225, w1)
    ch(b, 1.5, 0.06, 0.55, 0, 0.73, 0, 0.02, {c: br})
    ch(b, 1.44, 0.36, 0.42, 0, 0.94, 0.03, 0.03, {c: cream})
    openings(b, 0.93, -0.185, brd)
    ch(b, 1.5, 0.06, 0.52, 0, 1.15, 0.02, 0.02, {c: br})
    b.slab(valance(1.46, 0.015, 0.045, 9), 0.025, 0, 1.125, -0.205, {c: w1})
    b.lathe([[0.19, 0], [0.17, 0.035], [0.09, 0.07], [0, 0.08]], 0, 1.18, 0, {c: w1, n: 8, s: [1.6, 1, 1]})
    b.ball(0.035, 0, 1.28, 0, {c: br, gem: true})
  })
  define('bin1_market', b => {
    b.lathe([[0.19, 0], [0.2, 0.06], [0.14, 0.09]], 0, 0, 0, {c: brd, n: 10})
    b.lathe([[0.14, 0.08], [0.25, 0.2], [0.27, 0.44], [0.23, 0.68], [0.19, 0.74]], 0, 0, 0, {c: [w0, w2], n: 10})
    b.lathe([[0.23, 0.73], [0.26, 0.77], [0.2, 0.8]], 0, 0, 0, {c: br, n: 10})
    b.lathe([[0.19, 0.79], [0.18, 0.86], [0.12, 0.93], [0, 0.95]], 0, 0, 0, {c: w1, n: 10})
    b.ring(0.085, 0.02, 0, 0.66, -0.245, {c: br, m: 4, n: 10})
    disc(b, 0.08, 0.06, 0, 0.66, -0.215, {c: HOLE}, 10)
    leaf(b, [0, 0.93, 0], [0.16, 1.06, 0], 0.055, lf2, 0.05)
    leaf(b, [0, 0.93, 0], [-0.12, 1.04, 0.04], 0.045, lf, 0.04)
  })
  define('bench_market', b => {
    ch(b, 2.16, 0.12, 0.56, 0, 0.06, 0.02, 0.025, {c: br})
    ch(b, 2.08, 0.22, 0.5, 0, 0.23, 0.03, 0.03, {c: w0})
    for (const x of [-0.68, 0, 0.68]) {
      ch(b, 0.66, 0.13, 0.54, x, 0.395, -0.02, 0.05, {c: sea})
      b.slab(
        [[-0.32, 0], [0.32, 0], [0.32, 0.3], [0.22, 0.41], [0, 0.45], [-0.22, 0.41], [-0.32, 0.3]],
        0.09,
        x,
        0.45,
        0.23,
        {c: sea, bevel: 0.022, rx: -0.1},
      )
      for (const d of [-0.11, 0.11]) b.box(0.03, 0.3, 0.02, x + d, 0.64, 0.155, {c: mix(sea, '#ffffff', 0.22), rx: -0.1})
    }
    ch(b, 2.14, 0.07, 0.14, 0, 0.88, 0.265, 0.025, {c: br})
    // arm at the west end: a brass-capped post with a fruit slice facing the street
    b.box(0.1, 0.36, 0.1, -1.05, 0.45, -0.2, {c: brd})
    ch(b, 0.13, 0.06, 0.54, -1.05, 0.67, 0.03, 0.022, {c: br})
    disc(b, 0.14, 0.06, -1.05, 0.57, -0.26, {c: br}, 12)
    disc(b, 0.105, 0.075, -1.05, 0.57, -0.26, {c: w2}, 12)
    disc(b, 0.03, 0.085, -1.05, 0.57, -0.26, {c: cream}, 6)
  })
  define('perch_market', b => {
    b.lathe([[0.19, 0], [0.2, 0.04], [0.08, 0.08], [0.055, 0.2], [0.1, 0.25], [0.05, 0.29], [0.12, 0.34]], 0, 0, 0, {c: [brd, br], n: 12})
    b.lathe([[0.2, 0.33], [0.25, 0.36], [0.245, 0.42], [0.19, 0.452], [0, 0.458]], 0, 0, 0, {c: sea, n: 14})
  })
  define('lamp_market', b => {
    b.lathe([[0.21, 0], [0.22, 0.08], [0.14, 0.14], [0.11, 0.34], [0.14, 0.4], [0.065, 0.46]], 0, 0, 0, {c: brd, n: 10})
    b.cyl(0.052, 2.3, 0, 1.6, 0, {c: br, r2: 0.038, n: 8})
    for (const [y, r] of [[1.1, 0.09], [2.3, 0.085]])
      b.lathe([[0.045, 0], [r, 0.04], [0.045, 0.08]], 0, y, 0, {c: w2, n: 8})
    b.lathe([[0.04, 2.68], [0.2, 2.8], [0.2, 2.84]], 0, 0, 0, {c: br, n: 14})
    shade(b, 0, 0, 0, [[0.42, 2.9], [0.36, 3.07], [0.18, 3.2], [0, 3.23]], [w1, w2], L.glow, {n: 10, up: 3.13, r: 0.13})
    b.ring(0.42, 0.022, 0, 2.9, 0, {c: br, rx: PI / 2, m: 3, n: 10})
    for (const s of [-1, 1])
      b.bar([[s * 0.12, 2.82, 0], [s * 0.3, 3.0, 0]], 0.014, {c: br, n: 3, smooth: false})
    b.around(10, (i, a) => b.ball(0.04, 0, 2.87, 0.4, {c: i % 2 ? br : pink, gem: true}))
    b.ball(0.055, 0, 3.28, 0, {c: br, detail: 0})
  })
  define(
    'pendant_market',
    b => {
      b.lathe([[0, -0.03], [0.09, -0.03], [0.11, 0]], 0, 0, 0, {c: brd, n: 10})
      b.cyl(0.016, 0.7, 0, -0.36, 0, {c: br, n: 6})
      b.ball(0.045, 0, -0.4, 0, {c: br, detail: 0})
      b.lathe(
        [[0.43, -0.93], [0.42, -0.89], [0.28, -0.8], [0.12, -0.72], [0.03, -0.69]],
        0,
        0,
        0,
        {c: [br, mix(br, '#fff4cc', 0.3)], n: 16},
      )
      b.ring(0.425, 0.018, 0, -0.925, 0, {c: brd, rx: PI / 2, m: 4, n: 16})
      b.lathe([[0.03, -0.91], [0.42, -0.925]], 0, 0, 0, {c: w1, n: 16})
      shade(b, 0, 0, 0, [[0.31, -1.16], [0.3, -0.9]], [w1, w2], L.glow, {n: 14, up: -0.94, r: 0.14})
    },
    {ground: false},
  )
  define(
    'sconce_market',
    b => {
      disc(b, 0.11, 0.04, 0, 0, -0.02, {c: brd}, 10)
      b.slab(fan(0.21, 5), 0.035, 0, 0.02, -0.06, {c: br, bevel: 0.008})
      b.slab(fan(0.13, 4), 0.05, 0, 0.02, -0.09, {c: w2})
      b.lathe([[0, -0.14], [0.09, -0.11], [0.15, -0.02], [0.16, 0.03]], 0, 0, -0.14, {c: [w1, w2], n: 10})
      b.lathe([[0, 0.0], [0.12, 0.0]], 0, 0.055, -0.14, {c: L.glow, glow: true, n: 10, rx: PI})
      b.ring(0.165, 0.014, 0, 0.03, -0.14, {c: br, rx: PI / 2, m: 3, n: 10})
      b.ball(0.028, 0, -0.17, -0.14, {c: br, gem: true})
    },
    {ground: false},
  )
  define('planter_market', b => {
    ch(b, 1.74, 0.09, 0.66, 0, 0.045, 0, 0.025, {c: brd})
    ch(b, 1.68, 0.4, 0.6, 0, 0.28, 0, 0.05, {c: w0})
    flutes(b, 13, -0.75, 0.75, 0.29, 0.34, -0.3, w1)
    ch(b, 1.8, 0.08, 0.7, 0, 0.51, 0, 0.025, {c: br})
    b.box(1.64, 0.03, 0.56, 0, 0.555, 0, {c: '#2a1622'})
    b.slab(valance(1.68, 0.02, 0.055, 8), 0.02, 0, 0.47, -0.34, {c: cream})
    for (const [x, h, i] of [[-0.55, 0.34, 0], [0, 0.5, 1], [0.55, 0.3, 2]]) {
      b.cyl(0.025, h, x, 0.56 + h / 2, 0.03, {c: lf, n: 5})
      sprig(b, x, 0.58, 0, 7, 0.36, 0.3, lf, 0.1, i)
      sprig(b, x, 0.56 + h, 0.03, 5, 0.25, 0.18, lf2, 0.075, i * 2)
      bloom(b, x, 0.66 + h, 0.03, 0.14, pink, L.glow)
    }
    for (const x of [-0.66, -0.28, 0.28, 0.66]) sprig(b, x, 0.56, -0.14, 5, 0.24, 0.12, x * x > 0.2 ? lf2 : lf, 0.08, x * 5)
    bloom(b, -0.3, 0.77, -0.2, 0.09, L.glow, br)
    bloom(b, 0.33, 0.73, -0.18, 0.1, w2, br)
  })
  define('tree_market', b => {
    b.lathe([[0.68, 0], [0.73, 0.06], [0.66, 0.12], [0.62, 0.36], [0.68, 0.4]], 0, 0, 0, {c: [w0, w1], n: 16})
    b.lathe([[0.68, 0.39], [0.75, 0.43], [0.74, 0.47], [0.62, 0.49], [0.55, 0.46], [0.5, 0.38]], 0, 0, 0, {c: br, n: 16})
    b.lathe([[0.52, 0.38], [0.3, 0.44], [0, 0.45]], 0, 0, 0, {c: '#2a1622', n: 12})
    sprig(b, 0, 0.45, 0, 9, 0.46, 0.25, lf, 0.11)
    b.bar(
      [[0, 0.42, 0], [0.07, 1.2, 0], [-0.06, 2, 0], [0, 2.7, 0], [0.02, 3.3, 0]],
      t => 0.1 - 0.055 * t,
      {c: brd, n: 7, seg: 12},
    )
    // three scalloped parasol discs, like the canteen's stacked sign
    const tier = (y, R, c, x, z) => {
      b.lathe(
        [[0.05, -0.05], [R * 0.97, 0], [R, 0.06], [R * 0.72, 0.19], [R * 0.3, 0.27], [0, 0.29]],
        x,
        y,
        z,
        {c: [mix(c, L.wall[0], 0.3), c], n: 14},
      )
      b.around(11, (i, a) => b.at(x, 0, z, 0, () => b.ball(R * 0.17, 0, y + 0.025, R * 0.94, {c, detail: 0, s: [1, 0.55, 1]})))
      b.lathe([[0, -0.09], [R * 0.45, -0.06], [R * 0.5, -0.02]], x, y, z, {c: mix(c, '#ffffff', 0.35), n: 10})
    }
    tier(2.32, 0.82, w1, 0.03, 0)
    tier(2.86, 0.64, lf2, -0.05, 0.03)
    tier(3.32, 0.46, pink, 0.04, 0)
    b.ball(0.14, 0.02, 3.7, 0, {c: w2, detail: 0})
    leaf(b, [0.02, 3.8, 0], [0.3, 3.98, 0], 0.09, lf2, 0.07)
    leaf(b, [0.02, 3.8, 0], [-0.2, 3.95, 0.06], 0.07, lf, 0.05)
  })
  const panel = b => {
    b.box(2, 0.1, 0.09, 0, 0.05, 0, {c: brd})
    b.box(1.94, 0.82, 0.04, 0.02, 0.51, 0, {c: w0})
    b.box(1.94, 0.08, 0.07, 0.02, 0.95, 0, {c: br})
    for (let i = 0; i < 3; i++) {
      const x = -0.62 + i * 0.64
      b.slab(fan(0.27, 5, 0.09), 0.075, x, 0.14, 0, {c: w1})
      disc(b, 0.08, 0.09, x, 0.22, 0, {c: br}, 6)
      if (i < 2) b.box(0.03, 0.5, 0.065, x + 0.32, 0.62, 0, {c: br})
    }
    rail2(b, 1.06, br, 0.042)
  }
  const post = (b, x) => {
    ch(b, 0.14, 0.06, 0.14, x, 0.03, 0, 0.015, {c: brd})
    b.cyl(0.05, 1.04, x, 0.55, 0, {c: br, n: 8})
    b.lathe([[0.05, 0], [0.075, 0.04], [0.04, 0.08], [0.07, 0.12], [0, 0.17]], x, 1.04, 0, {c: br, n: 8})
  }
  define('rail_market', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_market', b => post(b, 0))
  define('queue_market', b => {
    b.lathe([[0.17, 0], [0.175, 0.03], [0.06, 0.07], [0, 0.08]], 0, 0, 0, {c: brd, n: 10})
    b.cyl(0.028, 0.78, 0, 0.45, 0, {c: br, n: 6})
    b.lathe([[0.028, 0.83], [0.065, 0.86], [0.03, 0.89]], 0, 0, 0, {c: br, n: 8})
    b.ball(0.055, 0, 0.925, 0, {c: L.wall[2], detail: 0})
    swag(b, [0, 0.83, 0], [1.5, 0.83, 0], 0.22, 0.028, sea, 10, 5)
  })
  define('stall_market', b => {
    for (const x of [-1.17, 1.17]) {
      b.ring(0.31, 0.05, x, 0.36, 0.15, {c: br, ry: PI / 2, m: 4, n: 16})
      for (let i = 0; i < 4; i++) b.box(0.05, 0.6, 0.045, x, 0.36, 0.15, {c: brd, rx: (i * PI) / 4})
      disc(b, 0.08, 0.13, x, 0.36, 0.15, {c: br, ry: PI / 2}, 8)
    }
    ch(b, 2.14, 0.56, 0.72, 0, 0.55, 0.14, 0.06, {c: w0})
    flutes(b, 17, -0.96, 0.96, 0.55, 0.5, -0.22, w1)
    ch(b, 2.3, 0.07, 0.86, 0, 0.865, 0.12, 0.025, {c: br})
    ch(b, 2.22, 0.03, 0.78, 0, 0.91, 0.12, 0.01, {c: cream})
    steps(b, w0, cream, br)
    for (const x of [-1.14, 1.14])
      for (const z of [-0.32, 0.5]) {
        b.cyl(0.033, 1.75, x, 1.77, z, {c: br, n: 6})
        b.ball(0.06, x, 2.2, z, {c: br, detail: 0})
      }
    // canopy: a ribbed oval awning in two colours
    for (let i = 0; i < 14; i++) {
      const a = (tau * i) / 14,
        d = (tau * (i + 1)) / 14,
        c = i % 2 ? w1 : cream,
        P = (t, r, y) => [cos(t) * 1.34 * r, y, sin(t) * 0.75 * r + 0.01]
      hull(
        b,
        [
          [P(a, 1, 2.6), P(d, 1, 2.6), P(d, 0.6, 2.84)],
          [P(a, 1, 2.6), P(d, 0.6, 2.84), P(a, 0.6, 2.84)],
          [P(a, 0.6, 2.84), P(d, 0.6, 2.84), [0, 2.93, 0.01]],
          [P(a, 1, 2.6), [0, 2.55, 0.01], P(d, 1, 2.6)],
        ],
        {c},
      )
      const m = P((a + d) / 2, 1.01, 2.58)
      b.ball(0.14, ...m, {c, detail: 0, s: [1, 0.7, 0.55], ry: (a + d) / 2 + PI / 2})
    }
    b.lathe([[0.14, 0], [0.1, 0.06], [0.04, 0.08], [0.08, 0.16], [0, 0.23]], 0, 2.91, 0.01, {c: br, n: 8})
    for (const x of [-0.7, 0.7]) {
      b.cyl(0.008, 0.24, x, 2.45, -0.3, {c: brd, n: 4, open: true})
      b.lathe([[0, -0.09], [0.09, -0.05], [0.1, 0]], x, 2.29, -0.3, {c: L.glow, glow: true, n: 8})
      b.lathe([[0.14, 0], [0.03, 0.06], [0, 0.07]], x, 2.29, -0.3, {c: br, n: 8})
    }
  })
}
