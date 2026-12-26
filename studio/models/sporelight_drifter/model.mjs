import {PI, tau, sin, cos} from 'kit'
import {limb} from 'parts'

const HOOD = '#44265e',
  HOOD_DK = '#28143d',
  HOOD_LT = '#633c85',
  CAVITY = '#1b0d2b',
  ORB = '#df78ff',
  ORB_HI = '#f7c4ff',
  TEAL_GLOW = '#4cfcf0',
  SPOT_GLOW = '#e064ff',
  SPOT_HI = '#f5a8ff'

// Hollow thick mushroom hood with arched front opening (-z) and sculpted underside
function mushroomHood(b) {
  const n = 14
  // 5 outer rows from rim (i=0) up to apex neck (i=4)
  const rows = [
    {y: 0.48, rx: 0.45, rz: 0.36, arch: 0.38, t: 0.055},
    {y: 0.64, rx: 0.41, rz: 0.33, arch: 0.26, t: 0.050},
    {y: 0.86, rx: 0.33, rz: 0.28, arch: 0.14, t: 0.045},
    {y: 1.08, rx: 0.23, rz: 0.20, arch: 0.04, t: 0.040},
    {y: 1.26, rx: 0.15, rz: 0.14, arch: 0.0, t: 0.035},
  ]

  // Angle a=0 is front (-z), going clockwise around +y
  const outer = rows.map(row =>
    Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n
      const frontFactor = Math.max(0, cos(a)) ** 1.5
      const y = row.y + row.arch * frontFactor
      const x = row.rx * sin(a)
      const z = -row.rz * cos(a)
      return [x, y, z]
    }),
  )

  const inner = rows.map(row =>
    Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n
      const frontFactor = Math.max(0, cos(a)) ** 1.5
      const y = row.y + row.arch * frontFactor + 0.015
      const x = Math.max(0.05, row.rx - row.t) * sin(a)
      const z = -Math.max(0.05, row.rz - row.t) * cos(a)
      return [x, y, z]
    }),
  )

  // Outer hood surface (outward normals)
  for (let i = 0; i < rows.length - 1; i++) {
    const col = i === 0 ? HOOD_LT : i === 3 ? HOOD_DK : HOOD
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      const p = outer[i][j], q = outer[i][k], r = outer[i + 1][k], s = outer[i + 1][j]
      b.tri(p, q, r, {c: col}).tri(p, r, s, {c: col})
    }
  }

  // Inner dark cavity surface (inward normals)
  for (let i = 0; i < rows.length - 1; i++) {
    const col = i === 0 ? HOOD_DK : CAVITY
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      const p = inner[i][j], q = inner[i][k], r = inner[i + 1][k], s = inner[i + 1][j]
      b.tri(p, r, q, {c: col}).tri(p, s, r, {c: col})
    }
  }

  // Thick beveled rim connecting outer[0] to inner[0] (facing downward/outward, reads from below!)
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(outer[0][j], inner[0][k], outer[0][k], {c: HOOD_LT})
    b.tri(outer[0][j], inner[0][j], inner[0][k], {c: HOOD_LT})
  }

  // Close inner apex ceiling
  const topIn = [0, 1.22, 0]
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(topIn, inner.at(-1)[j], inner.at(-1)[k], {c: CAVITY})
  }

  // Sculpted purple underside base shelf / chin under the glowing orb (connects hood to tentacles & reads from below)
  b.lathe(
    [
      [0.0, 0.42],
      [0.24, 0.44],
      [0.37, 0.48],
      [0.36, 0.54],
      [0.22, 0.56],
      [0.0, 0.56],
    ],
    0, 0, 0.02, {n: 12, c: [HOOD_DK, HOOD]},
  )

  return outer[0]
}

export default b => {
  // 1. Thick Hollow Mushroom Hood with Arched Opening
  const rimPts = mushroomHood(b)

  // 2. Curled Mushroom Tip arching gracefully to +x and looping inward (reaches y ~ 1.59 m)
  limb(
    b,
    [
      [0.0, 1.22, 0.0],
      [0.04, 1.38, -0.01],
      [0.14, 1.52, -0.01],
      [0.28, 1.54, 0.0],
      [0.39, 1.46, 0.01],
      [0.40, 1.33, 0.01],
      [0.30, 1.28, 0.01],
      [0.22, 1.34, 0.01],
    ],
    [0.15, 0.12, 0.095, 0.075, 0.058, 0.044, 0.032, 0.018],
    {n: 8, c: [HOOD, HOOD_DK, HOOD, HOOD_LT]},
  )

  // 3. One Bright Glowing Violet Ball Inside the Hood Cavity (anchored solidly by dark back stalk)
  b.cyl(0.05, 0.24, 0, 0.72, 0.10, {n: 6, rx: PI / 2, c: CAVITY})
  b.ball(0.165, 0, 0.72, -0.07, {n: 12, c: ORB, glow: true})
  b.ball(0.07, -0.04, 0.76, -0.19, {n: 8, s: [1, 1, 0.45], c: ORB_HI, glow: true})

  // 4. Row of Crisp Glowing Teal Lamps all around the Hood Rim (reads from front, side, back, & below!)
  for (let j = 0; j < rimPts.length; j++) {
    const [rx, ry, rz] = rimPts[j]
    const len = Math.hypot(rx, rz) || 1
    // Sit slightly proud on the rim edge
    const lx = rx + (rx / len) * 0.014
    const lz = rz + (rz / len) * 0.014
    b.ball(0.036, lx, ry + 0.015, lz, {n: 6, s: [1.0, 0.85, 1.0], c: TEAL_GLOW, glow: true})
  }
  // Extra 4 glowing teal lamps on the lower chin rim so the underside reads super clearly from below
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + PI / 4
    b.ball(0.032, 0.34 * sin(a), 0.47, -0.32 * cos(a) + 0.02, {n: 6, s: [1, 0.7, 1], c: TEAL_GLOW, glow: true})
  }

  // 5. Clean Glowing Violet-Magenta Oval Spots on Top, Sides, Back & Curled Tip of Hood
  const spots = [
    // Front upper brow cluster
    [0.0, 1.15, -0.18, 0.052, SPOT_HI],
    [-0.10, 1.06, -0.20, 0.036, SPOT_GLOW],
    [0.09, 1.08, -0.19, 0.034, SPOT_GLOW],
    // Right side cluster
    [0.31, 0.90, -0.10, 0.050, SPOT_GLOW],
    [0.35, 0.78, -0.04, 0.038, SPOT_HI],
    [0.23, 1.04, -0.04, 0.036, SPOT_GLOW],
    // Left side cluster
    [-0.30, 0.92, -0.09, 0.048, SPOT_GLOW],
    [-0.34, 0.78, 0.02, 0.038, SPOT_HI],
    [-0.21, 1.06, 0.05, 0.034, SPOT_GLOW],
    // Back cluster (designed back!)
    [0.02, 0.96, 0.24, 0.054, SPOT_HI],
    [-0.14, 0.82, 0.27, 0.042, SPOT_GLOW],
    [0.15, 0.84, 0.26, 0.040, SPOT_GLOW],
    [0.0, 0.68, 0.31, 0.038, SPOT_GLOW],
    // Curled tip spots
    [0.16, 1.54, -0.07, 0.036, SPOT_HI],
    [0.38, 1.44, -0.04, 0.030, SPOT_GLOW],
  ]
  for (const [sx, sy, sz, sr, col] of spots) {
    b.ball(sr, sx, sy, sz, {n: 6, s: [1.0, 1.15, 0.85], c: col, glow: true})
  }

  // 6. Four Short Curving Tentacles hanging from the underside (front tentacle tip at y = 0.00 m!)
  const tentacles = [
    // Front-center longest tentacle touching y = 0.00
    [
      [0.0, 0.46, -0.08],
      [-0.03, 0.30, -0.14],
      [0.04, 0.15, -0.12],
      [0.0, 0.01, -0.05],
    ],
    // Left curving tentacle
    [
      [-0.14, 0.46, 0.0],
      [-0.24, 0.30, -0.02],
      [-0.28, 0.17, 0.02],
      [-0.22, 0.07, 0.05],
    ],
    // Right curving tentacle
    [
      [0.14, 0.46, 0.0],
      [0.24, 0.30, -0.02],
      [0.27, 0.17, 0.02],
      [0.21, 0.08, 0.05],
    ],
    // Back balancing tentacle
    [
      [0.0, 0.46, 0.14],
      [0.02, 0.30, 0.20],
      [-0.02, 0.16, 0.17],
      [0.0, 0.06, 0.11],
    ],
  ]
  for (const pts of tentacles) {
    limb(b, pts, [0.062, 0.050, 0.036, 0.012], {n: 6, c: [HOOD_DK, HOOD, HOOD_LT]})
    // Two glowing teal dots on each tentacle's outer bend
    const p1 = pts[1], p2 = pts[2]
    b.ball(0.024, p1[0] * 1.12, p1[1], p1[2] * 1.12, {detail: 0, c: TEAL_GLOW, glow: true})
    b.ball(0.020, p2[0] * 1.12, p2[1], p2[2] * 1.12, {detail: 0, c: TEAL_GLOW, glow: true})
  }
}
