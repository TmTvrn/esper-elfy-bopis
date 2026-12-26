// Set 26 · Cycle rack — violet base curb, dark-green posts with a sculpted silver wave rail, two chunky scooters (teal & coral) and two hover bikes (pink & lime) with seats, lamps, handles, glowing pads, and stands.
import {limb} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, PI} = Math

const GREEN_DARK = '#1b645c'
const VIOLET_FOOT = '#56406e'
const VIOLET_MID = '#705888'
const SILVER = '#cfd6dc'
const LAMP_WARM = '#ffefa8'
const PAD_GLOW = '#78f2ff'
const SEAT_DARK = '#2a303c'
const SCOOT_TEAL = '#248c7e'
const SCOOT_CORAL = '#e86846'
const BIKE_PINK = '#ee74a4'
const BIKE_LIME = '#98d84c'

// Chunky park scooter with body deck, wheels, lamp, handle, glowing underside pad, and stand
function scooter(b, x, col) {
  b.at(x, 0, -0.1, 0, () => {
    // Plump standing deck + glowing under-deck pad
    b.chamfer(0.24, 0.08, 0.96, 0, 0.14, 0.06, {r: 0.025, c: [shaded(col, 0.12), col]})
    b.box(0.18, 0.025, 0.72, 0, 0.185, 0.08, {c: SEAT_DARK})
    b.cyl(0.11, 0.025, 0, 0.09, 0.06, {n: 8, c: PAD_GLOW, glow: true})
    // Front & rear chunky wheels resting on y = 0
    b.cyl(0.11, 0.08, 0, 0.11, -0.44, {n: 8, rz: PI / 2, c: SEAT_DARK})
    b.cyl(0.1, 0.08, 0, 0.1, 0.52, {n: 8, rz: PI / 2, c: SEAT_DARK})
    // Little kick-stand resting on the floor
    b.box(0.03, 0.12, 0.03, -0.1, 0.06, 0.12, {rz: 0.3, c: SILVER})
    // Swept steering stem, warm headlight & handlebar with grips
    limb(b, [[0, 0.16, -0.38], [0, 0.56, -0.32], [0, 0.98, -0.24]], [0.042, 0.036, 0.032], {n: 6, c: col})
    b.ball(0.055, 0, 0.84, -0.32, {c: LAMP_WARM, glow: true, detail: 0})
    b.cyl(0.024, 0.44, 0, 0.98, -0.24, {n: 6, rz: PI / 2, c: SILVER})
    for (const s of [-1, 1]) b.cyl(0.032, 0.11, s * 0.18, 0.98, -0.24, {n: 6, rz: PI / 2, c: SEAT_DARK})
  })
}

// Chunky hover bike with sculpted body, cushioned seat, lamp, handles, glowing repulsor pads, and violet stand
function hoverBike(b, x, col) {
  b.at(x, 0, -0.02, 0, () => {
    // Violet docking stand planted on y = 0
    b.box(0.46, 0.06, 0.72, 0, 0.03, 0.02, {c: VIOLET_FOOT})
    b.cyl(0.045, 0.28, 0, 0.18, 0.02, {n: 6, c: SEAT_DARK})
    // Sculpted plump teardrop hover-body
    b.ball(0.32, 0, 0.44, 0.0, {c: [shaded(col, 0.12), sunlit(col, 0.08)], s: [0.9, 0.65, 2.2], detail: 1})
    // Rear tail-fin pair
    for (const s of [-1, 1]) {
      b.box(0.04, 0.24, 0.26, s * 0.18, 0.56, 0.56, {rx: -0.45, rz: -s * 0.28, c: sunlit(col, 0.16)})
    }
    // Cushioned dark saddle seat
    b.chamfer(0.24, 0.09, 0.48, 0, 0.64, 0.12, {r: 0.03, c: SEAT_DARK})
    // Steering stem, handlebars & warm front headlamp
    b.cyl(0.035, 0.28, 0, 0.72, -0.34, {n: 6, rx: 0.25, c: SILVER})
    b.cyl(0.024, 0.46, 0, 0.85, -0.3, {n: 6, rz: PI / 2, c: SEAT_DARK})
    b.ball(0.065, 0, 0.52, -0.68, {c: LAMP_WARM, glow: true, detail: 0})
    // Two glowing cyan hover-repulsor pads underneath!
    for (const pz of [-0.36, 0.34]) {
      b.cyl(0.18, 0.04, 0, 0.26, pz, {n: 8, c: PAD_GLOW, glow: true})
    }
  })
}

export default b => {
  // 1. Violet base curb & 4 dark-green posts along the back (+z)
  const rz = 0.64
  b.chamfer(3.76, 0.1, 0.34, 0, 0.05, rz, {r: 0.025, c: [VIOLET_FOOT, VIOLET_MID]})
  for (const px of [-1.72, -0.58, 0.58, 1.72]) {
    b.cyl(0.045, 0.62, px, 0.38, rz, {n: 6, c: GREEN_DARK})
  }
  // Sculpted silver wave rail flowing smoothly across all 4 posts!
  const wave = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const wx = -1.78 + t * 3.56
    const wy = 0.72 + sin(t * PI * 3) * 0.1
    wave.push([wx, wy, rz])
  }
  limb(b, wave, wave.map(() => 0.038), {n: 6, c: SILVER})

  // 2. Two chunky scooters on the left
  scooter(b, -1.32, SCOOT_TEAL)
  scooter(b, -0.38, SCOOT_CORAL)

  // 3. Two chunky hover bikes on the right
  hoverBike(b, 0.56, BIKE_PINK)
  hoverBike(b, 1.38, BIKE_LIME)
}
