// Street furniture of the Orchard Trail: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_orchard' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix, shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, poly, ch, disc, steps, leaf, bloom, swag, openings, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== ORCHARD TRAIL: greenhouse ribs, roots, seed pods, cloches, river stones */
{
  const L = LANDS.orchard,
    [w0, w1, w2] = L.wall,
    [br, brd] = L.metal,
    [wd, wdd] = L.seat,
    [lf, lf2, bl] = L.leaf,
    stone = '#a99492',
    stoneD = '#6f5a62',
    pale = '#e4cfae',
    soil = '#2c1b18',
    pane = '#cfeee6'
  const rock = (b, x, y, z, r, c, sy = 0.55, ry = 0) => b.ball(r, x, y, z, {c, detail: 0, s: [1.15, sy, 1], ry})
  const root = (b, pts, r0, r1, c, n = 5, seg) => b.bar(pts, u => r0 + (r1 - r0) * u, {c, n, seg: seg || Math.max(4, pts.length * 2)})
  // glass bell with a brass rim and a shoot inside
  const cloche = (b, x, y, z, r, sh = true) => {
    b.lathe([[r, 0], [r, r * 1.1], [r * 0.72, r * 1.75], [0, r * 2.05]], x, y, z, {c: pane, glass: true, n: 8})
    b.ring(r * 1.02, 0.012, x, y + 0.01, z, {c: br, rx: PI / 2, m: 3, n: 10})
    b.ball(0.02 + r * 0.08, x, y + r * 2.12, z, {c: br, gem: true})
    if (sh) {
      b.cyl(0.008, r * 0.9, x, y + r * 0.45, z, {c: lf, n: 4, open: true})
      leaf(b, [x, y + r * 0.7, z], [x + r * 0.65, y + r * 1.15, z], r * 0.24, lf2, 0.02, 0.01)
      leaf(b, [x, y + r * 0.7, z], [x - r * 0.6, y + r * 1.05, z], r * 0.22, lf2, 0.02, 0.01)
    }
  }
  // seed pod lantern hanging with its tip down; y is its middle
  const pod = (b, x, y, z, s, n = 5) =>
    b.at(
      x,
      y,
      z,
      0,
      () => {
        b.lathe([[0, -0.2], [0.12, -0.12], [0.16, 0.02], [0.11, 0.14], [0.04, 0.18]], 0, 0, 0, {c: L.glow, glow: true, n: 8})
        b.around(n, () =>
          b.bar(
            [[0, 0.19, 0.035], [0, 0.14, 0.12], [0, 0.02, 0.17], [0, -0.12, 0.128], [0, -0.23, 0.01]],
            0.014,
            {c: br, n: 3, smooth: false},
          ),
        )
        b.around(n, (i, a) => leaf(b, [0, 0.2, 0], [0, 0.1 + (i % 2) * 0.04, 0.22], 0.07, lf, 0.09, 0.012), 0.6)
        b.ball(0.045, 0, 0.21, 0, {c: brd, detail: 0})
      },
      s,
    )
  define('bin_orchard', b => {
    for (const [x, z, r, c] of [
      [-0.6, -0.12, 0.17, stone],
      [-0.28, -0.15, 0.16, stoneD],
      [0.05, -0.12, 0.18, stone],
      [0.38, -0.15, 0.15, stoneD],
      [0.63, -0.11, 0.15, stone],
      [-0.45, 0.12, 0.18, stoneD],
      [0.4, 0.12, 0.19, stone],
    ])
      rock(b, x, 0.08, z, r, c, 0.6, x * 4)
    for (let i = 0; i < 10; i++) b.box(0.135, 0.6, 0.44, -0.63 + i * 0.14, 0.43, 0, {c: i % 2 ? wd : mix(wd, '#000000', 0.14)})
    for (const y of [0.2, 0.68]) ch(b, 1.46, 0.055, 0.49, 0, y, 0, 0.012, {c: br})
    ch(b, 1.5, 0.07, 0.55, 0, 0.755, 0, 0.025, {c: wdd})
    ch(b, 1.42, 0.37, 0.42, 0, 0.965, 0.02, 0.07, {c: pale})
    openings(b, 0.965, -0.195, brd)
    // greenhouse ribs over the top with a living sill
    for (const x of [-0.7, -0.233, 0.233, 0.7])
      b.bar([[x, 1.15, -0.2], [x, 1.27, -0.1], [x, 1.31, 0.03], [x, 1.27, 0.14], [x, 1.15, 0.23]], 0.017, {c: br, n: 4, seg: 8})
    b.cyl(0.018, 1.44, 0, 1.31, 0.03, {c: br, rz: PI / 2, n: 5})
    for (const x of [-0.47, 0, 0.47]) {
      leaf(b, [x, 1.16, 0.02], [x + 0.17, 1.29, -0.08], 0.06, lf2, 0.04)
      leaf(b, [x, 1.16, 0.02], [x - 0.15, 1.26, 0.1], 0.055, lf, 0.04)
    }
  })
  define('bin1_orchard', b => {
    for (let i = 0; i < 3; i++) {
      const a = (tau * i) / 3 + PI
      rock(b, sin(a) * 0.13, 0.045, cos(a) * 0.13, 0.13, i % 2 ? stone : stoneD, 0.5, a)
    }
    b.lathe([[0.1, 0.05], [0.23, 0.18], [0.27, 0.42], [0.23, 0.66], [0.18, 0.75]], 0, 0, 0, {c: [wdd, mix(wd, '#ffffff', 0.14)], n: 10})
    b.around(
      4,
      () =>
        b.bar(
          [[0, 0.06, 0.1], [0, 0.2, 0.24], [0, 0.42, 0.277], [0, 0.66, 0.235], [0, 0.77, 0.18], [0, 0.88, 0.22]],
          0.02,
          {c: br, smooth: false},
        ),
      PI / 4,
    )
    b.lathe([[0.18, 0.74], [0.22, 0.8], [0.19, 0.84], [0.14, 0.84], [0.12, 0.78]], 0, 0, 0, {c: br, n: 10})
    b.lathe([[0.125, 0.79], [0, 0.79]], 0, 0, 0, {c: HOLE, n: 10})
    b.around(5, (i, a) => leaf(b, [0, 0.82, 0.17], [0, 0.95 + (i % 2) * 0.05, 0.34], 0.09, i % 2 ? lf : lf2, 0.04, 0.015), 0.63)
    disc(b, 0.075, 0.04, 0, 0.45, -0.27, {c: pale}, 8)
    leaf(b, [0, 0.41, -0.3], [0, 0.52, -0.3], 0.03, lf, 0.0, 0.008)
  })
  define('bench_orchard', b => {
    for (const x of [-0.78, 0.08, 0.88]) {
      rock(b, x, 0.1, -0.03, 0.23, stone, 0.62, x)
      rock(b, x + 0.05, 0.25, 0, 0.17, stoneD, 0.62, x * 3)
    }
    for (let i = 0; i < 3; i++)
      ch(b, 2.14, 0.085, 0.17, 0, 0.405, -0.2 + i * 0.18, 0.03, {c: i % 2 ? mix(wd, '#ffffff', 0.12) : mix(wd, '#ffffff', 0.28)})
    for (const x of [-0.66, 0, 0.66]) {
      b.slab(
        [[-0.29, 0], [0.29, 0], [0.31, 0.14], [0.2, 0.26], [0, 0.33], [-0.2, 0.26], [-0.31, 0.14]],
        0.06,
        x,
        0.58,
        0.27,
        {c: lf, bevel: 0.012, rx: -0.13},
      )
      b.slab([[0, -0.07], [0.04, 0], [0, 0.08], [-0.04, 0]], 0.02, x, 0.73, 0.205, {c: br})
    }
    for (const x of [-1.0, -0.33, 0.33, 1.0])
      root(b, [[x, 0.3, 0.2], [x + 0.03, 0.55, 0.27], [x - 0.02, 0.74, 0.31], [x + 0.02, 0.86, 0.34]], 0.045, 0.022, wdd, 5, 6)
    // one living root climbs out of the ground and bends into the arm
    root(
      b,
      [
        [-0.98, 0, 0.3],
        [-1.1, 0.3, 0.2],
        [-1.08, 0.62, 0.14],
        [-1.06, 0.69, -0.08],
        [-1.07, 0.62, -0.25],
        [-1.03, 0.45, -0.24],
        [-1.09, 0.0, -0.27],
      ],
      0.07,
      0.05,
      wdd,
      6,
      22,
    )
    root(b, [[1.02, 0, 0.22], [0.98, 0.3, 0.26], [1.04, 0.5, 0.28]], 0.06, 0.035, wdd, 5, 5)
    leaf(b, [-1.09, 0.66, 0.08], [-1.22, 0.85, 0.16], 0.07, lf2, 0.04)
    leaf(b, [-1.07, 0.67, 0.05], [-1.2, 0.74, -0.12], 0.055, lf, 0.05)
  })
  define('perch_orchard', b => {
    rock(b, 0, 0.085, 0, 0.215, stoneD, 0.55, 0.4)
    rock(b, 0.015, 0.22, 0.01, 0.18, stone, 0.5, 1.4)
    rock(b, -0.01, 0.32, 0, 0.14, stoneD, 0.5, 2.3)
    b.lathe([[0.18, 0.36], [0.25, 0.39], [0.245, 0.43], [0.19, 0.455], [0, 0.46]], 0, 0, 0, {c: [wdd, wd], n: 11})
    b.ring(0.13, 0.008, 0, 0.459, 0, {c: wdd, rx: PI / 2, m: 3, n: 11})
    b.ring(0.06, 0.008, 0, 0.461, 0, {c: wdd, rx: PI / 2, m: 3, n: 9})
  })
  define('lamp_orchard', b => {
    for (let i = 0; i < 3; i++) {
      const a = (tau * i) / 3 + 0.4
      rock(b, sin(a) * 0.1, 0.05, cos(a) * 0.1, 0.11, i ? stone : stoneD, 0.6, a)
      root(
        b,
        [
          [sin(a) * 0.19, 0.02, cos(a) * 0.19],
          [sin(a) * 0.07, 0.3, cos(a) * 0.07],
          [sin(a + 2) * 0.04, 1, cos(a + 2) * 0.04],
          [sin(a + 4) * 0.04, 1.8, cos(a + 4) * 0.04],
          [sin(a + 6) * 0.02, 2.6, cos(a + 6) * 0.02],
        ],
        0.04,
        0.022,
        i ? wd : wdd,
        5,
        12,
      )
    }
    root(b, [[0, 2.55, 0], [0, 3.05, 0], [0.14, 3.27, 0], [0.34, 3.24, 0], [0.4, 3.1, 0]], 0.035, 0.018, wdd, 5, 10)
    shade(b, 0.4, 0, 0, [[0.25, 2.72], [0.2, 2.88], [0.13, 2.98], [0.03, 3.08]], [bl, lf2], L.glow, {n: 8, up: 2.96, r: 0.08})
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        c = cos(a),
        d = sin(a),
        q = 0.42
      b.tri(
        [0.4 + cos(a - q) * 0.24, 2.725, sin(a - q) * 0.24],
        [0.4 + cos(a + q) * 0.24, 2.725, sin(a + q) * 0.24],
        [0.4 + c * 0.34, 2.63, d * 0.34],
        {c: bl},
      )
      b.tri(
        [0.4 + cos(a + q) * 0.24, 2.725, sin(a + q) * 0.24],
        [0.4 + cos(a - q) * 0.24, 2.725, sin(a - q) * 0.24],
        [0.4 + c * 0.34, 2.63, d * 0.34],
        {c: mix(bl, '#ffffff', 0.3)},
      )
    }
    leaf(b, [0, 2.7, 0], [-0.4, 2.95, 0.05], 0.11, lf, 0.12)
    leaf(b, [0.05, 3.18, 0], [-0.16, 3.3, 0], 0.08, lf2, 0.06)
    leaf(b, [0, 1.9, 0], [0.26, 2.15, 0], 0.08, lf2, 0.05)
    b.ring(0.06, 0.016, 0, 2.5, 0, {c: br, rx: PI / 2, m: 4, n: 8})
    b.ring(0.06, 0.016, 0, 0.95, 0, {c: br, rx: PI / 2, m: 4, n: 8})
  })
  define(
    'pendant_orchard',
    b => {
      b.lathe([[0, -0.03], [0.09, -0.025], [0.11, 0]], 0, 0, 0, {c: brd, n: 8})
      root(b, [[0, 0, 0], [0.04, -0.2, 0], [-0.03, -0.4, 0], [0, -0.55, 0]], 0.016, 0.014, wdd, 4, 8)
      b.around(3, i => leaf(b, [0, -0.18 - i * 0.1, 0], [0, -0.2 - i * 0.1, 0.2], 0.06, i % 2 ? lf : lf2, 0.05, 0.01))
      b.lathe([[0.34, -1.08], [0.33, -0.86], [0.24, -0.66], [0.08, -0.56], [0, -0.55]], 0, 0, 0, {c: pane, glass: true, n: 10})
      b.ring(0.345, 0.022, 0, -1.08, 0, {c: br, rx: PI / 2, m: 4, n: 20})
      b.lathe([[0.1, -0.58], [0.09, -0.52], [0, -0.5]], 0, 0, 0, {c: br, n: 8})
      b.around(5, () =>
        b.bar([[0, -0.56, 0.075], [0, -0.66, 0.245], [0, -0.86, 0.335], [0, -1.08, 0.345]], 0.013, {c: br, n: 3, smooth: false}),
      )
      b.lathe([[0, -1.12], [0.1, -1.04], [0.15, -0.92], [0.09, -0.78], [0, -0.72]], 0, 0, 0, {c: L.glow, glow: true, n: 8})
      b.around(5, () => leaf(b, [0, -0.74, 0], [0, -0.8, 0.2], 0.06, br, 0.05, 0.01), 0.6)
      b.cyl(0.008, 0.14, 0, -1.18, 0, {c: br, n: 4})
      b.ball(0.045, 0, -1.255, 0, {c: bl, gem: true, s: [1, 1.4, 1]})
    },
    {ground: false},
  )
  define(
    'sconce_orchard',
    b => {
      b.slab(poly(9, 0.09, 0.14), 0.04, 0, 0, -0.02, {c: wdd, bevel: 0.008})
      root(b, [[0, -0.1, -0.04], [0.02, 0.14, -0.1], [0, 0.2, -0.19], [0, 0.13, -0.22]], 0.022, 0.012, br, 4, 8)
      shade(b, 0, 0, -0.22, [[0.13, -0.14], [0.1, 0.0], [0.03, 0.1]], [bl, lf2], L.glow, {up: 0.02, r: 0.05})
      leaf(b, [0, -0.08, -0.04], [-0.2, 0.02, -0.08], 0.06, lf2, 0.04, 0.01)
    },
    {ground: false},
  )
  define('planter_orchard', b => {
    b.box(1.6, 0.44, 0.52, 0, 0.23, 0, {c: stoneD})
    let x = -0.8
    for (const [r, c] of [[0.16, stone], [0.13, pale], [0.18, stone], [0.14, stoneD], [0.16, pale], [0.14, stone]]) {
      rock(b, x + r * 0.55, 0.14, -0.24, r, c, 0.85, r * 20)
      x += r * 1.75
    }
    for (let i = 0; i < 7; i++) rock(b, -0.72 + i * 0.24, 0.38, -0.24 + (i % 2) * 0.02, 0.135, i % 3 ? stone : pale, 0.7, i * 1.7)
    for (const s of [-1, 1]) {
      rock(b, s * 0.8, 0.15, 0.05, 0.17, stone, 0.9, s)
      rock(b, s * 0.79, 0.38, 0.02, 0.14, pale, 0.7, s * 2)
    }
    ch(b, 1.78, 0.06, 0.68, 0, 0.515, 0, 0.02, {c: wd})
    b.box(1.62, 0.02, 0.52, 0, 0.55, 0, {c: soil})
    cloche(b, -0.55, 0.55, -0.07, 0.16)
    cloche(b, 0.5, 0.55, -0.1, 0.13)
    for (const [x, h, i] of [[-0.22, 1.2, 0], [0.2, 1.42, 1], [0.72, 0.95, 2]]) {
      root(b, [[x, 0.54, 0.1], [x + 0.05, h * 0.75, 0.08], [x - 0.02, h, 0.1]], 0.026, 0.012, lf, 4, 6)
      for (let k = 0; k < 6; k++) {
        const a = (tau * k) / 6 + i,
          y = 0.68 + ((h - 0.75) * k) / 6
        leaf(b, [x, y, 0.09], [x + sin(a) * 0.3, y + 0.16, 0.09 + cos(a) * 0.24], 0.09, k % 2 ? lf : lf2, 0.07, 0.014)
      }
      b.ball(0.075, x - 0.02, h + 0.04, 0.1, {c: bl, detail: 0, s: [1, 1.5, 1]})
      for (const s of [-1, 1]) leaf(b, [x - 0.02, h - 0.03, 0.1], [x - 0.02 + s * 0.11, h + 0.07, 0.1], 0.04, lf2, 0.01, 0.008)
    }
    for (const [x, z] of [[-0.78, -0.2], [0.02, -0.16], [0.3, -0.22]])
      bloom(b, x, 0.6, z, 0.085, pale, bl)
  })
  define('tree_orchard', b => {
    for (let i = 0; i < 13; i++) {
      const a = (tau * i) / 13
      rock(b, sin(a) * 0.6, 0.13, cos(a) * 0.6, 0.18, [stone, stoneD, pale][i % 3], 0.85, a)
    }
    b.lathe(
      [[0.62, 0.2], [0.66, 0.36], [0.74, 0.39], [0.75, 0.44], [0.71, 0.47], [0.58, 0.47], [0.54, 0.4]],
      0,
      0,
      0,
      {c: [wdd, wd], n: 16},
    )
    b.lathe([[0.55, 0.4], [0, 0.46]], 0, 0, 0, {c: soil, n: 10})
    for (let i = 0; i < 3; i++) {
      const s = (tau * i) / 3,
        P = (t, r, y) => [sin(s + t) * r, y, cos(s + t) * r]
      root(
        b,
        [
          P(0, 0.52, 0.42),
          P(0.3, 0.2, 0.62),
          P(1.4, 0.11, 1.2),
          P(2.6, 0.09, 1.8),
          P(3.5, 0.12, 2.3),
          P(3.9, 0.42, 2.75),
          P(3.9, 0.66, 3.05),
        ],
        0.11,
        0.035,
        i === 1 ? wd : wdd,
        6,
        18,
      )
    }
    root(b, [[0, 2.1, 0], [0.06, 2.8, 0], [0, 3.3, 0]], 0.09, 0.03, wd, 5, 6)
    // canopy: dense clumps under great faceted leaves
    for (const [x, y, z, r, c] of [
      [0, 3.02, 0, 0.6, lf],
      [-0.55, 2.72, 0.12, 0.42, mix(lf, '#000000', 0.15)],
      [0.58, 2.76, -0.1, 0.44, mix(lf, '#000000', 0.15)],
      [0.08, 2.74, -0.52, 0.4, lf],
      [-0.05, 2.78, 0.55, 0.4, lf],
      [0.1, 3.38, 0.05, 0.4, lf2],
    ])
      b.ball(r, x, y, z, {c, detail: 0, s: [1.15, 0.62, 1.15], ry: x * 4 + z})
    const crown = (y, n, len, up, w, from, c) => {
      for (let i = 0; i < n; i++) {
        const a = from + (tau * i) / n
        leaf(b, [sin(a) * 0.12, y, cos(a) * 0.12], [sin(a) * len, y + up, cos(a) * len], w, i % 2 ? c : mix(c, '#000000', 0.18), 0.3, 0.05)
      }
    }
    crown(2.55, 7, 1.15, -0.12, 0.3, 0.2, lf)
    crown(2.95, 7, 0.95, 0.16, 0.28, 0.65, lf2)
    crown(3.25, 6, 0.66, 0.3, 0.22, 0, lf)
    crown(3.32, 5, 0.32, 0.55, 0.16, 0.5, lf2)
    for (const [x, y, z] of [[-0.7, 2.34, -0.3], [0.55, 2.3, -0.55], [0.78, 2.42, 0.35], [-0.3, 2.38, 0.72], [0.12, 2.62, -0.82]]) {
      b.cyl(0.006, 0.24, x, y + 0.16, z, {c: br, n: 3, open: true})
      b.lathe([[0, -0.13], [0.075, -0.04], [0.065, 0.05], [0, 0.09]], x, y, z, {c: bl, n: 6})
      b.lathe([[0.06, 0.04], [0.02, 0.1], [0, 0.11]], x, y, z, {c: br, n: 6})
    }
    pod(b, -0.08, 2.24, -0.3, 0.75)
  })
  const panel = b => {
    b.box(2, 0.14, 0.12, 0, 0.07, 0, {c: stoneD})
    b.box(1.94, 0.83, 0.012, 0.02, 0.56, 0, {c: pane, glass: true})
    b.box(1.94, 0.3, 0.05, 0.02, 0.27, 0, {c: wd})
    for (let i = 0; i < 7; i++) b.box(0.012, 0.3, 0.06, -0.72 + i * 0.25, 0.27, 0, {c: wdd})
    b.box(1.94, 0.04, 0.06, 0.02, 0.43, 0, {c: br})
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5
      b.bar(
        [[x - 0.25, 0.44, -0.012], [x - 0.2, 0.74, -0.012], [x, 0.95, -0.012], [x + 0.2, 0.74, -0.012], [x + 0.25, 0.44, -0.012]],
        0.017,
        {c: br, n: 3, smooth: false},
      )
      b.box(0.026, 0.56, 0.04, x + 0.25, 0.72, 0, {c: br})
    }
    ch(b, 2, 0.08, 0.1, 0, 1.06, 0, 0.025, {c: wdd})
  }
  const post = (b, x) => {
    rock(b, x, 0.07, 0, 0.1, stone, 0.8, 1)
    b.cyl(0.052, 1, x, 0.56, 0, {c: wdd, n: 6})
    b.lathe([[0.052, 0], [0.078, 0.05], [0.05, 0.1], [0, 0.15]], x, 1.04, 0, {c: br, n: 6})
  }
  define('rail_orchard', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_orchard', b => post(b, 0))
  define('queue_orchard', b => {
    rock(b, 0, 0.05, 0, 0.15, stoneD, 0.55, 0.5)
    rock(b, 0.02, 0.11, 0, 0.09, stone, 0.6, 2)
    root(b, [[0, 0.08, 0], [0.025, 0.35, 0], [-0.02, 0.62, 0], [0, 0.86, 0]], 0.035, 0.027, wdd, 6, 10)
    b.ball(0.05, 0, 0.9, 0, {c: br, detail: 0})
    leaf(b, [0, 0.9, 0], [-0.14, 0.99, 0], 0.045, lf2, 0.02, 0.01)
    swag(b, [0, 0.84, 0], [1.5, 0.84, 0], 0.2, 0.022, lf, 10, 4)
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const y = 0.84 - 0.4 * 2 * t * (1 - t)
      leaf(b, [1.5 * t, y, 0], [1.5 * t + 0.11, y + (t % 0.4 < 0.3 ? 0.08 : -0.09), -0.04], 0.045, lf2, 0.01, 0.008)
    }
  })
  define('stall_orchard', b => {
    for (const x of [-1.17, 1.17]) {
      b.ring(0.29, 0.06, x, 0.35, 0.14, {c: wdd, ry: PI / 2, m: 4, n: 12})
      for (let i = 0; i < 3; i++) b.box(0.06, 0.54, 0.06, x, 0.35, 0.14, {c: wd, rx: (i * PI) / 3})
      disc(b, 0.09, 0.14, x, 0.35, 0.14, {c: br, ry: PI / 2}, 8)
    }
    for (let i = 0; i < 13; i++) b.box(0.165, 0.56, 0.72, -1.02 + i * 0.17, 0.55, 0.14, {c: i % 2 ? wd : mix(wd, '#000000', 0.14)})
    for (const y of [0.34, 0.76]) b.box(2.23, 0.045, 0.75, 0, y, 0.14, {c: br})
    ch(b, 2.32, 0.07, 0.86, 0, 0.865, 0.12, 0.025, {c: wdd})
    ch(b, 2.2, 0.03, 0.76, 0, 0.91, 0.12, 0.01, {c: pale})
    steps(b, wdd, pale, br)
    // glasshouse canopy on brass ribs
    const prof = [[-0.68, 2.55], [-0.45, 2.76], [-0.12, 2.89], [0.1, 2.91], [0.34, 2.88], [0.56, 2.76], [0.76, 2.55]]
    for (const x of [-1.28, -0.64, 0, 0.64, 1.28]) {
      b.bar(
        prof.map(([z, y]) => [x, y, z]),
        0.024,
        {c: br, n: 4, smooth: false},
      )
    }
    for (const i of [0, 3, 6]) {
      const [z, y] = prof[i]
      b.cyl(0.026, 2.6, 0, y, z, {c: br, rz: PI / 2, n: 5})
    }
    for (let i = 0; i < 6; i++) {
      const [z0, y0] = prof[i],
        [z1, y1] = prof[i + 1]
      b.tri([-1.28, y0, z0], [1.28, y1, z1], [1.28, y0, z0], [-1.28, y0, z0], [-1.28, y1, z1], [1.28, y1, z1], {c: pane, glass: true})
    }
    for (const x of [-1.17, 1.17])
      for (const [z, h] of [[-0.34, 2.66], [0.5, 2.77]])
        root(b, [[x, 0.88, z], [x + 0.035, 1.4, z], [x - 0.03, 2, z], [x, h, z]], 0.042, 0.03, wdd, 5, 9)
    // vine along the eave
    for (let i = 0; i < 11; i++) {
      const x = -1.22 + i * 0.244
      leaf(b, [x, 2.57, -0.68], [x + (i % 2 ? 0.2 : -0.18), 2.44 + (i % 3) * 0.06, -0.76], 0.085, i % 2 ? lf : lf2, 0.05, 0.012)
      leaf(b, [x, 2.58, -0.67], [x + 0.12, 2.74, -0.66], 0.07, i % 2 ? lf2 : lf, 0.03, 0.012)
      if (i % 3 == 1) {
        b.cyl(0.005, 0.2, x, 2.45, -0.72, {c: br, n: 3, open: true})
        b.ball(0.05, x, 2.33, -0.72, {c: bl, detail: 0, s: [1, 1.4, 1]})
      }
    }
    b.bar([[-1.28, 2.55, -0.68], [-0.4, 2.6, -0.71], [0.4, 2.54, -0.71], [1.28, 2.56, -0.68]], 0.02, {c: lf, n: 4, seg: 12})
    pod(b, -0.75, 2.24, -0.3, 0.65)
    pod(b, 0.75, 2.24, -0.3, 0.65)
    for (const x of [-0.75, 0.75]) b.cyl(0.006, 0.5, x, 2.62, -0.3, {c: br, n: 3, open: true})
  })
}
