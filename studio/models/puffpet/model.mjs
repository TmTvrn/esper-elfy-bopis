import {limb} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const VIOLET = '#8c62a3'
const VIOLET_HI = '#a87ec0'
const VIOLET_SH = '#68457d'
const CREAM = '#ebdcb8'
const CREAM_SH = '#d4c19a'
const BELT = '#61335e'
const BELT_DK = '#431f42'
const PINK = '#ff30b8'
const PINK_HI = '#ff8ee0'
const MOUTH = '#451238'
const TONGUE = '#c42480'

export default b => {
  // Solid outward-facing round faceted alien body (lathe so zero inside-out artifacts!)
  b.lathe([
    [0.0, 0.35],
    [0.21, 0.37],
    [0.31, 0.45],
    [0.36, 0.59],
    [0.36, 0.74],
    [0.31, 0.87],
    [0.21, 0.96],
    [0.09, 1.01],
    [0.0, 1.02],
  ], 0, 0, 0, {n: 14, c: [VIOLET_SH, VIOLET_HI]})

  // Clean jagged starburst cream face mask hugging the front hemisphere (2 rings so zero clipping!)
  const maskY = 0.69
  const nPts = 12
  const centerPt = [0, maskY, -0.378]
  const proj = (px, py, pad) => {
    const sq = Math.max(0.015, 0.365 * 0.365 - px * px - (py - maskY) * (py - maskY))
    return [px, py, -Math.sqrt(sq) - pad]
  }
  const midRing = []
  const outerRing = []
  for (let i = 0; i < nPts * 2; i++) {
    const a = (i * tau) / (nPts * 2) - PI / 2
    const rOut = i % 2 === 0 ? 0.325 : 0.235
    const rMid = 0.155
    midRing.push(proj(cos(a) * rMid * 1.05, maskY + sin(a) * rMid * 0.90, 0.020))
    outerRing.push(proj(cos(a) * rOut * 1.05, maskY + sin(a) * rOut * 0.90, 0.018))
  }
  for (let i = 0; i < outerRing.length; i++) {
    const j = (i + 1) % outerRing.length
    const col = i % 2 === 0 ? CREAM : CREAM_SH
    b.tri(centerPt, midRing[i], midRing[j], {c: CREAM})
    b.tri(midRing[i], outerRing[i], outerRing[j], {c: col})
    b.tri(midRing[i], outerRing[j], midRing[j], {c: col})
  }

  // Two prominent faceted pink gem eyes in dark plum octagonal bezels
  for (const s of [-1, 1]) {
    b.at(s * 0.135, 0.74, -0.332, -s * 0.36, () => {
      b.lathe([[0.078, 0], [0.084, 0.024], [0.066, 0.044], [0, 0.044]], 0, 0, 0.016, {n: 8, rx: PI / 2, c: BELT_DK})
      b.lathe([[0.060, 0], [0.056, 0.022], [0.030, 0.038], [0, 0.042]], 0, 0, -0.025, {n: 8, rx: PI / 2, c: [PINK, PINK_HI], glow: true})
    })
  }

  // Wide toothy grin (dark mouth cavity + bright tongue + sharp cream triangular teeth)
  b.ball(0.118, 0, 0.59, -0.342, {c: MOUTH, s: [1.18, 0.68, 0.30], detail: 0})
  b.ball(0.078, 0, 0.562, -0.358, {c: TONGUE, s: [1.1, 0.45, 0.24], detail: 0})
  for (let i = -2; i <= 2; i++) {
    const tx = i * 0.045
    const tz = -0.368 + Math.abs(i) * 0.014
    limb(b, [[tx, 0.646, tz], [tx, 0.600, tz - 0.008]], [0.019, 0.003], {n: 4, c: CREAM})
  }
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const tx = i * 0.045
    const tz = -0.362 + Math.abs(i) * 0.014
    limb(b, [[tx, 0.530, tz], [tx, 0.572, tz - 0.006]], [0.017, 0.003], {n: 4, c: CREAM})
  }

  // Belt of glowing pink lamps around lower body (y = 0.44)
  b.ring(0.335, 0.046, 0, 0.44, 0, {n: 14, m: 5, rx: PI / 2, c: [BELT_DK, BELT]})
  const nLamps = 8
  for (let i = 0; i < nLamps; i++) {
    const a = (i * tau) / nLamps + PI / nLamps
    const lx = sin(a) * 0.376
    const lz = -cos(a) * 0.376
    b.at(lx, 0.44, lz, -a, () => {
      b.lathe([[0.046, 0], [0.048, 0.016], [0, 0.022]], 0, 0, 0.01, {n: 6, rx: PI / 2, c: BELT_DK})
      b.lathe([[0.036, 0], [0.030, 0.018], [0, 0.024]], 0, 0, -0.008, {n: 6, rx: PI / 2, c: [PINK, PINK_HI], glow: true})
    })
  }

  // Six stubby violet legs with pointed cream tips splayed evenly all around (360°), touching y = 0
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + PI / 6
    const sx = sin(a) * 0.25, sz = -cos(a) * 0.25
    const mx = sin(a) * 0.36, mz = -cos(a) * 0.36
    const ex = sin(a) * 0.42, ez = -cos(a) * 0.42
    limb(b, [[sx, 0.40, sz], [mx, 0.23, mz], [ex, 0.11, ez]], [0.058, 0.048, 0.046], {n: 6, c: [VIOLET_SH, VIOLET]})
    limb(b, [[ex, 0.12, ez], [ex, 0.005, ez]], [0.054, 0.008], {n: 6, c: [CREAM, CREAM_SH]})
  }

  // Striped violet-and-cream tail rising from -x/back side ending in a glowing pink ball
  const tailPts = [
    [-0.28, 0.60, 0.12],
    [-0.45, 0.66, 0.16],
    [-0.55, 0.78, 0.15],
    [-0.57, 0.92, 0.12],
    [-0.52, 1.02, 0.09],
  ]
  limb(b, tailPts, [0.058, 0.048, 0.042, 0.038, 0.044], {n: 6, c: [VIOLET, CREAM, VIOLET, CREAM]})
  b.lathe([[0.042, 0], [0.105, 0.045], [0.085, 0.075], [0, 0.08]], -0.51, 0.98, 0.085, {n: 8, c: CREAM, rz: 0.22})
  b.ball(0.118, -0.52, 1.08, 0.08, {c: [PINK, PINK_HI], glow: true, detail: 1})
}
