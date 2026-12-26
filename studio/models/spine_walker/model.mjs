import {limb, shoe} from 'parts'

const SKIN = '#66d9b8'
const SKIN_SH = '#48b596'
const CREST = '#e85874'
const PLATE_A = '#7ce6c7'
const PLATE_B = '#f28066'
const COAT = '#275f99'
const COAT_DARK = '#1c4673'
const PANTS = '#2c3d59'
const ORANGE = '#eb7d2e'
const YELLOW = '#f5cf38'
const TIN = '#e8782c'
const TIN_LID = '#f5b838'
const TIN_METAL = '#cfd7e3'
const SHOE = '#2b303d'
const SOLE = '#f2be38'
const EYE = '#1f2233'
const BLUSH = '#f08a9a'

export default b => {
  // === WALKING STRIDE SHOES & LANKY LEGS (floor at y = 0.00) ===
  shoe(b, -0.13, 0, -0.13, {w: 0.13, h: 0.10, l: 0.26, c: SHOE, sole: SOLE, ry: 0.08})
  shoe(b, 0.13, 0, 0.14, {w: 0.13, h: 0.10, l: 0.26, c: SHOE, sole: SOLE, ry: -0.08})

  // Mid-stride walking legs
  limb(b, [
    [-0.13, 0.10, -0.12],
    [-0.13, 0.48, -0.10],
    [-0.11, 0.84, 0.02],
  ], [0.064, 0.072, 0.084], {n: 7, c: PANTS})
  limb(b, [
    [0.13, 0.10, 0.15],
    [0.13, 0.48, 0.06],
    [0.11, 0.84, 0.02],
  ], [0.064, 0.072, 0.084], {n: 7, c: PANTS})

  // === REAL CURVED STOOPED BACK & LONG COAT (y = 0.80 to 1.56) ===
  limb(b, [
    [0, 0.82, 0.03],
    [0, 1.06, 0.08],
    [0, 1.30, 0.03],
    [0, 1.48, -0.08],
    [0, 1.56, -0.16],
  ], [0.165, 0.180, 0.185, 0.155, 0.095], {n: 8, c: COAT})

  // Clean yellow reflective waist belt & orange collar
  b.cyl(0.185, 0.044, 0, 0.96, 0.06, {n: 10, c: YELLOW, rx: 0.15})
  b.cyl(0.115, 0.055, 0, 1.54, -0.14, {n: 8, c: ORANGE, rx: 0.48})

  // === COAT WITH A SPLIT TAIL (two flaring back panels with unmistakable V-split) ===
  for (const s of [-1, 1]) {
    b.box(0.145, 0.36, 0.036, s * 0.108, 0.72, 0.17, {c: COAT_DARK, rx: 0.28, ry: s * 0.18, rz: s * 0.14})
    // Yellow safety trim along the split coat-tail hem
    b.box(0.148, 0.036, 0.040, s * 0.130, 0.55, 0.22, {c: YELLOW, rx: 0.28, ry: s * 0.18, rz: s * 0.14})
  }
  // Front coat lapels aligned cleanly with the forward stoop + 3 brass coat buttons
  b.box(0.11, 0.34, 0.028, -0.072, 1.24, -0.105, {c: COAT_DARK, rx: 0.22, ry: 0.22})
  b.box(0.11, 0.34, 0.028, 0.072, 1.24, -0.105, {c: COAT_DARK, rx: 0.22, ry: -0.22})
  for (const [by, bz] of [[1.32, -0.135], [1.20, -0.105], [1.08, -0.085]]) {
    b.ball(0.016, 0, by, bz, {c: YELLOW, detail: 0})
  }

  // === ROW OF FIVE SOFT PLATES ALONG THE CURVED STOOPED BACK ===
  const plates = [
    [1.04, 0.255, 0.052, PLATE_A],
    [1.17, 0.262, 0.060, PLATE_B],
    [1.30, 0.225, 0.064, PLATE_A],
    [1.42, 0.150, 0.058, PLATE_B],
    [1.52, 0.048, 0.048, PLATE_A],
  ]
  for (const [py, pz, pr, pc] of plates) {
    b.ball(pr, 0, py, pz, {c: pc, s: [1.35, 0.65, 1.10], detail: 0})
  }

  // === LONG SWINGING ARMS WITH YELLOW CUFFS ===
  // Left arm swinging forward in walking rhythm
  limb(b, [
    [-0.19, 1.40, -0.04],
    [-0.25, 1.12, -0.12],
    [-0.23, 0.84, -0.26],
  ], [0.058, 0.050, 0.044], {n: 7, c: COAT})
  b.cyl(0.048, 0.032, -0.232, 0.86, -0.25, {n: 7, c: YELLOW, rx: 0.45})
  b.ball(0.052, -0.22, 0.80, -0.28, {c: SKIN, detail: 0})

  // Right arm swinging slightly back, carrying the LUNCH TIN
  limb(b, [
    [0.19, 1.40, -0.04],
    [0.26, 1.12, 0.04],
    [0.25, 0.84, 0.08],
  ], [0.058, 0.050, 0.044], {n: 7, c: COAT})
  b.cyl(0.048, 0.032, 0.252, 0.86, 0.075, {n: 7, c: YELLOW, rx: -0.15})
  b.ball(0.052, 0.25, 0.80, 0.08, {c: SKIN, detail: 0})

  // === CLASSIC DOMED METAL LUNCH TIN IN RIGHT HAND ===
  b.at(0.27, 0.64, 0.08, 0.12, () => {
    // Carry handle loop gripped by right hand
    limb(b, [
      [0, 0.10, -0.05],
      [0, 0.16, -0.03],
      [0, 0.16, 0.03],
      [0, 0.10, 0.05],
    ], [0.012, 0.012, 0.012, 0.012], {n: 4, c: TIN_METAL})
    // Tin box body & domed lid
    b.box(0.11, 0.14, 0.20, 0, 0, 0, {c: TIN})
    b.cyl(0.056, 0.20, 0, 0.068, 0, {n: 8, c: TIN_LID, rx: Math.PI / 2})
    // Shiny metal clasp latch on outer side
    b.box(0.016, 0.045, 0.036, 0.056, 0.055, 0, {c: TIN_METAL})
    b.box(0.116, 0.016, 0.204, 0, 0.065, 0, {c: TIN_METAL})
  })

  // === STOOPED SEAFOAM HEAD WITH A FACE THAT HUMS (y = 1.56 to 1.92) ===
  b.cyl(0.068, 0.10, 0, 1.60, -0.17, {n: 7, c: SKIN_SH, rx: 0.42})
  b.ball(0.175, 0, 1.74, -0.22, {c: SKIN, s: [1.05, 0.96, 1.04], detail: 1})
  // Swept-back alien coral side-fins (distinct non-Earth head silhouette!)
  for (const s of [-1, 1]) {
    b.box(0.045, 0.055, 0.16, s * 0.16, 1.80, -0.10, {c: CREST, rx: 0.28, ry: s * 0.28})
    b.box(0.040, 0.045, 0.14, s * 0.15, 1.72, -0.08, {c: PLATE_B, rx: -0.12, ry: s * 0.32})
  }

  // Happy closed humming eyes (^ ^), rosy cheeks & pursed 'o' humming mouth
  for (const s of [-1, 1]) {
    b.box(0.056, 0.014, 0.016, s * 0.068, 1.76, -0.388, {c: EYE, ry: -s * 0.28, rz: s * 0.22})
    b.box(0.040, 0.018, 0.012, s * 0.102, 1.71, -0.372, {c: BLUSH, ry: -s * 0.42})
  }
  // Pursed humming 'o' mouth!
  b.cyl(0.024, 0.018, 0, 1.675, -0.392, {n: 8, c: EYE, rx: Math.PI / 2})
  b.cyl(0.012, 0.020, 0, 1.675, -0.394, {n: 6, c: CREST, rx: Math.PI / 2})
}
