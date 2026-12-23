// Outdoor grounds furniture (lamps, seats, bins, kerbs, bridge, tram stop) and the drive-up pickup bays.
import {define, mix, PI, tau, sin, cos, shade} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rng, disc, hring, rod, curl, gem, crystal, star, two, cloth, leaf} from './landscape-shapes.mjs'
import {LANDS} from '../core/lands.mjs'

const O = LANDS.orchard

const LOTSIGN_PANEL = {x: 0, y: 2.55, z: -0.075, w: 1.1, h: 0.7} // centre of the empty face, front (south) side
const BAYPOST_PANEL = {x: 0, y: 1.72, z: -0.085, w: 0.34, h: 0.34}
const HOLE = '#140e1e',
  MARK = ['#39d8e6', '#ffd24a', '#8fdc4c']

const G = OUT.gold,
  B = OUT.bronze
const lantern = (b, x, y, z, s = 1, c = OUT.glow) => {
  // hangs below (x,y,z): a closed flower, the light deep inside
  shade(
    b,
    x,
    y,
    z,
    [[0.23 * s, -0.5 * s], [0.19 * s, -0.24 * s], [0.03 * s, -0.02 * s]],
    [OUT.pink, OUT.plum],
    c,
    {n: 8, up: -0.18 * s, r: 0.08 * s},
  )
  hring(b, 0.23 * s, 0.016 * s, x, y - 0.5 * s, z, {c: G, n: 8})
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2
    leaf(
      b,
      [x + cos(a) * 0.18 * s, y - 0.36 * s, z + sin(a) * 0.18 * s],
      [x + cos(a) * 0.33 * s, y - 0.66 * s, z + sin(a) * 0.33 * s],
      0.1 * s,
      OUT.pink,
      0,
    )
  }
}
define('lamp_out', b => {
  b.lathe([[0.3, 0], [0.3, 0.12], [0.2, 0.18], [0.17, 0.5], [0.09, 0.62]], 0, 0, 0, {n: 8, c: [OUT.dark, OUT.plum]})
  hring(b, 0.29, 0.03, 0, 0.13, 0, {c: G, n: 8})
  hring(b, 0.17, 0.03, 0, 0.5, 0, {c: G, n: 8})
  b.cyl(0.085, 3.9, 0, 2.5, 0, {r2: 0.06, n: 8, c: OUT.teal})
  for (const y of [1.2, 3.3, 4.45]) hring(b, 0.09, 0.026, 0, y, 0, {c: G, n: 8})
  for (const s of [-1, 1]) {
    curl(b, [[0, 3.9, 0], [s * 0.28, 4.45, 0], [s * 0.62, 4.55, 0], [s * 0.72, 4.34, 0]], 0.035, G, 10, 5)
    curl(b, [[0, 3.45, 0], [s * 0.24, 3.75, 0], [s * 0.45, 3.85, 0], [s * 0.38, 3.66, 0]], 0.022, B, 8, 4)
    lantern(b, s * 0.72, 4.34, 0, 1)
  }
  rod(b, [0, 4.4, 0], [0, 4.72, 0], 0.04, G, 6)
  gem(b, 0.13, 0.26, 0, 4.92, 0, {c: OUT.pink, glow: true})
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    leaf(b, [0, 4.68, 0], [cos(a) * 0.3, 4.98, sin(a) * 0.3], 0.07, G, 0)
  }
})
define('bollard_out', b => {
  b.lathe(
    [[0.17, 0], [0.17, 0.08], [0.12, 0.12], [0.11, 0.72], [0.15, 0.76], [0.15, 0.82], [0.09, 0.84]],
    0,
    0,
    0,
    {n: 8, c: [OUT.dark, OUT.plum]},
  )
  for (const y of [0.1, 0.62, 0.8]) hring(b, y > 0.7 ? 0.148 : 0.118, 0.018, 0, y, 0, {c: G, n: 8})
  crystal(b, 0, 0.83, 0, 0.11, 0.3, OUT.cyan, {glow: true})
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4
    curl(
      b,
      [[cos(a) * 0.13, 0.83, sin(a) * 0.13], [cos(a) * 0.13, 1.02, sin(a) * 0.13], [cos(a) * 0.02, 1.15, sin(a) * 0.02]],
      0.011,
      G,
      3,
      3,
    )
  }
})
define('bench_out', b => {
  for (const x of [-1.02, 0, 1.02]) {
    b.box(0.09, 0.4, 0.08, x, 0.2, -0.19, {c: B})
    rod(b, [x, 0, 0.2], [x, 0.42, 0.18], 0.045, B, 5)
    rod(b, [x, 0.4, 0.18], [x, 0.88, 0.3], 0.04, B, 5)
    b.box(0.08, 0.06, 0.5, x, 0.39, -0.01, {c: B})
    b.box(0.14, 0.05, 0.6, x, 0.025, 0, {c: OUT.stone})
  }
  for (let i = 0; i < 4; i++) b.box(2.2, 0.045, 0.105, 0, 0.437, -0.235 + i * 0.125, {c: i % 2 ? OUT.wood2 : OUT.wood, bevel: 0.012})
  for (const [y, z] of [[0.6, 0.245], [0.73, 0.275]])
    b.box(2.2, 0.1, 0.04, 0, y, z, {c: OUT.wood, bevel: 0.012, rx: -0.22})
  curl(b, [[-1.08, 0.84, 0.3], [-0.55, 0.95, 0.31], [0, 0.88, 0.3], [0.55, 0.95, 0.31], [1.08, 0.84, 0.3]], 0.028, G, 16, 5)
  star(b, 0, 0.95, 0.3, 0.09, 0.03, G)
  for (const x of [-1.11, 1.11])
    curl(b, [[x, 0.4, -0.26], [x, 0.6, -0.29], [x, 0.67, -0.2], [x, 0.66, 0.18], [x, 0.62, 0.26]], 0.032, G, 9, 5)
})

function openings(b, y, zf) {
  disc(b, 0.105, 0.03, -0.48, y, zf - 0.012, {c: HOLE, n: 10})
  b.ring(0.118, 0.026, -0.48, y, zf - 0.024, {c: G, n: 10, m: 3})
  b.box(0.36, 0.15, 0.04, 0, y, zf - 0.005, {c: G})
  b.box(0.29, 0.065, 0.02, 0, y, zf - 0.025, {c: HOLE})
  b.box(0.27, 0.27, 0.04, 0.48, y, zf - 0.005, {c: G})
  b.box(0.2, 0.2, 0.02, 0.48, y, zf - 0.022, {c: HOLE})
  b.box(0.185, 0.135, 0.018, 0.48, y + 0.005, zf - 0.055, {c: OUT.teal, rx: -0.3})
  ;[-0.48, 0, 0.48].forEach((x, i) => b.box(0.24, 0.05, 0.025, x, y - 0.23, zf - 0.008, {c: MARK[i]}))
}
define('bin_out', b => {
  b.box(1.5, 0.1, 0.55, 0, 0.05, 0, {c: OUT.stone})
  b.box(1.42, 0.9, 0.46, 0, 0.55, 0, {c: [OUT.dark, OUT.plum], bevel: 0.03})
  openings(b, 0.76, -0.235)
  for (const x of [-0.72, -0.24, 0.24, 0.72]) {
    b.box(0.05, 0.9, 0.05, x, 0.55, -0.23, {c: B})
  }
  b.box(1.52, 0.07, 0.56, 0, 1.035, 0, {c: G, bevel: 0.02})
  vaultX(b, 1.44, 0.5, 1.07, 0.18, OUT.teal)
  for (const x of [-0.72, 0, 0.72]) vaultX(b, 0.07, 0.54, 1.065, 0.2, G, x)
  gem(b, 0.06, 0.1, 0, 1.34, 0, {c: OUT.pink})
})

function vaultX(b, w, d, y, rise, c, x = 0, n = 6) {
  b.slab(
    Array.from({length: n + 1}, (_, i) => [(cos((PI * i) / n) * d) / 2, sin((PI * i) / n) * rise]),
    w,
    x,
    y,
    0,
    {c, ry: PI / 2},
  )
}
define('bin1_out', b => {
  b.lathe(
    [[0.22, 0], [0.24, 0.05], [0.2, 0.12], [0.27, 0.82], [0.29, 0.86], [0.29, 0.9], [0, 0.9]],
    0,
    0,
    0,
    {n: 8, c: [OUT.dark, OUT.plum]},
  )
  for (const [r, y] of [[0.215, 0.12], [0.29, 0.88]])
    hring(b, r, 0.024, 0, y, 0, {c: G, n: 8})
  for (let i = 0; i < 8; i += 2) {
    const a = (i * PI) / 4 + PI / 8
    leaf(b, [cos(a) * 0.21, 0.14, sin(a) * 0.21], [cos(a) * 0.29, 0.68, sin(a) * 0.29], 0.07, OUT.teal, 0)
  }
  b.lathe([[0.28, 0.9], [0.22, 1.04], [0.08, 1.12], [0, 1.13]], 0, 0, 0, {n: 8, c: OUT.teal})
  gem(b, 0.05, 0.09, 0, 1.18, 0, {c: OUT.pink})
  disc(b, 0.095, 0.03, 0, 0.7, -0.262, {c: HOLE, n: 10})
  b.ring(0.108, 0.024, 0, 0.7, -0.275, {c: G, n: 10, m: 3})
})
define('planter_out', b => {
  b.lathe(
    [[0.45, 0], [0.48, 0.1], [0.34, 0.18], [0.3, 0.26], [0.62, 0.55], [0.72, 0.72], [0.66, 0.76], [0.58, 0.7], [0, 0.68]],
    0,
    0,
    0,
    {n: 10, c: [OUT.plum, OUT.stone2]},
  )
  hring(b, 0.71, 0.032, 0, 0.73, 0, {c: G, n: 10})
  hring(b, 0.33, 0.028, 0, 0.2, 0, {c: G, n: 8})
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    leaf(
      b,
      [cos(a) * 0.2, 0.68, sin(a) * 0.2],
      [cos(a) * 0.95, 0.62 + (i % 2) * 0.4, sin(a) * 0.95],
      0.14,
      i % 2 ? O.leaf[1] : O.leaf[0],
      0.22,
    )
  }
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      r = 0.14 + (i % 3) * 0.14,
      h = 1.05 + (i % 4) * 0.13
    rod(b, [cos(a) * r * 0.5, 0.68, sin(a) * r * 0.5], [cos(a) * r, h, sin(a) * r], 0.015, OUT.moss, 3)
    gem(b, 0.085, 0.1, cos(a) * r, h + 0.05, sin(a) * r, {c: i % 3 ? OUT.pink : OUT.glow, glow: i % 3 === 0})
  }
  crystal(b, 0, 0.66, 0, 0.1, 0.85, OUT.lilac)
})
define('flag_out', b => {
  b.lathe([[0.3, 0], [0.3, 0.15], [0.16, 0.22], [0.08, 0.5]], 0, 0, 0, {n: 8, c: OUT.stone})
  b.cyl(0.065, 6.6, 0, 3.55, 0, {r2: 0.035, n: 7, c: G})
  for (const y of [0.55, 4.6, 6.75]) hring(b, 0.075, 0.028, 0, y, 0, {c: B, n: 8})
  star(b, 0, 7.05, 0, 0.22, 0.05, G)
  const N = 8,
    pt = i => {
      const t = i / N,
        x = 0.05 + t * 2.6,
        z = sin(t * 7) * 0.22 * t,
        droop = -t * t * 0.55
      return [[x, 6.75 + droop, z], [x, 5.75 + droop + t * 0.75, z]]
    }
  for (let i = 0; i < N; i++) {
    const [a, c] = pt(i),
      [d, e] = pt(i + 1),
      mA = a.map((v, k) => (v + c[k]) / 2),
      mB = d.map((v, k) => (v + e[k]) / 2),
      col = i % 2 ? OUT.teal : OUT.pink
    two(b, a, mA, mB, {c: col})
    two(b, a, mB, d, {c: col})
    two(b, mA, c, e, {c: i % 2 ? OUT.white : OUT.teal2})
    two(b, mA, e, mB, {c: i % 2 ? OUT.white : OUT.teal2})
  }
})
define('picnic_out', b => {
  b.cyl(0.28, 0.07, 0, 0.035, 0, {n: 8, c: OUT.stone})
  b.cyl(0.07, 0.7, 0, 0.4, 0, {n: 8, c: B})
  b.cyl(0.72, 0.07, 0, 0.76, 0, {n: 10, c: OUT.wood})
  hring(b, 0.72, 0.03, 0, 0.76, 0, {c: G, n: 10})
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 + 0.5,
      x = cos(a) * 1.12,
      z = sin(a) * 1.12
    b.cyl(0.17, 0.05, x, 0.025, z, {n: 8, c: OUT.stone})
    b.cyl(0.045, 0.4, x, 0.23, z, {n: 6, c: B})
    b.cyl(0.26, 0.08, x, 0.45, z, {n: 8, c: i === 1 ? OUT.pink : OUT.teal})
    rod(b, [0, 0.2, 0], [x, 0.2, z], 0.03, B, 4)
  }
  rod(b, [0, 0.76, 0], [0, 2.45, 0], 0.035, G, 6)
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10,
      c = ((i + 1) * tau) / 10,
      p = [cos(a) * 1.35, 2.15, sin(a) * 1.35],
      q = [cos(c) * 1.35, 2.15, sin(c) * 1.35],
      col = i % 2 ? OUT.white : OUT.coral
    cloth(b, p, q, [0, 2.62, 0], col)
    two(b, p, q, [cos((a + c) / 2) * 1.38, 1.97, sin((a + c) / 2) * 1.38], {c: col})
  }
  gem(b, 0.07, 0.13, 0, 2.74, 0, {c: G})
})
// Rack with two scooters and two hover-bikes, noses to the north rail.
define('rack_out', b => {
  b.box(3.8, 0.06, 0.5, 0, 0.03, 0.75, {c: OUT.stone})
  for (const x of [-1.8, -0.6, 0.6, 1.8]) rod(b, [x, 0, 0.75], [x, 0.72, 0.75], 0.035, B, 5)
  rod(b, [-1.85, 0.72, 0.75], [1.85, 0.72, 0.75], 0.045, G, 6)
  ;[-1.2, 0].forEach((x, i) => {
    const c = i ? OUT.coral : OUT.teal
    for (const z of [-0.42, 0.55]) {
      b.cyl(0.15, 0.09, x, 0.15, z, {n: 10, rz: PI / 2, c: OUT.dark})
      b.cyl(0.07, 0.11, x, 0.15, z, {n: 6, rz: PI / 2, c: G})
    }
    b.box(0.2, 0.06, 0.75, x, 0.17, 0.05, {c, bevel: 0.02})
    b.box(0.12, 0.03, 0.55, x, 0.215, 0.02, {c: OUT.dark})
    curl(b, [[x, 0.18, 0.42], [x, 0.55, 0.56], [x, 1.05, 0.5]], 0.035, c, 6, 5)
    rod(b, [x - 0.22, 1.06, 0.5], [x + 0.22, 1.06, 0.5], 0.028, OUT.dark, 5)
    gem(b, 0.05, 0.06, x, 0.92, 0.46, {c: OUT.glow, glow: true})
  })
  ;[1.0, 1.65].forEach((x, i) => {
    const c = i ? OUT.lime : OUT.pink
    b.box(0.1, 0.3, 0.1, x, 0.15, 0.1, {c: OUT.dark})
    b.box(0.34, 0.04, 0.5, x, 0.02, 0.1, {c: OUT.stone})
    b.ball(0.3, x, 0.5, 0.05, {c, detail: 1, s: [0.75, 0.6, 2]})
    b.box(0.22, 0.09, 0.45, x, 0.68, -0.15, {c: OUT.dark, bevel: 0.03})
    curl(b, [[x, 0.55, 0.45], [x, 0.85, 0.55], [x, 0.95, 0.45]], 0.04, c, 5, 5)
    rod(b, [x - 0.24, 0.96, 0.45], [x + 0.24, 0.96, 0.45], 0.025, OUT.dark, 5)
    for (const z of [-0.35, 0.45]) {
      hring(b, 0.2, 0.045, x, 0.34, z, {c: G, n: 9})
      b.cyl(0.14, 0.03, x, 0.33, z, {n: 9, c: OUT.cyan, glow: true})
    }
    leaf(b, [x, 0.55, -0.5], [x, 0.95, -0.85], 0.09, c, 0)
    disc(b, 0.07, 0.03, x, 0.55, 0.63, {c: OUT.glow, glow: true})
  })
})

function trolley(b, x, z) {
  const c = OUT.gold
  for (const sx of [-0.24, 0.24]) {
    for (const dz of [-0.3, 0.3]) b.cyl(0.065, 0.05, x + sx, 0.065, z + dz, {n: 6, rz: PI / 2, c: OUT.dark})
    rod(b, [x + sx, 0.12, z - 0.3], [x + sx, 0.12, z + 0.3], 0.022, c, 4)
    rod(b, [x + sx, 0.12, z + 0.22], [x + sx * 1.15, 0.98, z + 0.36], 0.022, c, 4)
    rod(b, [x + sx * 1.15, 0.82, z - 0.36], [x + sx * 1.15, 0.82, z + 0.34], 0.022, c, 4)
    rod(b, [x + sx, 0.45, z - 0.32], [x + sx * 1.15, 0.82, z - 0.36], 0.018, c, 4)
  }
  b.box(0.48, 0.05, 0.66, x, 0.45, z, {c: OUT.teal})
  b.box(0.46, 0.3, 0.03, x, 0.63, z + 0.32, {c: OUT.teal2})
  rod(b, [x - 0.28, 0.98, z + 0.36], [x + 0.28, 0.98, z + 0.36], 0.03, OUT.pink, 5)
}
define('trolleys_out', b => {
  for (const x of [-1.24, 1.24])
    for (const z of [-2.35, 0, 2.35]) {
      b.box(0.09, 2.15, 0.09, x, 1.075, z, {c: OUT.teal})
      b.box(0.18, 0.1, 0.18, x, 0.05, z, {c: OUT.stone})
    }
  for (const x of [-1.24, 1.24]) {
    rod(b, [x, 0.9, -2.35], [x, 0.9, 2.35], 0.035, G, 5)
    b.box(0.08, 0.08, 4.9, x, 2.16, 0, {c: G})
  }
  for (const z of [-2.35, -0.78, 0.78, 2.35]) archZ(b, 2.56, 2.18, z, 0.55, 0.07, G)
  for (let i = 0; i < 4; i++) {
    const z = -1.94 + i * 1.29
    archZ(b, 2.6, 2.21, z, 0.57, 1.24, i % 2 ? OUT.white : OUT.teal)
  }
  for (const x of [-0.62, 0.62]) for (let i = 0; i < 3; i++) trolley(b, x, -0.75 + i * 0.5)
  rod(b, [0, 0.05, -1.3], [0, 0.05, 1.9], 0.04, B, 5)
  b.box(1.9, 0.05, 0.08, 0, 2.2, -2.38, {c: OUT.glow, glow: true})
  star(b, 0, 2.9, -2.37, 0.24, 0.07, G)
})

// Thin arched roof strip spanning x, `len` long in z, centred on z.
function archZ(b, w, y, z, rise, len, c, n = 7) {
  const out = Array.from({length: n + 1}, (_, i) => [(cos((PI * i) / n) * w) / 2, sin((PI * i) / n) * rise]),
    inn = Array.from({length: n + 1}, (_, i) => [cos((PI * (n - i)) / n) * (w / 2 - 0.06), sin((PI * (n - i)) / n) * (rise - 0.06)])
  b.slab([...out, ...inn], len, 0, y, z, {c})
}
define('charger_out', b => {
  b.box(0.55, 0.1, 0.45, 0, 0.05, 0, {c: OUT.stone, bevel: 0.03})
  b.slab([[-0.19, 0], [0.19, 0], [0.24, 1.05], [0.14, 1.42], [-0.14, 1.42], [-0.24, 1.05]], 0.24, 0, 0.1, 0, {c: OUT.teal, bevel: 0.02})
  b.box(0.3, 0.34, 0.03, 0, 1.12, -0.145, {c: OUT.dark})
  b.box(0.22, 0.14, 0.02, 0, 1.17, -0.17, {c: OUT.cyan, glow: true})
  for (let i = 0; i < 3; i++) b.box(0.045, 0.045, 0.02, -0.07 + i * 0.07, 1.02, -0.17, {c: MARK[i], glow: true})
  b.lathe([[0.13, 0], [0.09, 0.09], [0, 0.13]], 0, 1.52, 0, {n: 8, c: OUT.lime, glow: true})
  hring(b, 0.15, 0.025, 0, 1.52, 0, {c: G, n: 8})
  curl(b, [[0.2, 0.8, -0.1], [0.42, 0.55, -0.2], [0.38, 0.2, -0.25], [0.2, 0.45, -0.2], [0.25, 0.75, -0.16]], 0.03, OUT.dark, 14, 5)
  disc(b, 0.07, 0.09, 0.25, 0.8, -0.16, {c: G, n: 8})
  star(b, 0, 0.55, -0.15, 0.11, 0.03, G)
})
define(
  'lotsign_out',
  b => {
    const p = LOTSIGN_PANEL
    b.lathe([[0.22, 0], [0.22, 0.12], [0.1, 0.2]], 0, 0, 0, {n: 8, c: OUT.stone})
    b.cyl(0.07, 2.1, 0, 1.2, 0, {n: 8, c: OUT.teal})
    for (const y of [0.3, 2.0]) hring(b, 0.08, 0.026, 0, y, 0, {c: G, n: 8})
    b.box(p.w + 0.16, p.h + 0.16, 0.1, 0, p.y, 0, {c: G, bevel: 0.035})
    b.box(p.w, p.h, 0.02, 0, p.y, p.z + 0.012, {c: OUT.dark})
    for (const s of [-1, 1])
      curl(b, [[0, 1.75, 0], [s * 0.3, 1.95, 0], [s * 0.45, p.y - p.h / 2 - 0.08, 0]], 0.025, B, 6, 4)
    archZ(b, p.w + 0.3, p.y + p.h / 2 + 0.08, 0, 0.2, 0.14, OUT.teal)
    star(b, 0, p.y + p.h / 2 + 0.42, 0, 0.17, 0.05, G)
  },
  {},
)
define('paypost_out', b => {
  b.lathe([[0.24, 0], [0.22, 0.1], [0.12, 0.16], [0.1, 0.8]], 0, 0, 0, {n: 8, c: [OUT.dark, OUT.plum]})
  hring(b, 0.115, 0.022, 0, 0.7, 0, {c: G, n: 8})
  b.slab([[-0.22, 0], [0.22, 0], [0.22, 0.45], [0.13, 0.58], [-0.13, 0.58], [-0.22, 0.45]], 0.22, 0, 0.78, 0, {c: OUT.teal, bevel: 0.02})
  b.box(0.3, 0.2, 0.02, 0, 1.16, -0.13, {c: OUT.cyan, glow: true})
  b.box(0.12, 0.035, 0.04, -0.08, 0.96, -0.13, {c: HOLE})
  disc(b, 0.05, 0.04, 0.1, 0.96, -0.13, {c: G, n: 8})
  b.box(0.2, 0.06, 0.07, 0, 0.85, -0.14, {c: G})
  b.lathe([[0.1, 0], [0.06, 0.08], [0, 0.1]], 0, 1.38, 0, {n: 8, c: OUT.glow, glow: true})
})
define('kerb', b => {
  for (let i = 0; i < 3; i++) b.box(0.655, 0.16, 0.3, -0.667 + i * 0.667, 0.08, 0, {c: i % 2 ? OUT.stone : OUT.stone2, bevel: 0.035})
  b.box(1.98, 0.018, 0.035, 0, 0.163, -0.06, {c: G})
})
define('stopblock', b => {
  b.slab([[-0.16, 0], [0.16, 0], [0.08, 0.14], [-0.08, 0.14]], 1.7, 0, 0, 0, {c: OUT.stone2, ry: PI / 2, bevel: 0.012})
  for (const x of [-0.55, 0, 0.55]) b.box(0.2, 0.015, 0.19, x, 0.156, 0, {c: G})
  for (const x of [-0.86, 0.86]) b.box(0.05, 0.1, 0.26, x, 0.05, 0, {c: OUT.teal})
})
const guardPost = (b, x) => {
  b.box(0.16, 0.08, 0.16, x, 0.04, 0, {c: OUT.stone})
  b.box(0.09, 1.02, 0.09, x, 0.57, 0, {c: OUT.teal})
  b.box(0.14, 0.06, 0.14, x, 1.09, 0, {c: G})
  gem(b, 0.06, 0.1, x, 1.2, 0, {c: G})
}
define('guard_out', b => {
  guardPost(b, -1)
  rod(b, [-1, 1.03, 0], [1, 1.03, 0], 0.045, G, 6)
  rod(b, [-1, 0.14, 0], [1, 0.14, 0], 0.03, B, 4)
  for (let i = 0; i < 4; i++) {
    const x = -0.75 + i * 0.5
    curl(b, [[x - 0.23, 0.14, 0], [x - 0.2, 0.66, 0], [x, 0.94, 0], [x + 0.2, 0.66, 0], [x + 0.23, 0.14, 0]], 0.022, G, 6, 4)
    rod(b, [x, 0.14, 0], [x, 1.02, 0], 0.02, B, 4)
    gem(b, 0.05, 0.09, x, 0.58, 0, {c: OUT.pink})
  }
  for (let i = 0; i < 5; i++) rod(b, [-1 + i * 0.5, 0.14, 0], [-1 + i * 0.5, 1.02, 0], 0.018, B, 4)
})
define('guardpost_out', b => guardPost(b, 0))
define('wall_out', b => {
  const R = rng('wall')
  for (let row = 0; row < 2; row++) {
    let x = -1
    while (x < 0.99) {
      let w = 0.36 + R() * 0.3
      if (1 - x - w < 0.25) w = 1 - x
      b.box(w - 0.02, 0.29, 0.44 + R() * 0.05, x + w / 2, 0.15 + row * 0.3, 0, {
        c: [OUT.plum, OUT.stone, OUT.ame, OUT.sand][Math.floor(R() * 4)],
        bevel: 0.05,
      })
      x += w
    }
  }
  b.box(2, 0.1, 0.56, 0, 0.65, 0, {c: OUT.stone2, bevel: 0.035})
  for (let i = 0; i < 3; i++) leaf(b, [-0.6 + i * 0.6, 0.705, -0.16], [-0.42 + i * 0.6, 0.63, -0.31], 0.07, OUT.moss2, 0.04)
})
define('steps_out', b => {
  for (let i = 0; i < 3; i++) {
    const z = -0.4 + i * 0.4,
      y = 0.15 * (i + 1)
    b.box(3, y, 0.4, 0, y / 2, z, {c: i % 2 ? OUT.stone : OUT.stone2})
    b.box(3, 0.02, 0.05, 0, y + 0.004, z - 0.165, {c: G})
  }
  for (const x of [-1.6, 1.6]) {
    b.slab([[-0.65, 0], [0.65, 0], [0.65, 0.62], [0.35, 0.62], [-0.65, 0.2]], 0.22, x, 0, 0, {c: OUT.plum, ry: -PI / 2, bevel: 0.02})
    gem(b, 0.09, 0.16, x, 0.76, 0.5, {c: OUT.cyan, glow: true})
  }
})
// Arched bridge: 6 m along x, 2.4 m wide, deck crown at 0.75.
define('footbridge', b => {
  const N = 12,
    y = x => 0.75 * (1 - (x / 3) ** 2),
    xs = Array.from({length: N + 1}, (_, i) => -3 + i * 0.5)
  for (let i = 0; i < N; i++) {
    const a = xs[i],
      c = xs[i + 1],
      ya = y(a) + 0.08,
      yc = y(c) + 0.08,
      col = i % 2 ? OUT.stone : OUT.stone2
    b.tri([a, ya, -1.2], [c, yc, -1.2], [c, yc, 1.2], {c: col})
    b.tri([a, ya, -1.2], [c, yc, 1.2], [a, ya, 1.2], {c: col})
  }
  for (const z of [-1.14, 1.14]) {
    const top = xs.map(x => [x, y(x) + 0.12]),
      under = [
        [3, 0],
        [2.3, 0],
        ...Array.from({length: 9}, (_, i) => {
          const a = (PI * i) / 8
          return [cos(a) * 2.3, sin(a) * 0.55]
        }).slice(1, 8),
        [-2.3, 0],
        [-3, 0],
      ]
    b.slab([...under.reverse(), ...top.slice().reverse()].reverse(), 0.2, 0, 0, z, {c: OUT.plum})
    curl(
      b,
      xs.filter((_, i) => !(i % 2)).map(x => [x, y(x) + 1.05, z]),
      0.055,
      G,
      18,
      5,
    )
    for (let i = 0; i <= N; i += 2) {
      const x = xs[i]
      rod(b, [x, y(x), z], [x, y(x) + 1.05, z], 0.035, B, 4)
    }
    for (let i = 0; i < N; i += 2) {
      const a = xs[i],
        c = xs[i + 2],
        m = (a + c) / 2
      curl(
        b,
        [[a + 0.05, y(a) + 0.12, z], [a + 0.2, y(m) + 0.62, z], [m, y(m) + 0.86, z], [c - 0.2, y(m) + 0.62, z], [c - 0.05, y(c) + 0.12, z]],
        0.02,
        G,
        6,
        3,
      )
    }
    for (const x of [-3, 3]) {
      b.box(0.22, 1.3, 0.24, x, 0.65, z, {c: OUT.teal, bevel: 0.03})
      lantern(b, x, 1.85, z, 0.8)
      b.box(0.04, 0.55, 0.04, x, 1.58, z, {c: G})
    }
  }
})
define('tramstop_out', b => {
  b.box(4, 0.08, 1.8, 0, 0.04, 0, {c: OUT.stone})
  b.box(4, 0.02, 0.14, 0, 0.085, -0.8, {c: OUT.glow})
  for (const x of [-1.85, 0, 1.85]) {
    curl(b, [[x, 0.05, 0.72], [x, 1.6, 0.74], [x, 2.45, 0.55], [x, 2.72, 0.1], [x, 2.66, -0.55]], 0.055, G, 12, 5)
    b.cyl(0.09, 0.3, x, 0.2, 0.72, {n: 7, c: B})
  }
  for (const x of [-0.92, 0.92]) {
    b.box(1.72, 1.2, 0.05, x, 1.3, 0.72, {c: OUT.cyan, glass: true})
    b.box(1.76, 0.09, 0.08, x, 0.68, 0.72, {c: OUT.teal})
    b.box(1.76, 0.07, 0.08, x, 1.94, 0.72, {c: G})
    star(b, x, 1.32, 0.68, 0.2, 0.02, G)
  }
  b.slab(
    [
      [-0.9, 0.05],
      [-0.5, 0.32],
      [0.1, 0.38],
      [0.6, 0.24],
      [0.85, 0.0],
      [0.82, -0.03],
      [0.55, 0.14],
      [0.1, 0.28],
      [-0.5, 0.22],
      [-0.9, -0.03],
    ],
    4.25,
    0,
    2.55,
    0,
    {c: OUT.teal, ry: -PI / 2},
  )
  for (let i = 0; i < 14; i++) {
    const x = -1.95 + i * 0.3
    two(b, [x - 0.14, 2.56, -0.9], [x + 0.14, 2.56, -0.9], [x, 2.36, -0.91], {c: i % 2 ? OUT.pink : OUT.white})
  }
  for (const x of [-1, 1]) b.box(0.9, 0.05, 0.22, x, 2.73, -0.1, {c: OUT.glow, glow: true})
  for (const x of [-1.5, -0.3, 0.3, 1.5]) b.box(0.08, 0.4, 0.3, x, 0.27, 0.35, {c: B})
  for (const x of [-0.9, 0.9]) {
    b.box(1.5, 0.07, 0.46, x, 0.47, 0.32, {c: OUT.wood, bevel: 0.02})
    b.box(1.5, 0.18, 0.05, x, 0.78, 0.62, {c: OUT.wood, bevel: 0.015, rx: -0.12})
  }
  for (const x of [-1.66, -0.14, 0.14, 1.66])
    curl(b, [[x, 0.45, 0.1], [x, 0.68, 0.12], [x, 0.68, 0.45], [x, 0.7, 0.62]], 0.028, G, 6, 4)
  disc(b, 0.26, 0.08, 0, 3.06, -0.4, {c: G, n: 12})
  star(b, 0, 3.06, -0.46, 0.2, 0.03, OUT.dark)
  rod(b, [0, 2.8, -0.4], [0, 3, -0.4], 0.03, G, 5)
})

// ---------- drive-up pickup ----------
// One 3 x 6 m bay. Posts stand on the west line only, so bays chain east; bayend_out closes the run.
const bayFrame = (b, x) => {
  for (const z of [-1.7, 2.6]) {
    b.box(0.3, 0.2, 0.3, x, 0.1, z, {c: OUT.stone, bevel: 0.04})
    curl(b, [[x, 0.1, z], [x, 1.8, z + 0.06], [x, 2.75, z - 0.12], [x, 3.05, z - 0.6]], 0.075, G, 8, 6)
    curl(b, [[x, 2.15, z + 0.04], [x, 2.75, z + 0.35], [x, 3.05, z + 0.55]], 0.045, B, 4, 4)
  }
  b.box(0.14, 0.16, 6.1, x, 3.08, 0, {c: G, bevel: 0.03})
}
define(
  'bay_out',
  b => {
    bayFrame(b, -1.5)
    const zs = [-3.1, -1.55, 0, 1.55, 3.1],
      ys = [3.02, 3.2, 3.14, 3.3, 3.18]
    for (let i = 0; i < 4; i++) {
      for (const [x0, x1, dy0, dy1] of [[-1.5, 0, 0, 0.28], [0, 1.5, 0.28, 0]]) {
        const p = [x0, ys[i] + dy0 + 0.06, zs[i]],
          q = [x1, ys[i] + dy1 + 0.06, zs[i]],
          r = [x1, ys[i + 1] + dy1 + 0.06, zs[i + 1]],
          s = [x0, ys[i + 1] + dy0 + 0.06, zs[i + 1]],
          c = i % 2 ? OUT.white : OUT.teal
        cloth(b, p, r, s, c)
        cloth(b, p, q, r, c)
      }
      rod(b, [0, ys[i] + 0.33, zs[i]], [0, ys[i + 1] + 0.33, zs[i + 1]], 0.035, G, 4)
    }
    for (let i = 0; i < 8; i++) {
      const x = -1.31 + i * 0.375,
        y = 3.05 + 0.28 * (1 - Math.abs(x) / 1.5)
      two(b, [x - 0.19, y + 0.02, -3.1], [x + 0.19, y + 0.02, -3.1], [x, y - 0.2, -3.12], {c: i % 2 ? OUT.pink : OUT.gold})
    }
    for (const z of [-1.55, 1.55]) {
      rod(b, [-1.45, 3.1, z], [1.45, 3.1, z], 0.035, B, 5)
      for (const x of [-0.6, 0.6]) {
        rod(b, [x, 3.1, z], [x, 2.98, z], 0.012, B, 3)
        b.lathe([[0, -0.11], [0.11, -0.08], [0.14, 0]], x, 2.95, z, {n: 8, c: OUT.glow, glow: true})
        b.lathe([[0.15, 0], [0.05, 0.06], [0, 0.07]], x, 2.95, z, {n: 8, c: G})
      }
    }
    // Painted lines of the bay.
    for (const x of [-1.43, 1.43]) b.box(0.09, 0.012, 5.6, x, 0.006, 0, {c: OUT.gold})
    b.box(2.8, 0.012, 0.09, 0, 0.006, 2.75, {c: OUT.gold})
    star(b, 0, 0.007, -1.6, 0.55, 0.012, OUT.white, {rx: -PI / 2})
  },
  {ground: false},
)
define('bayend_out', b => bayFrame(b, 0))
define('baypost_out', b => {
  const p = BAYPOST_PANEL
  b.lathe([[0.2, 0], [0.2, 0.1], [0.11, 0.16]], 0, 0, 0, {n: 8, c: OUT.stone})
  b.box(0.16, 1.4, 0.12, 0, 0.82, 0, {c: OUT.teal, bevel: 0.025})
  b.box(0.46, 0.46, 0.14, 0, p.y, 0, {c: G, bevel: 0.05})
  b.box(p.w, p.h, 0.02, 0, p.y, p.z + 0.012, {c: OUT.dark})
  b.lathe([[0.12, 0], [0.09, 0.09], [0, 0.13]], 0, p.y + 0.26, 0, {n: 8, c: OUT.glow, glow: true})
  disc(b, 0.085, 0.04, 0, 1.18, -0.075, {c: G, n: 10})
  disc(b, 0.055, 0.04, 0, 1.18, -0.1, {c: OUT.red, glow: true, n: 10})
  for (let i = 0; i < 3; i++) b.box(0.09, 0.012, 0.015, 0, 0.99 - i * 0.04, -0.065, {c: HOLE})
})
// 24 doors: each side two columns of one large, two medium, three small.
define('lockerwall_out', b => {
  b.box(2.4, 0.14, 0.6, 0, 0.07, 0, {c: OUT.stone, bevel: 0.03})
  b.box(2.36, 1.84, 0.52, 0, 1.04, 0.03, {c: OUT.teal2})
  const col = (x, hs, k) => {
    let y = 0.17
    hs.forEach((h, i) => {
      const c = h > 0.4 ? OUT.plum : h > 0.25 ? OUT.teal : mix(OUT.teal, '#ffffff', 0.18)
      b.box(0.44, h - 0.025, 0.04, x, y + h / 2, -0.245, {c, bevel: h > 0.25 ? 0.012 : 0})
      b.box(0.03, Math.min(0.14, h * 0.5), 0.03, x + 0.15, y + h / 2, -0.275, {c: G})
      if ((i + k) % 3 === 0) b.box(0.035, 0.035, 0.02, x - 0.16, y + h - 0.055, -0.27, {c: OUT.lime, glow: true})
      y += h
    })
  }
  col(-0.94, [0.56, 0.36, 0.36, 0.155, 0.155, 0.155], 0)
  col(-0.48, [0.155, 0.155, 0.155, 0.56, 0.36, 0.36], 1)
  col(0.48, [0.36, 0.155, 0.155, 0.155, 0.36, 0.56], 2)
  col(0.94, [0.56, 0.36, 0.36, 0.155, 0.155, 0.155], 1)
  b.box(0.44, 1.74, 0.05, 0, 1.04, -0.245, {c: OUT.dark, bevel: 0.015})
  b.box(0.36, 0.42, 0.02, 0, 1.45, -0.28, {c: OUT.cyan, glow: true})
  b.box(0.3, 0.04, 0.02, 0, 1.58, -0.295, {c: OUT.dark})
  for (let i = 0; i < 9; i++) b.box(0.05, 0.04, 0.02, -0.075 + (i % 3) * 0.075, 0.98 - Math.floor(i / 3) * 0.065, -0.275, {c: OUT.stone2})
  b.box(0.22, 0.04, 0.04, 0, 0.68, -0.27, {c: HOLE})
  star(b, 0, 0.4, -0.275, 0.12, 0.02, G)
  b.box(2.5, 0.1, 0.72, 0, 2.0, -0.04, {c: G, bevel: 0.03})
  b.box(2.2, 0.035, 0.08, 0, 1.945, -0.34, {c: OUT.glow, glow: true})
  vaultX(b, 2.4, 0.6, 2.05, 0.14, OUT.teal)
})
