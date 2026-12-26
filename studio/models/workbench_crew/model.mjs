import {limb, loft} from 'parts'

const LEG_SLATE = '#364d61'
const FOOT_DARK = '#1e222b'
const SHELF_STEEL = '#566473'

const WOOD_TOP = '#d99e5e'
const WOOD_EDGE = '#b3753b'
const WOOD_WORN = '#855025'
const MAT_GREEN = '#2c7d6e'

const BIN_TEAL = '#42c9b3'
const BIN_TEAL_LID = '#2da391'
const BIN_ORANGE = '#f29346'
const BIN_ORANGE_LID = '#cf722b'

const BOARD_PALE = '#c8d6db'
const BOARD_FRAME = '#3d5469'
const STEEL_LIGHT = '#b8c4cf'
const STEEL_DARK = '#343c4a'
const TOOL_RED = '#d94848'
const TOOL_TEAL = '#2fa89c'

const LAMP_ORANGE = '#eb7c38'
const LAMP_GLOW = '#fff0a8'

const TOY_PINK = '#f26d88'
const TOY_DARK = '#c44562'
const TOY_PATCH = '#7ce0c8'
const TOY_GOLD = '#f5cc42'

export default b => {
  // 1. Four slate-blue steel legs on y = 0 + lower steel shelf (y = 0.28 m)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.box(0.065, 0.82, 0.065, sx * 0.85, 0.42, sz * 0.34, {c: LEG_SLATE})
      b.cyl(0.048, 0.036, sx * 0.85, 0.018, sz * 0.34, {n: 6, c: FOOT_DARK})
    }
  }
  b.box(1.72, 0.045, 0.68, 0, 0.26, 0, {c: SHELF_STEEL})
  b.box(1.72, 0.055, 0.68, 0, 0.80, 0, {c: WOOD_EDGE}) // under-top apron

  // Two chunky lidded storage BINS below on the steel shelf
  // Left teal bin
  b.chamfer(0.54, 0.26, 0.48, -0.44, 0.41, -0.02, {r: 0.03, c: BIN_TEAL})
  b.box(0.56, 0.055, 0.50, -0.44, 0.54, -0.02, {c: BIN_TEAL_LID})
  b.box(0.18, 0.04, 0.04, -0.44, 0.48, -0.265, {c: FOOT_DARK}) // front handle pull
  // Right orange bin
  b.chamfer(0.54, 0.26, 0.48, 0.34, 0.41, -0.02, {r: 0.03, c: BIN_ORANGE})
  b.box(0.56, 0.055, 0.50, 0.34, 0.54, -0.02, {c: BIN_ORANGE_LID})
  b.box(0.18, 0.04, 0.04, 0.34, 0.48, -0.265, {c: FOOT_DARK})

  // 2. THICK butcher-block top with a WORN front edge (top surface y = 0.89 m)
  b.chamfer(1.88, 0.088, 0.84, 0, 0.852, -0.01, {r: 0.016, c: [WOOD_EDGE, WOOD_TOP]})
  // Worn, darkened wood scuff strips & bevel gouges along the front working lip
  b.box(0.86, 0.026, 0.045, -0.10, 0.888, -0.415, {rx: 0.35, c: WOOD_WORN})
  b.box(0.42, 0.022, 0.038,  0.54, 0.888, -0.416, {rx: 0.30, c: WOOD_WORN})
  // Green rubber cutting mat in the center work zone
  b.box(0.76, 0.014, 0.48, -0.06, 0.900, -0.08, {c: MAT_GREEN})

  // 3. Heavy cast-iron BENCH VISE clamped to front-left corner (x = -0.78)
  b.at(-0.78, 0.896, -0.28, 0, () => {
    b.box(0.16, 0.08, 0.22, 0, 0.04, 0.02, {c: STEEL_DARK})
    // Fixed & sliding jaws
    b.box(0.18, 0.13, 0.06, 0, 0.12,  0.07, {c: LEG_SLATE})
    b.box(0.18, 0.13, 0.06, 0, 0.12, -0.06, {c: LEG_SLATE})
    b.box(0.18, 0.035, 0.018, 0, 0.175,  0.038, {c: STEEL_LIGHT}) // jaw faces
    b.box(0.18, 0.035, 0.018, 0, 0.175, -0.028, {c: STEEL_LIGHT})
    // Lead screw & T-handle sticking out front (-z)
    b.cyl(0.022, 0.14, 0, 0.08, -0.14, {n: 6, rx: Math.PI / 2, c: STEEL_LIGHT})
    b.cyl(0.012, 0.18, 0, 0.08, -0.20, {n: 5, rz: Math.PI / 2, c: STEEL_LIGHT})
  })

  // 4. Pegboard back panel with LARGE, unmistakable tools (y = 0.89..1.53 m)
  b.box(1.78, 0.56, 0.04, 0, 1.24, 0.37, {c: BOARD_PALE})
  for (const s of [-1, 1]) {
    b.box(0.06, 0.66, 0.065, s * 0.88, 1.20, 0.37, {c: BOARD_FRAME})
  }
  b.box(1.82, 0.045, 0.06, 0, 1.51, 0.37, {c: BOARD_FRAME})

  // LARGE TOOL 1: Heavy mallet / hammer (left of board)
  b.box(0.042, 0.34, 0.030, -0.62, 1.20, 0.335, {c: WOOD_EDGE})
  b.box(0.19, 0.095, 0.075, -0.62, 1.38, 0.33, {c: STEEL_DARK})

  // LARGE TOOL 2: Big open-end wrench (left-center)
  b.box(0.048, 0.34, 0.024, -0.32, 1.24, 0.335, {c: STEEL_LIGHT})
  b.box(0.12, 0.09, 0.028, -0.32, 1.42, 0.335, {c: STEEL_LIGHT})
  b.box(0.05, 0.06, 0.032, -0.32, 1.44, 0.335, {c: BOARD_PALE}) // C-jaw cutout!

  // LARGE TOOL 3: Big handsaw with orange D-handle (center)
  b.slab([
    [-0.08, 0.00],
    [ 0.06, 0.00],
    [ 0.04, 0.36],
    [-0.05, 0.36],
  ], 0.016, 0.02, 1.04, 0.338, {c: STEEL_LIGHT})
  b.box(0.14, 0.10, 0.032, 0.02, 1.42, 0.332, {c: LAMP_ORANGE})

  // LARGE TOOL 4: Big teal-handled screwdriver (right-center)
  b.box(0.055, 0.14, 0.045, 0.30, 1.36, 0.332, {c: TOOL_TEAL})
  b.cyl(0.012, 0.24, 0.30, 1.18, 0.335, {n: 5, c: STEEL_LIGHT})

  // LARGE TOOL 5: Big red-handled pliers / shears (right)
  b.box(0.032, 0.20, 0.028, 0.50, 1.18, 0.335, {rz:  0.14, c: TOOL_RED})
  b.box(0.032, 0.20, 0.028, 0.56, 1.18, 0.335, {rz: -0.14, c: TOOL_RED})
  b.box(0.065, 0.12, 0.026, 0.53, 1.34, 0.335, {c: STEEL_DARK})

  // 5. TASK LAMP ON A JOINTED ARM (right side, x = +0.68, reaching y = 1.49 m)
  b.cyl(0.095, 0.035, 0.68, 0.914, 0.06, {n: 8, c: FOOT_DARK})
  // Articulated double-jointed orange lamp arm
  limb(b, [
    [0.68, 0.93,  0.06],
    [0.78, 1.24,  0.10],
    [0.54, 1.45, -0.04],
  ], [0.022, 0.020, 0.018], {n: 5, c: LAMP_ORANGE})
  // Dark rotary elbow joint
  b.cyl(0.034, 0.045, 0.78, 1.24, 0.10, {n: 6, rx: Math.PI / 2, c: FOOT_DARK})
  // Conical orange shade + glowing warm light bulb pointing down at the alien toy!
  b.cyl(0.095, 0.14, 0.46, 1.40, -0.08, {r2: 0.042, n: 8, rz: -0.48, c: LAMP_ORANGE})
  b.cyl(0.072, 0.025, 0.43, 1.35, -0.09, {n: 7, rz: -0.48, c: LAMP_GLOW, glow: true})

  // 6. HALF-MENDED ALIEN TOY on the green cutting mat (center, x = -0.06)
  // Plump 3-eyed coral-pink alien creature with mint repair patch, antennae, and detached spare fin beside it!
  b.at(-0.08, 0.908, -0.08, 0.22, () => {
    // Segmented alien pear-belly body
    loft(b, [
      [0.00, 0.14, 0.18],
      [0.09, 0.17, 0.21],
      [0.19, 0.13, 0.16],
      [0.25, 0.05, 0.07],
    ], {n: 8, c: [TOY_DARK, TOY_PINK]})
    // Mint-green stitched repair patch over its side/back (half-mended!)
    b.box(0.11, 0.10, 0.04, 0.12, 0.12, 0.02, {ry: 1.4, rz: 0.2, c: TOY_PATCH})
    // Three alien eyes on the front face (-z)
    for (const [ex, ey, ez] of [[-0.07, 0.13, -0.18], [0.00, 0.16, -0.19], [0.07, 0.13, -0.18]]) {
      b.box(0.036, 0.036, 0.028, ex, ey, ez, {c: FOOT_DARK})
      b.box(0.016, 0.016, 0.032, ex, ey + 0.005, ez - 0.003, {c: TOY_GOLD})
    }
    // Two curved golden-tipped alien antennae (one bent slightly!)
    limb(b, [[-0.06, 0.21, -0.06], [-0.11, 0.34, -0.08]], [0.016, 0.010], {n: 4, c: TOY_PINK})
    limb(b, [[ 0.06, 0.21, -0.06], [ 0.12, 0.31, -0.04]], [0.016, 0.010], {n: 4, c: TOY_PINK})
    b.box(0.042, 0.042, 0.042, -0.11, 0.35, -0.08, {c: TOY_GOLD})
    b.box(0.042, 0.042, 0.042,  0.12, 0.32, -0.04, {c: TOY_GOLD})
    // Detached spare alien wing/ear lying on the cutting mat waiting to be stitched back on!
    b.box(0.11, 0.028, 0.075, 0.26, 0.016, -0.04, {ry: 0.45, c: TOY_PINK})
    // Brass wind-up key & glue pot nearby
    b.cyl(0.038, 0.09, 0.40, 0.045, -0.12, {n: 6, c: '#9e6cc9'})
    b.cyl(0.022, 0.035, 0.40, 0.105, -0.12, {n: 6, c: TOY_GOLD})
  })
}
