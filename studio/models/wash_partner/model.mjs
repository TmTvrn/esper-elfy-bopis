import {loft, limb, shoe, cuff} from 'parts'

const SKIN = '#e84a4a'
const SKIN_SH = '#bf3232'
const BUMP = '#ffe8b8'
const PANTS = '#234a78'
const POCKET = '#1b395e'
const VEST_A = '#276fb5'
const VEST_B = '#f5cf38'
const VEST_C = '#fcf7eb'
const TOWEL = '#fff8eb'
const TOWEL_STR = '#eb7d2e'
const SPONGE = '#f7d840'
const SPONGE_PORE = '#c4961a'
const BOOT = '#eb7d2e'
const BOOT_CUFF = '#f5cf38'
const SOLE = '#252936'
const GLOVE = '#35bfb8'
const WHITE = '#fcfaf5'
const IRIS = '#24758a'
const PUPIL = '#1c1d2b'

function alienEye(b, x, y, z, r, ry) {
  b.at(x, y, z, ry, () => {
    b.ball(r, 0, 0, 0, {c: WHITE, s: [1.0, 1.0, 0.65], detail: 0})
    b.cyl(r * 0.56, r * 0.40, 0, 0, -r * 0.52, {n: 6, c: IRIS, rx: Math.PI / 2})
    b.cyl(r * 0.34, r * 0.48, 0, 0, -r * 0.58, {n: 6, c: PUPIL, rx: Math.PI / 2})
    b.box(r * 0.24, r * 0.24, r * 0.14, -r * 0.22, r * 0.22, -r * 0.78, {c: WHITE})
  })
}

export default b => {
  // === FEET FLAT, WEIGHT EVEN — BALANCED UPRIGHT STANCE (floor at y = 0.00) ===
  shoe(b, -0.14, 0, 0.00, {w: 0.14, h: 0.11, l: 0.25, c: BOOT, sole: SOLE, ry: 0.12})
  shoe(b, 0.14, 0, 0.00, {w: 0.14, h: 0.11, l: 0.25, c: BOOT, sole: SOLE, ry: -0.12})
  cuff(b, -0.14, 0.12, 0.01, 0.074, 0.044, {c: BOOT_CUFF, n: 8})
  cuff(b, 0.14, 0.12, 0.01, 0.074, 0.044, {c: BOOT_CUFF, n: 8})

  // Balanced upright work-trouser legs
  limb(b, [[-0.14, 0.14, 0.01], [-0.14, 0.36, 0.00], [-0.12, 0.56, 0.00]], [0.072, 0.080, 0.094], {n: 8, c: PANTS})
  limb(b, [[0.14, 0.14, 0.01], [0.14, 0.36, 0.00], [0.12, 0.56, 0.00]], [0.072, 0.080, 0.094], {n: 8, c: PANTS})

  // Pelvis & BACK POCKET WITH A YELLOW SPONGE PEEKING OUT!
  b.ball(0.20, 0, 0.56, 0, {c: PANTS, s: [1.12, 0.62, 0.85], detail: 0})
  b.at(0.10, 0.54, 0.17, -0.22, () => {
    // Sewn back pocket
    b.box(0.115, 0.11, 0.028, 0, -0.02, 0, {c: POCKET})
    // Plump yellow wash sponge sticking halfway out of the back pocket!
    b.box(0.095, 0.115, 0.042, 0.005, 0.045, 0.012, {c: SPONGE, rz: -0.14})
    b.box(0.016, 0.016, 0.046, -0.018, 0.068, 0.012, {c: SPONGE_PORE, rz: -0.14})
    b.box(0.014, 0.014, 0.046, 0.022, 0.052, 0.012, {c: SPONGE_PORE, rz: -0.14})
    b.box(0.014, 0.014, 0.046, -0.004, 0.032, 0.012, {c: SPONGE_PORE, rz: -0.14})
  })

  // === STRIPED VEST TORSO (y = 0.58 to 1.00) ===
  loft(b, [
    [0.58, 0.215, 0.172],
    [0.74, 0.225, 0.180],
    [0.92, 0.215, 0.170],
    [1.00, 0.105, 0.100],
  ], {n: 12, c: [VEST_A, VEST_A]})
  // Crisp alternating vest stripes wrapping front & back
  b.cyl(0.222, 0.042, 0, 0.65, 0, {n: 12, c: VEST_B, s: [1.0, 1.0, 0.80]})
  b.cyl(0.229, 0.042, 0, 0.75, 0, {n: 12, c: VEST_C, s: [1.0, 1.0, 0.80]})
  b.cyl(0.225, 0.042, 0, 0.85, 0, {n: 12, c: VEST_B, s: [1.0, 1.0, 0.80]})
  // Vest V-neck trim & dark buttons
  b.box(0.016, 0.34, 0.020, 0, 0.78, -0.178, {c: POCKET})

  // === FLUFFY TOWEL DRAPED OVER THE LEFT SHOULDER (-x) ===
  // Arching over shoulder & draping down front & back with orange stripe trim
  b.box(0.115, 0.032, 0.34, -0.13, 0.99, 0.00, {c: TOWEL})
  // Front towel drape
  b.box(0.115, 0.28, 0.032, -0.13, 0.84, -0.185, {c: TOWEL, rx: -0.08})
  b.box(0.118, 0.030, 0.036, -0.13, 0.74, -0.194, {c: TOWEL_STR, rx: -0.08})
  // Back towel drape
  b.box(0.115, 0.32, 0.032, -0.13, 0.82, 0.185, {c: TOWEL, rx: 0.08})
  b.box(0.118, 0.030, 0.036, -0.13, 0.70, 0.196, {c: TOWEL_STR, rx: 0.08})

  // === RED, THREE-EYED ALIEN HEAD (y = 1.00 to 1.44) ===
  b.cyl(0.082, 0.09, 0, 1.04, 0, {n: 8, c: SKIN_SH})
  b.ball(0.195, 0, 1.22, -0.01, {c: SKIN, s: [1.14, 0.94, 0.96], detail: 1})
  // Alien side ear-fins & 3 little cream crown bumps
  b.box(0.12, 0.055, 0.055, -0.23, 1.26, 0.01, {c: SKIN_SH, rz: 0.32})
  b.box(0.12, 0.055, 0.055, 0.23, 1.26, 0.01, {c: SKIN_SH, rz: -0.32})
  b.ball(0.024, 0.00, 1.41, -0.02, {c: BUMP, detail: 0})
  b.ball(0.020, -0.06, 1.39, 0.01, {c: BUMP, detail: 0})
  b.ball(0.020, 0.06, 1.39, 0.01, {c: BUMP, detail: 0})

  // THREE BRIGHT EXPRESSIVE EYES IN AN ARC (-z)
  alienEye(b, -0.088, 1.225, -0.176, 0.038, 0.26)
  alienEye(b, 0.000, 1.265, -0.184, 0.042, 0)
  alienEye(b, 0.088, 1.225, -0.176, 0.038, -0.26)
  // Big happy drying-off grin
  b.box(0.092, 0.020, 0.018, 0, 1.145, -0.184, {c: PUPIL})
  b.box(0.072, 0.009, 0.020, 0, 1.151, -0.185, {c: WHITE})

  // === ARMS SPREAD OUT & SLIGHTLY FORWARD TO DRY (relaxed air-dry pose!) ===
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.21, 0.91, 0.00],
      [s * 0.33, 0.85, -0.08],
      [s * 0.40, 0.88, -0.22],
    ], [0.064, 0.056, 0.048], {n: 7, c: SKIN})
    // Open teal wash-gloved hands spread to dry!
    b.at(s * 0.42, 0.89, -0.25, -s * 0.55, () => {
      b.box(0.072, 0.046, 0.082, 0, 0, 0, {c: GLOVE, rz: s * 0.15})
      b.box(0.052, 0.022, 0.022, s * 0.048, 0.005, -0.028, {c: GLOVE, ry: s * 0.35})
      b.box(0.055, 0.022, 0.022, s * 0.052, 0.005, 0.000, {c: GLOVE})
      b.box(0.050, 0.022, 0.022, s * 0.048, 0.005, 0.028, {c: GLOVE, ry: -s * 0.35})
    })
  }
}
