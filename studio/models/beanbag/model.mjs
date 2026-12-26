import {limb} from 'parts'

const PANEL_A = '#f59849'
const PANEL_B = '#de7731'
const FOLD_DARK = '#a34c20'
const BASE_DARK = '#662b12'
const BUTTON_TEAL = '#33a89c'
const LOOP_TEAL = '#42c4b5'

export default b => {
  // Build a genuine 6-panel sculpted bean bag directly with clean radial rings:
  // 12 radial spokes (6 seam creases + 6 plump panel mid-bulges) so the 6 panels visibly pillow & fold at the floor!
  const N = 12
  const dentCenter = [0.00, 0.25, -0.08]
  const baseCenter = [0.00, 0.00, 0.00]

  // Compute ring vertices at spoke index k (even k = stitched panel seam, odd k = plump panel belly)
  const rings = [[], [], [], []] // 0: floor base, 1: slumped floor-fold, 2: mid-belly, 3: upper rim around dent

  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2
    const sx = Math.sin(a), sz = Math.cos(a)
    const isSeam = k % 2 === 0

    // Back (+z, cos(a) > 0) rises into a cozy backrest up to y = 0.58 m; front (-z) stays lower around y = 0.34 m
    const backLift = Math.max(0, sz) // 0 in front, 1 at back
    const sideLift = 1 - Math.abs(sz) // fuller on sides

    // Panel pillowing: mid-panel bulges out, stitched seam pinches slightly inward
    const seamPinch = isSeam ? 0.93 : 1.03
    const foldPinch = isSeam ? 0.90 : 1.04

    // Ring 0: flat grounded base on y = 0
    const r0 = 0.42 * seamPinch
    rings[0].push([sx * r0, 0.00, sz * r0])

    // Ring 1: slumped floor-fold bulge just above floor
    const r1 = 0.52 * foldPinch
    const y1 = isSeam ? 0.09 : 0.14
    rings[1].push([sx * r1, y1, sz * r1])

    // Ring 2: wide soft mid-body
    const r2 = (0.49 - backLift * 0.04) * seamPinch
    const y2 = 0.25 + backLift * 0.21 + sideLift * 0.04 + (isSeam ? -0.015 : 0.02)
    rings[2].push([sx * r2, y2, sz * r2])

    // Ring 3: plush upper shoulder crest encircling the sat-in dent
    const r3 = (0.31 + backLift * 0.04) * seamPinch
    const y3 = 0.32 + backLift * 0.26 + sideLift * 0.05 + (isSeam ? -0.015 : 0.025)
    rings[3].push([sx * r3, y3, sz * r3 + 0.02])
  }

  for (let k = 0; k < N; k++) {
    const kn = (k + 1) % N
    const panelIdx = Math.floor(k / 2)
    const panelCol = panelIdx % 2 === 0 ? PANEL_A : PANEL_B

    // Bottom cap (CCW from below)
    b.tri(baseCenter, rings[0][k], rings[0][kn], {c: BASE_DARK})

    // Ring 0 -> 1: floor folds (darker shaded crease)
    b.tri(rings[0][k], rings[1][k], rings[1][kn], {c: FOLD_DARK})
    b.tri(rings[0][k], rings[1][kn], rings[0][kn], {c: FOLD_DARK})

    // Ring 1 -> 2: lower panel belly
    b.tri(rings[1][k], rings[2][k], rings[2][kn], {c: panelCol})
    b.tri(rings[1][k], rings[2][kn], rings[1][kn], {c: panelCol})

    // Ring 2 -> 3: upper panel shoulder
    b.tri(rings[2][k], rings[3][k], rings[3][kn], {c: panelCol})
    b.tri(rings[2][k], rings[3][kn], rings[2][kn], {c: panelCol})

    // Ring 3 -> sat-in dent center (where all six panels meet at the button!)
    b.tri(rings[3][k], dentCenter, rings[3][kn], {c: panelIdx % 2 === 0 ? PANEL_B : FOLD_DARK})
  }

  // Upholstered teal button where all six panels meet in the sat-in dent!
  b.cyl(0.058, 0.036, dentCenter[0], dentCenter[1] + 0.015, dentCenter[2], {n: 8, c: BUTTON_TEAL})

  // Sturdy teal fabric carry LOOP stitched onto the upper-back crest!
  limb(b, [
    [-0.06, 0.56, 0.34],
    [-0.05, 0.62, 0.44],
    [ 0.05, 0.62, 0.44],
    [ 0.06, 0.56, 0.34],
  ], [0.018, 0.016, 0.016, 0.018], {n: 4, c: LOOP_TEAL})
}
