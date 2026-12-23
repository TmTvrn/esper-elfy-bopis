// Street furniture of Cloud Garden: bins, seats, lamps, planter, tree, rails, queue post and stall, defined as '<name>_cloud' models.
// Rails run from x=-1 to x=1 with their post at the west end; 'railpost_' closes a run at x=+1. A queue post's rope runs 1.5 m
// east. Stalls sell from the south side.
import {mix, shade, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {define, star, moon, valance, ch, disc, steps, band, sprig, swag, openings, HOLE} from './furniture-kit.mjs'
import {LANDS} from '../core/lands.mjs'

/* =============================================================== CLOUD GARDEN: quilting, scroll arms, puffs, crescents on chains, geodes */
{
  const L = LANDS.cloud,
    [pl0, pl1, pl2] = L.wall,
    [br, brd] = L.metal,
    [cr, crd] = L.seat,
    [lf, lf2, bl] = L.leaf,
    aqua = L.pop,
    velvet = '#6d2f62',
    velvetD = '#4c2048'
  const puff = (b, x, y, z, r, c, d = 1, s = 1) =>
    b.ball(r, x, y, z, {c: c === br ? c : [mix(c, pl2, 0.5), mix(c, '#ffffff', 0.32)], detail: d, s: s === 1 ? 1 : [1, s, 1], ry: x * 3})
  const button = (b, x, y, z, c = br) => b.ball(0.022, x, y, z, {c, gem: true})
  // quilt: diamond studs and seams on an upright face
  const quilt = (b, x0, x1, y0, y1, z, nx) => {
    const s = (x1 - x0) / nx
    for (let i = 0; i < nx; i++) {
      const a = x0 + s * i
      b.bar([[a, y0, z], [a + s, y1, z]], 0.009, {c: pl2, smooth: false, n: 3})
      b.bar([[a, y1, z], [a + s, y0, z]], 0.009, {c: pl2, smooth: false, n: 3})
      button(b, a + s / 2, (y0 + y1) / 2, z - 0.012)
      if (i) button(b, a, y0, z - 0.008)
    }
  }
  const spiral = (b, x, y, z, R, r, c, dir = 1, turns = 1.6, ry = 0, n = 18) => {
    n = Math.min(n, 13)
    const p = []
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = -PI / 2 + dir * t * turns * tau,
        q = R * (1 - t * 0.7)
      p.push([x + cos(a) * q * (ry ? 0 : 1), y + sin(a) * q, z + cos(a) * q * (ry ? 1 : 0)])
    }
    b.bar(p, u => r * (1 - u * 0.45), {c, n: 5, seg: n})
  }
  const chain = (b, x, y0, y1, z, c) => {
    const n = Math.max(1, Math.round((y0 - y1) / 0.11))
    for (let i = 0; i < n; i++)
      b.ring(0.032, 0.009, x, y0 - ((i + 0.5) * (y0 - y1)) / n, z, {c, ry: ((i % 2) * PI) / 2, m: 3, n: 6, s: [0.75, 1.35, 1]})
  }
  const crescent = (b, x, y, z, R, o = {}) =>
    b.slab(moon(R, R * 0.55, 9), R * 0.3, x + R * 0.35, y, z, {c: L.glow, glow: true, rz: 0.45, ...o})
  const tassel = (b, x, y, z, c = br) => {
    b.ball(0.035, x, y, z, {c, detail: 0})
    b.lathe([[0.055, -0.14], [0.02, -0.02], [0, 0]], x, y, z, {c: crd, n: 7})
  }
  define('bin_cloud', b => {
    for (const x of [-0.63, 0.63]) for (const z of [-0.18, 0.18]) puff(b, x, 0.06, z, 0.075, br, 0)
    ch(b, 1.46, 0.6, 0.48, 0, 0.41, 0, 0.11, {c: velvet})
    quilt(b, -0.63, 0.63, 0.22, 0.62, -0.25, 4)
    ch(b, 1.5, 0.06, 0.55, 0, 0.74, 0, 0.022, {c: br})
    ch(b, 1.44, 0.36, 0.42, 0, 0.945, 0.02, 0.09, {c: cr})
    openings(b, 0.945, -0.195, brd)
    for (const [x, y, r] of [
      [-0.57, 1.15, 0.13],
      [-0.35, 1.19, 0.15],
      [-0.08, 1.17, 0.12],
      [0.14, 1.21, 0.16],
      [0.4, 1.17, 0.13],
      [0.6, 1.13, 0.1],
    ])
      puff(b, x, y, 0.06, r, cr, r > 0.125 ? 1 : 0, 0.72)
  })
  define('bin1_cloud', b => {
    b.lathe([[0.17, 0], [0.19, 0.05], [0.13, 0.08]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.13, 0.07], [0.24, 0.14], [0.28, 0.32], [0.27, 0.52], [0.22, 0.66], [0.19, 0.7]], 0, 0, 0, {c: [velvetD, velvet], n: 12})
    b.around(5, i => {
      b.bar([[0, 0.1, 0.19], [0, 0.32, 0.285], [0, 0.53, 0.273], [0, 0.69, 0.2]], 0.012, {c: pl2, seg: 5})
      button(b, 0, 0.4, 0.29)
    })
    band(b, 0.19, 0.7, br, 0.022, 10)
    b.lathe([[0.18, 0.71], [0.26, 0.75], [0.25, 0.82], [0.17, 0.85], [0.12, 0.83]], 0, 0, 0, {c: cr, n: 10})
    b.lathe([[0.12, 0.83], [0, 0.84]], 0, 0, 0, {c: HOLE, n: 10})
    band(b, 0.125, 0.845, br, 0.012, 10)
  })
  define('bench_cloud', b => {
    for (const x of [-0.9, 0, 0.9]) for (const z of [-0.18, 0.2]) puff(b, x, 0.07, z, 0.085, br, 0)
    ch(b, 2.14, 0.24, 0.56, 0, 0.24, 0.01, 0.08, {c: velvet})
    quilt(b, -1, 1, 0.16, 0.32, -0.28, 5)
    for (const x of [-0.68, 0, 0.68]) ch(b, 0.67, 0.13, 0.56, x, 0.395, -0.02, 0.062, {c: cr})
    // back of soft lobes
    for (const [x, h, w] of [[-0.68, 0.36, 0.68], [0, 0.47, 0.72], [0.68, 0.36, 0.68]]) {
      b.slab(
        [
          [-w / 2, 0],
          [w / 2, 0],
          [w / 2, h * 0.55],
          [w * 0.36, h * 0.86],
          [w * 0.14, h],
          [-w * 0.14, h],
          [-w * 0.36, h * 0.86],
          [-w / 2, h * 0.55],
        ],
        0.09,
        x,
        0.44,
        0.24,
        {c: velvet, bevel: 0.035, rx: -0.1},
      )
      for (const d of [-0.14, 0.14]) button(b, x + d, 0.63, 0.16)
      button(b, x, 0.74, 0.17)
    }
    // scroll arm at the west end, stitched cream
    b.box(0.11, 0.3, 0.42, -1.07, 0.44, 0, {c: crd})
    b.cyl(0.085, 0.5, -1.07, 0.62, -0.01, {c: cr, rx: PI / 2, n: 10})
    spiral(b, -1.07, 0.62, -0.275, 0.09, 0.022, br, 1, 1.7)
    b.cyl(0.065, 0.4, 1.06, 0.52, 0.02, {c: cr, rx: PI / 2, n: 8})
    button(b, 1.06, 0.52, -0.2)
  })
  define('perch_cloud', b => {
    b.lathe([[0.18, 0], [0.21, 0.03], [0.17, 0.07]], 0, 0, 0, {c: br, n: 12})
    b.lathe([[0.17, 0.06], [0.235, 0.14], [0.21, 0.22], [0.235, 0.31], [0.2, 0.34]], 0, 0, 0, {c: velvet, n: 12})
    band(b, 0.212, 0.22, br, 0.016, 10)
    b.lathe([[0.21, 0.33], [0.25, 0.37], [0.23, 0.43], [0.14, 0.465], [0.03, 0.45], [0, 0.445]], 0, 0, 0, {c: cr, n: 12})
    button(b, 0, 0.458, 0)
  })
  define('lamp_cloud', b => {
    b.lathe([[0.21, 0], [0.22, 0.06], [0.12, 0.11]], 0, 0, 0, {c: brd, n: 10})
    b.lathe([[0.12, 0.1], [0.19, 0.15], [0.17, 0.21], [0.08, 0.23], [0.12, 0.27], [0.05, 0.32]], 0, 0, 0, {c: cr, n: 10})
    b.bar(
      [[0, 0.1, 0], [0, 1.4, 0], [-0.02, 2.55, 0], [0.02, 3, 0], [0.16, 3.23, 0], [0.36, 3.22, 0], [0.45, 3.08, 0]],
      t => 0.055 - 0.028 * t,
      {c: br, n: 6, seg: 22},
    )
    spiral(b, -0.07, 2.83, 0, 0.11, 0.016, br, -1, 1.4)
    chain(b, 0.45, 3.09, 2.98, 0, br)
    shade(b, 0.45, 0, 0, [[0.25, 2.66], [0.24, 2.82], [0.1, 2.99]], [cr, pl2], L.glow, {n: 9, up: 2.88, r: 0.08})
    for (let i = 0; i < 6; i++) puff(b, 0.45 + 0.235 * sin((i * tau) / 6), 2.68, 0.235 * cos((i * tau) / 6), 0.095, cr, 0, 0.8)
    b.slab(moon(0.09, 0.05, 6), 0.02, 0.45, 2.55, 0, {c: br, rz: 0.45})
    b.ring(0.05, 0.018, 0, 1.1, 0, {c: br, rx: PI / 2, m: 4, n: 8})
  })
  define(
    'pendant_cloud',
    b => {
      b.lathe([[0, -0.03], [0.09, -0.025], [0.11, 0]], 0, 0, 0, {c: brd, n: 8})
      chain(b, 0, -0.02, -0.36, 0, br)
      for (const [x, y, z, r] of [
        [0, -0.48, 0, 0.17],
        [-0.19, -0.53, 0.03, 0.13],
        [0.2, -0.54, -0.02, 0.13],
        [0.05, -0.52, 0.14, 0.11],
        [-0.04, -0.53, -0.14, 0.11],
      ])
        puff(b, x, y, z, r, cr, r > 0.15 ? 1 : 0, 0.85)
      chain(b, -0.02, -0.62, -0.82, 0, br)
      crescent(b, -0.07, -1.03, 0, 0.22, {bevel: 0.014})
      tassel(b, -0.07, -1.14, 0)
      for (const [x, y] of [[0.27, -0.83], [-0.29, -0.76]]) {
        b.cyl(0.004, y * -1 - 0.55, x, (y - 0.55) / 2, 0, {c: br, n: 3, open: true})
        b.slab(star(5, 0.07, 0.032), 0.03, x, y, 0, {c: L.glow, glow: true, ry: x * 2})
      }
    },
    {ground: false},
  )
  define(
    'sconce_cloud',
    b => {
      for (const [x, y, r] of [[0, -0.1, 0.09], [-0.11, -0.12, 0.065], [0.11, -0.12, 0.065], [0.04, -0.04, 0.06]])
        b.ball(r, x, y, -0.05, {c: cr, detail: 0, s: [1, 0.85, 0.55]})
      b.bar([[0, -0.05, -0.03], [0.01, 0.2, -0.1], [0.05, 0.19, -0.19], [0.06, 0.13, -0.2]], 0.014, {c: br, n: 4, seg: 9})
      shade(b, 0.06, 0, -0.2, [[0.13, -0.12], [0.11, 0.02], [0.03, 0.1]], [cr, pl2], L.glow, {up: 0.03, r: 0.05})
    },
    {ground: false},
  )
  define('planter_cloud', b => {
    for (const x of [-0.76, 0.76]) for (const z of [-0.24, 0.24]) puff(b, x, 0.07, z, 0.085, br, 0)
    ch(b, 1.74, 0.4, 0.62, 0, 0.31, 0, 0.09, {c: velvet})
    quilt(b, -0.75, 0.75, 0.17, 0.45, -0.315, 5)
    ch(b, 1.8, 0.07, 0.7, 0, 0.52, 0, 0.03, {c: br})
    b.slab(valance(1.74, 0.03, 0.075, 8), 0.025, 0, 0.5, -0.355, {c: cr})
    b.box(1.66, 0.06, 0.52, 0, 0.55, 0.04, {c: '#2a1838'})
    for (const [x, h, c, r] of [[-0.56, 1.08, lf2, 0.2], [0.02, 1.32, bl, 0.23], [0.56, 0.96, lf2, 0.18]]) {
      b.cyl(0.026, h - 0.55, x, (h + 0.55) / 2, 0.06, {c: lf, n: 5, open: true})
      puff(b, x, h, 0.06, r, c)
      puff(b, x - r * 0.7, h - 0.08, 0.02, r * 0.55, c, 0)
      puff(b, x + r * 0.7, h - 0.05, 0.08, r * 0.6, c, 0)
      sprig(b, x, 0.57, 0.04, 6, 0.3, 0.24, lf, 0.08, x * 3)
    }
    for (const [x, y] of [[-0.27, 0.92], [0.3, 0.86]]) {
      spiral(b, x, y, -0.04, 0.1, 0.017, cr, x < 0 ? 1 : -1, 1.4)
      b.cyl(0.012, y - 0.65, x, (y + 0.45) / 2, -0.04, {c: lf, n: 4, open: true})
    }
  })
  define('tree_cloud', b => {
    b.lathe([[0.62, 0], [0.72, 0.1], [0.7, 0.3], [0.63, 0.38]], 0, 0, 0, {c: [velvetD, velvet], n: 16})
    band(b, 0.71, 0.2, br, 0.022, 16)
    b.around(8, i => button(b, 0, 0.28, 0.712))
    b.lathe([[0.63, 0.36], [0.75, 0.4], [0.74, 0.46], [0.62, 0.485], [0.55, 0.4]], 0, 0, 0, {c: cr, n: 16})
    b.lathe([[0.56, 0.41], [0, 0.48]], 0, 0, 0, {c: '#2a1838', n: 10})
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5
      sprig(b, sin(a) * 0.34, 0.45, cos(a) * 0.34, 5, 0.22, 0.2, i % 2 ? lf : lf2, 0.08, a)
    }
    // twisted trunk of two braids
    for (const s of [0, PI]) {
      const p = []
      for (let i = 0; i <= 12; i++) {
        const t = i / 12,
          a = s + t * PI * 2.6,
          r = 0.09 * (1 - t * 0.3)
        p.push([cos(a) * r, 0.42 + t * 2.25, sin(a) * r])
      }
      b.bar(p, u => 0.075 - 0.025 * u, {c: s ? pl2 : crd, n: 5, seg: 20})
    }
    b.ring(0.1, 0.03, 0, 2.05, 0, {c: br, rx: PI / 2, m: 4, n: 10})
    for (const [x, y, z, r, c] of [
      [0, 3.05, 0, 0.55, cr],
      [-0.58, 2.82, 0.05, 0.4, cr],
      [0.6, 2.86, -0.04, 0.42, cr],
      [0.22, 3.42, 0.1, 0.4, cr],
      [-0.34, 3.34, -0.05, 0.36, lf2],
      [0.1, 2.72, -0.28, 0.34, crd],
      [-0.06, 2.78, 0.34, 0.34, lf2],
    ])
      puff(b, x, y, z, r, c, r > 0.37 ? 1 : 0, 0.82)
    spiral(b, 0.82, 2.86, -0.1, 0.23, 0.07, cr, 1, 1.4)
    spiral(b, -0.84, 2.84, -0.04, 0.22, 0.065, cr, -1, 1.4)
    chain(b, -0.62, 2.62, 2.5, 0, br)
    crescent(b, -0.67, 2.34, 0, 0.17, {bevel: 0.012})
    chain(b, 0.6, 2.62, 2.42, -0.1, br)
    b.slab(star(5, 0.13, 0.06), 0.06, 0.6, 2.3, -0.1, {c: L.glow, glow: true})
    tassel(b, 0.3, 2.45, -0.3)
  })
  const panel = b => {
    b.box(2, 0.09, 0.1, 0, 0.045, 0, {c: brd})
    b.box(1.94, 0.86, 0.07, 0.02, 0.51, 0, {c: velvet})
    for (const x of [-0.48, 0.02, 0.52]) {
      b.bar([[x, 0.09, -0.04], [x, 0.92, -0.04]], 0.008, {c: pl2, smooth: false, n: 3})
    }
    for (let i = 0; i < 4; i++) {
      const x = -0.73 + i * 0.5,
        d = 0.23
      b.bar(
        [[x, 0.2, -0.042], [x + d, 0.51, -0.042], [x, 0.82, -0.042], [x - d, 0.51, -0.042], [x, 0.2, -0.042]],
        0.008,
        {c: pl2, smooth: false, n: 3},
      )
      b.ball(0.028, x, 0.51, -0.05, {c: br, gem: true})
    }
    b.box(1.94, 0.04, 0.09, 0.02, 0.95, 0, {c: br})
    b.cyl(0.075, 2, 0, 1.03, 0, {c: cr, rz: PI / 2, n: 8})
  }
  const post = (b, x) => {
    puff(b, x, 0.05, 0, 0.085, br, 0)
    b.cyl(0.05, 1, x, 0.55, 0, {c: br, n: 8})
    b.ball(0.085, x, 1.1, 0, {c: cr, detail: 0})
  }
  define('rail_cloud', b => {
    panel(b)
    post(b, -1)
  })
  define('railpost_cloud', b => post(b, 0))
  define('queue_cloud', b => {
    b.lathe([[0.17, 0], [0.175, 0.04], [0.05, 0.08]], 0, 0, 0, {c: brd, n: 10})
    b.cyl(0.028, 0.76, 0, 0.44, 0, {c: br, n: 6})
    crescent(b, -0.035, 0.89, 0, 0.09, {glow: false, c: br, rz: PI / 2})
    b.ball(0.045, 0, 0.81, 0, {c: br, detail: 0})
    swag(b, [0, 0.8, 0], [1.5, 0.8, 0], 0.2, 0.038, velvet, 10, 6)
    tassel(b, 0.09, 0.74, -0.04)
  })
  define('stall_cloud', b => {
    for (const x of [-1.12, 1.12])
      for (const z of [-0.08, 0.44]) {
        puff(b, x, 0.15, z, 0.15, br, 0)
        disc(b, 0.06, 0.04, x + Math.sign(x) * 0.14, 0.15, z, {c: cr, ry: PI / 2}, 8)
      }
    ch(b, 2.22, 0.57, 0.72, 0, 0.555, 0.14, 0.14, {c: velvet})
    quilt(b, -0.96, 0.96, 0.37, 0.73, -0.23, 6)
    ch(b, 2.34, 0.07, 0.86, 0, 0.865, 0.12, 0.028, {c: br})
    ch(b, 2.22, 0.04, 0.76, 0, 0.915, 0.12, 0.015, {c: cr})
    steps(b, velvetD, cr, br)
    for (const x of [-1.14, 1.14])
      for (const z of [-0.3, 0.48]) {
        b.bar([[x, 0.88, z], [x, 2.2, z], [x * 0.94, 2.55, z], [x * 0.82, 2.66, z]], 0.03, {c: br, n: 5, seg: 8})
      }
    // a velvet tent top under a bank of cloud
    b.lathe([[1, 2.62], [0.82, 2.78], [0.45, 2.87], [0, 2.9]], 0, 0, 0.02, {c: [velvetD, velvet], n: 14, s: [1.32, 1, 0.73]})
    b.lathe([[0, 2.6], [1, 2.62]], 0, 0, 0.02, {c: pl0, n: 14, s: [1.32, 1, 0.73]})
    b.slab(valance(2.56, 0.03, 0.13, 8), 0.03, 0, 2.63, -0.69, {c: pl2})
    b.slab(valance(2.56, 0.03, 0.13, 8), 0.03, 0, 2.63, 0.75, {c: pl2})
    for (const x of [-1.3, 1.3]) b.slab(valance(1.5, 0.03, 0.13, 5), 0.03, x, 2.63, 0.09, {c: pl2, ry: PI / 2})
    for (const [x, y, r] of [[-0.55, 2.93, 0.22], [-0.22, 3.02, 0.3], [0.18, 3.0, 0.26], [0.5, 2.92, 0.2]])
      puff(b, x, y, 0.09, r, cr, 1, 0.75)
    chain(b, 0.78, 2.55, 2.4, -0.55, br)
    crescent(b, 0.73, 2.24, -0.55, 0.17, {bevel: 0.01})
    b.slab(star(5, 0.15, 0.07), 0.06, -0.75, 2.34, -0.56, {c: L.glow, glow: true})
    chain(b, -0.75, 2.55, 2.47, -0.56, br)
    b.slab(moon(0.21, 0.11, 9), 0.07, -0.1, 3.17, 0.05, {c: br, rz: -0.5})
  })
}
