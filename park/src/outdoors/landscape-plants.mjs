// Outdoor planting: trees, shrubs, hedges, beds, reeds and lily pads.
import {define, mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rng, hring, rod, curl, gem, crystal, two, leaf} from './landscape-shapes.mjs'
import {LANDS} from '../core/lands.mjs'

const Td = LANDS.tide,
  O = LANDS.orchard

const trunk = (b, pts, r0, r1, c, seg = 12, n = 6) => b.bar(pts, t => r0 + (r1 - r0) * t, {c, seg, n})
const roots = (b, c, r, n = 5) => {
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n + 0.4
    b.bar(
      [[0, 0.55, 0], [cos(a) * r * 0.55, 0.12, sin(a) * r * 0.55], [cos(a) * r, 0, sin(a) * r]],
      t => 0.17 - 0.13 * t,
      {c, seg: 4, n: 4},
    )
  }
}
const crown = (b, x, y, z, rx, ry, c, c2, n = 8) => {
  b.lathe([[0, -ry * 0.28], [rx * 0.72, -ry * 0.2], [rx, ry * 0.05]], x, y, z, {n, c: c2})
  b.lathe([[rx, ry * 0.05], [rx * 0.8, ry * 0.45], [rx * 0.45, ry * 0.8], [0, ry]], x, y, z, {n, c})
}
// a: parasol glow-caps.
define('otree_a', b => {
  const t = '#b98a62',
    cap = '#c8e86a',
    under = '#ffd27a'
  roots(b, t, 0.9)
  for (const [x, z, h, r] of [[0.1, 0, 6.6, 2], [-1.3, 0.3, 4.6, 1.15], [1.35, -0.2, 5.2, 1.05]]) {
    trunk(b, [[0, 0.3, 0], [x * 0.25, h * 0.4, z * 0.25], [x * 0.85, h * 0.75, z * 0.8], [x, h, z]], 0.24, 0.09, t, 9)
    b.lathe([[r, 0], [r * 0.82, h * 0.07], [r * 0.45, h * 0.11], [0, h * 0.12]], x, h, z, {n: 10, c: cap})
    b.lathe([[0, 0.05], [r * 0.55, -0.06], [r, 0]], x, h, z, {n: 10, c: under, glow: true})
    hring(b, r * 0.99, 0.05, x, h, z, {c: OUT.gold, n: 10})
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7,
        px = x + cos(a) * r * 0.92,
        pz = z + sin(a) * r * 0.92,
        l = 0.3 + (i % 3) * 0.28
      rod(b, [px, h, pz], [px, h - l, pz], 0.018, cap, 3)
      gem(b, 0.07, 0.12, px, h - l - 0.08, pz, {c: OUT.foam, glow: i % 2 === 0})
    }
  }
})
// b: branching pink coral.
define('otree_b', b => {
  const R = rng('coral'),
    t = '#8a4a78',
    pink = OUT.pink,
    lite = '#ffc4dc'
  roots(b, t, 0.95)
  trunk(b, [[0, 0.3, 0], [0.12, 1.4, 0], [-0.08, 2.6, 0]], 0.36, 0.24, t, 5, 7)
  const grow = (p, dx, dy, dz, r, depth) => {
    const q = [p[0] + dx, p[1] + dy, p[2] + dz]
    trunk(b, [p, [p[0] + dx * 0.65, p[1] + dy * 0.35, p[2] + dz * 0.65], q], r, r * 0.62, depth > 1 ? t : depth ? '#c0609a' : pink, 3, 5)
    if (!depth) {
      gem(b, 0.2 + R() * 0.14, 0.24, q[0], q[1], q[2], {c: R() < 0.5 ? pink : lite, glow: R() < 0.3})
      return
    }
    for (const s of [-1, 1])
      grow(
        q,
        dx * 0.55 + s * (0.3 + R() * 0.45) * (depth * 0.55),
        0.55 + R() * 0.6 * depth,
        dz * 0.55 + (R() - 0.5) * 1.1 * depth * 0.6,
        r * 0.62,
        depth - 1,
      )
  }
  grow([-0.08, 2.5, 0], -1.1, 1.2, 0.2, 0.22, 2)
  grow([-0.08, 2.5, 0], 1.15, 1.4, -0.2, 0.22, 2)
  grow([-0.08, 2.5, 0], 0.1, 1.9, 0.3, 0.2, 2)
})
// c: flat tiered cloud tree.
define('otree_c', b => {
  const t = '#6d4a62',
    lit = Td.leaf[1],
    dk = Td.leaf[0],
    cy = '#7fe0d8'
  roots(b, t, 1.1, 6)
  trunk(b, [[0, 0.2, 0], [0.55, 2, 0.1], [-0.1, 4, 0], [0.2, 6, -0.1], [0, 7.3, 0]], 0.42, 0.12, t, 14, 7)
  for (const [x, y, z, r, h] of [
    [-1.9, 4.5, 0.2, 1.5, 0.85],
    [1.95, 5.5, -0.2, 1.7, 0.95],
    [-0.9, 6.7, -0.3, 1.5, 0.9],
    [0.25, 7.55, 0.1, 1.9, 1.25],
  ]) {
    curl(b, [[0, y - 1.3, 0], [x * 0.5, y - 0.5, z * 0.5], [x, y, z]], 0.09, t, 5, 5)
    crown(b, x, y, z, r, h, lit, dk, 10)
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + x
      crown(b, x + cos(a) * r * 0.72, y - 0.05, z + sin(a) * r * 0.72, r * 0.42, h * 0.55, i % 2 ? cy : lit, dk, 6)
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + y,
        px = x + cos(a) * r * 0.8,
        pz = z + sin(a) * r * 0.8
      rod(b, [px, y - 0.1, pz], [px, y - 0.65, pz], 0.012, dk, 3)
      gem(b, 0.08, 0.13, px, y - 0.74, pz, {c: OUT.cyan, glow: true})
    }
  }
})
// d: fan palm of long glassy blades.
define('otree_d', b => {
  const t = ['#7a5340', '#b98a62'],
    A = '#e58ad8',
    B = '#9fe8e0'
  roots(b, '#7a5340', 0.8)
  trunk(b, [[0, 0.2, 0], [-0.35, 2.4, 0], [0.05, 4.8, 0], [0.55, 6.7, 0]], 0.34, 0.16, '#8c6350', 14, 7)
  for (let i = 1; i < 9; i++) {
    const u = i / 9,
      x = -0.35 * sin(u * PI * 1.2) + 0.55 * u * u
    hring(b, 0.34 - 0.18 * u + 0.03, 0.045, x, 0.2 + 6.5 * u, 0, {c: i % 2 ? OUT.gold : t[1], n: 8})
  }
  const top = [0.55, 6.75, 0]
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11,
      up = i % 2,
      r = up ? 2 : 2.7,
      mx = top[0] + cos(a) * r * 0.55,
      mz = sin(a) * r * 0.55,
      my = top[1] + (up ? 1.7 : 0.9),
      end = [top[0] + cos(a) * r, top[1] + (up ? 1.6 : -0.7), sin(a) * r],
      c = i % 3 === 0 ? B : i % 3 === 1 ? A : mix(A, '#ffffff', 0.3)
    rod(b, top, [mx, my, mz], 0.04, c, 3)
    leaf(b, top, [mx, my + 0.05, mz], 0.2, c, 0.1)
    leaf(b, [mx, my, mz], end, 0.3, c, 0.22)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    rod(b, top, [0.55 + cos(a) * 0.4, 6.2, sin(a) * 0.4], 0.02, t[0], 3)
    b.ball(0.2, 0.55 + cos(a) * 0.4, 6.05, sin(a) * 0.4, {c: OUT.glow, glow: true, detail: 0})
  }
  crystal(b, top[0], top[1], 0, 0.22, 1.7, A)
})
// e: weeping pod tree from the orchard.
define('otree_e', b => {
  const R = rng('pods'),
    t = O.seat[1],
    g = O.leaf[0],
    g2 = O.leaf[1],
    p = O.leaf[2]
  roots(b, t, 1, 6)
  trunk(b, [[0, 0.2, 0], [0.2, 1.2, 0.05], [-0.15, 2.3, 0], [0, 3.2, 0]], 0.5, 0.24, t, 9, 7)
  for (const [x, y, z] of [[-1.3, 3.9, 0], [1.35, 4.1, 0.1], [0, 4.6, 0], [0.1, 3.9, -0.9], [-0.2, 4, 1]]) {
    curl(b, [[0, 2.8, 0], [x * 0.55, y, z * 0.55], [x, y - 0.2, z]], 0.11, t, 5, 5)
    crown(b, x, y, z, 1.15, 0.95, g2, g, 9)
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9 + x,
        px = x + cos(a) * 1.05,
        pz = z + sin(a) * 1.05,
        l = 0.8 + R() * 1.1
      leaf(b, [x + cos(a) * 0.75, y + 0.25, z + sin(a) * 0.75], [px + cos(a) * 0.15, y - l, pz + sin(a) * 0.15], 0.24, i % 2 ? g : g2, 0.3)
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9 + 0.3,
      r = 0.75 + (i % 3) * 0.4,
      x = cos(a) * r,
      z = sin(a) * r,
      y = 2.7 + (i % 2) * 0.35
    rod(b, [x, 3.8, z], [x, y, z], 0.015, t, 3)
    b.lathe([[0, -0.42], [0.17, -0.26], [0.13, -0.08], [0, 0]], x, y, z, {n: 6, c: p, glow: i % 3 === 0})
  }
})

define('shrub_a', b => {
  const c = [O.leaf[0], O.leaf[1], Td.leaf[1]]
  for (const [x, y, z, r, i] of [
    [0, 0.45, 0, 0.55, 1],
    [-0.5, 0.3, 0.1, 0.38, 0],
    [0.5, 0.32, -0.05, 0.4, 2],
    [0.05, 0.28, -0.42, 0.34, 0],
  ])
    b.ball(r, x, y, z, {c: [mix(c[i], OUT.dark, 0.35), c[i]], s: [1, 0.85, 1]})
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      r = 0.25 + (i % 3) * 0.17
    gem(b, 0.075, 0.09, cos(a) * r, 0.86 - r * 0.55 + (i % 2) * 0.06, sin(a) * r - 0.08, {
      c: i % 3 ? OUT.pink : OUT.white,
      glow: i % 4 === 0,
    })
  }
})
define('shrub_b', b => {
  for (let i = 0; i < 15; i++) {
    const a = (i * tau) / 15,
      in_ = i % 3 === 0,
      r = in_ ? 0.35 : 0.75
    leaf(
      b,
      [0, 0.05, 0],
      [cos(a) * r, in_ ? 1.25 : 0.55 + (i % 2) * 0.25, sin(a) * r],
      0.14,
      i % 2 ? Td.leaf[1] : in_ ? OUT.lilac : Td.leaf[0],
      0.18,
    )
  }
  crystal(b, 0, 0, 0, 0.13, 1.05, OUT.pink, {glow: true})
})
define('shrub_c', b => {
  const c = OUT.coral
  for (const [x, z, h, l] of [
    [0, 0, 1.15, 0],
    [-0.35, 0.1, 0.85, -0.25],
    [0.36, -0.08, 0.9, 0.28],
    [-0.1, -0.3, 0.6, -0.1],
    [0.18, 0.3, 0.7, 0.1],
  ]) {
    curl(b, [[x * 0.4, 0, z * 0.4], [x, h * 0.5, z], [x + l, h, z]], 0.055, c, 5, 4)
    for (const s of [-1, 1])
      curl(b, [[x, h * 0.5, z], [x + s * 0.2, h * 0.66, z], [x + s * 0.25 + l, h * 0.88, z]], 0.035, c, 3, 3)
    for (const [dx, dy] of [[l, h], [l + 0.25, h * 0.88], [l - 0.25, h * 0.88]])
      gem(b, 0.075, 0.085, x + dx, dy + 0.04, z, {c: '#ffc4a0'})
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7
    leaf(b, [0, 0, 0], [cos(a) * 0.55, 0.18, sin(a) * 0.55], 0.12, OUT.moss)
  }
})
define('hedge', b => {
  b.box(2, 0.12, 0.6, 0, 0.06, 0, {c: OUT.stone})
  b.box(2, 0.62, 0.52, 0, 0.42, 0, {c: [mix(O.leaf[0], OUT.dark, 0.3), O.leaf[0]]})
  for (let i = 0; i < 5; i++)
    b.lathe([[0.2, 0], [0.19, 0.11], [0.11, 0.19], [0, 0.21]], -0.8 + i * 0.4, 0.73, 0, {n: 8, c: O.leaf[1], s: [1, 1, 1.3]})
  for (let i = 0; i < 9; i++) {
    const x = -0.86 + i * 0.215
    leaf(b, [x, 0.3 + (i % 3) * 0.13, -0.26], [x + 0.14, 0.45 + (i % 3) * 0.13, -0.33], 0.07, O.leaf[1], 0.02)
    if (i % 2) gem(b, 0.05, 0.06, x, 0.62 - (i % 3) * 0.1, -0.29, {c: OUT.pink})
  }
})
define('bed', b => {
  const R = rng('bed')
  for (const z of [-0.47, 0.47])
    for (let i = 0; i < 5; i++)
      b.box(0.39, 0.16 + (i % 2) * 0.04, 0.12, -0.8 + i * 0.4, 0.09, z, {c: i % 2 ? OUT.stone : OUT.stone2, bevel: 0.035})
  for (const x of [-0.95, 0.95]) b.box(0.12, 0.18, 0.82, x, 0.09, 0, {c: OUT.stone2, bevel: 0.035})
  b.box(1.8, 0.08, 0.84, 0, 0.06, 0, {c: '#3a2438'})
  for (let i = 0; i < 22; i++) {
    const x = -0.8 + (i % 8) * 0.23 + (R() - 0.5) * 0.08,
      z = -0.27 + Math.floor(i / 8) * 0.27,
      h = 0.22 + R() * 0.22,
      c = [OUT.pink, OUT.glow, OUT.lilac, OUT.white][(i * 3) % 4]
    leaf(b, [x, 0.08, z], [x + (R() - 0.5) * 0.3, 0.26, z + (R() - 0.5) * 0.3], 0.07, i % 2 ? OUT.moss : OUT.moss2)
    rod(b, [x, 0.08, z], [x, h, z], 0.009, OUT.moss, 3)
    gem(b, 0.06, 0.04, x, h + 0.02, z, {c})
  }
})
define('tuft', b => {
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      r = 0.1 + (i % 4) * 0.08,
      h = 0.25 + (i % 3) * 0.14
    leaf(b, [cos(a) * 0.05, 0, sin(a) * 0.05], [cos(a) * r * 1.5, h, sin(a) * r * 1.5], 0.035, i % 3 ? OUT.moss2 : Td.leaf[1], 0.09)
  }
})
define('reed', b => {
  const R = rng('reed')
  for (let i = 0; i < 9; i++) {
    const x = (R() - 0.5) * 0.7,
      z = (R() - 0.5) * 0.5,
      h = 0.9 + R() * 0.8,
      l = (R() - 0.5) * 0.3
    curl(b, [[x, 0, z], [x + l * 0.3, h * 0.6, z], [x + l, h, z]], 0.014, OUT.moss, 4, 3)
    if (i % 2)
      b.lathe([[0, 0], [0.045, 0.05], [0.04, 0.22], [0, 0.27]], x + l, h - 0.02, z, {n: 5, c: i % 4 === 1 ? OUT.sand2 : OUT.pink})
    else leaf(b, [x, 0, z], [x - l * 1.5, h * 0.8, z - 0.1], 0.04, OUT.moss2, 0.12)
  }
})
define(
  'lilypad',
  b => {
    for (const [x, z, r, a] of [[0, 0, 0.5, 0], [0.72, 0.3, 0.3, 2], [-0.55, -0.45, 0.24, 4]]) {
      const p = i => {
        const t = a + 0.35 + (i * (tau - 0.7)) / 9
        return [x + cos(t) * r, 0.03, z + sin(t) * r]
      }
      for (let i = 0; i < 9; i++) two(b, [x, 0.045, z], p(i), p(i + 1), {c: i % 2 ? O.leaf[0] : mix(O.leaf[0], O.leaf[1], 0.4)})
    }
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7
      leaf(b, [0.05, 0.06, 0], [0.05 + cos(a) * 0.24, 0.19, sin(a) * 0.24], 0.08, OUT.pink, 0.03)
    }
    gem(b, 0.07, 0.09, 0.05, 0.15, 0, {c: OUT.glow, glow: true})
  },
  {ground: false},
)
