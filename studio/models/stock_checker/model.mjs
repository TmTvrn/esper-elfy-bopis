import {loft, limb, shoe} from 'parts'

const SKIN = '#eb7cb5'
const SKIN_SH = '#cc5894'
const COIL_A = '#f24b91'
const COIL_B = '#ff7db8'
const SHIRT = '#3578bd'
const APRON = '#1e4d7d'
const APRON_HI = '#28649e'
const PANTS = '#233c5c'
const ORANGE = '#eb7d2e'
const YELLOW = '#f5cf38'
const SHOE = '#262b38'
const SOLE = '#f2be38'
const WHITE = '#fcfaf5'
const PAPER = '#fffdf5'
const BOARD = '#a8703b'
const INK = '#3b4861'
const SCAN_BODY = '#2e3445'
const SCAN_GLOW = '#ff4769'
const PUPIL = '#1c1d2b'
const IRIS = '#24808f'
const PENCIL = '#f5cb38'
const ERASER = '#ff8ca6'
const METAL = '#cfd7e3'

function hairCoil(b, pts, col) {
  const rads = pts.map((_, i) => 0.044 - (i / (pts.length - 1)) * 0.018)
  limb(b, pts, rads, {n: 6, c: col})
}

export default b => {
  // === CONTRAPPOSTO "HIP OUT" STANCE (weight on left hip, floor at y = 0.00) ===
  shoe(b, -0.14, 0, -0.02, {w: 0.13, h: 0.10, l: 0.25, c: SHOE, sole: SOLE, ry: 0.10})
  shoe(b, 0.15, 0, -0.08, {w: 0.13, h: 0.10, l: 0.25, c: SHOE, sole: SOLE, ry: -0.28})

  // Left weight-bearing leg (straighter, hip popped out to -x)
  limb(b, [
    [-0.14, 0.10, -0.01],
    [-0.17, 0.56, 0.00],
    [-0.17, 1.04, 0.00],
  ], [0.062, 0.072, 0.090], {n: 8, c: PANTS})
  // Right relaxed leg (slight knee bend)
  limb(b, [
    [0.15, 0.10, -0.06],
    [0.14, 0.56, -0.11],
    [0.05, 1.04, 0.00],
  ], [0.062, 0.072, 0.090], {n: 8, c: PANTS})

  // Hip-out pelvis & slender torso
  b.ball(0.185, -0.06, 1.06, 0, {c: PANTS, s: [1.14, 0.65, 0.84], detail: 0})
  loft(b, [
    [1.08, 0.175, 0.135],
    [1.26, 0.165, 0.130],
    [1.48, 0.190, 0.145],
    [1.62, 0.180, 0.135],
    [1.68, 0.085, 0.082],
  ], {n: 12, c: [SHIRT, SHIRT]})

  // === LONG WORK APRON WITH POCKETS & BACK TIE-BOW (y = 0.68 to 1.60) ===
  // Front long apron skirt (shifted slightly with the hip-out stance!)
  b.box(0.32, 0.44, 0.045, -0.04, 0.90, -0.135, {c: APRON, rz: -0.08, rx: -0.06})
  b.box(0.33, 0.032, 0.048, -0.02, 0.69, -0.148, {c: YELLOW, rz: -0.08, rx: -0.06})
  // Upper apron bib
  b.box(0.26, 0.46, 0.036, -0.02, 1.35, -0.142, {c: APRON_HI})
  // Two roomy front pockets with yellow trim & tucked marker pen
  b.box(0.125, 0.14, 0.032, -0.11, 1.00, -0.165, {c: APRON_HI, rz: -0.06})
  b.box(0.128, 0.022, 0.036, -0.11, 1.065, -0.167, {c: YELLOW, rz: -0.06})
  b.box(0.125, 0.14, 0.032, 0.04, 1.00, -0.165, {c: APRON_HI, rz: -0.06})
  b.box(0.128, 0.022, 0.036, 0.04, 1.065, -0.167, {c: YELLOW, rz: -0.06})
  b.cyl(0.012, 0.09, 0.075, 1.09, -0.17, {n: 6, c: ORANGE, rz: -0.18})

  // Orange apron waist belt & tie-bow on the back (+z)
  b.cyl(0.195, 0.042, -0.04, 1.12, 0, {n: 12, c: ORANGE, s: [1.0, 1.0, 0.78]})
  b.at(-0.04, 1.11, 0.16, 0, () => {
    b.box(0.10, 0.055, 0.032, -0.06, 0.01, 0, {c: ORANGE, rz: 0.32})
    b.box(0.10, 0.055, 0.032, 0.06, 0.01, 0, {c: ORANGE, rz: -0.32})
    b.box(0.042, 0.14, 0.024, -0.03, -0.08, 0.01, {c: ORANGE, rz: -0.22})
    b.box(0.042, 0.14, 0.024, 0.03, -0.08, 0.01, {c: ORANGE, rz: 0.22})
  })
  // Neck strap curving around shoulders
  limb(b, [
    [-0.10, 1.56, -0.14],
    [-0.11, 1.66, -0.02],
    [0.00, 1.66, 0.10],
    [0.11, 1.66, -0.02],
    [0.10, 1.56, -0.14],
  ], [0.016, 0.016, 0.016, 0.016, 0.016], {n: 4, c: ORANGE})

  // === SLENDER NECK & PINK ALIEN HEAD WITH SPECS (y = 1.68 to 2.18) ===
  b.cyl(0.064, 0.14, 0, 1.74, 0, {n: 8, c: SKIN_SH})
  b.ball(0.175, 0, 1.94, -0.01, {c: SKIN, s: [1.02, 1.04, 0.98], detail: 1})

  // Expressive eyes + round golden-rimmed specs
  for (const s of [-1, 1]) {
    b.at(s * 0.068, 1.95, -0.165, -s * 0.16, () => {
      b.ball(0.038, 0, 0, 0, {c: WHITE, s: [1.0, 1.05, 0.62], detail: 0})
      b.cyl(0.022, 0.016, 0, 0, -0.018, {n: 8, c: IRIS, rx: Math.PI / 2})
      b.cyl(0.013, 0.020, 0, 0, -0.020, {n: 6, c: PUPIL, rx: Math.PI / 2})
      b.box(0.009, 0.009, 0.005, -0.009, 0.010, -0.029, {c: WHITE})
      // Golden glasses rim
      b.ring(0.052, 0.0085, 0, 0, -0.026, {n: 10, c: YELLOW})
    })
  }
  b.box(0.044, 0.012, 0.012, 0, 1.95, -0.192, {c: YELLOW}) // glasses bridge
  b.box(0.062, 0.014, 0.014, 0, 1.87, -0.172, {c: PUPIL, rz: 0.08}) // focused wry smile

  // === FOUR PLUMP PINK HAIR COILS (true curled ringlets fanning from crown!) ===
  hairCoil(b, [
    [-0.04, 2.08, 0.02],
    [-0.14, 2.18, 0.02],
    [-0.24, 2.14, 0.08],
    [-0.22, 2.04, 0.14],
    [-0.14, 2.06, 0.12],
  ], COIL_A)
  hairCoil(b, [
    [0.05, 2.10, 0.02],
    [0.14, 2.22, 0.05],
    [0.10, 2.28, 0.12],
    [-0.01, 2.24, 0.15],
    [0.02, 2.16, 0.12],
  ], COIL_B)
  hairCoil(b, [
    [-0.08, 1.98, 0.08],
    [-0.20, 1.98, 0.12],
    [-0.26, 1.88, 0.16],
    [-0.18, 1.82, 0.16],
    [-0.14, 1.88, 0.12],
  ], COIL_B)
  hairCoil(b, [
    [0.08, 1.98, 0.08],
    [0.20, 2.00, 0.12],
    [0.25, 1.90, 0.16],
    [0.18, 1.82, 0.16],
    [0.14, 1.88, 0.12],
  ], COIL_A)

  // === YELLOW PENCIL STUCK RIGHT THROUGH THE HAIR COILS! ===
  b.at(0.02, 2.16, 0.06, 0, () => {
    const dx = 0.88, dy = 0.34, dz = 0.24
    limb(b, [
      [-dx * 0.24, -dy * 0.24, -dz * 0.24],
      [dx * 0.24, dy * 0.24, dz * 0.24],
    ], [0.015, 0.015], {n: 6, c: PENCIL})
    limb(b, [
      [dx * 0.24, dy * 0.24, dz * 0.24],
      [dx * 0.28, dy * 0.28, dz * 0.28],
    ], [0.016, 0.016], {n: 6, c: METAL})
    b.ball(0.017, dx * 0.30, dy * 0.30, dz * 0.30, {c: ERASER, detail: 0})
    limb(b, [
      [-dx * 0.24, -dy * 0.24, -dz * 0.24],
      [-dx * 0.32, -dy * 0.32, -dz * 0.32],
    ], [0.015, 0.003], {n: 6, c: BOARD})
  })

  // === LEFT ARM HOLDING THE STOCK LIST (CLIPBOARD) ===
  limb(b, [
    [-0.20, 1.56, 0.00],
    [-0.32, 1.32, -0.05],
    [-0.25, 1.33, -0.22],
  ], [0.056, 0.048, 0.042], {n: 7, c: SKIN})
  b.ball(0.048, -0.24, 1.33, -0.25, {c: SKIN, detail: 0})
  b.at(-0.24, 1.40, -0.29, 0.42, () => {
    b.box(0.22, 0.28, 0.022, 0, 0, 0, {c: BOARD, rx: -0.32})
    b.box(0.18, 0.23, 0.010, 0, -0.005, -0.014, {c: PAPER, rx: -0.32})
    b.box(0.08, 0.032, 0.028, 0, 0.125, -0.042, {c: METAL, rx: -0.32})
    for (const ly of [0.06, 0.01, -0.04, -0.09]) {
      b.box(0.12, 0.012, 0.012, 0, ly, -0.018 - ly * 0.32, {c: INK, rx: -0.32})
    }
  })

  // === RIGHT ARM HOLDING BARCODE SCANNER ===
  limb(b, [
    [0.20, 1.56, 0.00],
    [0.34, 1.36, -0.06],
    [0.33, 1.44, -0.22],
  ], [0.056, 0.048, 0.042], {n: 7, c: SKIN})
  b.ball(0.048, 0.33, 1.45, -0.25, {c: SKIN, detail: 0})
  b.at(0.35, 1.50, -0.27, -0.45, () => {
    b.box(0.052, 0.13, 0.052, 0, -0.04, 0, {c: SCAN_BODY, rx: -0.18})
    b.box(0.072, 0.072, 0.14, 0, 0.04, -0.04, {c: ORANGE})
    b.box(0.060, 0.052, 0.024, 0, 0.04, -0.115, {c: SCAN_GLOW, glow: true})
  })
}
