// Sculpted low-poly figures for the Crystal Choir conductor and Opal Atelier six-armed weaver,
// plus the shared articulated hand builder with finger groups and six distinct pose variations.
import * as T from 'three'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {lerp} from '../../core/curves.mjs'

const GOLD = '#e8ae48',
  BONE = '#efe6d2',
  NOTES = ['#4fe3f2', '#7a8cff', '#c07bff', '#ff7fc4', '#ff8f5c', '#ffd25a', '#7ff0a8']

// Faceted outward-oriented loft in plan coordinates (x right, y up, z back; prop-kit mirrors z internally).
function loft(b, rings, colors, {capBot = true, capTop = true} = {}) {
  const n = rings[0].length
  const mid = [0, 0, 0]
  let cnt = 0
  for (const r of rings)
    for (const p of r) {
      mid[0] += p[0]
      mid[1] += p[1]
      mid[2] += p[2]
      cnt++
    }
  mid[0] /= cnt
  mid[1] /= cnt
  mid[2] /= cnt
  const outTri = (a, c, d, col) => {
    const bx = c[0] - a[0], by = c[1] - a[1], bz = -c[2] - -a[2]
    const cx = d[0] - a[0], cy = d[1] - a[1], cz = -d[2] - -a[2]
    const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx
    const mx = (a[0] + c[0] + d[0]) / 3 - mid[0]
    const my = (a[1] + c[1] + d[1]) / 3 - mid[1]
    const mz = -(a[2] + c[2] + d[2]) / 3 - -mid[2]
    if (nx * mx + ny * my + nz * mz >= 0) b.tri(a, c, d, {c: col})
    else b.tri(a, d, c, {c: col})
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1], col = Array.isArray(colors) ? colors[Math.min(k, colors.length - 1)] : colors
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      outTri(A[i], A[j], B[j], col)
      outTri(A[i], B[j], B[i], col)
    }
  }
  const cap = (ring, col, dy) => {
    const c = [0, 0, 0]
    for (const p of ring) {
      c[0] += p[0]
      c[1] += p[1]
      c[2] += p[2]
    }
    c[0] /= n
    c[1] = c[1] / n + dy
    c[2] /= n
    for (let i = 0; i < n; i++) outTri(ring[i], ring[(i + 1) % n], c, col)
  }
  if (capBot) cap(rings[0], Array.isArray(colors) ? colors[0] : colors, -0.005)
  if (capTop) cap(rings.at(-1), Array.isArray(colors) ? colors.at(-1) : colors, 0.005)
}

function ovalRing(cx, cy, cz, rx, rz, n, {tiltZ = 0, flatFront = 0} = {}) {
  return Array.from({length: n}, (_, i) => {
    const a = (tau * i) / n + PI / n
    const px = cos(a) * rx
    let pz = sin(a) * rz
    if (flatFront && pz < 0) pz *= 1 - flatFront
    return [cx + px, cy + pz * tiltZ, cz + pz]
  })
}

// Reworked hand with sculpted palm wedge, separate opposable thumb, and distinct finger groups (index, mid-ring, pinky).
// Returns exact fingertip 3D coordinates [thumbTip, indexTip, midTip, pinkyTip] so Weaver threads start at real fingers!
export function sculptHand(b, [x, y, z], c, s = 1, up = 1, pose = 'open', side = 1) {
  const shade = mix(c, '#1c1428', 0.22)
  b.chamfer(0.07 * s, 0.086 * s, 0.036 * s, x, y + 0.024 * s * up, z - 0.014 * s, {
    c: [shade, c],
    r: 0.01 * s,
    rx: up > 0 ? 0.32 : -0.32,
  })
  let fingers
  if (pose === 'baton') {
    // Curled grip around conductor's baton shaft, index finger extended along the wand
    fingers = [
      [-side * 0.034, 0.025, -0.02, -side * 0.044, 0.055, -0.052, -side * 0.018, 0.075, -0.066, 0.014],
      [-side * 0.02, 0.062, -0.024, -side * 0.022, 0.115, -0.052, -side * 0.016, 0.156, -0.072, 0.013],
      [side * 0.008, 0.06, -0.024, side * 0.01, 0.082, -0.064, -side * 0.004, 0.062, -0.048, 0.02],
      [side * 0.032, 0.052, -0.022, side * 0.034, 0.068, -0.055, side * 0.018, 0.05, -0.042, 0.012],
    ]
  } else if (pose === 'loomL') {
    // Left bottom weaver hand: thumb pressed over top loom rail, fingers cradling underside
    fingers = [
      [-side * 0.034, 0.038, -0.02, -side * 0.046, 0.064, -0.058, -side * 0.022, 0.056, -0.098, 0.015],
      [-side * 0.014, 0.014, -0.03, -side * 0.016, 0.002, -0.08, -side * 0.012, 0.012, -0.116, 0.014],
      [side * 0.01, 0.012, -0.03, side * 0.012, -0.002, -0.082, side * 0.01, 0.01, -0.12, 0.021],
      [side * 0.034, 0.01, -0.026, side * 0.036, 0.002, -0.068, side * 0.032, 0.012, -0.098, 0.012],
    ]
  } else if (pose === 'loomR') {
    // Right bottom weaver hand: palm angled inward steadying right edge, index & thumb clamping corner peg
    fingers = [
      [-side * 0.036, 0.042, -0.022, -side * 0.052, 0.072, -0.052, -side * 0.042, 0.066, -0.088, 0.015],
      [-side * 0.018, 0.034, -0.028, -side * 0.028, 0.044, -0.078, -side * 0.032, 0.032, -0.118, 0.014],
      [side * 0.01, 0.016, -0.03, side * 0.01, 0.004, -0.078, side * 0.006, 0.016, -0.112, 0.021],
      [side * 0.034, 0.012, -0.024, side * 0.036, 0.01, -0.062, side * 0.03, 0.022, -0.088, 0.012],
    ]
  } else if (pose === 'pinch') {
    // Mid-left weaver hand: delicate tension pinch between thumb & index, outer fingers poised outward
    fingers = [
      [-side * 0.036, 0.03, -0.02, -side * 0.048, 0.065, -0.058, -side * 0.026, 0.092, -0.084, 0.014],
      [-side * 0.018, 0.062, -0.022, -side * 0.028, 0.108, -0.062, -side * 0.024, 0.096, -0.088, 0.013],
      [side * 0.01, 0.064, -0.02, side * 0.032, 0.118, -0.048, side * 0.056, 0.154, -0.068, 0.02],
      [side * 0.034, 0.054, -0.016, side * 0.062, 0.096, -0.034, side * 0.086, 0.126, -0.048, 0.012],
    ]
  } else if (pose === 'guide') {
    // Mid-right weaver hand: graceful downward-sweeping guide, index & middle extended low
    fingers = [
      [-side * 0.036, 0.02, -0.02, -side * 0.064, 0.032, -0.052, -side * 0.082, 0.02, -0.075, 0.014],
      [-side * 0.018, 0.048, -0.026, -side * 0.038, 0.042, -0.082, -side * 0.056, 0.02, -0.128, 0.014],
      [side * 0.01, 0.05, -0.026, side * 0.016, 0.052, -0.084, side * 0.018, 0.032, -0.132, 0.02],
      [side * 0.035, 0.044, -0.02, side * 0.056, 0.062, -0.058, side * 0.072, 0.06, -0.086, 0.012],
    ]
  } else if (pose === 'flourish') {
    // Upper-right weaver hand: graceful arched wrist & inwardly curled silk-plucking flourish
    fingers = [
      [-side * 0.038, 0.032, -0.018, -side * 0.078, 0.068, -0.042, -side * 0.098, 0.088, -0.066, 0.014],
      [-side * 0.018, 0.064, -0.02, -side * 0.048, 0.128, -0.048, -side * 0.074, 0.152, -0.074, 0.014],
      [side * 0.012, 0.066, -0.02, -side * 0.006, 0.138, -0.046, -side * 0.024, 0.172, -0.072, 0.02],
      [side * 0.038, 0.056, -0.016, side * 0.044, 0.114, -0.032, side * 0.036, 0.156, -0.048, 0.012],
    ]
  } else if (pose === 'draw') {
    // Upper-left weaver hand: tall fanned fingers lifting warp threads skyward
    fingers = [
      [-side * 0.038, 0.028, -0.018, -side * 0.072, 0.062, -0.045, -side * 0.092, 0.098, -0.058, 0.014],
      [-side * 0.018, 0.064, -0.02, -side * 0.036, 0.124, -0.052, -side * 0.046, 0.172, -0.072, 0.014],
      [side * 0.012, 0.066, -0.02, side * 0.022, 0.132, -0.048, side * 0.036, 0.184, -0.064, 0.021],
      [side * 0.038, 0.056, -0.016, side * 0.064, 0.106, -0.034, side * 0.088, 0.146, -0.044, 0.012],
    ]
  } else {
    // 'open': expressive welcoming open palm & fanned finger groups
    fingers = [
      [-side * 0.04, 0.022, -0.018, -side * 0.074, 0.05, -0.045, -side * 0.094, 0.08, -0.062, 0.015],
      [-side * 0.02, 0.06, -0.022, -side * 0.034, 0.114, -0.052, -side * 0.044, 0.16, -0.074, 0.014],
      [side * 0.01, 0.064, -0.022, side * 0.018, 0.122, -0.054, side * 0.026, 0.172, -0.074, 0.021],
      [side * 0.036, 0.054, -0.018, side * 0.062, 0.1, -0.04, side * 0.082, 0.138, -0.056, 0.012],
    ]
  }
  const tips = []
  for (const [ox, oy, oz, mx, my, mz, tx, ty, tz, r] of fingers) {
    const p0 = [x + ox * s, y + oy * s * up, z + oz * s]
    const p1 = [x + mx * s, y + my * s * up, z + mz * s]
    const p2 = [x + tx * s, y + ty * s * up, z + tz * s]
    b.bar([p0, p1, p2], t => r * s * (1 - 0.45 * t), {c, n: 4, seg: 2})
    tips.push(p2)
  }
  return tips
}

// ---- CHARACTER 3: THE CONDUCTOR (Crystal Choir, 2.8 m tall, front = -z, back = +z) ----------------------------------
export function buildConductorFigure(b) {
  const S = '#9c8296',
    S2 = '#cab2c0',
    SD = '#685066',
    C = '#e6d9c0',
    CSH = '#b8a68c',
    R = '#cf3535',
    RD = '#8c1e2e',
    DARK = '#1b1526',
    DARK2 = '#322940'

  // 1. Tailored legs & sculpted dress boots planted at y = 0
  for (const s of [-1, 1]) {
    b.bar([[s * 0.13, 0.06, 0.01], [s * 0.12, 0.62, -0.02], [s * 0.1, 1.24, 0]], t => 0.086 - 0.012 * t, {
      c: [DARK, DARK2],
      n: 6,
      seg: 3,
    })
    b.chamfer(0.14, 0.095, 0.28, s * 0.135, 0.048, -0.065, {c: DARK, r: 0.02, top: [0.8, 0.72]})
  }

  // 2. Sculpted tailored maestro tailcoat (fitted waist, crisp chest & back, high winged collar, crystal-point split tails!)
  const torsoRings = [
    ovalRing(0, 1.24, 0.01, 0.25, 0.19, 8),
    ovalRing(0, 1.44, 0.01, 0.185, 0.155, 8),
    ovalRing(0, 1.72, 0.0, 0.255, 0.195, 8, {flatFront: 0.12}),
    ovalRing(0, 1.94, 0.01, 0.295, 0.205, 8, {flatFront: 0.14}),
    ovalRing(0, 2.04, 0.01, 0.16, 0.14, 8),
  ]
  loft(b, torsoRings, [CSH, C, C, CSH])

  // Dark plum waistcoat vest reaching smoothly to neck base + brass buttons + crimson lapels
  b.slab([[-0.095, 0.62], [0.095, 0.62], [0.07, 1.44], [0.115, 1.96], [0.06, 2.08], [-0.06, 2.08], [-0.115, 1.96], [-0.07, 1.44]], 0.026, 0, 0, -0.172, {
    c: [DARK, DARK2],
    rx: -0.04,
  })
  for (let i = 0; i < 4; i++) b.ball(0.014, 0, 1.52 + i * 0.115, -0.192, {c: GOLD, gem: true})
  for (const s of [-1, 1]) {
    // High winged standing collar flaring around the neck with rich crimson inner lining
    const collarOut = [
      [s * 0.06, 2.02, -0.13],
      [s * 0.15, 2.02, -0.04],
      [s * 0.17, 2.03, 0.12],
      [0, 2.04, 0.16],
      [0, 2.31, 0.21],
      [s * 0.22, 2.28, 0.15],
      [s * 0.21, 2.22, -0.05],
      [s * 0.08, 2.15, -0.14],
    ]
    for (let i = 0; i < 3; i++) {
      const a = collarOut[i], c2 = collarOut[i + 1], d = collarOut[7 - i], e = collarOut[6 - i]
      b.tri(a, c2, e, {c: C})
      b.tri(a, e, d, {c: CSH})
      const inset = p => [p[0] * 0.88, p[1], p[2] * 0.88]
      b.tri(inset(a), inset(e), inset(c2), {c: RD})
      b.tri(inset(a), inset(d), inset(e), {c: R})
    }
    b.bar([[s * 0.08, 2.15, -0.14], [s * 0.12, 1.92, -0.19], [s * 0.075, 1.44, -0.165], [s * 0.14, 1.24, -0.18]], 0.013, {
      c: R,
      n: 4,
      seg: 4,
    })

    // Split crystal-pointed coat tails flaring gracefully behind and to the sides with crimson inner lining
    const w0 = [s * 0.04, 1.38, 0.16],
      w1 = [s * 0.21, 1.34, 0.12],
      w2 = [s * 0.24, 1.24, -0.12],
      m0 = [s * 0.12, 0.84, 0.3],
      m1 = [s * 0.42, 0.78, 0.2],
      m2 = [s * 0.34, 0.72, -0.14],
      tipBack = [s * 0.22, 0.14, 0.5],
      tipSide = [s * 0.56, 0.24, 0.34],
      tipFront = [s * 0.38, 0.42, -0.12]
    const panels = [
      [w0, w1, m1, m0],
      [w1, w2, m2, m1],
      [m0, m1, tipSide, tipBack],
      [m1, m2, tipFront, tipSide],
    ]
    for (const [p0, p1, p2, p3] of panels) {
      b.tri(p0, p1, p2, {c: C})
      b.tri(p0, p2, p3, {c: CSH})
      const lin = p => [p[0] * 0.94, p[1], p[2] - 0.016]
      b.tri(lin(p0), lin(p2), lin(p1), {c: RD})
      b.tri(lin(p0), lin(p3), lin(p2), {c: R})
    }
    b.bar([w0, m0, tipBack, tipSide, tipFront], 0.013, {c: R, n: 4, seg: 6})
  }

  // 3. Second reading from behind: recessed spine placket holding SEVEN glowing crystals in the colors of NOTES!
  b.box(0.075, 0.74, 0.025, 0, 1.69, 0.19, {c: DARK, rx: 0.05})
  for (let i = 0; i < 7; i++) {
    const sy = 1.38 + i * 0.105,
      sz = 0.18 + 0.032 * sin((PI * i) / 6),
      sc = 0.036 + 0.014 * sin((PI * i) / 6)
    b.ball(sc * 0.78, 0, sy, sz + 0.018, {c: GOLD, gem: true, s: [1.15, 1.15, 0.45]})
    b.ball(sc, 0, sy, sz + 0.035, {c: NOTES[i], gem: true, glow: true, s: [0.82, 1.45, 0.85]})
  }

  // 4. Slender segmented neck, sculpted serene alien head with nestled eyes, and bold tuning-fork crystal crest!
  b.cyl(0.068, 0.28, 0, 2.26, 0.01, {c: [SD, S], n: 7})
  for (let i = 0; i < 3; i++) b.ring(0.075, 0.011, 0, 2.21 + i * 0.055, 0.01, {c: S2, rx: PI / 2, m: 3, n: 8})

  const headRings = [
    ovalRing(0, 2.38, -0.09, 0.068, 0.088, 8),
    ovalRing(0, 2.47, -0.08, 0.114, 0.142, 8),
    ovalRing(0, 2.57, -0.05, 0.156, 0.196, 8, {flatFront: 0.08}),
    ovalRing(0, 2.66, -0.02, 0.168, 0.224, 8),
    ovalRing(0, 2.75, 0.04, 0.145, 0.21, 8),
    ovalRing(0, 2.81, 0.08, 0.085, 0.13, 8),
  ]
  loft(b, headRings, [SD, S, S2, S2, S])
  // Refined sculpted nose bridge, calm serene mouth & gently tucked almond eyes
  b.chamfer(0.032, 0.095, 0.046, 0, 2.56, -0.224, {c: S2, r: 0.008, top: [0.68, 0.72]})
  b.bar([[-0.042, 2.455, -0.214], [0, 2.45, -0.224], [0.042, 2.455, -0.214]], 0.009, {c: '#5a364c', n: 3, seg: 2})
  for (const s of [-1, 1]) {
    const ex = s * 0.072, ey = 2.602, ez = -0.184
    b.ball(0.052, ex, ey, ez, {c: DARK, s: [1.22, 0.56, 0.42], detail: 0, rz: s * 0.22})
    b.ball(0.038, ex - s * 0.003, ey, ez - 0.018, {c: '#5fd0dc', glow: true, s: [1.1, 0.62, 0.32], detail: 0, rz: s * 0.22})
    b.ball(0.015, ex - s * 0.004, ey, ez - 0.03, {c: DARK, gem: true})
    b.ball(0.007, ex - s * 0.014, ey + 0.009, ez - 0.036, {c: '#ffffff', gem: true, glow: true})
    b.bar([[s * 0.016, 2.632, -0.218], [s * 0.078, 2.654, -0.205], [s * 0.14, 2.642, -0.14]], 0.011, {c: SD, n: 3, seg: 2})
  }

  // Crest: bold regal fan of 5 tuning-fork / crystal-reed prongs rising cleanly from crown (max y ≈ 3.0 m)
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2,
      len = 0.28 - 0.05 * Math.abs(u),
      root = [u * 0.095, 2.74 - 0.02 * u * u, 0.04 + 0.05 * Math.abs(u)],
      mid = [u * 0.18, 2.74 + len * 0.52, 0.09 + 0.07 * Math.abs(u)],
      tip = [u * 0.26, 2.74 + len, 0.15 + 0.09 * Math.abs(u)]
    b.bar([root, mid], 0.014, {c: GOLD, n: 4, seg: 1})
    for (const f of [-1, 1]) {
      const tine = [tip[0] + f * 0.02, tip[1], tip[2] + f * 0.01]
      b.bar([mid, tine], 0.0085, {c: '#f0d898', n: 3, seg: 1})
    }
    b.ball(0.027, (mid[0] + tip[0]) / 2, (mid[1] + tip[1]) / 2 + 0.016, (mid[2] + tip[2]) / 2, {
      c: NOTES[(i + 1) % 7],
      gem: true,
      glow: true,
      s: [0.58, 1.9, 0.58],
    })
  }

  // 5. Long articulated arms with elbows, crimson cuffs, reworked hands, clear conductor's baton & red wire cube
  // Left arm (-x): raised gracefully with diagonal gold-and-crystal baton aimed toward the floating red wire cube
  b.chamfer(0.15, 0.125, 0.15, -0.28, 1.88, 0.0, {c: C, r: 0.028})
  b.bar([[-0.27, 1.87, 0], [-0.47, 1.52, -0.04], [-0.6, 1.62, -0.35]], t => 0.085 - 0.024 * t, {c: [CSH, C], n: 6, seg: 4})
  b.ring(0.072, 0.016, -0.59, 1.62, -0.33, {c: R, m: 3, n: 8, rx: 0.7})
  b.bar([[-0.58, 1.61, -0.32], [-0.67, 1.78, -0.49]], 0.042, {c: S, n: 5, seg: 2})
  sculptHand(b, [-0.68, 1.81, -0.52], S2, 1.2, 1, 'baton', -1)
  // Clearly readable diagonal maestro baton (extending cleanly past the hand with luminous crystal tip!)
  b.bar([[-0.64, 1.78, -0.5], [-0.82, 2.06, -0.62], [-0.94, 2.26, -0.7]], t => 0.013 * (1 - 0.5 * t), {c: GOLD, n: 4, seg: 2})
  b.ball(0.028, -0.95, 2.28, -0.71, {c: '#90f8ff', gem: true, glow: true})

  // Right arm (+x): extended forward & outward toward the notes with expressive open hand!
  b.chamfer(0.15, 0.125, 0.15, 0.28, 1.88, 0.0, {c: C, r: 0.028})
  b.bar([[0.27, 1.87, 0], [0.54, 1.56, 0.02], [0.46, 1.46, -0.28]], t => 0.085 - 0.024 * t, {c: [CSH, C], n: 6, seg: 4})
  b.ring(0.07, 0.016, 0.47, 1.47, -0.24, {c: R, m: 3, n: 8, rx: 0.5})
  b.bar([[0.46, 1.46, -0.28], [0.42, 1.45, -0.38]], 0.04, {c: S, n: 5, seg: 1})
  sculptHand(b, [0.4, 1.45, -0.4], S2, 1.18, 0.85, 'open', 1)

  // Floating red wire cube with black bead (exact spot [-0.7, 2.2, -0.55])
  b.at(-0.7, 2.2, -0.55, 0.5, () => {
    const r = 0.2
    for (const u of [-r, r])
      for (const v of [-r, r]) {
        for (const p of [[[u, v, -r], [u, v, r]], [[u, -r, v], [u, r, v]], [[-r, u, v], [r, u, v]]])
          b.bar(p, 0.011, {c: '#ff4a4a', glow: true, n: 3, seg: 1})
        for (const w of [-r, r]) b.ball(0.02, u, v, w, {c: '#ff9a8a', gem: true, glow: true})
      }
    b.ball(0.065, 0, 0, 0, {c: '#17101f', detail: 1})
    b.ball(0.015, -0.02, 0.03, -0.055, {c: '#ffffff', gem: true, glow: true})
  })
}

// ---- CHARACTER 4: THE WEAVER (Opal Atelier, six-armed veiled weaver, front = -z, back = +z) -------------------------
export function buildWeaverFigure(b) {
  // Deep royal twilight indigo silhouette so she reads DARK and crisp against the bright backlit opal wheel!
  const D0 = '#1d1536',
    D1 = '#2d214f',
    D2 = '#4a3a75',
    D3 = '#7260a0',
    SILK = '#e8dec8',
    SILK_SH = '#b39eb5',
    VEIL_OUT = '#241a40'

  // 1. Sculpted elongated six-armed body & dark silhouette skirt
  const bodyProfile = [
    [0.0, 0.04, 0.58, 0.52],
    [0.36, 0.02, 0.34, 0.3],
    [0.78, 0.0, 0.22, 0.2],
    [1.04, 0.0, 0.185, 0.165],
    [1.24, 0.0, 0.235, 0.18],
    [1.46, 0.0, 0.265, 0.19],
    [1.66, 0.0, 0.245, 0.18],
    [1.78, 0.0, 0.11, 0.1],
    [1.96, 0.0, 0.072, 0.075],
  ]
  const bodyRings = bodyProfile.map(([y, cz, rx, rz]) => ovalRing(0, y, cz, rx, rz, 10))
  loft(b, bodyRings, [D0, D0, D1, D1, D1, D2, D2, D1])

  // Interpolate exact body radius at height y so silk bands hug the form tightly with zero floating gaps!
  const bodyAt = y => {
    for (let i = 1; i < bodyProfile.length; i++) {
      const [y0, cz0, rx0, rz0] = bodyProfile[i - 1],
        [y1, cz1, rx1, rz1] = bodyProfile[i]
      if (y <= y1) {
        const t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)))
        return [lerp(cz0, cz1, t), lerp(rx0, rx1, t), lerp(rz0, rz1, t)]
      }
    }
    return [0, 0.1, 0.1]
  }

  // Three pairs of anatomically stacked sculpted shoulders + paired dorsal scapular plates down a believable back!
  const shoulderPairs = [
    {y: 1.66, w: 0.25, r: 0.095, c: D2},
    {y: 1.45, w: 0.275, r: 0.095, c: D1},
    {y: 1.23, w: 0.24, r: 0.09, c: D0},
  ]
  b.box(0.045, 0.62, 0.04, 0, 1.46, 0.175, {c: D0})
  for (const {y, w, r, c} of shoulderPairs) {
    for (const s of [-1, 1]) {
      b.chamfer(r * 1.65, r * 1.25, r * 1.45, s * w, y, 0.0, {c: [D0, c], r: 0.025})
      // Paired beveled scapular shoulder-blade plates on the back with crisp highlight bevel
      b.slab(
        [[0, 0.055], [s * 0.19, 0.032], [s * 0.15, -0.075], [s * 0.02, -0.095]],
        0.042,
        s * 0.042,
        y,
        0.168,
        {c: [D1, D3], ry: -s * 0.24},
      )
      b.bar([[s * 0.04, y + 0.02, -0.175], [s * w * 0.85, y + 0.01, -0.08]], 0.01, {c: GOLD, n: 3, seg: 1})
    }
  }

  // 2. Broad overlapping silk bands wound SNUGLY round the body (hug exact bodyProfile radii at every vertex!)
  const silkBand = (y0, tilt, width, c1, c2) => {
    const segs = 12
    const bot = [], top = []
    for (let i = 0; i < segs; i++) {
      const a = (tau * i) / segs
      const yb = y0 + tilt * sin(a + 0.6) - width * 0.5
      const yt = y0 + tilt * sin(a + 0.6) + width * 0.5
      const [czb, rxb, rzb] = bodyAt(yb)
      const [czt, rxt, rzt] = bodyAt(yt)
      bot.push([(rxb + 0.024) * cos(a), yb, czb + (rzb + 0.024) * sin(a)])
      top.push([(rxt + 0.024) * cos(a), yt, czt + (rzt + 0.024) * sin(a)])
    }
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs
      b.tri(bot[i], bot[j], top[j], {c: i % 2 ? c1 : c2})
      b.tri(bot[i], top[j], top[i], {c: c1})
    }
  }
  silkBand(0.42, 0.06, 0.17, SILK, SILK_SH)
  silkBand(0.62, -0.06, 0.16, SILK_SH, SILK)
  silkBand(0.83, 0.07, 0.16, SILK, SILK_SH)
  silkBand(1.04, -0.05, 0.15, SILK_SH, SILK)
  silkBand(1.31, 0.06, 0.14, SILK, SILK_SH)
  b.slab(
    [[-0.24, 1.32], [0.02, 1.54], [0.22, 1.72], [0.27, 1.62], [0.06, 1.42], [-0.2, 1.2]],
    0.042,
    0,
    0,
    -0.19,
    {c: SILK},
  )

  // Sweeping pleated train curving gracefully down the back and pooling/spreading smoothly across the round base!
  const trainPanels = 7
  for (let i = 0; i < trainPanels; i++) {
    const u0 = -1 + (2 * i) / trainPanels,
      u1 = -1 + (2 * (i + 1)) / trainPanels,
      um = (u0 + u1) / 2
    const r0 = [u0 * 0.22, 0.92, 0.18],
      r0b = [u1 * 0.22, 0.92, 0.18],
      r1 = [u0 * 0.42, 0.44, 0.4 + 0.06 * (1 - u0 * u0)],
      r1b = [u1 * 0.42, 0.44, 0.4 + 0.06 * (1 - u1 * u1)],
      r2 = [u0 * 0.68, 0.1, 0.62 + 0.12 * (1 - u0 * u0)],
      r2b = [u1 * 0.68, 0.1, 0.62 + 0.12 * (1 - u1 * u1)],
      r3 = [u0 * 0.88, 0.015, 0.86 + 0.14 * (1 - u0 * u0)],
      r3b = [u1 * 0.88, 0.015, 0.86 + 0.14 * (1 - u1 * u1)]
    const outer = Math.abs(um) > 0.45
    const colA = outer ? D0 : i % 2 ? D1 : SILK_SH
    const colB = outer ? D1 : i % 2 ? D0 : SILK
    for (const [aL, aR, bR, bL, cA, cB] of [
      [r0, r0b, r1b, r1, colA, colB],
      [r1, r1b, r2b, r2, colB, colA],
      [r2, r2b, r3b, r3, colA, colB],
    ]) {
      b.tri(aL, aR, bR, {c: cA})
      b.tri(aL, bR, bL, {c: cB})
    }
    b.bar([r3, r3b], 0.012, {c: GOLD, n: 3, seg: 1})
  }

  // 3. Sculpted head with clear mouth & chin below the pearl band, tall flared crown & flowing dark-edged veil!
  const headRings = [
    ovalRing(0, 1.94, -0.02, 0.068, 0.084, 8),
    ovalRing(0, 2.01, -0.02, 0.11, 0.128, 8),
    ovalRing(0, 2.09, -0.01, 0.146, 0.16, 8, {flatFront: 0.08}),
    ovalRing(0, 2.18, 0.0, 0.152, 0.162, 8),
    ovalRing(0, 2.25, 0.01, 0.125, 0.135, 8),
  ]
  loft(b, headRings, [D2, D3, D2, D1])
  // Sculpted nose bridge, readable serene lips (mouth) & clear sculpted chin below the pearl blindfold
  b.chamfer(0.032, 0.072, 0.046, 0, 2.065, -0.158, {c: '#8d7ab8', r: 0.008, top: [0.65, 0.7]})
  b.bar([[-0.048, 2.014, -0.148], [0, 2.02, -0.164], [0.048, 2.014, -0.148]], 0.01, {c: '#b5568a', n: 3, seg: 2})
  b.bar([[-0.038, 1.997, -0.149], [0, 1.994, -0.162], [0.038, 1.997, -0.149]], 0.01, {c: '#e09ac0', n: 3, seg: 2})
  b.ball(0.034, 0, 1.954, -0.122, {c: '#8d7ab8', s: [1.12, 0.74, 0.72], detail: 0})

  // Tall flared crown + twin dark bands + luminous band of 7 pearls across the eyes
  b.lathe(
    [[0.155, 2.16], [0.152, 2.3], [0.195, 2.46], [0.27, 2.61], [0.245, 2.64], [0.001, 2.59]],
    0,
    0,
    0,
    {n: 10, c: [SILK_SH, '#f5ebd8']},
  )
  for (const y of [2.2, 2.24]) b.ring(0.166, 0.016, 0, y, 0, {c: D0, rx: PI / 2, m: 3, n: 10})
  for (let i = 0; i < 7; i++) {
    const a = -PI / 2 + (i - 3) * 0.27
    b.ball(0.02, 0.156 * cos(a), 2.11, 0.164 * sin(a) - 0.012, {c: '#fff3dc', gem: true, glow: true})
  }

  // Flowing draped veil panels (dark twilight-indigo outer silhouette framing pale bone-silk inner folds!)
  for (const s of [-1, 1]) {
    const v0 = [s * 0.14, 2.22, 0.04],
      v1 = [s * 0.2, 1.92, 0.14],
      v2 = [s * 0.3, 1.56, 0.24],
      c0 = [0, 2.22, 0.15],
      c1 = [0, 1.92, 0.22],
      c2 = [0, 1.58, 0.28]
    b.tri(v0, c0, c1, {c: VEIL_OUT})
    b.tri(v0, c1, v1, {c: D1})
    b.tri(v1, c1, c2, {c: D1})
    b.tri(v1, c2, v2, {c: VEIL_OUT})
    const p0 = [s * 0.07, 2.2, 0.12], p1 = [s * 0.11, 1.9, 0.2], p2 = [s * 0.15, 1.6, 0.27]
    b.tri(p0, c0, c1, {c: SILK_SH})
    b.tri(p0, c1, p1, {c: SILK})
    b.tri(p1, c1, c2, {c: SILK})
    b.tri(p1, c2, p2, {c: SILK_SH})
  }

  // 4. Loom board held low by bottom pair of hands; four upper/middle hands draw 24 glowing silk threads from their FINGERTIPS!
  const E = (u, v, h = 0) => [u, 1.05 - v * 0.32 + h, -0.5 - v * 0.62]
  b.tri(E(-0.62, -0.35), E(-0.62, 0.45), E(0.62, 0.45), {c: BONE})
  b.tri(E(-0.62, -0.35), E(0.62, 0.45), E(0.62, -0.35), {c: BONE})
  for (const q of [
    [E(-0.62, -0.35, 0.03), E(0.62, -0.35, 0.03)],
    [E(-0.62, 0.45, 0.03), E(0.62, 0.45, 0.03)],
    [E(-0.62, -0.35, 0.03), E(-0.62, 0.45, 0.03)],
    [E(0.62, -0.35, 0.03), E(0.62, 0.45, 0.03)],
  ])
    b.bar(q, 0.032, {c: ['#b58546', '#e8ca8c'], n: 5, seg: 1})

  // Six articulated arms with 6 genuinely distinct hand poses!
  const armSpecs = [
    {s: -1, shY: 1.66, elbow: [-0.62, 1.72, 0.02], wrist: [-0.96, 1.92, -0.48], pose: 'draw', up: 1},
    {s: -1, shY: 1.45, elbow: [-0.64, 1.32, 0.04], wrist: [-0.94, 1.42, -0.6], pose: 'pinch', up: 1},
    {s: 1, shY: 1.66, elbow: [0.62, 1.76, 0.02], wrist: [0.98, 2.02, -0.42], pose: 'flourish', up: 1},
    {s: 1, shY: 1.45, elbow: [0.64, 1.36, 0.04], wrist: [1.0, 1.48, -0.58], pose: 'guide', up: 1},
  ]
  const handTips = armSpecs.map(({s, shY, elbow, wrist, pose, up}) => {
    b.bar([[s * 0.25, shY, 0], elbow, wrist], t => 0.058 - 0.024 * t, {c: [D0, D2], n: 6, seg: 4})
    b.ring(0.052, 0.015, lerp(elbow[0], wrist[0], 0.8), lerp(elbow[1], wrist[1], 0.8), lerp(elbow[2], wrist[2], 0.8), {
      c: SILK,
      m: 3,
      n: 8,
      ry: s * 1.1,
    })
    return sculptHand(b, wrist, D3, 1.12, up, pose, s)
  })
  // Lower pair (Pair 1 at y = 1.23): distinct 'loomL' and 'loomR' grips holding the wooden loom frame!
  for (const s of [-1, 1]) {
    b.bar([[s * 0.24, 1.23, -0.02], [s * 0.54, 1.06, -0.08], [s * 0.62, 0.98, -0.42]], t => 0.056 - 0.022 * t, {
      c: [D0, D2],
      n: 6,
      seg: 4,
    })
    b.ring(0.05, 0.015, s * 0.58, 1.01, -0.28, {c: SILK, m: 3, n: 8, rx: 0.4})
    sculptHand(b, [s * 0.62, 0.98, -0.45], D3, 1.08, 1, s < 0 ? 'loomL' : 'loomR', s)
  }

  // 24 glowing warp threads on the loom, each drawn thread starting at an ACTUAL FINGERTIP of the 4 drawing hands!
  const hue = ['#ff4f6a', '#ff8a3a', '#ffd23a', '#8fe05a', '#3fd8c0', '#4f9aff', '#9a6aff', '#e26ad8']
  for (let i = 0; i < 24; i++) {
    const u = lerp(-0.57, 0.57, i / 23),
      c = hue[(((i % 24) * 8) / 24) | 0]
    b.bar([E(u, -0.33, 0.05), E(u, 0.43, 0.05)], 0.008, {c, glow: true, n: 3, seg: 1})
    for (const v of [-0.35, 0.45]) b.ball(0.013, ...E(u, v, 0.07), {c: GOLD, gem: true})
    const hIdx = i < 6 ? 0 : i < 12 ? 1 : i < 18 ? 3 : 2
    const tips = handTips[hIdx]
    const fingerTip = tips[i % tips.length]
    b.bar([E(u, ((i % 3) - 1) * 0.25, 0.05), fingerTip], 0.0048, {c, glow: true, n: 3, seg: 1})
  }
}
