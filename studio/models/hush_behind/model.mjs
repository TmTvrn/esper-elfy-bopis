import {PI, tau, sin, cos} from 'kit'
import {loft, limb} from 'parts'

const BONE = '#dcd2c2',
  BONE_SH = '#b5a896',
  ROPE = '#b99c72',
  ROPE_DK = '#866d4a',
  CLOAK_DK = '#17131c',
  CLOAK = '#25202d',
  CLOAK_LT = '#393145',
  RED = '#8d1921',
  RED_DK = '#520c12',
  RED_LT = '#b5272e',
  EYE_YELLOW = '#fff096',
  EYE_RIM = '#38090e',
  STITCH = '#d8c9aa',
  INK = '#120d16'

// Almond-shaped glowing yellow cloak eye with vertical slit pupil, facing -z
function cloakEye(b, x, y, z, rx, ry, tilt = 0) {
  const cT = cos(tilt), sT = sin(tilt)
  const pt = (u, v, dz = 0) => [x + u * cT - v * sT, y + u * sT + v * cT, z + dz]

  const rimPts = [
    pt(-rx * 1.22, 0, 0.005),
    pt(-rx * 0.55, ry * 1.15, 0.005),
    pt(0, ry * 1.32, 0.005),
    pt(rx * 0.55, ry * 1.15, 0.005),
    pt(rx * 1.22, 0, 0.005),
    pt(rx * 0.55, -ry * 1.15, 0.005),
    pt(0, -ry * 1.32, 0.005),
    pt(-rx * 0.55, -ry * 1.15, 0.005),
  ]
  const cRim = pt(0, 0, 0.005)
  for (let i = 0; i < 8; i++) {
    b.tri(cRim, rimPts[(i + 1) % 8], rimPts[i], {c: EYE_RIM})
  }

  const eyePts = [
    pt(-rx, 0, -0.006),
    pt(-rx * 0.5, ry * 0.88, -0.006),
    pt(0, ry, -0.006),
    pt(rx * 0.5, ry * 0.88, -0.006),
    pt(rx, 0, -0.006),
    pt(rx * 0.5, -ry * 0.88, -0.006),
    pt(0, -ry, -0.006),
    pt(-rx * 0.5, -ry * 0.88, -0.006),
  ]
  const cEye = pt(0, 0, -0.012)
  for (let i = 0; i < 8; i++) {
    b.tri(cEye, eyePts[(i + 1) % 8], eyePts[i], {c: EYE_YELLOW, glow: true})
  }

  const pw = rx * 0.14, ph = ry * 0.86
  const pTop = pt(0, ph, -0.018),
    pBot = pt(0, -ph, -0.018),
    pL = pt(-pw, 0, -0.018),
    pR = pt(pw, 0, -0.018)
  b.tri(pTop, pL, pBot, {c: INK}).tri(pTop, pBot, pR, {c: INK})
}

// Thick double-sided swept bat-wing torn cloak: crimson lining inside (-z), heavily folded charcoal outside (+z)
function tornCloak(b) {
  const cols = 16,
    rows = 5
  const uList = Array.from({length: cols + 1}, (_, i) => -1 + (2 * i) / cols) // -1 .. +1

  // Dramatic torn jagged bottom hem heights
  const hemY = [
    0.38, 0.14, 0.34, 0.08, 0.36, 0.20, 0.40, 0.28, 0.44, 0.28, 0.40, 0.18, 0.34, 0.08, 0.32, 0.16, 0.38,
  ]

  // Sweeping arched top edge: shoulders -> catenary dip -> high peaks at claw hands -> sloping outer wing drop
  const topY = u => {
    const a = Math.abs(u)
    if (a < 0.18) return 1.28
    if (a < 0.78) {
      const t = (a - 0.18) / 0.60
      return 1.24 - 0.10 * sin(t * PI) + 0.15 * t
    }
    const t = (a - 0.78) / 0.22
    return 1.39 - 0.34 * t * t
  }

  const cloakZFront = (u, v) => {
    const wingWrap = -0.22 * (u * u)
    const fold = sin(u * 10.5) * (0.03 + 0.065 * v)
    return 0.09 + wingWrap + fold * 0.38
  }

  const front = [], back = []
  for (let r = 0; r <= rows; r++) {
    const v = r / rows
    const fRow = [], bRow = []
    for (let c = 0; c <= cols; c++) {
      const u = uList[c]
      // Organic billow: narrower at wrists, flaring slightly outward in mid/lower drape
      const xScale = 0.94 + 0.09 * sin(v * PI * 0.85)
      const x = u * xScale
      const y = topY(u) * (1 - v) + hemY[c] * v
      const fold = sin(u * 10.5) * (0.03 + 0.065 * v)
      const zF = cloakZFront(u, v)
      const zB = zF + 0.045 + Math.abs(fold) * 0.75
      fRow.push([x, y, zF])
      bRow.push([x, y, zB])
    }
    front.push(fRow)
    back.push(bRow)
  }

  // Front faces (-z outward): outer charcoal border edge framing deep crimson red lining
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isOuterTrim = c === 0 || c === cols - 1
      const col = isOuterTrim ? CLOAK_DK : r === rows - 1 ? RED_DK : c % 2 === 0 ? RED : RED_LT
      const p00 = front[r][c], p10 = front[r][c + 1], p11 = front[r + 1][c + 1], p01 = front[r + 1][c]
      b.tri(p00, p01, p11, {c: col}).tri(p00, p11, p10, {c: col})
    }
  }

  // Back faces (+z outward): heavily folded dark charcoal cloth
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const uMid = (uList[c] + uList[c + 1]) * 0.5
      const fVal = sin(uMid * 10.5)
      const col = fVal > 0.3 ? CLOAK_LT : fVal < -0.3 ? CLOAK_DK : CLOAK
      const p00 = back[r][c], p10 = back[r][c + 1], p11 = back[r + 1][c + 1], p01 = back[r + 1][c]
      b.tri(p00, p11, p01, {c: col}).tri(p00, p10, p11, {c: col})
    }
  }

  // Stitch perimeter edges so cloak has solid thickness
  for (let c = 0; c < cols; c++) {
    b.tri(front[0][c], front[0][c + 1], back[0][c + 1], {c: CLOAK}).tri(front[0][c], back[0][c + 1], back[0][c], {c: CLOAK})
    b.tri(front[rows][c], back[rows][c + 1], front[rows][c + 1], {c: CLOAK_DK}).tri(front[rows][c], back[rows][c], back[rows][c + 1], {c: CLOAK_DK})
  }
  for (let r = 0; r < rows; r++) {
    b.tri(front[r][0], back[r + 1][0], front[r + 1][0], {c: CLOAK_DK}).tri(front[r][0], back[r][0], back[r + 1][0], {c: CLOAK_DK})
    b.tri(front[r][cols], front[r + 1][cols], back[r + 1][cols], {c: CLOAK_DK}).tri(front[r][cols], back[r + 1][cols], back[r][cols], {c: CLOAK_DK})
  }

  return (x, y) => {
    const u = Math.max(-0.95, Math.min(0.95, x))
    const v = Math.max(0, Math.min(1, (1.28 - y) / 1.05))
    return cloakZFront(u, v) - 0.04
  }
}

export default b => {
  // 1. Thick Swept Open Torn Cloak
  const zFrontAt = tornCloak(b)

  // 2. Ten Clear Yellow Eyes of Different Sizes on the Red Cloak Lining (5 left, 5 right)
  const eyes = [
    [-0.48, 0.96, 0.16, 0.092, -0.18],
    [-0.75, 0.78, 0.095, 0.055, 0.12],
    [-0.35, 0.70, 0.085, 0.048, -0.08],
    [-0.56, 0.54, 0.145, 0.086, 0.06],
    [-0.42, 0.34, 0.075, 0.044, -0.10],
    [0.35, 0.90, 0.095, 0.055, 0.14],
    [0.75, 0.84, 0.082, 0.048, -0.15],
    [0.52, 0.70, 0.172, 0.102, -0.04],
    [0.34, 0.48, 0.088, 0.050, 0.10],
    [0.66, 0.46, 0.112, 0.066, -0.12],
  ]
  for (const [ex, ey, rx, ry, tilt] of eyes) {
    cloakEye(b, ex, ey, zFrontAt(ex, ey), rx, ry, tilt)
  }

  // 3. Back of Cloak — One Large Stitched Closed Eye seated flush onto the folded charcoal back!
  const zEyeBack = 0.155
  limb(
    b,
    [
      [-0.32, 0.88, zEyeBack - 0.01],
      [-0.17, 0.97, zEyeBack + 0.015],
      [0.0, 1.00, zEyeBack + 0.025],
      [0.17, 0.97, zEyeBack + 0.015],
      [0.32, 0.88, zEyeBack - 0.01],
    ],
    [0.016, 0.026, 0.030, 0.026, 0.016],
    {n: 5, c: CLOAK_DK},
  )
  limb(
    b,
    [
      [-0.32, 0.88, zEyeBack - 0.01],
      [-0.17, 0.79, zEyeBack + 0.015],
      [0.0, 0.76, zEyeBack + 0.025],
      [0.17, 0.79, zEyeBack + 0.015],
      [0.32, 0.88, zEyeBack - 0.01],
    ],
    [0.016, 0.026, 0.030, 0.026, 0.016],
    {n: 5, c: CLOAK_DK},
  )
  limb(
    b,
    [
      [-0.31, 0.88, zEyeBack],
      [0.0, 0.88, zEyeBack + 0.032],
      [0.31, 0.88, zEyeBack],
    ],
    [0.012, 0.016, 0.012],
    {n: 5, c: INK},
  )
  for (let i = -3; i <= 3; i++) {
    const sx = i * 0.088
    const sz = zEyeBack + 0.036 - Math.abs(i) * 0.009
    b.box(0.018, 0.13, 0.022, sx, 0.88, sz, {rz: i % 2 ? 0.22 : -0.22, c: STITCH})
  }

  // 4. Gaunt Pale Figure Body, Loincloth, Rope Belt, and Legs (standing on y = 0)
  loft(
    b,
    [
      [0.68, 0.085, 0.065, -0.02],
      [0.84, 0.068, 0.055, -0.02],
      [1.06, 0.11, 0.075, -0.02],
      [1.24, 0.135, 0.08, -0.01],
      [1.32, 0.075, 0.06, 0.0],
    ],
    {n: 8, c: [BONE_SH, BONE, BONE, BONE_SH]},
  )
  loft(
    b,
    [
      [1.20, 0.22, 0.12, 0.02],
      [1.30, 0.19, 0.11, 0.01],
      [1.35, 0.10, 0.09, 0.0],
    ],
    {n: 8, c: CLOAK_DK},
  )
  loft(
    b,
    [
      [0.54, 0.10, 0.07, -0.02],
      [0.72, 0.11, 0.08, -0.02],
      [0.83, 0.095, 0.075, -0.02],
    ],
    {n: 8, c: CLOAK_DK},
  )
  b.ring(0.092, 0.022, 0, 0.84, -0.02, {n: 10, m: 5, rx: PI / 2, c: ROPE})
  b.ring(0.090, 0.020, 0, 0.80, -0.02, {n: 10, m: 5, rx: PI / 2, c: ROPE_DK})
  limb(b, [[0.04, 0.81, -0.10], [0.09, 0.68, -0.12], [0.11, 0.56, -0.11]], [0.02, 0.018, 0.012], {n: 5, c: ROPE})

  // Gaunt legs standing solidly on y = 0
  limb(
    b,
    [[-0.06, 0.72, -0.02], [-0.11, 0.38, -0.01], [-0.16, 0.04, 0.03]],
    [0.042, 0.032, 0.024],
    {n: 6, c: [BONE_SH, BONE]},
  )
  b.chamfer(0.065, 0.045, 0.14, -0.16, 0.0225, -0.02, {r: 0.012, c: BONE_SH})

  limb(
    b,
    [[0.06, 0.72, -0.02], [0.10, 0.38, -0.06], [0.14, 0.04, -0.12]],
    [0.042, 0.032, 0.024],
    {n: 6, c: [BONE_SH, BONE]},
  )
  b.chamfer(0.065, 0.045, 0.15, 0.14, 0.0225, -0.17, {r: 0.012, c: BONE})

  // 5. Long Gaunt Outstretched Arms & Splayed Claw Hands gripping the arched cloak peaks
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.12, 1.26, -0.01],
        [s * 0.44, 1.15, -0.04],
        [s * 0.76, 1.38, -0.08],
      ],
      [0.036, 0.028, 0.026],
      {n: 6, c: [BONE_SH, BONE]},
    )
    const fingers = [
      [0.02, -0.14, -0.04],
      [0.08, -0.19, -0.02],
      [0.14, -0.18, 0.01],
      [0.18, -0.14, 0.04],
    ]
    for (const [dx, dy, dz] of fingers) {
      limb(
        b,
        [
          [s * 0.76, 1.38, -0.08],
          [s * (0.76 + dx * 0.6), 1.38 + dy * 0.45, -0.08 + dz * 0.5],
          [s * (0.76 + dx), 1.38 + dy, -0.08 + dz],
        ],
        [0.014, 0.011, 0.006],
        {n: 5, c: BONE},
      )
    }
  }

  // 6. Striped Curved Neck + Smiling Ball Head (y = 1.30 .. 1.78)
  const neckPts = [
    [0.0, 1.30, 0.0],
    [0.03, 1.43, -0.01],
    [0.02, 1.56, -0.02],
    [-0.05, 1.66, -0.03],
    [-0.17, 1.70, -0.04],
    [-0.30, 1.67, -0.04],
    [-0.41, 1.64, -0.04],
  ]
  limb(
    b,
    neckPts,
    [0.052, 0.048, 0.046, 0.044, 0.042, 0.040, 0.038],
    {n: 8, c: [INK, BONE, INK, BONE, INK, BONE]},
  )

  const hx = -0.46, hy = 1.63, hz = -0.04
  b.ball(0.135, hx, hy, hz, {n: 12, c: [BONE_SH, BONE]})
  b.ball(0.015, hx - 0.068, hy + 0.03, hz - 0.118, {detail: 0, c: INK})
  b.ball(0.015, hx + 0.068, hy + 0.03, hz - 0.118, {detail: 0, c: INK})
  limb(
    b,
    [
      [hx - 0.095, hy + 0.01, hz - 0.095],
      [hx - 0.05, hy - 0.045, hz - 0.125],
      [hx, hy - 0.06, hz - 0.132],
      [hx + 0.05, hy - 0.045, hz - 0.125],
      [hx + 0.095, hy + 0.01, hz - 0.095],
    ],
    [0.008, 0.010, 0.011, 0.010, 0.008],
    {n: 5, c: INK},
  )
}
