import {limb} from 'parts'

const PLINTH = '#4a3166'
const PLINTH_HI = '#624285'
const UPRIGHT = '#3a6285'
const BEAM = '#e6782e'
const DECK = '#506478'
const GOLD = '#f0be3c'
const GOLD_HI = '#ffe169'
const GOLD_DARK = '#b8861d'
const GRIP = '#d94868'
const WHEEL = '#2c2f3d'
const PACK_A = '#d99a52'
const PACK_B = '#eb637c'
const PACK_C = '#39b5a6'
const TAPE = '#fcf7eb'
const STAR = '#7af5ff'
const STAR_CORE = '#fff08a'

export default b => {
  // === TROPHY STAND SHAPED LIKE A MINI SHELF BAY (floor at y = 0.00 to 0.066) ===
  // Plinth foot
  b.box(0.148, 0.014, 0.096, 0, 0.007, 0, {c: PLINTH})
  b.box(0.136, 0.006, 0.086, 0, 0.016, 0, {c: PLINTH_HI})
  // 4 rack upright posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(0.008, 0.048, 0.008, sx * 0.058, 0.042, sz * 0.034, {c: UPRIGHT})
    }
    // Side cross braces
    b.box(0.005, 0.006, 0.064, sx * 0.058, 0.036, 0, {c: UPRIGHT})
  }
  // Bright orange warehouse shelf beams (front & back, two tiers)
  for (const sz of [-1, 1]) {
    b.box(0.124, 0.008, 0.006, 0, 0.030, sz * 0.035, {c: BEAM})
    b.box(0.124, 0.008, 0.006, 0, 0.061, sz * 0.035, {c: BEAM})
  }
  // Top shelf deck & lower shelf deck
  b.box(0.120, 0.005, 0.070, 0, 0.064, 0, {c: DECK})
  b.box(0.114, 0.004, 0.064, 0, 0.028, 0, {c: DECK})
  // Tiny decorative mini-parcels tucked on the lower shelf slot
  b.box(0.022, 0.018, 0.024, -0.030, 0.039, 0.004, {c: PACK_A, ry: 0.12})
  b.box(0.018, 0.016, 0.020, 0.026, 0.038, -0.002, {c: PACK_C, ry: -0.15})
  // Brass award plaque on front of shelf stand
  b.box(0.056, 0.016, 0.005, 0, 0.028, -0.039, {c: GOLD_HI})
  b.box(0.046, 0.004, 0.006, 0, 0.028, -0.0395, {c: GOLD_DARK})

  // === TINY GOLDEN SHOPPING TROLLEY CUP (y = 0.066 to 0.190) ===
  // 4 caster wheels resting cleanly on top shelf deck (y = 0.0665)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wx = sx * 0.042 + 0.006
      const wz = sz * 0.030
      b.cyl(0.009, 0.006, wx, 0.0755, wz, {n: 8, c: GOLD_DARK, rx: Math.PI / 2})
      b.cyl(0.005, 0.0075, wx, 0.0755, wz, {n: 6, c: WHEEL, rx: Math.PI / 2})
      // Caster fork
      b.box(0.006, 0.012, 0.006, wx, 0.085, wz, {c: GOLD})
    }
  }
  // Lower gold chassis rails & rear handle uprights
  for (const sz of [-1, 1]) {
    const wz = sz * 0.030
    b.box(0.096, 0.006, 0.006, 0.008, 0.092, wz, {c: GOLD})
    // Angled rear frame rising from rear wheel to push handle
    limb(b, [
      [-0.036, 0.092, wz],
      [-0.056, 0.132, wz * 1.15],
      [-0.076, 0.178, wz * 1.25],
      [-0.088, 0.184, wz * 1.25],
    ], [0.0038, 0.0038, 0.0038, 0.0038], {n: 5, c: GOLD})
    // Front strut supporting basket
    b.box(0.006, 0.026, 0.006, 0.046, 0.104, wz, {c: GOLD, rz: -0.22})
  }
  // Push handle grip bar (coral-red accent)
  b.cyl(0.0065, 0.080, -0.090, 0.184, 0, {n: 8, c: GRIP, rx: Math.PI / 2})
  b.cyl(0.0072, 0.008, -0.090, 0.184, -0.038, {n: 8, c: GOLD_HI, rx: Math.PI / 2})
  b.cyl(0.0072, 0.008, -0.090, 0.184, 0.038, {n: 8, c: GOLD_HI, rx: Math.PI / 2})

  // === OPEN GOLDEN WIRE BASKET (x = -0.054 to +0.076, y = 0.110 to 0.174) ===
  // Basket floor plate
  b.box(0.116, 0.006, 0.074, 0.008, 0.112, 0, {c: GOLD_DARK})
  // Top rim rectangle (slightly wider & flared forward like a real shopping trolley!)
  b.box(0.142, 0.006, 0.006, 0.012, 0.172, -0.042, {c: GOLD_HI})
  b.box(0.142, 0.006, 0.006, 0.012, 0.172, 0.042, {c: GOLD_HI})
  b.box(0.006, 0.006, 0.086, 0.082, 0.172, 0, {c: GOLD_HI})
  b.box(0.006, 0.006, 0.086, -0.058, 0.172, 0, {c: GOLD_HI})
  // Mid horizontal wire ring
  b.box(0.130, 0.004, 0.004, 0.010, 0.142, -0.039, {c: GOLD})
  b.box(0.130, 0.004, 0.004, 0.010, 0.142, 0.039, {c: GOLD})
  b.box(0.004, 0.004, 0.080, 0.074, 0.142, 0, {c: GOLD})
  // Vertical basket wire ribs (front & back sides + nose)
  for (const sz of [-1, 1]) {
    for (const vx of [-0.044, -0.014, 0.016, 0.046, 0.072]) {
      b.box(0.004, 0.062, 0.004, vx, 0.142, sz * 0.039, {c: GOLD, rx: -sz * 0.08, rz: vx > 0.05 ? -0.18 : 0})
    }
  }
  for (const vz of [-0.022, 0, 0.022]) {
    b.box(0.004, 0.064, 0.004, 0.074, 0.142, vz, {c: GOLD, rz: -0.22})
  }

  // === THREE SMALL PACKS NESTLED INSIDE THE GOLDEN TROLLEY ===
  // Pack 1 (rear-left): kraft box with cream tape & label
  b.at(-0.022, 0.146, 0.004, 0.14, () => {
    b.box(0.044, 0.056, 0.048, 0, 0, 0, {c: PACK_A, rz: 0.08})
    b.box(0.046, 0.008, 0.012, 0, 0.026, 0, {c: TAPE, rz: 0.08})
    b.box(0.014, 0.012, 0.004, -0.006, 0.008, -0.024, {c: TAPE})
  })
  // Pack 2 (center-front): coral-pink gift pack with cream ribbon
  b.at(0.020, 0.144, -0.010, -0.22, () => {
    b.box(0.040, 0.052, 0.038, 0, 0, 0, {c: PACK_B, rz: -0.10})
    b.box(0.042, 0.054, 0.008, 0, 0, 0, {c: TAPE, rz: -0.10})
    b.box(0.008, 0.054, 0.040, 0, 0, 0, {c: TAPE, rz: -0.10})
  })
  // Pack 3 (right-front): mint-teal pack peeking over the nose
  b.at(0.044, 0.142, 0.014, 0.30, () => {
    b.box(0.038, 0.046, 0.036, 0, 0, 0, {c: PACK_C, rz: -0.22})
    b.box(0.012, 0.012, 0.004, 0.004, 0.008, -0.018, {c: GOLD_HI})
  })

  // === RADIANT 5-POINT STAR OVER THE PACKS (y = 0.194 to 0.244) ===
  b.cyl(0.0028, 0.022, 0.010, 0.190, 0, {n: 6, c: GOLD_HI})
  {
    const cx = 0.010, cy = 0.218, cz = 0
    const front = [cx, cy, cz - 0.009]
    const back = [cx, cy, cz + 0.009]
    const pts = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      const rad = i % 2 === 0 ? 0.026 : 0.011
      pts.push([cx + Math.sin(a) * rad, cy + Math.cos(a) * rad, cz])
    }
    for (let i = 0; i < 10; i++) {
      const p0 = pts[i]
      const p1 = pts[(i + 1) % 10]
      const col = i % 2 === 0 ? STAR : STAR_CORE
      b.tri(front, p0, p1, {c: col, glow: true})
      b.tri(back, p1, p0, {c: col, glow: true})
    }
  }
}
