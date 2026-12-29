import {limb} from 'parts'

const BASE_DARK = '#1e222b'
const BODY_MID = '#547c99'
const BODY_DARK = '#3e5e75'
const BODY_LIGHT = '#719ab8'
const TOP_CREAM = '#f5eedc'
const TOP_SHADE = '#d9cfb8'

const DOOR_RIM = '#eef2f5'
const DOOR_GASKET = '#2d3542'
const WATER_CYAN = '#6ee8fa'
const WATER_DEEP = '#3ab8d6'
const FOAM_WHITE = '#ffffff'
const GLASS_TINT = '#d8f7ff'

const KNOB_DARK = '#2a4259'
const KNOB_RING = '#d9b05b'
const LED_CYAN = '#66f7e6'
const LED_AMBER = '#ffbe4d'

const TOWEL_TOP = '#f26d78'
const TOWEL_FOLD = '#cf4c59'
const BOTTLE_TEAL = '#34b5a6'
const BOTTLE_CAP = '#eb8438'

export default b => {
  // 1. Dark plinth on y = 0
  b.box(0.78, 0.085, 0.72, 0, 0.042, 0.01, {c: BASE_DARK})

  // 2. Retro rounded slate-blue washer cabinet (y = 0.085..1.00 m)
  b.chamfer(0.84, 0.91, 0.72, 0, 0.54, 0.01, {r: 0.075, c: [BODY_DARK, BODY_MID]})
  b.box(0.72, 0.76, 0.06, 0, 0.54, -0.34, {c: BODY_LIGHT})

  // 3. Bulging cream top control housing (y = 0.99..1.20 m)
  b.chamfer(0.87, 0.21, 0.76, 0, 1.095, 0.00, {r: 0.055, c: [TOP_SHADE, TOP_CREAM]})
  b.chamfer(0.78, 0.05, 0.66, 0, 1.20, 0.00, {r: 0.025, c: TOP_CREAM})

  // 4. "Face by chance" controls on the upper cream fascia (-z):
  // Left & right big round dial knobs ("eyes")
  for (const s of [-1, 1]) {
    b.cyl(0.062, 0.036, s * 0.21, 1.095, -0.375, {n: 7, rx: Math.PI / 2, c: KNOB_RING})
    b.cyl(0.048, 0.046, s * 0.21, 1.095, -0.388, {n: 7, rx: Math.PI / 2, c: KNOB_DARK})
    b.box(0.016, 0.044, 0.014, s * 0.21, 1.11, -0.410, {rz: s * 0.35, c: TOP_CREAM})
  }
  // Detergent drawer between the knobs with pull lip & status LEDs
  b.box(0.22, 0.11, 0.04, 0.00, 1.095, -0.375, {c: BODY_MID})
  b.box(0.14, 0.024, 0.024, 0.00, 1.065, -0.398, {c: TOP_CREAM})
  b.box(0.028, 0.028, 0.020, 0.34, 1.11, -0.372, {c: LED_CYAN, glow: true})
  b.box(0.028, 0.028, 0.020, 0.34, 1.06, -0.372, {c: LED_AMBER, glow: true})

  // 5. Round porthole door with thick rim, bright wet turquoise water, foam suds & clear glass
  b.at(0, 0.52, -0.355, 0, () => {
    // Thick white outer porthole bezel ring
    b.ring(0.245, 0.052, 0, 0, -0.015, {n: 10, m: 5, c: DOOR_RIM})
    // Dark inner rubber seal ring (behind water disc!)
    b.cyl(0.218, 0.030, 0, 0, 0.005, {n: 10, rx: Math.PI / 2, c: DOOR_GASKET})
    // Vibrant wet turquoise soapy water inside drum
    b.cyl(0.194, 0.026, 0, 0, -0.008, {n: 10, rx: Math.PI / 2, c: WATER_DEEP})
    b.cyl(0.174, 0.020, 0, -0.02, -0.020, {n: 9, rx: Math.PI / 2, c: WATER_CYAN})

    // White sudsy foam bubbles clinging inside the wet window
    b.ball(0.056, -0.06, -0.05, -0.032, {detail: 0, c: FOAM_WHITE})
    b.ball(0.042,  0.05,  0.02, -0.032, {detail: 0, c: FOAM_WHITE})
    b.ball(0.034, -0.01,  0.07, -0.030, {detail: 0, c: FOAM_WHITE})
    b.ball(0.038,  0.06, -0.07, -0.030, {detail: 0, c: FOAM_WHITE})

    // Clear glossy glass window pane over the foam
    b.cyl(0.195, 0.014, 0, 0, -0.048, {n: 9, rx: Math.PI / 2, c: GLASS_TINT, glass: true})

    // Latch handle & hinge
    b.box(0.052, 0.14, 0.062,  0.245, 0.00, -0.032, {c: DOOR_GASKET})
    b.box(0.042, 0.09, 0.042, -0.265, 0.00, -0.010, {c: BODY_DARK})
  })

  // 6. Folded coral-pink towel & tall detergent bottle on the bulging top (reaches y = 1.47 m)
  b.box(0.32, 0.052, 0.28, -0.18, 1.246, -0.02, {ry: 0.12, c: TOWEL_FOLD})
  b.chamfer(0.31, 0.052, 0.27, -0.18, 1.296, -0.02, {r: 0.016, ry: 0.12, c: TOWEL_TOP})
  b.cyl(0.062, 0.20, 0.20, 1.32, 0.08, {r2: 0.054, n: 7, c: BOTTLE_TEAL})
  b.cyl(0.038, 0.06, 0.20, 1.44, 0.08, {n: 6, c: BOTTLE_CAP})

  // 7. Utility back (+z): service panel & curved drain hose
  b.box(0.56, 0.56, 0.020, 0, 0.54, 0.375, {c: BODY_DARK})
  limb(b, [
    [-0.18, 0.32, 0.38],
    [-0.18, 0.16, 0.40],
    [ 0.16, 0.16, 0.40],
    [ 0.18, 0.52, 0.38],
  ], [0.020, 0.020, 0.020, 0.018], {n: 4, c: DOOR_GASKET})
}
