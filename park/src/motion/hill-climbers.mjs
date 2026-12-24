// Two small friends on the climbing hill of the Tumble Yard. Bop takes the yellow steps and comes down the slide; Lully goes up
// hand over hand and bumps down the soft side on her seat. Both look round at the top, rest at the bottom and walk back.
// One loop takes 36 seconds and they are never at the same place in it. At t = 0 Bop waves from the top while Lully climbs.
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {mover} from './plan-mover.mjs'
import {every} from '../core/clock.mjs'
import {ease01} from '../core/math.mjs'
const CREAM = '#fff1d6',
  INK = '#22123a',
  LOOP = 36,
  G = 0.1
const TURN = 3.0 // they wave to the door first, then to the bench
const SH = 0.4 // how high the arms begin

// Shared outward-wound loft helper for rings in (cos a, y, +sin a) with prop-kit z-mirroring
function loftRings(b, rings, colFn, capBot, capTop) {
  const n = rings[0].length
  for (let r = 0; r < rings.length - 1; r++) {
    const A0 = rings[r],
      B0 = rings[r + 1]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        c = colFn(r, i, n)
      b.tri(A0[i], A0[j], B0[j], {c})
      b.tri(A0[i], B0[j], B0[i], {c})
    }
  }
  if (capBot) {
    const R0 = rings[0],
      y = R0[0][1]
    for (let i = 0; i < n; i++) b.tri([0, y, 0], R0[(i + 1) % n], R0[i], {c: capBot})
  }
  if (capTop) {
    const R1 = rings.at(-1),
      y = R1[0][1]
    for (let i = 0; i < n; i++) b.tri([0, y, 0], R1[i], R1[(i + 1) % n], {c: capTop})
  }
}

function bop(b) {
  // Stout, low-centered mint slider: wide hips, cream belly patch, orange slide-bumper pad on back, touching eyes, 3-leaf sprout.
  const M_DK = '#107676',
    M_MD = '#24aa9e',
    M_HI = '#6ee8ca',
    M_LT = '#9df8dc',
    ORG = '#ff9442',
    ORG_DK = '#d46624',
    BEL = '#ffe4a8',
    LEAF_DK = '#5a9a24',
    LEAF_HI = '#cef056'

  const N = 10
  const spec = [
    [0.04, 0.16, 0.15, 0],
    [0.12, 0.255, 0.245, -0.01], // stout low-centered slide base
    [0.24, 0.275, 0.260, -0.015], // wide belly & hip cushion
    [0.36, 0.252, 0.238, -0.01],
    [0.48, 0.240, 0.228, 0],
    [0.60, 0.224, 0.214, 0],
    [0.70, 0.145, 0.140, 0],
    [0.74, 0.055, 0.055, 0],
  ]
  const rings = spec.map(([y, rx, rz, zs]) =>
    Array.from({length: N}, (_, i) => {
      const a = -PI / 2 - PI / N + (i * tau) / N // center facet 0 directly forward (-z)
      return [rx * cos(a), y, zs + rz * sin(a)]
    }),
  )
  loftRings(
    b,
    rings,
    (r, i) => {
      const isFront = i === 0 || i === 1 || i === N - 1,
        isBack = i === 4 || i === 5 || i === 6
      if (isFront && r >= 1 && r <= 2) return r === 2 ? CREAM : BEL // clean integrated cream belly shield
      if (isBack && r >= 1 && r <= 2) return r === 1 ? ORG_DK : ORG // built-in orange slide bumper cushion on back
      if (r === 0) return M_DK
      if (r >= 5) return M_LT
      if (r >= 3) return isFront ? M_HI : M_MD
      return M_MD
    },
    M_DK,
    M_LT,
  )

  // Sturdy padded orange sliding feet with soft rounded toes
  for (const s of [-1, 1])
    b.ball(0.076, s * 0.125, 0.042, -0.068, {c: [ORG_DK, ORG], detail: 1, s: [0.96, 0.58, 1.36]})

  // Two large expressive touching eyes with glints, brows, blush & joyful smile
  for (const s of [-1, 1]) {
    b.ball(0.108, s * 0.095, 0.555, -0.185, {c: '#fffaf0', detail: 1, s: [1, 1.12, 0.65]})
    b.ball(0.058, s * 0.082, 0.550, -0.246, {c: INK, detail: 0, s: [1, 1.22, 0.45]})
    b.ball(0.022, s * 0.082 - 0.02, 0.582, -0.272, {c: '#ffffff', detail: 0})
    b.box(0.095, 0.024, 0.028, s * 0.10, 0.665, -0.19, {c: M_DK, rz: -s * 0.18})
    b.ball(0.036, s * 0.182, 0.455, -0.17, {c: '#ff8a96', detail: 0, s: [1.2, 0.72, 0.5]})
  }
  b.bar([[-0.075, 0.435, -0.228], [0, 0.402, -0.240], [0.075, 0.435, -0.228]], 0.015, {c: INK, n: 4, seg: 3})

  // Crisp faceted 3-leaf sprout on crown (outward-wound 3D diamond blades fanned slightly in Z)
  b.bar([[0, 0.73, 0], [0, 0.79, 0]], 0.018, {c: LEAF_DK, n: 4, smooth: false})
  for (const [ang, len, w, zTilt] of [[-0.68, 0.17, 0.058, 0.03], [0, 0.22, 0.068, -0.03], [0.68, 0.17, 0.058, 0.03]]) {
    const base = [0, 0.775, 0],
      tip = [sin(ang) * len * 1.15, 0.775 + cos(ang) * len, zTilt],
      mid = [sin(ang) * len * 0.55, 0.775 + cos(ang) * len * 0.52, zTilt * 0.45],
      l = [mid[0] - cos(ang) * w, mid[1] + sin(ang) * w, mid[2] + 0.018],
      r = [mid[0] + cos(ang) * w, mid[1] - sin(ang) * w, mid[2] + 0.018],
      f = [mid[0], mid[1], mid[2] - 0.024]
    // Outward faces (z-mirrored in prop-kit)
    b.tri(base, f, l, {c: LEAF_HI})
    b.tri(base, r, f, {c: LEAF_HI})
    b.tri(l, f, tip, {c: LEAF_HI})
    b.tri(f, r, tip, {c: LEAF_HI})
    b.tri(base, l, r, {c: LEAF_DK})
    b.tri(l, tip, r, {c: LEAF_DK})
  }
}

function lully(b) {
  // Nimble tall pear climber: violet-to-rose body with clean integrated gold stripes, 3 eyes in a row, swept alien crest-ribbons.
  const V_DK = '#5e2ca4',
    V_MD = '#8a48c8',
    R_MD = '#d474c4',
    R_HI = '#ffa6cf',
    GOLD = '#ffd24a',
    GOLD_DK = '#d99e26'

  const N = 10
  const spec = [
    [0.04, 0.165, 0.155],
    [0.12, 0.245, 0.235], // cushioned bumpy seat
    [0.18, 0.252, 0.242], // gold stripe 1
    [0.24, 0.240, 0.230],
    [0.30, 0.218, 0.208], // gold stripe 2
    [0.39, 0.198, 0.182], // nimble chest seated cleanly to arm pivots at x = +-0.205
    [0.49, 0.194, 0.186],
    [0.60, 0.214, 0.204], // expressive head
    [0.71, 0.155, 0.148],
    [0.78, 0.055, 0.055],
  ]
  const rings = spec.map(([y, rx, rz]) =>
    Array.from({length: N}, (_, i) => {
      const a = -PI / 2 - PI / N + (i * tau) / N
      return [rx * cos(a), y, rz * sin(a)]
    }),
  )
  loftRings(
    b,
    rings,
    (r, i) => {
      const isBack = i === 5
      if (r === 1 || r === 3) return isBack ? GOLD_DK : GOLD
      if (r === 0) return V_DK
      if (r <= 2) return V_MD
      if (r <= 5) return isBack ? V_MD : R_MD
      return R_HI
    },
    V_DK,
    R_HI,
  )

  // Soft padded gold climbing feet
  for (const s of [-1, 1])
    b.ball(0.068, s * 0.12, 0.04, -0.072, {c: [GOLD_DK, GOLD], detail: 0, s: [0.98, 0.62, 1.42]})

  // Three expressive eyes in a row with pupils & glints, cheeks & cute open mouth
  for (const [ex, ey, ez, er] of [
    [-0.125, 0.60, -0.155, 0.068],
    [0, 0.625, -0.182, 0.086],
    [0.125, 0.60, -0.155, 0.068],
  ]) {
    b.ball(er, ex, ey, ez, {c: '#fffaf0', detail: 1, s: [1, 1.1, 0.65]})
    b.ball(er * 0.56, ex * 0.96, ey - 0.002, ez - er * 0.58, {c: INK, detail: 0, s: [1, 1.2, 0.45]})
    b.ball(er * 0.22, ex * 0.96 - er * 0.22, ey + er * 0.28, ez - er * 0.85, {c: '#ffffff', detail: 0})
  }
  for (const s of [-1, 1]) b.ball(0.032, s * 0.155, 0.515, -0.13, {c: '#ff6f9a', detail: 0, s: [1.2, 0.72, 0.5]})
  b.ball(0.032, 0, 0.50, -0.196, {c: INK, detail: 0, s: [1.1, 0.85, 0.45]})

  // Alien swept striped crest-ribbons growing from temples and flowing back & down (NOT rabbit ears!)
  for (const s of [-1, 1]) {
    const pts = [
      [s * 0.14, 0.69, 0.02],
      [s * 0.24, 0.71, 0.13],
      [s * 0.26, 0.56, 0.23],
      [s * 0.22, 0.39, 0.25],
    ]
    b.bar(pts, t => 0.032 + 0.026 * sin(t * PI), {c: [R_HI, V_MD], n: 5, seg: 4})
    b.ball(0.044, ...pts.at(-1), {c: GOLD, detail: 0})
  }
}

const arm = (s, c, hand, len = 0.21) => b => {
  const long = len > 0.26
  b.ball(long ? 0.045 : 0.048, -s * 0.015, 0, 0, {c: c[1], detail: 0})
  b.bar(
    [[-s * 0.015, 0, 0], [s * (long ? 0.07 : 0.05), -len * 0.48, long ? -0.04 : -0.015], [s * 0.045, -len, long ? -0.075 : -0.035]],
    t => (long ? 0.040 - 0.009 * t : 0.048 - 0.008 * t),
    {c, n: 5, seg: 4},
  )
  // Padded climbing/sliding hand with thumb bump
  b.ball(long ? 0.062 : 0.056, s * 0.045, -len - 0.028, long ? -0.08 : -0.04, {c: hand, detail: 1, s: [1.05, 0.92, 1.15]})
  b.ball(0.028, s * 0.01, -len - 0.012, long ? -0.11 : -0.065, {c: hand, detail: 0})
}
// ---- the ways. [second, x, height, z, how to get here]
const A = [
  [0, 29.45, G, 29.35],
  [1.8, 30.02, 0.26, 29.75, 'climb'],
  [3.6, 30.45, 0.56, 30.0, 'climb'],
  [5.4, 30.82, 0.86, 30.25, 'climb'],
  [7, 31.12, 0.99, 30.42, 'climb'],
  [8.6, 32.08, 1.27, 30.72, 'climb'],
  [13, 32.08, 1.27, 30.72, 'look'],
  [14.3, 32.18, 1.64, 31.38, 'hop'],
  [14.9, 32.5, 1.5, 31.8, 'slide'],
  [15.5, 32.74, 1.15, 32.5, 'slide'],
  [16.1, 32.7, 0.75, 33.2, 'slide'],
  [16.6, 32.45, 0.55, 33.75, 'slide'],
  [17, 32.22, 0.52, 34.0, 'slide'],
  [17.6, 31.98, 0.17, 34.42, 'hop'],
  [23, 31.98, 0.17, 34.42, 'rest'],
  [25.2, 30.9, G, 34.35, 'walk'],
  [28, 29.55, G, 33.3, 'walk'],
  [31, 28.98, G, 31.5, 'walk'],
  [33.6, 28.98, G, 29.95, 'walk'],
  [36, 29.45, G, 29.35, 'walk'],
]
const B = [
  [0, 29.62, G, 31.9],
  [2, 30.12, 0.39, 31.66, 'climb'],
  [4, 30.6, 0.69, 31.4, 'climb'],
  [6, 31.0, 0.99, 31.18, 'climb'],
  [8, 31.55, 1.27, 30.98, 'climb'],
  [12, 31.55, 1.27, 30.98, 'look'],
  [13, 32.2, 1.27, 30.68, 'walk'],
  [14.2, 32.77, 0.93, 30.6, 'bump'],
  [15.4, 33.14, 0.63, 30.56, 'bump'],
  [16.6, 33.52, 0.33, 30.54, 'bump'],
  [17.8, 33.98, 0.08, 30.5, 'bump'],
  [22.4, 33.98, 0.08, 30.5, 'rest'],
  [24.4, 34.1, G, 29.35, 'walk'],
  [27, 33.05, G, 28.2, 'walk'],
  [29.8, 31.35, G, 27.8, 'walk'],
  [32, 29.75, G, 28.35, 'walk'],
  [33.8, 28.95, G, 29.7, 'walk'],
  [35, 28.98, G, 31.1, 'walk'],
  [36, 29.62, G, 31.9, 'walk'],
]
const near = (a, b) => a + Math.atan2(sin(b - a), cos(b - a))
const dir = (p, q) => Math.atan2(q[1] - p[1], -(q[3] - p[3]))

/** Place, turn, lean and arms at second u of a way. `face` is where to look at the top, `sit` where to look while resting. */
function pose(W, u, face, sit) {
  let i = 1
  while (i < W.length - 1 && u >= W[i][0]) i++
  const p = W[i - 1],
    q = W[i],
    how = q[4],
    f = (u - p[0]) / (q[0] - p[0]),
    turnOf = j => {
      const h = W[j][4]
      return h === 'look'
        ? face + (j === i && how === 'look' ? 0 : TURN)
        : h === 'rest'
          ? sit
          : h === 'bump'
            ? near(0, dir(W[j - 1], W[j]))
            : dir(W[j - 1], W[j])
    }
  const last = i > 1 ? turnOf(i - 1) : turnOf(W.length - 1),
    k = how === 'slide' || how === 'climb' ? ease01(f * 4) : ease01(f * 2.5),
    o = {x: 0, y: 0, z: 0, ang: last + (near(last, turnOf(i)) - last) * k, lean: 0, roll: 0, sq: 1, l: 0.25, r: 0.25, spread: 0.3}
  const at = (a, b) => {
    o.x = p[1] + (q[1] - p[1]) * a
    o.z = p[3] + (q[3] - p[3]) * a
    o.y = p[2] + (q[2] - p[2]) * b
  }
  if (how === 'climb') {
    // one hand up, the other hand up, then the seat follows
    at(ease01((f - 0.45) / 0.5), ease01((f - 0.3) / 0.5))
    o.lean = 0.34 * sin(PI * Math.min(1, f * 1.1))
    const h = ease01(f / 0.18),
      g = ease01((f - 0.16) / 0.18),
      d = 1 - ease01((f - 0.72) / 0.28)
    o.l = 0.25 + 2.2 * h * d
    o.r = 0.25 + 2.2 * g * d
    o.roll = 0.12 * sin(f * tau) * d
  } else if (how === 'walk') {
    at(f, f)
    const n = Math.max(2, Math.round(Math.hypot(q[1] - p[1], q[3] - p[3]) / 0.3)),
      w = sin(f * n * PI)
    o.y += 0.035 * Math.abs(w)
    o.roll = 0.1 * w
    o.l = 0.5 * w
    o.r = -0.5 * w
  } else if (how === 'look') {
    at(f, f)
    const s = u - p[0]
    o.ang = last + (near(last, face) - last) * ease01(s * 1.4) + TURN * ease01((s - 2.1) * 0.9) + 0.12 * sin(s * 2.2)
    const w = ease01((s - 0.6) * 3) * ease01((2.3 - s) * 3) + ease01((s - 3) * 3) * ease01((q[0] - p[0] - 0.2 - s) * 3)
    o.r = 0.25 + 2.5 * w
    o.roll = 0.07 * sin(s * 7) * w
    o.spread = 0.3 + 0.25 * sin(s * 7) * w
    o.sq = 1 + 0.02 * sin(s * 3)
  } else if (how === 'hop' || how === 'bump') {
    at(ease01(f), f < 0.35 && q[2] < p[2] ? 0 : ease01(q[2] < p[2] ? (f - 0.35) / 0.6 : f * 1.5))
    o.y += 0.16 * sin(PI * Math.min(1, f * 1.25))
    o.l = o.r = 0.4 + 1.5 * sin(PI * f)
    o.spread = 0.8
    o.lean = how === 'bump' ? -0.22 : 0
    o.sq = 1 - 0.14 * Math.max(0, 1 - Math.abs(f - 0.93) * 12)
  } else if (how === 'slide') {
    at(f, f)
    o.lean = -0.62
    o.l = o.r = 2.7
    o.spread = 0.45 + 0.1 * sin(u * 18)
    o.roll = 0.05 * sin(u * 9)
  } else if (how === 'rest') {
    at(f, f)
    const s = u - p[0],
      d = ease01(f * 8) * ease01((1 - f) * 8)
    o.lean = -0.2 * d
    o.sq = 1 - d * (0.09 + 0.025 * sin(s * 2.4))
    o.ang += 0.3 * sin(s * 0.8) * d
    o.l = 0.55 * d
    o.r = 0.55 * d
    o.spread = 0.5
  }
  return o
}

export function climbers() {
  const make = (name, body, c, hand, W, face, sit, start, size, armLen = 0.21) => {
    const g = mover('Tumble Grove · ' + name, 'shell0', 0, 0, 0, 0, body)
    g.rotation.order = 'YXZ'
    const arms = [-1, 1].map(s => {
      const o = mover('Tumble Grove · ' + name + ' arm', 'shell0', 0, 0, 0, 0, arm(s, c, hand, armLen))
      o.position.set(s * 0.205, SH, 0.03)
      g.add(o)
      return o
    })
    return t => {
      const o = pose(W, (t + start) % LOOP, face, sit)
      g.position.set(o.x, o.y, -o.z)
      g.rotation.set(o.lean, o.ang, o.roll)
      g.scale.set(size * (2 - o.sq), size * o.sq, size * (2 - o.sq))
      arms[0].rotation.set(-o.l, 0, -o.spread)
      arms[1].rotation.set(-o.r, 0, o.spread)
    }
  }
  const go = [
    make('small climber Bop', bop, ['#138a86', '#4fd0b8'], '#ff9a4a', A, -0.65, 0.35, 10.2, 1, 0.20),
    make('small climber Lully', lully, ['#8a48c8', '#d078d0'], '#ffd24a', B, -0.65, 2.3, 19.6, 1, 0.34),
  ]
  const step = t => go.forEach(f => f(t))
  step(0)
  every(step)
}
