import {limb} from 'parts'

const KICK_DARK = '#1e222b'
const CAB_BLUE = '#4f7691'
const CAB_BLUE_DARK = '#395970'
const CAB_BLUE_INSET = '#42657d'
const CAB_ORANGE = '#eb8d49'
const CAB_ORANGE_DARK = '#c46c2f'
const CAB_ORANGE_INSET = '#db7c39'

const WOOD_TOP = '#d9a066'
const WOOD_EDGE = '#b87d46'
const WOOD_SHELF = '#9e6738'

const TILE_LIGHT = '#cfe0e3'
const TILE_GROUT = '#b5cbd1'
const STEEL_LIGHT = '#b8c4cf'
const STEEL_MID = '#7f8d9c'
const STEEL_DARK = '#343c47'

const HANDLE_BRASS = '#d9b566'
const OVEN_GLOW = '#ffbe59'
const BURNER_GLOW = '#f06d42'
const POT_TEAL = '#33b5a6'
const POT_DARK = '#22857a'

const TOWEL_CREAM = '#f7f0dc'
const TOWEL_STRIPE = '#e05a4f'

const JAR_CORAL = '#eb6b76'
const JAR_AMBER = '#f2b84b'
const JAR_TEAL = '#42bfad'
const JAR_LILAC = '#9e6cc9'
const JAR_LID = '#a66b3a'

export default b => {
  // 1. Recessed dark toe-kick plinth sitting solidly on y = 0 (3.02 x 0.09 x 0.56 m)
  b.box(2.98, 0.09, 0.56, 0, 0.045, 0.03, {c: KICK_DARK})

  // 2. Five rounded cupboards with set-in doors and handles (x = -1.20, -0.60, 0.00, +0.60, +1.20)
  const bayXs = [-1.20, -0.60, 0.00, 0.60, 1.20]
  for (let i = 0; i < 5; i++) {
    const bx = bayXs[i]
    const isOrange = i === 2
    const isOven = i === 3
    const bodyCol = isOrange ? CAB_ORANGE : CAB_BLUE
    const darkCol = isOrange ? CAB_ORANGE_DARK : CAB_BLUE_DARK
    const insetCol = isOrange ? CAB_ORANGE_INSET : CAB_BLUE_INSET

    // Rounded cupboard carcass (chamfered corners!)
    b.chamfer(0.585, 0.75, 0.60, bx, 0.465, 0.00, {r: 0.032, c: [darkCol, bodyCol]})

    if (isOven) {
      // Built-in oven bay: dark frame, glowing oven window, brass oven handle, and 3 control knobs
      b.box(0.46, 0.50, 0.04, bx, 0.42, -0.295, {c: STEEL_DARK})
      b.box(0.34, 0.28, 0.045, bx, 0.40, -0.305, {c: OVEN_GLOW, glow: true})
      // Oven door bar handle
      b.box(0.36, 0.026, 0.024, bx, 0.62, -0.335, {c: HANDLE_BRASS})
      for (const s of [-1, 1]) {
        b.box(0.024, 0.024, 0.035, bx + s * 0.14, 0.62, -0.315, {c: STEEL_MID})
      }
      // Control knobs along oven fascia
      for (let k = -1; k <= 1; k++) {
        b.cyl(0.024, 0.025, bx + k * 0.13, 0.75, -0.31, {n: 6, rx: Math.PI / 2, c: STEEL_LIGHT})
      }
    } else {
      // Set-in recessed cupboard door (outer frame border + recessed inner panel!)
      b.box(0.48, 0.60, 0.028, bx, 0.45, -0.295, {c: darkCol})
      b.box(0.40, 0.52, 0.034, bx, 0.45, -0.300, {c: insetCol})
      // Horizontal pull handle with standoffs near top of door
      b.box(0.28, 0.024, 0.022, bx, 0.71, -0.338, {c: HANDLE_BRASS})
      for (const s of [-1, 1]) {
        b.box(0.022, 0.022, 0.038, bx + s * 0.11, 0.71, -0.318, {c: STEEL_MID})
      }
    }
  }

  // One folded striped kitchen towel draped neatly over the center orange cupboard's handle!
  b.chamfer(0.19, 0.30, 0.028, 0.02, 0.57, -0.352, {r: 0.008, c: TOWEL_CREAM})
  b.box(0.194, 0.030, 0.032, 0.02, 0.48, -0.352, {c: TOWEL_STRIPE})
  b.box(0.194, 0.018, 0.032, 0.02, 0.53, -0.352, {c: TOWEL_STRIPE})
  // Top fold wrapping over the brass handle
  b.box(0.19, 0.042, 0.044, 0.02, 0.715, -0.340, {c: TOWEL_CREAM})

  // 3. Thick butcher-block wood countertop (exact counter surface at y = 0.90 m)
  b.chamfer(3.06, 0.068, 0.66, 0, 0.870, -0.01, {r: 0.016, c: [WOOD_EDGE, WOOD_TOP]})

  // 4. Stove with a pan & cooking pot (left side, x = -0.92)
  b.box(0.76, 0.024, 0.48, -0.92, 0.912, -0.02, {c: STEEL_DARK})
  // Two burner rings (one glowing warm)
  b.cyl(0.13, 0.018, -1.10, 0.926, -0.02, {n: 8, c: STEEL_MID})
  b.cyl(0.12, 0.018, -0.74, 0.926, -0.02, {n: 8, c: BURNER_GLOW, glow: true})
  // Teal enamel stockpot with lid & side handles on left burner
  b.cyl(0.125, 0.15, -1.10, 1.005, -0.02, {n: 9, c: [POT_DARK, POT_TEAL]})
  b.cyl(0.132, 0.026, -1.10, 1.088, -0.02, {r2: 0.09, n: 9, c: POT_TEAL})
  b.cyl(0.024, 0.035, -1.10, 1.115, -0.02, {n: 6, c: HANDLE_BRASS})
  for (const s of [-1, 1]) {
    b.box(0.045, 0.020, 0.045, -1.10 + s * 0.135, 1.04, -0.02, {c: STEEL_DARK})
  }
  // Low frying pan with long handle on right burner
  b.cyl(0.115, 0.048, -0.74, 0.955, -0.02, {r2: 0.128, n: 8, c: STEEL_DARK})
  b.cyl(0.105, 0.012, -0.74, 0.975, -0.02, {n: 8, c: '#f2c864'}) // sizzle!
  b.box(0.028, 0.022, 0.22, -0.66, 0.98, -0.17, {ry: -0.45, rx: 0.15, c: WOOD_SHELF})

  // 5. Recessed steel sink with tall gooseneck tap (right-center, x = +0.52)
  b.box(0.58, 0.022, 0.44, 0.52, 0.910, -0.02, {c: STEEL_LIGHT})
  b.box(0.48, 0.026, 0.34, 0.52, 0.910, -0.02, {c: STEEL_MID}) // recessed basin
  // Tall curved gooseneck faucet tap + hot/cold lever valves
  b.cyl(0.026, 0.04, 0.52, 0.925, 0.16, {n: 6, c: STEEL_LIGHT})
  limb(b, [
    [0.52, 0.94,  0.16],
    [0.52, 1.18,  0.15],
    [0.52, 1.27,  0.07],
    [0.52, 1.24, -0.02],
    [0.52, 1.15, -0.04],
  ], [0.017, 0.016, 0.015, 0.014, 0.013], {n: 6, c: STEEL_LIGHT})
  // Hot/cold tap knobs
  b.cyl(0.018, 0.045, 0.41, 0.935, 0.16, {n: 6, c: '#de4d45'})
  b.cyl(0.018, 0.045, 0.63, 0.935, 0.16, {n: 6, c: '#4589de'})

  // Ceramic mixing bowl resting on far-right counter
  b.lathe([
    [0.00, 0.904],
    [0.08, 0.904],
    [0.125, 0.96],
    [0.12, 1.02],
    [0.10, 1.02],
    [0.07, 0.93],
    [0.00, 0.93],
  ], 1.18, 0, -0.04, {n: 8, c: [TOWEL_CREAM, '#e0d6be']})

  // 6. Plain wall-backed backsplash (stands at a wall, plain +z back!)
  b.box(3.04, 0.78, 0.045, 0, 1.29, 0.295, {c: TILE_LIGHT})
  // Subtle vertical tile groove lines on front of backsplash
  for (let t = -3; t <= 3; t++) {
    b.box(0.012, 0.76, 0.010, t * 0.40, 1.29, 0.270, {c: TILE_GROUT})
  }

  // 7. Rounded retro-modern range HOOD above the stove (left side, x = -0.92, y = 1.54..2.00 m)
  b.chamfer(0.86, 0.15, 0.48, -0.92, 1.62, 0.07, {r: 0.035, c: [STEEL_MID, STEEL_LIGHT]})
  // Tapered hood chimney rising cleanly to y = 2.00 m
  b.chamfer(0.42, 0.30, 0.28, -0.92, 1.84, 0.16, {r: 0.03, c: STEEL_MID})
  // Warm under-hood work light bar
  b.box(0.62, 0.025, 0.08, -0.92, 1.54, 0.04, {c: OVEN_GLOW, glow: true})

  // 8. Wall shelf extending right from the hood (x = -0.45..+1.52, y = 1.65 m) with brackets & hanging rail
  b.box(1.98, 0.048, 0.28, 0.53, 1.65, 0.17, {c: WOOD_SHELF})
  for (const bx of [-0.30, 0.52, 1.34]) {
    b.box(0.035, 0.14, 0.20, bx, 1.56, 0.20, {c: STEEL_DARK})
  }
  // Under-shelf hanging rail + 3 cheerful mugs
  b.cyl(0.010, 1.72, 0.53, 1.57, 0.14, {n: 5, rz: Math.PI / 2, c: STEEL_MID})
  const hangMugs = [
    {x: 0.02, c: JAR_CORAL},
    {x: 0.22, c: JAR_TEAL},
    {x: 1.05, c: JAR_AMBER},
  ]
  for (const m of hangMugs) {
    b.cyl(0.036, 0.075, m.x, 1.51, 0.14, {n: 6, c: m.c})
  }

  // 9. Colorful lidded storage JARS lined along the wall shelf (reaches y ~ 1.98 m)
  const jars = [
    {x: -0.26, r: 0.075, h: 0.24, c: JAR_CORAL},
    {x: -0.06, r: 0.062, h: 0.19, c: JAR_AMBER},
    {x:  0.14, r: 0.078, h: 0.27, c: JAR_TEAL},
    {x:  0.64, r: 0.085, h: 0.15, c: JAR_AMBER},
    {x:  0.86, r: 0.072, h: 0.23, c: JAR_LILAC},
    {x:  1.28, r: 0.095, h: 0.18, c: JAR_TEAL},
  ]
  for (const j of jars) {
    b.cyl(j.r, j.h, j.x, 1.674 + j.h * 0.5, 0.16, {n: 7, c: j.c})
    b.cyl(j.r * 0.88, 0.035, j.x, 1.674 + j.h + 0.015, 0.16, {n: 7, c: JAR_LID})
  }
}
