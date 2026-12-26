import {limb} from 'parts'
import {PI, sin, cos} from 'kit'

const TAN = '#d9bf91'
const TAN_HI = '#ebd7b0'
const TAN_SH = '#b39666'
const BROWN = '#573a25'
const BROWN_DK = '#3a2415'
const RED = '#bd2824'
const RED_HI = '#db3832'
const RED_DK = '#821815'
const CREAM = '#f5edd6'
const INK = '#1b1621'
const BRASS = '#a68756'

export default b => {
  // Compact oval barrel body (y: 0.44..0.72)
  b.ball(0.18, 0, 0.58, 0.04, {c: [BROWN_DK, BROWN], detail: 1, s: [0.92, 0.82, 1.48]})

  // Riveted tan front breastplate / collar flange where periscope neck mounts
  b.lathe([
    [0.0, 0.46],
    [0.14, 0.48],
    [0.16, 0.58],
    [0.14, 0.68],
    [0.095, 0.72],
    [0.0, 0.72],
  ], 0, 0, -0.12, {n: 10, c: [TAN_SH, TAN_HI]})

  // Red saddle cloth draped over back with crisp cream center stripe & leather side buckles
  b.chamfer(0.32, 0.16, 0.34, 0, 0.66, 0.08, {r: 0.045, c: [RED_DK, RED_HI]})
  // Cream center stripe down saddle
  b.chamfer(0.11, 0.175, 0.35, 0, 0.665, 0.08, {r: 0.025, c: CREAM})
  // Side leather saddle flaps & brass buckles
  for (const s of [-1, 1]) {
    b.box(0.035, 0.10, 0.10, s * 0.17, 0.56, 0.10, {c: BROWN})
    b.box(0.042, 0.055, 0.055, s * 0.175, 0.56, 0.10, {c: BRASS})
  }

  // Small red pennant flag on a wooden pole rising from back of saddle!
  limb(b, [[0, 0.72, 0.21], [0, 0.94, 0.24]], [0.015, 0.012], {n: 5, c: TAN_SH})
  b.ball(0.020, 0, 0.95, 0.24, {c: BRASS, detail: 0})
  // Triangular swallowtail red pennant waving backward (+z)
  b.slab([
    [0, 0.92], [0.16, 0.88], [0.12, 0.84], [0.16, 0.80], [0, 0.80],
  ], 0.014, 0, 0, 0.24, {c: RED_HI, ry: -PI / 2})

  // Four sturdy jointed mechanical legs with red-and-cream stripes & dark pointed feet on y = 0!
  const legCorners = [
    [-1, -1, -0.13, -0.10, -0.26, -0.22, -0.29, -0.27],
    [1, -1, 0.13, -0.10, 0.26, -0.22, 0.29, -0.27],
    [-1, 1, -0.14, 0.18, -0.26, 0.28, -0.28, 0.34],
    [1, 1, 0.14, 0.18, 0.26, 0.28, 0.28, 0.34],
  ]
  for (const [, , hx, hz, kx, kz, fx, fz] of legCorners) {
    // Hip socket + upper thigh
    b.ball(0.048, hx, 0.54, hz, {c: TAN_SH, detail: 0})
    limb(b, [[hx, 0.54, hz], [kx, 0.52, kz]], [0.042, 0.038], {n: 6, c: [TAN_SH, TAN]})
    // Knee joint cap
    b.ball(0.044, kx, 0.52, kz, {c: TAN_HI, detail: 0})
    // Lower leg in crisp alternating cream & red stripes!
    const segs = [
      [0.0, 0.24, TAN_HI, 0.040, 0.036],
      [0.24, 0.40, RED_HI, 0.036, 0.033],
      [0.40, 0.56, CREAM, 0.033, 0.030],
      [0.56, 0.72, RED_HI, 0.030, 0.026],
      [0.72, 0.86, TAN, 0.026, 0.022],
      [0.86, 1.00, BROWN_DK, 0.022, 0.005], // dark pointed tip touching y = 0!
    ]
    for (const [t0, t1, col, r0, r1] of segs) {
      const p0 = [kx + (fx - kx) * t0, 0.52 * (1 - t0), kz + (fz - kz) * t0]
      const p1 = [kx + (fx - kx) * t1, 0.52 * (1 - t1), kz + (fz - kz) * t1]
      limb(b, [p0, p1], [r0, r1], {n: 6, c: col})
    }
  }

  // Long tall segmented periscope neck (5 stacked tan riveted cylinders, y: 0.68..1.16)
  const neckZ = -0.12
  for (let i = 0; i < 5; i++) {
    const ny = 0.70 + i * 0.092
    const r = 0.072 - i * 0.005
    b.cyl(r, 0.088, 0, ny + 0.044, neckZ, {n: 10, r2: r * 0.94, c: [TAN_SH, TAN_HI]})
    // Raised brass-tan joint flange ring between segments
    b.ring(r + 0.006, 0.012, 0, ny, neckZ, {n: 10, m: 4, rx: PI / 2, c: BRASS})
  }

  // Small rectangular worried head at top of periscope neck (y: 1.15..1.28)
  b.chamfer(0.145, 0.135, 0.135, 0, 1.21, neckZ - 0.015, {r: 0.022, c: [TAN_SH, TAN_HI]})
  // Worried open grimace mouth with tiny white upper teeth
  b.box(0.078, 0.058, 0.03, 0, 1.195, neckZ - 0.078, {c: INK})
  b.box(0.062, 0.016, 0.016, 0, 1.216, neckZ - 0.088, {c: CREAM})
  // Red upper lip arch
  b.box(0.090, 0.016, 0.024, 0, 1.228, neckZ - 0.080, {c: RED_DK})

  // Two HUGE round periscope goggle eyes mounted high on top of the head!
  for (const s of [-1, 1]) {
    const ex = s * 0.098, ey = 1.315, ez = neckZ - 0.025
    b.at(ex, ey, ez, -s * 0.08, () => {
      // Heavy crimson-red goggle barrel housing (front to back!)
      b.cyl(0.092, 0.115, 0, 0, 0.01, {n: 12, rx: PI / 2, c: [RED_DK, RED_HI]})
      // Back dark cap on goggle barrel
      b.cyl(0.074, 0.02, 0, 0, 0.068, {n: 10, rx: PI / 2, c: BROWN_DK})
      // Raised brass front rim ring
      b.ring(0.086, 0.014, 0, 0, -0.052, {n: 12, m: 4, c: TAN})
      // Huge bright cream-white rounded eye lens
      b.ball(0.076, 0, 0, -0.035, {c: CREAM, glow: true, detail: 1, s: [1, 1, 0.55]})
      // Small worried dark pupil + glint
      b.ball(0.026, -s * 0.010, -0.005, -0.074, {c: INK, detail: 0, s: [1, 1.15, 0.45]})
      b.ball(0.010, 0.014, 0.016, -0.082, {c: '#ffffff', glow: true, gem: true})
    })
  }
}
