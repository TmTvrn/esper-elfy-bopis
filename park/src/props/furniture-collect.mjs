// Street furniture of the Collectors' Quarter: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_collect' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix, shade, PI, sin, cos} from '../core/prop-kit.mjs'
import {define, oct, poly, valance, fan, ch, disc, steps, band, sprig, swag, openings, rail2, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== COLLECTORS' QUARTER: theatre plinths, turned brass, lattice, lobed lanterns */
{
  const L = LANDS.collect,
    [gr0, gr1, gr2] = L.wall,
    [br, brd] = L.metal,
    [red, redd] = L.seat,
    [lf, lf2, bl] = L.leaf,
    ivory = '#f1dfb4',
    ink = '#2a1224'
  // gilt sunburst: flat spokes under one arc
  const rays = (b, x, y, z, R, n, c) => {
    for (let i = 0; i < n; i++) {
      const a = (PI * (i + 0.5)) / n
      b.tri(
        [x - sin(a) * 0.022, y + cos(a) * 0.022, z - 0.012],
        [x + sin(a) * 0.022, y - cos(a) * 0.022, z - 0.012],
        [x + cos(a) * R, y + sin(a) * R, z - 0.012],
        {c},
      )
    }
    b.ring(R, 0.018, x, y, z, {c, arc: PI, m: 3, n: 8})
  }
  // six-lobed lantern, centre at y. small: the same outline without the ribs.
  const lantern = (b, x, y, z, s, small) =>
    b.at(
      x,
      y,
      z,
      0,
      () => {
        if (small) {
          b.lathe([[0.06, -0.19], [0.2, -0.06], [0.21, 0.06], [0.11, 0.17]], 0, 0, 0, {c: L.glow, glow: true, n: 6})
          b.lathe([[0, 0.28], [0.19, 0.17], [0.1, 0.15]], 0, 0, 0, {c: br, n: 6})
          b.lathe([[0, -0.28], [0.04, -0.22], [0.09, -0.18]], 0, 0, 0, {c: br, n: 6})
          band(b, 0.2, 0, br, 0.016, 6)
          return
        }
        b.lathe([[0.06, -0.19], [0.19, -0.08], [0.21, 0.06], [0.11, 0.17]], 0, 0, 0, {c: L.glow, glow: true, n: 6})
        b.around(6, i =>
          b.bar([[0, -0.2, 0.06], [0, -0.08, 0.198], [0, 0.063, 0.218], [0, 0.18, 0.11]], 0.014, {c: br, smooth: false, n: 3}),
        )
        b.lathe([[0, 0.24], [0.05, 0.22], [0.17, 0.18], [0.15, 0.16], [0.1, 0.16]], 0, 0, 0, {c: br, n: 6, s: 1})
        b.lathe([[0, -0.27], [0.035, -0.24], [0.02, -0.21], [0.085, -0.19], [0.06, -0.17]], 0, 0, 0, {c: br, n: 6})
        b.ball(0.035, 0, 0.27, 0, {c: br, gem: true})
      },
      s,
    )
  define('bin_collect', b => {
    ch(b, 1.5, 0.09, 0.55, 0, 0.045, 0, 0.025, {c: brd})
    ch(b, 1.42, 0.07, 0.5, 0, 0.125, 0, 0.02, {c: br})
    ch(b, 1.34, 0.54, 0.44, 0, 0.43, 0, 0.04, {c: red})
    for (const x of [-0.44, 0, 0.44]) {
      rays(b, x, 0.26, -0.23, 0.17, 5, br)
    }
    for (const x of [-0.69, 0.69]) {
      b.lathe([[0.06, 0], [0.04, 0.07], [0.055, 0.3], [0.035, 0.48], [0.06, 0.54]], x, 0.16, -0.19, {c: br, n: 8})
    }
    ch(b, 1.48, 0.07, 0.54, 0, 0.735, 0, 0.02, {c: br})
    ch(b, 1.42, 0.37, 0.42, 0, 0.955, 0.02, 0.04, {c: gr0})
    openings(b, 0.945, -0.195, br)
    ch(b, 1.48, 0.055, 0.5, 0, 1.165, 0.02, 0.018, {c: br})
    b.slab(fan(0.19, 7, 0.1), 0.05, 0, 1.19, -0.14, {c: red})
    rays(b, 0, 1.19, -0.17, 0.14, 5, br)
    for (const x of [-0.62, 0.62])
      b.lathe([[0.05, 0], [0.025, 0.03], [0.05, 0.07], [0, 0.11]], x, 1.19, -0.12, {c: br, n: 8})
  })
  define('bin1_collect', b => {
    ch(b, 0.5, 0.1, 0.5, 0, 0.05, 0, 0.03, {c: brd})
    b.lathe(
      [[0.14, 0.09], [0.09, 0.14], [0.2, 0.24], [0.265, 0.44], [0.24, 0.66], [0.16, 0.74], [0.2, 0.79]],
      0,
      0,
      0,
      {c: [redd, mix(red, '#ffffff', 0.1)], n: 12},
    )
    for (const [r, y] of [[0.262, 0.44], [0.165, 0.735]])
      band(b, r, y, br, 0.02, 10)
    b.lathe([[0.2, 0.79], [0.245, 0.83], [0.22, 0.87], [0.16, 0.87], [0.14, 0.81]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.145, 0.82], [0, 0.82]], 0, 0, 0, {c: HOLE, n: 12})
    b.slab(poly(8, 0.09, 0.13), 0.02, 0, 0.49, -0.265, {c: br})
    b.slab(poly(8, 0.065, 0.102), 0.02, 0, 0.49, -0.28, {c: ivory})
  })
  define('bench_collect', b => {
    for (const x of [-0.99, 0.99])
      for (const z of [-0.21, 0.23])
        b.lathe([[0.06, 0], [0.065, 0.04], [0.028, 0.08], [0.05, 0.2], [0.035, 0.28], [0.06, 0.3]], x, 0, z, {c: br, n: 6})
    ch(b, 2.18, 0.1, 0.56, 0, 0.335, 0, 0.02, {c: brd})
    ch(b, 2.08, 0.09, 0.54, 0, 0.415, -0.02, 0.035, {c: red})
    for (const x of [-0.69, 0, 0.69]) {
      b.slab(
        [[-0.33, 0], [0.33, 0], [0.33, 0.22], [0.24, 0.33], [0.1, 0.39], [0, 0.41], [-0.1, 0.39], [-0.24, 0.33], [-0.33, 0.22]],
        0.1,
        x,
        0.46,
        0.235,
        {c: red, rx: -0.11, bevel: 0.012},
      )
      b.ball(0.028, x, 0.67, 0.14, {c: br, gem: true})
      for (const d of [-0.14, 0.14]) b.ball(0.022, x + d, 0.58, 0.16, {c: br, gem: true})
    }
    for (const x of [-1.04, -0.345, 0.345, 1.04]) b.cyl(0.03, 0.46, x, 0.67, 0.27, {c: br, n: 6, rx: -0.11})
    for (const x of [-1.04, -0.345, 0.345, 1.04]) b.ball(0.048, x, 0.915, 0.3, {c: br, detail: 0})
    b.lathe([[0.045, 0], [0.03, 0.05], [0.055, 0.13], [0.028, 0.22], [0.04, 0.25]], -1.07, 0.42, -0.2, {c: br, n: 8})
    ch(b, 0.12, 0.075, 0.52, -1.07, 0.69, 0.02, 0.03, {c: br})
    b.cyl(0.05, 0.05, -1.07, 0.69, -0.255, {c: ivory, rx: PI / 2, n: 8})
  })
  define('perch_collect', b => {
    b.lathe([[0.22, 0], [0.23, 0.05], [0.17, 0.1], [0.09, 0.17], [0.09, 0.27], [0.19, 0.32]], 0, 0, 0, {c: [brd, br], n: 12})
    b.lathe([[0.21, 0.32], [0.25, 0.34], [0.25, 0.37], [0.22, 0.38]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.22, 0.375], [0.235, 0.41], [0.19, 0.445], [0.08, 0.46], [0, 0.45]], 0, 0, 0, {c: red, n: 12})
    b.ball(0.028, 0, 0.455, 0, {c: br, gem: true})
  })
  define('lamp_collect', b => {
    b.lathe([[0.22, 0], [0.225, 0.07], [0.16, 0.1], [0.18, 0.16], [0.09, 0.26], [0.12, 0.38], [0.055, 0.48]], 0, 0, 0, {c: brd, n: 10})
    b.lathe(
      [
        [0.05, 0.46],
        [0.035, 1],
        [0.07, 1.08],
        [0.035, 1.16],
        [0.045, 1.3],
        [0.028, 2.3],
        [0.065, 2.38],
        [0.028, 2.46],
        [0.04, 2.7],
        [0.11, 2.74],
        [0.05, 2.78],
      ],
      0,
      0,
      0,
      {c: br, n: 8},
    )
    b.cyl(0.03, 0.3, 0, 2.9, 0, {c: br, n: 6})
    shade(b, 0, 0, 0, [[0.33, 2.9], [0.29, 3.1], [0.12, 3.24], [0.04, 3.28]], [gr1, gr2], L.glow, {n: 10, up: 3.13, r: 0.12})
    b.ring(0.33, 0.016, 0, 2.9, 0, {c: br, rx: PI / 2, m: 3, n: 10})
    b.lathe([[0.05, 0], [0.07, 0.05], [0.0, 0.15]], 0, 3.27, 0, {c: br, n: 6})
    b.around(10, i => b.ball(0.026, 0, 2.86, 0.325, {c: i % 2 ? br : L.pop, gem: true, s: [1, 1.6, 1]}))
    for (const s of [-1, 1]) {
      b.bar([[0, 2.3, 0], [s * 0.2, 2.42, 0], [s * 0.36, 2.6, 0], [s * 0.3, 2.72, 0]], 0.018, {c: br, seg: 10, n: 5})
      shade(b, s * 0.3, 2.6, 0, [[0.1, -0.12], [0.085, 0.02], [0.02, 0.1]], [gr1, gr2], L.glow, {n: 6, up: 0.02, r: 0.035})
    }
  })
  define(
    'pendant_collect',
    b => {
      b.lathe([[0, -0.035], [0.1, -0.03], [0.12, 0]], 0, 0, 0, {c: brd, n: 8})
      b.cyl(0.012, 0.55, 0, -0.3, 0, {c: br, n: 4})
      for (const y of [-0.2, -0.42]) b.ball(0.032, 0, y, 0, {c: br, gem: true})
      lantern(b, 0, -0.92, 0, 1.3)
      b.ring(0.36, 0.016, 0, -0.78, 0, {c: br, rx: PI / 2, m: 3, n: 12})
      b.around(6, i => {
        b.bar([[0, -0.6, 0.02], [0, -0.68, 0.22], [0, -0.78, 0.36]], 0.012, {c: br, n: 3})
        b.ball(0.04, 0, -0.86, 0.36, {c: L.pop, gem: true, s: [1, 1.7, 1]})
      })
    },
    {ground: false},
  )
  define(
    'sconce_collect',
    b => {
      b.slab(poly(10, 0.14, 0.2), 0.035, 0, 0, -0.018, {c: br, bevel: 0.006})
      b.slab(poly(10, 0.105, 0.163), 0.03, 0, 0, -0.04, {c: red})
      b.bar([[0, -0.1, -0.04], [0, -0.2, -0.14], [0, -0.13, -0.24]], 0.016, {c: br, seg: 6, n: 5})
      shade(b, 0, 0.02, -0.24, [[0.13, -0.13], [0.11, 0.02], [0.03, 0.1]], [gr1, gr2], L.glow, {up: 0.03, r: 0.05})
    },
    {ground: false},
  )
  define('planter_collect', b => {
    ch(b, 1.8, 0.09, 0.7, 0, 0.045, 0, 0.025, {c: brd})
    ch(b, 1.7, 0.38, 0.6, 0, 0.28, 0, 0.04, {c: gr0})
    ch(b, 1.8, 0.07, 0.7, 0, 0.51, 0, 0.025, {c: br})
    b.box(1.64, 0.02, 0.56, 0, 0.55, 0, {c: '#1c1208'})
    for (const x of [-0.63, -0.21, 0.21, 0.63]) {
      b.ring(0.14, 0.02, x, 0.28, -0.31, {c: br, m: 3, n: 12, s: [1, 1.2, 1]})
      b.slab(poly(10, 0.065, 0.09), 0.02, x, 0.28, -0.305, {c: gr2})
    }
    for (const x of [-0.42, 0, 0.42]) {
      b.ball(0.035, x, 0.4, -0.31, {c: br, gem: true})
      b.ball(0.035, x, 0.16, -0.31, {c: br, gem: true})
    }
    // fiddlehead spirals and broad leaves
    const frond = (x, z, h, s, c) => {
      const p = [[x, 0.54, z], [x + s * 0.04, h * 0.75, z], [x + s * 0.14, h - 0.02, z]]
      for (let i = 1; i <= 9; i++) {
        const a = PI * 0.5 - i * 0.6,
          r = 0.13 * (1 - i / 13)
        p.push([x + s * (0.16 + cos(a) * r), h - 0.15 + sin(a) * r, z])
      }
      b.bar(p, t => 0.035 - 0.02 * t, {c, n: 4, seg: 14})
    }
    frond(-0.55, 0.05, 1.35, -1, lf2)
    frond(0.1, 0.12, 1.5, 1, lf2)
    frond(0.62, 0, 1.2, 1, lf2)
    for (const [x, i] of [[-0.45, 0], [0.02, 1], [0.48, 2]])
      sprig(b, x, 0.55, 0, 7, 0.33, 0.36, lf, 0.11, i)
    for (const [x, y, z] of [[-0.2, 0.86, -0.15], [0.3, 0.94, -0.1], [-0.72, 0.78, -0.08]]) {
      b.cyl(0.012, y - 0.55, x, (y + 0.55) / 2, z, {c: lf, n: 4, open: true})
      b.ball(0.06, x, y, z, {c: bl, detail: 0, s: [1, 1.3, 1]})
    }
  })
  define('tree_collect', b => {
    b.lathe([[0.7, 0], [0.74, 0.07], [0.64, 0.11], [0.66, 0.16], [0.62, 0.36], [0.68, 0.4]], 0, 0, 0, {c: [redd, red], n: 14})
    b.lathe([[0.68, 0.39], [0.75, 0.42], [0.74, 0.47], [0.6, 0.48], [0.55, 0.38]], 0, 0, 0, {c: br, n: 14})
    b.lathe([[0.56, 0.39], [0, 0.45]], 0, 0, 0, {c: '#1c1208', n: 10})
    sprig(b, 0, 0.45, 0, 8, 0.5, 0.3, lf, 0.13)
    b.lathe([[0.19, 0.42], [0.11, 0.75], [0.08, 1.6], [0.075, 2.2], [0.14, 2.55]], 0, 0, 0, {c: [mix(gr0, '#000000', 0.15), gr1], n: 8})
    b.ring(0.11, 0.025, 0, 1.3, 0, {c: br, rx: PI / 2, m: 4, n: 8})
    // lattice vault crown: ribs that bloom out and curl, webbed with rings
    b.around(6, i => {
      const c = i % 2 ? gr1 : gr2
      b.bar(
        [[0, 2.2, 0.06], [0, 2.6, 0.22], [0, 2.95, 0.62], [0, 3.35, 0.92], [0, 3.55, 1.12], [0, 3.42, 1.26], [0, 3.27, 1.16]],
        t => 0.07 - 0.045 * t,
        {c, n: 4, seg: 14},
      )
      b.ring(0.17, 0.032, 0, 3.04, 0.62, {c, rx: -0.75, m: 3, n: 7})
      b.ring(0.11, 0.026, 0, 3.5, 0.7, {c: gr2, rx: -1.35, m: 3, n: 6})
      b.at(0, 0, 0, PI / 6, () => {
        b.ring(0.2, 0.032, 0, 3.35, 0.78, {c: i % 2 ? gr2 : gr1, rx: -0.95, m: 3, n: 7})
        b.ball(0.055, 0, 3.07, 0.8, {c: L.glow, glow: true, gem: true, s: [1, 1.5, 1]})
        b.box(0.012, 0.22, 0.012, 0, 3.21, 0.8, {c: br})
      })
    })
    b.ring(0.62, 0.028, 0, 3.0, 0, {c: br, rx: PI / 2, m: 3, n: 18})
    lantern(b, 0, 3.55, 0, 0.9)
    b.cyl(0.04, 0.8, 0, 2.9, 0, {c: br, n: 6})
  })
  const panel = b => {
    b.box(2, 0.09, 0.09, 0, 0.045, 0, {c: brd})
    b.box(1.94, 0.86, 0.035, 0.02, 0.5, 0, {c: gr0})
    for (let i = 0; i < 3; i++) {
      const x = -0.62 + i * 0.64
      b.ring(0.19, 0.028, x, 0.5, 0, {c: gr2, m: 3, n: 8, s: [1, 1.6, 1.2]})
      b.ball(0.055, x, 0.5, -0.02, {c: br, gem: true})
      if (i < 2) b.box(0.05, 0.66, 0.06, x + 0.32, 0.5, 0, {c: br})
    }
    b.box(1.94, 0.07, 0.08, 0.02, 0.9, 0, {c: br})
    b.box(1.94, 0.07, 0.06, 0.02, 0.975, 0, {c: red})
    rail2(b, 1.065, br, 0.042)
  }
  const post = (b, x) => {
    ch(b, 0.13, 0.1, 0.13, x, 0.05, 0, 0.02, {c: brd})
    b.lathe([[0.055, 0.09], [0.038, 0.4], [0.06, 0.55], [0.04, 1.05], [0.075, 1.09], [0, 1.17]], x, 0, 0, {c: br, n: 6})
  }
  define('rail_collect', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_collect', b => post(b, 0))
  define('queue_collect', b => {
    b.lathe([[0.18, 0], [0.17, 0.03], [0.05, 0.08], [0.028, 0.45], [0.028, 0.82], [0.055, 0.86], [0, 0.9]], 0, 0, 0, {c: br, n: 8})
    b.ball(0.05, 0, 0.925, 0, {c: br, detail: 0})
    swag(b, [0, 0.85, 0], [1.5, 0.85, 0], 0.24, 0.036, red, 10, 6)
    for (const x of [0.08, 1.42]) b.cyl(0.045, 0.06, x, 0.79, 0, {c: br, n: 6, rz: x < 1 ? 0.9 : -0.9})
  })
  define('stall_collect', b => {
    for (const x of [-1.1, 1.1])
      for (const z of [-0.1, 0.42]) {
        disc(b, 0.14, 0.1, x, 0.14, z, {c: brd, ry: PI / 2}, 10)
        disc(b, 0.05, 0.12, x, 0.14, z, {c: br, ry: PI / 2}, 6)
      }
    ch(b, 2.3, 0.08, 0.8, 0, 0.27, 0.14, 0.02, {c: br})
    ch(b, 2.2, 0.52, 0.72, 0, 0.57, 0.14, 0.05, {c: red})
    for (const x of [-0.72, 0, 0.72]) {
      b.slab(oct(0.56, 0.36, 0.08), 0.025, x, 0.55, -0.225, {c: gr0})
      rays(b, x, 0.43, -0.245, 0.21, 5, br)
    }
    ch(b, 2.34, 0.07, 0.86, 0, 0.865, 0.12, 0.025, {c: br})
    ch(b, 2.22, 0.03, 0.76, 0, 0.91, 0.12, 0.01, {c: ivory})
    steps(b, redd, ivory, br)
    // little proscenium: turned columns, scalloped pediment, velvet valance
    for (const x of [-1.16, 1.16])
      for (const z of [-0.3, 0.5])
        b.lathe([[0.06, 0.9], [0.03, 1.02], [0.045, 1.5], [0.028, 1.75], [0.035, 2.5], [0.07, 2.6]], x, 0, z, {c: br, n: 6})
    ch(b, 2.6, 0.1, 1.2, 0, 2.64, 0.1, 0.025, {c: br})
    ch(b, 2.46, 0.07, 1.06, 0, 2.72, 0.1, 0.02, {c: gr0})
    b.slab(valance(2.5, 0.1, 0.14, 7), 0.04, 0, 2.6, -0.47, {c: red})
    b.slab(valance(2.5, 0.02, 0.03, 14), 0.05, 0, 2.5, -0.475, {c: br})
    b.slab(fan(0.52, 9, 0.07), 0.07, 0, 2.73, -0.42, {c: red, s: [1.3, 0.72, 1]})
    rays(b, 0, 2.74, -0.465, 0.34, 7, br)
    for (const x of [-1.2, 1.2])
      b.lathe([[0.09, 0], [0.05, 0.05], [0.085, 0.12], [0, 0.22]], x, 2.7, -0.4, {c: br, n: 8})
    for (const s of [-1, 1]) {
      b.slab(
        [[0, 0], [0.3, 0], [0.14, -0.28], [0.07, -0.7], [0.0, -0.75]].map(([p, q]) => [s * p, q]),
        0.04,
        -s * 1.19,
        2.55,
        -0.34,
        {c: redd},
      )
      b.ball(0.045, -s * 1.12, 1.93, -0.37, {c: br, gem: true})
    }
    for (const x of [-0.65, 0.65]) {
      b.cyl(0.006, 0.18, x, 2.3, -0.28, {c: br, n: 3, open: true})
      lantern(b, x, 2.1, -0.28, 0.45, true)
    }
  })
}
