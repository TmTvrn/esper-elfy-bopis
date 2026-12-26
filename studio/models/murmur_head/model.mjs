import {loft, limb, eye, leaf} from 'parts'
import {PI, sin, cos, mix, sunlit, shaded} from 'kit'

// Murmur palette — shared between murmur_head and murmur_back
const SKIN_TOP = '#3b93b8'
const SKIN_MID = '#2e74a3'
const SKIN_DEEP = '#2a427c'
const SKIN_DARK = '#1e2f5c'
const THROAT_A = '#f2cfd4'
const THROAT_B = '#d99aa8'
const FIN_OUT = '#e8686d'
const FIN_IN = '#f6a7b0'
const FIN_RIB = '#b84252'
const MOSS_A = '#4e964b'
const MOSS_B = '#72b859'
const MOSS_D = '#2e6b42'
const GLOW_SPOT = '#8cf6ff'
const GLOW_ORB = '#ffe074'
const MOUTH = '#2b1b3d'

const Y0 = -3.05

// Slow double-bend S-curve from y = -3.05 (underwater base) to y = 5.45 (head base)
function neckPoint(t) {
  const y = Y0 + t * 8.5
  const z = 0.25 + 0.78 * sin(t * PI * 1.15) - 1.05 * Math.pow(t, 2.1)
  return [0, y, z]
}

function neckWidth(t) {
  return 0.98 - 0.36 * t + 0.06 * sin(t * PI)
}

function neckDepth(t) {
  return 1.12 - 0.42 * t + 0.08 * sin(t * PI)
}

export default b => {
  // 1. Neck — slow double-bend loft with big calm planes (y = -3.05 .. 5.45)
  const neckRows = []
  const steps = 11
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const [, y, z] = neckPoint(t)
    neckRows.push([y, neckWidth(t), neckDepth(t), z, 0])
  }
  const neckColors = [
    SKIN_DEEP,
    SKIN_DEEP,
    mix(SKIN_DEEP, SKIN_MID, 0.45),
    SKIN_MID,
    SKIN_MID,
    SKIN_MID,
    mix(SKIN_MID, SKIN_TOP, 0.5),
    SKIN_TOP,
    SKIN_TOP,
    SKIN_TOP,
    SKIN_TOP,
  ]
  loft(b, neckRows, {n: 10, c: neckColors})

  // 2. Pale striped throat folds — soft continuous front apron with sculpted horizontal pale stripes
  const throatRows = []
  const throatColors = []
  const tSteps = 16
  for (let i = 0; i <= tSteps; i++) {
    const t = 0.01 + (i / tSteps) * 0.95
    const [, y, z] = neckPoint(t)
    const w = neckWidth(t) * 0.62
    const d = neckDepth(t)
    // Gentle accordion bulge on alternating bands for tactile throat folds
    const fold = i % 2 === 0 ? 0.09 : 0.02
    throatRows.push([y, w, 0.22 + fold, z - d * 0.88 - fold * 0.5, 0])
    if (i < tSteps) throatColors.push(i % 2 === 0 ? THROAT_A : THROAT_B)
  }
  loft(b, throatRows, {n: 8, c: throatColors})

  // 3. Dorsal crest along the back (+z) of the neck — bold swept coral blades with dark teal sockets & ribs
  const finCount = 8
  for (let i = 0; i < finCount; i++) {
    const t = 0.2 + (i / (finCount - 1)) * 0.72
    const [, y, z] = neckPoint(t)
    const d = neckDepth(t)
    const size = 0.78 + 0.48 * sin(((t - 0.14) / 0.86) * PI)
    const baseZ = z + d * 0.8
    // Teal ridge socket
    b.ball(0.18 * size, 0, y, baseZ - 0.04, {s: [0.55, 1.45, 0.85], detail: 0, c: SKIN_DARK})
    // Coral dorsal blade projecting along +z (ry: +PI/2 maps slab +x to +z)
    b.slab(
      [
        [-0.08, -0.3 * size],
        [0.92 * size, -0.04 * size],
        [1.1 * size, 0.24 * size],
        [0.14 * size, 0.36 * size],
        [-0.12, 0.22 * size],
      ],
      0.085 * size,
      0,
      y,
      baseZ,
      {ry: PI / 2, c: i % 2 === 0 ? FIN_OUT : mix(FIN_OUT, FIN_IN, 0.38)},
    )
    // Fin rib
    limb(
      b,
      [
        [0, y - 0.06 * size, baseZ],
        [0, y + 0.16 * size, baseZ + 0.96 * size],
      ],
      [0.045 * size, 0.022 * size],
      {n: 5, c: FIN_RIB},
    )
  }

  // 4. Glowing lateral spots along both flanks of the neck (low-poly faceted gems)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const t = 0.18 + (i / 7) * 0.73
      const [, y, z] = neckPoint(t)
      const w = neckWidth(t)
      const d = neckDepth(t)
      const sx = s * (w * 0.86)
      const sz = z + d * 0.34
      const r = 0.11 + 0.025 * sin(t * PI)
      b.ball(r * 1.25, sx, y, sz, {s: [0.55, 1, 1], gem: true, c: SKIN_DARK})
      b.ball(r, sx + s * 0.04, y, sz + 0.02, {s: [0.55, 1, 1], detail: 0, c: GLOW_SPOT, glow: true})
    }
  }

  // 5. Long kind head — cranium, cheeks, long gentle snout, warm smile & pale chin
  const hy = Y0 + 8.92
  const hz = -1.15
  loft(
    b,
    [
      [hy - 0.72, 0.82, 0.88, hz + 0.36],
      [hy - 0.32, 1.22, 1.12, hz + 0.16],
      [hy + 0.18, 1.32, 1.16, hz + 0.06],
      [hy + 0.64, 1.08, 0.98, hz + 0.12],
      [hy + 0.9, 0.64, 0.68, hz + 0.2],
    ],
    {n: 10, c: [SKIN_MID, SKIN_MID, SKIN_TOP, SKIN_TOP, sunlit(SKIN_TOP, 0.12)]},
  )

  // Occipital spine ridge connecting back of cranium cleanly into the neck crest
  limb(
    b,
    [
      [0, hy + 0.58, hz + 0.92],
      [0, hy + 0.08, hz + 1.18],
      [0, hy - 0.58, hz + 1.08],
    ],
    [0.16, 0.22, 0.18],
    {n: 6, c: SKIN_DARK, flat: 0.7},
  )

  // Long gentle snout extending forward (-z)
  limb(
    b,
    [
      [0, hy - 0.04, hz - 0.35],
      [0, hy - 0.12, hz - 1.22],
      [0, hy - 0.2, hz - 2.1],
      [0, hy - 0.25, hz - 2.75],
    ],
    [1.02, 0.9, 0.74, 0.44],
    {n: 10, c: [SKIN_TOP, SKIN_TOP, sunlit(SKIN_TOP, 0.08)], flat: 0.62},
  )

  // Upper lip smile rim (gently upturned corners)
  limb(
    b,
    [
      [-0.86, hy - 0.36, hz - 0.88],
      [-0.78, hy - 0.45, hz - 1.9],
      [0, hy - 0.4, hz - 2.68],
      [0.78, hy - 0.45, hz - 1.9],
      [0.86, hy - 0.36, hz - 0.88],
    ],
    [0.13, 0.15, 0.17, 0.15, 0.13],
    {n: 6, c: SKIN_MID},
  )
  // Dark mouth recess
  limb(
    b,
    [
      [-0.74, hy - 0.51, hz - 0.98],
      [-0.66, hy - 0.56, hz - 1.9],
      [0, hy - 0.53, hz - 2.58],
      [0.66, hy - 0.56, hz - 1.9],
      [0.74, hy - 0.51, hz - 0.98],
    ],
    [0.09, 0.1, 0.11, 0.1, 0.09],
    {n: 5, c: MOUTH},
  )
  // Lower jaw & pale rose chin
  limb(
    b,
    [
      [0, hy - 0.62, hz - 0.25],
      [0, hy - 0.68, hz - 1.25],
      [0, hy - 0.67, hz - 2.08],
      [0, hy - 0.62, hz - 2.56],
    ],
    [0.78, 0.72, 0.58, 0.32],
    {n: 8, c: [THROAT_B, THROAT_A, THROAT_A], flat: 0.48},
  )

  // Soft nostrils near snout tip
  for (const s of [-1, 1]) {
    b.ball(0.11, s * 0.28, hy - 0.06, hz - 2.52, {s: [1.1, 0.72, 1.2], detail: 0, c: SKIN_DARK})
    b.ball(0.14, s * 0.3, hy - 0.01, hz - 2.42, {s: [1.2, 0.78, 1.25], detail: 0, c: sunlit(SKIN_TOP, 0.14)})
  }

  // 6. Four kind eyes with heavy droopy lids + brow mounds
  for (const s of [-1, 1]) {
    // Primary upper eyes — large, gentle, heavy-lidded
    const ex = s * 0.56
    const ey = hy + 0.44
    const ez = hz - 1.22
    b.ball(0.42, ex, ey + 0.02, ez + 0.16, {s: [1.14, 0.96, 1.04], detail: 1, c: SKIN_TOP})
    eye(b, ex, ey, ez - 0.16, 0.35, {
      white: true,
      iris: '#5ed6c8',
      lid: SKIN_MID,
      shut: 0.42,
      turn: -s * 0.24,
      look: [0, -0.14],
    })
    // Heavy upper brow fold
    limb(
      b,
      [
        [ex - s * 0.28, ey + 0.26, ez - 0.2],
        [ex, ey + 0.42, ez - 0.28],
        [ex + s * 0.3, ey + 0.24, ez - 0.1],
      ],
      [0.09, 0.14, 0.08],
      {n: 5, c: sunlit(SKIN_TOP, 0.12)},
    )

    // Secondary smaller lower-outer eyes
    const sx = s * 0.94
    const sy = hy + 0.02
    const sz = hz - 1.48
    b.ball(0.22, sx, sy, sz + 0.08, {detail: 0, c: SKIN_MID})
    eye(b, sx, sy, sz - 0.08, 0.18, {
      white: true,
      iris: '#ffd166',
      lid: SKIN_DARK,
      shut: 0.34,
      turn: -s * 0.46,
      look: [0, -0.1],
    })
  }

  // 7. Folded ear fins with radiating ribs — warm coral-pink front, teal-blue back
  for (const s of [-1, 1]) {
    const root = [s * 1.08, hy + 0.34, hz + 0.2]
    const tips = [
      [s * 2.12, hy + 1.76, hz + 0.54],
      [s * 2.42, hy + 1.14, hz + 0.72],
      [s * 2.32, hy + 0.36, hz + 0.66],
      [s * 1.88, hy - 0.22, hz + 0.48],
    ]
    // Ear socket cuff
    b.ball(0.35, root[0], root[1], root[2], {s: [0.8, 1.3, 1.1], detail: 0, c: SKIN_MID})

    // Radiating fin ribs
    for (let i = 0; i < tips.length; i++) {
      const tip = tips[i]
      const mid = [
        root[0] * 0.45 + tip[0] * 0.55,
        root[1] * 0.45 + tip[1] * 0.55 + 0.12,
        root[2] * 0.45 + tip[2] * 0.55 - 0.1,
      ]
      limb(b, [root, mid, tip], [0.11, 0.075, 0.04], {n: 5, c: i === 0 || i === 3 ? SKIN_TOP : FIN_RIB})
    }

    // Folded membrane panels between ribs — front (-z) is warm coral/blush, back (+z) is deep teal
    for (let i = 0; i < tips.length - 1; i++) {
      const a = tips[i]
      const cPt = tips[i + 1]
      const midA = [
        root[0] * 0.45 + a[0] * 0.55,
        root[1] * 0.45 + a[1] * 0.55 + 0.12,
        root[2] * 0.45 + a[2] * 0.55 - 0.1,
      ]
      const midC = [
        root[0] * 0.45 + cPt[0] * 0.55,
        root[1] * 0.45 + cPt[1] * 0.55 + 0.12,
        root[2] * 0.45 + cPt[2] * 0.55 - 0.1,
      ]
      const pleat = [(a[0] + cPt[0]) * 0.5, (a[1] + cPt[1]) * 0.5, (a[2] + cPt[2]) * 0.5 + 0.2]
      const frontCol = i === 1 ? FIN_IN : FIN_OUT
      const backCol = i === 1 ? SKIN_MID : SKIN_DARK
      // Note: model builder mirrors z, so flip winding relative to pass 1 so frontCol faces -z
      const drawPanel = (p1, p2, p3) => {
        if (s > 0) {
          b.tri(p1, p3, p2, {c: frontCol})
          b.tri(p1, p2, p3, {c: backCol})
        } else {
          b.tri(p1, p2, p3, {c: frontCol})
          b.tri(p1, p3, p2, {c: backCol})
        }
      }
      drawPanel(root, midA, pleat)
      drawPanel(root, pleat, midC)
      drawPanel(midA, a, pleat)
      drawPanel(midC, pleat, cPt)
    }
  }

  // 8. Whiskers with glowing lantern-pearl lights
  for (const s of [-1, 1]) {
    const wPts = [
      [s * 0.66, hy - 0.34, hz - 2.32],
      [s * 1.28, hy - 0.38, hz - 2.66],
      [s * 1.72, hy - 0.84, hz - 2.86],
      [s * 1.88, hy - 1.5, hz - 2.84],
      [s * 1.94, hy - 2.02, hz - 2.74],
    ]
    limb(b, wPts, [0.1, 0.08, 0.064, 0.052, 0.046], {n: 6, c: [THROAT_B, FIN_IN, FIN_IN, FIN_OUT]})
    const end = wPts.at(-1)
    b.cyl(0.08, 0.1, end[0], end[1] + 0.04, end[2], {r2: 0.13, n: 6, c: SKIN_DARK})
    b.ball(0.22, end[0], end[1] - 0.12, end[2], {detail: 1, c: GLOW_ORB, glow: true})
  }

  // 9. Crown moss cap & tiny lakeside sprouts on top of head
  loft(
    b,
    [
      [hy + 0.76, 0.86, 0.76, hz + 0.14],
      [hy + 0.96, 0.74, 0.66, hz + 0.16],
      [hy + 1.06, 0.42, 0.4, hz + 0.17],
    ],
    {n: 8, c: [MOSS_D, MOSS_A, MOSS_B]},
  )
  const sprouts = [
    [-0.36, 0.94, 0.06, -0.68, 1.38, -0.14, MOSS_B],
    [0.0, 1.02, 0.14, 0.05, 1.52, 0.28, MOSS_A],
    [0.34, 0.94, 0.1, 0.66, 1.4, -0.06, MOSS_B],
    [-0.18, 0.98, 0.34, -0.35, 1.42, 0.64, FIN_IN],
    [0.2, 0.98, 0.3, 0.36, 1.38, 0.6, FIN_IN],
  ]
  for (const [rx, ry, rz, tx, ty, tz, col] of sprouts) {
    leaf(b, [rx, hy + ry, hz + rz], [tx, hy + ty, hz + tz], 0.14, {c: col, sag: 0.3})
  }
}
