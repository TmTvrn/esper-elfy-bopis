// Outdoor rock: banded crags, ledges, boulders, the arch, basalt, falls and vines. Strata sit at fixed heights above each
// module's own floor, so crags standing side by side share their bands.
import {define, mix, PI, sin, cos, clamp} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {rng, rod, curl, gem, crystal, leaf} from './landscape-shapes.mjs'
import {LANDS} from '../core/lands.mjs'

const Td = LANDS.tide

// Strata by height: deep plum foot, warm sandstone bands, gold seams, amethyst above. Repeats every 8 m.
const BANDS = [
  [1.3, OUT.deep],
  [1.0, OUT.plum],
  [0.7, OUT.sand],
  [0.14, OUT.seam],
  [1.3, OUT.plum],
  [1.3, OUT.ame],
  [0.55, OUT.sand2],
  [1.0, OUT.sand],
  [1.2, OUT.ame],
]

function strata(H) {
  const out = []
  let y = 0,
    i = 0
  while (y < H - 0.05) {
    const [h, c] = BANDS[i++ % BANDS.length],
      y1 = Math.min(H, y + h)
    out.push([y, y1, c])
    y = y1
  }
  return out
}
const shade = (c, v) => (v > 0 ? mix(c, '#d9b8f0', v) : mix(c, '#1a0f2e', -v))

// One faceted rock mass: a jagged prow-and-gully front between its sides, a flat back at z=back. Each column keeps its
// own lean and bulge up the whole height, so it reads as fractured stone; setbacks come in uneven terraces.
// Returns the front points of every band so things can be hung on real surfaces.
function mass(b, R, {x = 0, back = 1, w, d, H, taper = 0.35, n = 6, y0 = 0, point = false, moss = 0.3, lean = 0}) {
  const bands = strata(H + y0)
    .filter(s => s[1] > y0)
    .map(([a, c, col]) => [Math.max(a, y0), c, col])
  const slope = (R() - 0.5) * Math.min(1.6, w * 0.2)
  const cols = Array.from({length: n}, (_, i) => {
    const edge = i === 0 || i === n - 1,
      u = edge ? i / (n - 1) : clamp(i / (n - 1) + ((R() - 0.5) * 0.55) / (n - 1))
    return {
      u,
      out: edge ? 0.1 + R() * 0.2 : i % 2 ? 0.86 + R() * 0.3 : 0.45 + R() * 0.28,
      dy: (R() - 0.5) * 0.55 + slope * (u - 0.5),
      side: (R() - 0.5) * 0.1,
    }
  })
  const phase = R(),
    hits = []
  const yy = (y, dy) => (y <= y0 + 0.01 ? y : Math.max(y0 + 0.05, y + dy * Math.min(1, (y - y0) / 1.5)))
  const ring = (y, k, jit) => {
    const t = (y - y0) / H,
      sw = w * (1 - (taper * Math.floor(t * 3 + phase)) / 3) * k,
      sd = d * (1 - taper * t * 0.6) * k,
      cx = x + lean * t
    const pts = cols.map((c, i) => [
      cx + (c.u - 0.5 + c.side + jit[i][0] * 0.07) * sw,
      yy(y, c.dy),
      back - sd * clamp(c.out + jit[i][1] * 0.28, 0.07, 1.15),
    ])
    pts.push([cx + sw * 0.5, yy(y, cols[n - 1].dy), back], [cx - sw * 0.5, yy(y, cols[0].dy), back])
    return pts
  }
  let jit = cols.map(() => [R() - 0.5, R() - 0.5])
  bands.forEach(([a, c, col], bi) => {
    const next = cols.map(() => [R() - 0.5, R() - 0.5]),
      over = R() < 0.22 ? 1.08 : R() < 0.18 ? 0.9 : 1,
      seam = col === OUT.seam
    const lo = ring(a, 1.01 * over, jit),
      hi = ring(c, 0.955 * over, next)
    jit = next
    const m = lo.length
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m
      if (i === n) continue // the back face is never seen
      const cc = seam && R() < 0.3 ? OUT.plum : col,
        v = cc === OUT.seam ? 0 : (R() - 0.5) * 0.3 + (i % 2 ? 0.09 : -0.1)
      if (R() < 0.5) {
        b.tri(lo[i], lo[j], hi[j], {c: shade(cc, v)})
        b.tri(lo[i], hi[j], hi[i], {c: shade(cc, v + (seam ? 0 : 0.09))})
      } else {
        b.tri(lo[i], lo[j], hi[i], {c: shade(cc, v)})
        b.tri(lo[j], hi[j], hi[i], {c: shade(cc, v - (seam ? 0 : 0.09))})
      }
    }
    const top = bi === bands.length - 1,
      green = R() < moss && c > y0 + 1.2 && !(top && point)
    if (top && point) {
      const tip = [x + lean + (R() - 0.5) * w * 0.35, c + Math.min(3.2, w * (0.22 + R() * 0.22)), back - d * 0.22]
      for (let i = 0; i < m; i++) b.tri(hi[i], hi[(i + 1) % m], tip, {c: shade(i % 3 ? OUT.ame : OUT.lilac, i % 2 ? 0.1 : -0.14)})
    } else {
      const cap = green ? (R() < 0.5 ? OUT.moss : mix(OUT.moss, OUT.moss2, 0.5)) : shade(col, 0.16),
        mid = [x + lean * ((c - y0) / H), c + (green ? 0.14 : 0.02), back - d * 0.25]
      for (let i = 0; i < m; i++) b.tri(hi[i], hi[(i + 1) % m], mid, {c: cap})
    }
    hits.push({y0: a, y1: c, lo, hi, green, col})
  })
  return hits
}

// A tuft of life on a ledge point: leaves, blooms and sometimes a hanging strand.
function sprig(b, R, p, s = 1) {
  const [x, y, z] = p,
    col = [OUT.moss, OUT.moss2, Td.leaf[1]]
  for (let i = 0; i < 5; i++) {
    const a = PI + (i * PI) / 4 + R() * 0.4
    leaf(b, [x, y, z], [x + cos(a) * 0.5 * s, y + 0.15 * s + R() * 0.4 * s, z + sin(a) * 0.4 * s], 0.13 * s, col[i % 3])
  }
  if (R() < 0.55) {
    const h = (0.5 + R() * 1.1) * s
    rod(b, [x, y, z - 0.15 * s], [x + 0.05, y - h, z - 0.22 * s], 0.025 * s, OUT.moss, 3)
    for (let i = 1; i <= 3; i++)
      gem(b, 0.07 * s, 0.11 * s, x + 0.02 * i + ((i % 2) - 0.5) * 0.1 * s, y - (h * i) / 3, z - 0.2 * s, {
        c: i === 3 ? OUT.pink : col[i % 3],
        glow: i === 3,
      })
  }
  if (R() < 0.5) gem(b, 0.11 * s, 0.14 * s, x + 0.2 * s, y + 0.3 * s, z, {c: R() < 0.5 ? OUT.pink : OUT.lilac})
}

// A small lit window set into the rock at point p (front surface).
function rockWindow(b, p, s = 1) {
  const [x, y, z] = p,
    arch = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.62], [w * 0.28, h * 0.9], [0, h], [-w * 0.28, h * 0.9], [-w / 2, h * 0.62]]
  b.slab(arch(0.82 * s, 1.08 * s), 0.6, x, y - 0.08 * s, z + 0.18, {c: OUT.sand2})
  b.slab(arch(0.56 * s, 0.82 * s), 0.04, x, y + 0.04 * s, z - 0.14, {c: OUT.glow, glow: true})
  b.box(0.05 * s, 0.78 * s, 0.05, x, y + 0.43 * s, z - 0.17, {c: OUT.bronze})
  b.box(0.56 * s, 0.05 * s, 0.05, x, y + 0.38 * s, z - 0.17, {c: OUT.bronze})
  b.box(0.96 * s, 0.11 * s, 0.34, x, y - 0.12 * s, z - 0.04, {c: OUT.cream})
}
const amethysts = (b, R, x, y, z, s, lit = false) => {
  const c = R() < 0.5 ? OUT.lilac : OUT.pink
  crystal(b, x, y, z, 0.22 * s, 1.1 * s, c, {glow: lit})
  crystal(b, x - 0.25 * s, y, z, 0.15 * s, 0.7 * s, OUT.ame, {rz: 0.5})
  crystal(b, x + 0.25 * s, y, z, 0.14 * s, 0.62 * s, OUT.ame, {rz: -0.55})
}

function crag(b, name, H, W, D, variant) {
  const R = rng(name),
    back = D / 2,
    all = [],
    small = H < 6
  // Several shafts of different height side by side, never one centred cone: [x, height, width, depth] as fractions.
  const plan = variant
    ? [[-0.19, 1, 0.48, 0.72], [0.2, 0.76, 0.46, 0.9], [0.37, 0.4, 0.27, 0.72], [-0.37, 0.5, 0.27, 0.95], [0.02, 0.24, 0.34, 1.06]]
    : [[0.1, 1, 0.52, 0.7], [-0.24, 0.7, 0.44, 0.9], [0.34, 0.55, 0.32, 0.85], [-0.39, 0.3, 0.24, 0.8], [0.14, 0.27, 0.32, 1.08]]
  plan.slice(0, small ? 3 : 5)
    .forEach(([px, ph, pw, pd]) =>
      all.push(
        ...mass(b, R, {
          x: px * W,
          back,
          w: W * pw,
          d: D * pd * 0.9,
          H: H * ph * (small ? 0.86 : 0.9),
          taper: ph > 0.9 ? 0.42 : 0.28,
          n: small || ph < 0.6 ? 5 : 6,
          point: ph > 0.5 || R() < 0.35,
          moss: ph < 0.6 ? 0.45 : 0.24,
          lean: (R() - 0.5) * W * 0.08,
        }),
      ),
    )
  const ledges = all.filter(h => h.green),
    count = H < 6 ? 3 : H < 10 ? 6 : H < 16 ? 9 : 12
  for (let i = 0; i < count && ledges.length; i++) {
    const h = ledges[(i * 5 + 1) % ledges.length],
      p = h.hi[1 + Math.floor(R() * (h.hi.length - 4))]
    sprig(b, R, p, H < 6 ? 0.7 : 1)
  }
  // Windows go on the foremost surface at their height.
  const want = H < 6 ? 0 : H < 10 ? 2 : H < 16 ? 4 : 6
  for (let i = 0, done = 0; done < want && i < 40; i++) {
    const y = 1.6 + R() * (H * 0.6),
      x = (R() - 0.5) * W * 0.66
    let best = null
    for (const h of all)
      if (y >= h.y0 && y < h.y1)
        for (let k = 1; k < h.lo.length - 3; k++) {
          const p = h.lo[k]
          if (Math.abs(p[0] - x) < W * 0.14 && (!best || p[2] < best[2])) best = p
        }
    if (best) {
      rockWindow(b, [best[0], y, best[2] - 0.02], variant ? 0.9 : 1.1)
      done++
    }
  }
  for (let i = 0; i < (H < 6 ? 1 : H < 10 ? 3 : 5); i++) {
    const h = all[Math.floor(R() * all.length)],
      p = h.hi[1 + Math.floor(R() * (h.hi.length - 4))]
    amethysts(b, R, p[0], p[1], p[2] + 0.25, H < 6 ? 0.7 : 1.2 + R() * 0.9, i % 2 === 0)
  }
}
const SIZES = [['s', 4, 4.6, 2.2], ['m', 8, 7, 3.2], ['l', 14, 10.5, 4.4], ['xl', 22, 15, 6]]
for (const [k, H, W, D] of SIZES) ['a', 'b'].forEach((v, i) => define(`crag_${k}_${v}`, b => crag(b, k + v, H, W, D, i)))

define(
  'ledge',
  b => {
    const R = rng('ledge')
    const N = 7,
      cols = Array.from({length: N}, (_, i) => {
        const x = -2 + (i * 4) / (N - 1),
          end = i === 0 || i === N - 1,
          d = end ? 0.25 : 0.75 + R() * 0.6 + (i % 2) * 0.25
        return {
          top: [x, 0.9 + (R() - 0.5) * 0.14, 0.5 - d],
          low: [x + (R() - 0.5) * 0.3, 0.45 + (R() - 0.5) * 0.2, 0.5 - d * 0.72],
          foot: [x * 0.92, end ? 0.55 : 0.02 + R() * 0.3, 0.42],
          back: [x, 0.95, 0.5],
          moss: [x, 1.06, 0.5 - d * 0.45],
        }
      })
    for (let i = 0; i < N - 1; i++) {
      const p = cols[i],
        q = cols[i + 1],
        c = [OUT.plum, OUT.ame, OUT.sand][i % 3],
        v = (i % 2) * 0.16 - 0.08
      b.tri(p.low, q.low, q.top, {c: shade(c, v)})
      b.tri(p.low, q.top, p.top, {c: shade(c, v + 0.1)})
      b.tri(p.foot, q.foot, q.low, {c: shade(c, v - 0.2)})
      b.tri(p.foot, q.low, p.low, {c: shade(c, v - 0.12)})
      b.tri(p.top, q.top, q.moss, {c: OUT.moss2})
      b.tri(p.top, q.moss, p.moss, {c: OUT.moss})
      b.tri(p.moss, q.moss, q.back, {c: OUT.moss})
      b.tri(p.moss, q.back, p.back, {c: mix(OUT.moss, OUT.moss2, 0.4)})
      rod(b, p.top, q.top, 0.045, OUT.seam, 3)
    }
    for (const [p, s] of [[cols[0], -1], [cols[N - 1], 1]]) {
      const o = {c: shade(OUT.plum, -0.1)},
        fan = [p.foot, p.low, p.top, p.moss, p.back]
      for (let i = 1; i < 4; i++) s < 0 ? b.tri(fan[0], fan[i], fan[i + 1], o) : b.tri(fan[0], fan[i + 1], fan[i], o)
    }
    for (let i = 0; i < 9; i++) sprig(b, R, [-1.7 + i * 0.43, 0.78 + R() * 0.3, -0.35 - R() * 0.35], 0.75)
    amethysts(b, R, -0.9, 0.9, 0.15, 0.55, true)
    amethysts(b, R, 1.2, 0.9, 0.2, 0.42)
  },
  {ground: false},
)

define('arch_rock', b => {
  const R = rng('arch')
  const hits = [
    ...mass(b, R, {x: -4.75, back: 1.4, w: 2.9, d: 2.7, H: 6.2, taper: 0.2, n: 6, moss: 0.3}),
    ...mass(b, R, {x: 4.85, back: 1.4, w: 3.1, d: 2.7, H: 7, taper: 0.3, n: 6, moss: 0.3}),
  ]
  // Voussoir blocks ride an ellipse 6 m wide and 5 m high inside.
  const N = 11,
    pt = (a, rx, ry, z) => [cos(a) * rx, 2 + sin(a) * ry, z]
  for (let i = 0; i < N; i++) {
    const a = PI - (PI * i) / N,
      c = PI - (PI * (i + 1)) / N,
      m = (a + c) / 2,
      o1 = 4.3 + R() * 0.9,
      o2 = 4.9 + R() * 1.1,
      zf = -1.05 - R() * 0.45,
      col = i % 2 ? OUT.sand2 : OUT.cream
    const f = [pt(a, 3, 3, zf), pt(c, 3, 3, zf), pt(c, o1, o2, zf + 0.25), pt(a, o1, o2, zf + 0.25)],
      k = f.map(p => [p[0], p[1], 1.4]),
      mid = pt(m, (3 + o1) / 2, (3 + o2) / 2, zf - 0.28)
    for (let j = 0; j < 4; j++) b.tri(f[j], f[(j + 1) % 4], mid, {c: shade(col, [0.12, -0.05, -0.18, 0.02][j])})
    b.tri(f[0], k[1], f[1], {c: shade(col, -0.3)})
    b.tri(f[0], k[0], k[1], {c: shade(col, -0.3)})
    b.tri(f[2], k[3], f[3], {c: OUT.moss})
    b.tri(f[2], k[2], k[3], {c: OUT.moss})
    rod(b, pt(a, 3.06, 3.06, zf - 0.08), pt(c, 3.06, 3.06, zf - 0.08), 0.13, OUT.seam, 5)
    rod(b, pt(a, 3.04, 3.04, zf - 0.16), pt(c, 3.04, 3.04, zf - 0.16), 0.05, OUT.glow, 3, {glow: true})
    if (i % 2) sprig(b, R, pt(m, o1, o2, zf + 0.35), 0.9)
  }
  mass(b, R, {x: -0.8, back: 1.4, w: 5, d: 1.9, H: 2.6, y0: 6.1, taper: 0.6, n: 6, point: true, moss: 0.5})
  mass(b, R, {x: 2.2, back: 1.4, w: 3.4, d: 1.6, H: 1.8, y0: 6, taper: 0.55, n: 5, point: true, moss: 0.5})
  for (const x of [-1.6, 0, 1.5]) {
    const y = 2 + 3 * Math.sqrt(1 - (x / 3) ** 2)
    rod(b, [x, y + 0.1, -1], [x, y - 0.55 - Math.abs(x) * 0.1, -1], 0.02, OUT.moss, 3)
    gem(b, 0.14, 0.24, x, y - 0.7 - Math.abs(x) * 0.1, -1, {c: OUT.glow, glow: true})
  }
  amethysts(b, R, -4.9, 0, -1.6, 1.2, true)
  amethysts(b, R, 5, 0, -1.55, 1, false)
})

function boulder(b, name, r, sx, sy, sz) {
  const R = rng(name),
    t = (1 + Math.sqrt(5)) / 2,
    V = [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1],
    ]
  const F = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ]
  const seen = new Map(),
    norm = p => {
      const k = p.map(v => v.toFixed(3)).join()
      if (!seen.has(k)) {
        const l = Math.hypot(...p),
          j = 0.78 + R() * 0.42,
          q = p.map(v => (v / l) * r * j)
        seen.set(k, [q[0] * sx, Math.max(0, q[1] * sy + r * sy * 0.62), q[2] * sz])
      }
      return seen.get(k)
    }
  const mid = (a, c) => a.map((v, i) => (v + c[i]) / 2)
  for (const f of F) {
    const [a, c, d] = f.map(i => V[i]),
      ac = mid(a, c),
      cd = mid(c, d),
      da = mid(d, a)
    for (const tri of [[a, ac, da], [c, cd, ac], [d, da, cd], [ac, cd, da]]) {
      // Model z is north, so the winding is flipped to keep faces outward.
      const [p, q, s] = tri.map(norm),
        y = (p[1] + q[1] + s[1]) / 3 / (r * sy * 1.6),
        top = y > 0.78
      b.tri(p, s, q, {
        c:
          top && R() < 0.7
            ? mix(OUT.moss, OUT.moss2, R() * 0.5)
            : shade(y < 0.22 ? OUT.deep : y < 0.42 ? OUT.plum : y < 0.52 ? OUT.sand : OUT.ame, (R() - 0.5) * 0.3),
      })
    }
  }
}
define('boulder_a', b => {
  boulder(b, 'ba', 0.95, 1.25, 0.9, 1)
  crystal(b, 0.9, 0, -0.7, 0.16, 0.75, OUT.lilac, {rz: -0.3})
  crystal(b, 1.1, 0, -0.55, 0.1, 0.45, OUT.pink, {rz: -0.6, glow: true})
})
define('boulder_b', b => {
  boulder(b, 'bb', 0.62, 1, 1.15, 0.95)
  boulder(b, 'bb2', 0.3, 1.2, 0.8, 1)
  for (let i = 0; i < 5; i++) leaf(b, [-0.5, 0, -0.4], [-0.5 + cos(i * 1.5) * 0.45, 0.4, -0.4 + sin(i * 1.5) * 0.45], 0.09, OUT.moss2)
})
define('boulder_c', b => {
  b.at(-0.35, 0, 0, 0, () => boulder(b, 'bc', 0.55, 1.2, 0.7, 1))
  b.at(0.5, 0, -0.2, 0, () => boulder(b, 'bc2', 0.34, 1, 1.3, 1))
  b.at(0.1, 0, 0.4, 0, () => boulder(b, 'bc3', 0.25, 1.3, 0.8, 1))
})

define('basalt', b => {
  const R = rng('basalt')
  const spots = [
    [0, 0, 2.9],
    [0.52, 0.3, 2.3],
    [-0.52, 0.3, 2.5],
    [0.0, 0.6, 1.9],
    [0.52, -0.3, 1.5],
    [-0.52, -0.3, 1.8],
    [0, -0.6, 1.05],
    [1.04, 0, 1],
    [-1.04, 0, 1.25],
  ]
  spots.forEach(([x, z, h], i) => {
    const c = i % 3 ? OUT.plum : OUT.ame
    b.cyl(0.31, h - 0.25, x, (h - 0.25) / 2, z, {n: 6, c: [OUT.deep, c], open: true})
    b.cyl(0.325, 0.08, x, h - 0.21, z, {n: 6, c: i % 2 ? OUT.sand : OUT.seam, open: true})
    b.cyl(0.31, 0.17, x, h - 0.085, z, {n: 6, c: shade(c, 0.14)})
    b.cyl(0.2, 0.03, x, h + 0.012, z, {n: 6, c: shade(c, 0.3)})
    if (i % 3 === 1)
      for (let k = 0; k < 3; k++) leaf(b, [x, h, z], [x + cos(k * 2) * 0.42, h + 0.2, z + sin(k * 2) * 0.42], 0.09, OUT.moss2)
  })
  crystal(b, 0.9, 0, -0.65, 0.14, 0.8, OUT.cyan, {glow: true, rz: -0.25})
  crystal(b, -0.85, 0, -0.7, 0.11, 0.55, OUT.lilac, {rz: 0.35})
})

define('falls', b => {
  const R = rng('falls')
  mass(b, R, {x: -2.15, back: 1, w: 1.5, d: 2, H: 6.6, taper: 0.35, n: 5, point: true, moss: 0.5})
  mass(b, R, {x: 2.2, back: 1, w: 1.6, d: 2, H: 5.8, taper: 0.35, n: 5, point: true, moss: 0.5})
  mass(b, R, {x: 0, back: 1, w: 3.3, d: 0.75, H: 5.7, taper: 0.04, n: 6, moss: 0})
  b.box(3.1, 0.3, 1.2, 0, 5.78, -0.05, {c: OUT.sand, bevel: 0.1})
  b.box(2.7, 0.1, 1.1, 0, 5.97, -0.05, {c: OUT.water, glow: true})
  const n = 8,
    ys = [5.98, 5.75, 4.6, 3.2, 1.8, 0.55],
    zs = [-0.6, -0.82, -0.92, -0.98, -1.08, -1.22]
  for (let i = 0; i < n; i++) {
    const x0 = -1.3 + (i * 2.6) / n,
      x1 = x0 + 2.6 / n,
      j = sin(i * 2.7) * 0.09,
      jj = sin((i + 1) * 2.7) * 0.09
    for (let k = 0; k < ys.length - 1; k++) {
      const p = [x0, ys[k], zs[k] + j],
        q = [x1, ys[k], zs[k] + jj],
        r = [x1, ys[k + 1], zs[k + 1] + jj],
        s = [x0, ys[k + 1], zs[k + 1] + j],
        c = [OUT.foam, OUT.water, OUT.water, '#7fdcf0', OUT.foam][k]
      b.tri(s, r, q, {c, glass: true})
      b.tri(s, q, p, {c, glass: true})
      const back = v => [v[0], v[1], v[2] + 0.07],
        body = ['#9fe4f5', '#3f9ccc', '#3486bd', '#48a8d2', '#9fe4f5'][k]
      b.tri(back(s), back(r), back(q), {c: i % 2 ? body : mix(body, '#ffffff', 0.14), glow: true})
      b.tri(back(s), back(q), back(p), {c: i % 3 ? body : mix(body, '#12305a', 0.2), glow: true})
    }
  }
  // Bright threads sell the movement by day and carry the fall at night.
  for (let i = 0; i < 11; i++) {
    const x = -1.2 + i * 0.24,
      a = 1 + R() * 2.2,
      top = ys[0] - R() * 1.6
    rod(b, [x, top, -1.02 - R() * 0.1], [x + 0.02, top - a, -1.14 - R() * 0.08], 0.026, i % 3 ? OUT.water : OUT.foam, 3, {glow: true})
  }
  for (let i = 0; i < 12; i++)
    gem(b, 0.14 + R() * 0.18, 0.12 + R() * 0.2, -1.35 + i * 0.245, 0.22 + R() * 0.25, -1.25 - R() * 0.35, {
      c: i % 3 ? OUT.foam : OUT.water,
      glow: i % 2 === 0,
    })
  b.box(3, 0.22, 1.1, 0, 0.11, -1.2, {c: OUT.water, glass: true})
  for (const [x, z, r] of [[-1.75, -1.35, 0.42], [1.75, -1.4, 0.5], [-1.15, -1.85, 0.25], [0.9, -1.9, 0.3], [0, -2, 0.2]])
    b.ball(r, x, r * 0.4, z, {c: OUT.plum, detail: 0, s: [1.2, 0.8, 1]})
  for (const [x, y] of [[-1.55, 5.9], [1.55, 5.9], [-1.7, 3.4], [1.7, 2.6]])
    sprig(b, R, [x, y, -0.7], 1)
})

define(
  'vine',
  b => {
    const R = rng('vine')
    b.box(0.9, 0.1, 0.2, 0, -0.03, 0, {c: OUT.moss})
    ;[[-0.34, 2.2], [-0.12, 3], [0.14, 1.6], [0.36, 2.5]].forEach(([x, l], s) => {
      curl(b, [[x, 0, 0], [x + 0.09, -l * 0.35, -0.04], [x - 0.06, -l * 0.7, 0], [x + 0.02, -l, -0.02]], 0.018, OUT.moss, 7, 3)
      for (let i = 1; i < l * 3.6; i++) {
        const y = -i * 0.27,
          px = x + sin(i * 1.3 + s) * 0.06,
          d = i % 2 ? 1 : -1
        leaf(b, [px, y, 0], [px + d * 0.24, y - 0.17, -0.08 + R() * 0.14], 0.08, [OUT.moss, OUT.moss2, Td.leaf[1]][(i + s) % 3], 0.03)
      }
      gem(b, 0.07, 0.13, x + 0.02, -l - 0.09, -0.02, {c: s % 2 ? OUT.pink : OUT.glow, glow: true})
    })
  },
  {ground: false},
)
