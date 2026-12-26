import {loft, limb} from 'parts'

const ROCK = '#7e8da6'
const ROCK_DARK = '#55637a'
const ROCK_HI = '#a3b1c7'
const VEIN = '#f7f9fc'
const MOSS = '#5ac259'
const MOSS_HI = '#88e371'
const MOSS_DARK = '#3a8f41'
const WHITE = '#fcfaf5'
const PUPIL = '#1d1e2b'
const IRIS = '#3a6a91'
const BLUSH = '#c9888b'

function pebbleEye(b, x, y, z, r, ry = 0) {
  b.at(x, y, z, ry, () => {
    b.ball(r, 0, 0, 0, {c: WHITE, s: [1.0, 1.0, 0.72], detail: 0})
    b.cyl(r * 0.56, r * 0.36, 0, 0, -r * 0.56, {n: 6, c: IRIS, rx: Math.PI / 2})
    b.cyl(r * 0.34, r * 0.42, 0, 0, -r * 0.62, {n: 6, c: PUPIL, rx: Math.PI / 2})
    // Subtle eye sparkle
    b.box(r * 0.22, r * 0.22, r * 0.14, -r * 0.24, r * 0.22, -r * 0.78, {c: WHITE})
  })
}

export default b => {
  // === TWO STUBBY ROUNDED STONE FEET (floor at y = 0.00) ===
  for (const s of [-1, 1]) {
    b.cyl(0.019, 0.024, s * 0.036, 0.012, -0.024, {n: 6, c: ROCK_DARK, ry: -s * 0.2})
  }

  // === RIVER-WORN FACETED PEBBLE BODY ===
  loft(b, [
    [0.016, 0.056, 0.044, 0.0],
    [0.042, 0.088, 0.070, 0.0],
    [0.078, 0.084, 0.066, 0.004],
    [0.106, 0.055, 0.044, 0.006],
    [0.118, 0.020, 0.018, 0.006],
  ], {n: 8, c: [ROCK_DARK, ROCK_HI]})

  // === ONE CRISP WHITE QUARTZ VEIN HUGGING THE PEBBLE & BACK ===
  limb(b, [
    [-0.076, 0.046, -0.012],
    [-0.060, 0.070, 0.026],
    [0.005, 0.090, 0.048],
    [0.060, 0.072, 0.028],
    [0.076, 0.048, -0.010],
  ], [0.0065, 0.008, 0.0085, 0.008, 0.0065], {n: 4, c: VEIN})

  // === THREE EXPRESSIVE EYES & HAPPY CURVED SMILE ===
  pebbleEye(b, -0.035, 0.064, -0.063, 0.019, 0.22)
  pebbleEye(b, 0.035, 0.064, -0.063, 0.019, -0.22)
  pebbleEye(b, 0.0, 0.095, -0.050, 0.016, 0)
  // Rosy mineral cheeks
  b.box(0.014, 0.007, 0.006, -0.052, 0.048, -0.058, {c: BLUSH, ry: 0.45})
  b.box(0.014, 0.007, 0.006, 0.052, 0.048, -0.058, {c: BLUSH, ry: -0.45})
  // Friendly smile arc
  b.box(0.016, 0.0045, 0.006, 0, 0.042, -0.069, {c: PUPIL})
  b.box(0.008, 0.0045, 0.006, -0.010, 0.045, -0.068, {c: PUPIL, rz: -0.45})
  b.box(0.008, 0.0045, 0.006, 0.010, 0.045, -0.068, {c: PUPIL, rz: 0.45})

  // === MOSS AS HAIR ON CROWN (tufts clustered like a lively little toupee) ===
  const tufts = [
    [-0.026, 0.112, 0.008, 0.025, 0.022, MOSS, 0.35],
    [-0.004, 0.118, 0.012, 0.030, 0.028, MOSS_HI, 0.08],
    [0.022, 0.114, 0.010, 0.025, 0.024, MOSS, -0.32],
    [-0.014, 0.108, 0.030, 0.024, 0.020, MOSS_DARK, 0.22],
    [0.014, 0.106, 0.032, 0.024, 0.019, MOSS_DARK, -0.24],
    [0.004, 0.116, -0.006, 0.022, 0.018, MOSS_HI, -0.15],
  ]
  for (const [tx, ty, tz, tw, th, tc, trz] of tufts) {
    b.box(tw, th, tw * 0.85, tx, ty, tz, {c: tc, rz: trz, ry: trz * 1.4})
  }

  // === ITS OWN EVEN SMALLER BABY PEBBLE (mossy green friend at y = 0.00) ===
  b.at(0.066, 0.0, -0.056, -0.35, () => {
    b.ball(0.023, 0, 0.021, 0, {c: MOSS_HI, s: [1.14, 0.90, 1.0], detail: 0})
    // Tiny cute eyes tucked flush on front
    b.box(0.005, 0.005, 0.004, -0.007, 0.024, -0.021, {c: PUPIL})
    b.box(0.005, 0.005, 0.004, 0.007, 0.024, -0.021, {c: PUPIL})
  })
}
