import {limb} from 'parts'

const BASE = '#2e876c'
const BASE_HI = '#42a889'
const SHELL = '#f5a58a'
const SHELL_RIB = '#d96678'
const SHELL_IN = '#b5455d'
const PEARL = '#fff8ee'
const PEARL_SH = '#eadcc8'
const CRIT = '#8ed6cf'
const CRIT_LID = '#5ea6a1'
const EYE = '#242536'
const BLUSH = '#f28d9c'
const STRAP_A = '#2a8c9c'
const STRAP_B = '#edb842'
const BRASS = '#e3b23c'

export default b => {
  // === SEA-GREEN DISPLAY STAND (floor at y = 0.00) ===
  b.cyl(0.060, 0.014, 0.004, 0.007, 0, {n: 10, c: BASE})
  b.cyl(0.050, 0.006, 0.004, 0.016, 0, {n: 10, c: BASE_HI})

  // === LOGARITHMIC SPIRAL SHELL HORN (sits solidly on stand, flares at front-left) ===
  const cx = 0.020, cy = 0.080
  const steps = 15
  const pts = []
  const rads = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    // Coils from inner apex around top and down to the lower-left bell mouth
    const ang = -0.3 + t * Math.PI * 3.18
    const dist = 0.006 + Math.pow(t, 1.35) * 0.072
    const x = cx + Math.cos(ang) * dist
    const y = cy + Math.sin(ang) * dist
    const z = (t - 0.5) * -0.014 + (t > 0.72 ? -(t - 0.72) * 0.085 : 0)
    const r = 0.007 + Math.pow(t, 1.55) * 0.035
    pts.push([x, y, z])
    rads.push(r)
  }
  limb(b, pts, rads, {n: 6, c: SHELL})

  // === RIBS THAT GROW ALONG THE SPIRAL ===
  const ribIndices = [5, 7, 9, 11, 13, 14]
  for (const idx of ribIndices) {
    const p = pts[idx]
    const prev = pts[idx - 1]
    const dx = p[0] - prev[0]
    const dy = p[1] - prev[1]
    const r = rads[idx]
    const ang = Math.atan2(dy, dx)
    b.at(p[0], p[1], p[2], 0, () => {
      b.cyl(r * 1.15, r * 0.28, 0, 0, 0, {n: 6, c: SHELL_RIB, rz: ang - Math.PI / 2})
    })
  }

  // === FLARED LIP WITH A PEARL RIM AT THE BELL MOUTH (front-left) ===
  const mouth = pts[steps]
  b.at(mouth[0] - 0.006, mouth[1] - 0.004, mouth[2] - 0.008, 0.35, () => {
    b.cyl(0.046, 0.015, 0, 0, 0, {n: 10, c: SHELL, rx: Math.PI / 2})
    b.cyl(0.052, 0.009, 0, 0, -0.010, {n: 10, c: PEARL, rx: Math.PI / 2})
    b.cyl(0.040, 0.006, 0, 0, -0.012, {n: 10, c: SHELL_IN, rx: Math.PI / 2})

    // === SLEEPY LITTLE FACE LOOKING OUT OF THE BELL ===
    b.ball(0.027, 0, -0.002, -0.012, {c: CRIT, s: [1.05, 0.96, 0.85], detail: 0})
    for (const s of [-1, 1]) {
      b.box(0.009, 0.007, 0.005, s * 0.011, 0.002, -0.034, {c: PEARL})
      b.box(0.005, 0.004, 0.006, s * 0.011, 0.000, -0.035, {c: EYE})
      // Droopy sleepy upper eyelid
      b.box(0.011, 0.005, 0.007, s * 0.011, 0.006, -0.035, {c: CRIT_LID, rz: s * 0.14})
      b.box(0.007, 0.004, 0.004, s * 0.017, -0.006, -0.031, {c: BLUSH})
    }
    // Tiny sleepy yawn mouth
    b.cyl(0.0045, 0.004, 0, -0.009, -0.035, {n: 6, c: EYE, rx: Math.PI / 2})
  })

  // === SMALL BRASS BLOWING MOUTHPIECE ON RIGHT WHORL ===
  b.at(0.092, 0.086, -0.004, 0, () => {
    b.cyl(0.009, 0.014, 0, 0, 0, {n: 6, c: BRASS, rz: -1.45})
    b.cyl(0.013, 0.005, 0.008, 0.001, 0, {n: 6, c: PEARL_SH, rz: -1.45})
  })

  // === WOVEN CARRYING STRAP HUGGING THE BACK & TOP WHORL ===
  const strapPts = [
    [-0.038, 0.100, 0.018],
    [-0.014, 0.150, 0.026],
    [0.044, 0.146, 0.028],
    [0.078, 0.100, 0.024],
    [0.056, 0.040, 0.022],
    [0.004, 0.026, 0.020],
  ]
  limb(b, strapPts, [0.0055, 0.006, 0.006, 0.006, 0.006, 0.0055], {n: 4, c: STRAP_A})
  // Woven gold & cream accent bands along the strap
  for (let i = 1; i < strapPts.length - 1; i++) {
    const p = strapPts[i]
    b.box(0.012, 0.012, 0.012, p[0], p[1], p[2], {c: i % 2 === 0 ? STRAP_B : PEARL, ry: i * 0.6, rz: i * 0.4})
  }
}
