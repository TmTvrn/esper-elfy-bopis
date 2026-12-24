// Outdoor planting: trees, shrubs, hedges, beds, reeds and lily pads.
import {define, mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {OUT} from '../../style/outdoor-colors.mjs'
import {rng, hring, rod, curl, gem, crystal, two, leaf} from './shapes.mjs'
import {LANDS} from '../../core/lands.mjs'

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
      c = i % 3 === 0 ? B : i % 3 === 1 ? A : sunlit(A, 0.3)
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
  const c = [O.leaf[0], O.leaf[1], Td.leaf[1]],
    dk = c.map(col => mix(col, OUT.dark, 0.58)),
    mid = c.map(col => mix(col, OUT.dark, 0.28)),
    stem = mix(O.leaf[0], OUT.dark, 0.35),
    mounds = [
      [0, 0.34, 0, 0.56, 0.46, 1, 7, 15],
      [-0.48, 0.23, 0.1, 0.38, 0.32, 0, 5, 9],
      [0.48, 0.25, -0.05, 0.4, 0.34, 2, 5, 9],
      [0.05, 0.22, -0.38, 0.34, 0.28, 0, 4, 7],
    ]
  for (const [cx, cy, cz, rx, ry, ci, nLow, nTop] of mounds) {
    // Tucked dark shaded core underneath so leaf overlaps show real interior shadow
    b.lathe(
      [[0, -ry * 0.42], [rx * 0.56, -ry * 0.2], [rx * 0.52, ry * 0.25], [0, ry * 0.52]],
      cx,
      cy,
      cz,
      {n: 5, c: [dk[ci], mid[ci]]},
    )
    // Lower dark-green underside skirt curving close to the ground
    for (let i = 0; i < nLow; i++) {
      const a = (i * tau) / nLow + cx * 1.9 + cz * 1.3,
        ca = cos(a),
        sa = sin(a)
      leaf(
        b,
        [cx + ca * rx * 0.22, cy - ry * 0.08, cz + sa * rx * 0.22],
        [cx + ca * rx * 1.05, cy - ry * 0.32 + (i % 2) * 0.06, cz + sa * rx * 1.05],
        rx * 0.44,
        i % 2 ? dk[ci] : mid[ci],
        0.13,
      )
    }
    // Lush overlapping broad-leaf cushions arching out from crown to shoulder in three greens
    const nMid = Math.ceil(nTop * 0.6),
      nCrown = nTop - nMid
    for (let i = 0; i < nMid; i++) {
      const a = (i * tau) / nMid + cx * 2.3 + 0.35,
        ca = cos(a),
        sa = sin(a),
        r1 = rx * (0.96 + (i % 2) * 0.08),
        col = c[(ci + i) % 3]
      leaf(
        b,
        [cx + ca * rx * 0.14, cy + ry * 0.38, cz + sa * rx * 0.14],
        [cx + ca * r1, cy + ry * (0.04 + (i % 2) * 0.14), cz + sa * r1],
        rx * 0.42,
        col,
        0.14,
      )
    }
    for (let i = 0; i < nCrown; i++) {
      const a = (i * tau) / nCrown + cx * 1.7 + 0.9,
        ca = cos(a),
        sa = sin(a),
        r1 = rx * (0.58 + (i % 2) * 0.12),
        col = i % 2 ? sunlit(c[(ci + i) % 3], 0.1) : c[(ci + i + 1) % 3]
      leaf(
        b,
        [cx + ca * rx * 0.05, cy + ry * 0.5, cz + sa * rx * 0.05],
        [cx + ca * r1, cy + ry * (0.62 + (i % 2) * 0.16), cz + sa * r1],
        rx * 0.34,
        col,
        0.1,
      )
    }
  }
  // Pink and white buds growing on natural arching stems out of the leaf cushions
  const buds = [
    [0.02, 0.52, 0.02, 0.06, 0.84, 0.05],
    [-0.18, 0.48, 0.14, -0.32, 0.74, 0.24],
    [0.2, 0.5, 0.12, 0.34, 0.76, 0.2],
    [-0.16, 0.46, -0.18, -0.26, 0.72, -0.3],
    [0.18, 0.48, -0.16, 0.3, 0.74, -0.26],
    [-0.46, 0.32, 0.1, -0.62, 0.56, 0.18],
    [0.46, 0.34, -0.04, 0.62, 0.58, -0.1],
    [0.05, 0.3, -0.36, 0.08, 0.54, -0.5],
  ]
  for (let i = 0; i < buds.length; i++) {
    const [bx, by, bz, tx, ty, tz] = buds[i]
    rod(b, [bx, by, bz], [tx, ty, tz], 0.015, stem, 3)
    gem(b, 0.068, 0.088, tx, ty + 0.04, tz, {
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
  const c0 = O.leaf[0],
    c1 = O.leaf[1],
    c2 = Td.leaf[1],
    dk = mix(c0, OUT.dark, 0.56),
    mid = mix(c0, OUT.dark, 0.28),
    lit = sunlit(c1, 0.14)

  // Stone kerb base tiling cleanly at x = -1.0 .. +1.0
  b.box(2, 0.12, 0.6, 0, 0.06, 0, {c: OUT.stone})

  // Outward-facing quad helper (accounting for prop-kit's Z mirror) for the sculpted dark inner foliage core
  const outTri = (p, q, r, out, col) => {
    const ax = q[0] - p[0],
      ay = q[1] - p[1],
      az = p[2] - q[2],
      bx = r[0] - p[0],
      by = r[1] - p[1],
      bz = p[2] - r[2]
    const dot = (ay * bz - az * by) * out[0] + (az * bx - ax * bz) * out[1] + (ax * by - ay * bx) * -out[2]
    if (dot < 0) b.tri(p, r, q, {c: col})
    else b.tri(p, q, r, {c: col})
  }
  const outQuad = (p, q, r, s, out, col) => {
    outTri(p, q, r, out, col)
    outTri(p, r, s, out, col)
  }

  // Wavy sculpted dark inner core: identical end sections at x = -1.0 and +1.0 so hedges meet seamlessly every 2.0 m
  const xs = [-1.0, -0.6, -0.2, 0.2, 0.6, 1.0],
    topY = [0.76, 0.85, 0.74, 0.87, 0.78, 0.76],
    halfZ = [0.2, 0.23, 0.19, 0.23, 0.21, 0.2],
    rings = xs.map((x, i) => {
      const z = halfZ[i],
        yt = topY[i]
      return [
        [x, 0.11, -z * 0.94],
        [x, 0.46, -z],
        [x, yt - 0.08, -z * 0.62],
        [x, yt, 0],
        [x, yt - 0.08, z * 0.62],
        [x, 0.46, z],
        [x, 0.11, z * 0.94],
      ]
    })
  const coreCols = [dk, dk, mid, mid, dk, dk],
    coreOut = [
      [0, -0.2, -1],
      [0, 0.3, -1],
      [0, 1, -0.4],
      [0, 1, 0.4],
      [0, 0.3, 1],
      [0, -0.2, 1],
    ]
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < 6; j++) outQuad(rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j], coreOut[j], coreCols[j])
  }
  // End caps at x = -1.0 and +1.0 so exposed row ends stay completely closed
  for (const [idx, dir] of [[0, -1], [rings.length - 1, 1]]) {
    const r = rings[idx],
      cx = [xs[idx], 0.44, 0]
    for (let j = 0; j < 6; j++) outTri(cx, r[j], r[j + 1], [dir, 0, 0], dk)
    outTri(cx, r[6], r[0], [dir, 0, 0], dk)
  }

  // Broad overlapping alien leaf shingles finished identically on BOTH long sides (-z and +z)
  const greens = [c0, c1, c2, lit]
  for (const s of [-1, 1]) {
    // Lower shingle row (10 broad overlapping leaves standing proud of the dark core)
    for (let i = 0; i < 10; i++) {
      const x = -0.9 + i * 0.2,
        yb = 0.14 + ((i + (s > 0 ? 1 : 0)) % 2) * 0.06,
        skew = ((i % 3) - 1) * 0.035
      leaf(b, [x - skew, yb, s * 0.22], [x + skew, yb + 0.3, s * 0.33], 0.16, i % 3 === 0 ? mid : i % 3 === 1 ? c0 : c1, 0.035)
    }
    // Upper shingle row staggered half-pitch, overlapping the lower row in three rich alien greens
    for (let i = 0; i < 10; i++) {
      const x = -0.92 + i * 0.205,
        yb = 0.43 + ((i + (s > 0 ? 2 : 0)) % 3) * 0.045,
        skew = (((i + 1) % 3) - 1) * 0.04
      leaf(b, [x - skew, yb, s * 0.21], [x + skew, yb + 0.31, s * 0.34], 0.165, greens[(i + (s > 0 ? 1 : 0)) % 3], 0.04)
    }
    // Alien buds tucked into both long faces
    for (let i = 0; i < 4; i++) {
      const x = -0.74 + i * 0.49 + (s > 0 ? 0.12 : 0),
        y = 0.5 + ((i + (s > 0 ? 1 : 0)) % 2) * 0.15
      gem(b, 0.048, 0.06, x, y, s * 0.34, {c: i % 3 ? OUT.pink : OUT.white})
    }
  }

  // Wavy clipped alien leaf crest hugging the undulating top ridge seamlessly from x = -0.92 to +0.92
  for (let i = 0; i < 18; i++) {
    const x = -0.92 + i * (1.84 / 17),
      t = (x + 1) * 0.5,
      wave = 0.76 + 0.095 * sin(t * PI * 3.0) + (i % 2) * 0.02,
      side = i % 2 ? 1 : -1
    leaf(
      b,
      [x - 0.04, wave - 0.02, -side * 0.06],
      [x + 0.05, wave + 0.02, side * 0.28],
      0.165,
      greens[(i + 1) % 4],
      0.075,
    )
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
