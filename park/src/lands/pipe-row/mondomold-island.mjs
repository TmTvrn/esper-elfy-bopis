// The Mondomold casting island on the west wall of the Goo Sluice outfall room: a live pour over the trough, the operator,
// the Mutation Station shelves and lamps. u runs south along the trough, v west toward the viewer.
import * as T from 'three'
import {V, cos, sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {PI} from '../../core/math.mjs'
import {mondoWord, rng} from '../../style/product-lettering.mjs'
import {displayGroup, frame} from '../../props/product-display.mjs'

export function buildMondomoldIsland() {
  const base = frame(-31.07, 0, 34.3, PI),
    tau = PI * 2,
    rand = rng(6207)
  const ink = 0x130d2c,
    black = 0x080518,
    obsidian = 0x050310,
    petrol = 0x174470,
    grape = 0x5d3b85,
    plumHi = 0x7a3eb5,
    slate = 0x64789c,
    teal = 0x15a8b2,
    mint = 0x5effec,
    cyan = 0x28f6ff,
    emerald = 0x16e896,
    blue = 0x1488ff,
    ice = 0xdcfcff,
    silver = 0xb2c8e4,
    cream = 0xfff0c4,
    orange = 0xff7f1e,
    amber = 0xff9c24,
    honey = 0xffd22c,
    gold = 0xffb828,
    brass = 0xde9824,
    brassLo = 0x824c14,
    peach = 0xffb46c,
    coral = 0xf54464,
    pink = 0xff1f92,
    magenta = 0xff34cc,
    lime = 0xd8ff1a,
    violet = 0x763cd6,
    lilac = 0xc482ff,
    orchid = 0xe4b8ff,
    white = 0xfffef8
  // Opaque facets share `solid`, translucent lenses/jars share `glass`, and backlit halos/cones share `glow` (+1 draw call).
  const solid = {pos: [], rgb: []},
    glass = {pos: [], rgb: []},
    glow = {pos: [], rgb: []},
    colours = new Map()
  let batch = solid
  const vert = (p, c, k = 1) => {
    if (!colours.has(c)) colours.set(c, new T.Color(c))
    const t = colours.get(c)
    batch.pos.push(...p)
    batch.rgb.push(t.r * k, t.g * k, t.b * k)
  }
  const tri = (a, b, c, A, B = A, C = A, k = 1) => {
    vert(a, A, k)
    vert(b, B, k)
    vert(c, C, k)
  }
  const quad = (a, b, c, d, A, B = A, C = B, D = A, k = 1) => {
    tri(a, b, c, A, B, C, k)
    tri(c, d, a, C, D, A, k)
  }

  const disc = (p, r, c) => r.forEach((a, i) => tri(p, a, r[(i + 1) % r.length], c))
  const band = (r, s, A, B = A, facets = false) =>
    r.forEach((a, i) => {
      const j = (i + 1) % r.length,
        k = facets ? 0.8 + 0.16 * cos(((i + 0.5) * tau) / r.length - 1.45) + 0.04 * sin(i * 4) : 1
      quad(a, r[j], s[j], s[i], A, A, B, B, k)
    })
  const eyePlane =
    (x, y, z, a = 0, b = 0) =>
    (u, h, d = 0) => {
      const l = h * sin(b) + d * cos(b)
      return [x + u * cos(a) + l * sin(a), y + h * cos(b) - d * sin(b), z - u * sin(a) + l * cos(a)]
    }
  const table =
    (x, y, z) =>
    (u, h, d = 0) => [x + u, y + d, z - h]
  const oval = (f, w, h, z = 0, n = 12) => aroundCircle(n, t => f(w * cos(t), h * sin(t), z))
  const rect = (f, w, h, z, r) =>
    [[-w + r, -h], [w - r, -h], [w, -h + r], [w, h - r], [w - r, h], [-w + r, h], [-w, h - r], [-w, -h + r]].map(([u, v]) => f(u, v, z))
  const panel = (f, w, h, z, r, C, K, C2 = C) => {
    const a = rect(f, w, h, 0, r),
      b = rect(f, w, h, z - 0.006, r),
      d = rect(f, w - 0.006, h - 0.006, z, r)
    band(a, b, K, C, true)
    band(b, d, C2)
    disc(f(0, 0, z), d, C)
  }
  const lathe = (f, rings, n = 12, cover = true) => {
    let a
    for (const [z, r, h, c] of rings) {
      const b = oval(f, r, h, z, n)
      if (a) band(a.pts, b, a.c, c, true)
      else if (cover) disc(f(0, 0, z), b, c)
      a = {pts: b, c}
    }
    if (cover) disc(f(0, 0, rings.at(-1)[0]), a.pts, a.c)
  }
  const egg = (p, x, y, z, C, H = C, K = C, n = 8) => {
    if (n <= 5) {
      const f = table(...p),
        rim = oval(f, x, z, 0, n)
      for (let i = 0; i < n; i++) {
        const a = rim[i],
          b = rim[(i + 1) % n]
        tri(f(0, 0, y), a, b, H, C, C)
        tri(f(0, 0, -y), a, b, K, C, C)
      }
      return
    }
    const f = table(...p),
      a = oval(f, x * 0.83, z * 0.83, -y * 0.55, n),
      b = oval(f, x, z, y * 0.09, n),
      d = oval(f, x * 0.69, z * 0.69, y * 0.76, n)
    disc(f(0, 0, -y), a, K)
    band(a, b, K, C, true)
    band(b, d, C, H, true)
    disc(f(0, 0, y), d, H)
  }
  // Parallel-transported polygon sections for tapered fingers, flexible pipes, curls and resin.
  const sweep = (pts, n = 7, twist = 0, paint = null) => {
    const path = pts.map(p => new T.Vector3(...p.slice(0, 3)))
    let prev, axis
    path.forEach((p, i) => {
      const dir = path[Math.min(path.length - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize()
      axis ??= Math.abs(dir.z) > 0.85 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
      axis.addScaledVector(dir, -axis.dot(dir)).normalize()
      const cross = new T.Vector3().crossVectors(dir, axis),
        r = pts[i][3],
        C = pts[i][4]
      const next = aroundCircle(n, t =>
        p.clone().addScaledVector(axis, r * cos(t + i * twist)).addScaledVector(cross, r * sin(t + i * twist)).toArray(),
      )
      if (!prev || i === path.length - 1) disc(p.toArray(), next, C)
      if (prev) {
        if (paint)
          prev.forEach((a, k) => {
            const j = (k + 1) % n,
              [A, B] = paint(k, i)
            quad(a, prev[j], next[j], next[k], A, B, B, A)
          })
        else band(prev, next, pts[i - 1][4], C, true)
      }
      prev = next
    })
  }
  const rod = (a, b, r, C, H = C, r2 = r, n = 6) =>
    sweep([[...a, r, C], [...b, r2, H]], n)
  const coil = (f, r, w, C, z = 0, turns = 1.48) => {
    sweep(
      Array.from({length: 19}, (_, i) => {
        const t = i / 18,
          a = turns * t * tau - PI / 2,
          R = r * (1 - 0.87 * t)
        return [...f(R * cos(a), R * sin(a), z + t * w * 0.6), i === 18 ? w * 0.78 : w, C]
      }),
      5,
    )
  }
  const candy = [[lime, 0xf2ff8a], [pink, 0xff9ad6], [cyan, ice]]
  const resin = (pts, twist = 0.55) =>
    sweep(pts, 9, twist, k => {
      const [A, B] = candy[Math.floor(k / 3)]
      return k % 3 === 0 ? [B, A] : k % 3 === 1 ? [A, A] : [A, B]
    })

  // ---- 1. CHUNKY BEVELED STEEL-VIOLET INDUSTRIAL PLINTH (12 existing sump faces, exact footprint) ---------------------
  const top = table(0, 0, 0),
    bezel = 1.7 * cos(PI / 12)
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * PI) / 6,
      side = eyePlane((bezel + 0.004) * sin(a), 0.204, (bezel + 0.004) * cos(a), a)
    const deck = (u, v, y) => side(u, y - 0.204, v - bezel - 0.004)
    const light = [0x7d4b96, 0x9d447c, 0x524584, 0x3c6f92][i % 4]
    const midCol = [0x462a68, 0x5c2b6e, 0x342a5e, 0x274c6b][i % 4]
    // Beveled armored side wall with rich violet-indigo to steel-magenta gradient
    quad(side(-0.424, -0.182), side(0.424, -0.182), side(0.424, 0.178), side(-0.424, 0.178), ink, midCol, light, grape)
    // Upper & lower chunky beveled steel trim rails + glowing electric-cyan floor-grate under-lip
    quad(
      side(-0.42, -0.164, 0.006),
      side(0.42, -0.164, 0.006),
      side(0.42, -0.134, 0.006),
      side(-0.42, -0.134, 0.006),
      cyan,
      teal,
      mint,
      cyan,
    )
    quad(
      side(-0.42, 0.144, 0.006),
      side(0.42, 0.144, 0.006),
      side(0.42, 0.174, 0.006),
      side(-0.42, 0.174, 0.006),
      slate,
      silver,
      cream,
      slate,
    )
    // Chamfered top deck plates catching warm amber & cool cyan bounce
    const outer = bezel + 0.004
    quad(
      deck(-0.424, outer, 0.382),
      deck(0.424, outer, 0.382),
      deck(0.27, 1, 0.384),
      deck(-0.27, 1, 0.384),
      light,
      i % 2 ? slate : petrol,
      grape,
      plumHi,
    )
    // Gleaming corner brass hex bolts & glowing status pips
    for (const s of [-1, 1]) {
      const q = side(s * 0.352, 0.112, 0.008)
      egg(side(s * 0.352, 0.112, 0.003), 0.03, 0.03, 0.01, slate, silver, ink, 6)
      egg(q, 0.022, 0.022, 0.022, brass, cream, brassLo, 6)
      egg(side(s * 0.352, -0.098, 0.006), 0.018, 0.018, 0.016, brass, honey, brassLo, 6)
    }
    // Mottled industrial paint flecks (mango-amber, magenta, cyan-steel)
    for (let j = 0; j < 9; j++) {
      const x = rand() * 0.74 - 0.37,
        y = rand() * 0.26 - 0.13
      tri(
        side(x, y, 0.005),
        side(x + 0.009, y + 0.016, 0.005),
        side(x + 0.015 + rand() * 0.028, y + 0.004, 0.005),
        [orange, magenta, slate][j % 3],
      )
    }
    if (i === 1) {
      // Hero front face directly toward camera: BRIGHT torn-cream 'Mondomold' plaque + vivid teal spiral mold & pink coil
      const p = side(-0.055, 0.006, 0.026)
      const plaque = eyePlane(...p, a)
      panel(plaque, 0.356, 0.116, 0.012, 0.028, 0x341650, ink, plumHi)
      panel(eyePlane(...side(-0.055, 0.006, 0.035), a), 0.334, 0.1, 0.014, 0.024, cream, peach, white)
      for (let j = 0; j < 24; j++) {
        const x = rand() * 0.6 - 0.3,
          s = j % 2 ? -1 : 1
        tri(
          plaque(x, s * 0.098, 0.024),
          plaque(x + 0.014, s * (0.082 - rand() * 0.012), 0.024),
          plaque(x + 0.028, s * 0.104, 0.024),
          j % 3 ? white : cream,
        )
      }
      frame(...base.at(...side(-0.055, 0.008, 0.054)), PI + a).plate('mondoword', 760, 170, mondoWord, 0, 0, 0, 0.65, 0.19)
      // Teal spiral stamp + plump hot-pink extruded clay coil curling beneath the plaque
      const stamp = eyePlane(...side(0.336, 0.016, 0.026), a)
      lathe(stamp, [[0, 0.098, 0.098, ink], [0.022, 0.098, 0.098, teal], [0.034, 0.09, 0.09, mint], [0.04, 0.08, 0.08, 0x065c6b]])
      coil(stamp, 0.07, 0.019, cyan, 0.044)
      sweep([
        [...stamp(0, -0.072, 0.044), 0.023, teal],
        [...stamp(-0.062, -0.082, 0.05), 0.025, pink],
        [...stamp(-0.096, -0.066, 0.06), 0.025, magenta],
        [...stamp(-0.154, -0.1, 0.072), 0.023, pink],
        [...stamp(-0.142, -0.138, 0.076), 0.017, coral],
      ])
    } else if (i === 0) {
      // Front-left face: 3 vivid glowing translucent resin cartridges (hot-pink, neon-lime, electric-cyan) + chrome caps & brass pips
      panel(side, 0.354, 0.152, 0.014, 0.034, 0x221442, ink, silver)
      const vialCols = [[pink, magenta, 0xffa6de], [lime, emerald, 0xf6ff98], [cyan, blue, ice]]
      for (const k of [-1, 0, 1]) {
        const point = (y, d = 0.016) => side(k * 0.164, y, d)
        const [A, B, H] = vialCols[k + 1]
        const pot = (x, h, y) => side(k * 0.164 + x, y, 0.014 - 0.65 * h)
        lathe(
          pot,
          [
            [-0.134, 0.068, 0.068, slate],
            [-0.104, 0.078, 0.078, silver],
            [-0.088, 0.066, 0.066, A],
            [0.084, 0.066, 0.066, B],
            [0.098, 0.078, 0.078, silver],
            [0.134, 0.068, 0.068, white],
          ],
          10,
        )
        for (let j = 0; j < 2; j++) {
          const arc = t => pot(0.068 * cos(t), 0.068 * sin(t), -0.086 + 0.082 * j + (0.075 * t) / PI)
          for (let s = 0; s < 7; s++) {
            const m = arc((-s * PI) / 7),
              n = arc((-(s + 1) * PI) / 7)
            m[1] += 0.074
            n[1] += 0.074
            quad(m, n, [n[0], n[1] + 0.022, n[2]], [m[0], m[1] + 0.022, m[2]], H, A, white, H)
          }
        }
        rod(point(-0.076, 0.062), point(0.082, 0.062), 0.008, white, ice, 0.005, 4)
        egg(point(0.148, 0.024), 0.014, 0.014, 0.014, k === 0 ? lime : k < 0 ? pink : cyan, white, brass, 5)
      }
    } else if (i !== 2) {
      // Side industrial diagnostic vents & glowing amber/emerald status pips
      for (let j = -2; j <= 2; j++)
        quad(
          side(j * 0.115 - 0.038, -0.055, 0.007),
          side(j * 0.115 + 0.017, -0.055, 0.007),
          side(j * 0.115 + 0.039, 0.055, 0.007),
          side(j * 0.115 - 0.017, 0.055, 0.007),
          ink,
          petrol,
          j === 0 ? emerald : cyan,
          teal,
        )
      for (const sx of [-0.24, 0, 0.24]) egg(side(sx, 0.112, 0.01), 0.014, 0.014, 0.012, sx === 0 ? lime : amber, white, brassLo, 5)
    }
  }

  // ---- 2. GLEAMING TURQUOISE ROTARY LIVE POUR COLLAR + BACKLIT TEAL-LIME RING + COOLANT COILS -------------------------
  // Seated flush over the near sump (r 0.78..1.14, y 0.38..0.58)
  const ring = (r, h, n = 36) => oval(top, r, r, h, n)
  band(ring(0.76, 0.442), ring(0.84, 0.462), lime, cyan)
  band(ring(0.835, 0.462), ring(0.848, 0.53), teal, mint, true)
  band(ring(0.848, 0.53), ring(0.874, 0.552), white, cyan, true)
  band(ring(0.874, 0.552), ring(1.045, 0.552), petrol, silver, true)
  // Glowing emerald-to-cyan braided coolant coil wrapped cleanly around the outer base collar groove
  {
    const coilPts = Array.from({length: 37}, (_, i) => {
      const a = (i * tau) / 36
      return [1.072 * sin(a), 0.408 + 0.01 * sin(a * 6), 1.072 * cos(a), 0.024, i % 3 === 0 ? emerald : i % 3 === 1 ? cyan : mint]
    })
    sweep(coilPts, 6)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      egg([1.084 * sin(a), 0.412, 1.084 * cos(a)], 0.028, 0.026, 0.028, brass, cream, brassLo, 6)
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      point = (t, r, y) => [r * sin(a + t), y, r * cos(a + t)]
    const enamel = i % 2 === 0 ? 0x1ed4c8 : 0x149eb0
    const hiTop = i % 2 === 0 ? mint : ice
    for (let j = 0; j < 3; j++) {
      const t = -0.188 + j * 0.125,
        u = t + 0.125
      quad(point(t, 1.046, 0.39), point(u, 1.046, 0.39), point(u, 1.046, 0.536), point(t, 1.046, 0.536), petrol, teal, enamel, mint)
      quad(point(t, 1.046, 0.536), point(u, 1.046, 0.536), point(u, 1.024, 0.572), point(t, 1.024, 0.572), enamel, mint, hiTop, enamel)
      quad(
        point(t, 1.024, 0.572),
        point(u, 1.024, 0.572),
        point(u, 0.874, 0.572),
        point(t, 0.874, 0.572),
        hiTop,
        enamel,
        silver,
        i % 2 ? cyan : cream,
      )
      quad(point(t, 0.874, 0.572), point(u, 0.874, 0.572), point(u, 0.864, 0.536), point(t, 0.864, 0.536), ice, white, cyan, teal)
      // Bright illuminated amber-gold indicator slots
      if (i % 2 === 0)
        quad(
          point(t + 0.014, 1.052, 0.444),
          point(u - 0.014, 1.052, 0.444),
          point(u - 0.014, 1.052, 0.506),
          point(t + 0.014, 1.052, 0.506),
          orange,
          honey,
          white,
          cream,
        )
    }
    // Brass perimeter rivets + glowing cyan/lime status pips on the collar crown
    egg(point(0.125, 0.952, 0.574), 0.028, 0.02, 0.028, gold, cream, brassLo, 6)
    if (i % 2 === 1) egg(point(0, 0.952, 0.576), 0.016, 0.014, 0.016, i % 4 === 1 ? lime : cyan, white, emerald, 5)
    // Four chunky knurled tangerine-orange & brass grip knobs on dark rubber isolators
    if (i % 4 === 1) {
      const f = table(...point(0, 1.122, 0.384))
      lathe(
        f,
        [
          [0, 0.145, 0.145, ink],
          [0.028, 0.138, 0.138, silver],
          [0.054, 0.114, 0.114, black],
          [0.108, 0.11, 0.11, plumHi],
          [0.122, 0.078, 0.078, ink],
          [0.132, 0.098, 0.098, orange],
          [0.214, 0.1, 0.1, amber],
          [0.232, 0.08, 0.08, honey],
        ],
        10,
      )
      for (let j = 0; j < 8; j++) {
        const t = (j * PI) / 4
        rod(f(0.098 * cos(t), 0.098 * sin(t), 0.138), f(0.098 * cos(t), 0.098 * sin(t), 0.214), 0.013, coral, cream, 0.011, 4)
      }
      egg(f(0, 0, 0.235), 0.048, 0.012, 0.048, honey, white, orange, 6)
    }
  }

  // ---- 3. Mondomold pressure crest and chrome pour ----
  // The crest and mirrored drop sit in the existing circular Nightsilk well.
  {
    // Luminous backlit concentric pool surface & specular ripple crests (separates black wave cleanly from dark pool)
    const poolRing = (r, y, n = 28) => oval(top, r, r, y, n)
    band(poolRing(0.45, 0.45), poolRing(0.6, 0.458), obsidian, violet)
    band(poolRing(0.6, 0.458), poolRing(0.73, 0.466), 0x160f35, cyan)
    band(poolRing(0.73, 0.466), poolRing(0.785, 0.472), emerald, lime)
    for (let i = 0; i < 4; i++) {
      const t = i * 1.62 + 0.2,
        r = 0.47 + i * 0.078
      const at = (a, k) => [r * sin(a), 0.464 + k, r * cos(a)]
      const rimC = [cyan, lime, magenta, white][i]
      for (let j = 0; j < 10; j++) {
        const a = t + j * 0.19,
          b = a + 0.19
        const tip = at(b, 0.03 * sin((PI * (j + 1)) / 10))
        if (j < 9) tri(at(a, 0), at(b, 0), tip, obsidian, ink, rimC)
        if (j > 0) tri(at(a, 0), tip, at(a, 0.03 * sin((PI * j) / 10)), ink, rimC, white)
      }
    }
    // Sections follow the rising piston of resin, then turn over toward the
    // casting desk. Bake the smooth union of pressure bulges into this batch.
    const profiles = [
      [0.43, 0.02, 0.46, 0],
      [0.59, 0.06, 0.418, -0.14],
      [0.84, 0.11, 0.392, -0.12],
      [1.08, 0.08, 0.362, 0.13],
      [1.31, 0.014, 0.346, 0.38],
      [1.52, -0.109, 0.305, 0.59],
      [1.71, -0.252, 0.27, 0.84],
      [1.813, -0.4, 0.253, 1.24],
      [1.821, -0.517, 0.21, 1.76],
      [1.73, -0.588, 0.184, 2.48],
      [1.55, -0.533, 0.154, 3.42],
      [1.393, -0.452, 0.076, 3.4],
    ]
    // Each pressure pocket has an angular and longitudinal footprint.
    const pockets = [
      [0.6, 1, 0.12, 0.67, 1.4],
      [-1.25, 2, 0.17, 0.47, 1.52],
      [1.35, 3, 0.164, 0.53, 1.16],
      [-0.34, 4, 0.138, 0.56, 1.13],
      [-1.68, 5, 0.143, 0.53, 1.43],
      [1.23, 6, 0.113, 0.54, 1.23],
      [0.33, 7, 0.08, 0.61, 1.1],
      [-1.14, 8, 0.07, 0.51, 1.13],
    ]
    const N = 28
    let prior
    for (let j = 0; j <= 2 * (profiles.length - 1); j++) {
      const t = j / 2,
        i = Math.floor(t)
      const [y, z, r, tilt] = profiles[i].map((a, k) => (j % 2 ? (a + profiles[i + 1][k]) * 0.5 : a))
      const ring = aroundCircle(N, a => {
        let radius = r
        for (const [u, v, h, w, d] of pockets) {
          const q = (2 * (1 - cos(a - u))) / (w * w) + ((t - v) / d) ** 2
          if (q < 4) radius += h * (1 - q * 0.25) ** 4
        }
        const front = radius * cos(a)
        return [radius * sin(a), y + front * sin(tilt), z + front * cos(tilt)]
      })
      if (prior)
        for (let k = 0; k < N; k++) {
          const n = (k + 1) % N
          // Long steel reflections separated by broad black planes, amber
          // reflections from the inspection lamps near the turning crest.
          const gloss = (p, v) => {
            const a = (p * tau) / N + 0.21 * sin(v * 0.78 + p * 0.18)
            if (cos(a - 0.59) > 0.992) return v > 5 ? cream : ice
            if (cos(a - 0.59) > 0.94) return v > 5 ? brassLo : petrol
            if (cos(a + 1.03) > 0.982) return v > 6 ? amber : silver
            if (cos(a - 2.44) > 0.98) return slate
            return cos(a * 3 + 0.45 * v) > 0.53 ? 0x142032 : obsidian
          }
          quad(prior[k], prior[n], ring[n], ring[k], gloss(k, t - 0.5), gloss(n, t - 0.5), gloss(n, t), gloss(k, t))
        }
      prior = ring
    }
    disc([0, 1.33, -0.452], prior, obsidian)
    // Cast-iron pressure flange keyed to the pool centre, with amber dogs.
    lathe(
      top,
      [
        [0.45, 0.683, 0.683, ink],
        [0.54, 0.683, 0.683, slate],
        [0.59, 0.635, 0.635, black],
        [0.61, 0.611, 0.611, silver],
        [0.61, 0.541, 0.541, ink],
      ],
      24,
      false,
    )
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12
      lathe(
        table(0.591 * cos(a), 0.608, 0.591 * sin(a)),
        [[0, 0.041, 0.041, black], [0.027, 0.036, 0.036, j % 3 ? slate : orange], [0.034, 0.029, 0.029, j % 3 ? silver : honey]],
        6,
      )
    }
    // Mirrored obsidian hanging teardrop.
    sweep(
      [[0, 1.4, -0.452, 0.072, obsidian], [0, 1.3, -0.45, 0.052, violet], [0, 1.21, -0.45, 0.064, cyan], [0, 1.16, -0.45, 0.086, obsidian]],
      8,
    )
    const dropF = table(0, 0.98, -0.45)
    const dropProf = [
      [-0.25, 0.012, obsidian],
      [-0.2, 0.088, 0x120b2e],
      [-0.11, 0.146, obsidian],
      [0.0, 0.156, 0x160e38],
      [0.1, 0.134, obsidian],
      [0.18, 0.082, violet],
      [0.24, 0.044, cyan],
    ]
    let dPrev
    for (const [dy, dr, dc] of dropProf) {
      const dNext = oval(dropF, dr, dr, dy, 10)
      if (dPrev) {
        dPrev.forEach((p, k) => {
          const j = (k + 1) % 10
          const A = k === 0 || k === 9 ? cyan : k === 1 ? white : k === 2 ? ice : k === 5 ? magenta : dc
          const B = k === 0 || k === 9 ? white : k === 1 ? cream : k === 4 ? violet : dc
          quad(p, dPrev[j], dNext[j], dNext[k], A, B, B, A)
        })
      } else disc(dropF(0, 0, -0.26), dNext, obsidian)
      dPrev = dNext
    }
    // Hot cream-white specular crescent glint on teardrop belly
    quad([0.06, 1.06, -0.31], [0.11, 1.08, -0.33], [0.12, 0.98, -0.32], [0.07, 0.95, -0.3], white, ice, cream, cyan)
    // Rising black beads carry the same steel and amber reflections as the crest
    const droplets = [
      [0.46, 0.62, 0.42, 0.038, cyan, white],
      [-0.44, 0.7, 0.48, 0.042, lime, white],
      [0.38, 0.94, 0.46, 0.032, magenta, orchid],
      [-0.36, 1.16, 0.44, 0.028, cyan, ice],
      [0.54, 0.78, -0.16, 0.04, lime, cream],
      [0.44, 1.12, -0.32, 0.034, violet, white],
      [-0.52, 0.66, -0.28, 0.036, pink, white],
      [0.28, 1.42, 0.26, 0.026, ice, white],
      [-0.24, 1.54, -0.12, 0.03, cyan, mint],
      [0.58, 0.58, 0.12, 0.044, emerald, lime],
      [0.24, 0.74, -0.56, 0.036, magenta, pink],
      [-0.18, 0.86, -0.58, 0.032, cyan, white],
      [0.18, 1.76, -0.24, 0.024, white, ice],
      [0.32, 1.26, -0.52, 0.028, lime, white],
    ]
    for (const [dx, dy, dz, dr, dc] of droplets) {
      egg([dx, dy, dz], dr, dr * 1.45, dr, obsidian, dc === lime ? amber : ice, black, 6)
    }
    // Additive backlit teal-and-lime pool halo & soft vertical rim-aura behind the black crest (makes crest POP off dark wall!)
    batch = glow
    const gRing = (r, y, n = 28) => oval(top, r, r, y, n)
    band(gRing(0.54, 0.468), gRing(0.84, 0.48), emerald, cyan)
    band(gRing(0.84, 0.48), gRing(1.06, 0.476), lime, 0x000000)
    // Vertical backlit silhouette separation curtain sitting behind the crest (camera-back arc)
    const arcN = 14
    const auraLo = Array.from({length: arcN}, (_, i) => {
      const a = -PI * 0.75 + (i * PI * 0.92) / (arcN - 1)
      return [0.76 * sin(a), 0.47, 0.76 * cos(a)]
    })
    const auraHi = Array.from({length: arcN}, (_, i) => {
      const a = -PI * 0.75 + (i * PI * 0.92) / (arcN - 1)
      return [0.7 * sin(a), 1.48 + 0.24 * sin((PI * i) / (arcN - 1)), 0.7 * cos(a)]
    })
    for (let i = 0; i < arcN - 1; i++) {
      quad(auraLo[i], auraLo[i + 1], auraHi[i + 1], auraHi[i], i % 2 ? teal : 0x10a878, i % 2 ? 0x10a878 : teal, 0x000000, 0x000000)
    }
    // Glowing amber collar slot wash
    band(gRing(1.055, 0.44), gRing(1.13, 0.48), 0x8a4808, 0x000000)
    batch = solid
  }

  // ---- 4. THREE LUMINOUS GOO-FEED CONDUITS BRIDGING COLLAR TO CASTING TRAYS -------------------------------------------
  for (let i = 0; i < 3; i++) {
    const z = 0.14 + i * 0.179,
      x = Math.sqrt(1.03 - z * z)
    sweep(
      [
        [x, 0.48, z, 0.076, ink],
        [x + 0.075, 0.524, z, 0.076, slate],
        [x + 0.155, 0.582, z, 0.072, silver],
        [1.171, 0.528, z, 0.076, petrol],
      ],
      8,
    )
    resin(
      [[x, 0.512, z, 0.052, lime], [x + 0.085, 0.568, z, 0.048, pink], [x + 0.144, 0.598, z, 0.048, cyan], [1.171, 0.56, z, 0.05, lime]],
      0.26,
    )
    // Specular glass highlight filament along top of each feed conduit
    rod([x + 0.01, 0.558, z], [x + 0.14, 0.642, z], 0.008, white, ice, 0.007, 4)
  }

  // ---- 5. UPGRADED MOLDING BENCH & THREE GLOWING TURQUOISE MOLD TRAYS (exact safe footprint, u < 2.25, |v| < 0.65) ----
  panel(table(1.581, 0.414, 0.213), 0.657, 0.425, 0.143, 0.055, 0x352458, ink, slate)
  // Chunky beveled violet-steel armor skirt + glowing cyan side trim rails & brass rivets
  quad([0.93, 0.435, 0.638], [2.23, 0.435, 0.638], [2.23, 0.542, 0.638], [0.93, 0.542, 0.638], ink, 0x2a1a4e, plumHi, grape)
  quad([0.94, 0.448, 0.641], [2.22, 0.448, 0.641], [2.22, 0.466, 0.641], [0.94, 0.466, 0.641], cyan, mint, white, cyan)
  for (let i = 0; i < 4; i++) egg([1.02 + i * 0.39, 0.504, 0.642], 0.018, 0.018, 0.012, brass, cream, brassLo, 6)
  for (const k of [-1, 1]) {
    rod([0.956, 0.562, 0.213 + k * 0.399], [2.212, 0.562, 0.213 + k * 0.399], 0.019, cyan, white)
    for (let i = 0; i < 3; i++) {
      const x = 1.155 + i * 0.428
      // Gleaming brushed-chrome hinge barrels & front spring-clasp latches with brass pivot pins
      rod([x - 0.128, 0.586, 0.212 + k * 0.375], [x + 0.128, 0.586, 0.212 + k * 0.375], 0.038, silver, white, 0.038, 8)
      rod([x - 0.03, 0.586, 0.212 + k * 0.375], [x + 0.03, 0.586, 0.212 + k * 0.375], 0.042, brass, honey)
      if (k > 0) panel(eyePlane(x, 0.568, 0.605, 0), 0.056, 0.03, 0.022, 0.008, silver, slate, white)
    }
  }
  const die = (f, colour, fill) => {
    panel(f, 0.206, 0.337, 0.056, 0.071, 0x1d1338, black, colour)
    const a = oval(f, 0.18, 0.305, 0.058, 24),
      b = oval(f, 0.16, 0.279, 0.074, 24)
    band(a, b, colour, white, true)
    const socket = aroundCircle(24, t => {
      const w = 1 + 0.14 * cos(5 * t + 0.6) - 0.12 * sin(t)
      return f(0.118 * w * cos(t), 0.188 * w * sin(t), 0.084)
    })
    const bed = socket.map(p => p.map((x, k) => x + (f(0, 0, 0.058)[k] - f(0, 0, 0.084)[k])))
    // Vivid glowing turquoise silicone mold liner!
    band(b, socket, 0x0b7888, 0x3effec, true)
    band(socket, bed, 0x1cd4c8, 0x094456, true)
    disc(f(0, 0, 0.064), bed, fill)
  }
  const faceEye = (f, r, irisLo = 0xb8d408, irisMid = lime, irisHi = 0xfff866) => {
    lathe(
      f,
      [
        [0, r, r, ink],
        [r * 0.16, r * 0.92, r * 0.92, irisLo],
        [r * 0.46, r * 0.8, r * 0.79, irisMid],
        [r * 0.58, r * 0.6, r * 0.6, irisHi],
      ],
      12,
    )
    const pupil = oval(f, r * 0.44, r * 0.46, r * 0.6, 10)
    disc(f(0, 0, r * 0.66), pupil, black)
    egg(f(-r * 0.2, r * 0.22, r * 0.662), r * 0.18, r * 0.19, r * 0.1, white, white, ice, 5)
    egg(f(r * 0.18, -r * 0.16, r * 0.656), r * 0.08, r * 0.08, r * 0.05, cream, white, ice, 4)
  }
  // Propped-open hinged turquoise upper mold lid on Tray 2
  const lid = eyePlane(2.011, 0.736, -0.162, 0, -0.27)
  die((x, y, z) => lid(x * 0.98, y * 0.58, z), mint, 0x093a4e)
  for (let i = 0; i < 3; i++) {
    const x = 1.155 + i * 0.428,
      f = table(x, 0.559, 0.216),
      c = [cyan, magenta, lime][i]
    die(f, c, i === 2 ? pink : 0x0a566a)
    const g = eyePlane(x, 0.649, 0.233, -0.26, -0.12)
    if (i === 1) {
      // Hero freshly molded TANGERINE mini goo creature: plump pebble body, 3 stubby toes, glowing golden-lime eye & electric-blue 3-part crest
      lathe(
        table(x, 0.643, 0.232),
        [
          [0, 0.126, 0.096, coral],
          [0.064, 0.148, 0.112, orange],
          [0.075, 0.146, 0.11, amber],
          [0.14, 0.128, 0.098, orange],
          [0.185, 0.104, 0.082, honey],
          [0.224, 0.058, 0.054, cream],
        ],
        12,
      )
      for (const k of [-1, 0, 1]) {
        const p = g(k * 0.084, 0.028, 0.068 - (k === 0 ? 0 : 0.022))
        egg(p, 0.05, 0.048, 0.058, orange, honey, coral)
        egg(g(k * 0.084, 0.016, 0.118 - (k === 0 ? 0 : 0.022)), 0.019, 0.02, 0.02, white, cream, honey, 5)
        const end = g(k * 0.079, 0.262 - 0.022 * Math.abs(k), -0.025)
        rod(g(k * 0.026, 0.204, -0.021), end, 0.018, violet, blue, 0.036)
        egg(end, 0.038, 0.04, 0.035, blue, ice, cyan, 6)
      }
      for (const k of [-1, 1])
        for (let j = 0; j < 3; j++) egg(g(k * (0.114 - j * 0.017), 0.07 + j * 0.04, 0.058), 0.018, 0.02, 0.018, amber, cream, orange, 5)
      faceEye((u, h, d) => g(u, 0.136 + h, 0.083 + d), 0.078, gold, honey, 0xffff88)
      egg(g(0, 0.056, 0.11), 0.026, 0.026, 0.01, ink, black, coral, 6)
      // Glossy vinyl catchlight on crown
      egg(g(-0.05, 0.19, 0.072), 0.022, 0.014, 0.012, white, cream, honey, 5)
    } else if (i === 0) {
      // Half-peeled mint-cyan & hot-pink swirl mini goo creature stretching out of its turquoise negative
      sweep(
        [
          [x, 0.625, 0.089, 0.04, teal],
          [x - 0.019, 0.67, 0.118, 0.05, mint],
          [x - 0.033, 0.72, 0.214, 0.078, cyan],
          [x - 0.019, 0.764, 0.27, 0.088, mint],
        ],
        9,
      )
      egg([x - 0.018, 0.764, 0.264], 0.098, 0.088, 0.086, cyan, ice, teal)
      faceEye(eyePlane(x - 0.033, 0.779, 0.334, -0.21, -0.33), 0.062, gold, lime, white)
      coil(eyePlane(x - 0.012, 0.874, 0.284, -0.15), 0.044, 0.014, magenta)
    } else {
      // Tray 2: Glistening NEON-PINK & LIME mini goo creature actively being poured!
      egg([x, 0.652, 0.207], 0.114, 0.054, 0.152, pink, 0xff96d4, magenta)
      faceEye(eyePlane(x + 0.028, 0.688, 0.268, -0.2, -0.82), 0.068, gold, lime, 0xffff99)
      for (const k of [-1, 1])
        sweep(
          [
            [x + k * 0.052, 0.668, 0.128, 0.024, magenta],
            [x + k * 0.08, 0.724, 0.127, 0.026, pink],
            [x + k * 0.064, 0.75, 0.121, 0.019, cream],
            [x + k * 0.04, 0.738, 0.12, 0.008, lime],
          ],
          6,
        )
      for (const k of [-1, 0, 1]) egg([x + k * 0.06, 0.652, 0.37 - 0.033 * Math.abs(k)], 0.028, 0.026, 0.03, lime, white, emerald, 6)
      egg([x, 0.672, 0.336], 0.014, 0.028, 0.028, lime, white, cyan, 6)
      // Fresh glistening neon-lime ooze drips hugging the mold lip
      for (const [dx, dz, r] of [[-0.08, 0.04, 0.024], [0.09, 0.06, 0.022], [0.02, -0.06, 0.026]])
        egg([x + dx, 0.646, 0.21 + dz], r, r * 0.7, r, lime, white, emerald, 5)
    }
  }

  // ---- 6. EXPRESSIVE PURPLE-AND-AMBER ALIEN OPERATOR (curio0 matching existing group; high-contrast rim pop!) ---------
  // Vibrant lilac skin + warm amber accents, glowing golden cyclops eye, riveted brass goggles on forehead,
  // striped lime/gold/violet sleeve cuffs, speckled teal apron, pouring glistening neon-lime goo from a brass ladle!
  const apron = 0x129c9c,
    apronHi = 0x44f0e0,
    indigo = 0x582cc2,
    berry = 0xd43a74,
    skin = lilac,
    skinHi = orchid,
    skinLo = violet
  panel(table(1.964, 0.432, -0.413), 0.265, 0.207, 0.1, 0.042, 0x221642, petrol, plumHi)
  for (const s of [-1, 1]) {
    egg([1.97 + s * 0.124, 0.563, -0.394], 0.108, 0.069, 0.146, indigo, lilac, ink)
    rod([1.97 + s * 0.126, 0.573, -0.401], [1.97 + s * 0.102, 0.774, -0.376], 0.085, violet, lilac, 0.11)
  }
  const body = table(1.97, 0, -0.35)
  lathe(
    body,
    [
      [0.645, 0.224, 0.18, petrol],
      [0.713, 0.248, 0.2, teal],
      [0.738, 0.252, 0.21, apronHi],
      [0.754, 0.248, 0.212, apron],
      [0.937, 0.22, 0.2, teal],
      [1.076, 0.255, 0.188, apronHi],
      [1.137, 0.176, 0.162, teal],
      [1.174, 0.106, 0.118, orchid],
    ],
    12,
  )
  // Apron straps with gleaming brass clasps
  for (const s of [-1, 1]) {
    const x = 1.97 + s * 0.134
    sweep(
      [
        [x, 0.969, -0.196, 0.038, apron],
        [x, 1.085, -0.181, 0.038, apronHi],
        [x, 1.154, -0.294, 0.039, teal],
        [x, 1.133, -0.434, 0.038, apron],
        [x, 0.902, -0.485, 0.037, petrol],
      ],
      5,
    )
    egg([x, 1.036, -0.156], 0.028, 0.028, 0.016, gold, white, brassLo, 6)
  }
  // Bib pocket + tucked brass-and-chrome squeegee + bright speckled goo drops + hot-pink spiral badge pin
  const bib = eyePlane(1.967, 0.898, -0.15, -0.11)
  panel(bib, 0.126, 0.074, 0.022, 0.018, teal, petrol, apronHi)
  rod(bib(0.041, 0.008, 0.01), bib(0.082, 0.1, 0.028), 0.014, gold, amber)
  rod(bib(-0.034, 0.134, 0.026), bib(0.116, 0.092, 0.026), 0.018, brass, honey)
  rod(bib(-0.036, 0.146, 0.026), bib(0.114, 0.104, 0.026), 0.01, silver, white)
  for (let i = 0; i < 30; i++) {
    const t = rand() * tau,
      y = 0.761 + 0.302 * rand(),
      w = 0.004 + 0.009 * rand()
    egg(body(0.24 * cos(t), 0.204 * sin(t), y), w, w * 1.4, w, [lime, honey, magenta, cyan][i % 4], white, apron, 4)
  }
  coil(eyePlane(2.106, 1.062, -0.122), 0.048, 0.013, magenta)
  // Expressive sculpted lilac head with warm amber-peach cheeks, twin curled violet/amber antennae & striped paddle ears
  const head = eyePlane(1.923, 1.312, -0.286, -0.251, 0.287)
  egg(head(0, 0), 0.254, 0.22, 0.218, skin, skinHi, skinLo, 12)
  egg(head(0.003, -0.126, 0.094), 0.166, 0.09, 0.128, peach, cream, amber, 10)
  // Subtle warm amber rim-catch crown ridge so head silhouette pops cleanly off dark Mutation Station wall
  egg(head(0, 0.192, -0.025), 0.175, 0.048, 0.135, orchid, white, lilac, 10)
  for (const s of [-1, 1]) {
    // Bold amber/coral/lime/gold striped paddle ears
    const l = s === 1 ? 0.8 : 1.02
    let prev
    for (const [u, h, r, C] of [
      [0.171, -0.021, 0.06, violet],
      [0.255, 0.002, 0.086, amber],
      [0.294, 0.021, 0.1, lime],
      [0.34, 0.047, 0.104, coral],
      [0.386, 0.064, 0.096, honey],
      [0.426, 0.076, 0.078, magenta],
      [0.458, 0.072, 0.04, cream],
      [0.467, 0.069, 0.004, white],
    ]) {
      const next = aroundCircle(8, t =>
        head(
          s * (0.171 + (u - 0.171) * (s === 1 ? 0.58 : 1)),
          h * l + r * l * cos(t) + (s < 0 ? 0.039 : 0),
          0.009 + r * 0.59 * sin(t) + (s === 1 ? 0.59 : -0.24) * (u - 0.2),
        ),
      )
      if (prev) band(prev, next, C, C, true)
      prev = next
    }
    // Twin curled royal-purple & glowing lilac antennae shoots with golden tip beads
    sweep(
      [
        [...head(s * 0.08, 0.18, -0.016), 0.046, indigo],
        [...head(s * 0.096, 0.282, -0.006), 0.058, violet],
        [...head(s * 0.142, 0.348 + (s < 0 ? 0.016 : 0), 0.016), 0.064, lilac],
        [...head(s * 0.206, 0.366, 0.03), 0.066, orchid],
        [...head(s * 0.25, 0.324, 0.04), 0.056, lilac],
        [...head(s * 0.238, 0.27, 0.062), 0.044, violet],
        [...head(s * 0.192, 0.272, 0.068), 0.032, amber],
      ],
      8,
    )
    // Warm amber cheek freckles
    for (let j = 0; j < 3; j++)
      egg(head(s * (0.122 + 0.023 * j), -0.082 + 0.016 * (j % 2), 0.166 - 0.012 * j), 0.011, 0.01, 0.008, amber, honey, coral, 5)
    // Brass goggle side strap & rivet buckles
    rod(head(s * 0.174, 0.052, 0.166), head(s * 0.252, 0.092, 0.016), 0.04, brassLo, gold)
    egg(head(s * 0.208, 0.062, 0.152), 0.022, 0.028, 0.024, gold, white, brassLo, 6)
  }
  // HUGE glowing golden cyclops eye (bright gold-amber to luminous yellow-white with twin specular sparkle glints!)
  faceEye((x, y, z) => head(x, 0.026 + y, 0.162 + z), 0.158, amber, gold, 0xffff99)
  // Chunky riveted BRASS GOGGLES perched on the forehead brow (clear of the golden cyclops eye so the eye pops!)
  {
    rod(head(-0.175, 0.156, 0.142), head(0.175, 0.156, 0.142), 0.024, brass, honey)
    for (const s of [-1, 1]) {
      const gog = (u, h, d) => head(s * 0.082 + u, 0.166 + h, 0.162 + d)
      lathe(
        gog,
        [
          [0, 0.066, 0.064, brassLo],
          [0.022, 0.072, 0.07, brass],
          [0.044, 0.07, 0.068, gold],
          [0.056, 0.06, 0.058, cream],
          [0.06, 0.05, 0.048, petrol],
        ],
        10,
      )
      batch = glass
      disc(gog(0, 0, 0.058), oval(gog, 0.049, 0.047, 0.055, 10), cyan)
      batch = solid
      tri(gog(-0.028, 0.024, 0.062), gog(0.014, 0.032, 0.062), gog(-0.032, -0.008, 0.062), white, ice, cyan)
      egg(gog(s * 0.064, 0, 0.032), 0.013, 0.013, 0.013, cream, white, brassLo, 5)
    }
    // Bridge clasp between twin brass goggle rings
    egg(head(0, 0.166, 0.206), 0.026, 0.02, 0.022, gold, white, brassLo, 6)
  }
  // Sleek translucent protective eye-visor rim framing the golden cyclops eye
  const visor = (w, h, z) => rect((x, y, d) => head(x, y + 0.028, d), w, h, z, 0.048)
  band(visor(0.214, 0.136, 0.176), visor(0.216, 0.134, 0.254), brass, gold, true)
  band(visor(0.216, 0.134, 0.254), visor(0.202, 0.122, 0.26), cream, gold)
  band(visor(0.202, 0.122, 0.26), visor(0.192, 0.116, 0.256), teal, ice)
  batch = glass
  disc(head(0, 0.028, 0.268), visor(0.192, 0.116, 0.256), ice)
  batch = solid
  tri(head(-0.138, 0.134, 0.264), head(0.045, 0.134, 0.264), head(-0.184, 0.074, 0.264), white, ice, cyan)
  tri(head(0.14, -0.07, 0.264), head(0.188, -0.036, 0.264), head(0.188, 0.012, 0.264), ice, cream, white)
  // Expressive determined mouth + cute bitten-lip cream fang
  sweep(
    [
      [...head(-0.086, -0.124, 0.204), 0.008, berry],
      [...head(-0.019, -0.126, 0.22), 0.011, ink],
      [...head(0.037, -0.113, 0.219), 0.01, black],
      [...head(0.082, -0.117, 0.208), 0.018, ink],
    ],
    6,
  )
  egg(head(0.067, -0.138, 0.219), 0.026, 0.028, 0.018, white, cream, honey)

  // Arms, STRIPED SLEEVE CUFFS (lime/gold/violet/coral), vivid royal-purple 3-fingered gloves & tiny goo curl gag
  for (const s of [-1, 1]) {
    const left = s < 0
    const shoulder = [1.94 + s * 0.191, 1.041, -0.347],
      elbow = left ? [1.581, 0.977, -0.243] : [2.139, 0.969, -0.294],
      wrist = left ? [1.622, 1.095, -0.013] : [2.135, 0.981, -0.136],
      palm = left ? [1.628, 1.108, 0.083] : [2.129, 0.958, -0.064]
    rod(shoulder, elbow, 0.1, skin, skinHi, 0.104, 8)
    egg(elbow, 0.105, 0.104, 0.11, skin, skinHi, skinLo)
    rod(elbow, wrist, 0.094, skinLo, skinHi, 0.074)
    // Bold multi-band striped workshop sleeve cuffs
    const frac = t => elbow.map((x, j) => x + (wrist[j] - x) * t)
    sweep(
      [
        [...frac(0.54), 0.096, indigo],
        [...frac(0.63), 0.112, amber],
        [...frac(0.72), 0.114, lime],
        [...frac(0.82), 0.108, magenta],
        [...frac(0.92), 0.102, honey],
        [...frac(1.02), 0.094, lime],
        [...frac(1.08), 0.088, violet],
      ],
      8,
    )
    egg(palm, 0.096, 0.076, 0.086, violet, lilac, indigo)
    for (let k = -1; k <= 1; k++) {
      const [u, h, d] = palm,
        x = u + 0.045 * k
      sweep(
        [
          [x, h + 0.026, d + 0.012, 0.034, violet],
          [x + 0.004, h + 0.015, d + 0.068, 0.036, orchid],
          [x - 0.005, h - 0.021, d + 0.089, 0.032, lilac],
          [x - 0.009, h - 0.068, d + 0.082, 0.026, violet],
          [x, h - 0.084, d + 0.065, 0.015, indigo],
        ],
        6,
      )
    }
  }
  coil(eyePlane(2.138, 0.982, 0.018), 0.022, 0.007, lime)

  // Gleaming HAMMERED-BRASS LADLE / POURING PITCHER + GLISTENING NEON-LIME & CANDY LIVE POUR STREAM
  const cup = (u, h, d = 0) => [1.738 + 0.52 * u + 0.854 * h, 0.953 - 0.854 * u + 0.52 * h, 0.143 + d]
  const jug = (u, d, h) => cup(u, h, d)
  const mouth = oval(jug, 0.096, 0.095, 0.104, 12)
  mouth[0] = cup(0.102, 0.166, 0.005)
  const midRim = oval(jug, 0.088, 0.088, 0.01, 12)
  const heel = oval(jug, 0.074, 0.074, -0.125, 12)
  // Hammered-brass ladle bowl lower body + clear glass upper meniscus window so neon-lime goo glows right through!
  band(heel, midRim, brass, gold, true)
  disc(jug(0, 0, -0.125), heel, brassLo)
  batch = glass
  band(midRim, mouth, lime, ice)
  batch = solid
  const lip = (points, r, c) =>
    sweep(
      [...points, points[0]].map(p => [...p, r, c]),
      5,
    )
  lip(mouth, 0.009, gold)
  lip(midRim, 0.008, cream)
  lip(heel, 0.008, brass)
  // Riveted brass ladle handle gripped by the purple glove
  sweep([
    [...cup(-0.078, -0.088), 0.013, brass],
    [...cup(-0.152, -0.084), 0.015, gold],
    [...cup(-0.168, -0.022), 0.013, cream],
    [...cup(-0.148, 0.062), 0.014, gold],
    [...cup(-0.09, 0.074), 0.012, brass],
  ])
  rod(cup(-0.035, -0.113, 0.066), cup(-0.046, 0.084, 0.082), 0.008, white, cream, 0.004)
  // Glistening thick neon-lime (with hot-pink & electric-cyan candy ribbon glints) live pour into the pink mini-creature mold!
  resin(
    [
      [...cup(0.008, -0.114), 0.066, lime],
      [...cup(0.024, -0.049), 0.054, lime],
      [...cup(0.048, 0.024), 0.042, cyan],
      [...cup(0.072, 0.096), 0.036, lime],
      [...mouth[0], 0.034, lime],
      [1.948, 0.916, 0.155, 0.03, lime],
      [1.959, 0.856, 0.165, 0.026, pink],
      [1.959, 0.792, 0.17, 0.024, lime],
      [1.953, 0.728, 0.181, 0.026, cyan],
      [1.958, 0.674, 0.191, 0.046, lime],
    ],
    0.65,
  )
  // Luminous neon-lime specular sheen & falling sparkle droplets along the pour stream
  rod([1.936, 0.92, 0.166], [1.946, 0.688, 0.204], 0.009, white, lime, 0.007, 4)
  for (let i = 0; i < 7; i++)
    egg([1.942 - 0.014 * sin(i * 1.3), 0.7 + 0.038 * i, 0.198 - 0.008 * i], 0.007, 0.012, 0.007, i % 2 ? white : lime, white, cyan, 4)
  batch = glow
  egg([1.96, 0.685, 0.198], 0.095, 0.055, 0.095, lime, emerald, 0x000000, 8)
  batch = solid

  // ---- 7. ENRICHED MUTATION STATION BACKDROP SHELVES, SPECIMEN JARS, BLISTER KITS & MONDOMOLD POTS --------------------
  // Mounted strictly on the east wall (plan x -28.9..-28.18 -> local z -2.17..-2.89, local x -1.72..+1.32),
  // zero collision with existing Mutation Station critters/floor tray, zero intrusion into Nightsilk or north turn.
  {
    const wallZ = -2.822
    // 7a. Chunky neon backlit rainbow header canopy & vertical glowing side trim framing MUTATION STATION
    panel(eyePlane(-0.2, 2.71, wallZ, 0), 1.54, 0.072, 0.26, 0.02, 0x221642, ink, slate)
    const rb = [violet, blue, emerald, lime, honey, orange, pink]
    rb.forEach((c, i) => {
      const x0 = -1.68 + i * (3.0 / rb.length),
        x1 = x0 + 3.0 / rb.length
      quad([x0, 2.635, wallZ + 0.24], [x1, 2.635, wallZ + 0.24], [x1, 2.675, wallZ + 0.24], [x0, 2.675, wallZ + 0.24], c, c, white, c)
    })
    for (const sx of [-1.72, 1.32]) {
      quad(
        [sx - 0.022, 0.44, wallZ + 0.02],
        [sx + 0.022, 0.44, wallZ + 0.02],
        [sx + 0.022, 2.64, wallZ + 0.02],
        [sx - 0.022, 2.64, wallZ + 0.02],
        violet,
        cyan,
        magenta,
        cyan,
      )
    }
    // Three warm amber display spot-hoods along the canopy top
    for (const sx of [-1.05, -0.2, 0.65]) {
      const lf = table(sx, 2.66, wallZ + 0.24)
      lathe(lf, [[0, 0.055, 0.055, ink], [-0.05, 0.095, 0.095, brass], [-0.085, 0.088, 0.088, amber], [-0.095, 0.07, 0.07, white]], 8)
      batch = glow
      band(oval(lf, 0.075, 0.075, -0.09, 8), oval(lf, 0.48, 0.22, -0.98, 8), 0x9a5c14, 0x000000)
      batch = solid
    }
    // 7b. Vivid neon backlit strip right behind the 8 upper-ledge mutant figurines (pops every figurine silhouette!)
    const backCols = [magenta, violet, cyan, emerald, lime, honey, orange, pink]
    backCols.forEach((c, i) => {
      const x0 = -1.56 + i * 0.34,
        x1 = x0 + 0.32
      quad(
        [x0, 1.245, wallZ + 0.01],
        [x1, 1.245, wallZ + 0.01],
        [x1, 1.59, wallZ + 0.01],
        [x0, 1.59, wallZ + 0.01],
        c,
        c,
        0x1d123a,
        0x1d123a,
      )
    })
    // Glowing cyan under-lip along the main ledge front
    quad(
      [-1.62, 1.16, wallZ + 0.49],
      [1.24, 1.16, wallZ + 0.49],
      [1.24, 1.19, wallZ + 0.49],
      [-1.62, 1.19, wallZ + 0.49],
      cyan,
      mint,
      white,
      cyan,
    )
    // 7c. Four glowing glass specimen jars perched cleanly on the flanking ends of the upper ledge (clear of the 8 critters)
    for (const [jx, jc, je] of [[-1.56, lime, magenta], [-1.43, cyan, orange], [1.1, magenta, lime], [1.23, amber, cyan]]) {
      const jf = table(jx, 1.226, wallZ + 0.24)
      lathe(
        jf,
        [
          [0, 0.058, 0.058, brassLo],
          [0.022, 0.06, 0.06, brass],
          [0.032, 0.05, 0.05, jc],
          [0.21, 0.05, 0.05, white],
          [0.22, 0.058, 0.058, brass],
          [0.255, 0.052, 0.052, gold],
        ],
        10,
      )
      egg([jx, 1.345, wallZ + 0.24], 0.034, 0.044, 0.034, je, white, ink, 6)
      egg([jx, 1.355, wallZ + 0.282], 0.014, 0.014, 0.01, white, white, black, 5)
      batch = glass
      lathe(jf, [[0.03, 0.058, 0.058, ice], [0.215, 0.058, 0.058, jc]], 10, false)
      batch = solid
    }
    // 7d. Mid-wall backlit blister-pack take-home kit cards (flat on backboard y 0.78..1.10, behind floor hero tray)
    const kitSpecs = [[-1.4, orange, cyan], [-0.8, cyan, magenta], [-0.2, violet, lime], [0.4, lime, orange], [0.98, pink, honey]]
    for (const [kx, kc, ka] of kitSpecs) {
      const kf = eyePlane(kx, 0.94, wallZ + 0.016, 0)
      panel(kf, 0.21, 0.14, 0.018, 0.024, 0x1a1236, ink, kc)
      // Glossy window well + tiny sculpted colorful mutant mini-figure inside
      quad(kf(-0.17, -0.1, 0.021), kf(0.17, -0.1, 0.021), kf(0.17, 0.08, 0.021), kf(-0.17, 0.08, 0.021), 0x0c2438, 0x0c2438, kc, ka)
      egg(kf(0, -0.02, 0.042), 0.055, 0.065, 0.028, kc, white, ink, 6)
      egg(kf(0, 0.01, 0.068), 0.024, 0.024, 0.012, lime, white, black, 5)
      egg(kf(-0.09, 0.04, 0.038), 0.024, 0.028, 0.018, ka, white, kc, 5)
      egg(kf(0.09, 0.04, 0.038), 0.024, 0.028, 0.018, ka, white, kc, 5)
    }
    // 7e. Lower shelf tier tucked cleanly south of floor hero tray (lx +0.72..+1.26) with 3 golden-yellow Mondomold pots!
    panel(table(0.98, 0.46, wallZ + 0.17), 0.32, 0.17, 0.04, 0.02, 0x241646, ink, pink)
    for (const [px, lidC] of [[0.75, pink], [0.98, cyan], [1.21, lime]]) {
      const pf = table(px, 0.5, wallZ + 0.17)
      lathe(
        pf,
        [
          [0, 0.082, 0.082, orange],
          [0.03, 0.092, 0.092, honey],
          [0.055, 0.094, 0.094, cream],
          [0.125, 0.094, 0.094, white],
          [0.14, 0.092, 0.092, honey],
          [0.185, 0.088, 0.088, gold],
          [0.205, 0.094, 0.094, lidC],
          [0.235, 0.076, 0.076, white],
        ],
        10,
      )
      coil(eyePlane(px, 0.742, wallZ + 0.17, 0, -PI / 2), 0.058, 0.015, lidC)
    }
  }

  // ---- 8. OVERHEAD DRIPPING LIME INSPECTION PIPE & TWO WARM AMBER CAGED WORK LAMPS (high overhead y >= 3.15) ----------
  {
    // Overhead industrial pipe above the Mutation Station aisle with glowing green inspection glass & dripping lime goo
    const py = 3.68,
      pz = -1.92
    rod([-1.75, py, pz], [-0.58, py, pz], 0.22, petrol, magenta, 0.22, 10)
    rod([0.58, py, pz], [1.85, py, pz], 0.22, magenta, petrol, 0.22, 10)
    for (const fx of [-1.62, -0.58, 0.58, 1.68]) {
      const ff = eyePlane(fx, py, pz, PI / 2)
      lathe(ff, [[-0.06, 0.275, 0.275, ink], [-0.04, 0.282, 0.282, brass], [0.04, 0.282, 0.282, gold], [0.06, 0.275, 0.275, ink]], 10)
    }
    // Luminous cut-open neon-lime goo inspection pipe section
    rod([-0.56, py, pz], [0.56, py, pz], 0.175, emerald, lime, 0.175, 10)
    rod([-0.54, py + 0.09, pz + 0.1], [0.54, py + 0.09, pz + 0.1], 0.032, white, cream, 0.032, 6)
    batch = glass
    rod([-0.56, py, pz], [0.56, py, pz], 0.205, mint, ice, 0.205, 10)
    batch = solid
    // Dripping acid-lime ooze curtains & hanging droplets under the inspection glass
    for (const [dx, len, r] of [[-0.42, 0.38, 0.055], [-0.18, 0.52, 0.064], [0.08, 0.44, 0.058], [0.34, 0.34, 0.05]]) {
      sweep(
        [
          [dx, py - 0.16, pz + 0.05, r, emerald],
          [dx, py - 0.16 - len * 0.55, pz + 0.06, r * 0.45, lime],
          [dx, py - 0.16 - len, pz + 0.06, r * 0.78, 0xf0ff80],
        ],
        6,
      )
      egg([dx, py - 0.16 - len - 0.06, pz + 0.06], r * 0.68, r * 1.15, r * 0.68, lime, white, emerald, 6)
    }
    // Two chunky warm amber caged ceiling lamps illuminating the black crest/machine and operator/pour!
    for (const [lx, ly, lz, coneH] of [[0.12, 3.26, -0.36, 1.35], [1.66, 3.18, -0.82, 1.45]]) {
      const lf = table(lx, ly, lz)
      rod([lx, ly + 0.48, lz], [lx, ly + 0.14, lz], 0.035, ink, slate, 0.035, 6)
      lathe(
        lf,
        [
          [0.16, 0.11, 0.11, ink],
          [0.09, 0.28, 0.28, brassLo],
          [0.02, 0.36, 0.36, brass],
          [-0.02, 0.34, 0.34, orange],
          [-0.09, 0.25, 0.25, honey],
          [-0.14, 0.16, 0.16, white],
        ],
        12,
      )
      // Iron protective cage ribs around the glowing amber dome
      for (let k = 0; k < 6; k++) {
        const ca = (k * PI) / 3
        rod(
          [lx + 0.32 * cos(ca), ly - 0.01, lz + 0.32 * sin(ca)],
          [lx + 0.15 * cos(ca), ly - 0.15, lz + 0.15 * sin(ca)],
          0.014,
          ink,
          slate,
          0.012,
          4,
        )
      }
      batch = glow
      band(oval(lf, 0.28, 0.28, -0.12, 12), oval(lf, 0.92, 0.92, -coneH, 12), 0x7c4a0e, 0x000000)
      batch = solid
    }
  }

  // ---- 9. FLUSH FLOOR CHEVRON & IRIDESCENT GOO-PUDDLE ACCENTS (y <= 0.046, 100% clear of Nightsilk & north turn) ------
  {
    // Luminous cyan under-grate glow arc hugging the camera-facing foot of the Mondomold plinth
    batch = glow
    const flN = 14
    const flIn = Array.from({length: flN}, (_, i) => {
      const a = -0.15 + (i * 1.38) / (flN - 1)
      return [1.73 * sin(a), 0.022, 1.73 * cos(a)]
    })
    const flOut = Array.from({length: flN}, (_, i) => {
      const a = -0.15 + (i * 1.38) / (flN - 1)
      return [2.18 * sin(a), 0.022, 2.18 * cos(a)]
    })
    for (let i = 0; i < flN - 1; i++) {
      quad(flIn[i], flIn[i + 1], flOut[i + 1], flOut[i], cyan, teal, 0x000000, 0x000000)
    }
    // Flush glowing amber-orange floor chevron accents on the left grating foreground (clear of rods, zero walk height)
    for (const cx of [0.1, 1.55]) {
      for (const s of [-1, 1]) {
        quad(
          [cx - 0.12, 0.044, 2.92],
          [cx + 0.12, 0.044, 2.92],
          [cx + 0.52, 0.044, 2.92 + s * 0.58],
          [cx + 0.28, 0.044, 2.92 + s * 0.58],
          orange,
          honey,
          0x000000,
          0x000000,
        )
      }
    }
    batch = solid
    // Three paper-thin glossy iridescent goo-drip puddles tucked right against the sump base (strictly out of walk lanes)
    for (const [px, pz, pr, cA, cB] of [
      [1.15, 1.42, 0.15, lime, emerald],
      [0.52, 1.74, 0.13, magenta, violet],
      [1.72, 0.82, 0.12, cyan, teal],
    ]) {
      const pf = table(px, 0.018, pz)
      const pRim = aroundCircle(10, t => {
        const w = 1 + 0.18 * sin(3 * t + 0.5)
        return pf(pr * w * cos(t), pr * w * sin(t), 0)
      })
      disc(pf(0, 0, 0.005), pRim, cA)
      const pIn = aroundCircle(10, t => {
        const w = 0.56 + 0.12 * cos(3 * t)
        return pf(pr * w * cos(t), pr * w * sin(t), 0.007)
      })
      disc(pf(0, 0, 0.009), pIn, cB)
      egg([px - 0.02, 0.026, pz + 0.02], pr * 0.22, 0.006, pr * 0.16, white, ice, cA, 4)
    }
  }

  const finish = (b, alpha, anchor, name, scale = 1, additive = false) => {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(b.rgb, 3))
    const mat = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: alpha < 1 || additive,
      opacity: alpha,
      depthWrite: alpha === 1 && !additive,
    })
    if (additive) mat.blending = T.AdditiveBlending
    const m = new T.Mesh(geometry, mat)
    m.name = name
    m.position.copy(V(...anchor.at(0, 0, 0)))
    m.rotation.y = anchor.ry
    m.scale.setScalar(scale)
    displayGroup().add(m)
  }
  finish(solid, 1, base, 'Mondomold • live pour')
  finish(glass, 0.22, base, 'Mondomold • safety lens and pitcher')
  finish(glow, 0.54, base, 'Mondomold • backlit glow & lamp pools', 1, true)
  batch = {pos: [], rgb: []}
  // Moved from (-30.4, 36.2) because that spot clipped the Nightsilk pool plinth, the Mutation Station display and the Goo Crew stand,
  // and sat in the walk to the Agate Lagoon door. It now stands on the west wall of the outfall room, facing east, at 0.8 scale:
  // footprint x -39.82..-37.74, z 36.9..39.3. The spiral press and its pink coil (Products #175-176, retired) are gone.
  {
    const K = 0.8,
      raw = frame(-38.78, 0.02, 38.1, 0)
    const sc = (u, h, v) => [u * K, h * K, v * K]
    const f = {
      box: (u, h, v, w, hh, d, ...r) => raw.box(...sc(u, h, v), w * K, hh * K, d * K, ...r),
      ball: (u, h, v, w, hh, d, ...r) => raw.ball(...sc(u, h, v), w * K, hh * K, d * K, ...r),
      col: (u, h0, v, r, len, ...c) => raw.col(u * K, h0 * K, v * K, r * K, len * K, ...c),
      ring: (u, h, v, R, th, c, lit, tilt) => {
        const rim = oval(eyePlane(u, h, v, 0, tilt), R, R, 0, 9)
        sweep(
          [...rim, rim[0]].map(p => [...p, 0.012, c]),
          4,
        )
      },
      tube: (pts, r, c) =>
        sweep(
          pts.map(p => [...p, r, c]),
          7,
        ),
      plate: (key, cw, ch, draw, u, h, v, w, hh) => raw.plate(key, cw, ch, draw, ...sc(u, h, v), w * K, hh * K),
    }
    const CREAM = '#f1e5cc',
      YEL = '#ffc21a',
      TEAL = '#18b6b0',
      PINK = '#ff4a9a',
      PURP = '#4b2a9a',
      BRICK = '#e6a85c'
    f.box(0, 0.22, 0, 3.0, 0.44, 2.6, CREAM)
    f.box(0, 0.46, 0, 3.04, 0.04, 2.64, '#d8c8a6')
    // three-arc backdrop in the packaging colours
    for (const [u, c] of [[-1.0, YEL], [0, '#6a2aa8'], [1.0, PINK]])
      f.box(u, 1.4, -1.3, 1.0, 2.4, 0.08, c)
    f.plate('mondoword', 760, 170, mondoWord, 0, 2.4, -1.24, 2.6, 0.58)
    // the tub: yellow pot, compound heaped in the top, torn paper band lettered in colour
    f.col(-0.95, 0.46, 0.2, 0.55, 0.82, YEL)
    f.ball(-0.95, 1.3, 0.2, 0.5, 0.17, 0.5, '#e8a90f', false, 'dome')
    f.col(-0.95, 0.74, 0.2, 0.565, 0.34, CREAM)
    f.plate('mondoband', 620, 150, mondoWord, -0.95, 0.91, 0.78, 0.95, 0.26)
    // the right-hand sculpture from #62, built as its own reusable piece: brick-ringed purple island, three curled tentacles
    const island = (u, v, s) => {
      const h0 = 0.46
      for (let k = 0; k < 16; k++) {
        const a = (k * PI) / 8
        f.box(u + cos(a) * 0.78 * s, h0 + 0.11 * s, v + sin(a) * 0.78 * s, 0.34 * s, 0.22 * s, 0.26 * s, BRICK, 0)
      }
      f.ball(u, h0 + 0.12 * s, v, 0.7 * s, 0.42 * s, 0.7 * s, PURP, false, 'dome')
      for (let k = 0; k < 9; k++) {
        const a = k * 0.9,
          r = (0.2 + (0.4 * ((k * 37) % 10)) / 10) * s
        f.ring(u + cos(a) * r, h0 + 0.28 * s + 0.1 * s * (1 - r / s), v + sin(a) * r, 0.07 * s, 2.4, [TEAL, YEL, PINK][k % 3], false, 1.0)
      }
      const curl = (du, top, c, dir) => {
        const pts = [
          [u + du * s, h0 + 0.3 * s, v],
          [u + du * s, h0 + (0.3 + (top - 0.3) * 0.4) * s, v],
          [u + du * s, h0 + (0.3 + (top - 0.3) * 0.8) * s, v],
        ]
        const cu = u + du * s + dir * 0.24 * s,
          ch = h0 + top * s
        for (let k = 0; k <= 9; k++) {
          const a = PI + dir * (k / 9) * PI * 1.65,
            rr = (0.24 - (0.12 * k) / 9) * s
          pts.push([cu + cos(a) * rr, ch + sin(a) * rr + (k === 0 ? 0 : 0.0), v])
        }
        f.tube(pts, 0.1 * s, c)
      }
      curl(-0.22, 1.0, PINK, 1)
      curl(0, 1.5, YEL, -1)
      curl(0.24, 1.1, TEAL, 1)
    }
    island(0.5, 0.15, 1)
    finish(batch, 1, raw, 'Mondomold • retail curls', K)
  }
}
