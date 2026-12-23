// Street furniture of Paper Lane: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_paper' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, star, ch, disc, steps, hull, leaf, sprig, swag, openings, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== PAPER LANE: timber frames, pleats, scrolls, ink drops, stars */
{
  const L = LANDS.paper,
    [n0, n1, cr] = L.wall,
    [br, brd] = L.metal,
    [pa, pad] = L.seat,
    [lf, sand, red] = L.leaf,
    teal = '#2f9a96',
    timber = n0,
    cord = L.pop
  // rolled scroll lying along x: cream roll, red bands, brass pins
  const scroll = (b, len, r, x, y, z, o = {}) =>
    b.at(x, y, z, o.ry || 0, () => {
      b.cyl(r, len, 0, 0, 0, {c: o.c || pa, rz: PI / 2, n: o.n || 10})
      for (const s of [-1, 1]) {
        b.cyl(r * 1.08, len * 0.1, s * len * 0.4, 0, 0, {c: red, rz: PI / 2, n: o.n || 10, open: true})
        disc(b, r * 0.55, 0.02, s * (len / 2 + 0.006), 0, 0, {c: br, ry: PI / 2}, 8)
        b.cyl(r * 0.16, 0.07, s * (len / 2 + 0.04), 0, 0, {c: brd, rz: PI / 2, n: 5})
      }
    })
  const sta = (b, R, d, x, y, z, c = red, o = {}) => b.slab(star(5, R, R * 0.46), d, x, y, z, {c, ...o})
  const drop = (b, x, y, z, r, c, o = {}) =>
    b.lathe([[0, -r], [r * 0.75, -r * 0.68], [r, 0], [r * 0.62, r * 0.8], [0, r * 2]], x, y, z, {c, n: 6,...o})
  // pleated strip: zigzag in depth, hanging from y
  const pleats = (b, x0, x1, y, h, z, n, c1, c2, drop_ = 0.0) => {
    const s = (x1 - x0) / n
    for (let i = 0; i < n; i++) {
      const a = x0 + s * i,
        m = a + s / 2,
        e = a + s
      b.tri([a, y, z], [a, y - h, z], [m, y - h - drop_, z - 0.05], [a, y, z], [m, y - h - drop_, z - 0.05], [m, y, z - 0.05], {c: c1})
      b.tri([m, y, z - 0.05], [m, y - h - drop_, z - 0.05], [e, y - h, z], [m, y, z - 0.05], [e, y - h, z], [e, y, z], {c: c2})
    }
  }
  define('bin_paper', b => {
    for (const x of [-0.7, 0.7]) {
      for (const z of [-0.21, 0.21]) {
        b.box(0.09, 1.14, 0.09, x, 0.57, z, {c: timber})
      }
      b.box(0.14, 0.06, 0.55, x, 0.03, 0, {c: brd})
    }
    b.box(1.34, 0.58, 0.4, 0, 0.43, 0, {c: pa})
    for (const y of [0.15, 0.74]) ch(b, 1.46, 0.07, 0.5, 0, y, 0, 0.015, {c: timber})
    for (const x of [-0.23, 0.23]) b.box(0.045, 0.56, 0.04, x, 0.44, -0.205, {c: timber})
    sta(b, 0.15, 0.03, 0, 0.44, -0.21)
    for (const x of [-0.46, 0.46])
      b.bar(
        [[x - 0.14, 0.34, -0.21], [x - 0.04, 0.48, -0.21], [x + 0.04, 0.4, -0.21], [x + 0.14, 0.54, -0.21]],
        0.022,
        {c: teal, n: 4, seg: 9},
      )
    b.box(1.34, 0.38, 0.4, 0, 0.965, 0.01, {c: n1})
    openings(b, 0.955, -0.195, br)
    ch(b, 1.5, 0.07, 0.55, 0, 1.19, 0, 0.02, {c: timber})
    pleats(b, -0.72, 0.72, 1.175, 0.04, -0.24, 8, cr, sand, 0.035)
    scroll(b, 1.1, 0.055, 0, 1.28, 0.02)
  })
  define('bin1_paper', b => {
    ch(b, 0.5, 0.07, 0.5, 0, 0.035, 0, 0.02, {c: timber})
    b.lathe([[0.22, 0.06], [0.23, 0.1], [0.23, 0.76], [0.22, 0.8]], 0, 0, 0, {c: pa, n: 14})
    for (const y of [0.13, 0.72])
      b.lathe([[0.232, -0.045], [0.245, -0.03], [0.245, 0.03], [0.232, 0.045]], 0, y, 0, {c: red, n: 14})
    b.lathe([[0.22, 0.8], [0.26, 0.83], [0.25, 0.88], [0.15, 0.89], [0.13, 0.82]], 0, 0, 0, {c: timber, n: 14})
    b.lathe([[0.135, 0.83], [0, 0.83]], 0, 0, 0, {c: HOLE, n: 14})
    b.ring(0.145, 0.012, 0, 0.892, 0, {c: br, rx: PI / 2, m: 3, n: 14})
    // the loose end of the roll
    b.bar([[-0.17, 0.45, -0.17], [0, 0.5, -0.24], [0.14, 0.4, -0.2]], 0.02, {c: teal, n: 4, seg: 8})
    sta(b, 0.085, 0.025, 0.02, 0.33, -0.232)
  })
  define('bench_paper', b => {
    for (const x of [-0.96, 0, 0.96]) {
      for (const z of [-0.21, 0.23]) b.box(0.09, 0.37, 0.09, x, 0.185, z, {c: timber})
      b.box(0.07, 0.07, 0.44, x, 0.12, 0.01, {c: timber})
    }
    ch(b, 2.16, 0.08, 0.58, 0, 0.36, 0, 0.015, {c: timber})
    for (const x of [-0.66, 0, 0.66]) ch(b, 0.645, 0.08, 0.53, x, 0.425, -0.02, 0.035, {c: pa})
    for (const x of [-1.04, 1.04]) b.box(0.08, 0.52, 0.08, x, 0.65, 0.26, {c: timber, rx: -0.08})
    ch(b, 2.2, 0.07, 0.09, 0, 0.9, 0.29, 0.015, {c: timber})
    b.box(2.06, 0.045, 0.05, 0, 0.56, 0.255, {c: timber})
    for (let i = 0; i < 12; i++) {
      const x = -0.99 + i * 0.172,
        d = i % 2 ? 0.028 : 0
      b.box(0.176, 0.28, 0.02, x + 0.04, 0.72, 0.265 + d * 0.6, {c: i % 2 ? sand : pa, ry: i % 2 ? 0.3 : -0.3})
    }
    for (const x of [-0.66, 0, 0.66]) {
      disc(b, 0.095, 0.035, x, 0.73, 0.23, {c: cr}, 10)
      sta(b, 0.085, 0.02, x, 0.73, 0.205)
    }
    b.box(0.07, 0.22, 0.07, -1.06, 0.5, -0.19, {c: timber})
    b.box(0.07, 0.22, 0.07, -1.06, 0.5, 0.14, {c: timber})
    scroll(b, 0.47, 0.085, -1.07, 0.65, 0, {ry: PI / 2})
  })
  define('perch_paper', b => {
    b.lathe([[0.21, 0], [0.22, 0.03], [0.19, 0.05]], 0, 0, 0, {c: timber, n: 8})
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16,
        c = (tau * (i + 1)) / 16,
        r = i % 2 ? 0.215 : 0.155,
        q = i % 2 ? 0.155 : 0.215,
        P = (t, R, y) => [sin(t) * R, y, cos(t) * R]
      b.tri(P(a, r, 0.04), P(a, r, 0.37), P(c, q, 0.37), P(a, r, 0.04), P(c, q, 0.37), P(c, q, 0.04), {c: i % 2 ? pa : pad})
    }
    b.lathe([[0.14, 0.36], [0.25, 0.365], [0.25, 0.41], [0.21, 0.415]], 0, 0, 0, {c: timber, n: 12})
    b.lathe([[0.22, 0.41], [0.2, 0.45], [0, 0.462]], 0, 0, 0, {c: pa, n: 12})
    sta(b, 0.085, 0.012, 0, 0.463, 0, red, {rx: -PI / 2})
  })
  const lantern = (b, y, s) =>
    b.at(
      0,
      y,
      0,
      0,
      () => {
        b.lathe([[0.13, -0.22], [0.23, -0.04], [0.23, 0.05], [0.13, 0.2]], 0, 0, 0, {c: L.glow, glow: true, n: 6, ry: PI / 6})
        for (let i = 0; i < 6; i++) {
          const a = PI / 6 + (tau * i) / 6
          b.bar(
            [
              [sin(a) * 0.135, -0.22, cos(a) * 0.135],
              [sin(a) * 0.235, -0.04, cos(a) * 0.235],
              [sin(a) * 0.235, 0.05, cos(a) * 0.235],
              [sin(a) * 0.135, 0.2, cos(a) * 0.135],
            ],
            0.014,
            {c: timber, smooth: false, n: 3},
          )
        }
        b.lathe([[0, -0.27], [0.14, -0.25], [0.15, -0.21], [0.12, -0.2]], 0, 0, 0, {c: red, n: 6, ry: PI / 6})
        b.lathe([[0.12, 0.19], [0.17, 0.2], [0.1, 0.27], [0, 0.3]], 0, 0, 0, {c: red, n: 6, ry: PI / 6})
      },
      s,
    )
  define('lamp_paper', b => {
    ch(b, 0.42, 0.12, 0.42, 0, 0.06, 0, 0.035, {c: brd})
    ch(b, 0.25, 0.3, 0.25, 0, 0.26, 0, 0.03, {c: timber})
    b.box(0.1, 2.75, 0.1, 0, 1.72, 0, {c: timber})
    for (const y of [0.45, 2.55]) b.box(0.14, 0.07, 0.14, 0, y, 0, {c: br})
    // bracket arm and hanging lantern, one side only, like a shop sign
    b.box(0.55, 0.08, 0.07, 0.15, 3.14, 0, {c: timber})
    b.bar([[0, 2.72, 0], [0.12, 2.95, 0], [0.3, 3.1, 0]], 0.022, {c: timber, n: 4, seg: 5})
    b.cyl(0.009, 0.14, 0.29, 3.06, 0, {c: br, n: 4, open: true})
    shade(b, 0.29, 0, 0, [[0.29, 2.66], [0.17, 2.82], [0.2, 2.84], [0.06, 3.0]], [pa, cr], L.glow, {n: 8, up: 2.86, r: 0.08})
    b.at(0.29, 0, 0, 0, () =>
      b.around(8, () =>
        b.bar([[0, 2.67, 0.288], [0, 2.83, 0.17]], 0.01, {c: red, n: 3, smooth: false}),
      ),
    )
    b.lathe([[0.09, 3.09], [0.02, 3.24], [0, 3.26]], 0, 0, 0, {c: red, n: 4, ry: PI / 4})
    sta(b, 0.07, 0.03, 0, 3.3, 0, br)
  })
  define(
    'pendant_paper',
    b => {
      ch(b, 0.2, 0.04, 0.2, 0, -0.02, 0, 0.01, {c: timber})
      b.cyl(0.008, 0.4, 0, -0.22, 0, {c: br, n: 4})
      b.lathe([[0, -0.37], [0.13, -0.39], [0.14, -0.45], [0.1, -0.46]], 0, 0, 0, {c: red, n: 12})
      const prof = []
      for (let i = 0; i <= 10; i++) {
        const t = i / 10,
          r = 0.1 + 0.3 * sin(PI * (0.08 + 0.84 * t)) - 0.0
        prof.push([r * (i % 2 ? 1 : 0.86), -1.04 + t * 0.59])
      }
      b.lathe(prof, 0, 0, 0, {c: L.glow, glow: true, n: 12})
      for (const i of [3, 7]) b.ring(prof[i][0] * 0.99, 0.008, 0, prof[i][1], 0, {c: pad, rx: PI / 2, m: 3, n: 12})
      b.lathe([[0.09, -1.03], [0.15, -1.05], [0.13, -1.11], [0, -1.12]], 0, 0, 0, {c: red, n: 12})
      b.cyl(0.008, 0.08, 0, -1.15, 0, {c: br, n: 4})
      b.lathe([[0, -1.3], [0.055, -1.29], [0.022, -1.19], [0, -1.17]], 0, 0, 0, {c: cord, n: 6})
    },
    {ground: false},
  )
  define(
    'sconce_paper',
    b => {
      ch(b, 0.1, 0.34, 0.03, 0, 0, -0.015, 0.008, {c: timber})
      // a folded fan
      const n = 8,
        P = (i, r) => {
          const a = PI * (0.06 + (0.88 * i) / n)
          return [cos(a) * r, -0.12 + sin(a) * r, i % 2 ? -0.09 : -0.045]
        }
      for (let i = 0; i < n; i++) {
        b.tri([0, -0.12, -0.07], P(i, 0.3), P(i + 1, 0.3), {c: i % 2 ? cr : sand})
        b.bar([[0, -0.12, -0.08], P(i, 0.31)], 0.006, {c: timber, smooth: false, n: 3})
      }
      b.ball(0.07, 0, -0.13, -0.12, {c: L.glow, glow: true, detail: 1})
      b.box(0.16, 0.025, 0.06, 0, -0.2, -0.1, {c: br})
      sta(b, 0.045, 0.02, 0, -0.12, -0.195, red)
    },
    {ground: false},
  )
  define('planter_paper', b => {
    for (const x of [-0.85, 0.85]) for (const z of [-0.3, 0.3]) b.box(0.1, 0.56, 0.1, x, 0.28, z, {c: timber})
    b.box(1.68, 0.36, 0.56, 0, 0.3, 0, {c: n1})
    pleats(b, -0.8, 0.8, 0.48, 0.36, -0.285, 10, pa, sand)
    for (const y of [0.1, 0.52]) ch(b, 1.8, 0.06, 0.7, 0, y, 0, 0.015, {c: timber})
    b.box(1.64, 0.02, 0.56, 0, 0.555, 0, {c: '#2a1410'})
    // alien reeds with ink-drop heads, and pinwheel stars
    for (const [x, z, h, c] of [
      [-0.66, 0.05, 1.12, lf],
      [-0.5, -0.08, 0.9, red],
      [-0.14, 0.08, 1.38, teal],
      [0.12, -0.05, 1.05, lf],
      [0.52, 0.06, 1.22, red],
      [0.7, -0.08, 0.86, teal],
    ]) {
      b.bar([[x, 0.54, z], [x + 0.04, (h + 0.54) / 2, z], [x - 0.01, h, z]], 0.014, {c: timber, n: 4, seg: 5})
      drop(b, x - 0.01, h + 0.04, z, 0.075, c)
    }
    for (const [x, i] of [[-0.55, 0], [0.03, 1], [0.57, 2]])
      for (let k = 0; k < 5; k++) {
        const a = (tau * k) / 5 + i
        leaf(b, [x, 0.56, 0], [x + sin(a) * 0.3, 0.76 + (k % 2) * 0.12, cos(a) * 0.26], 0.07, k % 2 ? lf : teal, 0.09, 0.012)
      }
    for (const [x, y] of [[-0.33, 1.02], [0.34, 0.92]]) {
      b.cyl(0.01, y - 0.54, x, (y + 0.54) / 2, -0.12, {c: br, n: 4, open: true})
      sta(b, 0.12, 0.035, x, y, -0.12, sand)
      disc(b, 0.03, 0.05, x, y, -0.12, {c: red}, 6)
    }
  })
  define('tree_paper', b => {
    b.lathe([[0.68, 0], [0.7, 0.05], [0.64, 0.08]], 0, 0, 0, {c: timber, n: 12})
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24,
        c = (tau * (i + 1)) / 24,
        r = i % 2 ? 0.68 : 0.6,
        q = i % 2 ? 0.6 : 0.68,
        P = (t, R, y) => [sin(t) * R, y, cos(t) * R]
      b.tri(P(a, r, 0.07), P(a, r, 0.39), P(c, q, 0.39), P(a, r, 0.07), P(c, q, 0.39), P(c, q, 0.07), {c: i % 2 ? pa : pad})
    }
    b.lathe([[0.6, 0.38], [0.75, 0.4], [0.74, 0.47], [0.62, 0.48], [0.55, 0.39]], 0, 0, 0, {c: timber, n: 12})
    b.lathe([[0.56, 0.39], [0, 0.46]], 0, 0, 0, {c: '#2a1410', n: 10})
    sprig(b, 0, 0.46, 0, 8, 0.45, 0.24, teal, 0.09)
    // timber gantry with two great rolls and a star crown
    for (const x of [-0.2, 0.2]) {
      b.box(0.1, 2.75, 0.1, x, 1.8, 0, {c: timber})
      b.box(0.14, 0.08, 0.14, x, 0.62, 0, {c: br})
    }
    b.box(0.5, 0.07, 0.09, 0, 1.95, 0, {c: timber})
    for (const y of [2.42, 2.98]) {
      scroll(b, y < 2.5 ? 1.6 : 1.3, y < 2.5 ? 0.2 : 0.17, 0, y, 0, {n: 12})
      for (const x of [-0.2, 0.2]) b.box(0.12, 0.14, 0.14, x, y, 0, {c: br})
    }
    // ink strokes across the rolls
    for (const [y, r] of [[2.42, 0.21], [2.98, 0.18]]) {
      b.bar(
        [[-0.42, y - 0.05, -r + 0.01], [-0.2, y + 0.05, -r - 0.04], [0.14, y - 0.06, -r - 0.04], [0.42, y + 0.03, -r + 0.01]],
        0.022,
        {c: teal, n: 4, seg: 10},
      )
      sta(b, 0.085, 0.02, -0.05, y, -r - 0.065)
    }
    b.box(0.66, 0.08, 0.14, 0, 3.22, 0, {c: timber})
    for (const s of [-1, 1]) {
      b.box(0.36, 0.06, 0.14, s * 0.46, 3.27, 0, {c: timber, rz: s * 0.38})
      b.cyl(0.006, 0.26, s * 0.56, 3.19, 0, {c: br, n: 3, open: true})
      b.at(s * 0.56, 2.98, 0, 0, () =>
        b.lathe([[0, -0.14], [0.1, -0.07], [0.1, 0.06], [0, 0.11]], 0, 0, 0, {c: L.glow, glow: true, n: 6}),
      )
    }
    disc(b, 0.34, 0.07, 0, 3.6, 0, {c: cr}, 16)
    sta(b, 0.33, 0.13, 0, 3.6, 0, red, {bevel: 0.012})
    sta(b, 0.15, 0.19, 0, 3.6, 0, br)
  })
  const panel = b => {
    b.box(2, 0.08, 0.09, 0, 0.04, 0, {c: brd})
    b.box(1.94, 0.9, 0.03, 0.02, 0.52, 0, {c: pa})
    for (const x of [-0.35, 0.3]) b.box(0.05, 0.92, 0.07, x, 0.52, 0, {c: timber})
    b.box(1.94, 0.05, 0.065, 0.02, 0.3, 0, {c: timber})
    for (const [x, c] of [[-0.67, teal], [0.65, teal]])
      b.bar(
        [[x - 0.24, 0.55, -0.022], [x - 0.08, 0.75, -0.022], [x + 0.08, 0.56, -0.022], [x + 0.24, 0.74, -0.022]],
        0.026,
        {c, n: 3, seg: 9},
      )
    disc(b, 0.2, 0.045, -0.02, 0.65, 0, {c: cr}, 10)
    sta(b, 0.17, 0.065, -0.02, 0.65, 0)
    b.box(1.94, 0.07, 0.08, 0.02, 0.96, 0, {c: timber})
    ch(b, 2, 0.07, 0.11, 0, 1.065, 0, 0.02, {c: timber})
  }
  const post = (b, x) => {
    ch(b, 0.14, 0.07, 0.14, x, 0.035, 0, 0.015, {c: brd})
    b.box(0.095, 1.05, 0.095, x, 0.555, 0, {c: timber})
    b.lathe([[0.1, 0], [0, 0.07]], x, 1.09, 0, {c: red, n: 4, ry: PI / 4})
  }
  define('rail_paper', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_paper', b => post(b, 0))
  define('queue_paper', b => {
    ch(b, 0.34, 0.06, 0.34, 0, 0.03, 0, 0.02, {c: brd})
    b.box(0.065, 0.8, 0.065, 0, 0.45, 0, {c: timber})
    b.box(0.09, 0.05, 0.09, 0, 0.84, 0, {c: br})
    sta(b, 0.085, 0.04, 0, 0.945, 0, red, {bevel: 0.006})
    swag(b, [0, 0.8, 0], [1.5, 0.8, 0], 0.16, 0.018, cord, 10, 4)
    for (const t of [0.18, 0.34, 0.5, 0.66, 0.82]) {
      const y = 0.8 - 0.32 * 2 * t * (1 - t) - 0.015
      b.slab([[-0.055, 0], [0.055, 0], [0, -0.14]], 0.012, 1.5 * t, y, 0, {c: t == 0.34 || t == 0.66 ? teal : pa})
    }
  })
  define('stall_paper', b => {
    for (const x of [-1.17, 1.17]) {
      b.ring(0.3, 0.045, x, 0.35, 0.14, {c: timber, ry: PI / 2, m: 4, n: 14})
      for (let i = 0; i < 5; i++) b.box(0.04, 0.04, 0.58, x, 0.35, 0.14, {c: br, rx: (i * PI) / 5})
      disc(b, 0.07, 0.12, x, 0.35, 0.14, {c: red, ry: PI / 2}, 8)
    }
    b.box(2.1, 0.54, 0.66, 0, 0.56, 0.14, {c: n1})
    for (const x of [-1.07, -0.36, 0.36, 1.07]) for (const z of [-0.2, 0.48]) b.box(0.09, 0.66, 0.09, x, 0.54, z, {c: timber})
    for (const x of [-0.715, 0, 0.715]) {
      b.box(0.6, 0.4, 0.02, x, 0.56, -0.195, {c: pa})
      sta(b, 0.14, 0.03, x, 0.56, -0.21, x ? teal : red)
    }
    ch(b, 2.32, 0.07, 0.86, 0, 0.865, 0.12, 0.02, {c: timber})
    ch(b, 2.2, 0.03, 0.76, 0, 0.91, 0.12, 0.01, {c: pa})
    steps(b, n1, pa, red)
    for (const x of [-1.15, 1.15]) for (const z of [-0.3, 0.5]) b.box(0.08, 1.75, 0.08, x, 1.77, z, {c: timber})
    // pleated roof with a scroll along its ridge
    const n = 12
    for (let i = 0; i < n; i++) {
      const x0 = -1.32 + (i * 2.64) / n,
        m = x0 + 1.32 / n,
        x1 = x0 + 2.64 / n
      for (const [z0, s] of [[-0.66, 1], [0.76, -1]]) {
        const A = [x0, 2.6, z0],
          M = [m, 2.66, z0],
          B = [x1, 2.6, z0],
          C = [x0, 2.82, 0.1],
          D = [m, 2.9, 0.1],
          E = [x1, 2.82, 0.1]
        hull(b, [[A, M, D], [A, D, C], [A, C, [x0, 2.56, z0]]], {c: pa})
        hull(b, [[M, B, E], [M, E, D], [B, [x1, 2.56, z0], E]], {c: s > 0 ? sand : pa})
      }
    }
    pleats(b, -1.32, 1.32, 2.6, 0.08, -0.66, 12, red, L.floor[1], 0.08)
    b.box(2.66, 0.05, 0.06, 0, 2.59, 0.76, {c: timber})
    scroll(b, 2.64, 0.1, 0, 2.92, 0.1)
    sta(b, 0.2, 0.05, 0, 3.19, 0.1, red, {bevel: 0.008})
    disc(b, 0.07, 0.09, 0, 3.19, 0.1, {c: br}, 8)
    for (const x of [-0.75, 0.75]) {
      b.cyl(0.007, 0.22, x, 2.45, -0.28, {c: br, n: 3, open: true})
      b.at(x, 2.2, -0.28, 0, () => {
        b.lathe([[0.06, -0.13], [0.12, -0.02], [0.12, 0.03], [0.06, 0.13]], 0, 0, 0, {c: L.glow, glow: true, n: 6})
        for (const s of [-1, 1])
          b.lathe([[0.075, -0.02], [0.075, 0.02], [0, 0.035]], 0, s * 0.14, 0, {c: red, n: 6})
      })
    }
  })
}
