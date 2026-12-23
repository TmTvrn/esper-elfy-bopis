// The Relay Works robot bay: the suspended builder, assembly benches, the island playscape and control consoles. Product sheets #371-400.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {thin} from '../../core/thin-mesh.mjs'
import {randomAt} from '../../core/random.mjs'
import {addScaled} from '../../core/points.mjs'
import {canvasMat, star} from '../../props/posed-display-kit.mjs'

const PI = Math.PI
const F0 = ctx.D.levels['0'] + 0.08
const Y3 = new T.Vector3(0, 1, 0)
const Z3 = new T.Vector3(0, 0, 1)

// Relay Works. All dimensions are plan metres. The two pickup arms pivot on
// fittings.mjs's existing carriage. Only the suspended product drops below
// aisle clearance, directly over G1/I. No new walkable or stocked fixtures.
export function buildRelayWorks() {
  const group = ctx.group('toys40')
  const ink = '#181631',
    plum = '#39226d',
    navy = '#263680',
    blue = '#445aff',
    azure = '#76a7ff',
    pink = '#fc2989',
    rose = '#ff81cf',
    gold = '#ffba0d',
    lemon = '#ffec7a',
    lime = '#bbfa33',
    mint = '#22dfdf',
    ice = '#bdfffa',
    red = '#ff5040',
    lilac = '#b99bff',
    snow = '#fff6db',
    amber = '#ff7e1a',
    emerald = '#49d668',
    cobalt = '#2e44b5'
  // Opaque enamel. Share vertices across each facet and bake the overhead
  // highlights, purple undersides and the lift from the glowing magnets.
  const pos = [],
    rgb = [],
    idx = [],
    paint = new Map()
  const gPos = [],
    gRgb = [],
    gIdx = []
  const sPos = [],
    sRgb = [],
    sIdx = []
  const getCol = c => {
    if (!paint.has(c)) paint.set(c, new T.Color(c))
    return paint.get(c)
  }
  const tint = (c, k = 1) => {
    const {r, g, b} = getCol(c)
    return [r * k, g * k, b * (0.18 + 0.82 * k) + 0.026 * Math.max(0, 1 - k)]
  }
  const gTint = (c, k = 1) => {
    const {r, g, b} = getCol(c)
    return [r * k, g * k, b * k]
  }
  function pushPoly(P, R, I, points, col, shade, tf) {
    const o = P.length / 3
    points.forEach(([x, y, z], i) => {
      P.push(x, y, -z)
      R.push(...tf(col, Array.isArray(shade) ? shade[i] : shade))
      if (i > 1) I.push(o, o + i - 1, o + i)
    })
  }
  const face = (points, col, shade = 1) => pushPoly(pos, rgb, idx, points, col, shade, tint)
  const gFace = (points, col, shade = 1) => pushPoly(gPos, gRgb, gIdx, points, col, shade, gTint)
  const sFace = (points, col, shade = 1) => pushPoly(sPos, sRgb, sIdx, points, col, shade, gTint)
  // Soft additive volumetric cone fading smoothly to black at base.
  function gCone(ax, ay, az, rTop, bx, by, bz, rBot, col, segs = 12, topK = 0.85) {
    for (let i = 0; i < segs; i++) {
      const a0 = (2 * PI * i) / segs,
        a1 = (2 * PI * (i + 1)) / segs
      const p0 = [ax + rTop * cos(a0), ay, az + rTop * sin(a0)],
        p1 = [ax + rTop * cos(a1), ay, az + rTop * sin(a1)]
      const q0 = [bx + rBot * cos(a0), by, bz + rBot * sin(a0)],
        q1 = [bx + rBot * cos(a1), by, bz + rBot * sin(a1)]
      gFace([p0, p1, q1, q0], col, [topK, topK, 0, 0])
    }
  }
  // Soft radial additive glow burst facing south (along Z) or flat on Y.
  function gBurst(cx, cy, cz, rx, ry, col, k = 0.9, flat = false, n = 12) {
    for (let i = 0; i < n; i++) {
      const a0 = (2 * PI * i) / n,
        a1 = (2 * PI * (i + 1)) / n
      const p1 = flat ? [cx + rx * cos(a0), cy, cz + ry * sin(a0)] : [cx + rx * cos(a0), cy + ry * sin(a0), cz]
      const p2 = flat ? [cx + rx * cos(a1), cy, cz + ry * sin(a1)] : [cx + rx * cos(a1), cy + ry * sin(a1), cz]
      gFace([[cx, cy, cz], p1, p2], col, [k, 0, 0])
    }
  }
  // Multi-step soft floor contact shadow (3 staggered layers -> penumbra).
  function aoRect(x, z, w, d, pad = 0.42) {
    for (let l = 0; l < 3; l++) {
      const e = pad * (l / 2),
        u = w / 2 + e,
        v = d / 2 + e,
        y = F0 + 0.003 + l * 0.0012
      sFace([[x - u, y, z - v], [x + u, y, z - v], [x + u, y, z + v], [x - u, y, z + v]], ink, 0.9)
    }
  }
  function aoDisc(x, y, z, r, aspect = 1, n = 12) {
    for (let l = 0; l < 2; l++) {
      const rad = r * (1 + l * 0.36),
        yy = y + l * 0.001
      sFace(
        Array.from({length: n}, (_, i) => [x + rad * cos((2 * PI * i) / n), yy, z + rad * aspect * sin((2 * PI * i) / n)]),
        ink,
        0.9,
      )
    }
  }
  // Convex section viewed from the south. The edging catches a narrow
  // bevel highlight, with a different value for every visible side.
  function shell(x, y, z, points, d, c, bevel = 0) {
    const loop = (dz, s) => points.map(([a, b]) => [x + a * s, y + b * s, z + dz])
    const f = loop(-d / 2, 1 - bevel),
      b = loop(d / 2, 1),
      rim = bevel ? loop(-d * 0.35, 1) : f
    const h = Math.max(...points.map(p => Math.abs(p[1])))
    face(
      f,
      c,
      points.map(p => 0.83 + (0.24 * p[1]) / h),
    )
    face(b, c, 0.68)
    for (let i = 0; i < f.length; i++) {
      const j = (i + 1) % f.length,
        dx = f[j][0] - f[i][0],
        dy = f[j][1] - f[i][1],
        q = 0.56 + (-dx * 0.39 + dy * 0.14) / Math.hypot(dx, dy)
      face([rim[i], rim[j], b[j], b[i]], c, q)
      if (bevel) face([f[i], f[j], rim[j], rim[i]], c, 0.56 + 0.74 * q)
    }
  }
  function casework(x, y, z, w, h, d, c, a = 0.18) {
    const u = w / 2,
      v = h / 2,
      m = Math.min(u, v) * a
    shell(x, y, z, [[-u + m, -v], [u - m, -v], [u, -v + m], [u, v - m], [u - m, v], [-u + m, v], [-u, v - m], [-u, -v + m]], d, c, 0.07)
  }
  const cyl = (x, y, z, r, d, c, n = 8) =>
    shell(
      x,
      y,
      z,
      Array.from({length: n}, (_, i) => [r * cos((2 * PI * i) / n), r * sin((2 * PI * i) / n)]),
      d,
      c,
    )
  // Vertical cylinder (paint pots, spray cans, skylight coffers, beacons).
  function cylY(x, y, z, r, h, c, n = 10) {
    const top = [],
      bot = []
    for (let i = 0; i < n; i++) {
      const a = (2 * PI * i) / n
      top.push([x + r * cos(a), y + h / 2, z + r * sin(a)])
      bot.push([x + r * cos(a), y - h / 2, z + r * sin(a)])
    }
    face(top, c, 1.1)
    face(bot, c, 0.55)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        q = 0.66 + 0.36 * cos((2 * PI * i) / n - 0.65)
      face([bot[i], bot[j], top[j], top[i]], c, q)
    }
  }

  function strut(a, b, w, d, c, caps = true) {
    const axis = new T.Vector3(...addScaled(b, a, -1)).normalize()
    const u = axis.clone().cross(Math.abs(axis.z) > 0.97 ? Y3 : Z3).normalize(),
      v = u.clone().cross(axis)
    const end = p =>
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => addScaled(addScaled(p, u.toArray(), (i * w) / 2), v.toArray(), (j * d) / 2))
    const f = end(a),
      g = end(b)
    if (caps) {
      face(f, c, 0.71)
      face(g, c, 0.86)
    }
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      face([f[i], f[j], g[j], g[i]], c, [0.92, 0.42, 0.68, 1.08][i])
    }
  }
  const box = (x, y, z, w, h, d, c) => strut([x - w / 2, y, z], [x + w / 2, y, z], h, d, c)
  const path = (p, w, d, c) => p.slice(1).forEach((q, i) => strut(p[i], q, w, d, c, false))
  const disc = (x, y, z, r, c, aspect = 1, n = 10) =>
    face(
      Array.from({length: n}, (_, i) => [x + r * cos((2 * PI * i) / n), y, z + r * aspect * sin((2 * PI * i) / n)]),
      c,
    )
  const pivot = (x, y, z, r, c) => {
    const n = r > 0.19 ? 12 : 8
    cyl(x, y, z, r, 0.135, ink, n)
    cyl(x, y, z - 0.082, r * 0.8, 0.056, c, n)
    cyl(x, y, z - 0.118, r * 0.45, 0.028, plum, 6)
    cyl(x, y, z - 0.138, r * 0.27, 0.02, ice, 6)
  }
  // Sculpted hydraulic joint collar with stepped flange & perimeter rivets.
  function collar(x, y, z, r, c, accent) {
    cyl(x, y, z, r * 1.16, 0.15, ink, 12)
    cyl(x, y, z - 0.085, r * 0.96, 0.065, c, 12)
    cyl(x, y, z - 0.124, r * 0.72, 0.042, accent, 10)
    cyl(x, y, z - 0.152, r * 0.38, 0.026, navy, 8)
    cyl(x, y, z - 0.17, r * 0.2, 0.02, snow, 6)
    for (let i = 0; i < 6; i++) {
      const a = (2 * PI * i) / 6 + 0.26
      cyl(x + r * 0.84 * cos(a), y + r * 0.84 * sin(a), z - 0.126, 0.022, 0.024, snow, 6)
    }
  }
  // Extruded toothed mechanical gear facing south.
  function gear3d(x, y, z, rOut, rIn, teeth, d, col, rimCol = amber) {
    cyl(x, y, z, rIn, d, col, 14)
    cyl(x, y, z - d * 0.52, rIn * 0.72, d * 0.32, rimCol, 12)
    for (let i = 0; i < teeth; i++) {
      const a = (2 * PI * i) / teeth
      strut(
        [x + rIn * 0.82 * cos(a), y + rIn * 0.82 * sin(a), z],
        [x + rOut * cos(a), y + rOut * sin(a), z],
        (rOut - rIn) * 1.08,
        d * 0.92,
        col,
      )
    }
  }
  // Snap-fit plastic model-kit sprue frame (rectangular runner + molded parts).
  function sprue(x, y, z, w, h, col, east = true) {
    const t = 0.018,
      d = 0.016
    if (east) {
      box(x, y + h / 2, z, d, t, w, col)
      box(x, y - h / 2, z, d, t, w, col)
      box(x, y, z - w / 2, d, h, t, col)
      box(x, y, z + w / 2, d, h, t, col)
      box(x, y, z, d, t * 0.85, w, col)
      box(x, y, z, d, h, t * 0.85, col)
      for (const dz of [-0.26, 0.26])
        for (const dy of [-0.24, 0.24]) box(x + 0.006, y + h * dy, z + w * dz, d * 1.3, h * 0.24, w * 0.24, col)
    } else {
      box(x, y + h / 2, z, w, t, d, col)
      box(x, y - h / 2, z, w, t, d, col)
      box(x - w / 2, y, z, t, h, d, col)
      box(x + w / 2, y, z, t, h, d, col)
      box(x, y, z, w, t * 0.85, d, col)
      box(x, y, z, t * 0.85, h, d, col)
      for (const dx of [-0.26, 0.26])
        for (const dy of [-0.24, 0.24]) cyl(x + w * dx, y + h * dy, z - 0.006, Math.min(w, h) * 0.14, d * 1.3, col, 6)
    }
  }
  // Miniature paint pot / spray can on shelf or workbench.
  function paintPot(x, y, z, r, h, bodyCol, capCol) {
    cylY(x, y + h * 0.42, z, r, h * 0.84, bodyCol, 8)
    cylY(x, y + h * 0.88, z, r * 0.78, h * 0.14, snow, 8)
    cylY(x, y + h * 0.98, z, r * 0.88, h * 0.14, capCol, 8)
  }

  // ==========================================================================
  // 1. SUSPENDED HERO BUILDER, RIVETED GANTRY, HYDRAULIC ARMS & SPLIT ROVER
  // ==========================================================================
  // Cross-gantry crane bridge with glowing amber rail strip & hoist rings.
  box(-12, 5.15, 74.92, 9.8, 0.22, 0.36, cobalt)
  box(-12, 5.025, 74.82, 9.7, 0.052, 0.11, amber)
  box(-12, 5.012, 74.76, 9.6, 0.024, 0.04, lemon)
  for (const hx of [-15.4, -14.3, -9.7, -8.6]) {
    box(hx, 5.06, 74.74, 0.2, 0.16, 0.18, navy)
    cyl(hx, 4.91, 74.74, 0.085, 0.045, gold, 10)
    cyl(hx, 4.91, 74.71, 0.045, 0.052, ink, 8)
  }
  // Expressive builder visor cowl, glowing angled cyan eyes & magenta under-glow.
  // Project the display beyond the chest so the low approach can see both eyes.
  casework(-12, 4.58, 74.17, 1.86, 0.71, 0.44, red, 0.3)
  casework(-12, 4.58, 73.93, 1.74, 0.625, 0.14, navy, 0.35)
  casework(-12, 4.58, 73.855, 1.55, 0.484, 0.05, ink, 0.42)
  for (const s of [-1, 1]) {
    for (const y of [4.42, 4.74]) cyl(-12 + s * 0.782, y, 73.837, 0.038, 0.052, gold, 6)
    // Each stepped cyan lens is recessed under a black brow.
    const eye = (u, v, z) => [-12 + s * u, v, z]
    face([eye(0.125, 4.445, 73.82), eye(0.58, 4.466, 73.82), eye(0.56, 4.71, 73.82), eye(0.147, 4.625, 73.82)], mint, 1.18)
    face([eye(0.207, 4.487, 73.81), eye(0.444, 4.5, 73.81), eye(0.435, 4.634, 73.81), eye(0.219, 4.59, 73.81)], ice, 1.1)
    strut(eye(0.104, 4.646, 73.79), eye(0.6, 4.737, 73.79), 0.063, 0.055, ink)
    gBurst(-12 + s * 0.34, 4.55, 73.77, 0.34, 0.22, mint, 0.39)
    // Layered chest cheek plates with diagonal gold hazard vents
    casework(-12 + s * 0.92, 4.16, 74.4, 0.52, 0.52, 0.18, snow, 0.24)
    box(-12 + s * 0.52, 3.8, 74.66, 0.52, 0.055, 0.18, s < 0 ? mint : pink)
  }
  // Bright magenta under-chassis thruster bar + soft pink bounce onto rover
  box(-12, 3.77, 74.68, 1.44, 0.065, 0.24, pink)
  box(-12, 3.745, 74.66, 1.18, 0.028, 0.16, rose)
  gBurst(-12, 3.7, 74.65, 0.95, 0.35, pink, 0.45, true)
  // Enhance the existing chest cog (-11.47, 3.87, 74.02) into a sculpted 10-tooth hero emblem.
  gear3d(-11.47, 3.87, 73.95, 0.44, 0.3, 10, 0.11, gold, amber)
  cyl(-11.47, 3.87, 73.88, 0.21, 0.05, ink, 12)
  cyl(-11.47, 3.87, 73.85, 0.13, 0.04, lemon, 10)
  for (let i = 0; i < 6; i++) {
    const a = (2 * PI * i) / 6
    cyl(-11.47 + 0.24 * cos(a), 3.87 + 0.24 * sin(a), 73.88, 0.028, 0.03, snow, 6)
  }

  // Twin tracks with riveted twin-wheel bogies, coiled umbilicals & articulated hydraulic arms.
  for (const s of [-1, 1]) {
    const x = -12 + s * 1.58
    box(x, 5.176, 76.04, 0.28, 0.2, 8.6, navy)
    box(x, 5.066, 76.04, 0.072, 0.036, 8.6, amber)
    box(x, 5.048, 76.04, 0.032, 0.018, 8.6, lemon)
    // Riveted hoist carriage housing & twin flanged roller wheels
    casework(x, 4.96, 74.95, 0.98, 0.26, 0.58, blue, 0.22)
    box(x, 4.96, 74.65, 0.88, 0.06, 0.04, azure)
    for (const j of [-1, 1]) {
      pivot(x + 0.27 * j, 5.03, 74.64, 0.185, gold)
      cyl(x + 0.27 * j, 5.03, 74.54, 0.19, 0.03, ink, 12)
      cyl(x + 0.27 * j, 5.03, 74.51, 0.14, 0.032, gold, 12)
      cyl(x + 0.27 * j, 5.03, 74.48, 0.065, 0.028, snow, 8)
      // Riveted hoist rings along track ahead/behind carriage
      box(x, 5.05, 74.95 + j * 1.65, 0.2, 0.14, 0.22, blue)
      cyl(x, 4.9, 74.95 + j * 1.65, 0.085, 0.042, gold, 10)
      cyl(x, 4.9, 74.92 + j * 1.65, 0.046, 0.048, ink, 8)
    }
    // Red armored shoulder pod with gold hazard chevrons & chrome hydraulic neck collar
    casework(x, 4.365, 74.78, 1.28, 0.68, 0.8, red, 0.26)
    box(x, 4.69, 74.78, 1.08, 0.07, 0.68, amber)
    for (let k = 0; k < 2; k++) strut([x - 0.27 + k * 0.27, 4.33, 74.36], [x - 0.04 + k * 0.27, 4.61, 74.36], 0.14, 0.035, gold)
    box(x, 4.07, 74.35, 1.08, 0.09, 0.07, navy)
    for (const j of [-1, 1]) cyl(x + j * 0.46, 4.07, 74.3, 0.028, 0.024, snow, 6)
    // Coiled yellow power umbilical curving from ceiling down to shoulder drum
    const coil = []
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        ang = i * 1.65
      const bx = x + s * (0.85 + 1.15 * t),
        by = 4.12 + 1.06 * t - 0.42 * sin(PI * t),
        bz = 74.45 + 0.55 * t
      coil.push([bx + 0.075 * cos(ang), by + 0.075 * sin(ang), bz + 0.055 * cos(ang)])
    }
    path(coil, 0.055, 0.055, gold)
    // Oversized rotary shoulder drum with radial spokes & perimeter rivets
    const px = -12 + 2.14 * s
    cyl(px, 3.98, 74.24, 0.38, 0.18, ink, 16)
    cyl(px, 3.98, 74.14, 0.32, 0.075, gold, 16)
    cyl(px, 3.98, 74.09, 0.24, 0.04, amber, 14)
    cyl(px, 3.98, 74.06, 0.11, 0.036, lemon, 8)
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * PI) / 3 + 0.35 * s
      strut([px, 3.98, 74.06], [px + 0.26 * cos(a), 3.98 + 0.26 * sin(a), 74.06], 0.028, 0.022, snow)
    }
    for (let k = 0; k < 8; k++) {
      const a = (k * 2 * PI) / 8
      cyl(px + 0.345 * cos(a), 3.98 + 0.345 * sin(a), 74.14, 0.024, 0.026, snow, 6)
    }
    // Hydraulic bicep + side actuator piston (ink barrel + chrome rod)
    const elbow = [px + 0.38 * s, 3.72, 74.66],
      wrist = [-12.72 + 1.94 * s, 3.4, 75.76]
    strut([px, 3.9, 74.46], elbow, 0.37, 0.32, cobalt)
    const pA = [px + 0.08 * s, 4.16, 74.38],
      pMid = addScaled(pA, addScaled(elbow, pA, -1), 0.58),
      pB = [elbow[0] - 0.04 * s, elbow[1] + 0.24, elbow[2] - 0.12]
    strut(pA, pMid, 0.085, 0.085, ink)
    strut(pMid, pB, 0.048, 0.048, ice)
    // Triangulated yellow lifting truss forearm with X-bracing & forearm hydraulic ram
    const A = addScaled(elbow, [-0.11 * s, 0.195, -0.185]),
      B = addScaled(elbow, [0.11 * s, -0.195, 0.185])
    const C = addScaled(wrist, [-0.095 * s, 0.145, -0.155]),
      D = addScaled(wrist, [0.095 * s, -0.145, 0.155])
    for (const [a, b] of [[A, B], [A, C], [B, D], [C, D], [A, D], [B, C]])
      strut(a, b, 0.108, 0.112, gold)
    for (const [a, b] of [[A, C], [B, D]])
      strut(addScaled(a, [0, 0.028, -0.062]), addScaled(b, [0, 0.028, -0.062]), 0.032, 0.016, lemon)
    // Forearm hydraulic piston cylinder flanking the truss
    const rA = addScaled(A, [0.14 * s, 0.08, -0.04]),
      rB = addScaled(C, [0.1 * s, 0.06, -0.04]),
      rM = addScaled(rA, addScaled(rB, rA, -1), 0.55)
    strut(rA, rM, 0.082, 0.082, navy)
    strut(rM, rB, 0.046, 0.046, snow)
    // Stepped hydraulic joint collars at elbow and wrist
    collar(...elbow, 0.215, gold, s < 0 ? azure : pink)
    collar(...wrist, 0.185, gold, s < 0 ? mint : rose)
    // Ribbed flexible pink hydraulic conduit hose with gold & navy rings
    const hose = []
    for (let i = 0; i <= 13; i++) {
      const t = i / 13,
        w = sin(t * PI)
      hose.push([px + s * (0.22 + 0.72 * w) + t * (wrist[0] - px - 0.22 * s), 4.1 - 0.7 * t - 0.22 * w, 74.46 + 1.3 * t])
    }
    path(hose, 0.062, 0.06, pink)
    for (let i = 1; i < hose.length; i += 2)
      strut(hose[i], addScaled(hose[i], addScaled(hose[i - 1], hose[i], -1), 0.42), 0.088, 0.088, i % 4 === 1 ? gold : ink)
    // Stage-sized open U-clamp magnetic grippers with glowing tool tips
    const k = s < 0 ? blue : pink,
      X = a => -12.72 + a * s,
      rz = 75.86
    strut(wrist, [X(1.74), 3.18, rz], 0.26, 0.28, plum)
    casework(X(1.69), 3.16, rz, 0.29, 0.74, 0.44, k, 0.38)
    box(X(1.84), 3.16, rz, 0.045, 0.42, 0.26, s < 0 ? mint : lemon)
    for (const j of [-1, 1]) {
      const y = 3.16 + j * 0.262
      casework(X(1.44), y, rz, 0.56, 0.22, 0.43, k, 0.34)
      box(X(1.16), y, rz, 0.13, 0.195, 0.41, amber)
      box(X(1.09), y, rz, 0.05, 0.168, 0.38, lemon)
      box(X(1.06), y, rz, 0.02, 0.13, 0.34, snow)
      gBurst(X(1.05), y, rz - 0.2, 0.26, 0.22, lemon, 0.55)
    }
    // Stage-sized controller-shaped split rover halves (strictly over G1/I!)
    casework(X(0.59), 3.16, rz, 1.02, 0.59, 0.52, k, 0.42)
    casework(X(0.61), 2.96, rz, 0.98, 0.23, 0.53, s < 0 ? navy : '#9f1d5e', 0.42)
    // Roof highlight ridge & twin glowing headlamps
    box(X(0.52), 3.465, rz, 0.44, 0.048, 0.34, s < 0 ? azure : rose)
    box(X(1.1), 3.21, rz - 0.12, 0.04, 0.09, 0.12, lemon)
    box(X(1.1), 3.21, rz + 0.12, 0.04, 0.09, 0.12, lemon)
    for (const j of [-1, 1]) {
      const z = rz + j * 0.285
      if (s < 0) {
        // Oversized lime D-pad in dark recess bezel
        box(X(0.48), 3.18, z - j * 0.018, 0.4, 0.14, 0.05, ink)
        box(X(0.48), 3.18, z - j * 0.018, 0.14, 0.36, 0.05, ink)
        box(X(0.48), 3.18, z, 0.36, 0.108, 0.075, lime)
        box(X(0.48), 3.18, z, 0.118, 0.33, 0.078, lime)
        box(X(0.48), 3.18, z + j * 0.042, 0.08, 0.08, 0.018, lemon)
      } else {
        // Oversized gold ABXY dome buttons in dark socket rings
        for (let n = 0; n < 4; n++) {
          const bx = X(0.47 + 0.142 * cos((n * PI) / 2)),
            by = 3.18 + 0.142 * sin((n * PI) / 2)
          cyl(bx, by, z - j * 0.01, 0.086, 0.048, ink, 10)
          cyl(bx, by, z + j * 0.012, 0.07, 0.076, [gold, rose, mint, azure][n], 10)
          cyl(bx - 0.012, by + 0.018, z + j * 0.052, 0.022, 0.02, snow, 8)
        }
      }
      // Chunky treaded off-road rover wheels (8 outer tread lugs + gold hub)
      const wx = X(0.86),
        wy = 2.94
      cyl(wx, wy, z, 0.245, 0.135, ink, 14)
      for (let t = 0; t < 8; t++) {
        const a = (2 * PI * t) / 8
        strut([wx + 0.21 * cos(a), wy + 0.21 * sin(a), z], [wx + 0.265 * cos(a), wy + 0.265 * sin(a), z], 0.078, 0.13, ink)
      }
      cyl(wx, wy, z + j * 0.074, 0.175, 0.032, plum, 12)
      cyl(wx, wy, z + j * 0.102, 0.12, 0.04, gold, 10)
      cyl(wx, wy, z + j * 0.128, 0.055, 0.02, lemon, 6)
      // Interlocking magnetic snap-core dovetail teeth at center seam
      box(X(0.11), 3.16 + j * 0.12, rz, 0.09, 0.12, 0.44, amber)
      box(X(0.038), 3.16 + j * 0.12, rz, 0.065, 0.072, 0.35, lemon)
    }
  }
  // Blazing magnetic snap-core seam & comic spark bursts above & below!
  box(-12.72, 3.16, 75.6, 0.028, 0.44, 0.07, snow)
  box(-12.72, 3.16, 75.64, 0.065, 0.38, 0.05, lemon)
  gBurst(-12.72, 3.16, 75.56, 0.58, 0.52, lemon, 0.78)
  gBurst(-12.72, 3.16, 75.54, 0.3, 0.3, snow, 0.92)
  for (let i = -2; i <= 2; i++) {
    const x = -12.72 + i * 0.065,
      s = i * 0.105
    face(
      [
        [x - 0.018, 3.53, 75.62],
        [x + 0.018, 3.53, 75.62],
        [x + s + 0.045, 3.77 - 0.04 * Math.abs(i), 75.62],
        [x + s - 0.045, 3.77 - 0.04 * Math.abs(i), 75.62],
      ],
      i === 0 ? snow : lemon,
    )
  }
  for (let i = -1; i <= 1; i++) {
    const x = -12.72 + i * 0.075
    face([[x - 0.016, 2.8, 75.62], [x + 0.016, 2.8, 75.62], [x + i * 0.07 + 0.03, 2.67, 75.62], [x + i * 0.07 - 0.03, 2.67, 75.62]], lemon)
  }

  // ==========================================================================
  // 2. OVERHEAD INDUSTRIAL SKYLIGHTS, CEILING RIBS & POWER DROPS
  // ==========================================================================
  const rib = '#3542aa'
  for (const z of [72.62, 78.85, 80.76]) {
    box(-12, 5.19, z, 15.57, 0.198, 0.265, rib)
    for (const s of [-1, 1]) {
      const x = -12 + s * 6.9
      strut([x - s * 1.26, 5.188, z], [x + s * 0.68, 4.47, z], 0.186, 0.225, blue)
    }
  }
  // Six prominent recessed circular industrial skylight bays right in view!
  for (const [lx, lz, rad] of [
    [-16.2, 73.1, 0.6],
    [-12.0, 72.9, 0.64],
    [-8.4, 73.2, 0.58],
    [-16.4, 78.5, 0.58],
    [-12.0, 78.7, 0.62],
    [-7.5, 78.6, 0.56],
  ]) {
    cylY(lx, 5.2, lz, rad, 0.14, ink, 14)
    cylY(lx, 5.14, lz, rad * 0.82, 0.06, navy, 14)
    disc(lx, 5.105, lz, rad * 0.72, gold, 1, 14)
    disc(lx, 5.098, lz, rad * 0.54, amber, 1, 14)
    disc(lx, 5.09, lz, rad * 0.35, snow, 1, 12)
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.4
      cylY(lx + rad * 0.89 * cos(a), 5.125, lz + rad * 0.89 * sin(a), 0.032, 0.03, gold, 6)
    }
    gBurst(lx, 5.07, lz, rad * 1.45, rad * 1.45, amber, 0.52, true)
    gCone(lx, 5.06, lz, rad * 0.56, lx, 2.45, lz, rad * 2.25, gold, 12, 0.34)
  }
  // Overhead sweeping power drop cables
  for (const s of [-1, 1]) {
    const lead = []
    for (let i = 0; i <= 12; i++) {
      const t = i / 12
      lead.push([-12 + s * (2.64 + 4.84 * t), 5.1 - 0.554 * sin(PI * t), 74.53 + 0.77 * sin(PI * t)])
    }
    path(lead, 0.076, 0.072, ink)
    path(
      lead.map(([x, y, z]) => [x, y - 0.052, z - 0.06]),
      0.038,
      0.036,
      s < 0 ? mint : pink,
    )
    for (const i of [2, 6, 10]) box(...lead[i], 0.135, 0.185, 0.235, gold)
  }
  // West wall overhead monorail with hanging striped chassis shells
  box(-19.51, 4.24, 76, 0.26, 0.22, 10.55, navy)
  box(-19.37, 4.235, 76, 0.032, 0.052, 10.545, mint)
  for (let i = 0; i < 9; i++) {
    const z = 71.57 + i * 1.103
    box(-19.51, 4.081, z, 0.275, 0.15, 0.16, gold)
    box(-19.51, 3.907, z, 0.042, 0.244, 0.044, lilac)
    box(-19.51, 3.788, z + 0.061, 0.045, 0.042, 0.16, lilac)
    if (i === 2 || i === 7) continue
    const c = i % 2 ? pink : blue
    box(-19.51, 3.608, z, 0.37, 0.28, 0.64, c)
    for (const j of [-1, 1]) {
      box(-19.51, 3.49, z + 0.286 * j, 0.38, 0.18, 0.15, c)
      strut([-19.31, 3.54, z + j * 0.095 - 0.06], [-19.31, 3.7, z + j * 0.095 + 0.06], 0.065, 0.048, gold)
    }
    box(-19.31, 3.62, z, 0.024, 0.065, 0.14, lemon)
  }

  // ==========================================================================
  // 3. REAR ASSEMBLY CONVEYOR, TOOL RACK, CHUTE & GAME NIGHT DEPTH PORTAL
  // ==========================================================================
  // Keep G1/W's two built mecha samples (-15.6, -8.4), center mark (-12.0) & PHASE CORE (-6.2, 80.1) clear!
  box(-12, 3.427, 81.343, 10.2, 0.18, 0.28, navy)
  box(-12, 3.385, 81.185, 10.0, 0.042, 0.05, amber)
  box(-12, 3.368, 81.175, 9.9, 0.018, 0.025, lemon)
  const line = [-14.41, -13.42, -10.65, -9.61]
  for (const x of [-13.91, -10.13]) {
    box(x, 2.22, 81.284, 2.6, 0.085, 0.47, plum)
    for (const j of [-1, 1]) {
      box(x, 2.26, 81.284 + 0.202 * j, 2.56, 0.052, 0.052, amber)
      const u = x + 1.184 * j
      path([[u, 2.267, 81.12], [u, 2.87, 81.12], [u - 0.2 * j, 3.213, 81.35], [u - 0.2 * j, 3.382, 81.35]], 0.14, 0.17, blue)
      for (let n = 0; n < 3; n++) box(u, 2.58 + n * 0.118, 81.025, 0.145, 0.052, 0.038, gold)
    }
    for (let i = 0; i < 11; i++) cyl(x - 1.148 + 0.23 * i, 2.219, 81.04, 0.06, 0.055, i % 2 ? gold : amber, 6)
  }
  line.forEach((x, i) => {
    box(x, 2.411, 81.276, 0.66, 0.126, 0.295, plum)
    for (const s of [-1, 1]) {
      cyl(x + s * 0.221, 2.365, 81.123, 0.1, 0.082, ink, 10)
      cyl(x + s * 0.221, 2.365, 81.072, 0.058, 0.026, gold, 6)
    }
    if (i > 0) casework(x, 2.532, 81.275, 0.545, 0.22, 0.275, i === 1 ? mint : pink, 0.46)
    if (i >= 2) {
      box(x, 2.555, 81.122, 0.34, 0.108, 0.042, ink)
      for (const j of [-1, 1]) box(x + 0.086 * j, 2.555, 81.095, 0.05, 0.064, 0.025, ice)
    }
    if (i === 1) {
      // Articulated yellow inspection magnifying lens over belt
      strut([x - 0.24, 3.412, 81.31], [x - 0.113, 2.95, 81.23], 0.068, 0.08, gold)
      pivot(x - 0.064, 2.869, 81.17, 0.165, mint)
      cyl(x - 0.064, 2.869, 81.13, 0.11, 0.025, ice, 10)
      gBurst(x - 0.064, 2.869, 81.11, 0.22, 0.22, ice, 0.45)
    }
    if (i === 3) {
      // Mini overhead assembly claw lowering a rover into a golden kit carton
      box(x, 2.382, 81.081, 0.71, 0.215, 0.088, gold)
      box(x, 3.228, 81.275, 0.145, 0.29, 0.15, lilac)
      for (const s of [-1, 1]) {
        path([[x, 3.103, 81.275], [x + s * 0.35, 2.922, 81.267], [x + s * 0.294, 2.623, 81.273]], 0.082, 0.09, gold)
        pivot(x + 0.35 * s, 2.918, 81.232, 0.088, red)
        strut([x + s * 0.317, 2.471, 81.08], [x + s * 0.472, 2.614, 81.08], 0.056, 0.068, lemon)
      }
    }
  })
  // Neat rear pegboard tool & paint-pot rack east of the -8.4 sample, safely behind/above PHASE CORE!
  box(-7.32, 2.78, 81.48, 0.96, 0.84, 0.08, navy)
  box(-7.32, 2.4, 81.36, 0.96, 0.05, 0.24, blue)
  for (let i = 0; i < 5; i++) {
    const tx = -7.68 + i * 0.18
    box(tx, 2.9, 81.4, 0.032, 0.3, 0.032, ice)
    box(tx, 3.04, 81.4, 0.065, 0.14, 0.065, [gold, pink, mint, red, lime][i])
    paintPot(tx, 2.425, 81.34, 0.045, 0.13, [mint, pink, gold, azure, red][i], [snow, gold, ink, lemon, snow][i])
  }
  // Inclined overhead blue/orange delivery chute on far-right north wall (y 2.65..3.55, z 81.44, clear of PHASE CORE!)
  strut([-6.55, 2.68, 81.44], [-5.15, 3.48, 81.44], 0.12, 0.38, blue)
  strut([-6.55, 2.76, 81.32], [-5.15, 3.56, 81.32], 0.05, 0.06, amber)
  for (let k = 0; k < 2; k++) {
    const cx = -6.18 + k * 0.62,
      cy = 2.98 + k * 0.35
    casework(cx, cy, 81.38, 0.36, 0.24, 0.26, k ? gold : pink, 0.22)
    box(cx, cy + 0.03, 81.24, 0.24, 0.1, 0.03, navy)
  }
  // Mid-distance Game Night depth portal arch & warm purple/gold transition glow (x = -4.15, y >= 4.52!)
  box(-4.15, 4.9, 76.8, 0.28, 0.64, 9.6, '#4b2373')
  box(-4.3, 4.6, 76.8, 0.05, 0.09, 9.5, gold)
  box(-4.3, 5.16, 76.8, 0.05, 0.07, 9.5, '#e070d4')
  for (let i = 0; i < 6; i++) {
    const gz = 72.6 + i * 1.65
    face([[-4.31, 4.73, gz], [-4.31, 4.88, gz + 0.15], [-4.31, 5.03, gz], [-4.31, 4.88, gz - 0.15]], i % 2 ? gold : '#e070d4', 1.15)
  }
  gCone(-4.4, 4.55, 78.8, 0.45, -4.4, 2.1, 78.8, 1.85, '#d880c8', 10, 0.26)
  gBurst(-5.2, 4.15, 81.1, 1.6, 0.85, '#d880c8', 0.28)

  // ==========================================================================
  // 4. LEFT SIDE KIT BENCHES: BESPOKE MINI ROBOTS, SPRUE FRAMES & PAINT POTS
  // ==========================================================================
  for (let i = 0; i < 3; i++) {
    const z = 73.1 + i * 2.785
    box(-19.805, 2.196, z, 0.137, 1.977, 2.538, plum)
    box(-19.64, 1.544, z, 0.46, 0.125, 2.577, azure)
    box(-19.41, 1.544, z, 0.03, 0.05, 2.58, gold)
    box(-19.693, 1.277, z - 0.575, 0.235, 0.414, 0.995, red)
    for (let j = -1; j <= 1; j++) box(-19.56, 1.28 + 0.121 * j, z - 0.575, 0.041, 0.029, 0.535, snow)
    for (const h of [2.172, 2.868]) box(-19.71, h, z, 0.123, 0.063, 2.4, rib)
    if (i === 0) {
      // Bay 0 south half: Framed Exploded-Robot Blueprint Schematic (fits cleanly between y 2.17..2.87)
      box(-19.72, 2.52, z - 0.56, 0.06, 0.64, 1.16, red)
      box(-19.69, 2.52, z - 0.56, 0.04, 0.58, 1.1, navy)
      sprue(-19.66, 2.52, z + 0.38, 0.4, 0.42, lime, true)
      sprue(-19.66, 2.52, z + 0.88, 0.4, 0.42, gold, true)
    } else {
      // Bays 1-2: Screwdriver rack + colorful snap-fit sprue frames on upper pegboard!
      for (let j = 0; j < 5; j++) {
        const u = z - 1.02 + 0.18 * j
        box(-19.617, 2.495, u, 0.053, 0.44, 0.054, azure)
        box(-19.617, 2.62, u, 0.098, 0.23, 0.11, [pink, gold, mint, red, lime][(i + j) % 5])
      }
      sprue(-19.66, 2.52, z + 0.32, 0.44, 0.42, [lime, pink, mint][i], true)
      sprue(-19.66, 2.52, z + 0.86, 0.44, 0.42, [gold, azure, rose][i], true)
    }
    // Paint pots & spray cans lined cleanly along middle shelf & bench front
    for (let p = 0; p < 6; p++) {
      const pz = z - 1.02 + p * 0.185
      paintPot(-19.58, 2.205, pz, 0.048, 0.18, [mint, pink, gold, red, lilac, azure][(i + p) % 6], [snow, ink, gold, snow, lemon, ink][p])
    }
    for (let p = 0; p < 4; p++) {
      const pz = z - 0.96 + p * 0.19
      paintPot(-19.53, 1.608, pz, 0.055, 0.15, [gold, pink, mint, blue][(i + p) % 4], [ink, snow, gold, lemon][p])
    }
    // Bespoke miniature model-kit robot perched on each workbench!
    const rz = z + 0.58
    cylY(-19.5, 1.622, rz, 0.24, 0.032, ink, 10)
    if (i === 0) {
      // Bench 1: Cobalt & gold bipedal Striker-Mini on swivel turntable
      for (const s of [-1, 1]) {
        box(-19.49, 1.72, rz + s * 0.09, 0.1, 0.16, 0.075, navy)
        box(-19.47, 1.66, rz + s * 0.09, 0.14, 0.05, 0.085, gold)
        box(-19.48, 1.9, rz + s * 0.19, 0.08, 0.18, 0.075, gold)
      }
      box(-19.49, 1.9, rz, 0.18, 0.22, 0.24, blue)
      box(-19.39, 1.9, rz, 0.03, 0.1, 0.14, gold)
      box(-19.49, 2.08, rz, 0.16, 0.14, 0.18, azure)
      box(-19.4, 2.09, rz, 0.03, 0.06, 0.14, ink)
      box(-19.38, 2.09, rz, 0.02, 0.035, 0.1, mint)
    } else if (i === 1) {
      // Bench 2: Pink & mint mini rover chassis under articulated caliper/magnifier
      box(-19.5, 1.72, rz, 0.26, 0.12, 0.38, pink)
      box(-19.5, 1.81, rz, 0.2, 0.09, 0.22, mint)
      box(-19.39, 1.81, rz, 0.03, 0.05, 0.14, ink)
      for (const s of [-1, 1]) for (const k of [-1, 1]) cylY(-19.5 + k * 0.13, 1.68, rz + s * 0.13, 0.065, 0.06, ink, 8)
      path([[-19.64, 1.61, rz - 0.24], [-19.55, 1.96, rz - 0.3], [-19.44, 2.08, rz - 0.06]], 0.04, 0.04, gold)
      cylY(-19.43, 2.06, rz - 0.04, 0.11, 0.025, ice, 10)
    } else {
      // Bench 3: Gold & lilac quad-walker mini beside spare sprue frame
      for (const s of [-1, 1]) for (const k of [-1, 1]) strut([-19.5, 1.84, rz], [-19.5 + k * 0.14, 1.64, rz + s * 0.16], 0.038, 0.038, ink)
      box(-19.5, 1.9, rz, 0.22, 0.18, 0.26, gold)
      box(-19.38, 1.91, rz, 0.03, 0.1, 0.18, ink)
      box(-19.36, 1.91, rz, 0.02, 0.05, 0.11, lemon)
      sprue(-19.55, 1.78, rz - 0.34, 0.26, 0.28, pink, true)
    }
    // Articulated yellow bench lamp + glowing bulb + warm task-lamp light cone
    strut([-19.731, 3.052, z], [-19.254, 3.238, z], 0.068, 0.081, lilac)
    box(-19.26, 3.19, z, 0.35, 0.115, 0.88, gold)
    box(-19.26, 3.118, z, 0.28, 0.036, 0.74, snow)
    gCone(-19.26, 3.1, z, 0.26, -19.38, 1.62, z, 0.95, gold, 10, 0.36)
  }

  // ==========================================================================
  // 5. MIDGROUND ISLAND (G1/I): PLAYSCAPE DIORAMA, MINI ROBOTS & SHELF GLOW
  // ==========================================================================
  box(-12, 1.65, 76, 5.998, 0.067, 0.893, plum)
  box(-12, 1.689, 76, 5.955, 0.022, 0.858, '#6650c7')
  for (const s of [-1, 1]) {
    box(-12 + s * 1.49, 1.65, 75.558, 2.895, 0.038, 0.018, s < 0 ? rose : mint)
    box(-12 + s * 1.49, 1.65, 76.442, 2.895, 0.038, 0.018, s < 0 ? rose : mint)
    box(-12 + s * 2.959, 0.888, 76, 0.068, 1.464, 0.866, navy)
    box(-12 + s * 2.998, 1.22, 76, 0.025, 0.08, 0.85, s < 0 ? pink : mint)
  }
  for (const y of [0.245, 1.041]) {
    box(-12, y, 75.574, 5.87, 0.061, 0.042, plum)
    box(-12, y - 0.032, 75.556, 5.82, 0.016, 0.012, y < 0.5 ? mint : rose)
  }
  box(-10.83, 1.347, 75.572, 3.507, 0.038, 0.033, plum)
  box(-10.83, 1.325, 75.556, 3.48, 0.014, 0.012, mint)
  box(-12, 0.882, 76.34, 5.892, 1.404, 0.13, navy)
  for (let i = 0; i < 15; i++) box(-14.79 + 0.4 * i, 0.892, 76.412, 0.326, 1.195, 0.021, [blue, plum, rib][i % 3])
  // Vibrant sculpted diorama turf & glowing cyan river channel on island top!
  const ground = 1.704
  for (const [tx, tz, tw, td, tc] of [
    [-14.1, 76.02, 1.6, 0.72, emerald],
    [-12.8, 76.12, 1.3, 0.56, '#6be35b'],
    [-11.2, 76.02, 1.7, 0.74, emerald],
    [-9.65, 76.0, 1.25, 0.7, '#6be35b'],
  ]) {
    box(tx, ground + 0.009, tz, tw, 0.018, td, tc)
  }
  // Glowing cyan river winding beneath the ramp
  box(-12.25, ground + 0.013, 75.94, 0.72, 0.014, 0.74, mint)
  box(-12.25, ground + 0.021, 75.94, 0.42, 0.008, 0.72, ice)
  for (let i = 0; i < 12; i++) disc(-14.817 + 0.511 * i, ground + 0.022, 75.66, 0.058, i % 2 ? lilac : ink, 0.79, 6)
  // Pink drawbridge castle, tooth battlements & movable ramp
  for (let i = 0; i < 2; i++) {
    const x = -13.531 + i * 0.636
    box(x, 1.845, 76.188, 0.44, 0.287, 0.332, '#bc2366')
    box(x, 2.01, 76.188, 0.509, 0.101, 0.401, pink)
    for (let j = -1; j <= 1; j++) box(x + 0.187 * j, 2.093, 76.021, 0.107, 0.092, 0.108, rose)
    box(x, 1.932, 75.997, 0.069, 0.089, 0.034, lemon)
    box(x - 0.107, 2.222, 76.22, 0.025, 0.395, 0.024, lemon)
    face([[x - 0.107, 2.437, 76.22], [x + 0.147, 2.354, 76.22], [x - 0.107, 2.287, 76.22]], i ? gold : pink)
  }
  box(-13.214, 1.981, 76.229, 0.348, 0.072, 0.277, rose)
  strut([-13.148, 1.988, 76.176], [-12.44, 1.73, 75.716], 0.073, 0.313, navy)
  for (let i = 0; i < 5; i++) box(-13.03 + 0.132 * i, 1.984 - i * 0.049, 76.118 - 0.081 * i, 0.073, 0.044, 0.224, gold)
  // Radiant pink energy beacon tower right in the diorama center (echoing 07.png!)
  aoDisc(-12.02, ground + 0.023, 76.12, 0.22, 0.75)
  cylY(-12.02, 1.82, 76.12, 0.17, 0.22, plum, 8)
  cylY(-12.02, 2.04, 76.12, 0.12, 0.26, pink, 8)
  cylY(-12.02, 2.24, 76.12, 0.085, 0.14, rose, 8)
  cylY(-12.02, 2.34, 76.12, 0.06, 0.07, snow, 8)
  cyl(-12.02, 2.28, 76.12, 0.16, 0.024, rose, 12)
  gBurst(-12.02, 2.28, 76.02, 0.32, 0.32, pink, 0.62)
  // Cyan gear banner flag & bespoke lime-green Striker Mech miniature!
  box(-11.62, 2.02, 76.2, 0.026, 0.62, 0.026, gold)
  box(-11.62, 2.26, 76.19, 0.24, 0.24, 0.028, mint)
  cyl(-11.62, 2.26, 76.17, 0.075, 0.02, ink, 8)
  cyl(-11.62, 2.26, 76.16, 0.042, 0.02, lemon, 6)
  // Articulated lime-green Striker Mech miniature at (-11.02, 76.22)
  aoDisc(-11.02, ground + 0.023, 76.22, 0.18, 0.75)
  for (const s of [-1, 1]) {
    box(-11.02 + s * 0.075, 1.82, 76.22, 0.065, 0.18, 0.07, navy)
    box(-11.02 + s * 0.085, 1.74, 76.21, 0.085, 0.045, 0.1, lime)
    strut([-11.02 + s * 0.13, 2.01, 76.22], [-11.02 + s * 0.21, 1.93, 76.14], 0.055, 0.055, lime)
    box(-11.02 + s * 0.22, 1.92, 76.12, 0.06, 0.06, 0.06, gold)
  }
  casework(-11.02, 1.98, 76.22, 0.22, 0.19, 0.15, lime, 0.26)
  box(-11.02, 2.14, 76.22, 0.15, 0.12, 0.13, lime)
  box(-11.02, 2.15, 76.15, 0.11, 0.05, 0.025, ink)
  box(-11.02, 2.15, 76.135, 0.08, 0.025, 0.018, mint)
  // Demo snap-fit sprue frame & mini paint pots at west corner of island top!
  sprue(-14.84, 1.83, 75.72, 0.24, 0.22, lime, false)
  paintPot(-14.74, ground + 0.018, 75.65, 0.032, 0.085, pink, snow)
  paintPot(-14.66, ground + 0.018, 75.65, 0.032, 0.085, mint, gold)
  // Original walkers, rovers, launch gantry & dual-boom flyer (with grounded shadows)
  const walker = (x, z, c, tripod) => {
    aoDisc(x, ground + 0.022, z, 0.28, 0.72)
    disc(x, ground + 0.021, z, 0.26, plum, 0.72)
    for (let j = 0; j < (tripod ? 3 : 4); j++) {
      const a = (2 * PI * j) / (tripod ? 3 : 4) + 0.742
      const toe = [x + 0.252 * cos(a), ground + 0.031, z + 0.233 * sin(a)]
      strut([x + 0.079 * cos(a), 1.982, z + 0.074 * sin(a)], toe, 0.051, 0.056, ink)
      box(...toe, 0.097, 0.057, 0.104, c)
    }
    if (tripod) {
      cyl(x, 2.062, z, 0.171, 0.251, gold)
      pivot(x, 2.06, z - 0.135, 0.143, pink)
      strut([x, 2.19, z], [x - 0.082, 2.294, z], 0.021, 0.019, pink)
    } else {
      casework(x, 2.094, z, 0.448, 0.322, 0.262, c, 0.32)
      box(x, 2.094, z - 0.141, 0.339, 0.229, 0.033, snow)
      box(x, 2.094, z - 0.167, 0.293, 0.189, 0.034, ink)
      for (const s of [-1, 1]) {
        box(x + s * 0.069, 2.129, z - 0.193, 0.039, 0.044, 0.021, lemon)
        box(x + s * 0.241, 2.069, z, 0.053, 0.115, 0.144, gold)
      }
      box(x, 2.042, z - 0.193, 0.098, 0.024, 0.022, lemon)
      path([[x, 2.235, z], [x + 0.039, 2.374, z], [x + 0.151, 2.316, z]], 0.022, 0.024, gold)
      cyl(x + 0.149, 2.316, z, 0.049, 0.05, rose, 6)
    }
  }
  walker(-14.635, 75.978, gold, true)
  walker(-14.047, 75.848, pink, false)
  const rover = (x, z, c, phase) => {
    aoDisc(x, ground + 0.022, z, 0.38, 0.66)
    disc(x, ground + 0.021, z, 0.36, plum, 0.66)
    casework(x, 1.86, z, 0.648, 0.224, 0.362, c, 0.54)
    casework(x - 0.058, 1.997, z, 0.391, 0.172, 0.295, phase ? '#414156' : mint, 0.75)
    box(x - 0.073, 2.018, z - 0.162, 0.231, 0.095, 0.044, ink)
    for (const s of [-1, 1]) {
      box(x - 0.073 + 0.061 * s, 2.023, z - 0.192, 0.057, 0.041, 0.019, phase ? gold : lime)
      for (const j of [-1, 1]) {
        cyl(x + s * 0.236, 1.809, z + 0.181 * j, 0.113, 0.114, ink)
        cyl(x + s * 0.236, 1.809, z + 0.243 * j, 0.068, 0.036, phase ? gold : lime, 6)
      }
    }
    if (phase) {
      cyl(x, 1.948, z - 0.231, 0.126, 0.057, gold, 12)
      for (const s of [-1, 1]) {
        const outline = Array.from({length: 7}, (_, i) => [x + s * 0.114 * sin((i * PI) / 6), 1.948 + 0.114 * cos((i * PI) / 6), z - 0.263])
        face(outline, s < 0 ? ink : snow)
      }
      path([[x, 2.06, z - 0.272], [x - 0.025, 1.991, z - 0.272], [x + 0.019, 1.925, z - 0.272], [x, 1.833, z - 0.272]], 0.021, 0.017, gold)
    }
  }
  rover(-11.294, 75.959, mint, false)
  rover(-9.466, 75.883, ink, true)
  // Launch gantry with counter-rotating stacks and a dual-boom flyer.
  disc(-10.602, ground + 0.021, 76.113, 0.241, plum)
  box(-10.602, 1.957, 76.113, 0.182, 0.519, 0.174, ink)
  for (let i = 0; i < 3; i++) {
    casework(-10.602, 1.994 + 0.147 * i, 76.113, 0.407 - i * 0.038, 0.117, 0.281, i % 2 ? pink : lilac, 0.51)
    box(-10.59 + (i - 1) * 0.047, 2.002 + 0.147 * i, 75.961, 0.145, 0.051, 0.029, navy)
  }
  pivot(-10.602, 1.855, 75.931, 0.162, gold)
  box(-9.965, 2.039, 76.159, 0.023, 0.667, 0.024, ice)
  for (const s of [-1, 1]) {
    strut([-9.965, 2.342, 76.15], [-9.965 + s * 0.332, 2.434 + s * 0.068, 76.241], 0.062, 0.176, mint)
    cyl(-9.965 + s * 0.237, 2.411 + s * 0.049, 76.094, 0.061, 0.347, azure)
  }
  casework(-9.965, 2.367, 76.113, 0.197, 0.155, 0.371, gold, 0.56)
  box(-9.965, 2.388, 75.914, 0.124, 0.047, 0.043, navy)

  // Pass 3: five individually designed display robots on stepped plinths along the back of the island top (z 76.3..76.4, facing the aisle).
  // Each has its own silhouette, palette and face. Display pieces only, nothing stocked, nothing past the island edge.
  const plinth = (x, z, w, h, c, trim) => {
    aoDisc(x, ground + 0.023, z, w * 0.62, 0.7)
    casework(x, ground + h / 2, z, w, h, 0.3, c, 0.3)
    box(x, ground + h + 0.006, z - 0.15, w * 0.96, 0.014, 0.02, trim)
  }
  // A. TITAN: cobalt bruiser, wide shoulders, twin gold cannons, visor
  {
    const x = -14.45,
      z = 76.33,
      b = ground + 0.16
    plinth(x, z, 0.5, 0.16, plum, lemon)
    for (const s of [-1, 1]) {
      box(x + s * 0.11, b + 0.15, z, 0.1, 0.3, 0.12, navy)
      box(x + s * 0.11, b + 0.02, z - 0.05, 0.14, 0.05, 0.2, lime)
      box(x + s * 0.34, b + 0.42, z, 0.14, 0.34, 0.12, '#6a4cd1')
      strut([x + s * 0.3, b + 0.62, z - 0.02], [x + s * 0.36, b + 0.74, z - 0.08], 0.09, 0.12, gold)
      cyl(x + s * 0.37, b + 0.45, z - 0.12, 0.07, 0.12, gold, 8)
    }
    casework(x, b + 0.46, z, 0.44, 0.34, 0.26, cobalt, 0.3)
    box(x, b + 0.5, z - 0.14, 0.3, 0.1, 0.02, lemon)
    box(x, b + 0.4, z - 0.14, 0.2, 0.1, 0.02, ink)
    casework(x, b + 0.72, z, 0.28, 0.2, 0.22, red, 0.3)
    box(x, b + 0.74, z - 0.12, 0.22, 0.07, 0.02, ink)
    box(x - 0.05, b + 0.74, z - 0.135, 0.06, 0.03, 0.01, mint)
    box(x + 0.05, b + 0.74, z - 0.135, 0.06, 0.03, 0.01, mint)
    box(x, b + 0.86, z, 0.05, 0.08, 0.05, gold)
    cyl(x, b + 0.92, z, 0.025, 0.03, pink, 6)
  }
  // B. CYCLOPS: mint tripod walker, one huge eye, antennae
  {
    const x = -13.25,
      z = 76.32,
      b = ground + 0.1
    plinth(x, z, 0.46, 0.1, navy, mint)
    for (let j = 0; j < 3; j++) {
      const lx = x + [-0.2, 0, 0.2][j],
        lz = z + [-0.02, 0.1, -0.02][j]
      strut([x, b + 0.36, z], [lx, b + 0.03, lz], 0.06, 0.06, mint)
      box(lx, b + 0.015, lz, 0.12, 0.03, 0.12, ink)
    }
    cylY(x, b + 0.4, z, 0.18, 0.16, mint, 10)
    cylY(x, b + 0.5, z, 0.14, 0.06, lilac, 10)
    for (let i = 0; i < 4; i++) cylY(x, b + 0.56 + 0.04 * i, z, 0.045, 0.025, i % 2 ? gold : ink, 6)
    cyl(x, b + 0.8, z - 0.02, 0.2, 0.2, snow, 12)
    cyl(x, b + 0.8, z - 0.12, 0.14, 0.05, ink, 12)
    cyl(x, b + 0.8, z - 0.15, 0.09, 0.03, pink, 10)
    cyl(x + 0.03, b + 0.83, z - 0.17, 0.025, 0.02, snow, 5)
    strut([x - 0.12, b + 0.98, z], [x - 0.2, b + 1.08, z], 0.025, 0.025, gold)
    cyl(x - 0.2, b + 1.1, z, 0.03, 0.04, lime, 6)
    strut([x + 0.12, b + 0.98, z], [x + 0.17, b + 1.1, z], 0.025, 0.025, gold)
    cyl(x + 0.17, b + 1.12, z, 0.03, 0.04, pink, 6)
  }
  // C. DOZER: wide pink tracked tank with a front bucket and a lamp
  {
    const x = -11.95,
      z = 76.36,
      b = ground + 0.1
    plinth(x, z, 0.6, 0.1, '#6650c7', pink)
    for (const s of [-1, 1]) {
      casework(x + s * 0.22, b + 0.09, z, 0.14, 0.18, 0.4, ink, 0.4)
      for (const k of [-1, 0, 1]) cyl(x + s * 0.22, b + 0.09, z - 0.02 + k * 0.13, 0.045, 0.17, gold, 6)
    }
    casework(x, b + 0.2, z, 0.34, 0.14, 0.34, pink, 0.3)
    casework(x, b + 0.34, z + 0.02, 0.24, 0.14, 0.24, rose, 0.3)
    box(x, b + 0.37, z - 0.1, 0.16, 0.06, 0.02, ink)
    box(x, b + 0.37, z - 0.112, 0.1, 0.025, 0.01, lemon)
    strut([x - 0.1, b + 0.22, z - 0.14], [x - 0.1, b + 0.3, z - 0.34], 0.04, 0.05, gold)
    strut([x + 0.1, b + 0.22, z - 0.14], [x + 0.1, b + 0.3, z - 0.34], 0.04, 0.05, gold)
    face(
      [[x - 0.2, b + 0.1, z - 0.34], [x + 0.2, b + 0.1, z - 0.34], [x + 0.24, b + 0.3, z - 0.3], [x - 0.24, b + 0.3, z - 0.3]],
      lemon,
      [0.8, 0.8, 1.1, 1.1],
    )
    cylY(x + 0.1, b + 0.5, z + 0.04, 0.03, 0.08, gold, 6)
    cyl(x + 0.1, b + 0.57, z + 0.04, 0.045, 0.06, lemon, 8)
    gBurst(x + 0.1, b + 0.57, z - 0.02, 0.2, 0.2, lemon, 0.5)
  }
  // D. SKYKITE: lilac flyer on a pole, swept wings and tail fins
  {
    const x = -10.75,
      z = 76.33,
      b = ground + 0.1
    plinth(x, z, 0.42, 0.1, plum, lilac)
    cylY(x, b + 0.42, z, 0.03, 0.65, gold, 6)
    cyl(x, b + 0.78, z, 0.05, 0.05, ink, 6)
    casework(x, b + 0.9, z, 0.16, 0.14, 0.5, lilac, 0.45)
    face([[x - 0.05, b + 0.97, z - 0.25], [x + 0.05, b + 0.97, z - 0.25], [x, b + 1.02, z - 0.34]], mint)
    for (const s of [-1, 1]) {
      face(
        [
          [x + s * 0.08, b + 0.92, z - 0.05],
          [x + s * 0.5, b + 0.82, z + 0.1],
          [x + s * 0.5, b + 0.88, z + 0.18],
          [x + s * 0.08, b + 0.92, z + 0.2],
        ],
        s < 0 ? pink : mint,
        [1.1, 0.8, 0.7, 1],
      )
      box(x + s * 0.48, b + 0.85, z + 0.14, 0.04, 0.12, 0.12, gold)
      strut([x + s * 0.06, b + 0.9, z + 0.22], [x + s * 0.12, b + 1.06, z + 0.27], 0.03, 0.12, pink)
    }
    cyl(x, b + 0.92, z - 0.25, 0.05, 0.06, ice, 6)
  }
  // E. BUDDY: round-headed gold pal with springy arms and a smiling LED mouth
  {
    const x = -9.5,
      z = 76.3,
      b = ground + 0.18
    plinth(x, z, 0.46, 0.18, navy, gold)
    for (const s of [-1, 1]) {
      box(x + s * 0.08, b + 0.07, z, 0.09, 0.14, 0.1, cobalt)
      box(x + s * 0.09, b + 0.01, z - 0.04, 0.13, 0.04, 0.16, gold)
    }
    cylY(x, b + 0.32, z, 0.17, 0.3, gold, 10)
    cylY(x, b + 0.3, z, 0.175, 0.05, ink, 10)
    box(x, b + 0.36, z - 0.17, 0.14, 0.12, 0.02, snow)
    cyl(x, b + 0.36, z - 0.185, 0.03, 0.02, pink, 6)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        box(x + s * (0.2 + 0.035 * i), b + 0.34 - 0.014 * i * (i % 2 ? -1 : 1) + 0.02, z, 0.04, 0.025, 0.05, i % 2 ? snow : red)
    for (const s of [-1, 1]) cyl(x + s * 0.36, b + 0.3, z - 0.04, 0.045, 0.06, lime, 6)
    cyl(x, b + 0.64, z, 0.19, 0.3, '#ffd84d', 12)
    cyl(x, b + 0.64, z - 0.16, 0.15, 0.03, ink, 10)
    for (const s of [-1, 1]) cyl(x + s * 0.06, b + 0.67, z - 0.19, 0.025, 0.02, mint, 6)
    path(
      [[x - 0.06, b + 0.58, z - 0.2], [x - 0.03, b + 0.555, z - 0.2], [x + 0.03, b + 0.555, z - 0.2], [x + 0.06, b + 0.58, z - 0.2]],
      0.015,
      0.01,
      lemon,
    )
    box(x, b + 0.82, z, 0.03, 0.1, 0.03, gold)
    cyl(x, b + 0.89, z, 0.035, 0.05, red, 6)
  }

  // ==========================================================================
  // 6. CONTROL BAY CONSOLES, TELEMETRY READOUTS & CARTRIDGE READER
  // ==========================================================================
  // Preserve both sculpted controllers, illuminated pedestals, speaker slots & Two Player plaques!
  const lavender = '#c3a2ff'
  box(-14, 0.989, 71.844, 3.956, 0.014, 1.519, lavender)
  box(-14, 0.935, 71.075, 3.941, 0.08, 0.034, '#9165de')
  box(-14, 0.996, 71.088, 3.941, 0.014, 0.026, '#f6caff')
  box(-14, 1.871, 72.116, 3.832, 0.102, 0.398, lavender)
  box(-14, 1.922, 72.116, 3.734, 0.018, 0.322, '#f6caff')
  box(-14, 1.008, 72.001, 3.736, 0.056, 0.118, lavender)
  // Center telemetry readout strip between the two gamepads (clear of handsets at -14±0.874)
  casework(-14, 1.018, 71.36, 0.52, 0.042, 0.2, ink, 0.25)
  box(-14, 1.042, 71.33, 0.44, 0.012, 0.045, navy)
  box(-14 - 0.11, 1.046, 71.33, 0.16, 0.01, 0.03, pink)
  box(-14 + 0.11, 1.046, 71.33, 0.16, 0.01, 0.03, mint)
  for (let i = -1; i <= 1; i++) disc(-14 + i * 0.1, 1.044, 71.41, 0.024, [gold, lemon, mint][i + 1], 1, 8)
  for (const s of [-1, 1]) {
    const x = -14 + s * 1.881,
      u = -14 + s * 0.874,
      c = s < 0 ? pink : mint
    box(x, 1.418, 72.143, 0.208, 0.892, 0.348, lavender)
    box(x, 1.419, 71.957, 0.152, 0.496, 0.035, plum)
    for (let i = -2; i <= 2; i++) box(x, 1.417 + i * 0.079, 71.93, 0.11, 0.03, 0.024, lilac)
    for (const j of [-1, 1]) cyl(x, 1.42 + 0.33 * j, 71.95, 0.058, 0.052, c)
    // Glowing pedestal halo collar around each gamepad base
    disc(u, 1.002, 71.523, 0.295, ink, 0.7, 14)
    disc(u, 1.005, 71.523, 0.268, c, 0.7, 14)
    gBurst(u, 1.015, 71.523, 0.38, 0.28, c, 0.38, true)
    path(
      [[u, 1.113, 71.629], [u + s * 0.32, 1.023, 71.789], [u + s * 0.479, 1.058, 71.843], [u + s * 0.547, 1.116, 71.99]],
      0.026,
      0.025,
      ink,
    )
    for (let i = 0; i < 3; i++) {
      const q = -14 + s * (1.481 + 0.146 * i)
      cylY(q, 1.008, 71.407, 0.068, 0.022, ink, 10)
      cylY(q, 1.022, 71.407, 0.054, 0.018, [gold, pink, mint][i], 10)
    }
    // Sharpened side cabinet panel with recessed backlit cyan cooling louvers
    box(-14 + s * 1.928, 0.491, 72.28, 0.05, 0.82, 1.25, navy)
    box(-14 + s * 1.946, 0.491, 72.28, 0.018, 0.74, 1.16, plum)
    for (let i = 0; i < 4; i++) box(-14 + s * 1.958, 0.62 + i * 0.072, 72.24, 0.022, 0.026, 0.82, i % 2 ? azure : mint)
  }
  // East countertop mini readout gauge
  casework(-12.34, 1.018, 71.26, 0.24, 0.04, 0.16, ink, 0.25)
  box(-12.34, 1.042, 71.26, 0.18, 0.012, 0.09, blue)
  box(-12.34, 1.048, 71.26, 0.12, 0.008, 0.03, lemon)
  // Upgraded foreground east-end cartridge reader with glowing isometric cube & LED charge bars!
  const reader = -12.398
  casework(reader, 1.232, 71.802, 0.42, 0.48, 0.33, '#8262bc', 0.27)
  casework(reader, 1.248, 71.612, 0.355, 0.34, 0.078, ink, 0.32)
  box(reader, 1.253, 71.564, 0.27, 0.25, 0.04, blue)
  // Crisp 3D isometric glowing cube inside reader display
  shell(reader, 1.25, 71.522, [[0, -0.095], [0.09, -0.038], [0.09, 0.048], [0, 0.095], [-0.09, 0.048], [-0.09, -0.038]], 0.048, gold)
  face([[reader, 1.25, 71.494], [reader + 0.086, 1.296, 71.494], [reader, 1.342, 71.494], [reader - 0.086, 1.296, 71.494]], lemon, 1.2)
  face([[reader, 1.25, 71.494], [reader, 1.158, 71.494], [reader + 0.086, 1.212, 71.494], [reader + 0.086, 1.296, 71.494]], amber, 1.05)
  gBurst(reader, 1.25, 71.48, 0.24, 0.24, mint, 0.42)
  // Seated translucent-look glowing pink cartridge with grip ribs
  casework(reader, 1.572, 71.796, 0.315, 0.25, 0.115, pink, 0.25)
  for (let r = 0; r < 3; r++) box(reader, 1.605 + r * 0.034, 71.732, 0.21, 0.016, 0.024, rose)
  // Recessed 4-bar LED charge gauge on east face of reader (facing camera!)
  box(reader + 0.212, 1.245, 71.754, 0.018, 0.3, 0.18, ink)
  for (let i = 0; i < 4; i++) box(reader + 0.224, 1.14 + i * 0.068, 71.754, 0.022, 0.034, 0.135, i === 3 ? lemon : mint)

  // ==========================================================================
  // 7. PAINTED FLOOR CONTACT SHADOWS & FLUSH INLAID WORKSHOP DECK LINES
  // ==========================================================================
  // Zero floor clutter: everything sits flat at y = F0 + 0.003..0.009!
  aoRect(-14.0, 72.0, 4.05, 2.05, 0.48) // Control bay grounded shadow
  aoRect(-12.0, 76.0, 6.05, 0.96, 0.44) // G1/I island grounded shadow
  aoRect(-19.55, 76.0, 0.9, 10.6, 0.38) // West workshop benches baseboard AO
  aoRect(-12.0, 81.28, 10.2, 0.72, 0.38) // North wall G1/W baseboard AO
  aoDisc(-8.0, F0 + 0.004, 74.0, 0.36, 1, 12) // Foreground guest figure contact shadow
  // Crisp flush inlaid orange/gold tech bay lines & subtle slate deck seams
  const fy = F0 + 0.007
  function floorStripe(pts, w, y, c) {
    for (let i = 1; i < pts.length; i++) {
      const [x0, z0] = pts[i - 1],
        [x1, z1] = pts[i],
        dx = x1 - x0,
        dz = z1 - z0,
        len = Math.hypot(dx, dz)
      const nx = ((-dz / len) * w) / 2,
        nz = ((dx / len) * w) / 2
      face([[x0 - nx, y, z0 - nz], [x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz]], c, 1.08)
    }
  }
  floorStripe([[-16.4, 73.32], [-11.65, 73.32], [-10.65, 74.22], [-7.2, 74.22]], 0.052, fy, amber)
  floorStripe([[-16.4, 73.42], [-11.72, 73.42], [-10.72, 74.32], [-7.2, 74.32]], 0.026, fy + 0.001, gold)
  floorStripe([[-15.35, 75.24], [-8.65, 75.24]], 0.046, fy, amber)
  floorStripe([[-15.35, 75.32], [-8.65, 75.32]], 0.022, fy + 0.001, gold)
  for (const sx of [-17.5, -15.5, -13.5, -11.5, -9.5, -7.5])
    floorStripe([[sx, 70.7], [sx, 81.3]], 0.024, F0 + 0.006, '#5c9eb8')
  for (const sz of [71.5, 73.8, 75.0, 77.6, 79.6])
    floorStripe([[-19.1, sz], [-6.9, sz]], 0.024, F0 + 0.006, '#5c9eb8')
  // Soft reflected neon cyan/pink floor sheen in front of G1/I & warm skylight pool on open aisle
  gBurst(-13.3, F0 + 0.009, 74.85, 1.8, 0.65, mint, 0.3, true)
  gBurst(-10.6, F0 + 0.009, 74.85, 1.7, 0.62, pink, 0.24, true)
  gBurst(-12.0, F0 + 0.009, 74.15, 2.2, 1.15, gold, 0.18, true)

  // ==========================================================================
  // 8. SHARED 1024x1024 PROCEDURAL PRINT ATLAS (SIGN, DUEL, BLUEPRINT & KITS)
  // ==========================================================================
  const paper = canvasMat('relayWorksPrint', 1024, 1024, a => {
    const fill = (x, y, w, h, c) => {
      a.fillStyle = c
      a.fillRect(x, y, w, h)
    }
    fill(0, 0, 1024, 1024, ink)
    // (0,0..1024,148): RELAY WORKS enamel sign plate
    const sg = a.createLinearGradient(0, 0, 0, 148)
    sg.addColorStop(0, '#273482')
    sg.addColorStop(1, '#171b48')
    fill(0, 0, 1024, 148, sg)
    fill(0, 4, 1024, 8, amber)
    fill(0, 136, 1024, 8, pink)
    a.save()
    a.transform(1, 0, -0.15, 1, 18, 0)
    a.font = 'italic 900 108px sans-serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillStyle = '#a8441c'
    a.fillText('RELAY WORKS', 512, 82, 940)
    a.fillStyle = gold
    a.fillText('RELAY WORKS', 512, 75, 940)
    a.fillStyle = lemon
    a.fillText('RELAY WORKS', 512, 71, 940)
    a.restore()
    // (0,160..1024,416): 2-Player Pixel Duel Monitor Screen
    const sky = a.createLinearGradient(0, 160, 0, 416)
    sky.addColorStop(0, '#17215e')
    sky.addColorStop(0.55, '#6b329e')
    sky.addColorStop(1, '#e65cb0')
    fill(0, 160, 1024, 256, sky)
    for (let i = 0; i < 90; i++) fill(Math.floor(randomAt(i) * 1024), 164 + Math.floor(randomAt(i + 63) * 150), 4, 4, i % 3 ? snow : ice)
    for (let i = 0; i < 128; i++) {
      const y = 336 + 8 * Math.round(3 * sin(i * 0.092) + 2 * cos(i * 0.28))
      fill(i * 8, y, 8, 416 - y, plum)
      fill(i * 8, y, 8, 6, lilac)
      fill(i * 8, 386 + 8 * Math.round(2 * sin(i * 0.26)), 8, 34, navy)
    }
    // Energy duel beams converging on central glowing gold cube
    const bL = a.createLinearGradient(280, 288, 512, 288)
    bL.addColorStop(0, mint)
    bL.addColorStop(1, lemon)
    fill(280, 278, 232, 18, bL)
    fill(280, 283, 232, 8, snow)
    const bR = a.createLinearGradient(512, 288, 744, 288)
    bR.addColorStop(0, lemon)
    bR.addColorStop(1, pink)
    fill(512, 278, 232, 18, bR)
    fill(512, 283, 232, 8, snow)
    // Two battling pixel robots (cyan on left, pink on right) + dual HP bars
    for (let side = 0; side < 2; side++) {
      const x = side ? 774 : 250,
        c = side ? pink : mint,
        dir = side ? -1 : 1
      fill(x - 52, 262, 104, 84, ink)
      fill(x - 44, 270, 88, 68, c)
      fill(x - 34, 284, 68, 34, ink)
      for (const s of [-1, 1]) {
        fill(x + s * 16 - 6, 288, 12, 22, snow)
        fill(x + s * 28 - 12, 346, 24, 22, ink)
        fill(x + s * 34 - 18, 362, 36, 18, c)
      }
      // Outstretched duel arm firing toward center
      fill(x + dir * 44 - (dir < 0 ? 48 : 0), 280, 48, 18, c)
      fill(x + dir * 86 - 12, 274, 24, 28, gold)
      fill(x - dir * 56 - (dir > 0 ? 24 : 0), 300, 24, 38, c)
      fill(x - 4, 242, 8, 24, c)
      fill(x - 12, 228, 24, 18, lemon)
      // Segmented glowing HP bar at top
      fill(x - 160, 180, 320, 28, ink)
      const segs = side ? 7 : 9
      for (let k = 0; k < segs; k++) fill(x - 150 + k * 30, 186, 24, 16, c)
    }
    star(a, 512, 288, 68, 48, 4, 0, lemon)
    star(a, 512, 288, 50, 34, 4, 0, amber)
    fill(482, 258, 60, 60, gold)
    fill(490, 266, 44, 44, lemon)
    fill(498, 274, 20, 20, snow)
    for (let y = 162; y < 416; y += 8) {
      a.fillStyle = 'rgba(255,255,255,0.05)'
      a.fillRect(0, y, 1024, 2)
    }
    // (0,432..512,704): Left-wall Exploded-Robot Blueprint Schematic Chart
    fill(0, 432, 512, 272, '#163a84')
    a.strokeStyle = 'rgba(120,210,255,0.22)'
    a.lineWidth = 1
    for (let gx = 16; gx < 512; gx += 24) {
      a.beginPath()
      a.moveTo(gx, 432)
      a.lineTo(gx, 704)
      a.stroke()
    }
    for (let gy = 448; gy < 704; gy += 24) {
      a.beginPath()
      a.moveTo(0, gy)
      a.lineTo(512, gy)
      a.stroke()
    }
    a.strokeStyle = gold
    a.lineWidth = 4
    a.strokeRect(14, 446, 484, 244)
    // Exploded gold robot chassis diagram + gears + wheels
    fill(176, 492, 160, 92, gold)
    fill(192, 508, 128, 44, '#163a84')
    for (const s of [-1, 1]) {
      fill(256 + s * 34 - 14, 518, 28, 22, lemon)
      a.strokeStyle = gold
      a.lineWidth = 7
      a.beginPath()
      a.arc(256 + s * 118, 540, 34, 0, PI * 2)
      a.stroke()
      a.beginPath()
      a.arc(256 + s * 118, 540, 14, 0, PI * 2)
      a.stroke()
      a.beginPath()
      a.arc(256 + s * 76, 638, 30, 0, PI * 2)
      a.stroke()
      fill(256 + s * 76 - 10, 628, 20, 20, lemon)
    }
    fill(204, 616, 104, 42, gold)
    fill(218, 626, 76, 22, '#163a84')
    star(a, 112, 626, 30, 20, 8, 0, gold)
    star(a, 404, 626, 26, 17, 8, 0, lemon)
    a.fillStyle = ice
    a.font = '900 18px sans-serif'
    a.textAlign = 'left'
    a.fillText('UNIT-07 CHASSIS SPEC', 26, 472)
    // (512,432..1024,704): 4 Wide Feature Kit Boxes (BOLT CREW, DUEL PLAYSET, PHASE CORE, SNAP-FIT SPRUE)
    const wides = [
      ['BOLT CREW', gold, blue, pink],
      ['DUEL PLAYSET', pink, plum, mint],
      ['PHASE CORE', amber, ink, gold],
      ['ADD-ONS KIT', mint, navy, lemon],
    ]
    wides.forEach(([title, c1, c2, c3], idx) => {
      const ox = 512 + (idx % 2) * 256,
        oy = 432 + Math.floor(idx / 2) * 136
      fill(ox, oy, 256, 136, c1)
      fill(ox + 6, oy + 6, 244, 124, c2)
      a.fillStyle = c1
      a.beginPath()
      a.moveTo(ox + 6, oy + 130)
      a.lineTo(ox + 250, oy + 42)
      a.lineTo(ox + 250, oy + 130)
      a.fill()
      fill(ox + 8, oy + 10, 240, 30, ink)
      a.fillStyle = snow
      a.font = 'italic 900 22px sans-serif'
      a.textAlign = 'center'
      a.fillText(title, ox + 128, oy + 32, 230)
      if (idx === 3) {
        // Snap-fit sprue blister window showing molded robot parts!
        fill(ox + 18, oy + 48, 220, 74, ink)
        fill(ox + 24, oy + 54, 208, 62, '#1e2c64')
        a.strokeStyle = c3
        a.lineWidth = 4
        a.strokeRect(ox + 36, oy + 62, 184, 46)
        fill(ox + 36, oy + 83, 184, 4, c3)
        fill(ox + 126, oy + 62, 4, 46, c3)
        for (let k = 0; k < 4; k++) star(a, ox + 62 + k * 44, oy + 85, 14, 9, 6, k, [gold, pink, mint, lime][k])
      } else {
        fill(ox + 26, oy + 58, 92, 54, ink)
        fill(ox + 32, oy + 64, 80, 42, c3)
        star(a, ox + 72, oy + 85, 18, 10, 6, idx, snow)
        fill(ox + 134, oy + 56, 96, 58, ink)
        fill(ox + 140, oy + 62, 84, 46, c1)
        for (let k = 0; k < 3; k++) star(a, ox + 156 + k * 26, oy + 85, 11, 6, 7, k, [c2, snow, c3][k])
      }
    })
    // (0,720..1024,1024): 16 Tall Model-Kit Carton Wraps (128x152 each)
    const labels = [
      'ROVER KIT',
      'STRIKER',
      'ADD-ONS',
      'TURBOBOT',
      'BUDDY',
      'ROBO',
      'BUBBLE',
      'GOLDEN',
      'DUEL',
      'PIXEL',
      'MOONCHI',
      'PALS',
      'ORBIT',
      'CHROME',
      'PAINT',
      'BOLT CREW',
    ]
    for (let i = 0; i < 16; i++) {
      a.save()
      a.translate((i % 8) * 128, 720 + 152 * Math.floor(i / 8))
      const c = [pink, mint, red, azure, gold, lilac, rose, blue][i % 8],
        b = [gold, blue, mint, rose][(i * 3) % 4]
      fill(0, 0, 128, 152, c)
      fill(6, 6, 116, 140, navy)
      a.fillStyle = c
      a.beginPath()
      a.moveTo(6, 122)
      a.lineTo(122, 30)
      a.lineTo(122, 122)
      a.fill()
      fill(5, 8, 118, 26, ink)
      a.fillStyle = snow
      a.font = 'italic 900 17px sans-serif'
      a.textAlign = 'center'
      a.fillText(labels[i], 64, 26, 112)
      if (i % 4 === 2) {
        // Blister window showing colorful snap-fit plastic sprue runner frame!
        fill(14, 40, 100, 76, ink)
        fill(18, 44, 92, 68, '#1b295e')
        a.strokeStyle = b
        a.lineWidth = 4
        a.strokeRect(26, 52, 76, 52)
        fill(26, 76, 76, 4, b)
        fill(62, 52, 4, 52, b)
        for (const dx of [44, 84]) for (const dy of [64, 90]) star(a, dx, dy, 11, 7, 6, i, c)
      } else {
        for (const j of [-1, 1]) {
          fill(54 + 28 * j, 92, 20, 24, ink)
          fill(50 + 32 * j, 110, 28, 10, b)
          fill(56 + 38 * j, 62 + (j < 0 ? (i % 3) * 8 : 0), 14, 28, b)
        }
        fill(34, 64, 60, 34, ink)
        fill(40, 68, 48, 26, c)
        star(a, 64, 81, 15, 8, 6, 0.78, b)
        fill(60, 36, 8, 16, b)
        fill(28, 44, 72, 28, b)
        fill(34, 48, 60, 20, ink)
        if (i % 3 === 0) star(a, 64, 58, 11, 7, 6, 0, mint)
        else for (const j of [-1, 1]) fill(58 + 16 * j, 52, 12, 12, i % 2 ? ice : lemon)
      }
      fill(8, 124, 112, 20, ink)
      for (let j = 0; j < 3; j++) star(a, 28 + 36 * j, 134, 9, 5, 7, i + j, [gold, c, snow][j])
      a.restore()
    }
  })
  paper.transparent = false
  const print = [],
    uv = []
  function label(x, y, z, w, h, X, Y, W, H) {
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      print.push(x + w * (a - 0.5), y + h * (b - 0.5), -z)
      uv.push((X + W * a) / 1024, 1 - (Y + H * (1 - b)) / 1024)
    }
  }
  // East-facing UV panel on west workshop wall (x fixed, width along z).
  function labelEast(x, y, z, w, h, X, Y, W, H) {
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      print.push(x, y + h * (b - 0.5), -(z + w * (a - 0.5)))
      uv.push((X + W * a) / 1024, 1 - (Y + H * (1 - b)) / 1024)
    }
  }
  // Framed Exploded-Robot Blueprint Schematic UV plate on bay 0 pegboard (z = 73.1 - 0.56 = 72.54)
  labelEast(-19.66, 2.52, 72.54, 1.04, 0.54, 4, 436, 504, 264)
  // Rear RELAY WORKS sign beam hung from ceiling with smiling golden gear emblem!
  const signX = -9.045
  casework(signX, 4.156, 81.416, 6.45, 1.18, 0.34, rib, 0.78)
  box(signX, 4.73, 81.25, 6.25, 0.065, 0.08, amber)
  box(signX, 4.745, 81.23, 6.1, 0.025, 0.04, lemon)
  label(signX - 0.17, 4.224, 81.242, 5.031, 0.786, 2, 2, 1020, 144)
  for (const j of [-1, 1]) {
    box(signX + j * 2.201, 4.957, 81.436, 0.105, 0.66, 0.155, navy)
    box(signX + j * 1.258, 3.753, 81.228, 2.28, 0.065, 0.078, pink)
    box(signX + j * 0.185, 3.753, 81.204, 0.2, 0.135, 0.115, rose)
    box(signX + j * 0.076, 3.753, 81.218, 0.082, 0.05, 0.076, lemon)
  }
  // Sculpted 10-tooth smiling golden gear on the east end of the RELAY WORKS sign!
  const gx = signX + 2.62,
    gy = 4.236
  gear3d(gx, gy, 81.2, 0.38, 0.25, 10, 0.095, gold, lemon)
  cyl(gx, gy, 81.14, 0.18, 0.035, gold, 12)
  for (const s of [-1, 1]) cyl(gx + s * 0.068, gy + 0.045, 81.11, 0.028, 0.025, ink, 8)
  path(
    [[gx - 0.08, gy - 0.03, 81.11], [gx - 0.035, gy - 0.075, 81.11], [gx + 0.035, gy - 0.075, 81.11], [gx + 0.08, gy - 0.03, 81.11]],
    0.026,
    0.024,
    ink,
  )
  // Control bay pixel-duel monitor screen
  label(-14, 1.425, 71.971, 3.435, 0.772, 2, 162, 1020, 252)
  // Front pitches on G1/I (atlas + feature kits), twin paint assortments & 30 boxed walker kits on G1/W.
  // Keep cast tabs clear!
  for (let i = 4; i < 11; i++) {
    // the west end stays open for the model paints
    const x = -13.52 + i * 0.4
    label(x, 0.71, 75.551, 0.344, 0.44, 128 * (i % 8) + 2, 722 + 152 * Math.floor(i / 8), 124, 148)
    if (i % 3 === 1)
      path(
        [[x - 0.077, 0.927, 75.628], [x - 0.06, 0.982, 75.628], [x + 0.06, 0.982, 75.628], [x + 0.077, 0.927, 75.628]],
        0.021,
        0.026,
        gold,
      )
  }
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 2; j++) {
      const k = (Math.floor(i / 2) + j * 5) % 16
      label(-12.8 + i * 0.4, 0.68 + 0.6 * j, 81.05, 0.328, 0.474, 128 * (k % 8) + 2, 722 + 152 * Math.floor(k / 8), 124, 148)
    }
  // Four merged draw calls total (+2 delta): opaque enamel, shared 1024px print sheet, additive glow & soft floor AO.
  const mkGeo = (P, R, I) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(R, 3))
    g.setIndex(I)
    return g
  }
  const plates = new T.BufferGeometry()
  plates.setAttribute('position', new T.Float32BufferAttribute(print, 3))
  plates.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const enamel = new T.Mesh(mkGeo(pos, rgb, idx), new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  enamel.name = 'Relay Works · magnetic assembly and tabletop duel'
  thin(enamel)
  const designs = new T.Mesh(plates, paper)
  designs.name = 'Relay Works · enamel sign, pixel duel, blueprint and carton wraps'
  const glowFx = new T.Mesh(
    mkGeo(gPos, gRgb, gIdx),
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    }),
  )
  glowFx.name = 'Relay Works · skylight cones, magnetic snap glow and floor bounce'
  const floorAo = new T.Mesh(
    mkGeo(sPos, sRgb, sIdx),
    new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide}),
  )
  floorAo.name = 'Relay Works · painted floor and diorama contact shadows'
  group.add(enamel, designs, glowFx, floorAo)
}
