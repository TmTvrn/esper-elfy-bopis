import {limb} from 'parts'

const BASE_DARK = '#1e222b'
const BODY_MID = '#ed8b40'
const BODY_DARK = '#c46421'
const BODY_LIGHT = '#f7a55e'
const TOP_CREAM = '#f5eedc'
const TOP_SHADE = '#d9cfb8'

const DOOR_RIM = '#eef2f5'
const GRILLE_DARK = '#2a303b'
const WARM_GLOW = '#ffbd4a'
const WARM_DEEP = '#e67829'

const KNOB_ORANGE = '#de6e28'
const KNOB_RING = '#364152'
const LED_AMBER = '#ffbe4d'
const LED_CYAN = '#66f7e6'

const HOSE_LIGHT = '#b8c2cc'
const HOSE_DARK = '#7a8491'
const SOCK_TEAL = '#34b5a6'
const SOCK_GOLD = '#f5cc42'
const SOCK_PINK = '#f06b82'

export default b => {
  // 1. Dark plinth on y = 0
  b.box(0.78, 0.085, 0.70, 0, 0.042, 0.00, {c: BASE_DARK})

  // 2. Sibling retro rounded tangerine-orange dryer cabinet (y = 0.085..1.00 m)
  b.chamfer(0.84, 0.91, 0.70, 0, 0.54, 0.00, {r: 0.075, c: [BODY_DARK, BODY_MID]})
  b.box(0.72, 0.76, 0.06, 0, 0.54, -0.33, {c: BODY_LIGHT})

  // Lower front intake vent louvers
  for (let i = 0; i < 3; i++) {
    b.box(0.36, 0.018, 0.02, 0, 0.14 + i * 0.032, -0.362, {c: GRILLE_DARK})
  }

  // 3. Bulging cream top control housing (y = 0.99..1.20 m)
  b.chamfer(0.87, 0.21, 0.74, 0, 1.095, -0.01, {r: 0.055, c: [TOP_SHADE, TOP_CREAM]})
  b.chamfer(0.78, 0.045, 0.64, 0, 1.20, -0.01, {r: 0.022, c: TOP_CREAM})

  // Sibling upper fascia controls (-z): two round knobs + center temp display + LEDs
  for (const s of [-1, 1]) {
    b.cyl(0.058, 0.036, s * 0.21, 1.095, -0.375, {n: 7, rx: Math.PI / 2, c: KNOB_RING})
    b.cyl(0.046, 0.046, s * 0.21, 1.095, -0.388, {n: 7, rx: Math.PI / 2, c: KNOB_ORANGE})
  }
  b.box(0.22, 0.10, 0.038, 0, 1.095, -0.375, {c: '#3c6e85'})
  b.box(0.026, 0.026, 0.020, 0.34, 1.11, -0.372, {c: LED_AMBER, glow: true})
  b.box(0.026, 0.026, 0.020, 0.34, 1.06, -0.372, {c: LED_CYAN, glow: true})

  // 4. Round dryer door with thick rim, WARM GLOW behind it, and protective GRILLE bars!
  b.at(0, 0.54, -0.348, 0, () => {
    b.ring(0.242, 0.050, 0, 0, -0.015, {n: 10, m: 5, c: DOOR_RIM})
    b.cyl(0.205, 0.022, 0, 0, -0.008, {n: 10, rx: Math.PI / 2, c: WARM_GLOW, glow: true})

    // Protective horizontal grille slats spanning across the glowing door
    const slats = [
      {y:  0.12, w: 0.31},
      {y:  0.06, w: 0.38},
      {y:  0.00, w: 0.40},
      {y: -0.06, w: 0.38},
      {y: -0.12, w: 0.31},
    ]
    for (const sl of slats) {
      b.box(sl.w, 0.020, 0.024, 0, sl.y, -0.034, {c: GRILLE_DARK})
    }
    b.box(0.022, 0.38, 0.022, 0, 0, -0.032, {c: GRILLE_DARK})

    // Latch handle & hinge
    b.box(0.052, 0.14, 0.060,  0.242, 0.00, -0.032, {c: GRILLE_DARK})
    b.box(0.042, 0.09, 0.042, -0.262, 0.00, -0.010, {c: BODY_DARK})
  })

  // 5. Low drying rail & mismatched SOCKS on top (reaches exact y = 1.32 m!)
  b.box(0.52, 0.024, 0.024, 0, 1.308, 0.14, {c: HOSE_LIGHT})
  for (const s of [-1, 1]) {
    b.box(0.024, 0.10, 0.024, s * 0.24, 1.26, 0.14, {c: HOSE_DARK})
  }
  b.box(0.11, 0.11, 0.042, -0.08, 1.27, 0.14, {c: SOCK_TEAL})
  b.box(0.114, 0.028, 0.046, -0.08, 1.29, 0.14, {c: SOCK_GOLD})
  b.box(0.11, 0.045, 0.095, -0.08, 1.235, 0.10, {c: SOCK_TEAL})

  limb(b, [
    [0.08, 1.24, -0.10],
    [0.20, 1.24, -0.06],
    [0.26, 1.24, -0.16],
  ], [0.036, 0.040, 0.034], {n: 4, flat: 0.45, c: SOCK_PINK})
  b.box(0.065, 0.032, 0.065, 0.08, 1.24, -0.10, {ry: 0.3, c: TOP_CREAM})

  // 6. Corrugated flexible VENT HOSE at the back (+z, fits cleanly inside depth <= 0.88 m!)
  b.cyl(0.082, 0.036, -0.14, 0.28, 0.355, {n: 7, rx: Math.PI / 2, c: HOSE_DARK})
  limb(b, [
    [-0.14, 0.28, 0.36],
    [-0.08, 0.22, 0.40],
    [ 0.10, 0.20, 0.40],
    [ 0.24, 0.34, 0.39],
    [ 0.26, 0.64, 0.37],
  ], [0.062, 0.052, 0.062, 0.052, 0.058], {n: 5, c: [HOSE_DARK, HOSE_LIGHT]})
}
