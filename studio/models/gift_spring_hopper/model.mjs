import {loft, limb} from 'parts'

const BODY_HI = '#ffb469'
const BODY_MID = '#f07841'
const BODY_DARK = '#d6582b'
const BELLY = '#ffe8c2'
const FOOT_L = '#2ea3a8'
const FOOT_R = '#1f7f87'
const SPRING = '#d6dfe9'
const SPRING_CAP = '#8896a8'
const GOLD = '#f0bc3a'
const GOLD_DARK = '#bd881c'
const WHITE = '#fcfaf5'
const IRIS = '#248296'
const PUPIL = '#1c1d2b'
const TONGUE = '#f25580'
const TONGUE_HI = '#ff88a8'
const SPOT = '#c44622'

export default b => {
  // === FLAT FEET OF DIFFERENT SIZE (floor at y = 0.00) ===
  // Left foot: noticeably BIGGER flat paddle foot
  b.at(-0.036, 0.0, -0.020, 0.22, () => {
    b.cyl(0.025, 0.012, 0, 0.006, -0.014, {n: 8, c: FOOT_L})
    b.box(0.044, 0.012, 0.034, 0, 0.006, 0.005, {c: FOOT_L})
    b.box(0.030, 0.004, 0.010, 0, 0.012, -0.024, {c: BODY_HI})
  })
  // Right foot: noticeably SMALLER flat paddle foot
  b.at(0.034, 0.0, -0.010, -0.30, () => {
    b.cyl(0.016, 0.012, 0, 0.006, -0.008, {n: 8, c: FOOT_R})
    b.box(0.028, 0.012, 0.022, 0, 0.006, 0.005, {c: FOOT_R})
  })
  // Steel spring base plate connecting the feet
  b.cyl(0.041, 0.010, 0, 0.014, 0.002, {n: 10, c: SPRING_CAP})

  // === REAL HELICAL COIL SPRING (y = 0.018 to 0.116) ===
  const turns = 3.5
  const steps = 32
  const springPts = []
  const springR = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const ang = t * turns * Math.PI * 2
    const rad = 0.034 + Math.sin(t * Math.PI) * 0.003
    springPts.push([Math.cos(ang) * rad, 0.018 + t * 0.098, Math.sin(ang) * rad + 0.002])
    springR.push(0.0052)
  }
  limb(b, springPts, springR, {n: 5, c: SPRING})
  // Top spring collar socket
  b.cyl(0.036, 0.010, 0, 0.118, 0.002, {n: 10, c: SPRING_CAP})

  // === WIDE BEAN-SHAPED ALIEN BODY (y = 0.114 to 0.218) ===
  b.ball(0.064, 0, 0.166, 0, {c: BODY_MID, s: [1.18, 0.80, 0.78], detail: 1})
  b.ball(0.046, 0, 0.190, 0.002, {c: BODY_HI, s: [1.12, 0.52, 0.72], detail: 1})

  // Soft cream belly patch tucked smoothly on front-bottom
  b.ball(0.034, 0, 0.144, -0.028, {c: BELLY, s: [1.30, 0.68, 0.58], detail: 0})

  // Playful little side bean-nubs
  b.ball(0.015, -0.070, 0.184, 0.004, {c: BODY_HI, s: [1.05, 0.85, 0.85], detail: 0})
  b.ball(0.013, 0.070, 0.180, 0.004, {c: BODY_HI, s: [1.05, 0.85, 0.85], detail: 0})

  // Decorative spots on back framing the brass wind-up key
  b.ball(0.014, -0.038, 0.182, 0.038, {c: SPOT, s: [1.1, 0.9, 0.45], detail: 0})
  b.ball(0.011, 0.038, 0.168, 0.040, {c: SPOT, s: [1.0, 1.0, 0.45], detail: 0})

  // === ONE BIG EXPRESSIVE EYE (CENTER FRONT) ===
  b.at(0, 0.180, -0.046, 0, () => {
    b.ball(0.028, 0, 0, 0, {c: WHITE, s: [1.06, 1.0, 0.68], detail: 1})
    b.cyl(0.016, 0.010, 0, 0, -0.016, {n: 8, c: IRIS, rx: Math.PI / 2})
    b.cyl(0.010, 0.012, 0, 0, -0.018, {n: 8, c: PUPIL, rx: Math.PI / 2})
    // Bright eye sparkle
    b.box(0.006, 0.006, 0.004, -0.007, 0.007, -0.023, {c: WHITE})
    // Expressive raised eyebrow
    b.box(0.048, 0.008, 0.014, 0, 0.026, -0.005, {c: BODY_DARK, rz: 0.10, rx: 0.18})
  })

  // === WIDE HAPPY MOUTH WITH PLAYFUL TONGUE STICKING OUT ===
  b.box(0.044, 0.011, 0.010, 0, 0.144, -0.048, {c: PUPIL})
  // Cheeky pink tongue curving out to the right-front
  limb(b, [
    [0.005, 0.142, -0.049],
    [0.013, 0.138, -0.064],
    [0.019, 0.131, -0.074],
  ], [0.0095, 0.010, 0.0085], {n: 6, c: TONGUE})
  b.box(0.003, 0.003, 0.016, 0.013, 0.140, -0.064, {c: TONGUE_HI, rx: 0.35, ry: -0.35})

  // === BRASS WIND-UP KEY ON THE BACK (+z) ===
  b.at(0, 0.162, 0.048, 0, () => {
    b.cyl(0.011, 0.010, 0, 0, 0.004, {n: 8, c: GOLD_DARK, rx: Math.PI / 2})
    b.cyl(0.0055, 0.036, 0, 0, 0.022, {n: 6, c: GOLD, rx: Math.PI / 2})
    // Classic double-wing wind-up bow
    b.cyl(0.018, 0.006, 0, 0.017, 0.042, {n: 8, c: GOLD, rz: Math.PI / 2})
    b.cyl(0.018, 0.006, 0, -0.017, 0.042, {n: 8, c: GOLD, rz: Math.PI / 2})
    b.cyl(0.009, 0.007, 0, 0.017, 0.042, {n: 8, c: GOLD_DARK, rz: Math.PI / 2})
    b.cyl(0.009, 0.007, 0, -0.017, 0.042, {n: 8, c: GOLD_DARK, rz: Math.PI / 2})
  })
}
