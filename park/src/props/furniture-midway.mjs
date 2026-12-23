// Street furniture of the Midway: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_midway' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, fan, ch, disc, steps, sprig, swag, openings, rail2, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== THE MIDWAY: drums, striped tents, bulb strings, fans, neon */
{
  const L = LANDS.midway,
    [m0, m1, m2] = L.wall,
    [br, brd] = L.metal,
    [pk, pkd] = L.seat,
    [pu, or, am] = L.leaf,
    neon = L.floor[3],
    aqua = L.pop,
    cream = '#ffe9c4'
  const bulbs = (b, a, z, n, r = 0.032) => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      b.ball(r, ...a.map((v, k) => v + (z[k] - v) * t), {c: L.glow, glow: true, gem: true})
    }
  }
  // striped round drum: n facets alternating two colours
  const stripes = (b, r0, r1, y0, y1, x, z, n, A, B) => {
    for (let i = 0; i < n; i++)
      b.lathe([[r0, y0], [r1, y1]], x, y0 * 0, z, {c: i % 2 ? B : A, n: 1, arc: tau / n, ry: (tau * i) / n})
  }
  const zig = (b, R, y0, y1, x, z, n, c) => {
    const p = []
    for (let i = 0; i <= n * 2; i++) {
      const a = (tau * i) / (n * 2)
      p.push([x + sin(a) * R, i % 2 ? y1 : y0, z + cos(a) * R])
    }
    b.bar(p, 0.013, {c, smooth: false, n: 3})
  }
  define('bin_midway', b => {
    ch(b, 1.48, 0.1, 0.54, 0, 0.05, 0, 0.03, {c: brd})
    ch(b, 1.4, 0.62, 0.44, 0, 0.41, 0, 0.04, {c: m1})
    for (let i = 0; i < 7; i++) b.box(0.1, 0.54, 0.02, -0.6 + i * 0.2, 0.41, -0.228, {c: cream})
    ch(b, 1.5, 0.055, 0.55, 0, 0.745, 0, 0.02, {c: br})
    ch(b, 1.42, 0.36, 0.42, 0, 0.945, 0.02, 0.05, {c: m0})
    openings(b, 0.945, -0.195, br)
    b.bar(
      [
        [-0.72, 0.76, -0.22],
        [-0.72, 1.06, -0.22],
        [-0.56, 1.17, -0.22],
        [0, 1.2, -0.22],
        [0.56, 1.17, -0.22],
        [0.72, 1.06, -0.22],
        [0.72, 0.76, -0.22],
      ],
      0.022,
      {c: neon, glow: true, seg: 22, n: 5},
    )
    b.slab(fan(0.28, 5, 0.16), 0.08, 0, 1.13, 0.04, {c: pk, s: [1.5, 0.5, 1]})
    bulbs(b, [-0.5, 0.745, -0.285], [0.5, 0.745, -0.285], 8, 0.026)
  })
  define('bin1_midway', b => {
    b.lathe([[0.22, 0], [0.27, 0.03], [0.27, 0.1], [0.24, 0.12]], 0, 0, 0, {c: br, n: 12})
    stripes(b, 0.24, 0.24, 0.11, 0.68, 0, 0, 12, pk, cream)
    b.lathe([[0.24, 0.67], [0.275, 0.7], [0.275, 0.77], [0.22, 0.79]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.23, 0.785], [0.19, 0.9], [0.11, 0.97], [0.09, 0.93]], 0, 0, 0, {c: [m1, m2], n: 12})
    b.lathe([[0.095, 0.94], [0, 0.93]], 0, 0, 0, {c: HOLE, n: 12})
    b.ring(0.105, 0.02, 0, 0.97, 0, {c: aqua, glow: true, rx: PI / 2, m: 4, n: 14})
    zig(b, 0.255, 0.14, 0.64, 0, 0, 6, brd)
  })
  define('bench_midway', b => {
    for (const x of [-0.82, 0.82]) {
      b.lathe([[0.21, 0], [0.22, 0.03], [0.2, 0.06]], x, 0, 0.02, {c: br, n: 10})
      stripes(b, 0.195, 0.195, 0.05, 0.28, x, 0.02, 10, m0, cream)
      b.lathe([[0.22, 0.27], [0.22, 0.31], [0.19, 0.32]], x, 0, 0.02, {c: br, n: 10})
    }
    ch(b, 2.16, 0.07, 0.56, 0, 0.34, 0, 0.02, {c: br})
    ch(b, 2.08, 0.09, 0.54, 0, 0.415, -0.02, 0.038, {c: pk})
    // three music-hall fans
    for (const x of [-0.7, 0, 0.7]) {
      b.slab(fan(0.33, 7, 0.1), 0.08, x, 0.45, 0.24, {c: pk, rx: -0.1, s: [1.05, 1.25, 1]})
      for (let i = 0; i < 3; i++) {
        const a = (PI * (i + 0.5)) / 3
        b.box(0.27, 0.028, 0.02, x + cos(a) * 0.15, 0.47 + sin(a) * 0.19, 0.18 + sin(a) * 0.018, {c: cream, rz: a})
      }
      disc(b, 0.07, 0.05, x, 0.49, 0.175, {c: br}, 10)
    }
    b.bar(
      [[-1.04, 0.42, -0.24], [-1.09, 0.58, -0.23], [-1.06, 0.71, -0.1], [-1.04, 0.7, 0.1], [-1.04, 0.55, 0.24]],
      0.042,
      {c: br, seg: 14, n: 6},
    )
    b.ball(0.06, -1.08, 0.66, -0.19, {c: aqua, detail: 0})
    bulbs(b, [-1, 0.34, -0.29], [1, 0.34, -0.29], 10, 0.025)
  })
  define('perch_midway', b => {
    b.lathe([[0.21, 0], [0.245, 0.02], [0.245, 0.08], [0.21, 0.1]], 0, 0, 0, {c: br, n: 12})
    stripes(b, 0.215, 0.215, 0.09, 0.34, 0, 0, 12, pk, m0)
    zig(b, 0.228, 0.1, 0.33, 0, 0, 5, cream)
    b.lathe([[0.215, 0.33], [0.25, 0.35], [0.25, 0.41], [0.22, 0.43]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.22, 0.425], [0.17, 0.455], [0, 0.46]], 0, 0, 0, {c: cream, n: 12})
  })
  define('lamp_midway', b => {
    b.lathe([[0.22, 0], [0.22, 0.1], [0.15, 0.14], [0.14, 0.32], [0.17, 0.36], [0.07, 0.44]], 0, 0, 0, {c: br, n: 10})
    stripes(b, 0.055, 0.04, 0.42, 2.6, 0, 0, 6, cream, pk)
    b.bar([[0, 0.45, 0], [0, 2.6, 0]], 0.02, {c: br, smooth: false, n: 4})
    b.lathe([[0.05, 2.55], [0.11, 2.62], [0.06, 2.68]], 0, 0, 0, {c: br, n: 8})
    // lyre loop holding a glowing drum
    for (const s of [-1, 1]) {
      b.bar(
        [[s * 0.03, 2.64, 0], [s * 0.29, 2.76, 0], [s * 0.33, 3.03, 0], [s * 0.24, 3.25, 0], [s * 0.08, 3.27, 0]],
        0.035,
        {c: m2, seg: 14, n: 6},
      )
      b.ball(0.055, s * 0.08, 3.27, 0, {c: br, detail: 0})
    }
    shade(b, 0, 0, 0, [[0.235, 2.82], [0.2, 2.94], [0.03, 3.16]], pk, L.glow, {n: 10, up: 2.97, r: 0.08})
    for (let i = 0; i < 5; i++)
      b.lathe([[0.21, 2.945], [0.035, 3.17]], 0, 0, 0, {c: cream, n: 1, arc: tau / 10, ry: (tau * i) / 5})
    b.ring(0.235, 0.014, 0, 2.82, 0, {c: br, rx: PI / 2, m: 3, n: 10})
    b.around(10, i => b.ball(0.026, 0, 2.79, 0.23, {c: i % 2 ? L.glow : L.pop, glow: true, gem: true}))
    b.cyl(0.012, 0.14, 0, 3.2, 0, {c: br, n: 4})
  })
  define(
    'pendant_midway',
    b => {
      b.lathe([[0, -0.03], [0.09, -0.025], [0.1, 0]], 0, 0, 0, {c: brd, n: 8})
      b.cyl(0.012, 0.5, 0, -0.27, 0, {c: br, n: 4})
      b.lathe([[0.04, -0.5], [0.08, -0.54], [0.03, -0.58]], 0, 0, 0, {c: br, n: 6})
      for (let i = 0; i < 10; i++)
        b.lathe([[0.42, -0.87], [0.2, -0.76], [0.03, -0.56]], 0, 0, 0, {c: i % 2 ? cream : pk, n: 1, arc: tau / 10, ry: (tau * i) / 10})
      b.around(10, i =>
        b.at(0, 0, 0, PI / 10, () => {
          b.slab([[-0.13, 0], [0.13, 0], [0, -0.11]], 0.02, 0, -0.87, 0.4, {c: i % 2 ? pk : cream})
          b.ball(0.032, 0, -1.0, 0.39, {c: L.glow, glow: true, gem: true})
        }),
      )
      b.ring(0.415, 0.016, 0, -0.87, 0, {c: br, rx: PI / 2, m: 4, n: 20})
      b.lathe([[0.01, -0.87], [0.4, -0.86]], 0, 0, 0, {c: pkd, n: 10})
      shade(b, 0, 0, 0, [[0.24, -1.1], [0.22, -0.87]], [pk, pkd], L.glow, {n: 10, up: -0.9, r: 0.1})
      b.ring(0.24, 0.012, 0, -1.1, 0, {c: br, rx: PI / 2, m: 3, n: 10})
    },
    {ground: false},
  )
  define(
    'sconce_midway',
    b => {
      b.slab(fan(0.2, 5, 0.14), 0.04, 0, -0.06, -0.03, {c: pk, bevel: 0.008})
      b.slab(fan(0.12, 4, 0.12), 0.03, 0, -0.06, -0.065, {c: br})
      for (let i = 0; i < 5; i++) {
        const a = (PI * (i + 0.5)) / 5
        b.ball(0.028, cos(a) * 0.175, -0.06 + sin(a) * 0.175, -0.07, {c: L.glow, glow: true, gem: true})
      }
      shade(b, 0, 0, -0.14, [[0.12, -0.17], [0.1, -0.03], [0.0, 0.03]], [pk, br], L.glow, {up: -0.05, r: 0.045})
    },
    {ground: false},
  )
  define('planter_midway', b => {
    // three drums lashed into one trough
    ch(b, 1.8, 0.08, 0.7, 0, 0.04, 0, 0.025, {c: brd})
    ch(b, 1.68, 0.4, 0.6, 0, 0.29, 0, 0.1, {c: m1})
    for (let i = 0; i < 8; i++) b.box(0.105, 0.36, 0.02, -0.74 + i * 0.21, 0.29, -0.31, {c: i % 2 ? pk : cream})
    ch(b, 1.8, 0.07, 0.7, 0, 0.52, 0, 0.025, {c: br})
    b.box(1.64, 0.02, 0.56, 0, 0.56, 0, {c: '#14081c'})
    const p = []
    for (let i = 0; i <= 16; i++) p.push([-0.82 + i * 0.1025, i % 2 ? 0.45 : 0.13, -0.33])
    b.bar(p, 0.012, {c: br, smooth: false, n: 3})
    for (const [x, h, c] of [[-0.52, 1.1, or], [0.04, 1.38, pk], [0.55, 0.98, am]]) {
      b.cyl(0.024, h - 0.5, x, (h + 0.6) / 2 - 0.02, 0.03, {c: pu, n: 5, open: true})
      sprig(b, x, 0.57, 0, 7, 0.34, 0.28, pu, 0.1, x * 4)
      b.ball(0.11, x, h + 0.04, 0.03, {c, detail: 1})
      b.ring(0.16, 0.014, x, h + 0.04, 0.03, {c: neon, glow: true, rx: 1.25, rz: x, m: 3, n: 14})
      sprig(b, x, h - 0.25, 0.03, 4, 0.2, 0.13, or, 0.06, x)
    }
    for (const [x, y] of [[-0.25, 0.82], [0.32, 0.9]]) {
      b.bar([[x, 0.56, -0.15], [x + 0.04, y - 0.1, -0.17], [x + 0.1, y, -0.17], [x + 0.04, y + 0.05, -0.17]], 0.016, {c: or, n: 4, seg: 8})
      b.ball(0.035, x + 0.04, y + 0.05, -0.17, {c: aqua, gem: true})
    }
  })
  define('tree_midway', b => {
    b.lathe([[0.68, 0], [0.74, 0.04], [0.72, 0.11], [0.64, 0.13]], 0, 0, 0, {c: br, n: 16})
    stripes(b, 0.64, 0.64, 0.12, 0.38, 0, 0, 16, m1, cream)
    b.lathe([[0.66, 0.36], [0.75, 0.4], [0.74, 0.47], [0.62, 0.48], [0.55, 0.38]], 0, 0, 0, {c: br, n: 16})
    b.lathe([[0.56, 0.39], [0, 0.46]], 0, 0, 0, {c: '#14081c', n: 10})
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5
      sprig(b, sin(a) * 0.34, 0.45, cos(a) * 0.34, 5, 0.22, 0.24, i % 2 ? pu : or, 0.07, a)
    }
    stripes(b, 0.09, 0.06, 0.42, 2.45, 0, 0, 8, cream, pk)
    b.cyl(0.04, 2, 0, 1.45, 0, {c: br, n: 6})
    // crown: a striped big-top cap, a spray of neon-edged blades and bulb swags
    b.lathe([[0.06, 2.3], [0.2, 2.42], [0.08, 2.52]], 0, 0, 0, {c: br, n: 10})
    for (let i = 0; i < 12; i++)
      b.lathe([[0.95, 2.6], [0.5, 2.78], [0.12, 3.12]], 0, 0, 0, {c: i % 2 ? cream : pk, n: 1, arc: tau / 12, ry: (tau * i) / 12})
    b.lathe([[0.1, 2.45], [0.93, 2.6]], 0, 0, 0, {c: pkd, n: 12})
    b.around(12, i =>
      b.at(0, 0, 0, PI / 12, () => {
        b.slab([[-0.245, 0], [0.245, 0], [0, -0.17]], 0.03, 0, 2.6, 0.915, {c: i % 2 ? pk : cream})
        b.ball(0.045, 0, 2.37, 0.92, {c: L.glow, glow: true, gem: true})
      }),
    )
    b.ring(0.93, 0.022, 0, 2.6, 0, {c: br, rx: PI / 2, m: 3, n: 24})
    for (const [a, h, c] of [[-1.05, 0.72, m2], [-0.55, 0.9, aqua], [0, 1.0, pk], [0.55, 0.9, aqua], [1.05, 0.72, m2]]) {
      b.at(0, 3.05, 0, 0, () => {
        const tip = [sin(a) * h * 0.9, cos(a) * h * 0.95, 0]
        b.bar([[0, 0, 0], [sin(a * 0.55) * h * 0.5, cos(a * 0.55) * h * 0.55, 0], tip], t => 0.085 - 0.06 * t, {
          c: c === aqua ? m2 : c,
          n: 5,
          seg: 8,
        })
        b.ball(0.075, ...tip, {c: L.glow, glow: true, gem: true})
        b.bar(
          [[0, 0, -0.085], [sin(a * 0.55) * h * 0.5, cos(a * 0.55) * h * 0.55, -0.07], [tip[0], tip[1], -0.02]],
          0.012,
          {c: neon, glow: true, n: 3, seg: 8},
        )
      })
    }
    b.ball(0.14, 0, 3.12, 0, {c: br, detail: 1})
  })
  const panel = b => {
    b.box(2, 0.09, 0.09, 0, 0.045, 0, {c: brd})
    for (let i = 0; i < 10; i++) b.box(0.195, 0.87, 0.04, -0.88 + i * 0.196, 0.51, 0, {c: i % 2 ? m1 : m0})
    for (const x of [-0.47, 0.53]) {
      b.slab(fan(0.3, 6, 0.08), 0.07, x, 0.34, 0, {c: pk, s: [1.25, 1.35, 1]})
      disc(b, 0.08, 0.09, x, 0.4, 0, {c: br}, 8)
    }
    b.box(1.94, 0.07, 0.08, 0.02, 0.965, 0, {c: br})
    rail2(b, 1.06, br, 0.04)
    b.box(1.94, 0.02, 0.02, 0.02, 0.92, -0.05, {c: neon, glow: true})
  }
  const post = (b, x) => {
    ch(b, 0.14, 0.08, 0.14, x, 0.04, 0, 0.02, {c: brd})
    b.box(0.09, 1.02, 0.09, x, 0.57, 0, {c: br})
    b.ball(0.065, x, 1.14, 0, {c: L.glow, glow: true, detail: 0})
  }
  define('rail_midway', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_midway', b => post(b, 0))
  define('queue_midway', b => {
    b.lathe([[0.175, 0], [0.175, 0.05], [0.06, 0.09], [0, 0.1]], 0, 0, 0, {c: br, n: 10})
    stripes(b, 0.033, 0.033, 0.08, 0.84, 0, 0, 6, pk, cream)
    b.lathe([[0.033, 0.83], [0.06, 0.86], [0.03, 0.89]], 0, 0, 0, {c: br, n: 8})
    b.ball(0.055, 0, 0.93, 0, {c: L.glow, glow: true, detail: 0})
    swag(b, [0, 0.84, 0], [1.5, 0.84, 0], 0.2, 0.024, m2, 10, 5)
    for (const t of [0.25, 0.5, 0.75])
      b.ball(0.038, 1.5 * t, 0.84 - (0.4 * 4 * t * (1 - t)) / 2 - 0.012, 0, {c: neon, glow: true, gem: true})
  })
  define('stall_midway', b => {
    for (const x of [-1.17, 1.17]) {
      disc(b, 0.32, 0.1, x, 0.33, 0.14, {c: br, ry: PI / 2}, 16)
      for (let i = 0; i < 8; i++)
        b.slab(
          [
            [0, 0],
            [cos((tau * i) / 8) * 0.25, sin((tau * i) / 8) * 0.25],
            [cos((tau * (i + 1)) / 8) * 0.25, sin((tau * (i + 1)) / 8) * 0.25],
          ],
          0.12,
          x,
          0.33,
          0.14,
          {c: i % 2 ? pk : cream, ry: PI / 2},
        )
      disc(b, 0.06, 0.15, x, 0.33, 0.14, {c: br, ry: PI / 2}, 8)
    }
    ch(b, 2.18, 0.56, 0.72, 0, 0.55, 0.14, 0.09, {c: m1})
    for (let i = 0; i < 9; i++) b.box(0.12, 0.5, 0.02, -0.94 + i * 0.235, 0.55, -0.228, {c: i % 2 ? pk : cream})
    ch(b, 2.32, 0.07, 0.86, 0, 0.865, 0.12, 0.025, {c: br})
    ch(b, 2.2, 0.03, 0.76, 0, 0.91, 0.12, 0.01, {c: cream})
    steps(b, m1, cream, pk)
    b.box(2, 0.022, 0.022, 0, 0.36, -0.483, {c: neon, glow: true})
    b.box(2, 0.022, 0.022, 0, 0.13, -0.733, {c: aqua, glow: true})
    for (const x of [-1.15, 1.15])
      for (const z of [-0.34, 0.52]) {
        b.cyl(0.033, 1.75, x, 1.77, z, {c: br, n: 6})
      }
    // striped tent roof, two peaked
    const P = (x, z, y) => [x, y, z]
    for (let i = 0; i < 10; i++) {
      const x0 = -1.32 + i * 0.264,
        x1 = x0 + 0.264,
        c = i % 2 ? cream : pk,
        peak = x => 2.98 - Math.abs(Math.abs(x) - 0.6) * 0.28
      for (const [z0, y0, z1, y1a, y1b] of [[-0.68, 2.62, 0.09, peak(x0), peak(x1)]]) {
        b.tri(
          [x0, y0, z0],
          [x1, y1b, z1],
          [x1, y0, z0],
          [x0, y0, z0],
          [x0, y1a, z1],
          [x1, y1b, z1],
          [x0, y0, 0.76],
          [x1, y0, 0.76],
          [x1, y1b, z1],
          [x0, y0, 0.76],
          [x1, y1b, z1],
          [x0, y1a, z1],
          {c},
        )
      }
      b.tri([x0, 2.62, -0.68], [x1, 2.62, -0.68], [x1, peak(x1), 0.09], [x0, 2.62, -0.68], [x1, peak(x1), 0.09], [x0, peak(x0), 0.09], {
        c: pkd,
      })
      for (const z of [-0.69, 0.77])
        b.slab([[-0.132, 0], [0.132, 0], [0, -0.13]], 0.02, x0 + 0.132, 2.62, z, {c: i % 2 ? pk : cream})
    }
    for (const z of [-0.69, 0.77]) b.box(2.66, 0.04, 0.04, 0, 2.63, z, {c: br})
    for (const x of [-1.31, 1.31])
      b.slab([[-0.72, 0], [0.72, 0], [0, 0.16]], 0.03, x, 2.62, 0.04, {c: m1, ry: PI / 2})
    for (const x of [-0.6, 0.6]) {
      b.cyl(0.012, 0.22, x, 3.08, 0.09, {c: br, n: 4})
      b.slab([[0, 0], [0.22, -0.06], [0, -0.12]], 0.015, x, 3.2, 0.09, {c: aqua})
    }
    bulbs(b, [-1.3, 2.66, -0.72], [1.3, 2.66, -0.72], 13, 0.034)
    for (const [x0, x1] of [[-1.15, 0], [0, 1.15]]) {
      swag(b, [x0, 2.45, -0.34], [x1, 2.45, -0.34], 0.22, 0.008, brd, 8, 3)
      for (const t of [0.2, 0.5, 0.8])
        b.ball(0.038, x0 + (x1 - x0) * t, 2.45 - 0.44 * 2 * t * (1 - t) - 0.04, -0.34, {c: L.glow, glow: true, gem: true})
    }
  })
}
