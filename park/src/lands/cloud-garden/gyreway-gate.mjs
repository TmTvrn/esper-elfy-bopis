// The Gyreway turn gate on the west side of the Crystal Choir, facing the stair arrival. Product sheet #378.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {word, BLACK, rig, lamp, pool} from '../../props/posed-display-kit.mjs'
import {cachedColor} from '../../core/colors.mjs'

const PI = Math.PI
const F2 = ctx.D.levels['2'] + 0.08
const X3 = new T.Vector3(1, 0, 0)
const Y3 = new T.Vector3(0, 1, 0)
// #378. One small stamped mark shared by the cabinet and the retail cartons.
const gyrewayPlate = (a, W, H) => {
  const panel = (x, y, w, h, b, c) => {
    a.beginPath()
    for (const [u, v] of [[b, 0], [w - b, 0], [w, b], [w, h - b], [w - b, h], [b, h], [0, h - b], [0, b]])
      a.lineTo(x + u, y + v)
    a.closePath()
    a.fillStyle = c
    a.fill()
  }
  const alloy = a.createLinearGradient(0, 0, 0, H)
  for (const [t, c] of [[0, '#fffcdb'], [0.35, '#a99bb5'], [0.55, '#464369'], [0.78, '#ffebd0'], [1, '#b5a4b4']])
    alloy.addColorStop(t, c)
  panel(0, 0, W, H, 29, alloy)
  panel(7, 7, W - 14, H - 14, 25, '#101637')
  panel(19, H - 47, W - 38, 15, 6, '#ff771c')
  panel(105, H - 60, W - 210, 59, 16, '#241634')
  panel(109, H - 56, W - 218, 54, 14, alloy)
  a.save()
  a.font = '900 136px ' + BLACK
  a.transform((W - 96) / a.measureText('GYREWAY').width, 0, -0.18, 1, W / 2 + 13, 0)
  for (let i = 6; i >= 0; i--) word(a, 'GYREWAY', -i, 76 + i, 136, i ? '#895229' : '#ffeed1', i ? '#090f26' : '#fff8da', i ? 8 : 2)
  a.restore()
  word(a, 'T U R N   G A T E', W / 2, H - 27, 37, '#161630')
}

// #378 GYREWAY. Gate-local coordinates are north (right on the badge), up and east (toward the aisle).
// The staggered world pieces sit behind the clear bore, with a rock spur reaching out through it.
export function buildGyrewayGate() {
  const g = rig('toys42', -33.6, F2, 47),
    gPeople = rig('people2', -33.6, F2, 47),
    cy = 1.42,
    tau = 2 * PI,
    S = [-1, 1]
  const ink = '#100f2c',
    navy = '#27234b',
    plum = '#592d68',
    steel = '#8a87ad',
    silver = '#f4dbca',
    rust = '#c36130',
    copper = '#b8572a',
    bronze = '#8b4324',
    gold = '#ffab2f',
    amber = '#ff8a1f',
    cream = '#fff3c1',
    ice = '#97ffff',
    blue = '#119bff',
    cobalt = '#2452e0',
    aqua = '#00efff',
    rose = '#ff458c',
    violet = '#7336eb',
    orchid = '#cf6bff',
    emerald = '#36d47a'
  // Five vertex-color batches (+3 draw calls total):
  //  0: toys42 opaque   1: toys42 RGBA transparent   2: toys42 additive glow
  //  3: people2 opaque  4: people2 RGBA transparent  (toggles cleanly with People button)
  const batches = [0, 1, 2, 3, 4].map(() => ({p: [], c: [], i: []})),
    colors = new Map()
  let peopleMode = false

  const face = (pts, col, k = 1, alpha) => {
    const bi = peopleMode ? (alpha == null ? 3 : 4) : alpha == null ? 0 : 1
    const {p, c, i} = batches[bi],
      j = p.length / 3
    pts.forEach(([x, y, z], h) => {
      const key = Array.isArray(col) ? col[h] : col,
        f = Array.isArray(k) ? k[h] : k
      const rgb = cachedColor(key)
      p.push(z, y, -x)
      c.push(rgb.r * f, rgb.g * f, rgb.b * (0.12 + 0.88 * f) + 0.013 * Math.max(0, 1 - f))
      if (alpha != null) c.push(Array.isArray(alpha) ? alpha[h] : alpha)
      if (h > 1) i.push(j, j + h - 1, j + h)
    })
  }
  const gFace = (pts, col, k = 1) => {
    const {p, c, i} = batches[2],
      j = p.length / 3
    pts.forEach(([x, y, z], h) => {
      const key = Array.isArray(col) ? col[h] : col,
        f = Array.isArray(k) ? k[h] : k
      const rgb = cachedColor(key)
      p.push(z, y, -x)
      c.push(rgb.r * f, rgb.g * f, rgb.b * f)
      if (h > 1) i.push(j, j + h - 1, j + h)
    })
  }
  const quad = (a, b, c, d, col, k, alpha) => face([a, b, c, d], col, k, alpha)
  const gQuad = (a, b, c, d, col, k = 1) => gFace([a, b, c, d], col, k)
  const panel = (x, y, z, w, h, col, k, alpha) =>
    quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], col, k, alpha)
  const card = (x, y, z, w, h, c) =>
    quad([x - w / 2, y, z - h / 2], [x + w / 2, y, z - h / 2], [x + w / 2, y, z + h / 2], [x - w / 2, y, z + h / 2], c)
  const drop = (x, y, z, w, d, c, opacity) => {
    const p = a => [x + w * cos(a), y, z + d * sin(a)]
    for (let j = 0; j < 12; j++) face([[x, y, z], p((tau * j) / 12), p((tau * (j + 1)) / 12)], c, 1, [opacity, 0, 0])
  }
  // Soft radial additive glow burst (flat on Y, facing Z, facing X, or angled toward camera).
  const gBurst = (cx, cy0, cz, rx, ry, col, k = 0.82, mode = 'z', n = 12) => {
    for (let j = 0; j < n; j++) {
      const a0 = (tau * j) / n,
        a1 = (tau * (j + 1)) / n
      const pt = a => {
        if (mode === 'flat') return [cx + rx * cos(a), cy0, cz + ry * sin(a)]
        if (mode === 'x') return [cx, cy0 + ry * sin(a), cz + rx * cos(a)]
        if (mode === 'cam') {
          const ca = rx * cos(a),
            sa = ry * sin(a)
          return [cx + 0.707 * ca, cy0 + sa, cz + 0.707 * ca]
        }
        return [cx + rx * cos(a), cy0 + ry * sin(a), cz]
      }
      gFace([[cx, cy0, cz], pt(a0), pt(a1)], col, [k, 0, 0])
    }
  }
  // Additive circular energy halo ring around the local depth (z) axis.
  const gRing = (cx, cy0, cz, rIn, rOut, colIn, colOut, kIn = 0.9, kOut = 0, n = 36) => {
    const pt = (r, a) => [cx + r * cos(a), cy0 + r * sin(a), cz]
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n,
        b = (tau * (j + 1)) / n
      gQuad(pt(rIn, a), pt(rIn, b), pt(rOut, b), pt(rOut, a), [colIn, colIn, colOut, colOut], [kIn, kIn, kOut, kOut])
    }
  }
  // Low-poly 4-point retro star sparkle + additive halo (zero sprites).
  const spark4 = (cx, cy0, cz, r, coreCol = '#fffce6', haloCol = cream, haloK = 0.72) => {
    for (const [ux, uz] of [[0.707, 0.707], [-0.707, 0.707]]) {
      const pt = (u, v) => [cx + ux * u * r, cy0 + v * r, cz + uz * u * r]
      for (const d of S) for (const s of S) face([pt(0, 0), pt(d, 0), pt(0.22 * d, 0.22 * s), pt(0, s * 1.2)], coreCol, 1.15)
    }
    gBurst(cx, cy0, cz, r * 2.1, r * 2.1, haloCol, haloK, 'cam', 8)
  }
  // Stacked rectangular bevels and faceted elliptical sections. Each row carries its own finish.
  function form(rows, n = 0, cut = 0) {
    let prev
    rows.forEach(([x, y, z, w, d, c], j) => {
      const a = w / 2,
        b = d / 2,
        r = Math.min(a * 0.9, b * 0.9, cut)
      const v = n
        ? Array.from({length: n}, (_, m) => [a * cos((m * tau) / n), b * sin((m * tau) / n)])
        : r
          ? [[a - r, b], [-a + r, b], [-a, b - r], [-a, r - b], [r - a, -b], [a - r, -b], [a, r - b], [a, b - r]]
          : [[a, b], [-a, b], [-a, -b], [a, -b]]
      const row = v.map(([u, t]) => [x + u, y, z + t])
      if (!j) face(row, c, 0.34)
      else
        prev.forEach((p, m) => {
          const h = (m + 1) % row.length,
            sh = n ? 0.8 + 0.34 * sin((tau * (m + 0.3)) / n) : r ? [1, 1.35, 0.64, 0.42, 0.58, 0.43, 0.74, 1.1][m] : [1, 0.63, 0.45, 0.8][m]
          quad(p, prev[h], row[h], row[m], rows[j - 1][5], [sh * 0.53, sh * 0.78, sh, sh * 1.21])
        })
      prev = row
    })
    face(prev, rows.at(-1)[5], 1.24)
  }
  const box = (x, y, z, w, h, d, c, r = 0) =>
    form([[x, y - h / 2, z, w, d, c], [x, y + h / 2, z, w, d, c]], 0, r)
  const gem = (x, y, z, w, h, d, c, n = 5) =>
    form([[x, y - h / 2, z, w * 0.44, d * 0.43, c], [x, y + 0.08 * h, z, w, d, c], [x, y + h / 2, z, w * 0.55, d * 0.52, c]], n)
  const line = (a, b, r, c, end = r, n = 4) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      v = B.clone().sub(A).normalize()
    const e = v.clone().cross(Math.abs(v.y) > 0.94 ? X3 : Y3).normalize(),
      f = v.clone().cross(e)
    const p = (o, h, t) =>
      o.clone().addScaledVector(e, h * cos(t)).addScaledVector(f, h * sin(t)).toArray()
    for (let j = 0; j < n; j++) {
      const u = (tau * j) / n,
        t = (tau * (j + 1)) / n
      quad(p(A, r, u), p(A, r, t), p(B, end, t), p(B, end, u), c, 0.86 + 0.46 * sin(u + 0.5))
    }
  }
  // A lathed profile around the local depth axis, with one or several angular sectors.
  const polar = (x, y, r, a, z) => [x + r * cos(a), y + r * sin(a), z]
  function lathe(x, y, rows, n = 12, start = 0, span = tau) {
    const p = ([r, z], a) => polar(x, y, r, a, z)
    for (let j = 0; j < n; j++) {
      const a = start + (j * span) / n,
        b = a + span / n
      for (let m = 1; m < rows.length; m++) {
        const A = rows[m - 1],
          B = rows[m],
          v = [p(A, a)]
        if (A[0]) v.push(p(A, b))
        v.push(p(B, b))
        if (B[0]) v.push(p(B, a))
        const k = A[3] ?? 0.81 + 0.34 * sin(a - 0.35) + 0.32 * Math.pow(cos(3 * a), 8)
        face(v, A[2], k)
      }
    }
  }
  const disc = (x, y, z, r, c, n = 10) =>
    lathe(x, y, [[r, z, c, 1], [0, z]], n)
  const discX = (x, y, z, r, c, n = 10) => {
    for (let j = 0; j < n; j++) {
      const a0 = (tau * j) / n,
        a1 = (tau * (j + 1)) / n
      face([[x, y, z], [x, y + r * sin(a0), z + r * cos(a0)], [x, y + r * sin(a1), z + r * cos(a1)]], c, 1.08)
    }
  }
  const mark = (x, y, z, w, h, side = 1) => g.plate('gyreway', 768, 196, gyrewayPlate, z, y, x, w, h, (side * PI) / 2)

  // ===================================================================================================================
  // 1. GYREWAY TURN GATE PEDESTAL, GLOWING NEON-CYAN BEVELED RIMS & BACKLIT DECK ACCENTS
  //    Exact 1.04 x 2.54 m footprint preserved; plaques on both sides stay 100% clear.
  // ===================================================================================================================
  form(
    [
      [0, 0.008, 0, 2.42, 0.95, ink],
      [0, 0.052, 0, 2.52, 1, navy],
      [0, 0.254, 0, 2.54, 1.04, steel],
      [0, 0.318, 0, 2.45, 0.96, '#615887'],
      [0, 0.328, 0, 2.42, 0.94, '#533f70'],
    ],
    0,
    0.065,
  )
  for (const s of S) {
    const x = 1.272 * s
    // Recessed glowing neon-cyan end-bay light bar with dark steel ribs & floor spill glow.
    quad([x, 0.114, -0.448], [x, 0.114, 0.448], [x, 0.25, 0.448], [x, 0.25, -0.448], ink, 0.8)
    quad(
      [x + s * 0.004, 0.125, -0.428],
      [x + s * 0.004, 0.125, 0.428],
      [x + s * 0.004, 0.241, 0.428],
      [x + s * 0.004, 0.241, -0.428],
      [blue, aqua, ice, aqua],
      1.15,
    )
    quad(
      [x + s * 0.007, 0.165, -0.415],
      [x + s * 0.007, 0.165, 0.415],
      [x + s * 0.007, 0.205, 0.415],
      [x + s * 0.007, 0.205, -0.415],
      ice,
      1.25,
    )
    for (const rz of [-0.22, 0, 0.22]) box(x + s * 0.006, 0.183, rz, 0.014, 0.128, 0.018, navy)
    gBurst(x + s * 0.02, 0.183, 0, 0.46, 0.16, aqua, 0.62, 'x', 12)
    gBurst(x + s * 0.28, 0.012, 0, 0.42, 0.56, aqua, 0.4, 'flat', 12)
    // Chamfered steel-and-bronze bezel housing around the GYREWAY TURN GATE plaque.
    box(0, 0.18, s * 0.521, 1.56, 0.298, 0.038, steel, 0.014)
    box(0, 0.18, s * 0.528, 1.58, 0.024, 0.026, gold)
    for (const cx of [-0.75, 0.75]) for (const cy0 of [0.06, 0.3]) box(cx, cy0, s * 0.538, 0.026, 0.026, 0.014, gold)
    mark(0, 0.177, s * 0.542, 1.52, 0.298, s)
    // Glowing neon-cyan beveled rim strips bracketing both sides of the plaque & tracing upper deck lip.
    for (const dir of S) {
      const bx = dir * 1.015
      box(bx, 0.255, s * 0.516, 0.42, 0.024, 0.02, aqua)
      gQuad(
        [bx - 0.21, 0.24, s * 0.528],
        [bx + 0.21, 0.24, s * 0.528],
        [bx + 0.21, 0.27, s * 0.528],
        [bx - 0.21, 0.27, s * 0.528],
        aqua,
        [0.55, 0.55, 0.55, 0.55],
      )
    }
    box(0, 0.325, s * 0.468, 2.24, 0.014, 0.024, aqua)
    gQuad(
      [-1.12, 0.332, s * 0.468],
      [1.12, 0.332, s * 0.468],
      [1.12, 0.332, s * 0.495],
      [-1.12, 0.332, s * 0.495],
      aqua,
      [0.42, 0.42, 0, 0],
    )
    // Tactile backlit deck accents: recessed cyan/violet deck channels & corner brass cleats.
    box(0.96 * s, 0.331, 0, 0.22, 0.008, 0.68, ink, 0.016)
    box(0.96 * s, 0.335, 0, 0.15, 0.006, 0.56, s > 0 ? aqua : orchid)
    gBurst(0.96 * s, 0.34, 0, 0.18, 0.34, s > 0 ? aqua : orchid, 0.32, 'flat', 10)
    for (const cz of [-0.38, 0.38]) box(1.13 * s, 0.335, cz, 0.052, 0.018, 0.052, gold, 0.008)
    // Heavy bronze mounting brackets flanking the portal sled.
    box(0.36 * s, 0.484, 0, 0.184, 0.176, 0.37, copper, 0.029)
    box(0.36 * s, 0.482, s * 0.186, 0.156, 0.048, 0.024, gold)
    box(0.36 * s, 0.528, s * 0.186, 0.05, 0.024, 0.02, cream)
  }
  drop(0, 0.33, 0, 1.24, 0.49, ink, 0.96)
  // Stepped bronze, copper and gold mounting sled with crisp beveled risers.
  form(
    [
      [0, 0.328, 0, 1.4, 0.66, plum],
      [0, 0.383, 0, 1.36, 0.63, copper],
      [0, 0.412, 0, 1.31, 0.575, gold],
      [0, 0.422, 0, 1.2, 0.51, rust],
      [0, 0.482, 0, 1.14, 0.46, silver],
    ],
    0,
    0.034,
  )
  for (const s of S) for (const rx of [-0.54, 0.54]) box(rx, 0.395, s * 0.302, 0.042, 0.028, 0.02, cream)
  // Glowing seated world-cartridge dock on the sled (matches the empty cyan slot in the left tester!).
  box(0.68, 0.362, 0.08, 0.184, 0.07, 0.248, ink, 0.023)
  box(0.68, 0.395, 0.08, 0.168, 0.016, 0.232, aqua, 0.014)
  box(0.68, 0.422, 0.08, 0.142, 0.072, 0.202, rose, 0.018)
  panel(0.68, 0.432, 0.184, 0.114, 0.016, cream)
  gBurst(0.68, 0.448, 0.08, 0.16, 0.18, rose, 0.45, 'flat', 10)
  gBurst(0.68, 0.422, 0.19, 0.12, 0.09, aqua, 0.42, 'z', 8)

  // ===================================================================================================================
  // 2. HERO GYREWAY CIRCULAR PORTAL RING: SEGMENTED BEZEL, AMBER RIVET-BOLTS & TURQUOISE TRACKS
  // ===================================================================================================================
  // Continuous dark seam bed behind the 24 individually chamfered copper, bronze and gunmetal tiles.
  lathe(0, cy, [[0.8, 0.184, ink], [1.016, 0.184, ink], [1.016, -0.184, ink], [0.8, -0.184, ink], [0.8, 0.184]], 48)
  for (let j = 0; j < 24; j++) {
    const t = (j * tau) / 24,
      a = t - 0.126,
      b = t + 0.126,
      c = [copper, '#7e7b97', '#434568', '#a84a26'][j % 4]
    const p = (r, q, z) => polar(0, cy, r, q, z)
    const k = 0.84 + 0.4 * sin(t - 0.43) + 0.3 * cos(4 * t)
    quad(p(1.036, a, -0.158), p(1.036, b, -0.158), p(1.036, b, 0.158), p(1.036, a, 0.158), c, [k * 0.41, k * 0.67, k * 1.39, k])
    // Machined outer rib highlight on alternating copper/steel armor plates.
    if (j % 2 === 0)
      quad(
        p(1.044, a + 0.022, -0.042),
        p(1.044, b - 0.022, -0.042),
        p(1.044, b - 0.022, 0.042),
        p(1.044, a + 0.022, 0.042),
        j % 4 ? steel : gold,
        [k * 0.7, k, k * 1.3, k * 0.9],
      )
    for (const u of [a, b]) quad(p(1.006, u, -0.156), p(1.036, u, -0.156), p(1.036, u, 0.156), p(1.006, u, 0.156), ink)
    for (const s of S) {
      const z = s * (j % 2 ? 0.202 : 0.218)
      quad(p(1.036, a, 0.158 * s), p(1.036, b, 0.158 * s), p(1.014, b, z), p(1.014, a, z), j % 3 ? silver : gold, [0.46, k, 1.38, k * 0.74])
      quad(p(1.014, a, z), p(1.014, b, z), p(0.83, b, z), p(0.83, a, z), c, [k * 0.63, k * 1.15, k * 0.8, k * 0.4])
      quad(p(0.83, a, z), p(0.83, b, z), p(0.815, b, 0.176 * s), p(0.815, a, 0.176 * s), steel, [k, k, 0.32, 0.43])
      for (const u of [a, b]) quad(p(0.816, u, 0.178 * s), p(1.014, u, 0.158 * s), p(1.014, u, z), p(0.83, u, z), navy)
      if (j % 2) {
        quad(
          p(0.932, a, z + s * 0.003),
          p(0.932, b, z + s * 0.003),
          p(0.9, b, z + s * 0.003),
          p(0.9, a, z + s * 0.003),
          steel,
          [0.52, 0.75, 1.42, 1],
        )
        continue
      }
      // 12 chunky slotted bronze/gold rivet-bolts with glowing amber collar & warm additive glint!
      const [bx, by] = p(0.928, t, z)
      lathe(
        bx,
        by,
        [
          [0.072, z, ink],
          [0.067, z + s * 0.014, bronze],
          [0.061, z + s * 0.026, amber, 1.15],
          [0.056, z + s * 0.048, gold],
          [0.045, z + s * 0.057, '#ffd372'],
          [0, z + s * 0.057],
        ],
        10,
        t,
      )
      const q = (u, v) => [bx + u * cos(t) - v * sin(t), by + v * cos(t) + u * sin(t), z + s * 0.059]
      quad(q(-0.048, -0.008), q(0.048, -0.008), q(0.048, 0.008), q(-0.048, 0.008), ink)
      if (s > 0) gBurst(bx, by, z + 0.064, 0.095, 0.095, amber, 0.34, 'z', 8)
    }
  }
  for (const s of S) {
    // 10 o'clock vintage cream-and-tangerine pressure dial gauge.
    const z = s * 0.27,
      gx = -0.665,
      gy = cy + 0.64
    lathe(
      gx,
      gy,
      [[0.15, 0.19 * s, ink], [0.144, 0.225 * s, copper], [0.136, 0.246 * s, silver], [0.116, 0.262 * s, cream, 1.06], [0, 0.262 * s]],
      16,
    )
    for (let j = 0; j < 11; j++) {
      const t = -0.51 + j * 0.42
      line(polar(gx, gy, 0.08, t, z), polar(gx, gy, 0.107, t, z), 0.004, ink, 0.004, 3)
    }
    line([gx - 0.036, gy - 0.041, z + 0.006 * s], [gx + 0.066, gy + 0.075, z + 0.006 * s], 0.014, '#ff5a10', 0.005)
    disc(gx, gy, 0.286 * s, 0.021, rust)
    if (s > 0) gBurst(gx, gy, 0.288, 0.14, 0.14, cream, 0.22, 'z', 10)
    // Double-channel glowing turquoise/aqua inner energy track + radiant additive cyan ring halo!
    lathe(
      0,
      cy,
      [
        [0.83, 0.177 * s, '#003da3'],
        [0.814, 0.185 * s, blue, 1.08],
        [0.798, 0.194 * s, aqua, 1.22],
        [0.774, 0.198 * s, ice, 1.3],
        [0.76, 0.184 * s, aqua, 1.12],
        [0.748, 0.15 * s, '#0062d6'],
      ],
      48,
    )
    gRing(0, cy, 0.202 * s, 0.75, 0.838, ice, aqua, 0.68, 0, 40)
    gRing(0, cy, 0.2 * s, 0.712, 0.766, aqua, blue, 0.45, 0, 36)
  }
  // Knurled solid brass tuning dial projecting cleanly on the lower-right with finger clearance & embossed arrows.
  {
    const dx = 0.905,
      dy = cy - 0.578,
      p = (r, a, z) => polar(dx, dy, r, a, z)
    lathe(
      dx,
      dy,
      [
        [0, 0.154, ink],
        [0.124, 0.18, ink],
        [0.116, 0.256, copper],
        [0.162, 0.268, gold],
        [0.162, 0.356, gold],
        [0.15, 0.368, rust],
        [0.13, 0.37, '#ed9622'],
        [0.115, 0.376, '#b85f14'],
        [0, 0.376],
      ],
      24,
    )
    for (let j = 0; j < 32; j++) {
      const a = (tau * j) / 32
      quad(p(0.164, a, 0.268), p(0.164, a + 0.098, 0.268), p(0.164, a + 0.098, 0.356), p(0.164, a, 0.356), [bronze, gold, cream, '#8c3818'])
    }
    face([p(0.122, 0.93, 0.38), p(0.048, 0.48, 0.38), p(0.048, 1.42, 0.38)], cream, 1.15)
    disc(dx, dy, 0.38, 0.028, cream)
    for (const s of S) {
      lathe(dx, dy, [[0.204, 0.372, cream, 1.15], [0.218, 0.372]], 6, 0, s * 0.68)
      face([p(0.18, s * 0.68, 0.373), p(0.24, s * 0.68, 0.373), p(0.21, s * 0.92, 0.373)], cream, 1.15)
    }
    gBurst(dx, dy, 0.384, 0.18, 0.18, gold, 0.26, 'z', 12)
  }

  // ===================================================================================================================
  // 3. DEEP RECESSED MULTI-LAYERED COSMIC VORTEX, COMET RINGS, FLOATING STAR-SKIFFS & PARALLAX WORLD
  // ===================================================================================================================
  // Three visibly staggered polygonal lens-barrel annuli receding deeply behind the cyan gasket.
  const sleeve = [
    [0.756, 0.16, '#2b0d5e'],
    [0.732, 0.158, '#b56eff'],
    [0.7, 0.114, '#5320b8'],
    [0.7, 0.058, '#150c4e'],
    [0.66, 0.054, '#5c60ff'],
    [0.632, 0.018, '#291e74'],
    [0.632, -0.034, '#220b46'],
    [0.602, -0.038, '#db7aff'],
    [0.572, -0.082, '#5e2fc8'],
    [0.572, -0.156, '#2b1e88'],
    [0.618, -0.196, violet],
    [0.752, -0.164, navy],
    [0.756, 0.16, '#2b0d5e'],
  ]
  for (let j = 0; j < 32; j++) {
    const a = (tau * j) / 32,
      b = a + tau / 32
    for (let h = 1; h < sleeve.length; h++) {
      const [r, z, c] = sleeve[h - 1],
        [R, Z, C] = sleeve[h],
        p = (rr, aa, zz) => polar(0, cy, rr, aa, zz)
      const k = 0.68 + 0.52 * cos(4 * a + h * 0.46) + 0.4 * Math.pow(sin(3 * a), 6)
      quad(p(r, a, z), p(r, b, z), p(R, b, Z), p(R, a, Z), [c, c, C, C], [k, 0.28 + k, k * 1.45, k])
    }
  }
  // Additive glowing inner rim tracks on all three recessed stepped annuli for dazzling portal depth!
  gRing(0, cy, 0.156, 0.714, 0.744, cream, orchid, 0.62, 0, 36)
  gRing(0, cy, 0.052, 0.642, 0.676, ice, blue, 0.58, 0, 32)
  gRing(0, cy, -0.04, 0.586, 0.622, orchid, violet, 0.64, 0, 32)
  gRing(0, cy, -0.158, 0.545, 0.605, violet, blue, 0.48, 0, 28)
  // Peripheral swirling deep-indigo/violet cosmic nebula veil around outer bore (keeps center wide open!).
  for (let j = 0; j < 24; j++) {
    const a = (tau * j) / 24,
      b = a + tau / 24,
      p = (rr, aa, zz) => polar(0, cy, rr, aa, zz)
    const inner = 0.46 + 0.06 * sin(a * 3 + 0.7)
    quad(
      p(inner, a, -0.19),
      p(inner, b, -0.19),
      p(0.63, b, -0.17),
      p(0.63, a, -0.17),
      [violet, blue, '#220e5c', '#391480'],
      1,
      [0, 0, 0.46, 0.42],
    )
  }
  // Three swirling translucent violet-orchid plasma vanes with bright lavender leading arcs & tip crystals.
  for (let j = 0; j < 3; j++) {
    const v = (t, r = 0) => polar(0, cy, 0.655 - 0.135 * t + r, (j * tau) / 3 + 0.24 + t * 2.05, 0.04 + 0.165 * t)
    for (let i = 0; i < 14; i++) {
      const t = i / 14,
        u = (i + 1) / 14
      quad(v(t), v(t, 0.092 - 0.054 * t), v(u, 0.092 - 0.054 * u), v(u), [violet, rose, orchid, '#e2b8ff'], 1, [0.64, 0.22, 0.36, 0.85])
      quad(v(t), v(t, 0.014), v(u, 0.014), v(u), i > 10 ? '#ffffff' : '#f6a8ff', 1.18)
      gQuad(v(t), v(t, 0.036), v(u, 0.036), v(u), [orchid, violet, orchid, cream], [0.55, 0, 0, 0.72])
    }
    const [vx, vy, vz] = v(1)
    gem(vx, vy, vz, 0.078, 0.064, 0.046, '#fff5ff')
    disc(vx, vy, vz + 0.025, 0.022, '#ffffff')
    gBurst(vx, vy, vz + 0.028, 0.12, 0.12, orchid, 0.68, 'z', 10)
  }
  // Two tilted glowing cosmic comet rings crossing in depth (vivid cyan-ice & luminous orchid-violet).
  for (const s of S) {
    const v = (a, r) => [r * cos(a), cy + 0.88 * r * sin(a), 0.088 + 0.195 * sin(a + s * 1.13)]
    for (let j = 0; j < 40; j++) {
      const a = (j * tau) / 40,
        b = a + tau / 40
      quad(
        v(a, 0.462),
        v(a, 0.485),
        v(b, 0.485),
        v(b, 0.462),
        s > 0 ? [blue, ice, aqua, blue] : [violet, '#fff0ff', '#ee9eff', violet],
        1.18,
      )
      gQuad(v(a, 0.438), v(a, 0.512), v(b, 0.512), v(b, 0.438), s > 0 ? aqua : orchid, [0, 0.52, 0.52, 0])
    }
    // Blazing comet head + trailing sparkle motes gliding along each orbit.
    const ca = s > 0 ? 2.15 : -0.55
    const [cx0, cy0, cz0] = v(ca, 0.474)
    spark4(cx0, cy0, cz0, 0.044, '#ffffff', s > 0 ? aqua : orchid, 0.82)
    for (let m = 1; m <= 4; m++) {
      const [tx, ty, tz] = v(ca - s * m * 0.16, 0.474)
      gBurst(tx, ty, tz, 0.036 - 0.006 * m, 0.036 - 0.006 * m, s > 0 ? ice : orchid, 0.58 - 0.11 * m, 'cam', 8)
    }
  }
  // Hand-laid terraced violet-peach salt islands. Each shelf tapers into a deep indigo fang underneath.
  const island = (x, y, z, w, h, d, flip = 1) => {
    const edge = (a, f, u) => [x + w * f * cos(a), y + u * flip * h, z + d * f * sin(a)]
    for (let j = 0; j < 9; j++) {
      const a = (tau * j) / 9,
        b = a + tau / 9,
        p = edge(a, 1, 0),
        q = edge(b, 1, 0)
      const v = i => edge((tau * i) / 9, 0.77, -0.28 - 0.21 * randomAt(i % 9))
      face([[x, y + h * 0.12 * flip, z], p, q], ['#ffc6dc', '#fff0ff', '#c4c8ff'], [1.06, 0.82, 1.28])
      quad(p, q, v(j + 1), v(j), ['#fff9f2', '#d4b0ff', '#7b4ec0', '#4d4fb0'], 0.62 + 0.72 * randomAt(j))
      face([v(j), v(j + 1), edge(0, 0.18, -1)], ['#6545bc', '#fe9399', navy], [0.78, 0.87, 0.4])
    }
  }
  // Luminous sunset sky ribbon behind the miniature horizon. Clear air remains around it for real depth.
  for (let j = 0; j < 7; j++) {
    const sky = (i, h) => {
      const a = -1 + (i * 2) / 7
      return [0.414 + a * 0.415, cy - 0.19 + h * (0.35 - 0.13 * a * a), -0.43 + 0.09 * a * a]
    }
    quad(sky(j, 0), sky(j + 1, 0), sky(j + 1, 1), sky(j, 1), ['#ffe994', '#ffb191', '#8d52ea', '#331584'], 1, [0.95, 0.92, 0.16, 0.16])
  }
  island(0.45, cy - 0.181, -0.421, 0.393, 0.091, 0.052)
  island(0.335, cy - 0.221, -0.236, 0.265, 0.132, 0.098)
  island(0.16, cy - 0.251, -0.043, 0.24, 0.167, 0.108)
  island(-0.105, cy - 0.306, 0.074, 0.165, 0.137, 0.123)
  island(-0.27, cy - 0.398, 0.16, 0.142, 0.109, 0.118)
  island(0.512, cy + 0.314, -0.343, 0.198, 0.136, 0.09, -1)
  island(0.382, cy + 0.407, -0.265, 0.176, 0.089, 0.074, -1)
  // Broken floating white stone arches in true parallax behind the bore.
  for (const [ax, ay, az, r] of [[0.056, cy + 0.084, -0.224, 0.169], [0.192, cy - 0.111, -0.393, 0.084]]) {
    const p = (a, u, d) => [ax + cos(a) * u * r, ay + sin(a) * u * r, az + d * r]
    for (let j = 0; j < 7; j++) {
      const a = 0.12 + (2.94 * j) / 7,
        b = a + 0.41
      if (j === 5) continue
      for (const s of S)
        quad(p(a, 0.67, s * 0.19), p(a, 1, s * 0.19), p(b, 1, s * 0.19), p(b, 0.67, s * 0.19), ['#8957be', '#ffddc9', '#fff9df', '#efacbf'])
      for (const rr of [0.67, 1]) quad(p(a, rr, 0.19), p(a, rr, -0.19), p(b, rr, -0.19), p(b, rr, 0.19), rr === 1 ? silver : violet)
      for (const t of [a, b]) quad(p(t, 0.67, 0.19), p(t, 0.67, -0.19), p(t, 1, -0.19), p(t, 1, 0.19), steel)
    }
  }
  // Candy-pink corkscrew spire rising from the sunlit salt terrace.
  for (const [sx, sy, sz, r] of [[0.27, cy - 0.127, -0.055, 0.111], [0.198, cy - 0.188, -0.084, 0.06]]) {
    const p = t => [sx + r * (1 - t * 0.87) * sin(7.9 * t), sy - r * (1 - t * 0.87) * cos(7.9 * t), sz + 0.04 * t]
    for (let j = 0; j < 15; j++) line(p(j / 15), p((j + 1) / 15), r * (0.32 - 0.016 * j), j % 3 ? rose : '#ff96b8', r * (0.308 - 0.016 * j))
    const tip = p(1)
    gem(...tip, 0.028, 0.028, 0.032, cream)
    gBurst(tip[0], tip[1], tip[2] + 0.02, 0.07, 0.07, rose, 0.55, 'cam', 8)
  }
  // Tiny sculpted floating silver/gold alien star-skiffs banking through the cosmic vortex!
  function starSkiff(cx, cy0, cz, sc, yawA, bankA, hullCol, wingCol, glowCol) {
    const cyw = cos(yawA),
      syw = sin(yawA),
      cbk = cos(bankA),
      sbk = sin(bankA)
    const pt = (lx, ly, lz) => {
      const bx = lx * sc,
        by = (ly * cbk - lz * sbk) * sc,
        bz = (ly * sbk + lz * cbk) * sc
      return [cx + bx * cyw - bz * syw, cy0 + by, cz + bx * syw + bz * cyw]
    }
    const nose = pt(1.25, 0, 0),
      tail = pt(-1.05, 0.06, 0),
      topC = pt(0.08, 0.3, 0),
      botC = pt(0.02, -0.18, 0)
    const wL = pt(-0.42, 0.08, 1.15),
      wR = pt(-0.42, 0.08, -1.15),
      mL = pt(0.32, 0.04, 0.32),
      mR = pt(0.32, 0.04, -0.32)
    // Sleek faceted delta hull & swept crescent wings.
    face([nose, mL, topC], hullCol, 1.22)
    face([nose, topC, mR], hullCol, 1.08)
    face([tail, topC, mL], steel, 0.82)
    face([tail, mR, topC], steel, 0.72)
    face([nose, botC, mL], navy, 0.55)
    face([nose, mR, botC], navy, 0.48)
    face([mL, wL, tail], wingCol, 1.15)
    face([mR, tail, wR], wingCol, 0.95)
    face([wL, pt(-0.78, 0.04, 0.55), tail], cream, 1.05)
    face([wR, tail, pt(-0.78, 0.04, -0.55)], gold, 0.95)
    // Luminous cockpit dome & glowing ion thruster wake.
    const ck = pt(0.24, 0.24, 0)
    gem(ck[0], ck[1], ck[2], 0.44 * sc, 0.26 * sc, 0.34 * sc, glowCol, 6)
    const eng = pt(-1.12, 0.04, 0),
      wake = pt(-2.35, 0.04, 0)
    gBurst(eng[0], eng[1], eng[2], 0.55 * sc, 0.55 * sc, glowCol, 0.85, 'cam', 8)
    gQuad(pt(-1.05, 0.09, 0.08), pt(-1.05, -0.01, -0.08), wake, pt(-2.15, 0.06, 0.04), [cream, glowCol, glowCol, glowCol], [0.8, 0.8, 0, 0])
  }
  starSkiff(-0.27, cy + 0.24, -0.04, 0.062, 0.32, 0.42, cream, gold, aqua)
  starSkiff(0.33, cy + 0.15, -0.15, 0.054, 2.65, -0.36, gold, silver, ice)
  starSkiff(-0.15, cy - 0.17, -0.1, 0.048, -0.28, 0.3, silver, gold, orchid)
  // Chunky floating golden star play-token suspended mid-portal with glowing dotted star trail!
  lathe(-0.055, cy + 0.018, [[0, 0.038, gold], [0.084, 0.038, rust], [0.084, 0.082, gold], [0.072, 0.092, '#ffd024'], [0, 0.092]], 16)
  for (let j = 0; j < 5; j++) {
    const a0 = (j * tau) / 5 + PI / 2,
      a1 = a0 + tau / 10
    face(
      [polar(-0.055, cy + 0.018, 0.062, a0, 0.094), [-0.055, cy + 0.018, 0.094], polar(-0.055, cy + 0.018, 0.024, a1, 0.094)],
      cream,
      1.2,
    )
  }
  gBurst(-0.055, cy + 0.018, 0.098, 0.16, 0.16, gold, 0.62, 'z', 12)
  for (let j = 1; j <= 6; j++) {
    const tx = -0.012 + 0.043 * j,
      ty = cy + 0.022 + 0.013 * j,
      tz = 0.092 + 0.012 * j
    gem(tx, ty, tz, 0.026, 0.021, 0.02, cream, 4)
    gBurst(tx, ty, tz, 0.048, 0.048, gold, 0.45 - 0.05 * j, 'cam', 8)
  }

  // ===================================================================================================================
  // 4. WALL LINERS, BACK LUNETTE WINDOW WITH RIBBON MONORAIL, AND HANGING PRISMATIC CRYSTAL PENDANTS
  // ===================================================================================================================
  const palette = ['#151330', '#182346', '#22214b', '#201232', '#362348']
  for (let i = 0; i < 12; i++) {
    const x = -3.98 + 0.731 * i
    quad(
      [x, 0, -1.883],
      [x + 0.731, 0, -1.883],
      [x + 0.731, 5.36, -1.883],
      [x, 5.36, -1.883],
      ['#203f65', '#1e345f', palette[i % 5], palette[(i + 1) % 5]],
      [0.55, 0.78, 1, 0.72],
    )
  }
  for (let i = 0; i < 9; i++) {
    const z = -1.89 + i * 0.472
    quad(
      [4.8, 0, z],
      [4.8, 0, z + 0.472],
      [4.8, 5.43, z + 0.472],
      [4.8, 5.43, z],
      ['#813554', '#ff7b41', '#6c203c', '#501c46'],
      [0.88, 1.15, 0.72, 0.47],
    )
  }
  // Lunette window over the demonstration niche: saucer-balcony skyline, twin pale moons & gliding ribbon train!
  {
    const point = (t, r, x) => [x, 2.18 + 1.43 * r * sin(t), 0.28 + 1.76 * r * cos(t)]
    for (let i = 0; i < 16; i++) {
      const a = (PI * i) / 16,
        b = a + PI / 16
      face([point(a, 1, 4.787), point(b, 1, 4.787), [4.787, 2.18, 0.28]], ['#6d469e', '#3a1e69', '#ffbe78'])
      for (const [r, R, x, c] of [[1, 1.04, 4.72, gold], [1.04, 1.15, 4.69, plum], [1.15, 1.17, 4.66, rust]])
        quad(point(a, r, x), point(b, r, x), point(b, R, x), point(a, R, x), c, [0.75, 1, 0.5, 0.85])
    }
    for (const [y, z, r] of [[3.19, 0.79, 0.182], [3.004, 1.04, 0.084]]) {
      gem(4.748, y, z, 0.04, r * 2, r * 2, '#ffe7ce', 10)
      gBurst(4.71, y, z, r * 1.8, r * 1.8, '#ffe6bd', 0.32, 'x', 10)
    }
    for (let j = 0; j < 11; j++) {
      const z = -1.126 + j * 0.281,
        h = 0.21 + 0.74 * randomAt(j + 8) * sin(0.5 + j * 0.22)
      form([[4.68, 2.18, z, 0.156, 0.2, plum], [4.68, 2.18 + h, z, 0.073, 0.082, '#a94886'], [4.68, 2.29 + h, z, 0.015, 0.017, cream]], 6)
      for (const f of [0.5, 0.88])
        form(
          [
            [4.66, 2.1 + h * f, z, 0.089, 0.091, violet],
            [4.66, 2.17 + h * f, z, 0.27, 0.285, gold],
            [4.66, 2.19 + h * f, z, 0.264, 0.28, '#ffad7a'],
          ],
          5,
        )
    }
    // Elevated gold sky-rail arc & sleek cream-and-cobalt offworld ribbon train gliding across the lunette!
    for (let j = 0; j < 10; j++) {
      const t0 = j / 10,
        t1 = (j + 1) / 10,
        z0 = -1.18 + 2.85 * t0,
        z1 = -1.18 + 2.85 * t1
      const y0 = 2.52 + 0.52 * sin(PI * t0),
        y1 = 2.52 + 0.52 * sin(PI * t1)
      line([4.64, y0, z0], [4.64, y1, z1], 0.014, gold, 0.014, 4)
    }
    for (let k = 0; k < 3; k++) {
      const tz = 0.02 + k * 0.3,
        ty = 2.92 + 0.13 * cos((k - 1) * 0.55)
      box(4.61, ty, tz, 0.055, 0.092, 0.255, cream, 0.018)
      box(4.585, ty + 0.014, tz, 0.014, 0.034, 0.215, cobalt)
      box(4.585, ty - 0.026, tz, 0.012, 0.018, 0.235, gold)
    }
    box(4.694, 2.157, 0.28, 0.243, 0.097, 3.91, rust)
  }
  // Hanging prismatic crystal ceiling pendants on a curved bronze-and-gold choir rail (clear above portal & MOTERAY!).
  {
    let last
    const chimeCols = [ice, violet, rose, gold, blue, orchid, aqua]
    for (let j = 0; j <= 18; j++) {
      const a = (j * PI) / 18,
        x = 0.92 - 2.78 * cos(a),
        z = -1.38 + 1.94 * sin(a),
        y = 3.64 + 0.22 * sin(a)
      const low = 2.84 + 0.3 * sin(2.5 * a) + 0.16 * randomAt(j + 22)
      const c = chimeCols[j % chimeCols.length],
        p = [x, y, z]
      if (last) {
        line(last, p, 0.056, bronze, 0.056, 6)
        line([last[0], last[1] - 0.055, last[2]], [p[0], p[1] - 0.055, p[2]], 0.022, gold, 0.022, 5)
      }
      if (!(j % 3)) line(p, [x, 5.44, z], 0.015, steel)
      last = p
      // Brass suspension stem & faceted crown cap.
      line(p, [x, low + 0.28, z], 0.018, gold)
      form([[x, y - 0.07, z, 0.14, 0.14, gold], [x, y - 0.14, z, 0.17, 0.17, bronze], [x, y - 0.18, z, 0.12, 0.12, cream]], 6)
      // 6-sided faceted prismatic crystal pendant body with brilliant specular ribs & diamond point!
      const tip = [x + 0.035, low, z],
        top = [x, y - 0.17, z],
        rC = 0.098
      const corner = (m, t) => [x + rC * cos((m * tau) / 6), t, z + rC * sin((m * tau) / 6)]
      for (let m = 0; m < 6; m++) {
        const u = corner(m, low + 0.15),
          v = corner(m + 1, low + 0.15),
          b = corner(m, y - 0.21),
          d = corner(m + 1, y - 0.21)
        face([b, d, top], c, 1.1)
        quad(u, v, d, b, [c, m % 2 ? cream : ice, plum, c], [1.38, 1.05, 0.42, 0.66])
        face([tip, u, v], [cream, c, ice], m % 2 ? 1.25 : 0.82)
      }
      // Glowing inner crystal core flare on alternate brightest prisms.
      if (j % 2 === 0) gBurst(x, (low + y - 0.18) * 0.5, z, 0.13, (y - low) * 0.34, c, 0.46, 'cam', 8)
      // Three dramatic tapered golden & ice-cyan volumetric light shafts pouring onto the floor!
      if (j === 3 || j === 9 || j === 14) {
        const shaftCol = j === 9 ? ice : gold
        for (const s of S) {
          gQuad(
            [x - 0.06, low + 0.08, z],
            [x + 0.06, low + 0.08, z],
            [x + 0.52, 0.015, z + 0.38 * s],
            [x - 0.34, 0.015, z + 0.38 * s],
            shaftCol,
            [0.32, 0.22, 0, 0],
          )
        }
        gBurst(x, 0.014, z, 0.72, 0.82, shaftCol, 0.42, 'flat', 12)
        drop(x, 0.011, z, 0.58, 0.66, c, 0.38)
      }
    }
  }

  // ===================================================================================================================
  // 5. SATIN INDIGO FLOOR, RADIATING PORTAL LIGHT POOLS & WARM SUNLIT BRASS DECK INLAYS ALONG RIGHT BALUSTRADE
  //    Aisle z = +0.52..+2.38 remains 100% flat, wide open and walkable!
  // ===================================================================================================================
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 7; j++) {
      const x = -3.4 + i * 0.748,
        z = -1.4 + j * 0.604
      quad(
        [x - 0.372, 0.003, z - 0.3],
        [x + 0.372, 0.003, z - 0.3],
        [x + 0.372, 0.003, z + 0.3],
        [x - 0.372, 0.003, z + 0.3],
        [navy, '#483775', i > 7 ? '#823754' : '#332958', '#4d407f'],
        0.74 + 0.42 * randomAt(i + j * 127),
      )
    }
  // Inset curved brass orbit arcs sweeping around the hero console.
  for (const r of [1.59, 2.13])
    for (let j = 0; j < 26; j++) {
      const p = (i, w) => [cos(i * 0.141 - 0.27) * r, 0.006, sin(i * 0.141 - 0.27) * (r * 0.76 + w)]
      quad(p(j, 0), p(j + 1, 0), p(j + 1, 0.02), p(j, 0.02), gold, [0.48, 0.82, 0.94, 0.52])
    }
  // Prismatic refracted light lozenges + radiating lavender/cyan rim light pools spilling across the floor!
  for (let i = 0; i < 26; i++) {
    const x = -1.75 + randomAt(i + 72) * 4.1,
      z = 0.56 + randomAt(i + 106) * 1.48,
      c = [orchid, aqua, rose, '#b894ff', gold][i % 5]
    quad([x - 0.16, 0.008, z], [x, 0.008, z - 0.115], [x + 0.16, 0.008, z], [x, 0.008, z + 0.115], c, 1, [0.18, 0.44, 0.66, 0.22])
  }
  // Radiating lavender, violet & electric-cyan floor rim pools spilling out from the Gyreway portal bore!
  gBurst(0.02, 0.011, 0.68, 1.95, 1.15, violet, 0.54, 'flat', 16)
  gBurst(0.02, 0.012, 0.84, 1.35, 0.82, orchid, 0.48, 'flat', 14)
  gBurst(0.02, 0.013, 0.96, 0.95, 0.54, aqua, 0.44, 'flat', 14)
  gBurst(-0.95, 0.012, 0.72, 0.68, 0.46, aqua, 0.36, 'flat', 12)
  gBurst(1.05, 0.012, 0.78, 0.68, 0.46, gold, 0.32, 'flat', 12)
  drop(0.01, 0.009, 0.11, 1.98, 1.09, violet, 0.92)
  drop(0.03, 0.012, 0.08, 1.86, 0.93, ink, 1)
  card(0, 0.014, 0, 2.55, 1.058, ink)

  // Warm sunlit brass deck inlays & electric-cyan curb rail along the right aisle balustrade (flush on floor, zero clutter!).
  {
    // Continuous cobalt & electric-cyan glowing curb inlay rail along right edge of open aisle (z = +2.31).
    quad([-2.95, 0.008, 2.27], [4.15, 0.008, 2.27], [4.15, 0.008, 2.37], [-2.95, 0.008, 2.37], cobalt, 1.1)
    quad([-2.95, 0.01, 2.295], [4.15, 0.01, 2.295], [4.15, 0.01, 2.345], [-2.95, 0.01, 2.345], aqua, 1.25)
    gQuad([-2.95, 0.012, 2.22], [4.15, 0.012, 2.22], [4.15, 0.012, 2.38], [-2.95, 0.012, 2.38], aqua, [0, 0, 0.55, 0.55])
    // Flush warm sunlit brass deck border strips & segmented brass floor inlays beside the balustrade.
    quad([-2.9, 0.007, 2.14], [4.05, 0.007, 2.14], [4.05, 0.007, 2.2], [-2.9, 0.007, 2.2], gold, [0.9, 1.2, 1.1, 0.85])
    quad([-2.9, 0.007, 1.86], [4.05, 0.007, 1.86], [4.05, 0.007, 1.895], [-2.9, 0.007, 1.895], amber, [0.8, 1.1, 1.0, 0.75])
    for (let i = 0; i < 14; i++) {
      const sx = -2.65 + i * 0.48
      quad(
        [sx - 0.18, 0.0065, 1.91],
        [sx + 0.18, 0.0065, 1.91],
        [sx + 0.18, 0.0065, 2.12],
        [sx - 0.18, 0.0065, 2.12],
        [amber, gold, cream, gold],
        0.85 + 0.22 * sin(i * 0.9),
      )
    }
    gBurst(-0.2, 0.011, 2.05, 2.2, 0.45, gold, 0.26, 'flat', 14)
    // Balustrade rim polish hugging A2/I's existing y=1.30 tabletop west edge (z = +2.385, strictly in seams between cast cards!).
    box(-0.64, 1.296, 2.384, 2.54, 0.024, 0.026, cobalt)
    box(-0.64, 1.302, 2.374, 2.52, 0.012, 0.014, aqua)
    gQuad([-1.9, 1.304, 2.364], [0.62, 1.304, 2.364], [0.62, 1.304, 2.392], [-1.9, 1.304, 2.392], aqua, [0.58, 0.58, 0, 0])
    // Slim brass knuckle-joint posts cleanly tucked in the 2cm gaps between A2/I's colored prism panels!
    for (let i = 0; i <= 10; i++) {
      const px = -1.89 + i * 0.25
      box(px, 1.425, 2.388, 0.02, 0.265, 0.024, gold, 0.004)
      box(px, 1.56, 2.388, 0.03, 0.024, 0.03, cream, 0.005)
      box(px, 1.304, 2.388, 0.028, 0.026, 0.028, amber, 0.005)
    }
    line([-1.89, 1.552, 2.388], [0.61, 1.552, 2.388], 0.009, gold, 0.009, 5)
    // Warm sunlit brass deck slat inlays flush on A2/I's y=1.302 top surface (clear of cards & pink near post!).
    for (let i = 0; i < 10; i++) {
      const sx = -1.755 + i * 0.25
      quad(
        [sx - 0.11, 1.302, 2.47],
        [sx + 0.11, 1.302, 2.47],
        [sx + 0.11, 1.302, 3.26],
        [sx - 0.11, 1.302, 3.26],
        ['#ffdf8a', cream, '#f5b548', gold],
        0.92 + 0.18 * cos(i * 0.8),
      )
      quad([sx + 0.114, 1.303, 2.47], [sx + 0.128, 1.303, 2.47], [sx + 0.128, 1.303, 3.26], [sx + 0.114, 1.303, 3.26], bronze, 0.85)
    }
    box(-0.64, 1.298, 3.306, 2.52, 0.02, 0.02, aqua)
  }

  // ===================================================================================================================
  // 6. LEFT WALL GYREWAY DISPLAY BAYS (BOXED PORTAL KITS) & ANGLED HAND-CONTROLLER DEMO PODS
  // ===================================================================================================================
  const chips = [aqua, '#ff6736', '#fb50b8', gold]
  function sample(x, y, z, r, c, withGlow = true) {
    lathe(
      x,
      y,
      [
        [0.7 * r, z - 0.016, ink],
        [r, z - 0.016, steel],
        [r, z + 0.026, copper],
        [0.86 * r, z + 0.035, aqua, 1.2],
        [0.78 * r, z + 0.036, violet],
        [0.69 * r, z + 0.006],
      ],
      14,
    )
    island(x, y - 0.37 * r, z - 0.021, r * 0.64, r * 0.32, r * 0.24)
    gem(x + r * 0.16, y - 0.27 * r, z - 0.02, r * 0.39, r * 0.77, r * 0.26, c, 5)
    disc(x - r * 0.24, y + 0.21 * r, z - 0.018, 0.16 * r, cream)
    disc(x + 0.88 * r, y - 0.45 * r, z + 0.038, r * 0.19, gold)
    if (withGlow) {
      gRing(x, y, z + 0.039, 0.72 * r, 0.96 * r, ice, aqua, 0.52, 0, 18)
      gBurst(x, y, z + 0.02, 0.55 * r, 0.55 * r, violet, 0.34, 'z', 10)
    }
  }
  // Warm amber-lit display shelf rail + glowing persimmon underside strip.
  box(-1.777, 1.32, -1.684, 3.38, 0.074, 0.4, copper, 0.025)
  panel(-1.777, 1.34, -1.48, 3.34, 0.044, gold)
  box(-1.777, 1.278, -1.65, 3.32, 0.018, 0.26, amber)
  gQuad([-3.42, 1.26, -1.84], [-0.12, 1.26, -1.84], [-0.12, 0.72, -1.84], [-3.42, 0.72, -1.84], amber, [0.34, 0.34, 0, 0])
  // Five sleek standing navy & gold boxed GYREWAY portal kits with overhead warm brass spot hoods!
  for (let j = 0; j < 5; j++) {
    const x = -3.05 + j * 0.645,
      c = chips[j % 4]
    box(x, 1.799, -1.813, 0.598, 0.87, 0.104, navy)
    for (const s of S) {
      box(x + s * 0.281, 1.792, -1.681, 0.04, 0.854, 0.25, navy)
      box(x + s * 0.28, 2.189, -1.681, 0.054, 0.072, 0.26, gold)
      box(x + s * 0.296, 1.792, -1.564, 0.014, 0.84, 0.018, gold)
      line([x + s * 0.124, 2.203, -1.69], [x + s * 0.096, 2.312, -1.69], 0.022, gold)
    }
    // Side-spine golden ringed-planet icon on the guest-facing left flank of each carton.
    discX(x - 0.303, 1.86, -1.68, 0.042, gold, 10)
    line([x - 0.307, 1.832, -1.742], [x - 0.307, 1.888, -1.618], 0.008, cream, 0.008, 4)
    line([x - 0.114, 2.314, -1.69], [x + 0.114, 2.314, -1.69], 0.024, gold)
    box(x, 1.494, -1.657, 0.588, 0.264, 0.266, ink, 0.022)
    box(x, 2.202, -1.657, 0.596, 0.034, 0.266, steel)
    box(x, 1.374, -1.525, 0.316, 0.06, 0.052, c, 0.014)
    gBurst(x, 1.374, -1.494, 0.18, 0.045, c, 0.38, 'z', 8)
    mark(x, 1.513, -1.518, 0.548, 0.179)
    sample(x, 1.91, -1.626, 0.252, c, true)
    // Angled overhead brass spot-hood canopy casting warm amber light cone onto each kit!
    form([[x, 2.392, -1.637, 0.44, 0.32, copper], [x, 2.453, -1.678, 0.43, 0.365, gold], [x, 2.939, -1.811, 0.345, 0.118, navy]])
    card(x, 2.388, -1.639, 0.37, 0.21, cream)
    gBurst(x, 2.38, -1.64, 0.22, 0.16, gold, 0.48, 'flat', 10)
    gQuad([x - 0.18, 2.38, -1.62], [x + 0.18, 2.38, -1.62], [x + 0.31, 1.88, -1.52], [x - 0.31, 1.88, -1.52], gold, [0.34, 0.34, 0, 0])
  }

  // Sculpted GameCube-era ergonomic twin-grip hand controller (vivid cobalt & tangerine pods + kid's held controller!).
  function controller(x, y, z, r, c, emitGlow = true) {
    // Contoured winged center chassis + glossy upper ridge.
    gem(x, y, z, r * 2.05, r * 1.06, r * 0.72, c, 10)
    gem(x, y + 0.18 * r, z + 0.16 * r, r * 1.65, r * 0.48, r * 0.44, c, 8)
    // Swept ergonomic twin palm grips with dark rubber inner pads & contoured tips.
    for (const s of S) {
      line([x + s * r * 0.66, y + 0.04 * r, z], [x + s * r * 0.9, y - r * 0.42, z + r * 0.15], r * 0.46, c, r * 0.36, 7)
      line([x + s * r * 0.9, y - r * 0.42, z + r * 0.15], [x + s * r * 0.84, y - r * 0.92, z + r * 0.28], r * 0.36, c, r * 0.22, 7)
      gem(x + s * r * 0.84, y - r * 0.94, z + r * 0.29, r * 0.38, r * 0.32, r * 0.34, c, 6)
      line([x + s * r * 0.64, y - 0.2 * r, z + 0.1 * r], [x + s * r * 0.72, y - 0.74 * r, z + 0.22 * r], r * 0.14, navy, r * 0.1, 5)
    }
    // Recessed dark socket & oversized faceted pearl-ceramic octagonal thumb rocker on upper-left!
    disc(x - r * 0.46, y + 0.1 * r, z + r * 0.395, r * 0.38, ink, 12)
    lathe(
      x - r * 0.46,
      y + 0.11 * r,
      [[r * 0.34, z + r * 0.4, navy], [r * 0.3, z + r * 0.46, silver], [r * 0.28, z + r * 0.54, cream, 1.15], [0, z + r * 0.54]],
      8,
    )
    // Crisp golden ringed-planet emblem on center bridge.
    disc(x, y - 0.22 * r, z + r * 0.365, r * 0.14, gold, 8)
    line([x - 0.22 * r, y - 0.28 * r, z + r * 0.38], [x + 0.22 * r, y - 0.16 * r, z + r * 0.38], r * 0.035, cream, r * 0.035, 4)
    // Four tactile glowing cyan & gold action buttons in dark bezel collars on right shoulder!
    const btns = [[0.28, 0.16, aqua], [0.52, 0.22, ice], [0.42, -0.04, gold], [0.66, 0.02, aqua]]
    for (const [bx, by, bc] of btns) {
      const ux = x + bx * r,
        uy = y + by * r,
        uz = z + r * 0.395
      disc(ux, uy, uz, r * 0.135, ink, 8)
      disc(ux, uy, uz + r * 0.025, r * 0.105, bc, 8)
      if (emitGlow) gBurst(ux, uy, uz + r * 0.045, r * 0.2, r * 0.2, bc, 0.42, 'z', 8)
    }
  }

  // Lower-left angled hand-controller demo pod & world-cartridge tester bay (cantilevered over clear floor).
  {
    const x = -2.29
    form(
      [
        [x, 0.44, -1.493, 1.06, 0.73, plum],
        [x, 0.66, -1.176, 1.22, 1.195, copper],
        [x, 0.702, -1.177, 1.245, 1.16, navy],
        [x, 1.21, -1.67, 1.2, 0.18, gold],
      ],
      0,
      0.034,
    )
    // Crisp gold outer picture-frame trim rails flanking the angled pod cabinet.
    for (const s of S) {
      line([x + s * 0.61, 0.71, -0.6], [x + s * 0.59, 1.2, -1.58], 0.024, gold, 0.024, 5)
      box(x + s * 0.612, 0.68, -0.88, 0.026, 0.042, 0.6, gold)
    }
    box(x, 0.692, -0.697, 1.245, 0.046, 0.168, gold)
    box(x, 0.687, -0.572, 1.19, 0.036, 0.098, cream)
    gQuad([x - 0.58, 0.66, -0.52], [x + 0.58, 0.66, -0.52], [x + 0.58, 0.46, -0.52], [x - 0.58, 0.46, -0.52], gold, [0.32, 0.32, 0, 0])
    // Palm-sized playable mini-Gyreway with tiny brass stand & glowing violet-cyan vortex!
    box(x - 0.367, 0.828, -1.04, 0.24, 0.044, 0.16, copper, 0.014)
    box(x - 0.367, 0.848, -1.04, 0.21, 0.014, 0.13, gold, 0.008)
    sample(x - 0.367, 1.018, -1.045, 0.176, rose, true)
    // Three chunky collectible arched world cartridges + 1 glowing empty cyan socket (j === 3)!
    const cartTop = [ice, '#ff7a3c', emerald, aqua]
    for (let j = 0; j < 4; j++) {
      const u = x - 0.067 + j * 0.181,
        c = chips[j]
      box(u, 0.825, -0.902, 0.168, 0.064, 0.186, ink, 0.012)
      box(u, 0.808, -0.795, 0.165, 0.024, 0.026, j === 3 ? aqua : steel)
      if (j === 3) {
        // Glowing backlit empty cyan socket (matches the cartridge active in the hero sled!).
        box(u, 0.858, -0.902, 0.142, 0.014, 0.152, aqua, 0.01)
        box(u, 0.862, -0.902, 0.108, 0.01, 0.118, ice, 0.008)
        gBurst(u, 0.878, -0.902, 0.11, 0.11, aqua, 0.62, 'flat', 10)
        continue
      }
      // Chunky arched crystal-capped cartridge shell + 5 gold contact teeth + distinct miniature world diorama!
      form(
        [[u, 0.885, -0.956, 0.162, 0.116, c], [u, 1.102, -0.983, 0.166, 0.136, navy], [u, 1.162, -0.99, 0.072, 0.082, cartTop[j]]],
        0,
        0.011,
      )
      for (let i = -2; i <= 2; i++) box(u + i * 0.028, 0.876, -0.876, 0.016, 0.064, 0.022, gold)
      island(u, 0.958, -0.875, 0.075, 0.037, 0.032)
      if (j === 0) {
        // Ice crystal spire world cartridge
        gem(u, 1.032, -0.866, 0.056, 0.158, 0.048, ice, 5)
        gem(u - 0.036, 1.005, -0.866, 0.032, 0.1, 0.034, aqua, 4)
        gem(u + 0.036, 1.002, -0.866, 0.03, 0.09, 0.034, cream, 4)
      } else if (j === 1) {
        // Desert sandstone twin-arch cartridge
        box(u - 0.032, 1.01, -0.868, 0.024, 0.1, 0.032, '#ff7434')
        box(u + 0.032, 1.01, -0.868, 0.024, 0.1, 0.032, '#ff7434')
        box(u, 1.062, -0.868, 0.088, 0.028, 0.034, gold, 0.008)
      } else {
        // Lush emerald-gold jungle tower cartridge
        gem(u, 1.028, -0.866, 0.068, 0.135, 0.052, emerald, 6)
        gem(u, 1.078, -0.866, 0.056, 0.064, 0.044, gold, 5)
      }
    }
    // Angled lower controller demo pods: vivid cobalt (left) & tangerine (right) ergonomic controllers!
    for (const s of S) {
      const u = x + s * 0.291,
        cCol = s < 0 ? cobalt : '#ff551e'
      box(u, 0.775, -0.642, 0.466, 0.188, 0.122, ink, 0.027)
      box(u, 0.68, -0.565, 0.448, 0.056, 0.1, gold, 0.023)
      box(u, 0.766, -0.586, 0.428, 0.018, 0.048, s < 0 ? aqua : amber)
      gBurst(u, 0.765, -0.55, 0.24, 0.12, s < 0 ? aqua : amber, 0.34, 'z', 10)
      controller(u, 0.82, -0.524, 0.178, cCol, true)
    }
  }

  // ===================================================================================================================
  // 7. DISTANT LOCK-AND-KEY DEMO DAIS & SHELF BOXES (toys42 — stays visible even if People are hidden!)
  // ===================================================================================================================
  {
    box(4.528, 0.072, -0.074, 0.512, 0.137, 3.307, plum, 0.044)
    box(4.534, 0.15, -0.074, 0.504, 0.033, 3.307, copper, 0.022)
    // Chunky mechanical numeral lock ("1   3") with copper shackle & glowing amber dial backlight.
    box(4.501, 0.543, -1.116, 0.408, 0.756, 0.914, ink, 0.057)
    for (const s of S) {
      const u = -1.116 + s * 0.204
      form(
        [
          [4.308, 0.326, u, 0.168, 0.342, rust],
          [4.308, 0.394, u, 0.238, 0.346, navy],
          [4.308, 0.707, u, 0.238, 0.346, steel],
          [4.308, 0.761, u, 0.154, 0.34, steel],
        ],
        6,
      )
      for (let j = 0; j < 5; j++) box(4.196, 0.359, u + 0.044 * (j - 2), 0.026, 0.04, 0.02, gold)
      for (const yy of [0.24, 0.854]) gem(4.278, yy, u + 0.138 * s, 0.086, 0.08, 0.088, gold)
    }
    gBurst(4.16, 0.562, -1.116, 0.38, 0.18, gold, 0.3, 'x', 10)
    g.plate(
      'gy-drum',
      192,
      92,
      (a, w, h) => word(a, '1   3', w * 0.5, h * 0.51, 78, '#ffbd26', '#391529', 4),
      -1.116,
      0.562,
      4.177,
      0.66,
      0.279,
      0,
    )
    for (let j = 0; j < 8; j++) {
      const p = t => [4.497, 0.901 + 0.254 * sin((t * PI) / 8), -1.11 + 0.278 * cos((t * PI) / 8)]
      line(p(j), p(j + 1), 0.038, gold)
    }
    // Shallow warm-lit upper wall shelf behind the lock stocked with 4 tiny colorful puzzle-lock houses (matching 04.png!).
    box(4.62, 1.26, -0.82, 0.34, 0.055, 1.56, copper, 0.015)
    box(4.62, 1.29, -0.82, 0.32, 0.014, 1.52, gold)
    gBurst(4.48, 1.38, -0.82, 0.75, 0.28, gold, 0.26, 'x', 10)
    for (let k = 0; k < 4; k++) {
      const lz = -1.36 + k * 0.36,
        hc = k < 2 ? rose : cobalt,
        tc = k < 2 ? gold : aqua
      box(4.59, 1.46, lz, 0.2, 0.3, 0.28, hc, 0.018)
      box(4.59, 1.64, lz, 0.18, 0.08, 0.24, k < 2 ? copper : navy, 0.014)
      box(4.48, 1.45, lz, 0.02, 0.14, 0.14, ink, 0.01)
      discX(4.466, 1.45, lz, 0.045, tc, 8)
    }
  }

  // ===================================================================================================================
  // 8. ALIEN VISITORS IN people2 (toggles cleanly with People button; aisle & plaque sightlines 100% clear!)
  // ===================================================================================================================
  peopleMode = true
  const lilac = '#d89cf2',
    orchidSkin = '#f4c6ff',
    mulberry = '#8545a8',
    pupil = '#0d1032'
  // Curious lavender alien kid in mustard-gold hooded jacket aiming a glowing cobalt Gyreway controller at the portal!
  {
    const x = -1.514,
      z = 0.019
    drop(x, 0.019, z, 0.41, 0.3, ink, 0.95)
    // Planted indigo trousers & chunky rust-and-gold boots.
    for (const s of S) {
      const u = x + 0.105 * s
      line([u, 0.095, z + s * 0.05], [x + 0.076 * s, 0.39, z], 0.056, navy, 0.085)
      gem(u + 0.014, 0.061, z + s * 0.05, 0.186, 0.112, 0.13, rust, 6)
      gem(u + 0.034, 0.068, z + s * 0.05, 0.176, 0.076, 0.132, gold, 6)
    }
    // Padded mustard-gold hooded jacket with cinched bronze waist belt, hip pouch & folded draped hood!
    form(
      [
        [x, 0.285, z, 0.382, 0.338, cream],
        [x, 0.312, z, 0.406, 0.344, gold],
        [x, 0.478, z, 0.288, 0.246, bronze],
        [x, 0.516, z, 0.294, 0.256, rust],
        [x, 0.542, z, 0.314, 0.278, gold],
        [x, 0.735, z, 0.362, 0.326, '#ff931e'],
        [x, 0.824, z, 0.238, 0.228, gold],
      ],
      8,
    )
    box(x + 0.076, 0.566, z + 0.138, 0.02, 0.372, 0.024, cream)
    // Belt buckle & cute leather satchel pouch on the kid's hip.
    box(x + 0.145, 0.5, z + 0.02, 0.042, 0.056, 0.068, gold, 0.008)
    box(x - 0.11, 0.465, z + 0.145, 0.11, 0.12, 0.075, copper, 0.018)
    box(x - 0.11, 0.515, z + 0.155, 0.11, 0.03, 0.08, gold, 0.01)
    // Sculpted draped mustard hood behind the neck.
    gem(x - 0.124, 0.772, z, 0.322, 0.232, 0.348, gold, 8)
    gem(x - 0.075, 0.792, z, 0.255, 0.165, 0.285, cream, 7)
    line([x, 0.788, z], [x + 0.034, 0.958, z], 0.074, mulberry, 0.054)
    // Broad triangular lilac-lavender alien head tilted eagerly up toward the floating token!
    form(
      [
        [x + 0.058, 0.896, z, 0.174, 0.142, mulberry],
        [x + 0.042, 0.952, z, 0.324, 0.27, lilac],
        [x + 0.01, 1.074, z, 0.482, 0.384, lilac],
        [x - 0.02, 1.176, z, 0.302, 0.276, orchidSkin],
      ],
      8,
    )
    for (const s of S) {
      // Three swept-back fin lobes per side (upper crest, mid ear-fin, lower cheek-fin).
      for (let j = 0; j < 3; j++) {
        line(
          [x - 0.042, 1.125 - 0.062 * j, z + s * (0.08 + 0.015 * j)],
          [x - 0.325 - 0.052 * j, 1.128 - 0.096 * j, z + s * (0.188 - 0.01 * j)],
          0.102 - j * 0.018,
          j === 2 ? mulberry : j === 1 ? lilac : orchidSkin,
          0.008,
          6,
        )
      }
      // Huge expressive side-set almond eyes with dark lashes, icy sclera, deep violet pupil & twin catchlights!
      const u = x + 0.158,
        v = z + s * 0.118
      gem(u, 1.066, v, 0.148, 0.096, 0.112, ink)
      gem(u + 0.008, 1.071, v + 0.022 * s, 0.124, 0.078, 0.098, '#c6f0ff')
      gem(u + 0.039, 1.084, v + 0.044 * s, 0.074, 0.076, 0.076, pupil)
      gem(u + 0.059, 1.106, v + 0.073 * s, 0.02, 0.021, 0.019, ice, 4)
      gem(u + 0.052, 1.072, v + 0.07 * s, 0.011, 0.011, 0.011, '#ffffff', 4)
      // Raised mustard-gold jacket sleeves with cream cuffs & lilac three-fingered hands gripping the controller!
      const elbow = [x + 0.086, 0.575, z + s * 0.2],
        wrist = [x + 0.268, 0.75, z + 0.098 * s]
      line([x + 0.058, 0.735, z + s * 0.11], elbow, 0.086, gold, 0.076, 7)
      line(elbow, wrist, 0.086, gold, 0.052, 7)
      line([x + 0.206, 0.696, z + s * 0.126], wrist, 0.069, cream, 0.06)
      gem(...wrist, 0.102, 0.1, 0.108, lilac)
    }
    // Excited open happy grin!
    gem(x + 0.196, 0.98, z + 0.068, 0.082, 0.052, 0.084, pupil)
    gem(x + 0.206, 0.968, z + 0.072, 0.048, 0.024, 0.052, '#ff78a8')
    // Glowing cobalt-blue Gyreway hand controller aimed straight at the portal + soft radial cyan uplight in people2!
    controller(x + 0.286, 0.78, z + 0.016, 0.11, cobalt, false)
    for (let j = 0; j < 10; j++) {
      const a0 = (tau * j) / 10,
        a1 = (tau * (j + 1)) / 10
      face(
        [
          [x + 0.28, 0.82, z + 0.075],
          [x + 0.28 + 0.18 * cos(a0), 0.82 + 0.18 * sin(a0), z + 0.075],
          [x + 0.28 + 0.18 * cos(a1), 0.82 + 0.18 * sin(a1), z + 0.075],
        ],
        aqua,
        1.1,
        [0.36, 0, 0],
      )
    }
  }
  // Distant coral tripod kid testing the numeral lock & tall ivory-coated attendant holding the glowing puzzle key!
  {
    const joint = (a, b, c, r) => line(a, b, r, c, r * 0.78, 6)
    const coral = '#ff6555',
      x = 4.403,
      z = -0.225,
      y = 0.661
    drop(x, 0.172, z, 0.284, 0.406, ink, 0.96)
    gem(x, y, z, 0.298, 0.332, 0.324, coral, 8)
    for (const i of [-1, 0, 1]) {
      const foot = [x + (i ? 0.067 : -0.094), 0.208, z + i * 0.291],
        knee = [foot[0] - 0.033, 0.399, z + 0.203 * i]
      joint([x, y - 0.035, z], knee, coral, 0.05)
      joint(knee, foot, coral, 0.043)
      gem(...foot, 0.12, 0.066, 0.121, rust)
      const a = x - (i ? 0 : 0.062),
        b = 0.972 + 0.067 * cos(i * 2) - 0.043 * i,
        d = z + 0.204 * i
      line([x, y + 0.056, z], [a, b, d], 0.047, coral, 0.022)
      gem(a, b, d, 0.158, 0.154, 0.232, coral)
      gem(a - 0.066, b, d, 0.086, 0.114, 0.155, cream)
      gem(a - 0.093, b, d - 0.011, 0.058, 0.078, 0.082, pupil)
      gem(a - 0.119, b + 0.016, d - 0.026, 0.02, 0.026, 0.02, ice, 4)
    }
    joint([x, y, z], [x - 0.064, 0.607, z - 0.224], coral, 0.039)
    joint([x - 0.064, 0.607, z - 0.224], [4.275, 0.733, -0.785], coral, 0.033)
    joint([x, y, z], [x - 0.112, 0.812, 0.056], coral, 0.037)
    // Tall ivory-coated long-necked attendant demonstrating the glowing faceted golden puzzle key.
    const a = 4.536,
      b = 0.912
    drop(a, 0.174, b, 0.234, 0.422, ink, 0.95)
    for (const s of S) {
      joint([a, 0.862, b + 0.075 * s], [a, 0.211, b + 0.121 * s], navy, 0.083)
      gem(a - 0.032, 0.21, b + 0.123 * s, 0.186, 0.09, 0.115, ink)
    }
    form(
      [
        [a, 0.372, b, 0.321, 0.561, '#ffe6ce'],
        [a, 0.878, b, 0.28, 0.35, silver],
        [a, 1.118, b, 0.186, 0.235, cream],
        [a, 1.345, b, 0.261, 0.411, '#fff8e2'],
        [a, 1.411, b, 0.177, 0.188, cream],
      ],
      8,
    )
    line([a, 1.396, b], [a - 0.046, 1.731, b - 0.081], 0.075, lilac, 0.053)
    line([a - 0.167, 0.382, b - 0.059], [a - 0.096, 1.106, b], 0.014, coral)
    line([a - 0.096, 1.106, b], [a - 0.137, 1.346, b - 0.124], 0.015, coral)
    form(
      [
        [a - 0.068, 1.637, b - 0.109, 0.188, 0.176, mulberry],
        [a - 0.049, 1.794, b - 0.059, 0.354, 0.52, lilac],
        [a - 0.023, 1.895, b, 0.264, 0.332, orchidSkin],
      ],
      8,
    )
    for (const s of S) {
      gem(a - 0.186, 1.763, b - 0.089 + s * 0.12, 0.092, 0.06, 0.125, ink)
      gem(a - 0.217, 1.775, b - 0.108 + s * 0.12, 0.036, 0.03, 0.062, ice)
      const e = [a - 0.081, 1.072, b + s * 0.207],
        p = [a - 0.247, s < 0 ? 1.318 : 1.003, b - 0.486]
      joint([a, 1.316, b + s * 0.149], e, cream, 0.064)
      joint(e, p, cream, 0.052)
      gem(...p, 0.128, 0.096, 0.098, lilac)
    }
    const kp = i => [4.26, 1.471 + 0.136 * sin((i * tau) / 8), 0.404 + 0.136 * cos((i * tau) / 8)]
    for (let j = 0; j < 8; j++) line(kp(j), kp(j + 1), 0.025, gold)
    line([4.26, 1.358, 0.399], [4.26, 1.113, 0.408], 0.026, gold)
    box(4.257, 1.161, 0.361, 0.066, 0.066, 0.092, gold)
    gem(4.26, 1.47, 0.405, 0.112, 0.168, 0.168, aqua, 5)
    // Radiant golden key-jewel halo (lives in people2 alpha so it hides cleanly with the attendant!).
    for (let j = 0; j < 10; j++) {
      const a0 = (tau * j) / 10,
        a1 = (tau * (j + 1)) / 10
      face(
        [[4.22, 1.47, 0.405], [4.22, 1.47 + 0.28 * sin(a0), 0.405 + 0.28 * cos(a0)], [4.22, 1.47 + 0.28 * sin(a1), 0.405 + 0.28 * cos(a1)]],
        gold,
        1.2,
        [0.58, 0, 0],
      )
    }
  }
  peopleMode = false

  // Mount merged batches: toys42 (opaque, transparent, additive) + people2 (opaque, transparent).
  const meta = [
    [g, 3, false, false, 'Gyreway • stepped gate and choir'],
    [g, 4, true, false, 'Gyreway • glass and light'],
    [g, 3, true, true, 'Gyreway • vortex, cyan tracks and prism glow'],
    [gPeople, 3, false, false, 'Gyreway • alien visitors'],
    [gPeople, 4, true, false, 'Gyreway • visitor shadows and uplight'],
  ]
  batches.forEach(({p, c, i}, layer) => {
    if (!p.length) return
    const [rigTarget, stride, trans, addBlend, label] = meta[layer]
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(c, stride))
    geo.setIndex(i)
    const mat = addBlend
      ? new T.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
          blending: T.AdditiveBlending,
          side: T.DoubleSide,
        })
      : new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: trans, depthWrite: !trans})
    if (trans && !addBlend) mat.forceSinglePass = true
    rigTarget.mesh(geo, mat, 0, 0, 0, 1, 1, 1).name = label
  })
  pool('night2', -33.6, F2 + 0.02, 47.0, 1.8, '#9a5cff', 0.3)
  lamp('night2', -33.6, F2 + 1.5, 47.0, '#8a6cff', 3.5, 5)
}
