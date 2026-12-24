// Distinct low-poly alien bodies, faces, costumes, hands, tools and stalls for the eight park hosts.
// Model builder coords: x right (seen from front), y up from floor (0), z north (negative = front, positive = back).
import {mix, sunlit, shaded, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {model} from '../motion/machine-kit.mjs'
import {ease01} from '../core/math.mjs'

export const INK = '#171522'

// [land, level, x, north, way they look (0 south), kind, name, line]
export const HOSTS = [
  ['pipe', '0', -19.4, 24, 1, 'fitter', 'Pipe fitter', 'One more turn and the goo behaves.'],
  ['tide', '0', -32.6, 44.4, 0, 'keeper', 'Lagoon keeper', 'I skim the lagoon so the lights can see themselves.'],
  ['orchard', '0', 30, 26, 3, 'steward', 'Tumble steward', 'Shoes off, hops on. I will watch the hoop.'],
  ['dig', '0', -18.3, 67, 1, 'usher', 'Grin usher', 'This way. I have the lamp, you have the nerve.'],
  ['collect', '1', -2, 61.8, 0, 'appraiser', 'Appraiser', 'Hmm. A fine one. Turn it to the light.'],
  ['paper', '2', -8.8, 9.2, 0, 'folder', 'Paper folder', 'Crease twice and it wants to fly.'],
  ['orchard', '2', 23.8, 32.8, 3, 'gardener', 'Gardener', 'Every seed here gets a name before lunch.'],
  // the one on the rail platform, seeing the trains off
  ['yard', '0', 66.6, 11, 1, 'porter', 'Platform porter', 'Mind the lit line. The next one is always worth the wait.'],
]

export const SKIN = {
  fitter: '#c9f0d0',
  keeper: '#9fd8ff',
  steward: '#ffd9a8',
  usher: '#d8c4ff',
  appraiser: '#f4b8cf',
  folder: '#ffe59a',
  gardener: '#b8e89a',
  porter: '#a8e4d8',
}

// Per-host head neck pivot [x, y, z] and shoulder pivots, in WebGL group coords (z positive = front).
export const PIVOTS = {
  porter: {head: [0, 1.06, 0], left: [-0.275, 0.94, 0], right: [0.275, 0.94, 0]},
  usher: {head: [0, 1.03, 0.11], left: [-0.19, 0.88, 0.06], right: [0.19, 0.88, 0.06]},
  keeper: {head: [0, 1.15, 0], left: [-0.17, 1.01, 0], right: [0.17, 1.01, 0]},
  fitter: {head: [0, 0.77, 0], left: [-0.275, 0.66, 0], right: [0.275, 0.66, 0]},
  appraiser: {head: [0, 0.98, 0.02], left: [-0.22, 0.85, 0.01], right: [0.22, 0.85, 0.01]},
  gardener: {head: [0, 0.99, 0], left: [-0.24, 0.86, 0], right: [0.24, 0.86, 0]},
  steward: {head: [0, 0.93, 0], left: [-0.25, 0.79, 0], right: [0.25, 0.79, 0]},
  folder: {head: [0, 1.02, 0], left: [-0.22, 0.90, 0], right: [0.22, 0.90, 0]},
}

// ---- shared low-poly craft helpers ----

// Emit a single triangle with outward winding relative to `ref` (builder coords: z < 0 is front).
function triOut(b, p0, p1, p2, ref, o) {
  const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = -(p1[2] - p0[2])
  const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = -(p2[2] - p0[2])
  const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
  const mx = (p0[0] + p1[0] + p2[0]) / 3 - ref[0]
  const my = (p0[1] + p1[1] + p2[1]) / 3 - ref[1]
  const mz = -((p0[2] + p1[2] + p2[2]) / 3 - ref[2])
  if (nx * mx + ny * my + nz * mz >= 0) b.tri(p0, p1, p2, o)
  else b.tri(p0, p2, p1, o)
}

function quadOut(b, a, c, d, e, ref, o) {
  triOut(b, a, c, d, ref, o)
  triOut(b, a, d, e, ref, o)
}

// Closed tapered lofted hull through rings of equal length, automatically oriented outward.
function loft(b, rings, cList, capBot = true, capTop = true) {
  const n = rings[0].length
  const midOf = r => {
    let x = 0, y = 0, z = 0
    for (const p of r) { x += p[0]; y += p[1]; z += p[2] }
    return [x / n, y / n, z / n]
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const r0 = rings[k], r1 = rings[k + 1]
    const m0 = midOf(r0), m1 = midOf(r1)
    const ref = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, (m0[2] + m1[2]) / 2]
    const col = Array.isArray(cList) ? cList[Math.min(k, cList.length - 1)] : cList
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const c = typeof col === 'function' ? col(i, k) : col
      quadOut(b, r0[i], r0[j], r1[j], r1[i], ref, {c})
    }
  }
  if (capBot) {
    const r0 = rings[0], m0 = midOf(r0), m1 = midOf(rings[1])
    const ref = [m1[0], m1[1], m1[2]]
    const c = Array.isArray(cList) ? (typeof cList[0] === 'function' ? cList[0](0, 0) : cList[0]) : cList
    for (let i = 0; i < n; i++) triOut(b, m0, r0[i], r0[(i + 1) % n], ref, {c})
  }
  if (capTop) {
    const rL = rings.at(-1), mL = midOf(rL), mP = midOf(rings.at(-2))
    const ref = [mP[0], mP[1], mP[2]]
    const col = Array.isArray(cList) ? cList.at(-1) : cList
    const c = typeof col === 'function' ? col(0, rings.length - 2) : col
    for (let i = 0; i < n; i++) triOut(b, mL, rL[i], rL[(i + 1) % n], ref, {c})
  }
}

function ringPts(n, y, rx, rz, cx = 0, cz = 0, phase = 0, mod = null) {
  return Array.from({length: n}, (_, i) => {
    const a = phase + (tau * i) / n
    const k = mod ? mod(i, a) : 1
    return [cx + rx * k * cos(a), y, cz + rz * k * sin(a)]
  })
}

// Clean, non-intersecting low-poly eye readable at 4 m: stacked front discs/bevels so rim, sclera, pupil & glint never clip.
function eye(b, x, y, z, r, {rim = null, pupil = 0.48, sy = 1.06, glint = true, px = 0, py = 0, ry = 0} = {}) {
  const n = 10
  if (rim) b.cyl(r * 1.18, 0.014, x, y, z + 0.008, {c: rim, rx: PI / 2, ry, s: [1, 1, sy], n})
  b.cyl(r, 0.016, x, y, z - 0.002, {c: '#ffffff', glow: true, rx: PI / 2, ry, s: [1, 1, sy], n})
  b.cyl(r * pupil, 0.012, x + px * r, y + py * r, z - 0.011, {c: INK, glow: true, rx: PI / 2, ry, s: [1, 1, sy], n: 8})
  if (glint) b.cyl(r * 0.23, 0.008, x + (px + 0.24) * r, y + (py + 0.24) * r, z - 0.017, {c: '#ffffff', glow: true, rx: PI / 2, ry, n: 6})
}

// Crisp faceted brow ridge.
function brow(b, x, y, z, w, h, d, rz, c, ry = 0) {
  b.box(w, h, d, x, y, z, {c, rz, ry})
}

// Sculpted low-poly 3-fingered alien hand (budget-conscious, crisp silhouette).
function alienHand(b, x, y, z, side, c, {scale = 1, cuff = null, cuffC = null, mitten = false, folded = false} = {}) {
  const s = scale
  if (cuff) b.cyl(cuff[0], cuff[1], x, y + cuff[2], z, {c: cuffC, n: 7})
  if (mitten) {
    b.ball(0.07 * s, x, y, z, {c, s: [1.05, 1.15, 0.92], detail: 1})
    b.ball(0.036 * s, x - side * 0.052 * s, y + 0.016 * s, z - 0.032 * s, {c, detail: 0})
    return
  }
  if (folded) {
    const r0 = ringPts(4, y + 0.03 * s, 0.045 * s, 0.025 * s, x, z, PI / 4)
    const r1 = ringPts(4, y - 0.04 * s, 0.056 * s, 0.022 * s, x + side * 0.01 * s, z - 0.02 * s, PI / 4)
    const tip = [x + side * 0.01 * s, y - 0.1 * s, z - 0.04 * s]
    loft(b, [r0, r1], c, true, false)
    for (let i = 0; i < 4; i++) triOut(b, r1[i], r1[(i + 1) % 4], tip, [x, y - 0.02 * s, z], {c: i % 2 ? c : shaded(c, 0.14)})
    return
  }
  b.box(0.068 * s, 0.064 * s, 0.044 * s, x, y, z, {c})
  b.bar([[x - side * 0.026 * s, y + 0.008 * s, z - 0.01 * s], [x - side * 0.054 * s, y - 0.026 * s, z - 0.04 * s]], 0.015 * s, {c, n: 4, smooth: false})
  for (const [fx, fz] of [[-0.017, -0.012], [0.02, -0.006]]) {
    b.bar(
      [
        [x + side * fx * s, y - 0.022 * s, z + fz * s],
        [x + side * fx * 1.05 * s, y - 0.072 * s, z + (fz - 0.024) * s],
      ],
      t => (0.016 - 0.004 * t) * s,
      {c, n: 4, smooth: false},
    )
  }
}

// Closed flat-folded blade/panel with thickness so there are never holes or single-sided backfaces.
function flatFold(b, pts, thick, cFront, cBack = cFront) {
  const [a, c, d] = pts
  const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2]
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
  const l = Math.hypot(nx, ny, nz) || 1
  nx = (nx / l) * thick * 0.5
  ny = (ny / l) * thick * 0.5
  nz = (nz / l) * thick * 0.5
  const A = pts.map(p => [p[0] + nx, p[1] + ny, p[2] + nz])
  const B = pts.map(p => [p[0] - nx, p[1] - ny, p[2] - nz])
  const ref = [(a[0] + c[0] + d[0]) / 3, (a[1] + c[1] + d[1]) / 3, (a[2] + c[2] + d[2]) / 3]
  triOut(b, A[0], A[1], A[2], ref, {c: cFront})
  triOut(b, B[0], B[1], B[2], ref, {c: cBack})
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3
    quadOut(b, A[i], A[j], B[j], B[i], ref, {c: cBack})
  }
}

// =========================================================================
// 1. PORTER — Rail Station: broad-chested, double row of buttons, tall cap,
//    whistle, signal disc, stands ramrod straight. Zero antennae.
// =========================================================================
function buildPorter(L) {
  const skin = SKIN.porter,
    skinShade = shaded(skin, 0.2),
    coat = L.wall[1], // terracotta #c4633f
    coatLight = L.wall[2], // #eb9360
    coatDark = L.wall[0], // #8c3f30
    pants = '#2b3944',
    boot = '#1c242c',
    brass = '#f0bd55',
    silver = L.metal[0], // #b4c2cf
    cream = '#f6ebd4'

  const body = model(b => {
    // Planted squared station boots & straight pressed trousers
    for (const s of [-1, 1]) {
      const x = s * 0.122
      b.chamfer(0.11, 0.082, 0.185, x, 0.041, -0.025, {c: boot, r: 0.016})
      b.box(0.114, 0.02, 0.19, x, 0.01, -0.025, {c: INK})
      b.cyl(0.06, 0.34, x, 0.24, 0, {c: pants, n: 8, r2: 0.07})
      b.box(0.016, 0.31, 0.024, x + s * 0.06, 0.24, 0, {c: brass})
    }
    // Broad heroic inverted-trapezoid coat torso
    const hemR = ringPts(10, 0.39, 0.235, 0.18, 0, 0, PI / 10)
    const waistR = ringPts(10, 0.56, 0.205, 0.16, 0, 0, PI / 10)
    const chestR = ringPts(10, 0.86, 0.285, 0.195, 0, 0, PI / 10)
    const shR = ringPts(10, 0.99, 0.275, 0.17, 0, 0, PI / 10)
    const collarR = ringPts(10, 1.05, 0.13, 0.12, 0, 0, PI / 10)
    loft(b, [hemR, waistR, chestR, shR, collarR], [coatDark, coat, coat, coatLight])

    // Standing high mandarin collar with brass rim
    b.cyl(0.128, 0.075, 0, 1.05, 0, {c: coatDark, n: 10, r2: 0.114})
    b.ring(0.12, 0.012, 0, 1.08, 0, {c: brass, rx: PI / 2, m: 4, n: 10})

    // Crisp dark double-breasted front plastron panel (strong grayscale value separation!)
    b.chamfer(0.22, 0.42, 0.036, 0, 0.77, -0.185, {c: coatDark, r: 0.01, top: [1.18, 1]})
    // Bright cream shirt-front V at throat
    flatFold(b, [[-0.07, 1.02, -0.155], [0.07, 1.02, -0.155], [0, 0.89, -0.208]], 0.014, cream, cream)
    // Double row of 4 gleaming brass buttons (8 total)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const y = 0.62 + i * 0.095
        const bx = s * (0.064 + i * 0.011)
        b.cyl(0.019, 0.015, bx, y, -0.206 - i * 0.002, {c: brass, rx: PI / 2, n: 6})
      }
    }
    // Broad brass shoulder epaulets (squared station-master silhouette!)
    for (const s of [-1, 1]) {
      b.box(0.13, 0.034, 0.11, s * 0.24, 1.005, 0, {c: coatDark, rz: -s * 0.14})
      b.box(0.122, 0.016, 0.09, s * 0.245, 1.025, 0, {c: brass, rz: -s * 0.14})
      b.cyl(0.024, 0.088, s * 0.305, 0.99, 0, {c: brass, rx: PI / 2, n: 6})
    }
    // Station belt & bold brass buckle
    b.cyl(0.218, 0.055, 0, 0.56, 0, {c: boot, n: 10, s: [1, 1, 0.78]})
    b.box(0.09, 0.068, 0.03, 0, 0.56, -0.178, {c: brass})
    b.box(0.044, 0.036, 0.036, 0, 0.56, -0.182, {c: boot})

    // Brass station whistle tucked cleanly along lanyard cord across chest
    b.bar([[-0.18, 0.99, -0.135], [-0.06, 0.83, -0.208], [0.06, 0.71, -0.208]], 0.008, {c: brass, n: 4, smooth: false})
    b.cyl(0.02, 0.07, 0.075, 0.695, -0.212, {c: brass, rz: 0.55, n: 6})
    b.ball(0.026, 0.10, 0.675, -0.212, {c: brass, detail: 0})

    // DESIGNED BACK: tailored coat seams, back waist half-belt with 2 brass buttons, split vent, flat ticket pouch
    b.box(0.026, 0.42, 0.02, 0, 0.77, 0.185, {c: coatDark})
    b.box(0.20, 0.048, 0.028, 0, 0.56, 0.17, {c: coatDark})
    for (const s of [-1, 1]) b.cyl(0.017, 0.016, s * 0.075, 0.56, 0.188, {c: brass, rx: PI / 2, n: 6})
    b.box(0.038, 0.16, 0.024, 0, 0.46, 0.178, {c: pants})
    b.box(0.105, 0.135, 0.05, -0.16, 0.50, 0.155, {c: '#5a3222', ry: -0.35})
    b.box(0.028, 0.024, 0.018, -0.17, 0.52, 0.182, {c: brass, ry: -0.35})
  })

  const head = model(b => {
    // Sculpted angular alien head: wide high cheeks tapering to neat pointed chin, side gill-flanges (zero antennae!)
    const neckR = ringPts(8, 0.0, 0.09, 0.088, 0, 0, PI / 8)
    const jawR = ringPts(8, 0.075, 0.14, 0.14, 0, -0.02, PI / 8)
    const cheekR = ringPts(8, 0.195, 0.215, 0.185, 0, -0.01, PI / 8)
    const browR = ringPts(8, 0.295, 0.205, 0.185, 0, -0.015, PI / 8)
    const crownR = ringPts(8, 0.36, 0.18, 0.17, 0, 0, PI / 8)
    loft(b, [neckR, jawR, cheekR, browR, crownR], [skinShade, skin, skin, skin])

    // Ridged rail-alien side gill-fins (distinctly alien!)
    for (const s of [-1, 1]) {
      flatFold(b, [[s * 0.19, 0.25, 0.02], [s * 0.275, 0.27, 0.05], [s * 0.21, 0.15, 0.03]], 0.024, skinShade, coatDark)
      b.box(0.022, 0.065, 0.026, s * 0.23, 0.22, 0.03, {c: brass, rz: -s * 0.2})
    }

    // Crisp face readable at 4 m
    for (const s of [-1, 1]) {
      eye(b, s * 0.088, 0.215, -0.188, 0.056, {rim: coatDark, pupil: 0.48, sy: 1.05})
      brow(b, s * 0.09, 0.285, -0.192, 0.105, 0.022, 0.03, -s * 0.1, coatDark)
    }
    b.box(0.032, 0.044, 0.036, 0, 0.172, -0.195, {c: skinShade})
    b.bar([[-0.062, 0.105, -0.168], [0, 0.092, -0.184], [0.062, 0.105, -0.168]], 0.012, {c: INK, n: 4, smooth: false})

    // TALL STATION CAP (unmistakable tall drum crown, gleaming visor peak, winged badge, total height ~1.67 m)
    b.cyl(0.20, 0.065, 0, 0.38, 0, {c: coatDark, n: 10})
    b.cyl(0.20, 0.17, 0, 0.498, 0, {c: coat, n: 10, r2: 0.24})
    b.cyl(0.24, 0.022, 0, 0.59, 0, {c: coatLight, n: 10, r2: 0.215})
    b.ring(0.202, 0.013, 0, 0.41, 0, {c: brass, rx: PI / 2, m: 4, n: 10})
    // Visor peak projecting forward
    b.box(0.26, 0.024, 0.145, 0, 0.355, -0.185, {c: boot, rx: 0.18})
    b.box(0.23, 0.012, 0.032, 0, 0.365, -0.25, {c: silver, rx: 0.18})
    // Winged brass station badge on front of cap
    b.box(0.075, 0.075, 0.026, 0, 0.50, -0.228, {c: brass, rz: PI / 4})
    b.ball(0.024, 0, 0.50, -0.242, {c: '#6dff8c', detail: 0})
    for (const s of [-1, 1]) b.box(0.058, 0.02, 0.016, s * 0.072, 0.50, -0.222, {c: silver, rz: s * 0.2})
  })

  const makeArm = (side, withTool) =>
    model(b => {
      b.ball(0.066, 0, 0, 0, {c: coat, detail: 1})
      b.bar([[0, 0, 0], [side * 0.042, -0.19, -0.015], [side * 0.048, -0.37, -0.05]], t => 0.054 - 0.01 * t, {c: coat, n: 6, smooth: false})
      b.cyl(0.052, 0.045, side * 0.048, -0.34, -0.045, {c: coatDark, n: 7})
      b.ring(0.053, 0.008, side * 0.048, -0.325, -0.045, {c: brass, rx: PI / 2, m: 4, n: 7})
      const hx = side * 0.048, hy = -0.39, hz = -0.055
      alienHand(b, hx, hy, hz, side, cream, {scale: 0.92})
      if (withTool) {
        // Signal disc paddle: wooden handle, brass bezel, glowing green lens + dark/brass reverse
        b.bar([[hx, hy + 0.04, hz], [hx, hy - 0.34, hz - 0.03]], 0.017, {c: '#7a4526', n: 5, smooth: false})
        b.ring(0.118, 0.02, hx, hy - 0.45, hz - 0.03, {c: brass, m: 4, n: 10})
        b.cyl(0.104, 0.018, hx, hy - 0.45, hz - 0.036, {c: '#6dff8c', glow: true, rx: PI / 2, n: 10})
        b.cyl(0.104, 0.016, hx, hy - 0.45, hz - 0.022, {c: coatDark, rx: PI / 2, n: 10})
        b.cyl(0.052, 0.018, hx, hy - 0.45, hz - 0.016, {c: brass, rx: PI / 2, n: 8})
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 2. USHER — Fossil Dig / Grin: narrow, bowed forward, tail coat in two
//    points, lantern held low, lit chin, long sly smile, pillbox hat.
// =========================================================================
function buildUsher(L) {
  const skin = SKIN.usher,
    skinShade = shaded(skin, 0.22),
    litChin = '#ffe29c',
    coat = L.wall[0], // deep violet #664a90
    coatMid = mix(L.wall[0], L.wall[1], 0.42),
    vest = L.wall[2], // pale lilac #dcc4f4
    brass = L.metal[0], // #e9d8b0
    pop = L.pop, // #55e0d2 teal cravat
    boot = '#241b38'

  const body = model(b => {
    // Slender legs slightly pitched forward, narrow pointed theatre boots
    for (const s of [-1, 1]) {
      const x = s * 0.095
      b.chamfer(0.08, 0.066, 0.18, x, 0.033, -0.04, {c: boot, r: 0.014, top: [0.85, 0.85]})
      b.bar([[x, 0.06, 0.0], [x, 0.26, -0.03], [x * 0.9, 0.46, 0.01]], t => 0.043 + 0.008 * t, {c: boot, n: 6, smooth: false})
    }
    // Narrow, visibly BOWED-FORWARD torso
    const hipR = ringPts(8, 0.45, 0.165, 0.13, 0, 0.02, PI / 8)
    const waistR = ringPts(8, 0.62, 0.145, 0.12, 0, -0.01, PI / 8)
    const chestR = ringPts(8, 0.84, 0.185, 0.145, 0, -0.06, PI / 8)
    const shR = ringPts(8, 0.97, 0.175, 0.135, 0, -0.095, PI / 8)
    const neckR = ringPts(8, 1.04, 0.09, 0.085, 0, -0.11, PI / 8)
    loft(b, [hipR, waistR, chestR, shR, neckR], [coat, coat, coatMid, coat])

    // Pale vest front & teal cravat for sharp value contrast
    b.box(0.145, 0.33, 0.038, 0, 0.74, -0.165, {c: vest, rx: 0.22})
    for (const s of [-1, 1]) b.box(0.04, 0.34, 0.025, s * 0.09, 0.77, -0.175, {c: coat, rx: 0.22, rz: s * 0.12})
    for (let i = 0; i < 3; i++) b.ball(0.014, 0, 0.64 + i * 0.068, -0.175 - i * 0.015, {c: brass, detail: 0})
    b.box(0.066, 0.09, 0.03, 0, 0.93, -0.195, {c: pop, rx: 0.22})
    b.ball(0.016, 0, 0.94, -0.214, {c: brass, detail: 0})

    // High dramatic flared theatre collar wrapping behind neck
    for (const s of [-1, 1]) {
      flatFold(b, [[s * 0.08, 0.96, -0.14], [s * 0.15, 1.07, -0.06], [0, 1.09, 0.02]], 0.022, coat, coatMid)
    }

    // SIGNATURE TWO-POINTED TAIL COAT sweeping dramatically behind legs (symmetrical deep violet outer + dark lining)
    const coatBack = shaded(coat, 0.2)
    for (const s of [-1, 1]) {
      const topIn = [s * 0.02, 0.56, 0.13]
      const topOut = [s * 0.155, 0.58, 0.07]
      const midIn = [s * 0.045, 0.34, 0.20]
      const midOut = [s * 0.175, 0.35, 0.15]
      const tip = [s * 0.115, 0.12, 0.28]
      flatFold(b, [topIn, topOut, midOut], 0.024, coat, coatBack)
      flatFold(b, [topIn, midOut, midIn], 0.024, coat, coatBack)
      flatFold(b, [midIn, midOut, tip], 0.022, coat, coatBack)
      b.cyl(0.018, 0.016, s * 0.065, 0.58, 0.135, {c: brass, rx: PI / 2, n: 6})
    }
    b.bar([[-0.15, 0.60, -0.02], [0, 0.59, 0.12], [0.15, 0.60, -0.02]], 0.011, {c: brass, n: 4, smooth: false})
  })

  const head = model(b => {
    // Narrow elongated crescent-cheeked alien head with warm lantern-lit chin, zero antennae!
    const neckR = ringPts(8, -0.01, 0.075, 0.075, 0, 0, PI / 8)
    const chinR = ringPts(8, 0.065, 0.115, 0.148, 0, -0.042, PI / 8)
    const mouthR = ringPts(8, 0.15, 0.155, 0.165, 0, -0.025, PI / 8)
    const eyeR = ringPts(8, 0.26, 0.17, 0.17, 0, -0.015, PI / 8)
    const crownR = ringPts(8, 0.355, 0.13, 0.155, 0, 0.015, PI / 8)
    loft(b, [neckR, chinR, mouthR, eyeR, crownR], [litChin, mix(skin, litChin, 0.52), skin, skinShade])
    // Explicit warm lit chin highlight facet underneath
    b.box(0.105, 0.04, 0.088, 0, 0.052, -0.142, {c: litChin})

    // Sleek swept-back skull crest ridge
    flatFold(b, [[0, 0.33, -0.05], [0, 0.38, 0.12], [0, 0.23, 0.22]], 0.036, skinShade, skinShade)

    // Sly half-lidded eyes + cleanly raised mischievous brows
    for (const s of [-1, 1]) {
      eye(b, s * 0.076, 0.238, -0.172, 0.048, {rim: coat, pupil: 0.48, sy: 0.86, py: -0.05})
      // Crisp upper sly hood lid
      b.box(0.098, 0.02, 0.034, s * 0.078, 0.272, -0.18, {c: coat, rz: s * 0.16})
      brow(b, s * 0.08, 0.312, -0.176, 0.095, 0.017, 0.026, s * 0.22, INK)
    }
    // LONG SLY SMILE spanning cheek to cheek with upturned corners
    b.bar(
      [
        [-0.128, 0.168, -0.122],
        [-0.07, 0.118, -0.175],
        [0, 0.104, -0.194],
        [0.07, 0.118, -0.175],
        [0.128, 0.168, -0.122],
      ],
      0.012,
      {c: INK, n: 4, smooth: false},
    )
    b.box(0.072, 0.016, 0.014, 0, 0.116, -0.19, {c: '#ffffff'})

    // PILLBOX HAT perched jauntily on top with gold band & tassel
    b.at(0.02, 0.35, 0, -0.15, () => {
      b.cyl(0.135, 0.145, 0, 0.07, 0, {c: coat, n: 10, rx: 0.14, rz: -0.12, r2: 0.142})
      b.ring(0.138, 0.014, 0, 0.025, 0, {c: brass, rx: PI / 2 + 0.14, rz: -0.12, m: 4, n: 10})
      b.bar([[0.13, 0.12, 0], [0.165, 0.05, -0.03], [0.175, -0.02, -0.04]], 0.009, {c: brass, n: 4, smooth: false})
      b.ball(0.022, 0.175, -0.035, -0.04, {c: pop, detail: 0})
    })
  })

  const makeArm = (side, withLantern) =>
    model(b => {
      b.ball(0.052, 0, 0, 0, {c: coat, detail: 1})
      b.bar([[0, 0, 0], [side * 0.055, -0.19, -0.03], [side * 0.065, -0.37, -0.09]], t => 0.042 - 0.008 * t, {c: coat, n: 6, smooth: false})
      const hx = side * 0.065, hy = -0.39, hz = -0.10
      alienHand(b, hx, hy, hz, side, skin, {scale: 0.85, cuff: [0.044, 0.045, 0.045], cuffC: vest})
      if (withLantern) {
        // Caged brass lantern counter-pitched so it hangs plumb vertical when the usher holds it low in front!
        const tilt = 0.62 // builder +rx pitches bottom toward +z (back), compensating arm rx = -0.70!
        const lx = hx, ly = hy - 0.05, lz = hz - 0.02
        const pt = d => [lx, ly - d * cos(tilt), lz + d * sin(tilt)]
        const pMid = pt(0.19), pTop = pt(0.09), pBot = pt(0.28)
        b.bar([[lx, ly, lz], pTop], 0.01, {c: brass, n: 4, smooth: false})
        b.ring(0.034, 0.009, ...pt(0.06), {c: brass, m: 4, n: 8})
        b.cyl(0.086, 0.036, ...pTop, {c: coat, n: 8, r2: 0.044, rx: tilt})
        b.cyl(0.066, 0.16, ...pMid, {c: '#ffdf8a', glow: true, n: 8, rx: tilt})
        for (let i = 0; i < 4; i++) {
          const a = PI / 4 + (PI / 2) * i
          const rxOff = 0.072 * cos(a), rzOff = 0.072 * sin(a)
          b.bar(
            [
              [pTop[0] + rxOff, pTop[1] + rzOff * sin(tilt), pTop[2] + rzOff * cos(tilt)],
              [pBot[0] + rxOff, pBot[1] + rzOff * sin(tilt), pBot[2] + rzOff * cos(tilt)],
            ],
            0.009,
            {c: brass, n: 4, smooth: false},
          )
        }
        b.cyl(0.094, 0.034, ...pBot, {c: brass, n: 8, r2: 0.074, rx: tilt})
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 3. KEEPER — Agate Lagoon: tall & thin like a reed, broad lily-pad hat
//    with drops of water hanging from brim, long arms, webbed feet.
// =========================================================================
function buildKeeper(L) {
  const skin = SKIN.keeper,
    skinShade = shaded(skin, 0.22),
    tunic = L.wall[1], // #59438c
    tunicDark = L.wall[0], // #2f2350
    tunicLight = L.wall[2], // #8a6fba
    bronze = L.metal[0], // #e0a34a
    bronzeDark = L.metal[1], // #8d5a2b
    water = L.water, // #39d8e6
    padDark = L.leaf[0], // #1f7f83
    padMid = L.leaf[1], // #3fb7a6
    lotus = L.pop // #ff8fb0

  const body = model(b => {
    // Tall reed legs + bold unmistakable wide 3-toed WEBBED FEET!
    for (const s of [-1, 1]) {
      const x = s * 0.118
      b.bar([[x, 0.035, 0.01], [x, 0.27, -0.015], [x * 0.9, 0.52, 0]], t => 0.038 + 0.008 * t, {c: skinShade, n: 6, smooth: false})
      b.cyl(0.048, 0.035, x, 0.06, 0, {c: tunicDark, n: 6})
      const heel = [x, 0.026, 0.05]
      const toes = [
        [x + s * 0.105, 0.02, -0.15],
        [x + s * 0.01, 0.02, -0.19],
        [x - s * 0.076, 0.02, -0.14],
      ]
      for (const tip of toes) b.bar([heel, tip], t => 0.028 - 0.012 * t, {c: skin, n: 5, smooth: false})
      flatFold(b, [heel, toes[0], toes[1]], 0.018, water, padDark)
      flatFold(b, [heel, toes[1], toes[2]], 0.018, water, padDark)
    }

    // Tall, slender REED-LIKE body in cohesive layered lagoon tunic (vertical value break, no messy horizontal stripe!)
    const hemR = ringPts(8, 0.44, 0.20, 0.165, 0, 0, PI / 8)
    const hipR = ringPts(8, 0.62, 0.165, 0.14, 0, 0, PI / 8)
    const waistR = ringPts(8, 0.78, 0.145, 0.125, 0, 0, PI / 8)
    const chestR = ringPts(8, 0.98, 0.17, 0.14, 0, 0, PI / 8)
    const shR = ringPts(8, 1.09, 0.155, 0.125, 0, 0, PI / 8)
    const neckR = ringPts(8, 1.15, 0.08, 0.08, 0, 0, PI / 8)
    loft(b, [hemR, hipR, waistR, chestR, shR, neckR], [tunicDark, tunic, tunic, tunic, tunicLight])

    // Vertical aqua-trimmed front reed-tabard stripe for crisp front readability
    b.box(0.08, 0.56, 0.026, 0, 0.76, -0.142, {c: tunicDark})
    b.box(0.042, 0.54, 0.03, 0, 0.76, -0.146, {c: padMid})

    // Overlapping reed-leaf collar petals around shoulders
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      const p0 = [0.09 * cos(a - 0.35), 1.07, 0.085 * sin(a - 0.35)]
      const p1 = [0.09 * cos(a + 0.35), 1.07, 0.085 * sin(a + 0.35)]
      const tip = [0.19 * cos(a), 0.96, 0.165 * sin(a)]
      flatFold(b, [p0, p1, tip], 0.018, padMid, padDark)
    }
    // Bronze reed-sash & glowing aqua drop clasp
    b.cyl(0.158, 0.048, 0, 0.77, 0, {c: bronze, n: 8, s: [1, 1, 0.88]})
    b.ball(0.036, 0, 0.75, -0.158, {c: water, detail: 0, s: [0.85, 1.35, 0.65]})
    b.cyl(0.204, 0.04, 0, 0.46, 0, {c: padMid, n: 8, s: [1, 1, 0.84]})

    // DESIGNED BACK: woven bronze reed catch-creel strapped vertically to upper-mid back
    b.bar([[-0.12, 1.06, -0.05], [-0.14, 0.95, 0.14], [-0.07, 0.80, 0.16]], 0.011, {c: bronzeDark, n: 4, smooth: false})
    b.bar([[0.12, 1.06, -0.05], [0.14, 0.95, 0.14], [0.07, 0.80, 0.16]], 0.011, {c: bronzeDark, n: 4, smooth: false})
    b.lathe([[0.06, 0], [0.105, 0.12], [0.095, 0.28], [0.07, 0.32]], 0, 0.68, 0.21, {c: [bronzeDark, bronze], n: 8, rx: 0.1})
    b.ring(0.082, 0.012, 0, 0.99, 0.22, {c: padMid, rx: PI / 2 + 0.1, m: 4, n: 8})
  })

  const head = model(b => {
    // Slender reed neck + elongated water-drop alien head, zero antennae!
    b.cyl(0.068, 0.11, 0, 0.05, 0, {c: skinShade, n: 8})
    const jawR = ringPts(8, 0.10, 0.125, 0.125, 0, -0.01, PI / 8)
    const cheekR = ringPts(8, 0.20, 0.175, 0.165, 0, -0.01, PI / 8)
    const browR = ringPts(8, 0.31, 0.17, 0.16, 0, 0, PI / 8)
    const topR = ringPts(8, 0.38, 0.12, 0.12, 0, 0, PI / 8)
    loft(b, [jawR, cheekR, browR, topR], [skinShade, skin, skin])

    // Scalloped aquatic cheek-gill fins
    for (const s of [-1, 1]) {
      flatFold(b, [[s * 0.15, 0.24, 0.02], [s * 0.245, 0.22, 0.08], [s * 0.15, 0.15, 0.03]], 0.018, water, padDark)
      flatFold(b, [[s * 0.14, 0.17, 0.02], [s * 0.22, 0.13, 0.07], [s * 0.12, 0.10, 0.02]], 0.016, padMid, padDark)
    }

    // Serene lagoon face readable at 4 m
    for (const s of [-1, 1]) {
      eye(b, s * 0.074, 0.23, -0.165, 0.052, {rim: tunicDark, pupil: 0.48, sy: 1.12})
      brow(b, s * 0.078, 0.298, -0.162, 0.088, 0.017, 0.024, s * 0.14, tunicDark)
    }
    b.bar([[-0.058, 0.135, -0.145], [0, 0.118, -0.158], [0.058, 0.135, -0.145]], 0.011, {c: INK, n: 4, smooth: false})

    // BROAD LILY-PAD HAT (radius ~0.42 m, scalloped with V-notch, lotus bud & hanging WATER DROPS!)
    b.lathe([[0.17, 0.34], [0.13, 0.43], [0.05, 0.47], [0.001, 0.48]], 0, 0, 0, {c: [padDark, padMid], n: 10})
    b.ball(0.052, 0.02, 0.50, -0.02, {c: lotus, s: [0.85, 1.3, 0.85], detail: 0})
    for (let i = 0; i < 4; i++) {
      const a = (PI / 2) * i + 0.4
      flatFold(
        b,
        [
          [0.02 + 0.02 * cos(a), 0.46, -0.02 + 0.02 * sin(a)],
          [0.02 + 0.08 * cos(a), 0.51, -0.02 + 0.08 * sin(a)],
          [0.02 + 0.05 * cos(a + 0.5), 0.47, -0.02 + 0.05 * sin(a + 0.5)],
        ],
        0.012,
        lotus,
        sunlit(lotus, 0.35),
      )
    }
    const segs = 11, startA = 0.22, spanA = tau - 0.44
    for (let i = 0; i < segs; i++) {
      const a0 = startA + (spanA * i) / segs
      const a1 = startA + (spanA * (i + 1)) / segs
      const rIn = 0.155, rOut = 0.415 + (i % 2 ? 0.015 : -0.01)
      const yIn = 0.355, yOut = 0.315
      const p0 = [rIn * cos(a0), yIn, rIn * sin(a0)]
      const p1 = [rIn * cos(a1), yIn, rIn * sin(a1)]
      const q0 = [rOut * cos(a0), yOut, rOut * sin(a0)]
      const q1 = [rOut * cos(a1), yOut, rOut * sin(a1)]
      flatFold(b, [p0, q0, q1], 0.02, i % 2 ? padMid : padDark, padDark)
      flatFold(b, [p0, q1, p1], 0.02, i % 2 ? padMid : padDark, padDark)
      if (i % 2 === 0) b.bar([[rIn * cos(a0), yIn + 0.012, rIn * sin(a0)], [rOut * 0.92 * cos(a0), yOut + 0.012, rOut * 0.92 * sin(a0)]], 0.008, {c: sunlit(padMid, 0.3), n: 4, smooth: false})
    }
    for (let i = 0; i < 7; i++) {
      const a = startA + (spanA * (i + 0.5)) / 7
      const r = 0.40
      const dropLen = 0.065 + (i % 3) * 0.028
      const dx = r * cos(a), dz = r * sin(a)
      b.bar([[dx, 0.31, dz], [dx, 0.31 - dropLen, dz]], 0.005, {c: '#9eeee4', n: 4, smooth: false})
      b.ball(0.024, dx, 0.31 - dropLen - 0.016, dz, {c: '#9eeee4', glow: true, s: [0.75, 1.35, 0.75], detail: 0})
    }
  })

  const makeArm = (side, withNet) =>
    model(b => {
      b.ball(0.048, 0, 0, 0, {c: tunic, detail: 1})
      b.bar([[0, 0, 0], [side * 0.06, -0.22, -0.02], [side * 0.07, -0.45, -0.08]], t => 0.036 - 0.008 * t, {c: tunic, n: 6, smooth: false})
      const hx = side * 0.07, hy = -0.47, hz = -0.09
      alienHand(b, hx, hy, hz, side, skin, {scale: 0.95, cuff: [0.04, 0.038, 0.045], cuffC: padMid})
      if (withNet) {
        b.bar([[hx, hy + 0.48, hz + 0.14], [hx, hy - 0.36, hz - 0.62]], 0.016, {c: bronzeDark, n: 5, smooth: false})
        b.ring(0.175, 0.016, hx, hy - 0.40, hz - 0.78, {c: bronze, rx: PI / 2, m: 4, n: 10})
        b.lathe([[0.165, 0], [0.115, -0.10], [0.001, -0.145]], hx, hy - 0.40, hz - 0.78, {c: ['#56d6c4', '#9eeee4'], n: 10})
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 4. FITTER — Pipe Row: short & wide, 4 stubby legs, pipe-collar neck,
//    one big eye behind a brass porthole, one small eye beside it,
//    huge wrench hand. (Host 1 of 2 with antennae: stubby bolt feelers.)
// =========================================================================
function buildFitter(L) {
  const skin = SKIN.fitter,
    skinShade = shaded(skin, 0.22),
    suit = L.wall[0], // dark slate #23282d
    suitMid = L.wall[1], // #46534e
    pipeCol = L.metal[1], // #255c4e
    verdigris = L.metal[0], // #5fbf9d
    brass = '#d9a441',
    copper = '#a8643a',
    steel = '#b2beca',
    pop = L.pop // #b4f53a

  const body = model(b => {
    // FOUR STUBBY SPLAYED LEGS (unmistakable quadruped squat silhouette!)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * 0.195, lz = sz * 0.16
        b.cyl(0.086, 0.07, lx, 0.035, lz, {c: suit, n: 8, r2: 0.074})
        b.cyl(0.08, 0.018, lx, 0.068, lz, {c: brass, n: 8})
        b.bar([[lx, 0.07, lz], [sx * 0.155, 0.28, sz * 0.125]], 0.055, {c: pipeCol, n: 6, smooth: false})
      }
    }

    // SHORT & WIDE riveted boiler-suit torso
    const botR = ringPts(10, 0.22, 0.28, 0.235, 0, 0, PI / 10)
    const bellyR = ringPts(10, 0.42, 0.335, 0.27, 0, 0, PI / 10)
    const chestR = ringPts(10, 0.64, 0.305, 0.24, 0, 0, PI / 10)
    const shR = ringPts(10, 0.72, 0.24, 0.195, 0, 0, PI / 10)
    loft(b, [botR, bellyR, chestR, shR], [suit, suitMid, suit])

    // Heavy flanged PIPE-COLLAR NECK with bolted flange studs!
    b.cyl(0.20, 0.04, 0, 0.735, 0, {c: verdigris, n: 10})
    b.cyl(0.16, 0.09, 0, 0.785, 0, {c: pipeCol, n: 10})
    b.cyl(0.205, 0.036, 0, 0.82, 0, {c: verdigris, n: 10})
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8
      b.cyl(0.016, 0.048, 0.184 * cos(a), 0.825, 0.184 * sin(a), {c: brass, n: 5})
    }

    // Mechanic bib straps, brass buckles, and front pressure dial gauge
    for (const s of [-1, 1]) {
      b.bar([[s * 0.145, 0.72, -0.14], [s * 0.145, 0.64, -0.25], [s * 0.145, 0.44, -0.275]], 0.022, {c: verdigris, n: 4, smooth: false})
      b.box(0.054, 0.044, 0.028, s * 0.145, 0.60, -0.262, {c: brass})
    }
    b.cyl(0.078, 0.036, 0, 0.48, -0.275, {c: brass, rx: PI / 2, n: 10})
    b.cyl(0.06, 0.04, 0, 0.48, -0.28, {c: '#f6f2e2', rx: PI / 2, n: 10})
    b.box(0.012, 0.044, 0.01, 0.012, 0.495, -0.302, {c: '#d9483b', rz: -0.5})
    b.cyl(0.33, 0.048, 0, 0.37, 0, {c: copper, n: 10, s: [1, 1, 0.82]})

    // DESIGNED BACK: twin miniature copper pressure tanks + connecting U-pipe + red shutoff wheel!
    for (const s of [-1, 1]) {
      b.cyl(0.07, 0.27, s * 0.105, 0.48, 0.27, {c: copper, n: 8})
      b.cyl(0.07, 0.045, s * 0.105, 0.63, 0.27, {c: brass, n: 8, r2: 0.038})
      b.cyl(0.07, 0.04, s * 0.105, 0.33, 0.27, {c: suit, n: 8, r2: 0.048})
      b.cyl(0.075, 0.022, s * 0.105, 0.52, 0.27, {c: suit, n: 8})
    }
    b.bar([[-0.105, 0.65, 0.27], [-0.105, 0.71, 0.255], [0.105, 0.71, 0.255], [0.105, 0.65, 0.27]], 0.017, {c: verdigris, n: 4, smooth: false})
    b.cyl(0.038, 0.018, 0, 0.71, 0.285, {c: '#ff6a5c', rx: PI / 2, n: 8})
  })

  const head = model(b => {
    // Broad flattened boiler-dome alien head sitting inside the pipe collar (total height ~1.31 m)
    const baseR = ringPts(10, 0.05, 0.18, 0.165, 0, 0, PI / 10)
    const midR = ringPts(10, 0.19, 0.255, 0.215, 0, 0, PI / 10)
    const browR = ringPts(10, 0.31, 0.24, 0.205, 0, 0, PI / 10)
    const topR = ringPts(10, 0.38, 0.17, 0.15, 0, 0, PI / 10)
    loft(b, [baseR, midR, browR, topR], [skinShade, skin, skin])

    // ONE BIG EYE BEHIND A BRASS PORTHOLE (left side, x = -0.085)
    b.cyl(0.118, 0.044, -0.085, 0.22, -0.212, {c: brass, rx: PI / 2, n: 10})
    b.ring(0.114, 0.02, -0.085, 0.22, -0.232, {c: copper, m: 4, n: 10})
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6
      b.ball(0.012, -0.085 + 0.116 * cos(a), 0.22 + 0.116 * sin(a), -0.244, {c: brass, detail: 0})
    }
    eye(b, -0.085, 0.22, -0.236, 0.092, {pupil: 0.46, sy: 1.0})

    // ONE SMALL EYE BESIDE IT (right side, x = +0.125) with heavy mechanical brow!
    eye(b, 0.125, 0.218, -0.208, 0.050, {rim: pipeCol, pupil: 0.5, sy: 0.96})
    brow(b, 0.125, 0.282, -0.212, 0.102, 0.024, 0.03, -0.18, pipeCol)

    // Wide sturdy mechanic grin
    b.bar([[-0.08, 0.11, -0.215], [0, 0.092, -0.228], [0.085, 0.112, -0.212]], 0.014, {c: INK, n: 4, smooth: false})

    // Riveted verdigris boiler cap
    b.lathe([[0.25, 0.32], [0.22, 0.40], [0.12, 0.45], [0.001, 0.46]], 0, 0, 0, {c: [pipeCol, verdigris], n: 10})
    b.ring(0.248, 0.015, 0, 0.325, 0, {c: brass, rx: PI / 2, m: 4, n: 10})

    // HOST 1 OF 2 WITH ANTENNAE: twin bolted industrial gauge-feelers with lime-amber tips
    for (const s of [-1, 1]) {
      b.bar([[s * 0.16, 0.38, 0], [s * 0.24, 0.48, -0.02], [s * 0.28, 0.52, -0.04]], 0.017, {c: copper, n: 4, smooth: false})
      b.cyl(0.025, 0.022, s * 0.24, 0.48, -0.02, {c: brass, n: 6})
      b.ball(0.034, s * 0.285, 0.525, -0.045, {c: pop, detail: 0})
    }
  })

  const left = model(b => {
    b.ball(0.066, 0, 0, 0, {c: pipeCol, detail: 1})
    b.bar([[0, 0, 0], [-0.055, -0.15, -0.02], [-0.065, -0.29, -0.06]], t => 0.052 - 0.006 * t, {c: suitMid, n: 6, smooth: false})
    alienHand(b, -0.065, -0.31, -0.07, -1, skin, {scale: 1.0, cuff: [0.056, 0.044, 0.044], cuffC: brass})
  })

  const right = model(b => {
    // HUGE WRENCH HAND! Oversized heavy arm expanding directly into a giant forged steel wrench-claw hand!
    b.ball(0.076, 0, 0, 0, {c: pipeCol, detail: 1})
    b.bar([[0, 0, 0], [0.075, -0.14, -0.03], [0.105, -0.25, -0.07]], t => 0.058 + 0.016 * t, {c: suitMid, n: 6, smooth: false})
    b.cyl(0.082, 0.055, 0.105, -0.24, -0.07, {c: brass, n: 8})
    // Massive gauntlet wrist & giant C-wrench jaws integrated right into the huge wrench hand!
    const wx = 0.12, wy = -0.30, wz = -0.085
    b.box(0.11, 0.11, 0.088, wx, wy, wz, {c: skin, rz: 0.18})
    b.box(0.072, 0.12, 0.056, wx + 0.015, wy - 0.08, wz - 0.03, {c: steel, rz: 0.2})
    // Beefy forged open wrench jaws (clasp squarely around the red valve wheel rim!)
    b.box(0.20, 0.076, 0.068, wx + 0.04, wy - 0.16, wz - 0.05, {c: steel, rz: 0.2})
    b.box(0.06, 0.14, 0.066, wx - 0.025, wy - 0.245, wz - 0.05, {c: steel, rz: 0.08})
    b.box(0.06, 0.14, 0.066, wx + 0.115, wy - 0.225, wz - 0.05, {c: steel, rz: 0.3})
    b.cyl(0.028, 0.078, wx + 0.04, wy - 0.15, wz - 0.05, {c: brass, rx: PI / 2, n: 6})
  })

  return {body, head, left, right}
}

// =========================================================================
// 5. APPRAISER — Collectors' Quarter: pear-shaped with waistcoat over proud
//    belly, eye behind lens is twice the size of the other, small precise
//    fingers. Zero antennae.
// =========================================================================
function buildAppraiser(L) {
  const skin = SKIN.appraiser,
    skinShade = shaded(skin, 0.2),
    coat = L.wall[1], // emerald #3b7d57
    coatDark = L.wall[0], // deep green #1f4a3b
    vest = mix(L.seat[0], '#f2c8b0', 0.34), // warm rose-claret waistcoat: pops clearly from dark emerald in grayscale!
    vestDark = L.seat[0], // #8f2742
    brass = '#f0dc82',
    silver = L.metal[0], // #dbe0ce
    shoe = '#261a24'

  const body = model(b => {
    // Neat short polished collector's shoes & trim ankles under pear belly
    for (const s of [-1, 1]) {
      const x = s * 0.125
      b.chamfer(0.095, 0.066, 0.165, x, 0.033, -0.025, {c: shoe, r: 0.015})
      b.box(0.035, 0.022, 0.016, x, 0.05, -0.105, {c: brass})
      b.cyl(0.048, 0.23, x, 0.17, 0, {c: coatDark, n: 7})
    }

    // PEAR-SHAPED torso with a PROUD BELLY projecting forward
    const baseR = ringPts(10, 0.27, 0.255, 0.225, 0, -0.02, PI / 10)
    const bellyR = ringPts(10, 0.45, 0.335, 0.305, 0, -0.055, PI / 10)
    const midR = ringPts(10, 0.66, 0.285, 0.25, 0, -0.035, PI / 10)
    const chestR = ringPts(10, 0.86, 0.21, 0.18, 0, -0.015, PI / 10)
    const neckR = ringPts(10, 0.98, 0.12, 0.11, 0, -0.01, PI / 10)
    loft(b, [baseR, bellyR, midR, chestR, neckR], [coatDark, coat, coat, coatDark])

    // PROUD BROCADE WAISTCOAT bulging over the belly (brighter luminance separates cleanly from emerald coat in grayscale!)
    const vBot = ringPts(8, 0.31, 0.175, 0.12, 0, -0.19, PI / 8)
    const vBel = ringPts(8, 0.47, 0.228, 0.168, 0, -0.235, PI / 8)
    const vMid = ringPts(8, 0.66, 0.19, 0.135, 0, -0.195, PI / 8)
    const vTop = ringPts(8, 0.85, 0.135, 0.095, 0, -0.145, PI / 8)
    loft(b, [vBot, vBel, vMid, vTop], [vestDark, vest, vest])
    // Dark emerald coat lapels framing the brighter waistcoat
    for (const s of [-1, 1]) {
      b.bar([[s * 0.11, 0.92, -0.135], [s * 0.18, 0.72, -0.225], [s * 0.21, 0.46, -0.295], [s * 0.15, 0.30, -0.23]], 0.026, {c: coatDark, n: 4, smooth: false})
    }
    // 4 gleaming brass waistcoat buttons + draping gold pocket-watch chain
    for (let i = 0; i < 4; i++) {
      const y = 0.39 + i * 0.105
      const z = -0.35 - (i === 1 ? 0.034 : i === 0 ? 0.012 : i === 2 ? -0.018 : -0.078)
      b.ball(0.017, 0, y, z, {c: brass, detail: 0})
    }
    b.bar([[0.01, 0.56, -0.38], [0.11, 0.49, -0.382], [0.20, 0.53, -0.32]], 0.009, {c: brass, n: 4, smooth: false})
    // Crisp pale collar & deep burgundy bow-tie
    b.cyl(0.118, 0.045, 0, 0.96, -0.01, {c: silver, n: 8})
    for (const s of [-1, 1]) flatFold(b, [[0, 0.935, -0.14], [s * 0.07, 0.96, -0.15], [s * 0.07, 0.91, -0.15]], 0.016, vestDark, shoe)

    // DESIGNED BACK: tailored coat hem, back waist-cinch strap with brass buckle, sleek collector's specimen satchel
    b.box(0.24, 0.044, 0.028, 0, 0.52, 0.24, {c: vestDark})
    b.box(0.055, 0.052, 0.034, 0, 0.52, 0.255, {c: brass})
    b.box(0.024, 0.22, 0.02, 0, 0.38, 0.23, {c: coatDark})
    b.box(0.082, 0.155, 0.165, -0.27, 0.44, 0.11, {c: '#7a4526', ry: 0.35})
    b.box(0.09, 0.055, 0.172, -0.275, 0.50, 0.11, {c: '#5a3019', ry: 0.35})
    b.ball(0.018, -0.318, 0.47, 0.10, {c: brass, detail: 0})
  })

  const head = model(b => {
    // Refined pear/teardrop alien head with pleated collector's comb-crest (zero antennae!)
    const neckR = ringPts(8, 0.0, 0.09, 0.09, 0, 0, PI / 8)
    const jawR = ringPts(8, 0.09, 0.17, 0.16, 0, -0.01, PI / 8)
    const eyeR = ringPts(8, 0.21, 0.205, 0.19, 0, -0.01, PI / 8)
    const browR = ringPts(8, 0.32, 0.18, 0.17, 0, 0, PI / 8)
    const crownR = ringPts(8, 0.40, 0.125, 0.13, 0, 0.01, PI / 8)
    loft(b, [neckR, jawR, eyeR, browR, crownR], [skinShade, skin, skin, skin])

    for (let i = 0; i < 3; i++) {
      const z = -0.04 + i * 0.065
      const h = 0.48 - i * 0.025
      flatFold(b, [[0, 0.37, z - 0.03], [0, h, z + 0.04], [0, 0.33, z + 0.08]], 0.026, vestDark, skinShade)
    }

    // SIGNATURE ASYMMETRIC EYES: Right eye behind jeweler's lens is TWICE THE SIZE of left eye!
    eye(b, -0.096, 0.215, -0.192, 0.044, {rim: vestDark, pupil: 0.48, sy: 1.0})
    brow(b, -0.096, 0.28, -0.192, 0.085, 0.017, 0.024, 0.2, vestDark)

    eye(b, 0.095, 0.22, -0.222, 0.088, {pupil: 0.46, sy: 1.02})
    // Loupe dark-brass barrel + bright front bezel ring + chain
    b.cyl(0.104, 0.048, 0.095, 0.22, -0.215, {c: '#7a5224', rx: PI / 2, n: 12, open: true})
    b.ring(0.104, 0.016, 0.095, 0.22, -0.24, {c: brass, m: 4, n: 12})
    b.ring(0.104, 0.012, 0.095, 0.22, -0.192, {c: '#7a5224', m: 4, n: 12})
    b.bar([[0.195, 0.20, -0.22], [0.23, 0.09, -0.17], [0.19, -0.02, -0.13]], 0.008, {c: brass, n: 4, smooth: false})
    brow(b, 0.095, 0.335, -0.192, 0.11, 0.017, 0.024, -0.12, vestDark)

    // Small pursed evaluating "hmm" mouth
    b.bar([[-0.036, 0.105, -0.175], [0.01, 0.10, -0.185], [0.048, 0.115, -0.172]], 0.011, {c: INK, n: 4, smooth: false})
  })

  const makeArm = (side, withGem) =>
    model(b => {
      b.ball(0.054, 0, 0, 0, {c: coat, detail: 1})
      b.bar([[0, 0, 0], [side * 0.065, -0.16, -0.03], [side * 0.075, -0.32, -0.08]], t => 0.046 - 0.012 * t, {c: coat, n: 6, smooth: false})
      const hx = side * 0.075, hy = -0.34, hz = -0.09
      // SMALL PRECISE FINGERS!
      b.cyl(0.042, 0.038, hx, hy + 0.04, hz + 0.005, {c: silver, n: 7})
      b.box(0.046, 0.046, 0.034, hx, hy, hz, {c: skin})
      for (const [dx, dy, dz] of [[-0.022, -0.035, -0.028], [0.004, -0.055, -0.022], [0.024, -0.048, -0.012]]) {
        b.bar([[hx + side * dx * 0.5, hy - 0.012, hz], [hx + side * dx, hy + dy, hz + dz]], t => 0.011 - 0.004 * t, {c: skin, n: 4, smooth: false})
      }
      if (withGem) {
        b.ball(0.092, hx - 0.015, hy - 0.095, hz - 0.05, {c: ['#7a5cd6', '#c9b2ff'], gem: true, s: [0.85, 1.25, 0.85]})
        b.ball(0.025, hx + 0.02, hy - 0.06, hz - 0.095, {c: '#ffffff', glow: true, detail: 0})
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 6. GARDENER — Attic Orchard: seed-pod body with a leaf cape, root-like
//    toes and a hat with something growing from it. Watering can.
// =========================================================================
function buildGardener(L) {
  const skin = SKIN.gardener,
    skinShade = shaded(skin, 0.22),
    podDark = L.seat[1], // #62412f rich earth-bark
    podMid = L.seat[0], // #9a6a48
    podLight = L.wall[2], // #c9c08c
    leafDark = L.leaf[0], // #23705c
    leafMid = L.wall[1], // #4f8757
    leafBright = L.leaf[1], // #74c678
    bloom = L.leaf[2], // #ff9ac0
    brass = '#e9c071'

  const body = model(b => {
    // ROOT-LIKE LEGS & SPLAYED 3-PRONGED ROOT TOES gripping the floor!
    for (const s of [-1, 1]) {
      const x = s * 0.135
      b.bar([[x, 0.04, 0], [x * 1.05, 0.18, -0.015], [x * 0.9, 0.34, 0]], t => 0.052 - 0.004 * t, {c: podDark, n: 6, smooth: false})
      const ankle = [x, 0.045, 0]
      for (const [tx, tz] of [[s * 0.09, -0.15], [-s * 0.042, -0.16], [s * 0.02, 0.13]]) {
        b.bar([ankle, [x + tx * 0.6, 0.032, tz * 0.6], [x + tx, 0.014, tz]], t => 0.028 - 0.014 * t, {c: podDark, n: 5, smooth: false})
      }
    }

    // SEED-POD BODY: cohesive vertical ribbed seed-pod (alternating podMid/podDark vertical flutes!)
    const podMod = i => (i % 2 === 0 ? 1.08 : 0.92)
    const botR = ringPts(10, 0.28, 0.22, 0.19, 0, 0, 0, podMod)
    const midR = ringPts(10, 0.54, 0.285, 0.25, 0, 0, 0, podMod)
    const upR = ringPts(10, 0.80, 0.225, 0.195, 0, 0, 0, podMod)
    const topR = ringPts(10, 0.98, 0.13, 0.12, 0, 0, 0, podMod)
    const ribCol = i => (i % 2 === 0 ? podMid : podDark)
    loft(b, [botR, midR, upR, topR], [ribCol, ribCol, i => (i % 2 === 0 ? sunlit(podMid, 0.15) : podDark)])

    // Woven twine belt + small curved leaf-seed pouch on front hip
    b.ring(0.268, 0.018, 0, 0.52, 0, {c: podLight, rx: PI / 2, m: 4, n: 10, s: [1, 0.88, 1]})
    flatFold(b, [[-0.17, 0.52, -0.235], [-0.04, 0.52, -0.255], [-0.11, 0.37, -0.265]], 0.028, podLight, podDark)
    b.ball(0.022, -0.105, 0.47, -0.272, {c: bloom, detail: 0})

    // SIGNATURE TWO-TIER LEAF CAPE draped over shoulders & cascading down the back!
    for (const s of [-1, 1]) {
      flatFold(b, [[0, 0.96, -0.12], [s * 0.22, 0.92, -0.10], [s * 0.11, 0.78, -0.23]], 0.02, leafBright, leafDark)
    }
    const capeLeaves = [
      [-0.55, 0.38, 0.26, leafDark],
      [-0.28, 0.30, 0.33, leafMid],
      [0.0, 0.26, 0.36, leafBright],
      [0.28, 0.30, 0.33, leafMid],
      [0.55, 0.38, 0.26, leafDark],
    ]
    for (const [ang, tipY, tipZ, col] of capeLeaves) {
      const a0 = ang - 0.34, a1 = ang + 0.34
      const topL = [0.16 * sin(a0), 0.95, 0.14 * cos(a0)]
      const topR = [0.16 * sin(a1), 0.95, 0.14 * cos(a1)]
      const midL = [0.33 * sin(a0), 0.64, 0.27 * cos(a0)]
      const midR = [0.33 * sin(a1), 0.64, 0.27 * cos(a1)]
      const tip = [0.30 * sin(ang), tipY, tipZ * cos(ang * 0.7)]
      flatFold(b, [topL, topR, midR], 0.022, col, leafDark)
      flatFold(b, [topL, midR, midL], 0.022, col, leafDark)
      flatFold(b, [midL, midR, tip], 0.02, col, leafDark)
      b.bar([[0.15 * sin(ang), 0.93, 0.15 * cos(ang)], [0.27 * sin(ang), (tipY + 0.93) * 0.5, tipZ * 0.85 * cos(ang * 0.7)]], 0.008, {c: sunlit(col, 0.3), n: 4, smooth: false})
    }
  })

  const head = model(b => {
    const neckR = ringPts(8, 0.0, 0.095, 0.09, 0, 0, PI / 8)
    const jawR = ringPts(8, 0.09, 0.17, 0.16, 0, -0.01, PI / 8)
    const eyeR = ringPts(8, 0.21, 0.205, 0.19, 0, -0.01, PI / 8)
    const browR = ringPts(8, 0.31, 0.185, 0.175, 0, 0, PI / 8)
    const topR = ringPts(8, 0.37, 0.14, 0.14, 0, 0, PI / 8)
    loft(b, [neckR, jawR, eyeR, browR, topR], [skinShade, skin, skin, skin])

    for (const s of [-1, 1]) {
      flatFold(b, [[s * 0.18, 0.22, 0.02], [s * 0.255, 0.25, 0.05], [s * 0.19, 0.16, 0.03]], 0.018, leafMid, leafDark)
    }

    // Warm friendly gardener face readable at 4 m
    for (const s of [-1, 1]) {
      eye(b, s * 0.082, 0.215, -0.192, 0.054, {rim: podDark, pupil: 0.48, sy: 1.05})
      brow(b, s * 0.084, 0.285, -0.188, 0.09, 0.018, 0.026, s * 0.12, podDark)
    }
    b.bar([[-0.068, 0.12, -0.172], [0, 0.098, -0.188], [0.068, 0.12, -0.172]], 0.012, {c: INK, n: 4, smooth: false})

    // WOVEN SUN HAT WITH SPROUTING ORCHARD BLOSSOM GROWING OUT OF THE CROWN!
    b.lathe([[0.39, 0.31], [0.23, 0.35], [0.19, 0.43], [0.10, 0.49], [0.001, 0.50]], 0, 0, 0, {c: [podMid, podLight], n: 12})
    b.ring(0.215, 0.016, 0, 0.365, 0, {c: leafDark, rx: PI / 2, m: 4, n: 10})
    b.bar([[0, 0.49, 0], [0.03, 0.59, -0.02], [0.06, 0.65, -0.05]], 0.018, {c: leafMid, n: 5, smooth: false})
    flatFold(b, [[0.015, 0.55, -0.01], [-0.11, 0.61, -0.04], [-0.03, 0.52, -0.06]], 0.016, leafBright, leafDark)
    flatFold(b, [[0.025, 0.57, -0.01], [0.14, 0.62, 0.02], [0.08, 0.53, 0.05]], 0.016, leafBright, leafDark)
    b.ball(0.052, 0.065, 0.665, -0.055, {c: bloom, detail: 1})
    b.ball(0.026, 0.065, 0.675, -0.095, {c: brass, detail: 0})
  })

  const makeArm = (side, withCan) =>
    model(b => {
      b.ball(0.058, 0, 0, 0, {c: leafDark, detail: 1})
      b.bar([[0, 0, 0], [side * 0.065, -0.17, -0.02], [side * 0.075, -0.34, -0.08]], t => 0.046 - 0.008 * t, {c: podMid, n: 6, smooth: false})
      const hx = side * 0.075, hy = -0.36, hz = -0.09
      alienHand(b, hx, hy, hz, side, skin, {scale: 0.95, cuff: [0.048, 0.035, 0.04], cuffC: leafBright})
      if (withCan) {
        // Counter-pitched forward so when JOB.gardener lifts the arm (rx = -0.65..-1.0), the spout tilts DOWN toward the plant!
        const tilt = 0.92 // builder +rx pitches top/spout forward-down, compensating arm lift
        const cx = hx, cy = hy - 0.12, cz = hz - 0.04
        b.cyl(0.115, 0.19, cx, cy, cz, {c: [leafDark, leafBright], n: 10, r2: 0.095, rx: tilt})
        b.ring(0.088, 0.015, cx, cy + 0.09 * cos(tilt), cz - 0.09 * sin(tilt), {c: brass, arc: PI, m: 4, n: 8, rx: tilt})
        // Spout extending forward-down from lower front of can
        const s0 = [cx, cy - 0.05 * cos(tilt) - 0.08 * sin(tilt), cz + 0.05 * sin(tilt) - 0.08 * cos(tilt)]
        const s1 = [cx, cy + 0.04 * cos(tilt) - 0.28 * sin(tilt), cz - 0.04 * sin(tilt) - 0.28 * cos(tilt)]
        b.bar([s0, s1], t => 0.024 - 0.007 * t, {c: leafBright, n: 5, smooth: false})
        b.cyl(0.045, 0.032, s1[0], s1[1] - 0.015, s1[2] - 0.015, {c: brass, rx: PI / 2 + 0.55, n: 8, r2: 0.02})
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 7. STEWARD — Tumble Yard: soft beanbag body with stitched panels, springy
//    legs and round padded hands. Holds the hoop. (Host 2 of 2 with antennae.)
// =========================================================================
function buildSteward(L) {
  const skin = SKIN.steward,
    skinShade = shaded(skin, 0.2),
    panelA = '#e8dcc0',
    panelB = L.wall[1], // #4f8757
    panelC = L.pop, // #ff84b3
    panelD = '#5ca4b8',
    stitch = '#3a2c38',
    springC = '#e9c071',
    gold = '#ffd54a'

  const body = model(b => {
    // SPRINGY LEGS (visible bouncy coils!) standing on round cushion-pad feet
    for (const s of [-1, 1]) {
      const x = s * 0.145
      b.ball(0.102, x, 0.052, -0.02, {c: panelB, s: [1.0, 0.54, 1.24], detail: 1})
      b.cyl(0.088, 0.018, x, 0.01, -0.02, {c: stitch, n: 8, s: [1, 1, 1.2]})
      const pts = []
      for (let i = 0; i <= 10; i++) {
        const t = i / 10
        const a = t * tau * 2.5
        pts.push([x + 0.04 * cos(a), 0.08 + t * 0.23, 0.04 * sin(a)])
      }
      b.bar(pts, 0.017, {c: springC, n: 4, smooth: false})
    }

    // SOFT BEANBAG BODY WITH STITCHED COLOR PANELS (squishy bottom-heavy cushion!)
    const panels = [panelA, panelB, panelC, panelD, panelA, panelB, panelC, panelD]
    const botR = ringPts(8, 0.28, 0.285, 0.265, 0, 0, PI / 8)
    const lowR = ringPts(8, 0.47, 0.345, 0.315, 0, 0, PI / 8)
    const midR = ringPts(8, 0.70, 0.285, 0.26, 0, 0, PI / 8)
    const topR = ringPts(8, 0.89, 0.18, 0.165, 0, 0, PI / 8)
    const neckR = ringPts(8, 0.94, 0.115, 0.11, 0, 0, PI / 8)
    loft(b, [botR, lowR, midR, topR, neckR], [
      i => shaded(panels[i], 0.12),
      i => panels[i],
      i => panels[i],
      i => sunlit(panels[i], 0.12),
    ])

    // Crisp raised STITCHED PIPING SEAMS between every beanbag panel (smooth:false saves 550+ tris!)
    for (let i = 0; i < 8; i++) {
      const a = PI / 8 + (tau * i) / 8
      b.bar(
        [
          [0.29 * cos(a), 0.29, 0.27 * sin(a)],
          [0.35 * cos(a), 0.47, 0.32 * sin(a)],
          [0.29 * cos(a), 0.70, 0.265 * sin(a)],
          [0.185 * cos(a), 0.89, 0.17 * sin(a)],
        ],
        0.011,
        {c: stitch, n: 4, smooth: false},
      )
    }
    b.ring(0.145, 0.034, 0, 0.92, 0, {c: panelC, rx: PI / 2, m: 4, n: 10})

    // Front & DESIGNED BACK big plush cushion button-tuft + yard tag
    b.cyl(0.044, 0.025, 0, 0.56, -0.308, {c: gold, rx: PI / 2, n: 8})
    b.cyl(0.056, 0.028, 0, 0.56, 0.308, {c: gold, rx: PI / 2, n: 8})
    b.box(0.044, 0.012, 0.032, 0, 0.56, 0.314, {c: stitch, rz: PI / 4})
    b.box(0.044, 0.012, 0.032, 0, 0.56, 0.314, {c: stitch, rz: -PI / 4})
    b.box(0.085, 0.056, 0.018, 0.14, 0.38, 0.275, {c: panelA, ry: 0.45})
  })

  const head = model(b => {
    // Soft plush pillow-cushion alien head
    const botR = ringPts(8, 0.03, 0.175, 0.155, 0, 0, PI / 8)
    const midR = ringPts(8, 0.18, 0.245, 0.20, 0, 0, PI / 8)
    const topR = ringPts(8, 0.32, 0.22, 0.18, 0, 0, PI / 8)
    const capR = ringPts(8, 0.38, 0.135, 0.115, 0, 0, PI / 8)
    loft(b, [botR, midR, topR, capR], [skinShade, skin, skin])

    for (const s of [-1, 1]) {
      b.box(0.068, 0.088, 0.04, s * 0.24, 0.20, 0.01, {c: panelC, rz: -s * 0.25})
    }

    // Cheerful bouncy face readable at 4 m
    for (const s of [-1, 1]) {
      eye(b, s * 0.092, 0.21, -0.202, 0.058, {rim: stitch, pupil: 0.5, sy: 1.08})
      brow(b, s * 0.092, 0.288, -0.195, 0.088, 0.019, 0.024, s * 0.16, stitch)
    }
    for (const s of [-1, 1]) b.cyl(0.034, 0.012, s * 0.148, 0.145, -0.18, {c: panelC, rx: PI / 2, ry: -s * 0.35, n: 6})
    b.bar([[-0.082, 0.125, -0.182], [0, 0.095, -0.202], [0.082, 0.125, -0.182]], 0.013, {c: INK, n: 4, smooth: false})

    // HOST 2 OF 2 WITH ANTENNAE: two bouncy coiled spring-antennae with plush pom-poms!
    for (const s of [-1, 1]) {
      b.bar(
        [
          [s * 0.11, 0.36, 0],
          [s * 0.17, 0.44, -0.02],
          [s * 0.13, 0.50, 0.01],
          [s * 0.21, 0.57, -0.03],
        ],
        0.014,
        {c: springC, n: 4, smooth: false},
      )
      b.ball(0.048, s * 0.22, 0.59, -0.035, {c: s < 0 ? panelC : gold, detail: 1})
    }
  })

  const makeArm = (side, withHoop) =>
    model(b => {
      b.ball(0.064, 0, 0, 0, {c: side < 0 ? panelB : panelD, detail: 1})
      b.bar([[0, 0, 0], [side * 0.055, -0.15, -0.02], [side * 0.068, -0.30, -0.07]], t => 0.052 - 0.008 * t, {c: side < 0 ? panelB : panelD, n: 6, smooth: false})
      const hx = side * 0.072, hy = -0.33, hz = -0.08
      alienHand(b, hx, hy, hz, side, skin, {scale: 1.08, cuff: [0.052, 0.036, 0.05], cuffC: stitch, mitten: true})
      if (withHoop) {
        // Bright Tumble Yard hoop held cleanly at its top rim beside the hip (angled outward, ZERO clipping into belly!)
        b.at(hx + 0.04, hy - 0.28, hz - 0.04, -0.45, () => {
          b.ring(0.28, 0.026, 0, 0, 0, {c: '#ff7fb4', m: 4, n: 16, ry: PI / 2})
          for (let i = 0; i < 6; i++) {
            const a = (tau * i) / 6
            b.ball(0.038, 0, 0.28 * sin(a), 0.28 * cos(a), {c: gold, detail: 0})
          }
        })
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

// =========================================================================
// 8. FOLDER — Paper Lane: made of folds! Flat planes, sharp creases,
//    paper crane-like crest of NO Earth bird, sleeves like fans.
// =========================================================================
function buildFolder(L) {
  const skin = SKIN.folder,
    skinFold = shaded(skin, 0.16),
    indigo = L.wall[1], // #434184
    indigoDark = L.wall[0], // #28274f
    cream = L.wall[2], // #f3e2bd
    vermilion = L.pop, // #e8482f
    vermilionDark = shaded(vermilion, 0.22)

  const body = model(b => {
    // Crisp folded origami wedge-slippers
    for (const s of [-1, 1]) {
      const x = s * 0.125
      const r0 = [[x - 0.055, 0, 0.07], [x + 0.055, 0, 0.07], [x, 0, -0.14]]
      const r1 = [[x - 0.04, 0.07, 0.05], [x + 0.04, 0.07, 0.05], [x, 0.045, -0.09]]
      loft(b, [r0, r1], indigoDark, true, true)
      const leg0 = ringPts(3, 0.05, 0.048, 0.048, x, 0.01, -PI / 2)
      const leg1 = ringPts(3, 0.34, 0.056, 0.056, x * 0.9, 0, -PI / 2)
      loft(b, [leg0, leg1], [cream, indigoDark])
    }

    // ORIGAMI PLEATED ROBE BODY: sharp diamond-faceted prism with crisp alternating crease tones
    const pleatMod = i => (i % 2 === 0 ? 1.14 : 0.88)
    const hemR = ringPts(8, 0.28, 0.27, 0.22, 0, 0, 0, pleatMod)
    const waistR = ringPts(8, 0.62, 0.19, 0.16, 0, 0, 0, pleatMod)
    const shR = ringPts(8, 0.96, 0.255, 0.185, 0, 0, 0, pleatMod)
    const neckR = ringPts(8, 1.03, 0.105, 0.095, 0, 0, 0, pleatMod)
    loft(b, [hemR, waistR, shR, neckR], [
      i => (i % 2 === 0 ? indigo : indigoDark),
      i => (i % 2 === 0 ? indigo : indigoDark),
      i => (i % 2 === 0 ? cream : indigo),
    ])

    // Crossed origami lapel folds in cream & vermilion
    flatFold(b, [[-0.14, 0.98, -0.14], [0.06, 0.64, -0.195], [-0.17, 0.66, -0.18]], 0.02, cream, indigoDark)
    flatFold(b, [[0.14, 0.98, -0.14], [-0.05, 0.64, -0.195], [0.17, 0.66, -0.18]], 0.02, vermilion, vermilionDark)
    // Sharp faceted vermilion obi sash
    const obi0 = ringPts(6, 0.56, 0.22, 0.195, 0, 0, 0)
    const obi1 = ringPts(6, 0.68, 0.215, 0.19, 0, 0, 0)
    loft(b, [obi0, obi1], [i => (i % 2 ? vermilion : vermilionDark)])

    // DESIGNED BACK: bold pleated ORIGAMI OBI-STAR FAN flaring across the back!
    const hub = [0, 0.64, 0.18]
    const rays = [
      [-0.25, 0.81, 0.28, vermilion],
      [-0.14, 0.89, 0.26, cream],
      [0.0, 0.91, 0.25, vermilion],
      [0.14, 0.89, 0.26, cream],
      [0.25, 0.81, 0.28, vermilion],
    ]
    for (let i = 0; i < rays.length - 1; i++) {
      const a = rays[i], c = rays[i + 1]
      flatFold(b, [hub, [a[0], a[1], a[2]], [c[0], c[1], c[2]]], 0.018, a[3], vermilionDark)
    }
    for (const s of [-1, 1]) {
      flatFold(b, [hub, [s * 0.13, 0.60, 0.22], [s * 0.17, 0.34, 0.28]], 0.018, vermilion, cream)
    }
  })

  const head = model(b => {
    // SHARP DIAMOND-CREASED ORIGAMI HEAD (flat planes, sharp creases)
    const neckR = ringPts(4, 0.0, 0.085, 0.085, 0, 0, 0)
    const jawR = ringPts(6, 0.09, 0.155, 0.155, 0, -0.015, 0)
    const midR = ringPts(6, 0.21, 0.218, 0.208, 0, -0.02, 0)
    const browR = ringPts(6, 0.31, 0.188, 0.182, 0, -0.01, 0)
    const topR = ringPts(4, 0.38, 0.11, 0.11, 0, 0.01, 0)
    loft(b, [jawR, midR, browR], [
      i => (i % 2 === 0 ? skin : skinFold),
      i => (i % 2 === 0 ? skin : skinFold),
    ])
    loft(b, [neckR, ringPts(4, 0.09, 0.145, 0.145, 0, -0.015, 0)], skinFold)
    loft(b, [ringPts(4, 0.31, 0.165, 0.165, 0, -0.01, 0), topR], skin)

    // Geometric paper-fold face readable at 4 m: bold diamond eyes + crisp folded brows + angular smile
    for (const s of [-1, 1]) {
      b.ball(0.068, s * 0.082, 0.215, -0.185, {c: indigoDark, gem: true, s: [1.1, 1.0, 0.25]})
      b.ball(0.056, s * 0.082, 0.215, -0.194, {c: '#ffffff', glow: true, gem: true, s: [1.05, 0.96, 0.22]})
      b.ball(0.028, s * 0.082, 0.215, -0.205, {c: INK, glow: true, gem: true, s: [1.0, 1.0, 0.18]})
      b.ball(0.013, s * 0.082 + 0.014, 0.228, -0.214, {c: '#ffffff', glow: true, detail: 0})
      flatFold(b, [[s * 0.028, 0.278, -0.195], [s * 0.15, 0.295, -0.162], [s * 0.092, 0.316, -0.186]], 0.016, indigoDark, indigo)
    }
    b.bar([[-0.066, 0.125, -0.175], [0, 0.104, -0.20], [0.066, 0.125, -0.175]], 0.012, {c: INK, n: 4, smooth: false})

    // ORIGAMI CREST OF NO EARTH BIRD: sweeping 3-fin folded star-kite crest in vermilion & cream!
    flatFold(b, [[0, 0.35, -0.12], [0, 0.64, 0.04], [0, 0.42, 0.24]], 0.024, vermilion, vermilionDark)
    flatFold(b, [[0, 0.38, 0.04], [0, 0.56, 0.26], [0, 0.33, 0.19]], 0.02, cream, skinFold)
    for (const s of [-1, 1]) {
      flatFold(b, [[s * 0.05, 0.36, -0.08], [s * 0.26, 0.53, 0.06], [s * 0.10, 0.34, 0.15]], 0.018, cream, indigo)
      flatFold(b, [[s * 0.06, 0.37, -0.02], [s * 0.21, 0.46, 0.18], [s * 0.04, 0.32, 0.18]], 0.016, vermilion, vermilionDark)
    }
  })

  const makeArm = (side, withPaper) =>
    model(b => {
      // SLEEVES LIKE FANS! Wide dramatic 6-pleat accordion-fan sleeves flaring crisply in alternating colors!
      const sh = [0, 0.01, 0]
      const pleats = [
        [side * 0.05, -0.34, -0.11],
        [side * 0.115, -0.38, -0.06],
        [side * 0.145, -0.36, 0.01],
        [side * 0.165, -0.33, 0.08],
        [side * 0.125, -0.28, 0.14],
        [side * 0.075, -0.22, 0.17],
      ]
      for (let i = 0; i < pleats.length - 1; i++) {
        const a = pleats[i], c = pleats[i + 1]
        const col = i === 0 || i === 4 ? vermilion : i % 2 === 1 ? cream : indigo
        flatFold(b, [sh, a, c], 0.016, col, indigoDark)
      }
      b.bar([[0, 0, 0], [side * 0.06, -0.32, -0.06]], 0.03, {c: indigoDark, n: 4, smooth: false})
      const hx = side * 0.065, hy = -0.35, hz = -0.08
      alienHand(b, hx, hy, hz, side, skin, {scale: 0.95, folded: true})
      if (withPaper) {
        // Bold freshly creased 3D origami flyer hovering right over the folding table!
        const cx = hx - 0.02, cy = hy - 0.06, cz = hz - 0.07
        flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx - 0.14, cy + 0.07, cz + 0.06], [cx, cy - 0.02, cz + 0.05]], 0.012, '#fff4da', '#e9dcc0')
        flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx, cy - 0.02, cz + 0.05], [cx + 0.14, cy + 0.07, cz + 0.06]], 0.012, '#fff4da', '#e9dcc0')
        flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx, cy + 0.15, cz + 0.02], [cx, cy - 0.02, cz + 0.05]], 0.012, vermilion, vermilionDark)
      }
    })

  return {body, head, left: makeArm(-1, false), right: makeArm(1, true)}
}

export function figure(kind, L) {
  return {
    porter: buildPorter,
    usher: buildUsher,
    keeper: buildKeeper,
    fitter: buildFitter,
    appraiser: buildAppraiser,
    gardener: buildGardener,
    steward: buildSteward,
    folder: buildFolder,
  }[kind](L)
}

// What stands beside them. Kept at exact original places so routes, bells and tools align cleanly.
export function stall(kind, L) {
  if (kind === 'folder')
    return model(b => {
      const w = L.wall[1]
      b.chamfer(0.9, 0.05, 0.5, 0, 0.72, -0.52, {c: '#c98f55', r: 0.015})
      for (const x of [-0.38, 0.38]) for (const z of [-0.72, -0.34]) b.box(0.05, 0.7, 0.05, x, 0.35, z, {c: w})
      for (const [x, c] of [[-0.28, '#ff8f6b'], [0.02, '#fff4da'], [0.28, '#6fd6c4']]) {
        flatFold(b, [[x - 0.09, 0.76, -0.46], [x + 0.09, 0.76, -0.5], [x, 0.9, -0.54]], 0.012, c, shaded(c, 0.15))
      }
    })
  if (kind === 'gardener')
    return model(b => {
      for (const [x, s, c] of [[-0.55, 1, '#ffd0ec'], [0.6, 0.75, '#c9b2ff']]) {
        b.lathe([[0.1, 0], [0.16, 0.22], [0.18, 0.24]], x, 0, -0.15, {c: L.metal[0], n: 10})
        b.ball(0.17 * s, x, 0.34, -0.15, {c: ['#1c6660', '#58b886'], detail: 1})
        b.ball(0.06 * s, x, 0.34 + 0.17 * s, -0.17, {c, detail: 0})
      }
    })
  if (kind === 'fitter')
    return model(b => {
      b.cyl(0.09, 0.62, 0.6, 0.31, -0.1, {c: L.metal[1], n: 10})
      b.ring(0.17, 0.03, 0.6, 0.68, -0.1, {c: '#ff6a5c', rx: PI / 2, m: 5, n: 14})
      b.box(0.3, 0.03, 0.03, 0.6, 0.68, -0.1, {c: '#ff6a5c'})
      b.box(0.03, 0.03, 0.3, 0.6, 0.68, -0.1, {c: '#ff6a5c'})
    })
  if (kind === 'porter')
    return model(b => {
      b.cyl(0.035, 1.25, 0.62, 0.62, 0, {c: '#1a9196', n: 8})
      b.bar([[0.62, 1.22, 0], [0.62, 1.28, -0.2]], 0.018, {c: '#f0bd55', n: 5})
      b.lathe([[0.1, 0], [0.08, 0.05], [0.05, 0.13], [0.001, 0.15]], 0.62, 1.1, -0.2, {c: '#f0bd55', n: 12})
      b.ball(0.025, 0.62, 1.09, -0.2, {c: '#8c3f30', detail: 0})
    })
  return null
}

// How each one works: s is seconds; negative rotation.x swings a hanging arm forward (+Z WebGL) and up, positive z swings right arm out.
export const JOB = {
  fitter: (f, s) => {
    const turn = sin(s * 3) * Math.max(0, sin(s * 0.5))
    f.right.rotation.x = -0.12 - 0.25 * turn
    f.right.rotation.z = 1.28 + 0.14 * turn
    f.left.rotation.x = -0.32
  },
  keeper: (f, s) => {
    f.right.rotation.x = -0.18 - 0.16 * sin(s * 1.1)
    f.right.rotation.y = 0.45 * sin(s * 0.55)
    f.left.rotation.x = -0.22 - 0.12 * sin(s * 1.1)
  },
  steward: (f, s) => {
    f.right.rotation.x = -0.45
    f.right.rotation.z = 0.32 + 0.12 * sin(s * 1.3)
    f.right.scale.setScalar(1)
    f.left.rotation.z = -0.5 - 0.25 * Math.max(0, sin(s * 1.7))
  },
  usher: (f, s) => {
    f.right.rotation.x = -0.70 - 0.12 * sin(s * 1.4)
    f.right.rotation.z = 0.05
    f.left.rotation.x = -0.3
    f.left.rotation.z = -0.65 * ease01(sin(s * 0.6) * 2)
  },
  appraiser: (f, s) => {
    const k = ease01(sin(s * 0.8) * 1.6 + 0.5)
    f.right.rotation.x = -0.55 - 1.15 * k
    f.right.rotation.z = -0.32 * k
    f.head.rotation.x = 0.12 * k
  },
  folder: (f, s) => {
    f.right.rotation.x = -0.95 - 0.25 * sin(s * 4)
    f.left.rotation.x = -0.95 - 0.25 * sin(s * 4 + 2)
    f.right.rotation.z = -0.28
    f.left.rotation.z = 0.28
    f.head.rotation.x = 0.2
  },
  // every forty seconds a train leaves: the flag goes up and they see it off
  porter: (f, s) => {
    const go = s % 40,
      k = ease01(go * 2) * ease01((6 - go) * 2)
    f.right.rotation.x = -0.2 - 0.15 * k
    f.right.rotation.z = 0.1 + (2.3 + 0.35 * sin(s * 7)) * k
    f.left.rotation.x = -0.2 * (1 - k)
    f.head.rotation.y = -0.7 * k
  },
  gardener: (f, s) => {
    const k = ease01(sin(s * 0.9) * 2)
    f.right.rotation.x = -0.65 - 0.35 * k
    f.right.rotation.z = 0.18
    f.left.rotation.x = -0.2
  },
}

// they walk a few steps to the side and back; the ones at a table stay
export const STEPS = {fitter: 0, keeper: 0.7, steward: 0.5, usher: 0.6, appraiser: 0.35, folder: 0, gardener: 0.8, porter: 0}
