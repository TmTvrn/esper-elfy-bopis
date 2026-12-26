// Set 14 · Powered-chair traveller (station_chair) — proud round blue alien in a stylish dark-violet & gold rolling chair with real rimmed wheels, silver push rings, hands on rings, footrest, saddlebag & pennant.
import {limb, eye, hand} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const BODY_BLUE = '#245ce0'
const HEAD_TEAL = '#38bce8'
const HEAD_LIGHT = '#62daf8'
const COLLAR_GOLD = '#f4b838'
const CHAIR_DARK = '#2a2040'
const CHAIR_CUSH = '#463468'
const RIM_GOLD = '#f2a830'
const GLOW_CYAN = '#5ef4ff'
const PUSH_SILVER = '#d2dae0'
const BAG_TAN = '#b87644'
const PENNANT = '#f48436'

// Stylish rolling wheel with dark tire, gold rim, cyan spoke hub, and outer silver push ring!
function stylishWheel(b, x, side) {
  const r = 0.34, cy = 0.34, cz = 0.02
  b.ring(r - 0.03, 0.035, x, cy, cz, {n: 14, m: 5, ry: PI / 2, c: CHAIR_DARK}) // tire
  b.ring(r - 0.07, 0.024, x + side * 0.01, cy, cz, {n: 14, m: 4, ry: PI / 2, c: RIM_GOLD}) // gold rim
  b.ring(r - 0.11, 0.012, x + side * 0.015, cy, cz, {n: 12, m: 3, ry: PI / 2, c: GLOW_CYAN, glow: true}) // neon accent
  b.ring(r - 0.06, 0.014, x + side * 0.055, cy, cz, {n: 12, m: 3, ry: PI / 2, c: PUSH_SILVER}) // outer push ring!
  b.cyl(0.055, 0.06, x, cy, cz, {n: 8, rz: PI / 2, c: RIM_GOLD}) // center hub
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI
    b.box(0.018, 0.022, (r - 0.08) * 2, x, cy, cz, {rx: a, c: CHAIR_CUSH})
  }
}

export default b => {
  // 1. Stylish rolling chair chassis, cushioned seat, sculpted backrest, footrest & front casters!
  b.chamfer(0.52, 0.09, 0.48, 0, 0.34, 0.02, {r: 0.025, c: [CHAIR_DARK, CHAIR_CUSH]})
  b.chamfer(0.5, 0.42, 0.09, 0, 0.58, 0.24, {r: 0.025, rx: 0.12, c: [CHAIR_DARK, CHAIR_CUSH]})
  // Stylish swept side frame & front footrest plate
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.24, 0.34, -0.18], [s * 0.22, 0.14, -0.34]], [0.024, 0.022], {n: 5, c: PUSH_SILVER})
    // Small front caster wheels resting cleanly on y = 0
    b.cyl(0.08, 0.045, s * 0.18, 0.08, -0.32, {n: 8, rz: PI / 2, c: CHAIR_DARK})
  }
  b.chamfer(0.42, 0.035, 0.18, 0, 0.13, -0.34, {r: 0.012, rx: 0.2, c: CHAIR_DARK})

  // Two large stylish side wheels resting cleanly on y = 0!
  stylishWheel(b, -0.34, -1)
  stylishWheel(b, 0.34, 1)

  // 2. Round blue traveller seated proudly in the chair (y = 0.38..0.82)
  b.lathe([
    [0.0, 0.38],
    [0.2, 0.42],
    [0.25, 0.56],
    [0.23, 0.72],
    [0.16, 0.8],
    [0, 0.82],
  ], 0, 0, 0.02, {n: 12, c: [shaded(BODY_BLUE, 0.15), BODY_BLUE]})
  // Gold collar ring around the neck
  b.ring(0.185, 0.032, 0, 0.8, 0.02, {n: 12, m: 4, rx: PI / 2, c: COLLAR_GOLD})

  // 3. Proud turquoise head with a lifted chin & bright upward-looking eyes!
  b.at(0, 0.94, 0.01, 0, () => {
    b.ball(0.165, 0, 0, 0, {c: [HEAD_TEAL, HEAD_LIGHT], s: [1.08, 0.88, 1.05], rx: -0.22, detail: 1})
    // Proud lifted chin shelf
    b.ball(0.085, 0, -0.055, -0.12, {c: HEAD_TEAL, s: [1.2, 0.7, 0.9], detail: 0})
    for (const s of [-1, 1]) {
      eye(b, s * 0.082, 0.065, -0.14, 0.046, {iris: '#183868', turn: s * 0.25})
    }
    b.box(0.058, 0.016, 0.016, 0, -0.01, -0.168, {c: CHAIR_DARK})
  })

  // 4. Rounded blue arms reaching down with mitten hands gripping the silver push rings!
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.21, 0.72, 0.02],
      [s * 0.36, 0.62, -0.06],
      [s * 0.38, 0.56, -0.12],
    ], [0.055, 0.046, 0.04], {n: 6, c: [BODY_BLUE, HEAD_TEAL]})
    hand(b, s * 0.38, 0.56, -0.12, s, {s: 0.8, c: HEAD_LIGHT, curl: 0.6})
  }

  // 5. Stylish tan saddlebag & tall triangular pennant at the back (+z) of the chair!
  b.chamfer(0.32, 0.24, 0.14, 0, 0.52, 0.36, {r: 0.03, c: [shaded(BAG_TAN, 0.12), BAG_TAN]})
  b.box(0.06, 0.05, 0.02, 0, 0.56, 0.435, {c: COLLAR_GOLD})
  // Slender silver pennant pole rising to y = 1.12m with orange-and-gold pennant flag
  b.cyl(0.014, 0.66, 0.22, 0.78, 0.3, {n: 5, c: PUSH_SILVER})
  b.tri([0.22, 1.11, 0.3], [0.22, 0.94, 0.3], [0.22, 1.03, 0.46], {c: PENNANT})
  b.tri([0.22, 1.11, 0.3], [0.22, 1.03, 0.46], [0.22, 0.94, 0.3], {c: COLLAR_GOLD})
}
