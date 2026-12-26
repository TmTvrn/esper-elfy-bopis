import {loft, limb, hand} from 'parts'

// Three dark blues for ink (never gray!)
const INK_DEEP = '#0e1933'
const INK_MID = '#1d3669'
const INK_LIGHT = '#3960ab'
const INK_WASH = '#274682'

const MASK_WHITE = '#f7f4ec'
const MASK_EDGE = '#c9d4e8'
const MASK_INK = '#0c152b'
const VERMILION = '#de412e'
const VERMILION_DARK = '#9e261b'

const BAMBOO_LIGHT = '#e8d297'
const BAMBOO_MID = '#c4a45e'
const BAMBOO_NODE = '#8a6b35'
const BRISTLE_CREAM = '#f5eee0'
const SASH_WHITE = '#e4ebf7'

export default b => {
  // 1. Main body as ONE sweeping calligraphic brush stroke: wide at shoulders, tapering & curving into a dry split tail
  loft(b, [
    [0.34, 0.14, 0.10, 0.08, 0.16],
    [0.62, 0.24, 0.16, 0.05, 0.04],
    [0.98, 0.34, 0.21, 0.02, -0.05],
    [1.36, 0.40, 0.24, 0.00, -0.06],
    [1.74, 0.45, 0.26, -0.01, -0.02],
    [2.08, 0.54, 0.27, -0.02, 0.01], // wide loaded brush shoulder
    [2.32, 0.58, 0.26, -0.02, 0.02],
    [2.48, 0.42, 0.21, 0.00, 0.01],
    [2.58, 0.22, 0.15, 0.02, 0.00],
  ], {n: 11, c: [INK_DEEP, INK_MID]})

  // Sculpted lighter-blue calligraphic shoulder mantle & collar (sits cleanly outside torso, zero overlap flicker)
  loft(b, [
    [1.96, 0.56, 0.29, -0.02, 0.01],
    [2.16, 0.63, 0.30, -0.02, 0.02],
    [2.36, 0.61, 0.28, -0.01, 0.02],
    [2.48, 0.46, 0.24, 0.01, 0.01],
  ], {n: 11, c: [INK_WASH, INK_LIGHT]})

  // Dry, split bristle tail sweeping gracefully to the right, lowest wisp touching y = 0
  const tailWisps = [
    // Primary longest dry-brush stroke
    {pts: [[0.14, 0.44, 0.06], [0.28, 0.20, 0.04], [0.56, 0.02, 0.00]], r: [0.12, 0.068, 0.014], c: INK_DEEP},
    // Upper sweeping split wisp
    {pts: [[0.20, 0.52, 0.10], [0.42, 0.34, 0.12], [0.74, 0.22, 0.14]], r: [0.085, 0.048, 0.012], c: INK_LIGHT},
    // Mid-low trailing split wisp
    {pts: [[0.08, 0.46, -0.01], [0.18, 0.20, -0.06], [0.34, 0.01, -0.11]], r: [0.08, 0.045, 0.012], c: INK_MID},
    // Short dry-brush flick underneath
    {pts: [[0.16, 0.40, 0.12], [0.34, 0.22, 0.18], [0.54, 0.12, 0.22]], r: [0.065, 0.036, 0.011], c: INK_WASH},
  ]
  for (const w of tailWisps) {
    limb(b, w.pts, w.r, {n: 6, flat: 0.48, c: w.c})
  }

  // Opposite-diagonal white sash (upper-right shoulder to lower-left hip pouch — crosses the brush cleanly!)
  limb(b, [
    [0.44, 2.38, -0.18],
    [0.14, 2.04, -0.28],
    [-0.18, 1.72, -0.26],
    [-0.42, 1.56, -0.04],
    [-0.22, 1.66, 0.26],
    [0.16, 2.00, 0.28],
    [0.44, 2.38, 0.16],
  ], [0.042, 0.050, 0.050, 0.046, 0.046, 0.046, 0.042], {n: 5, flat: 0.38, c: SASH_WHITE})

  // Hanging inkstone pouch on the left hip
  b.chamfer(0.16, 0.24, 0.14, -0.44, 1.54, -0.04, {r: 0.024, ry: 0.25, c: INK_DEEP})
  b.box(0.17, 0.06, 0.15, -0.44, 1.64, -0.04, {ry: 0.25, c: VERMILION})

  // 2. Sweeping calligraphic ink-crest behind the mask (high asymmetric upward flick, non-penguin!)
  limb(b, [
    [0.02, 2.48, 0.11],
    [0.08, 2.88, 0.14],
    [0.24, 3.24, 0.17],
    [0.42, 3.43, 0.20],
  ], [0.22, 0.18, 0.10, 0.018], {n: 7, flat: 0.52, c: [INK_DEEP, INK_LIGHT]})
  limb(b, [
    [-0.08, 2.52, 0.12],
    [-0.20, 2.88, 0.16],
    [-0.34, 3.16, 0.19],
  ], [0.14, 0.09, 0.016], {n: 6, flat: 0.52, c: [INK_MID, INK_LIGHT]})

  // Back design: flowing light-blue ink spine ribbon + vermilion calligraphy knot
  limb(b, [
    [0.02, 2.46, 0.25],
    [0.12, 2.00, 0.31],
    [-0.06, 1.48, 0.29],
    [0.10, 0.96, 0.24],
    [0.24, 0.62, 0.18],
  ], [0.13, 0.15, 0.12, 0.07, 0.02], {n: 6, flat: 0.32, c: [INK_LIGHT, INK_DEEP]})
  b.box(0.15, 0.15, 0.07, 0.04, 2.16, 0.30, {rz: 0.78, c: VERMILION})
  b.box(0.08, 0.08, 0.08, 0.04, 2.16, 0.32, {rz: 0.78, c: SASH_WHITE})

  // 3. Sculpted porcelain-white mask with THREE bold painted calligraphic marks
  b.at(0.00, 2.84, -0.18, 0, () => {
    // Tapered theatrical mask face plate (wider at brows, graceful pointed chin)
    loft(b, [
      [-0.27, 0.07, 0.06, 0.00],
      [-0.16, 0.16, 0.09, -0.01],
      [0.00, 0.22, 0.11, -0.02],
      [0.15, 0.21, 0.10, -0.01],
      [0.26, 0.13, 0.07, 0.01],
      [0.30, 0.05, 0.04, 0.02],
    ], {n: 10, c: MASK_WHITE})
    // Pale cool porcelain rim framing the back edge of the mask
    loft(b, [
      [-0.26, 0.08, 0.06, 0.05],
      [-0.15, 0.17, 0.08, 0.04],
      [0.02, 0.23, 0.09, 0.03],
      [0.16, 0.22, 0.08, 0.04],
      [0.27, 0.13, 0.05, 0.05],
    ], {n: 10, c: MASK_EDGE})

    // Mark 1: Left sweeping calligraphic ink-stroke eye
    limb(b, [
      [-0.17, 0.06, -0.102],
      [-0.09, 0.01, -0.128],
      [-0.02, 0.03, -0.128],
    ], [0.014, 0.030, 0.012], {n: 5, c: MASK_INK})
    // Mark 2: Right sweeping calligraphic ink-stroke eye
    limb(b, [
      [0.02, 0.03, -0.128],
      [0.09, 0.01, -0.128],
      [0.17, 0.08, -0.102],
    ], [0.012, 0.030, 0.014], {n: 5, c: MASK_INK})
    // Mark 3: Vermilion forehead brush-stroke mark
    limb(b, [
      [-0.07, 0.18, -0.102],
      [0.00, 0.15, -0.120],
      [0.08, 0.17, -0.102],
    ], [0.012, 0.026, 0.010], {n: 5, c: VERMILION})
    // Expressive dry-ink smile stroke
    limb(b, [
      [-0.06, -0.11, -0.104],
      [0.00, -0.13, -0.114],
      [0.07, -0.10, -0.102],
    ], [0.009, 0.015, 0.009], {n: 5, c: MASK_INK})
  })

  // 4. Arms & wet-stroke sleeves holding the long diagonal brush
  // Left arm raised high-left gripping upper brush handle
  limb(b, [
    [-0.46, 2.26, -0.02],
    [-0.78, 2.48, -0.12],
    [-0.64, 2.86, -0.22],
  ], [0.16, 0.13, 0.085], {n: 7, c: [INK_MID, INK_LIGHT]})
  // Wet-stroke hanging sleeve from left elbow
  limb(b, [
    [-0.76, 2.46, -0.08],
    [-0.96, 2.02, -0.02],
    [-1.02, 1.54, 0.06],
    [-0.92, 1.20, 0.10],
  ], [0.18, 0.25, 0.14, 0.018], {n: 6, flat: 0.34, c: [INK_LIGHT, INK_DEEP]})
  limb(b, [
    [-0.84, 2.18, 0.02],
    [-1.12, 1.78, 0.08],
    [-1.18, 1.44, 0.12],
  ], [0.09, 0.058, 0.014], {n: 5, flat: 0.4, c: INK_WASH})

  // Right arm swept across lower-right gripping lower brush shaft
  limb(b, [
    [0.46, 2.22, -0.02],
    [0.72, 2.02, -0.14],
    [0.44, 1.66, -0.26],
  ], [0.16, 0.13, 0.085], {n: 7, c: [INK_MID, INK_LIGHT]})
  // Wet-stroke hanging sleeve from right elbow
  limb(b, [
    [0.70, 2.00, -0.08],
    [0.92, 1.62, 0.02],
    [1.04, 1.22, 0.12],
    [1.12, 0.94, 0.18],
  ], [0.18, 0.23, 0.13, 0.018], {n: 6, flat: 0.34, c: [INK_LIGHT, INK_DEEP]})

  // Both hands gripping the brush shaft
  hand(b, -0.63, 2.86, -0.23, -1, {s: 1.05, c: INK_DEEP, curl: 0.8, rz: -0.6})
  hand(b, 0.43, 1.66, -0.27, 1, {s: 1.05, c: INK_DEEP, curl: 0.8, rz: 0.6})

  // 5. Long bamboo calligraphy brush held diagonally across the body
  limb(b, [
    [-1.08, 3.36, -0.21],
    [-0.63, 2.86, -0.23],
    [-0.10, 2.26, -0.25],
    [0.43, 1.66, -0.27],
    [0.82, 1.22, -0.28],
  ], [0.044, 0.048, 0.052, 0.056, 0.062], {n: 7, c: [BAMBOO_MID, BAMBOO_LIGHT]})

  // Bamboo node rings
  for (const [nx, ny, nz] of [
    [-0.86, 3.12, -0.22],
    [-0.36, 2.55, -0.24],
    [0.16, 1.96, -0.26],
    [0.64, 1.42, -0.28],
  ]) {
    b.ball(0.064, nx, ny, nz, {s: [1.0, 0.5, 1.0], rz: 0.72, detail: 1, c: BAMBOO_NODE})
  }

  // Vermilion lacquer brush ferrule
  limb(b, [
    [0.78, 1.26, -0.28],
    [0.92, 1.10, -0.29],
  ], [0.078, 0.095], {n: 8, c: [VERMILION_DARK, VERMILION]})

  // Cream-white bristle belly tapering to wet midnight-blue ink tip
  limb(b, [
    [0.91, 1.11, -0.29],
    [1.04, 0.96, -0.29],
    [1.16, 0.82, -0.30],
  ], [0.095, 0.155, 0.115], {n: 8, c: BRISTLE_CREAM})

  limb(b, [
    [1.15, 0.83, -0.30],
    [1.28, 0.68, -0.30],
    [1.40, 0.54, -0.31],
  ], [0.115, 0.068, 0.012], {n: 8, c: [INK_MID, INK_DEEP]})
}
