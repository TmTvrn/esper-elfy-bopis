import {limb} from 'parts'

const SIDE_VIOLET = '#6647c9'
const SIDE_DARK = '#482e99'
const BODY_PLUM = '#26193d'
const BODY_MID = '#372557'
const TRIM_GLOW = '#c7f5ff'

const SCREEN_GLOW = '#ffffff'
const MARQUEE_GLOW = '#fffcf5'

const COIN_DOOR = '#1a1c26'
const COIN_GLOW = '#ff9d3b'
const JOY_PINK = '#f5568b'
const BTN_CYAN = '#4ee8dc'
const BTN_GOLD = '#f5cc42'
const BTN_CORAL = '#f26555'
const BTN_MINT = '#66e88b'
const STEEL_LIGHT = '#b8c4cf'
const CABLE_DARK = '#161821'

export default b => {
  // 1. Two sculpted CURVED-OUTLINE side panels (x = ±0.41 m, 2D silhouette extruded along X via ry = PI/2!)
  // Side profile in (z_local, y): local +x maps to world -z when ry = +PI/2!
  // Let's verify: ry = PI/2 maps (lx, ly, lz) -> (lz, ly, -lx), so +lx is front (-z) and -lx is back (+z)!
  const sidePoly = [
    [-0.42, 0.00], // back-bottom
    [ 0.38, 0.00], // front-bottom
    [ 0.40, 0.68], // lower front belly
    [ 0.48, 0.92], // curved control-panel nose jutting toward player!
    [ 0.44, 1.04],
    [ 0.24, 1.18], // deep screen recess curve
    [ 0.20, 1.56],
    [ 0.36, 1.72], // overhanging marquee hood curve!
    [ 0.40, 2.04], // top-front marquee peak
    [-0.40, 1.98], // top-back slope
    [-0.42, 0.00],
  ]
  for (const s of [-1, 1]) {
    b.slab(sidePoly, 0.055, s * 0.405, 0, 0, {ry: -Math.PI / 2, c: [SIDE_DARK, SIDE_VIOLET]})

    // THICK GLOWING EDGE TRIM (T-molding) following the entire curved front outline!
    limb(b, [
      [s * 0.405, 0.02, -0.39],
      [s * 0.405, 0.68, -0.41],
      [s * 0.405, 0.92, -0.49],
      [s * 0.405, 1.04, -0.45],
      [s * 0.405, 1.18, -0.25],
      [s * 0.405, 1.56, -0.21],
      [s * 0.405, 1.72, -0.37],
      [s * 0.405, 2.04, -0.41],
    ], [0.028, 0.028, 0.030, 0.028, 0.028, 0.028, 0.030, 0.028], {
      n: 4,
      c: TRIM_GLOW,
      glow: true,
    })
  }

  // 2. Solid inner cabinet chassis connecting the two curved sides (y = 0..1.98 m)
  // Lower pedestal body
  b.box(0.76, 0.88, 0.78, 0, 0.44, 0.02, {c: BODY_PLUM})
  // Upper rear monitor housing
  b.box(0.76, 1.10, 0.58, 0, 1.43, 0.12, {c: BODY_PLUM})
  // Top roof panel closing the marquee hood
  b.box(0.76, 0.06, 0.80, 0, 2.00, 0.00, {rx: -0.07, c: SIDE_DARK})

  // 3. MARQUEE SIGN ABOVE (plain glowing face, angled slightly down toward player!)
  b.box(0.76, 0.30, 0.22, 0, 1.86, -0.26, {c: BODY_MID})
  b.box(0.70, 0.25, 0.024, 0, 1.86, -0.375, {rx: 0.10, c: MARQUEE_GLOW, glow: true})

  // 4. SPEAKER GRILLE recessed into the underside soffit above the screen
  b.box(0.76, 0.08, 0.24, 0, 1.68, -0.25, {rx: 0.55, c: BODY_PLUM})
  for (let i = -2; i <= 2; i++) {
    b.box(0.08, 0.018, 0.018, i * 0.12, 1.65, -0.30, {c: COIN_DOOR})
  }

  // 5. HOODED SCREEN (deep recessed bezel + PLAIN GLOWING FACE tilted gently up!)
  b.box(0.74, 0.54, 0.08, 0, 1.38, -0.17, {rx: -0.16, c: COIN_DOOR})
  b.box(0.64, 0.44, 0.024, 0, 1.38, -0.205, {rx: -0.16, c: SCREEN_GLOW, glow: true})

  // 6. CONTROL PANEL THAT LEANS TO YOU (angled toward player, joystick + colorful buttons!)
  b.box(0.76, 0.14, 0.36, 0, 0.96, -0.30, {rx: 0.24, c: BODY_MID})
  // Joystick (dust washer + chrome shaft + hot-pink ball top)
  b.cyl(0.044, 0.014, -0.20, 1.03, -0.32, {n: 7, rx: 0.24, c: COIN_DOOR})
  b.cyl(0.012, 0.085, -0.20, 1.07, -0.33, {n: 6, rx: 0.24, c: STEEL_LIGHT})
  b.ball(0.036, -0.20, 1.115, -0.34, {detail: 0, c: JOY_PINK})
  // Four colorful arcade action buttons + 2 white start buttons
  const btns = [
    {x: 0.06, z: -0.34, c: BTN_CYAN},
    {x: 0.16, z: -0.35, c: BTN_MINT},
    {x: 0.08, z: -0.26, c: BTN_GOLD},
    {x: 0.18, z: -0.27, c: BTN_CORAL},
  ]
  for (const bt of btns) {
    b.cyl(0.028, 0.022, bt.x, 1.038 + (bt.z + 0.32) * 0.24, bt.z, {n: 6, rx: 0.24, c: bt.c})
  }
  b.cyl(0.018, 0.018, -0.06, 1.052, -0.24, {n: 6, rx: 0.24, c: MARQUEE_GLOW})
  b.cyl(0.018, 0.018,  0.00, 1.052, -0.24, {n: 6, rx: 0.24, c: MARQUEE_GLOW})

  // 7. COIN DOOR on the lower front panel (recessed iron frame + twin glowing amber coin slots!)
  b.box(0.36, 0.42, 0.04, 0, 0.50, -0.375, {c: COIN_DOOR})
  b.box(0.30, 0.36, 0.03, 0, 0.50, -0.392, {c: BODY_PLUM})
  for (const s of [-1, 1]) {
    b.box(0.052, 0.072, 0.025, s * 0.075, 0.56, -0.405, {c: COIN_GLOW, glow: true})
    b.box(0.056, 0.056, 0.022, s * 0.075, 0.42, -0.402, {c: COIN_DOOR}) // coin return pocket
  }

  // 8. VENT & POWER CABLE AT THE BACK (+z)
  // Recessed louvered exhaust vent grille on upper back
  b.box(0.56, 0.42, 0.03, 0, 1.44, 0.415, {c: COIN_DOOR})
  for (let i = 0; i < 4; i++) {
    b.box(0.46, 0.026, 0.024, 0, 1.30 + i * 0.09, 0.428, {c: BODY_MID})
  }
  // Lower rear service door
  b.box(0.56, 0.62, 0.024, 0, 0.48, 0.415, {c: BODY_MID})
  // Coiled power cord emerging from lower back & resting neatly on floor
  limb(b, [
    [ 0.16, 0.26, 0.42],
    [ 0.20, 0.12, 0.47],
    [ 0.02, 0.04, 0.48],
    [-0.18, 0.03, 0.46],
  ], [0.018, 0.018, 0.018, 0.016], {n: 4, c: CABLE_DARK})
}
