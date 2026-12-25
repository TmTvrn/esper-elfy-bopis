// Grown sailboats from another world: folded seed-pod hulls with curled lips and scrolled prows, S-curved reed masts, and stiff veined petal sails.
import {T, V, block, tube, ball, ring, join, TAU, PI} from '../../../../style/pbr/kit.mjs'
import {skin, quad, sheet} from './shapes.mjs'

// Folded seed-pod hull stations: [x/L, halfBeam/(B/2), keel/H, sheer/H] — pointed at both ends, widest (0.36 L) behind the middle
const STATIONS = [
  [-0.5, 0.02, 0.72, 1.12],
  [-0.36, 0.64, 0.16, 0.94],
  [-0.14, 1.0, 0.0, 0.85],
  [0.06, 0.94, 0.0, 0.87],
  [0.26, 0.68, 0.09, 0.98],
  [0.4, 0.34, 0.28, 1.15],
  [0.5, 0.02, 0.76, 1.36],
]

/** Folded seed-pod hull: pointed both ends, raised side seams, curled-inward lips, scrolled prow, carved seat, wet waterline, inlaid prow bead. Bow toward +x, bottom at 0. */
export function hullShape(L, H = L * 0.22, B = L * 0.36) {
  const cut = STATIONS.map(([x, b, k, y]) => ({x: x * L, b: (b * B) / 2, k: k * H, y: y * H})),
    // outer wall + curled-inward lip rolling down into the hollow pod interior
    profile = (c, e) => [
      [c.x, c.k, 0],
      [c.x, c.k + 0.22 * (c.y - c.k), e * c.b * 0.66],
      [c.x, c.y - 0.32 * H, e * c.b],
      [c.x, c.y, e * c.b * 0.92],
      [c.x, c.y + 0.06 * H, e * c.b * 0.74],
      [c.x, c.y - 0.18 * H, e * c.b * 0.62],
      [c.x, c.k + 0.24 * H, e * c.b * 0.25],
    ],
    out = [],
    seams = [[], []],
    waterline = [[], []]
  for (let i = 0; i < cut.length - 1; i++) {
    const [p, q] = [cut[i], cut[i + 1]]
    for (const e of [-1, 1]) {
      const [a, b] = [profile(p, e), profile(q, e)]
      for (let j = 0; j < a.length - 1; j++) out.push(...quad(a[j], b[j], b[j + 1], a[j + 1]))
    }
    // inner pod floor along centerline
    out.push(...quad([p.x, p.k + 0.24 * H, -p.b * 0.25], [p.x, p.k + 0.24 * H, p.b * 0.25], [q.x, q.k + 0.24 * H, q.b * 0.25], [q.x, q.k + 0.24 * H, -q.b * 0.25]))
  }
  for (const c of cut) {
    seams[0].push([c.x, c.y - 0.32 * H, c.b + 0.002])
    seams[1].push([c.x, c.y - 0.32 * H, -c.b - 0.002])
    const wy = Math.max(c.k + 0.06 * H, Math.min(c.y - 0.25 * H, H * 0.28)),
      wb = c.b * (0.64 + 0.3 * Math.min(1, (wy - c.k) / Math.max(0.01, c.y - c.k)))
    waterline[0].push([c.x, wy, wb + 0.002])
    waterline[1].push([c.x, wy, -wb - 0.002])
  }
  // prow rises 0.35 L above the water (water ~ 0.025) and curls back once, radius 0.07 L
  const scrollR = 0.07 * L,
    cx = 0.48 * L,
    cy = 0.35 * L + 0.022 - scrollR,
    prowPts = [
      [0.41 * L, H * 0.55, 0],
      [0.49 * L, H * 1.15, 0],
      [cx + scrollR, cy, 0],
      ...Array.from({length: 9}, (_, i) => {
        const a = (i / 8) * (1.45 * PI)
        return [cx + scrollR * Math.cos(a), cy + scrollR * Math.sin(a), 0]
      }),
    ]
  // tiny carved seat tucked inside the hollow pod behind the mast
  const seat = block(0.11 * L, 0.024 * L, B * 0.64, 0.006 * L).translate(-0.18 * L, H * 0.64, 0)
  return {
    wood: join([
      skin(out, [0, H * 0.6, 0]),
      ...seams.map(pts => tube(pts, L * 0.013, {n: 5, straight: true})),
      tube(prowPts, t => L * (0.03 - 0.014 * t), {n: 6, straight: true}),
      seat,
    ]),
    waterline: join(waterline.map(pts => tube(pts, L * 0.011, {n: 4, straight: true}))),
    beadAt: [cx - 0.004 * L, cy + 0.004 * L, 0],
  }
}

/** Stiff curved botanical petal sail: both edges bulge (widest at 40% height), rounded tip leans over by 0.08 L, belly 0.09 L deep. */
function petalPoint(foot, head, reach, L, belly) {
  const sgn = Math.sign(reach) || 1,
    span = Math.abs(reach) * L
  return (u, h, off = 0) => {
    // width envelope widest near h = 0.40, rounded tip at h = 1, tapered stem at h = 0
    const env = Math.sin(PI * Math.pow(Math.max(0, Math.min(1, h)), 0.72)),
      w = span * (0.14 * (1 - h) + 0.94 * env),
      // spine rises from foot to head and leans over by 0.08 L at the rounded tip
      sx = foot[0] + (head[0] - foot[0]) * h + sgn * 0.08 * L * h * h,
      sy = foot[1] + (head[1] - foot[1]) * h + 0.025 * L * Math.sin(PI * u) * Math.sin(PI * h),
      // both edges bulge cleanly around the petal center
      cx = sx + sgn * w * 0.46,
      x = cx + sgn * (u - 0.5) * w,
      z = belly * Math.sin(PI * u) * Math.sin(PI * Math.pow(Math.max(0, Math.min(1, h)), 0.75)) + off
    return [x, sy, z]
  }
}

// Botanical spiral, drop, and wave marks in petal (u, h) coordinates
const MARKS = {
  spiral: [
    Array.from({length: 21}, (_, i) => {
      const t = i / 20,
        a = -PI * 0.5 + t * 2.3 * TAU,
        r = 0.28 * (1 - 0.85 * t)
      return [0.5 + r * Math.cos(a), 0.42 + r * 0.62 * Math.sin(a)]
    }),
  ],
  drop: [
    [[0.5, 0.66], [0.64, 0.48], [0.7, 0.34], [0.64, 0.22], [0.5, 0.18], [0.36, 0.22], [0.3, 0.34], [0.36, 0.48], [0.5, 0.66]],
  ],
  wave: [
    [[0.16, 0.32], [0.32, 0.42], [0.48, 0.34], [0.64, 0.26], [0.8, 0.36]],
    [[0.2, 0.2], [0.35, 0.26], [0.5, 0.2], [0.66, 0.15]],
  ],
}

/**
 * One grown boat into part `into` (or table root).
 * cols: {wood, pale, [blue|red], [mast], [bead], [waterline], [vein]} as [material, options].
 */
export function boat(s, {L, tall, cols, big, small, mark, markOn = 'big', mast = 0.04, into, at = [0, 0, 0], yaw = 0, H = L * 0.22}) {
  const o = {at, turn: [0, yaw, 0], into},
    add = (k, g, more) => s.add(cols[k][0], g, {...cols[k][1], ...o, ...more}),
    h = hullShape(L, H),
    mx = mast * L,
    foot = H * 1.05,
    top = tall - 0.03 * L,
    face = Math.sign(Math.cos(yaw)) || 1,
    mk = cols.mast ? 'mast' : 'wood'
  add('wood', h.wood)
  // wet dark line where the hull meets the water
  add(cols.waterline ? 'waterline' : 'wood', h.waterline)
  // glass/glazed bead inlaid in the prow scroll
  const beadGeo = ball(0.036 * L, 1).scale(1, 1, 1.15).translate(...h.beadAt)
  add(cols.bead ? 'bead' : 'pale', beadGeo)
  // reed mast: bends gently through mx, mx - 0.05 L, mx + 0.06 L, radius 0.022 L down to 0.010 L
  const mastPts = [
    [mx, H * 0.32, 0],
    [mx - 0.05 * L, (H * 0.32 + top) * 0.5, 0],
    [mx + 0.06 * L, top, 0],
  ]
  add(mk, tube(mastPts, t => L * (0.022 - 0.012 * t), {n: 7, steps: 14}))
  // one glossy bead of 0.05 L diameter (radius 0.025 L) on the tip of the reed mast
  add(cols.tip ? 'tip' : 'pale', ball(0.025 * L, 1).translate(mx + 0.06 * L, top + 0.018 * L, 0))
  // thread wound around the foot of the mast
  for (let i = 0; i < 4; i++) {
    add('pale', ring(0.026 * L, 0.0055 * L, {n: 8, m: 3}).rotateX(PI / 2).translate(mx - 0.006 * L * i, foot - 0.018 * L + i * 0.011 * L, 0))
  }
  // two stiff curved botanical petals (no booms, stays, pennants or deck block)
  for (const [which, plan] of [['big', big], ['small', small]]) {
    const sgn = Math.sign(plan.reach) || 1,
      from = [mx + sgn * 0.02 * L, foot, 0],
      head = [mx + 0.04 * L + sgn * 0.015 * L, top * plan.high, 0],
      f = petalPoint(from, head, plan.reach, L, 0.09 * L),
      bands = plan.bands || [plan.color]
    bands.forEach((color, i) =>
      add(color, sheet((u, v) => f(plan.reach * face > 0 ? u : 1 - u, (i + v) / bands.length), 6, bands.length > 1 ? 2 : 7)),
    )
    // three raised veins fanning out from the foot, 0.006 L thick (radius 0.003 L), visible on both sides
    const veinKey = cols.vein ? 'vein' : mk
    for (const [uEnd, hEnd] of [[0.24, 0.8], [0.5, 0.9], [0.76, 0.8]]) {
      const pts = Array.from({length: 7}, (_, j) => {
        const t = j / 6
        return f(0.5 + (uEnd - 0.5) * Math.pow(t, 0.65), 0.03 + (hEnd - 0.03) * t, 0)
      })
      add(veinKey, tube(pts, 0.0032 * L, {n: 4, straight: true}))
    }
    if (which === markOn && mark) {
      for (const m of MARKS[mark.name]) {
        add(mark.color, tube(m.map(([u, v]) => f(u, v, 0.007 * L * face)), L * 0.016, {n: 4, straight: true}))
      }
    }
  }
}
