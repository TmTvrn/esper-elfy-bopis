// The scent row south of the jewelry court: its floor mats and divider trim, and the atomizer, testers and canopy of the salon.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {aroundCircle, eachPairAround} from '../../core/lists.mjs'
import {GOLD, GOLD2} from './atelier-palette.mjs'

const PI = Math.PI

export function buildScentRow(FY) {
  const {put} = ctx
  const DARK = '#1a0f22'
  buildScentSalon(FY)
  // Flush inlaid floor threshold mats (12 mm tall, fully rollable) delineating the opt-in scent bays & Bad Apple frontage corner
  put('box', 31.16, FY + 0.005, 25.49, 8.36, 0.01, 1.4, GOLD2)
  put('box', 31.16, FY + 0.006, 25.49, 8.26, 0.012, 1.3, DARK)
  put('box', 36.5, FY + 0.005, 24.2, 2.08, 0.01, 1.2, GOLD2)
  put('box', 36.5, FY + 0.006, 24.2, 1.98, 0.012, 1.1, DARK)
  // Low-profile architectural rear divider trim flush along the north back of the four scent pedestals (z 26.14, h 0.56 m)
  put('box', 31.16, FY + 0.28, 26.14, 8.24, 0.54, 0.034, DARK)
  put('box', 31.16, FY + 0.565, 26.14, 8.28, 0.028, 0.048, GOLD2)
  put('box', 31.16, FY + 0.025, 26.14, 8.28, 0.035, 0.042, GOLD2)
  // Five sculpted tapered brass divider stanchions strictly at row ends and inter-pedestal gaps (zero walkway intrusion)
  for (const sx of [27.06, 28.95, 31.05, 33.35, 35.26]) {
    put('post', sx, FY + 0.02, 26.14, 0.028, 0.04, 0.028, GOLD2)
    put('flute', sx, FY + 0.37, 26.14, 0.022, 0.66, 0.022, GOLD)
    put('flute', sx, FY + 0.715, 26.14, 0.02, 0.03, 0.02, GOLD2, 0, 0, PI)
    put('stone', sx, FY + 0.74, 26.14, 0.018, 0.018, 0.018, GOLD)
  }
  // Slim parting trim tucked inside the 0.17 m back-to-back seam between Bad Apple (z <= 24.74) and Static Bloom (z >= 24.91)
  put('box', 36.5, FY + 0.28, 24.825, 1.96, 0.54, 0.03, DARK)
  put('box', 36.5, FY + 0.565, 24.825, 2.0, 0.026, 0.044, GOLD2)
  for (const sx of [35.54, 37.46]) {
    put('flute', sx, FY + 0.34, 24.825, 0.018, 0.62, 0.018, GOLD)
    put('stone', sx, FY + 0.665, 24.825, 0.016, 0.016, 0.016, GOLD2)
  }
}

// Scent row. The approved figures, cases and printed faces are in art-curio.
// Fit the glass cuts, embroidery and sample mechanisms to those exact mounts.
// Local axes are along the counter, above the floor, and toward its customer.
function buildScentSalon(floor) {
  const xyz = [],
    rgb = [],
    paints = new Map(),
    tau = PI * 2
  const snow = '#fff9ed',
    cream = '#ffeab4',
    gold = '#ffb334',
    bronze = '#a53824',
    wine = '#460d34',
    ink = '#170c2a'
  const metal = [bronze, '#db6821', gold, cream],
    rose = ['#891134', '#e61c54', '#ff8890', '#ffe0c8']
  const ruby = ['#560826', '#a40028', '#f21743', '#ff9b88'],
    grape = ['#250831', '#610c77', '#c139ce', '#ffb1ff']
  const sea = ['#15496a', '#1cacb6', '#7af5d9', '#f5ffd9'],
    violet = ['#220f70', '#4b3ce0', '#b485ff', '#fff4fb']
  const pearl = ['#66369f', '#b370ef', '#ff97e3', '#fff6c2']
  let offset = 0
  function point([x, y, z], c) {
    if (!paints.has(c)) paints.set(c, new T.Color(c))
    const k = paints.get(c)
    xyz.push(x + offset, y, z)
    rgb.push(k.r, k.g, k.b)
  }
  function tri(a, b, c, A, B = A, C = A) {
    point(a, A)
    point(b, B)
    point(c, C)
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(c, d, a, C, D, A)
  }
  function part(k, x, y, z, w, h, d, c, a = 0, lit = false) {
    ctx.put(k, 32.2 + x + offset, floor + y, 25.5 - z, w, h, d, c, 0, 0, a, lit)
  }
  const box = (...p) => part('box', ...p),
    bead = (...p) => part('stone', ...p)

  // Three longitudinal enamel planes with a bright ridge. Retain real depth
  // on return bends, handling curves that run almost directly away from us.
  function cord(path, r, p = metal, closed = false) {
    const n = path.length
    const edges = path.map(([x, y, z], i) => {
      const a = path[i - 1] || (closed ? path[n - 1] : path[0]),
        b = path[i + 1] || (closed ? path[0] : path[n - 1])
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        f = r / (Math.hypot(dx, dy) || 1)
      if (!dx && !dy)
        return [[x - r, y - r * 0.57, z], [x, y + r, z], [x + r, y - r * 0.57, z]]
      return [[x - dy * f, y + dx * f, z - r * 0.57], [x, y, z + r], [x + dy * f, y - dx * f, z - r * 0.57]]
    })
    for (let i = closed ? 0 : 1; i < n; i++) {
      const [a, b, c] = edges[(i + n - 1) % n],
        [d, e, f] = edges[i]
      quad(a, b, e, d, p[2], p[3], p[2], p[1])
      quad(c, b, e, f, p[0], p[2], p[3], p[1])
      if (r > 0.01) quad(a, d, f, c, p[0], p[1], p[1], p[0])
    }
  }
  // A fluted revolved shell, or a broad tapered stopper. Each profile pair
  // gives its height and waist as fractions of the whole. The helical ridges
  // catch warm and cool highlights on opposite sides of the glass.
  function cut(x, y, z, w, h, d, p, profile, n = 8, twist = 0, tilt = 0) {
    let last
    profile.forEach(([t, r], i) => {
      const row = aroundCircle(n, (a, j) => {
        const b = a + t * twist,
          k = r * (twist && j % 2 ? 1.14 : 1),
          u = w * k * cos(b),
          v = h * t
        return [x + u * cos(tilt) - v * sin(tilt), y + v * cos(tilt) + u * sin(tilt), z + d * k * sin(b)]
      })
      if (i)
        eachPairAround(row, (a, b, j) => {
          const A = last[j],
            B = last[(j + 1) % n],
            s = j % 2,
            l = (j + 2 * i) % 7 === 0
          const rim = i === 1 || i === profile.length - 1
          if (profile[i - 1][1]) tri(A, B, a, rim ? p[2] : p[s], l ? p[3] : p[2 - s], s ? p[2] : p[1])
          if (r) tri(a, b, B, s ? p[3] : p[2], rim ? p[3] : p[s], l ? snow : p[1 + s])
        })
      last = row
    })
  }
  const jewel = [[0, 0], [0.59, 1], [0.78, 0.87], [1, 0]],
    orb = [[0, 0], [0.16, 0.76], [0.48, 1], [0.78, 0.87], [1, 0]]
  const ferrule = [[0, 0], [0, 1], [0.8, 1], [1, 0.82], [1, 0]]
  function stud(x, y, z, r, h = r, p = metal) {
    cut(x, y - h, z, r, h * 2, r, p, [[0, 0], [0.52, 1], [1, 0]], 6)
  }
  function star(x, y, z, r, n = 4, p = metal) {
    eachPairAround(
      aroundCircle(n * 2, (a, j) => [x + r * sin(a) * (j % 2 ? 0.33 : 1), y + r * cos(a) * (j % 2 ? 0.33 : 1), z]),
      (a, b, j) => {
        tri([x, y, z + r * 0.29], a, b, p[j % 2 ? 2 : 3], p[j % 2 ? 0 : 3], p[1])
      },
    )
  }
  function heart(x, y, z, r, p) {
    const outline = [
      [0, 0.47],
      [-0.36, 0.79],
      [-0.78, 0.72],
      [-1, 0.33],
      [-0.89, -0.12],
      [0, -1],
      [0.89, -0.12],
      [1, 0.33],
      [0.78, 0.72],
      [0.36, 0.79],
    ]
    eachPairAround(
      outline.map(([a, b]) => [x + a * r, y + b * r, z]),
      (a, b, j) => {
        tri([x, y, z + r * 0.32], a, b, p[2], p[j % 2 ? 3 : 1], p[j % 3 ? 0 : 3])
        tri([x, y, z - r * 0.35], a, b, p[0], p[2], p[1])
      },
    )
  }
  function pad(x, y, z, w, d, c, edge) {
    eachPairAround(
      aroundCircle(12, a => [x + w * cos(a), y, z + d * sin(a)]),
      (a, b) => tri([x, y, z], a, b, c, edge, edge),
    )
  }
  function bow(x, y, z, r, p) {
    for (const s of [-1, 1]) {
      const a = [x, y, z],
        b = [x + s * r, y + r * 0.47, z],
        c = [x + s * 0.92 * r, y - r * 0.48, z],
        d = [x + s * 0.83 * r, y, z + r * 0.34]
      tri(a, b, d, p[0], p[3], p[1])
      tri(a, c, d, p[1], p[0], p[2])
      tri(d, b, c, p[0], p[2], p[0])
      tri(a, [x + s * 0.25 * r, y - r, z], [x + s * 0.81 * r, y - r * 0.71, z - r * 0.15], p[1], p[2], p[0])
    }
    stud(x, y, z + r * 0.1, r * 0.25, r * 0.26, p)
  }
  function tester(x, y, z, r, h, p) {
    cut(x, y, z, r, h * 0.64, r, p, [[0, 0], [0, 0.62], [0.36, 1], [0.91, 0.48], [1, 0]], 8, 0.55)
    cut(x, y + h * 0.56, z, r * 0.52, h * 0.17, r * 0.52, metal, ferrule, 6)
    cut(x, y + h * 0.72, z, r * 0.58, h * 0.29, r * 0.58, p, jewel, 6, 0.35)
    star(x - r * 0.36, y + h * 0.36, z + r * 0.82, r * 0.32, 4, [p[2], p[3], snow, snow])
  }
  // Fluted brass apothecary cup holding a staggered fan of cream scent-blot paper strips.
  function blotterCup(x, y, z, r = 0.052, h = 0.082, tint = rose) {
    pad(x, y + 0.002, z, r * 1.38, r * 1.22, ink, '#561631')
    cut(x, y, z, r, h, r, metal, [[0, 0], [0, 0.74], [0.42, 0.82], [0.88, 1], [1, 0.94], [1, 0]], 8)
    for (let i = -1; i <= 1; i++) {
      const tilt = i * 0.34,
        bh = h * (1.45 + (1 - Math.abs(i)) * 0.28),
        bw = r * 0.46
      const bx = x + i * r * 0.24,
        bz = z + i * 0.007
      const c = (a, b) => [bx + a * cos(tilt) - b * sin(tilt), y + h * 0.72 + b * cos(tilt) + a * sin(tilt), bz - b * 0.08]
      quad(c(-bw, 0), c(bw, 0), c(bw * 0.86, bh), c(-bw * 0.86, bh), cream, snow, snow, tint[3])
      tri(c(-bw * 0.86, bh), c(bw * 0.86, bh), c(0, bh + bw * 0.62), snow, cream, tint[2])
      star(...c(0, bh * 0.68), bw * 0.58, 4, tint)
    }
  }
  // Brass-beveled miniature velvet tester tray with painted contact shadow and corner studs.
  function velvetTray(x, y, z, w, d, fill = wine, rim = metal) {
    pad(x, y + 0.002, z, w * 1.16, d * 1.18, ink, '#4e1435')
    const h = 0.024,
      hw = w * 0.9,
      hd = d * 0.9
    quad([x - w, y + 0.004, z + d], [x + w, y + 0.004, z + d], [x + w, y + h, z + d], [x - w, y + h, z + d], rim[0], rim[1], rim[3], rim[2])
    quad([x - w, y + h, z - d], [x + w, y + h, z - d], [x + w, y + h, z + d], [x - w, y + h, z + d], rim[1], rim[2], rim[3], rim[2])
    quad(
      [x - hw, y + h + 0.003, z - hd],
      [x + hw, y + h + 0.003, z - hd],
      [x + hw, y + h + 0.003, z + hd],
      [x - hw, y + h + 0.003, z + hd],
      ink,
      fill,
      fill,
      ink,
    )
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) stud(x + sx * w * 0.92, y + h + 0.006, z + sz * d * 0.92, 0.012, 0.011, rim)
  }
  // Jewel-toned botanical apothecary crystal sprig: slender stem, faceted petals, lit heart.
  function botanicalSprig(x, y, z, s, p, tilt = 0) {
    const P = (a, b, c) => [x + a * cos(tilt) - b * sin(tilt), y + b * cos(tilt) + a * sin(tilt), z + c]
    cord([P(0, 0, 0), P(0.02 * s, 0.46 * s, 0.01 * s), P(-0.01 * s, 0.84 * s, 0.03 * s)], 0.01 * s, metal)
    for (const [u, v, a, r] of [
      [-0.14, 0.42, -0.65, 0.19],
      [0.16, 0.5, 0.58, 0.18],
      [-0.1, 0.74, -0.42, 0.16],
      [0.13, 0.8, 0.38, 0.15],
      [0, 0.96, 0, 0.17],
    ]) {
      const base = P(u * s, v * s, 0.02 * s),
        tip = P((u + sin(a) * r) * s, (v + cos(a) * r) * s, 0.06 * s)
      const l = P((u + sin(a - 0.5) * r * 0.58) * s, (v + cos(a - 0.5) * r * 0.58) * s, 0.03 * s)
      const ri = P((u + sin(a + 0.5) * r * 0.58) * s, (v + cos(a + 0.5) * r * 0.58) * s, 0.07 * s)
      tri(base, l, tip, p[0], p[2], p[3])
      tri(base, tip, ri, p[1], snow, p[2])
    }
    stud(...P(0, 0.88 * s, 0.06 * s), 0.026 * s, 0.026 * s, metal)
  }
  // Step bevels, double-brass label framing, toe-kick cove glow and painted contact shadows.
  // Keep every approved label face (including the pending knit-pair name) 100% unobstructed.
  for (const [u, w, tone] of [[-4.3, 0.9, '#906599'], [-2.2, 0.9, '#cc568b'], [0, 1, '#a01c50'], [2.2, 0.9, '#9f2655']]) {
    offset = u
    const m = w - 0.124
    // Flush painted dark-plum contact shadow tucked strictly inside the N05b threshold mat, plus warm brass toe-kick cove
    quad(
      [-w - 0.03, 0.014, 0.606],
      [w + 0.03, 0.014, 0.606],
      [w + 0.04, 0.014, 0.648],
      [-w - 0.04, 0.014, 0.648],
      '#110619',
      '#110619',
      '#241232',
      '#241232',
    )
    quad([-w, 0.018, 0.615], [w, 0.018, 0.615], [w, 0.054, 0.615], [-w, 0.054, 0.615], bronze, gold, cream, gold)
    cord([[-w, 0.056, 0.622], [w, 0.056, 0.622]], 0.008)
    for (const s of [-1, 1]) {
      quad([s * m, 0.109, 0.61], [s * w, 0.058, 0.61], [s * w, 0.5, 0.61], [s * m, 0.405, 0.61], wine, tone, ink, wine)
      cord([[s * m, 0.108, 0.62], [s * m, 0.412, 0.62]], 0.01)
      cord([[s * (w - 0.022), 0.062, 0.62], [s * (w - 0.022), 0.496, 0.62]], 0.008)
      for (const cy of [0.114, 0.406]) stud(s * m, cy, 0.625, 0.014, 0.014)
      star(s * (w - 0.068), 0.266, 0.622, 0.042)
    }
    for (const h of [0.108, 0.122, 0.408, 0.492])
      cord([[-m, h, 0.619], [m, h, 0.619]], h === 0.108 || h === 0.408 ? 0.009 : 0.007)
    // Veined rose-marble cornice nosing + crisp gleaming brass top-edge piping
    for (let i = 0; i < 12; i++) {
      const a = ((2 * i) / 12 - 1) * (w + 0.04),
        b = a + (2 * (w + 0.04)) / 12
      quad([a, 0.501, 0.643], [b, 0.501, 0.643], [b, 0.56, 0.643], [a, 0.56, 0.643], '#bd7472', '#ffc89f', i % 3 ? cream : snow, '#ffb9c2')
    }
    cord([[-w - 0.038, 0.562, 0.644], [w + 0.038, 0.562, 0.644]], 0.007)
    quad([-w, 0.561, -0.6], [w, 0.561, -0.6], [w, 0.561, 0.61], [-w, 0.561, 0.61], tone, '#f2ac92', cream, '#ffb8a2')
  }

  // Flush mosaic of tiny enamel diamonds in the aisle floor leading the eye along the counter fronts. Painted only, no relief.
  offset = 0
  for (let i = 0; i < 22; i++) {
    const cx = -5.0 + i * 0.4,
      c = [['#c2336a', '#ff8aa8'], ['#3ec9b4', '#bff8ea'], ['#f0a22a', '#ffe08a'], ['#7a4ad8', '#cdb0ff']][i % 4]
    quad([cx - 0.17, 0.012, 1.12], [cx, 0.012, 0.9], [cx + 0.17, 0.012, 1.12], [cx, 0.012, 1.34], c[0], c[1], c[0], '#fff4d6')
    tri([cx + 0.17, 0.012, 1.12], [cx + 0.23, 0.012, 0.94], [cx + 0.23, 0.012, 1.3], gold, cream, cream)
  }
  cord([[-5.2, 0.016, 0.78], [3.35, 0.016, 0.78]], 0.008, [bronze, bronze, gold, gold])
  cord([[-5.2, 0.016, 1.46], [3.35, 0.016, 1.46]], 0.008, [bronze, bronze, gold, gold])
  // Chrome Fang (far-left bay): grounded collar, faceted sapphire-chrome rim ribs (clear of approved
  // Chrome Fang lettering) and a miniature indigo-velvet tester tray with cobalt vials & blotter cup.
  offset = -4.3
  pad(0, 0.564, 0.02, 0.52, 0.36, ink, '#5d3c68')
  cut(0, 0.565, 0, 0.46, 0.058, 0.46, [ink, '#434f88', '#b8c8ee', snow], ferrule, 14)
  for (const s of [-1, 1]) {
    cord(
      Array.from({length: 11}, (_, i) => {
        const a = -0.85 + i * 0.17
        return [s * 0.618 * cos(a), 1.14 + 0.618 * sin(a), 0.07]
      }),
      0.014,
      [ink, '#5068c8', '#b8d2ff', snow],
    )
    star(s * 0.57, 1.42, 0.15, 0.034, 4, sea)
  }
  star(0.16, 2.24, 0.21, 0.036, 4, sea)
  velvetTray(0.58, 0.566, 0.34, 0.24, 0.18, '#1c1746', [bronze, '#6e82c8', '#c8d8ff', snow])
  tester(0.48, 0.592, 0.33, 0.05, 0.21, violet)
  tester(0.6, 0.592, 0.29, 0.044, 0.18, sea)
  blotterCup(0.69, 0.592, 0.38, 0.044, 0.072, violet)

  // A giant atomizer hung beneath the Atelier silk. Its spray crosses
  // above the sightline to the lettering one aisle behind the testers.
  offset = 0
  const opals = ['#f16c94', '#ffbc7c', '#ffed9f', '#91f6ce', '#6ddaff', '#a288ff', '#ed8ff5', '#f66fc3']
  function silk(path, n, w, phase) {
    const curve = new T.CatmullRomCurve3(path.map(q => new T.Vector3(...q)))
    let prev
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        f = curve.getPoint(t),
        v = curve.getTangent(t)
      const a = phase + 8 * t,
        wide = w * (0.085 + 0.915 * Math.pow(sin(t * PI), 0.55))
      const row = [-1, -0.42, 0.21, 1].map((s, j) => {
        const k = wide * s
        return [f.x - v.y * k * cos(a), f.y + v.x * k * cos(a), f.z + k * sin(a) + wide * (j % 2 ? 0.22 : -0.16)]
      })
      if (i)
        for (let j = 0; j < 3; j++) {
          const k = (Math.floor(30 * t) + j) % 8,
            m = opals[k],
            l = opals[(k + 1) % 8]
          tri(prev[j], prev[j + 1], row[j], m, j === 1 ? '#9256cc' : l, i % 4 ? l : snow)
          tri(row[j + 1], prev[j + 1], row[j], l, i % 3 ? m : cream, j === 1 ? m : '#fec2e4')
        }
      if (prev)
        for (const j of [0, 3]) {
          const a = prev[j],
            b = row[j],
            inner = j === 0 ? 1 : 2
          const hem = (p, q) => p.map((x, k) => x + 0.058 * (q[k] - x))
          quad(a, b, hem(b, row[inner]), hem(a, prev[inner]), cream, snow, '#ffe8bd', '#ffd568')
        }
      prev = row
    }
  }
  // Overhead jewel-toned coffered apothecary canopy (strictly south of opt-in boundary z_plan <= 26.07).
  // Tilted gently toward the viewer so dark-plum coffers, glowing cyan light ribs and brass valances read cleanly.
  {
    const bx0 = -4.95,
      bx1 = 4.35,
      nBays = 7,
      bw = (bx1 - bx0) / nBays
    const zB = -0.56,
      zF = 1.06,
      yB = 4.46,
      yF = 5.04
    // Quiet dark-plum matte north baffle + hairline brass trim facing the bright Jewelry Court (zero north spill)
    quad(
      [bx0, yB, zB - 0.014],
      [bx1, yB, zB - 0.014],
      [bx1, yF + 0.02, zB - 0.014],
      [bx0, yF + 0.02, zB - 0.014],
      '#1b0e26',
      '#1b0e26',
      '#150a1e',
      '#150a1e',
    )
    cord([[bx0, yB + 0.02, zB - 0.018], [bx1, yB + 0.02, zB - 0.018]], 0.012, [bronze, bronze, gold, gold])
    for (let i = 0; i < nBays; i++) {
      const x0 = bx0 + i * bw,
        x1 = x0 + bw,
        xm = (x0 + x1) / 2,
        inL = x0 + 0.11,
        inR = x1 - 0.11
      // Deep plum outer coffer frame & darker recessed inner coffer ceiling
      quad([x0, yB, zB], [x1, yB, zB], [x1, yF, zF], [x0, yF, zF], '#26092d', '#360f3d', '#1f0827', '#2c0c34')
      quad(
        [inL, yB + 0.05, zB + 0.12],
        [inR, yB + 0.05, zB + 0.12],
        [inR, yF - 0.03, zF - 0.12],
        [inL, yF - 0.03, zF - 0.12],
        '#180620',
        '#260b32',
        '#14051c',
        '#22092c',
      )
      // Center warm plum-rose faceted chevron accent inside each coffer
      tri([xm, yB + 0.045, zB + 0.12], [inL, yB + 0.045, zB + 0.12], [xm, yF - 0.035, zF - 0.12], '#3c1348', '#22092c', '#2e0d3a')
      tri([xm, yB + 0.045, zB + 0.12], [xm, yF - 0.035, zF - 0.12], [inR, yB + 0.045, zB + 0.12], '#4a1752', '#2e0d3a', '#22092c')
      // Brass coffer divider ribs & recessed glowing cyan apothecary light strips on interior seams
      if (i > 0) {
        const sB = x0 - 0.036,
          sR = x0 + 0.036
        quad(
          [sB, yB - 0.01, zB + 0.02],
          [sR, yB - 0.01, zB + 0.02],
          [sR, yF - 0.01, zF - 0.02],
          [sB, yF - 0.01, zF - 0.02],
          '#1a4e64',
          '#6af8ff',
          '#d6ffff',
          '#34d8ee',
        )
        cord([[sB - 0.012, yB - 0.012, zB + 0.02], [sB - 0.012, yF - 0.012, zF - 0.02]], 0.013)
        cord([[sR + 0.012, yB - 0.012, zB + 0.02], [sR + 0.012, yF - 0.012, zF - 0.02]], 0.013)
      }
    }
    // Ornate brass-and-plum canopy valance fascia along the rear edge with warm amber downlight domes
    quad(
      [bx0, yB - 0.06, zB + 0.006],
      [bx1, yB - 0.06, zB + 0.006],
      [bx1, yB + 0.01, zB + 0.006],
      [bx0, yB + 0.01, zB + 0.006],
      ink,
      wine,
      wine,
      ink,
    )
    cord([[bx0, yB - 0.062, zB + 0.014], [bx1, yB - 0.062, zB + 0.014]], 0.016)
    cord([[bx0, yB + 0.006, zB + 0.012], [bx1, yB + 0.006, zB + 0.012]], 0.011)
    for (const lx of [-4.3, -2.2, 0, 2.2]) {
      cut(lx, yB - 0.055, zB + 0.28, 0.075, 0.042, 0.075, metal, ferrule, 8)
      pad(lx, yB - 0.058, zB + 0.28, 0.056, 0.056, snow, cream)
    }
  }
  // Hero giant faceted rose-gold crystal atomizer, gleaming stepped collar, quilted squeeze bulb & tassel.
  cut(
    -2.53,
    2.69,
    -0.49,
    0.83,
    0.95,
    0.405,
    ['#932758', '#f25b70', '#ffaf68', '#fff3c4'],
    [[0, 0], [0.12, 0.58], [0.38, 1], [0.69, 0.9], [0.88, 0.41], [1, 0]],
    16,
    1.05,
    0.26,
  )
  // Luminous specular facet ribs & warm amber internal crystal glint on the giant atomizer
  cord([[-2.98, 2.92, -0.18], [-2.72, 3.18, -0.12], [-2.54, 3.44, -0.24]], 0.014, [cream, cream, snow, snow])
  cord([[-2.04, 3.02, -0.22], [-2.26, 3.31, -0.14], [-2.56, 3.48, -0.24]], 0.012, [gold, cream, snow, snow])
  star(-2.78, 3.16, -0.11, 0.105, 4, [gold, cream, snow, snow])
  star(-2.18, 2.94, -0.16, 0.072, 4, rose)
  cut(-2.75, 3.51, -0.49, 0.207, 0.24, 0.16, metal, ferrule, 10, 0, 0.26)
  cut(-2.78, 3.68, -0.49, 0.235, 0.065, 0.185, metal, ferrule, 10, 0, 0.26)
  for (let k = 0; k < 6; k++) {
    const a = (k * PI) / 3
    stud(-2.78 + 0.21 * cos(a), 3.71, -0.49 + 0.16 * sin(a), 0.022, 0.022)
  }
  cord([[-2.81, 3.72, -0.49], [-2.87, 3.85, -0.49], [-3.02, 3.87, -0.48], [-3.15, 3.84, -0.47]], 0.057)
  cut(-3.41, 3.6, -0.47, 0.29, 0.46, 0.205, ['#580b4b', '#b02472', '#fb5489', '#ffbc75'], orb, 12, 0.68, -0.28)
  // Quilted diamond highlight ribs & hanging silk tassel on the giant squeeze bulb
  for (let k = -1; k <= 1; k++)
    cord(
      [[-3.58 + k * 0.08, 3.96, -0.32], [-3.44 + k * 0.09, 3.78, -0.28], [-3.26 + k * 0.07, 3.64, -0.33]],
      0.01,
      [wine, '#d83a88', '#ff9ec8', cream],
    )
  cord([[-3.48, 3.58, -0.42], [-3.56, 3.38, -0.38], [-3.6, 3.2, -0.36]], 0.014)
  cut(-3.6, 3.06, -0.36, 0.06, 0.15, 0.06, rose, [[0, 0], [0.15, 1], [0.75, 0.52], [1, 0]], 8)
  cord([[-2.71, 3.66, -0.49], [-2.48, 3.72, -0.49], [-2.34, 3.81, -0.48]], 0.046)
  cut(-2.34, 3.81, -0.48, 0.062, 0.075, 0.062, metal, ferrule, 8, 0, -1.1)
  // Opalescent silk ribbons arching cleanly ABOVE the BOHEMIAN BLENDS sightline so every letter stays 100% clear.
  silk(
    [
      [-2.37, 3.81, -0.48],
      [-1.76, 3.96, -0.34],
      [-1.05, 4.34, 0.1],
      [0.12, 4.5, 0.34],
      [1.24, 4.36, 0.12],
      [2.25, 3.7, -0.3],
      [2.95, 3.74, -0.18],
      [3.32, 4.24, 0.04],
    ],
    44,
    0.2,
    -1.65,
  )
  silk(
    [
      [-2.1, 3.4, -0.41],
      [-1.84, 3.74, -0.32],
      [-1.64, 3.44, -0.24],
      [-1.96, 3.3, -0.4],
      [-2.18, 3.62, -0.5],
      [-1.9, 4.0, -0.46],
      [-1.5, 4.2, -0.4],
    ],
    28,
    0.105,
    0.6,
  )
  silk(
    [[2.55, 3.62, -0.26], [2.06, 3.52, -0.22], [1.85, 3.96, -0.48], [2.68, 4.24, -0.46], [3.58, 3.78, -0.16], [4.18, 4.12, -0.24]],
    31,
    0.195,
    0.1,
  )
  // Hanging faceted crystal pendants on beaded brass chains (strictly flanking BOHEMIAN BLENDS; zero text obstruction).
  for (const [x, y, z, r, p] of [
    [-3.25, 2.47, -0.49, 0.088, sea],
    [-1.55, 3.24, -0.26, 0.086, grape],
    [-1.13, 2.84, -0.03, 0.118, pearl],
    [1.62, 3.36, 0.16, 0.094, rose],
    [1.88, 2.89, -0.05, 0.14, violet],
    [2.38, 3.28, -0.18, 0.088, pearl],
    [2.83, 2.69, -0.35, 0.099, rose],
    [3.43, 3.13, -0.25, 0.134, sea],
  ]) {
    const topY = Math.min(5.02, 4.46 + (z + 0.56) * 0.35)
    cord([[x, y, z], [x, topY, z]], 0.008)
    for (let cy = y + r * 1.5; cy < topY - 0.14; cy += 0.26) stud(x, cy, z, 0.016, 0.02)
    cut(x, y + r * 0.62, z, r * 0.54, r * 0.38, r * 0.54, metal, ferrule, 7)
    cut(x, y - r * 1.85, z, r, r * 2.55, r, p, jewel, 8, 0.42)
    stud(x, y + r * 0.98, z, r * 0.38, r * 0.32)
    stud(x, y - r * 1.92, z, r * 0.24, r * 0.24)
    star(x - r * 0.58, y - 0.16 * r, z + r * 0.66, r * 0.44, 4, [p[2], p[3], snow, snow])
  }
  for (const [x, y] of [[-2.81, 3.78], [-1.94, 3.25], [2.05, 3.63], [3.13, 3.81]])
    cord([[x, y, -0.49], [x, 4.52, -0.49]], 0.009)
  // Individually shaped hanging flacons on brass chains at staggered heights, each its own silhouette, colour and stopper.
  // They stay beyond the sign's side margins so BOHEMIAN BLENDS keeps a clear read from both eye heights.
  const honey = ['#6d2a06', '#e8851a', '#ffd166', '#fff2c4'],
    coral = ['#7e1426', '#ff5444', '#ffa56c', '#ffe6cf'],
    mint = ['#0b4f4a', '#2fcfb0', '#9ffbe4', '#f3fffa']
  const gourd = [[0, 0], [0.07, 0.5], [0.2, 0.92], [0.38, 1], [0.52, 0.78], [0.6, 0.3], [0.68, 0.15], [1, 0.13]]
  const slab = [[0, 0], [0, 0.92], [0.08, 1], [0.84, 1], [0.96, 0.88], [1, 0.34], [1, 0]]
  const vial = [[0, 0], [0.06, 0.7], [0.14, 1], [0.8, 1], [0.9, 0.66], [1, 0.5], [1, 0]]
  const urn = [[0, 0], [0.1, 0.62], [0.3, 0.84], [0.46, 0.5], [0.6, 0.62], [0.82, 1], [1, 0.5]]
  function flacon(x, y, z, r, body, p, kind) {
    const topY = Math.min(5.02, 4.46 + (z + 0.56) * 0.35)
    cord([[x, y + r * 3.3, z], [x, topY, z]], 0.008)
    for (let cy = y + r * 3.9; cy < topY - 0.14; cy += 0.24) stud(x, cy, z, 0.016, 0.02)
    cut(x, y + r * 3.0, z, r * 0.5, r * 0.3, r * 0.5, metal, ferrule, 7)
    if (kind === 'gourd') {
      cut(x, y, z, r * 1.1, r * 2.7, r * 1.1, p, body, 9, 0.5)
      cord([[x, y + r * 2.6, z], [x + r * 0.45, y + r * 3.3, z + r * 0.2], [x + r * 0.1, y + r * 3.9, z]], 0.012, metal)
    } else if (kind === 'slab') {
      cut(x, y, z, r * 1.15, r * 2.4, r * 0.62, p, body, 4)
      cut(x, y + r * 2.4, z, r * 0.5, r * 0.46, r * 0.38, metal, ferrule, 4)
    } else if (kind === 'vial') {
      cut(x, y, z, r * 0.82, r * 2.9, r * 0.82, p, body, 6, 0.35)
      cut(x, y + r * 2.9, z, r * 0.42, r * 0.4, r * 0.42, metal, ferrule, 6)
    } else {
      cut(x, y, z, r * 1.25, r * 2.7, r * 1.25, p, body, 10, 0.9)
      cut(x, y + r * 2.7, z, r * 0.36, r * 0.5, r * 0.36, metal, ferrule, 6)
    }
    star(x - r * 0.42, y + r * 1.3, z + r * 0.9, r * 0.4, 4, [p[2], p[3], snow, snow])
  }
  for (const [x, y, z, r, body, p, kind] of [
    [-4.55, 2.95, -0.1, 0.085, gourd, coral, 'gourd'],
    [-4.0, 3.3, 0.06, 0.075, slab, mint, 'slab'],
    [-3.85, 2.75, -0.26, 0.07, vial, honey, 'vial'],
    [-4.95, 3.35, -0.35, 0.08, urn, violet, 'urn'],
    [3.7, 3.05, 0.04, 0.08, urn, honey, 'urn'],
    [4.15, 3.4, -0.12, 0.075, gourd, mint, 'gourd'],
    [4.45, 2.9, -0.3, 0.072, slab, grape, 'slab'],
    [3.9, 3.75, -0.3, 0.065, vial, coral, 'vial'],
  ])
    flacon(x, y, z, r, body, p, kind)
  // BOHEMIAN BLENDS south-face arched dark-plum & brass cartouche molding + hanging amber spiral charm (zero north spill).
  for (const s of [-1, 1]) {
    const arc = Array.from({length: 15}, (_, i) => [0.8 + (2.05 * (i - 7)) / 7, 4.25 + s * (0.613 + 0.135 * sin((PI * i) / 14)), -3.42])
    const base = Array.from({length: 15}, (_, i) => [0.8 + (2.05 * (i - 7)) / 7, 4.25 + s * 0.58, -3.424])
    for (let i = 0; i < 14; i++) quad(base[i], base[i + 1], arc[i + 1], arc[i], '#240928', '#320d36', wine, '#240928')
    cord(arc, 0.034)
    cord(
      Array.from({length: 15}, (_, i) => [0.8 + (2.0 * (i - 7)) / 7, 4.25 + s * (0.575 + 0.11 * sin((PI * i) / 14)), -3.416]),
      0.014,
    )
    stud(0.8 + 2.04 * s, 4.88, -3.42, 0.075, 0.092)
    stud(0.8 + 2.04 * s, 3.62, -3.42, 0.052, 0.058)
  }
  // Hanging orange-gold swirl medallion charm on the right scroll bracket of BOHEMIAN BLENDS (south face only)
  cord([[2.84, 3.62, -3.42], [2.94, 3.56, -3.41], [2.94, 3.34, -3.41]], 0.016)
  cut(2.94, 3.16, -3.41, 0.17, 0.17, 0.045, ['#c43218', '#f26a1b', gold, cream], orb, 10)
  cord(
    Array.from({length: 14}, (_, i) => {
      const a = i * 0.65,
        rr = 0.02 + 0.0085 * i
      return [2.94 + rr * cos(a), 3.24 + rr * sin(a), -3.36]
    }),
    0.011,
  )

  // Velvet Chainsaw. Tufted lids fold forward just outside the gold rail.
  // Keep the black field around the existing lettering quiet and intact.
  const velvet = ['#30072b', '#8f003a', '#e20c5a', '#ff73a4']
  for (const s of [-1, 1]) {
    const wing = (u, h, v = 0) => [s * (0.905 + 0.208 * u), h, -0.325 + 0.507 * u + v]
    quad(wing(0, 0.8), wing(1, 0.718), wing(1, 1.71), wing(0, 1.49), wine, ink, wine, velvet[1])
    for (let i = 0; i < 4; i++) {
      const a = 0.82 + i * 0.165,
        b = 0.746 + i * 0.229
      const knot = wing(0.5, (a + b) * 0.5 + 0.105, 0.029)
      const rim = [wing(0, a), wing(1, b), wing(1, b + 0.228), wing(0, a + 0.165)]
      eachPairAround(rim, (p, q, k) => tri(p, q, knot, wine, k % 2 ? velvet[2] : velvet[1], velvet[1]))
      stud(...knot, 0.017)
    }
    cord([wing(0, 0.8), wing(1, 0.718), wing(1, 1.71), wing(0, 1.49)], 0.018)
    for (const h of [0.836, 1.36]) cut(...wing(0, h), 0.037, 0.122, 0.037, metal, ferrule, 6)
    cord([[s * 0.9, 1.14, -0.2], [s * 0.86, 1.13, -0.04], [s * 0.86, 0.81, 0.22]], 0.013)
    cord([[s * 0.905, 0.81, -0.34], [s * 0.905, 2.369, -0.34]], 0.013, velvet)
    for (let j = 0; j < 7; j++) {
      const y = 1.36 + j * 0.145
      tri([s * 0.919, y, -0.33], [s * 0.919, y + 0.145, -0.33], [s * 0.861, y + 0.083, -0.309], velvet[3], wine, velvet[2])
    }
  }
  for (const h of [1.354, 2.383]) {
    const s = h > 2 ? -1 : 1
    for (let j = 0; j < 13; j++) {
      const u = (j - 6) * 0.139
      cord([[u - 0.07, h, -0.329], [u, h + s * 0.042, -0.32], [u + 0.07, h, -0.329]], 0.016, velvet)
      tri([u - 0.07, h, -0.34], [u + 0.07, h, -0.34], [u, h + s * 0.042, -0.33], velvet[1], wine, velvet[2])
    }
  }
  bow(0.686, 1.904, -0.294, 0.098, velvet)
  cord([[-0.765, 2.27, -0.315], [-0.716, 2.174, -0.31], [-0.618, 2.214, -0.307]], 0.009)
  heart(-0.718, 2.118, -0.302, 0.052, metal)
  // Recessed tray, piping and amber footlights.
  for (const s of [-1, 1]) {
    box(0.305 * s, 0.844, 0.015, 0.044, 0.052, 0.62, '#a00c40')
    cord([[s * 0.305, 0.87, -0.27], [s * 0.305, 0.856, 0.02], [s * 0.305, 0.856, 0.298]], 0.013, velvet)
    box(0, 0.802, s * 0.342, 1.78, 0.081, 0.054, '#931334')
    cord([[-0.884, 0.846, s * 0.342], [0.884, 0.846, s * 0.342]], 0.014, velvet)
    for (const x of [0.3, 0.5, 0.72, 0.848]) {
      cut(s * x, 0.826, 0.368, 0.037, 0.042, 0.036, metal, ferrule, 6)
      bead(s * x, 0.871, 0.368, 0.032, 0.037, 0.032, '#fff2bf', 0, true)
      star(s * x, 0.874, 0.402, 0.046)
      pad(s * x, 0.823, 0.26, 0.085, 0.075, '#7d2238', '#38081e')
    }
  }
  for (const x of [-0.6, 0, 0.6]) {
    pad(x, 0.823, 0.05, 0.25, 0.242, ink, '#5a0b2b')
    pad(x, 0.826, 0.05, 0.18, 0.16, x < 0 ? '#921e46' : x > 0 ? '#521576' : '#8e0d2e', '#34071d')
  }
  // Fluted blush and twisted grape. The slender crests wind in opposite directions.
  for (const s of [-1, 1]) {
    const u = 0.6 * s,
      p = s < 0 ? rose : grape
    cut(
      u,
      0.823,
      0.05,
      s < 0 ? 0.216 : 0.199,
      s < 0 ? 0.385 : 0.436,
      0.182,
      p,
      [[0, 0], [0.01, 0.63], [0.21, 0.9], [0.48, 1], [0.74, 0.95], [0.93, 0.58], [1, 0]],
      16,
      s * 1.23,
    )
    // Curved crystal-glass specular highlight ribs catching the footlight glow
    cord([[u - 0.11 * s, 0.89, 0.17], [u - 0.06 * s, 1.03, 0.22], [u + 0.03 * s, 1.15, 0.16]], 0.008, [p[2], p[3], snow, snow])
    cord([[u + 0.09 * s, 0.91, 0.18], [u + 0.13 * s, 1.05, 0.19], [u + 0.08 * s, 1.16, 0.15]], 0.006, [p[1], p[2], p[3], snow])
    cut(u, s < 0 ? 1.164 : 1.232, 0.05, 0.079, 0.1, 0.079, metal, ferrule, 8)
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3
      stud(u + 0.075 * cos(a), s < 0 ? 1.242 : 1.305, 0.05 + 0.075 * sin(a), 0.01, 0.01)
    }
    if (s < 0) {
      cut(u, 1.233, 0.05, 0.132, 0.178, 0.114, rose, orb, 12, 0.35)
      cut(u, 1.395, 0.05, 0.052, 0.055, 0.046, rose, jewel, 8)
      star(u - 0.055, 1.335, 0.156, 0.038, 4, [rose[2], cream, snow, snow])
      bow(u, 1.208, 0.223, 0.142, ['#140719', '#201123', '#43152e', '#945574'])
      stud(u, 1.208, 0.246, 0.024, 0.024)
    } else {
      cut(u, 1.288, 0.05, 0.134, 0.218, 0.118, grape, [[0, 0], [0.12, 0.68], [0.32, 1], [0.52, 0.92], [0.74, 0.56], [1, 0]], 12, 1.15)
      cut(u, 1.49, 0.05, 0.038, 0.055, 0.038, pearl, jewel, 6)
      star(u - 0.052, 1.385, 0.156, 0.034, 4, [pearl[2], pearl[3], snow, snow])
      const chain = [
        [u - 0.104, 1.238, 0.117],
        [u - 0.058, 1.175, 0.209],
        [u, 1.133, 0.263],
        [u + 0.073, 1.19, 0.197],
        [u + 0.112, 1.237, 0.104],
      ]
      cord(chain, 0.012)
      for (const pt of chain) stud(...pt, 0.014, 0.014)
      cut(u, 1.005, 0.273, 0.052, 0.138, 0.04, rose, [[0, 0], [0.3, 1], [0.56, 0.88], [1, 0]], 8)
      star(u - 0.022, 1.062, 0.314, 0.032, 4, [rose[2], cream, snow, snow])
    }
    star(u - 0.1, 1.125, 0.23, 0.038, 4, s < 0 ? rose : pearl)
  }
  // Ruby's square shoulder has a deep inset table, brass plinth collar and four large step cuts.
  cut(0, 0.825, 0.05, 0.205, 0.034, 0.185, metal, ferrule, 8)
  cut(0, 1.237, 0.05, 0.084, 0.082, 0.085, metal, ferrule, 8)
  for (let k = 0; k < 6; k++) {
    const a = (k * PI) / 3
    stud(0.08 * cos(a), 1.305, 0.05 + 0.08 * sin(a), 0.011, 0.011)
  }
  cut(0, 1.274, 0.05, 0.174, 0.208, 0.148, ruby, orb, 10, 0.15)
  star(0, 1.376, 0.212, 0.084, 5)
  star(-0.085, 1.415, 0.186, 0.036, 4, [ruby[3], cream, snow, snow])
  const table = (r, t, z) => [[-r, 1.035 - t, z], [r, 1.035 - t, z], [r, 1.035 + t, z], [-r, 1.035 + t, z]]
  const inner = table(0.107, 0.168, 0.193),
    outer = table(0.188, 0.222, 0.166),
    back = table(0.188, 0.222, -0.069)
  eachPairAround(outer, (a, b, i) => {
    const j = (i + 1) % 4
    const m = [(a[0] + b[0]) * 0.446, 1.035 + (a[1] + b[1] - 2.07) * 0.452, 0.231]
    quad(a, b, back[j], back[i], ruby[2], ruby[3], ruby[1], ruby[0])
    tri(a, b, m, ruby[1], ruby[3], ruby[0])
    tri(a, inner[i], m, snow, ruby[2], ruby[1])
    tri(b, inner[j], m, ruby[3], ruby[1], ruby[2])
    tri(inner[i], inner[j], m, ruby[0], ruby[2], ruby[1])
    tri(inner[i], inner[j], [0, 1.035, 0.183], ruby[2], ruby[1], ruby[0])
  })
  quad(...back, ruby[0], ruby[2], ruby[1], ruby[0])
  cord([[-0.178, 0.85, 0.175], [-0.178, 1.22, 0.175]], 0.007, [ruby[2], ruby[3], snow, snow])
  cord([[0.178, 0.85, 0.175], [0.178, 1.22, 0.175]], 0.006, [ruby[1], ruby[2], ruby[3], cream])
  star(-0.156, 1.211, 0.204, 0.042, 4, [ruby[3], cream, snow, snow])
  // Drawer extensions. A slotted velvet sample flight on the left, brass-framed blotter fan on the right.
  for (const s of [-1, 1]) {
    pad(0.671 * s, 0.563, 0.53, 0.24, 0.12, ink, '#4c1330')
    box(0.671 * s, 0.621, 0.53, 0.412, 0.102, 0.183, '#800e36')
    box(0.671 * s, 0.679, 0.53, 0.396, 0.029, 0.18, '#320d2c')
    cord([[0.46 * s, 0.659, 0.626], [0.883 * s, 0.659, 0.626]], 0.012)
    cord([[0.58 * s, 0.616, 0.632], [0.76 * s, 0.616, 0.632]], 0.009)
    for (const u of [0.58, 0.76]) stud(s * u, 0.616, 0.635, 0.012, 0.012)
    for (const t of [-1, 1]) box(0.671 * s + t * 0.198, 0.697, 0.533, 0.024, 0.104, 0.177, '#a31b47')
  }
  for (const dv of [-0.728, -0.614]) box(dv, 0.705, 0.528, 0.014, 0.055, 0.15, '#4f0b2c')
  for (let i = -1; i <= 1; i++) {
    const u = -0.671 + 0.113 * i,
      vp = [rose, metal, grape][i + 1]
    cut(u, 0.69, 0.523, 0.045, 0.124, 0.044, vp, ferrule, 7)
    cord([[u - 0.022, 0.708, 0.566], [u - 0.022, 0.795, 0.566]], 0.005, [vp[2], vp[3], snow, snow])
    cut(u, 0.806, 0.523, 0.03, 0.058, 0.03, metal, ferrule, 6)
    stud(u, 0.868, 0.523, 0.016, 0.016, metal)
  }
  // Brass blotter-cup bezel & staggered 4-strip fan in the right drawer slot
  cut(0.672, 0.682, 0.535, 0.135, 0.068, 0.075, metal, ferrule, 8)
  for (let i = -1; i <= 2; i++) {
    const j = i - 0.5,
      v = 0.532 + 0.014 * j,
      x = 0.672 + j * 0.048
    const card = (a, b) => [x + a + b * j * 0.26, 0.692 + b, v - b * 0.23]
    quad(
      card(-0.037, 0),
      card(0.037, 0),
      card(0.037, 0.192 + (i % 2 ? 0.018 : 0)),
      card(-0.037, 0.192 + (i % 2 ? 0.018 : 0)),
      rose[2],
      cream,
      snow,
      cream,
    )
    for (let k = 0; k < 3; k++) {
      const a = -0.037 + k * 0.0247
      tri(
        card(a, 0.192 + (i % 2 ? 0.018 : 0)),
        card(a + 0.0247, 0.192 + (i % 2 ? 0.018 : 0)),
        card(a + 0.0123, 0.21 + (i % 2 ? 0.018 : 0)),
        cream,
        snow,
        snow,
      )
    }
    star(x + j * 0.038, 0.834, v - 0.026, 0.021, 4, i % 2 ? metal : ruby)
  }
  cord([[-0.906, 0.576, 0.453], [0.906, 0.576, 0.453]], 0.014, velvet)
  // Brass keyhole escutcheon plate, painted heart contact shadow & gleaming padlock links
  cut(0, 0.678, 0.525, 0.058, 0.064, 0.024, metal, orb, 8)
  stud(0, 0.678, 0.55, 0.018, 0.024, [ink, ink, wine, ink])
  for (let k = 0; k < 4; k++) {
    const y = 0.672 - k * 0.045,
      z = 0.531 + 0.029 * k
    cord(
      aroundCircle(8, a => [(k % 2 ? 0.011 : 0.022) * cos(a), y + 0.032 * sin(a), z - 0.016 * sin(a)]),
      0.008,
      metal,
      true,
    )
  }
  heart(0.012, 0.392, 0.624, 0.13, [ink, ink, '#2c0824', ink])
  heart(0, 0.405, 0.662, 0.128, metal)
  star(-0.055, 0.47, 0.696, 0.036, 4, [gold, cream, snow, snow])
  // Subtle gothic ruby-gold botanical buds tucked at outer front wing bases (clear of imp & bottles)
  botanicalSprig(-0.98, 0.57, 0.38, 0.28, ruby, -0.22)
  botanicalSprig(0.96, 0.57, 0.42, 0.24, velvet, 0.24)
  // The little hinge thief grips the welt with its high hand.
  cut(0.973, 1.163, 0.161, 0.139, 0.265, 0.117, velvet, orb, 10, 0, 0.156)
  for (const s of [-1, 1]) {
    tri([0.94, 1.36, 0.17], [0.94 + s * 0.097, 1.319, 0.18], [0.945 + s * 0.168, 1.445, 0.17], wine, velvet[2], velvet[1])
    tri([0.963, 1.18, 0.184], [0.963 + s * 0.112, 1.034, 0.18], [0.966 + s * 0.043, 1.066, 0.22], velvet[3], wine, velvet[2])
  }
  bead(0.944, 1.34, 0.272, 0.073, 0.057, 0.033, snow, 0, true)
  bead(0.929, 1.345, 0.306, 0.028, 0.047, 0.012, ink)
  bead(0.919, 1.364, 0.317, 0.011, 0.011, 0.007, snow, 0, true)
  for (let k = -4; k <= 4; k++) {
    const x = 0.957 + k * 0.021,
      y = 1.23 + 0.003 * k * k
    tri([x - 0.01, y + 0.012, 0.286], [x + 0.01, y + 0.012, 0.286], [x, y - 0.015, 0.297], gold, cream, bronze)
  }
  bow(0.96, 1.159, 0.223, 0.087, velvet)
  cord([[1.032, 1.214, 0.204], [1.106, 1.361, 0.193], [1.106, 1.547, 0.178]], 0.021, velvet)
  stud(1.106, 1.549, 0.186, 0.036, 0.045, velvet)

  // Two friends trading blotters. A loose coil of sea-glass yarn and a pair
  // of gold needles mount behind them. Feet and hands remain at the doll mounts.
  offset = -2.2
  const sherbet = ['#91315d', '#ef7294', '#ffabb8', '#fff2cb'],
    lime = ['#637531', '#abc749', '#e7ed84', '#fffcd0']
  const cobalt = ['#101554', '#23368c', '#416ddb', '#89b1ff']
  // Plush layered pastel knit rug with fringed front tassels & painted contact shadow grounding both friends
  quad([-0.84, 0.563, -0.22], [0.84, 0.563, -0.22], [0.84, 0.563, 0.54], [-0.84, 0.563, 0.54], ink, '#581c3a', '#4a1834', ink)
  for (let r = 0; r < 4; r++) {
    const z0 = -0.2 + r * 0.18,
      z1 = z0 + 0.18,
      col = [sherbet, lime, pearl, sherbet][r]
    quad(
      [-0.81, 0.568 + r * 0.0015, z0],
      [0.81, 0.568 + r * 0.0015, z0],
      [0.81, 0.568 + r * 0.0015, z1],
      [-0.81, 0.568 + r * 0.0015, z1],
      col[1],
      col[2],
      col[3],
      col[2],
    )
    cord([[-0.81, 0.571 + r * 0.0015, z1], [0.81, 0.571 + r * 0.0015, z1]], 0.007, col)
  }
  for (let k = -8; k <= 8; k++) {
    const fx = k * 0.094
    tri([fx - 0.022, 0.57, 0.52], [fx + 0.022, 0.57, 0.52], [fx, 0.566, 0.565], cream, snow, k % 2 ? sherbet[2] : lime[2])
  }
  // Sculpted yarn-ball corner rosettes tucked cleanly below the outer side stars (lettering 100% clear)
  for (const s of [-1, 1]) cut(s * 0.832, 0.132, 0.628, 0.038, 0.068, 0.034, s < 0 ? sherbet : violet, orb, 8, 0.8)
  // Jewel-colored crystal orchid apothecary sprigs tucked behind the yarn skein & right basket
  botanicalSprig(-0.79, 0.572, -0.08, 0.36, pearl, -0.18)
  botanicalSprig(0.79, 0.572, -0.12, 0.34, sea, 0.2)
  cord(
    [
      [-0.44, 0.594, -0.34],
      [-0.75, 0.79, -0.39],
      [-0.886, 1.12, -0.365],
      [-0.846, 1.49, -0.375],
      [-0.655, 1.749, -0.326],
      [-0.363, 1.853, -0.29],
      [-0.149, 1.679, -0.307],
      [-0.182, 1.407, -0.337],
      [-0.378, 1.206, -0.37],
      [-0.55, 1.055, -0.355],
      [-0.526, 0.905, -0.395],
      [0.07, 0.639, -0.38],
    ],
    0.092,
    sea,
  )
  for (const s of [-1, 1]) {
    const a = -0.2 + s * 0.246,
      b = -0.757 + s * 0.158
    cord([[a, 0.562, -0.24], [b, 2.054 + s * 0.137, -0.204]], 0.025)
    stud(b, 2.056 + s * 0.137, -0.203, 0.072, 0.088)
  }
  for (const [x, mint, p] of [[-0.42, true, sherbet], [0.45, false, cobalt]]) {
    pad(x, 0.574, 0.061, 0.304, 0.196, '#561631', '#ffc09e')
    const skin = mint ? '#8bdfcd' : '#f6ccea'
    for (const s of [-1, 1]) {
      const u = x + s * 0.092
      cut(
        u,
        0.571,
        0.01,
        0.074,
        0.219,
        0.076,
        mint ? [ink, '#221e43', '#45446c', '#bba3bf'] : pearl,
        [[0, 0], [0, 0.99], [0.2, 1], [0.43, 0.72], [1, 0.82]],
        6,
      )
      box(u, 0.604, 0.101, 0.111, 0.067, 0.124, mint ? '#352140' : '#e9ddff', s * 0.066)
      star(u, 0.706, 0.09, 0.031)
      const e = x + s * 0.073
      // Curved lids, star pupils and reflected cheek light.
      const iris = mint ? sea : grape
      cord(
        [[e - 0.046, 1.955, 0.175], [e, 1.996, 0.177], [e + 0.049, 1.972, 0.173], [e + 0.064 * s, 1.984, 0.165]],
        0.009,
        [ink, ink, wine, ink],
      )
      bead(e + (mint ? 0.016 : -0.009), 1.936, 0.175, 0.033, 0.042, 0.013, iris[1], 0, true)
      bead(e + (mint ? 0.021 : -0.014), 1.941, 0.186, 0.023, 0.038, 0.01, ink)
      bead(e + (mint ? 0.011 : -0.023), 1.964, 0.197, 0.012, 0.012, 0.007, snow, 0, true)
      tri([e - 0.036, 1.88, 0.167], [e + 0.024, 1.901, 0.165], [e - 0.003, 1.869, 0.157], skin, '#ff9baf', skin)
      // Split padded sleeves layered over the original straight jumper.
      for (let k = 0; k < 4; k++) {
        const q = mint ? (k % 2 ? sherbet : lime) : p
        cut(x + s * (0.327 - 0.006 * k), 1.089 + k * 0.115, 0.024, 0.093, 0.121, 0.114, q, [[0, 0.92], [0.5, 1], [1, 0.89]], 6)
      }
      cut(x + s * 0.337, 1.045, 0.037, 0.077, 0.076, 0.099, mint ? lime : cobalt, ferrule, 7)
      for (let j = 0; j < 4; j++) {
        const h = 1.483 - 0.034 * j
        cord(
          [[x + s * (0.11 + j * 0.028), h + 0.035, 0.15], [x + s * (0.104 + j * 0.028), h - 0.064, 0.156]],
          0.005,
          mint ? sherbet : pearl,
        )
        stud(x + s * (0.104 + j * 0.028), h - 0.068, 0.164, 0.011, 0.018, mint ? lime : pearl)
      }
      if (mint) {
        cord(
          [
            [x + s * 0.045, 2.083, 0.047],
            [x + s * 0.078, 2.262, 0.05],
            [x + s * 0.173, 2.314, 0.04],
            [x + s * 0.245, 2.242, 0.018],
            [x + s * 0.216, 2.109, 0.016],
            [x + s * 0.139, 2.056, 0.034],
          ],
          0.022,
          sea,
        )
        cord([[x + s * 0.137, 2.303, 0.048], [x + s * 0.137, 2.195, 0.051]], 0.006)
        stud(x + s * 0.137, 2.19, 0.054, 0.042, 0.072, pearl)
        const braid = Array.from({length: 13}, (_, k) => [
          x + s * (0.16 + 0.064 * sin(k * 0.32) + 0.009 * cos(k * PI)),
          2.021 - k * 0.064,
          0.074 + 0.13 * sin(k * 0.145),
        ])
        cord(braid, 0.023, lime)
        cord(
          braid.map(([a, b, c], k) => [a + 0.016 * cos(k * PI), b, c + 0.017]),
          0.01,
          sherbet,
        )
        const [a, b, c] = braid[12]
        cut(a, b - 0.143, c, 0.051, 0.145, 0.047, metal, [[0, 0], [0, 1], [0.88, 0.36], [1, 0]], 7)
      } else {
        tri([x, 1.581, 0.172], [x + s * 0.191, 1.619, 0.174], [x + s * 0.104, 1.489, 0.197], p[3], p[1], p[2])
      }
    }
    cord(
      [[x - 0.045, 1.849, 0.172], [x - 0.02, 1.834, 0.179], [x + 0.014, 1.832, 0.178], [x + 0.054, 1.854, 0.169]],
      0.009,
      [wine, wine, '#e24869', '#ff9993'],
    )
    cut(x, 1.013, 0, 0.319, 0.126, 0.206, mint ? lime : p, [[0, 0.88], [0.27, 1], [0.88, 0.95], [1, 0.9]], 10)
    for (let k = -6; k <= 6; k++)
      cord([[x + k * 0.036, 1.026, 0.158 - 0.0012 * k * k], [x + k * 0.033, 1.104, 0.175 - 0.0012 * k * k]], 0.006, mint ? lime : p)
    if (!mint) {
      heart(x, 1.28, 0.17, 0.107, ['#d26a53', '#eeac65', cream, snow])
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6
        stud(x + 0.303 * cos(a), 1.94 + 0.3 * sin(a), 0.061, 0.099, 0.119, pearl)
      }
    }
  }
  // Standing pear atomizer with golden chalice base & glowing core, striped squeeze bulb with tassel, and friend's blotter strip.
  cord([[-0.746, 1.089, 0.073], [-0.667, 1.223, 0.226], [-0.509, 1.361, 0.276]], 0.061, sherbet)
  cut(-0.524, 1.31, 0.29, 0.114, 0.196, 0.08, rose, orb, 12, 0.55, -0.64)
  cord([[-0.56, 1.31, 0.32], [-0.57, 1.2, 0.33]], 0.009)
  cut(-0.57, 1.15, 0.33, 0.028, 0.055, 0.028, metal, [[0, 0], [0.2, 1], [1, 0]], 6)
  cord([[-0.357, 1.449, 0.301], [-0.188, 1.46, 0.292], [-0.057, 1.393, 0.281], [0.006, 1.214, 0.292]], 0.012)
  cut(-0.005, 0.884, 0.294, 0.118, 0.034, 0.118, metal, ferrule, 8)
  tester(-0.005, 0.902, 0.294, 0.138, 0.384, rose)
  star(-0.055, 1.04, 0.418, 0.044, 4, [gold, cream, snow, snow])
  cord([[-0.05, 1.08, 0.066], [-0.038, 1.011, 0.256]], 0.045, sea)
  bead(-0.04, 1.012, 0.384, 0.081, 0.051, 0.041, '#91efd8', 0, true)
  cord([[0.117, 1.084, 0.068], [0.066, 1.319, 0.216], [0.251, 1.63, 0.237]], 0.068, cobalt)
  bead(0.255, 1.625, 0.254, 0.072, 0.071, 0.048, '#fad5ef', 0, true)
  quad([0.223, 1.634, 0.258], [0.294, 1.62, 0.26], [0.381, 1.843, 0.211], [0.277, 1.82, 0.212], cream, '#f2acb4', snow, cream)
  star(0.318, 1.781, 0.245, 0.031)
  // Woven sample nests with faceted jewel-stopper minis + front brass blotter-strip fan cup on a miniature velvet coaster.
  for (const [u, p] of [[-0.474, sherbet], [0.694, violet]]) {
    pad(u, 0.575, 0.394, 0.228, 0.182, wine, '#f4a781')
    cut(u, 0.576, 0.391, 0.191, 0.156, 0.153, p, [[0, 0.68], [0.64, 1], [0.98, 0.9]], 12)
    for (let j = 0; j < 2; j++)
      cord(
        aroundCircle(24, (a, k) => [u + 0.185 * cos(a), 0.705 + 0.026 * sin(a * 6 + j * PI), 0.39 + 0.154 * sin(a)]),
        0.018,
        j ? lime : p,
        true,
      )
    pad(u, 0.731, 0.39, 0.15, 0.117, wine, p[0])
    for (const s of [-1, 1]) if (u < 0 || s > 0) tester(u + s * 0.073, 0.724, 0.39, 0.074, 0.312 + (s + 1) * 0.03, s > 0 ? violet : sea)
  }
  velvetTray(0.16, 0.576, 0.44, 0.155, 0.115, wine)
  blotterCup(0.11, 0.602, 0.44, 0.044, 0.074, rose)
  tester(0.23, 0.602, 0.43, 0.04, 0.168, pearl)

  // Velvet Comet. The orbit rises behind the pouch and swoops down to the
  // individual sample cups. Its high arc stays below the script badge.
  offset = 2.2
  pad(0, 0.565, 0.06, 0.848, 0.462, '#421641', '#ce7698')
  cut(0.015, 0.567, 0, 0.593, 0.184, 0.263, ['#240d42', '#550e52', '#ad3070', '#fa9a8a'], ferrule, 12)
  // Deep celestial plum & brass arch trim on the south face of the velvet drape (zero north spill)
  cord([[-0.84, 0.58, -0.404], [-0.84, 1.68, -0.404], [0.84, 1.68, -0.404], [0.84, 0.58, -0.404]], 0.014)
  for (const [sx, sy] of [[-0.68, 1.52], [0.68, 1.52], [-0.74, 1.18], [0.74, 1.18]])
    star(sx, sy, -0.398, 0.032)
  botanicalSprig(-0.78, 0.568, -0.18, 0.34, violet, -0.16)
  for (const s of [-1, 1]) {
    cord([[0.712 * s, 1.646, -0.375], [0.712 * s, 2.222, -0.386]], 0.014)
    star(0.712 * s, 2.224, -0.354, 0.059)
  }
  const orbit = aroundCircle(36, a => [0.87 * cos(a), 1.077 + 0.169 * cos(a) - 0.328 * sin(a), 0.05 + 0.434 * sin(a)])
  cord(orbit, 0.021, metal, true)
  for (const [a, p] of [[2.405, violet], [2.035, rose], [1.681, sea]]) {
    const x = 0.87 * cos(a),
      y = 1.077 + 0.169 * cos(a) - 0.328 * sin(a),
      z = 0.05 + 0.434 * sin(a)
    // Grounded brass support stanchion & stepped foot anchoring the orbit track to the marble slab
    pad(x, 0.564, z, 0.075, 0.065, ink, '#4e1842')
    cut(x, 0.565, z, 0.052, 0.024, 0.052, metal, ferrule, 8)
    cord([[x, 0.585, z], [x, y - 0.018, z]], 0.012)
    cut(x, y - 0.028, z, 0.102, 0.054, 0.088, metal, ferrule, 8)
    tester(x, y + 0.022, z, 0.081, 0.284, p)
  }
  // Miniature royal-indigo velvet tester tray & fluted brass blotter-strip fan cup in the clear front-right pocket
  velvetTray(0.21, 0.566, 0.44, 0.16, 0.115, '#191644')
  blotterCup(0.16, 0.592, 0.44, 0.045, 0.074, violet)
  tester(0.28, 0.592, 0.43, 0.038, 0.158, sea)
  // Blue trapunto cushion faceted into padded lozenges; leave the original
  // zipper, inset and cord proud. Tiny alternating stitches catch the light.
  for (let i = -3; i <= 3; i++)
    for (let j = -2; j <= 2; j++) {
      const x = i * 0.17 + (j % 2 ? 0.085 : 0),
        y = 1.14 + j * 0.15
      if ((x / 0.6) ** 2 + ((y - 1.16) / 0.42) ** 2 >= 0.82) continue
      const rhombus = [[x - 0.08, y, 0.214], [x, y + 0.073, 0.214], [x + 0.08, y, 0.214], [x, y - 0.073, 0.214]]
      eachPairAround(rhombus, (a, b, k) =>
        tri([x - 0.012, y + 0.012, 0.236], a, b, k === 1 ? '#565ddd' : '#222ba7', k === 0 ? '#4f61ce' : '#1c226c', '#14155a'),
      )
    }
  cord(
    aroundCircle(32, a => [0.65 * cos(a) - 0.089 * sin(a), 1.16 + 0.127 * cos(a) + 0.442 * sin(a), 0.061]),
    0.022,
    cobalt,
    true,
  )
  cord(
    Array.from({length: 15}, (_, i) => {
      const a = 0.5 + 0.182 * i
      return [0.5 * cos(a) - 0.04, 1.168 + 0.4 * sin(a), 0.194]
    }),
    0.019,
  )
  for (let k = 0; k < 12; k++) {
    const a = PI * (0.18 + k * 0.065)
    box(0.5 * cos(a) - 0.04, 1.16 + 0.4 * sin(a), 0.224, 0.044, 0.017, 0.012, cream, a - PI / 2, true)
  }
  cord(
    [
      [-0.59, 1.12, 0.232],
      [-0.46, 1.086, 0.244],
      [-0.31, 1.064, 0.256],
      [-0.11, 1.041, 0.273],
      [0.21, 1.05, 0.281],
      [0.453, 1.124, 0.24],
      [0.649, 1.232, 0.118],
    ],
    0.02,
    sherbet,
  )
  star(-0.48, 1.127, 0.239, 0.069, 5)
  cut(0.196, 0.943, 0.26, 0.109, 0.214, 0.109, sherbet, orb, 9)
  for (let j = 0; j < 3; j++) {
    const p = [0.22, 1.05, 0.29],
      q = [0.524 - 0.036 * j, 1.251 - 0.079 * j, 0.242],
      m = [0.355, 1.195 - 0.053 * j, 0.331]
    tri(p, q, m, rose[2], cream, sherbet[2])
    tri(p, m, [0.326, 1.073 - 0.025 * j, 0.31], rose[1], rose[3], rose[2])
  }
  star(0.155, 1.103, 0.363, 0.031)
  cord([[0.62, 1.25, 0.077], [0.717, 1.19, 0.158], [0.763, 0.966, 0.192]], 0.012)
  stud(0.758, 0.967, 0.194, 0.03)
  cord([[0.722, 0.843, 0.184], [0.782, 0.85, 0.181], [0.846, 0.889, 0.182]], 0.009, rose)
  // Gold stitched bevel border framing the leather hang-tag
  cord([[0.675, 0.71, 0.165], [0.875, 0.73, 0.165], [0.85, 0.975, 0.165], [0.65, 0.955, 0.165]], 0.006, metal, true)
  // A tiny shooting-star pump at the end of the brass track.
  pad(0.513, 0.564, 0.421, 0.15, 0.12, ink, '#4c183c')
  cut(0.513, 0.566, 0.421, 0.118, 0.04, 0.104, metal, ferrule, 10)
  cut(0.513, 0.602, 0.421, 0.095, 0.078, 0.082, metal, ferrule, 8)
  cord([[0.513, 0.654, 0.421], [0.513, 0.895, 0.421], [0.412, 0.937, 0.421], [0.329, 0.937, 0.421]], 0.022)
  star(0.513, 0.837, 0.455, 0.128, 5)
  star(0.475, 0.865, 0.49, 0.036, 4, [gold, cream, snow, snow])
  for (let j = 0; j < 3; j++)
    silk(
      [
        [0.539, 0.839, 0.399],
        [0.694, 0.912 - 0.063 * j, 0.424],
        [0.822, 0.867 - 0.076 * j, 0.404],
        [0.908 - 0.029 * j, 0.757 - 0.057 * j, 0.354],
      ],
      5,
      0.052,
      0.44 + j * 0.21,
    )
  // The perfumer peers through a crescent visor, tuning the miniature orrery.
  cut(0.244, 1.505, -0.034, 0.108, 0.243, 0.104, violet, orb, 8)
  for (let i = 0; i < 3; i++) {
    const m = [0.489 + 0.04 * i, 1.696 + 0.048 * i, 0.003],
      end = [0.563 + 0.079 * i, 1.844 - 0.109 * i, 0.038]
    tri([0.312, 1.731, 0.018], m, end, sea[1], pearl[3], violet[2])
    tri([0.312, 1.731, 0.018], [0.494 + 0.026 * i, 1.631, 0.079], end, violet[1], pearl[2], sea[2])
  }
  for (let j = -5; j < 5; j++) {
    const rim = (k, t) => [0.237 + k * 0.061, 1.806 - k * 0.013 - 0.0046 * k * k + t * (0.161 - 0.0063 * k * k), 0.064 + t * 0.034]
    quad(rim(j, 0), rim(j + 1, 0), rim(j + 1, -1), rim(j, -1), violet[2], violet[1], ink, violet[0])
    quad(rim(j, 0), rim(j + 1, 0), rim(j + 1, 0.27), rim(j, 0.27), violet[1], violet[2], pearl[3], violet[2])
  }
  for (let j = -1; j <= 1; j++) {
    const x = 0.228 + j * 0.116,
      y = 1.73 - j * 0.022
    bead(x, y, 0.089, 0.045, 0.037, 0.021, gold, 0.12, true)
    bead(x - 0.014, y, 0.112, 0.012, 0.024, 0.008, ink)
    bead(x - 0.02, y + 0.014, 0.12, 0.007, 0.007, 0.003, snow, 0, true)
  }
  cord([[0.163, 1.592, 0.037], [0.009, 1.578, 0.1], [-0.103, 1.678, 0.154]], 0.035, violet)
  cord([[-0.33, 1.539, 0.158], [-0.33, 1.838, 0.158]], 0.013)
  cord(
    aroundCircle(20, a => [-0.33 + 0.279 * cos(a), 1.632 - 0.055 * cos(a) + 0.041 * sin(a), 0.145 + 0.128 * sin(a)]),
    0.009,
    metal,
    true,
  )
  stud(-0.33, 1.802, 0.157, 0.074, 0.09, rose)
  stud(-0.531, 1.693, 0.231, 0.036, 0.043, sea)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  // It takes the room's light like everything else, so every cut stone keeps its shape.
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({vertexColors: true, side: T.DoubleSide, flatShading: true, roughness: 0.38, metalness: 0.08}),
  )
  mesh.position.copy(V(32.2, floor, 25.7))
  mesh.name = 'Bohemian Blends · atomizer, opal spray and scent miniatures'
  ctx.groups.jewelry2.add(mesh)
}
