import {loft, limb, shoe, cuff} from 'parts'

const SKIN = '#f2956b'
const SKIN_SH = '#d97650'
const TUFT_A = '#eb4c5c'
const TUFT_B = '#ff7d57'
const JACKET = '#2566ad'
const JACKET_DARK = '#1a4c85'
const PANTS = '#204e82'
const BAND = '#f5cf38'
const BELT = '#2a2f3d'
const RADIO = '#343b4d'
const RADIO_HI = '#ff7b2e'
const BOOT = '#292e3b'
const BOOT_SOLE = '#1c1f29'
const GLOVE = '#313747'
const HEADSET = '#2e3445'
const HEADSET_PAD = '#f27c2e'
const STICK_GRIP = '#252936'
const STICK_GLOW = '#47ff8d'
const WHITE = '#fcfaf5'
const PUPIL = '#1c1e2e'
const IRIS = '#24758a'
const BLUSH = '#e86870'

function lightStick(b, x, y, z, dx, dy, dz) {
  // Grip handle from -0.06 to +0.04 along direction
  limb(b, [
    [x - dx * 0.06, y - dy * 0.06, z - dz * 0.06],
    [x + dx * 0.04, y + dy * 0.04, z + dz * 0.04],
  ], [0.020, 0.022], {n: 6, c: STICK_GRIP})
  // Yellow guard collar
  limb(b, [
    [x + dx * 0.035, y + dy * 0.035, z + dz * 0.035],
    [x + dx * 0.060, y + dy * 0.060, z + dz * 0.060],
  ], [0.028, 0.028], {n: 8, c: BAND})
  // Glowing marshaling wand aligned strictly along (dx, dy, dz)
  limb(b, [
    [x + dx * 0.058, y + dy * 0.058, z + dz * 0.058],
    [x + dx * 0.300, y + dy * 0.300, z + dz * 0.300],
  ], [0.024, 0.022], {n: 8, c: STICK_GLOW, glow: true})
  b.ball(0.022, x + dx * 0.305, y + dy * 0.305, z + dz * 0.305, {c: STICK_GLOW, glow: true, detail: 0})
}

export default b => {
  // === BOOTS & LEGS (athletic marshaling stance, floor at y = 0.00) ===
  shoe(b, -0.13, 0, -0.04, {w: 0.13, h: 0.11, l: 0.24, c: BOOT, sole: BOOT_SOLE, ry: 0.14})
  shoe(b, 0.14, 0, 0.03, {w: 0.13, h: 0.11, l: 0.24, c: BOOT, sole: BOOT_SOLE, ry: -0.18})
  // Safety yellow boot cuffs
  cuff(b, -0.13, 0.11, -0.02, 0.068, 0.036, {c: BAND, n: 8})
  cuff(b, 0.14, 0.11, 0.04, 0.068, 0.036, {c: BAND, n: 8})

  // Sculpted work-pants legs
  limb(b, [
    [-0.13, 0.12, -0.02],
    [-0.135, 0.36, -0.04],
    [-0.11, 0.58, 0.0],
  ], [0.072, 0.080, 0.095], {n: 8, c: PANTS})
  limb(b, [
    [0.14, 0.12, 0.04],
    [0.14, 0.36, 0.02],
    [0.11, 0.58, 0.0],
  ], [0.072, 0.080, 0.095], {n: 8, c: PANTS})

  // Pelvis & dark utility belt (elliptical to hug jacket)
  b.ball(0.185, 0, 0.56, 0, {c: PANTS, s: [1.12, 0.62, 0.85], detail: 0})
  b.cyl(0.220, 0.056, 0, 0.61, 0, {n: 12, c: BELT, s: [1.0, 1.0, 0.82]})
  b.box(0.075, 0.052, 0.024, 0, 0.61, -0.184, {c: BAND})

  // === BELT RADIO ON RIGHT-BACK HIP ===
  b.at(0.210, 0.62, 0.065, -0.45, () => {
    b.box(0.068, 0.115, 0.048, 0, 0, 0, {c: RADIO})
    b.box(0.052, 0.046, 0.012, 0, 0.020, 0.024, {c: RADIO_HI})
    b.cyl(0.007, 0.16, 0.018, 0.12, 0, {n: 6, c: BELT, rz: -0.10})
    b.ball(0.011, 0.026, 0.20, 0, {c: BAND, detail: 0})
  })

  // === SHORT MARSHALING JACKET WITH TWO CLEAN YELLOW BANDS (y = 0.63 to 1.04) ===
  loft(b, [
    [0.62, 0.215, 0.175],
    [0.72, 0.228, 0.184],
    [0.88, 0.236, 0.186],
    [1.00, 0.210, 0.165],
    [1.05, 0.110, 0.105],
  ], {n: 12, c: [JACKET_DARK, JACKET]})
  // Two crisp horizontal high-vis yellow reflective bands hugging the jacket flush
  b.cyl(0.233, 0.042, 0, 0.72, 0, {n: 12, c: BAND, s: [1.0, 1.0, 0.81]})
  b.cyl(0.240, 0.042, 0, 0.88, 0, {n: 12, c: BAND, s: [1.0, 1.0, 0.80]})
  // Center front zipper line & collar
  b.box(0.018, 0.36, 0.020, 0, 0.83, -0.186, {c: JACKET_DARK})
  b.cyl(0.115, 0.055, 0, 1.04, 0, {n: 10, c: JACKET_DARK})
  // Back reflective shoulder bar
  b.box(0.18, 0.036, 0.018, 0, 0.96, 0.172, {c: BAND})

  // === NECK & TUFTED ALIEN HEAD (y = 1.05 to 1.48) ===
  b.cyl(0.080, 0.09, 0, 1.08, 0, {n: 8, c: SKIN_SH})
  b.ball(0.195, 0, 1.26, -0.01, {c: SKIN, s: [1.06, 0.96, 0.98], detail: 1})

  // Energetic coral-crimson hair/feather tufts swept back from crown & nape
  const tufts = [
    [0.00, 1.43, 0.07, 0.075, 0.14, 0.19, TUFT_A, 0.45, 0],
    [-0.08, 1.40, 0.09, 0.065, 0.12, 0.17, TUFT_B, 0.35, 0.38],
    [0.08, 1.40, 0.09, 0.065, 0.12, 0.17, TUFT_B, 0.35, -0.38],
    [0.00, 1.32, 0.21, 0.085, 0.11, 0.20, TUFT_A, -0.22, 0],
    [0.00, 1.21, 0.20, 0.075, 0.09, 0.17, TUFT_B, -0.52, 0],
  ]
  for (const [tx, ty, tz, tw, th, td, tc, rx, rz] of tufts) {
    b.box(tw, th, td, tx, ty, tz, {c: tc, rx, rz})
  }

  // === EXPRESSIVE ALIEN FACE (-z) ===
  for (const s of [-1, 1]) {
    b.at(s * 0.074, 1.27, -0.182, -s * 0.22, () => {
      b.ball(0.044, 0, 0, 0, {c: WHITE, s: [1.0, 1.06, 0.62], detail: 0})
      b.cyl(0.025, 0.018, 0, 0, -0.022, {n: 8, c: IRIS, rx: Math.PI / 2})
      b.cyl(0.015, 0.022, 0, 0, -0.024, {n: 6, c: PUPIL, rx: Math.PI / 2})
      b.box(0.011, 0.011, 0.006, -0.010, 0.012, -0.034, {c: WHITE})
    })
    b.box(0.068, 0.016, 0.020, s * 0.076, 1.335, -0.178, {c: TUFT_A, ry: -s * 0.22, rz: -s * 0.14})
    b.box(0.042, 0.020, 0.012, s * 0.112, 1.215, -0.168, {c: BLUSH, ry: -s * 0.42})
  }
  b.box(0.074, 0.016, 0.016, 0, 1.195, -0.190, {c: PUPIL})
  b.box(0.056, 0.008, 0.018, 0, 1.200, -0.191, {c: WHITE})

  // === MARSHALING HEADSET OVER THE TUFTED HEAD ===
  limb(b, [
    [-0.215, 1.26, -0.01],
    [-0.195, 1.42, -0.01],
    [0.000, 1.48, -0.01],
    [0.195, 1.42, -0.01],
    [0.215, 1.26, -0.01],
  ], [0.016, 0.016, 0.018, 0.016, 0.016], {n: 5, c: HEADSET})
  for (const s of [-1, 1]) {
    b.cyl(0.058, 0.036, s * 0.215, 1.255, -0.01, {n: 8, c: HEADSET, rz: Math.PI / 2})
    b.cyl(0.044, 0.016, s * 0.236, 1.255, -0.01, {n: 8, c: HEADSET_PAD, rz: Math.PI / 2})
  }
  limb(b, [
    [-0.215, 1.23, -0.04],
    [-0.185, 1.19, -0.15],
    [-0.085, 1.18, -0.22],
  ], [0.009, 0.008, 0.010], {n: 4, c: HEADSET})
  b.ball(0.016, -0.075, 1.18, -0.225, {c: HEADSET_PAD, detail: 0})

  // === LEFT ARM RAISED UP WITH GLOWING LIGHT STICK ===
  limb(b, [
    [-0.22, 0.96, 0.00],
    [-0.33, 1.09, -0.08],
    [-0.29, 1.26, -0.16],
  ], [0.068, 0.058, 0.050], {n: 8, c: JACKET})
  cuff(b, -0.295, 1.23, -0.15, 0.054, 0.032, {c: BAND, n: 8})
  b.ball(0.052, -0.285, 1.28, -0.17, {c: GLOVE, detail: 0})
  lightStick(b, -0.285, 1.29, -0.18, -0.16, 0.96, -0.22)

  // === RIGHT ARM STRETCHED OUT WITH GLOWING LIGHT STICK ===
  limb(b, [
    [0.22, 0.96, 0.00],
    [0.37, 0.94, -0.06],
    [0.49, 0.96, -0.14],
  ], [0.068, 0.058, 0.050], {n: 8, c: JACKET})
  cuff(b, 0.46, 0.955, -0.125, 0.054, 0.032, {c: BAND, n: 8, rz: Math.PI / 2})
  b.ball(0.052, 0.51, 0.965, -0.15, {c: GLOVE, detail: 0})
  lightStick(b, 0.52, 0.97, -0.16, 0.72, 0.52, -0.45)
}
