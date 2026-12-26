const BASE_NAVY = '#253347'
const LEG_WOOD = '#5c3624'
const SOFA_LIGHT = '#52cfb9'
const SOFA_MID = '#37ab99'
const SOFA_DARK = '#24736b'
const SEAM_DARK = '#1b524e'

const PILLOW_ORANGE = '#f28b44'
const PILLOW_YELLOW = '#f5cc42'

const PATCH_DENIM = '#e06b55'
const STITCH_CREAM = '#f5ecd8'

const THROW_CREAM = '#f5ecd8'
const THROW_STRIPE = '#eb6b5e'
const THROW_SHADE = '#d9ccb2'

export default b => {
  // 1. Four short tapered wooden legs resting solidly on y = 0 + dark navy base apron
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.cyl(0.052, 0.11, sx * 0.94, 0.055, sz * 0.34, {r2: 0.036, n: 6, c: LEG_WOOD})
    }
  }
  b.chamfer(2.02, 0.17, 0.80, 0, 0.185, 0.02, {r: 0.028, c: BASE_NAVY})

  // 2. Curved backrest shell (y = 0.24..0.88 m)
  b.chamfer(1.96, 0.64, 0.24, 0, 0.56, 0.30, {r: 0.055, c: [SOFA_DARK, SOFA_MID]})

  // 3. Two rolled arms flanking the sofa (x = ±0.96 m)
  for (const s of [-1, 1]) {
    // Lower arm wall
    b.box(0.24, 0.36, 0.82, s * 0.96, 0.38, 0.01, {c: SOFA_DARK})
    // Fat rolled cylindrical armrest bolster!
    b.cyl(0.145, 0.84, s * 0.98, 0.56, 0.01, {n: 8, rx: Math.PI / 2, c: [SOFA_MID, SOFA_LIGHT]})
    // Stitched seam piping ring on front face of rolled arm
    b.cyl(0.115, 0.02, s * 0.98, 0.56, -0.415, {n: 8, rx: Math.PI / 2, c: SOFA_DARK})
  }

  // 4. Fat seat cushions that BULGE and DENT (left cushion slightly dented from someone's favorite spot!)
  // Left seat cushion (-x): bulged front lip + slight cozy sat-in dent
  b.chamfer(0.84, 0.20, 0.68, -0.43, 0.355, -0.08, {r: 0.065, c: [SOFA_MID, SOFA_LIGHT]})
  // Subtle darker stitched dent crease across the sat-in left cushion
  b.box(0.36, 0.024, 0.30, -0.44, 0.445, -0.06, {c: SOFA_MID})
  // Right seat cushion (+x): slightly fuller/plumper bulge
  b.chamfer(0.84, 0.22, 0.68,  0.43, 0.365, -0.08, {r: 0.068, c: [SOFA_MID, SOFA_LIGHT]})
  // Center stitched seam welt between seat cushions
  b.box(0.022, 0.16, 0.64, 0, 0.37, -0.08, {c: SEAM_DARK})

  // 5. Two fat backrest cushions with stitched vertical seam & tuft dimples
  for (const s of [-1, 1]) {
    b.chamfer(0.83, 0.44, 0.22, s * 0.43, 0.66, 0.14, {r: 0.065, rx: -0.14, c: [SOFA_MID, SOFA_LIGHT]})
    // Stitched center tuft dimple
    b.box(0.045, 0.045, 0.03, s * 0.43, 0.66, 0.035, {rz: 0.78, c: SEAM_DARK})
  }

  // 6. ONE PATCHED CORNER (front-left rolled arm corner, lovingly mended with visible cream stitches!)
  b.box(0.16, 0.14, 0.16, -1.03, 0.58, -0.35, {rz: 0.18, c: PATCH_DENIM})
  // Whip-stitch ticks around the patch edges
  for (let i = 0; i < 3; i++) {
    b.box(0.035, 0.014, 0.016, -1.04 + i * 0.04, 0.645, -0.425, {c: STITCH_CREAM})
    b.box(0.014, 0.035, 0.016, -0.955, 0.54 + i * 0.04, -0.425, {c: STITCH_CREAM})
  }

  // 7. Two plump throw pillows tucked into the sofa corners
  // Left tangerine-orange pillow (leaning casually)
  b.chamfer(0.34, 0.34, 0.14, -0.66, 0.59, -0.02, {r: 0.048, ry: 0.38, rz: -0.16, rx: -0.18, c: PILLOW_ORANGE})
  // Right buttercup-yellow pillow
  b.chamfer(0.32, 0.30, 0.14,  0.66, 0.57, -0.04, {r: 0.045, ry: -0.34, rz: 0.12, rx: -0.14, c: PILLOW_YELLOW})

  // 8. Soft striped THROW BLANKET draped over the upper-right backrest and cascading down the back (+z)!
  // Top fold draped across the crest of the backrest
  b.chamfer(0.54, 0.065, 0.34, 0.36, 0.88, 0.28, {r: 0.020, ry: -0.06, c: THROW_CREAM})
  // Front lip hanging softly over top of right backrest cushion
  b.box(0.52, 0.22, 0.032, 0.36, 0.77, 0.10, {rx: -0.16, ry: -0.06, c: THROW_CREAM})
  b.box(0.524, 0.034, 0.036, 0.36, 0.71, 0.09, {rx: -0.16, ry: -0.06, c: THROW_STRIPE})
  // Long back cascade draping down the rear of the sofa (+z back design!)
  b.box(0.52, 0.52, 0.036, 0.37, 0.62, 0.432, {rx: 0.04, ry: -0.06, c: THROW_SHADE})
  b.box(0.524, 0.042, 0.040, 0.37, 0.45, 0.438, {rx: 0.04, ry: -0.06, c: THROW_STRIPE})
  b.box(0.524, 0.024, 0.040, 0.37, 0.52, 0.436, {rx: 0.04, ry: -0.06, c: THROW_STRIPE})
}
