import {limb} from 'parts'

const FOOT_DARK = '#1c2029'
const LEG_SLATE = '#36546b'
const LEG_DARK = '#253c4f'
const DESK_DARK = '#2d3542'
const DESK_MID = '#424c5c'
const TRIM_ORANGE = '#eb8c42'

const FRAME_DARK = '#232833'
const SCREEN_TEAL = '#4ad1c8'
const SCREEN_VIOLET = '#8c66e0'

const FADER_SLOT = '#171b24'
const FADER_WHITE = '#eef2f5'
const FADER_ORANGE = '#f59842'
const FADER_CYAN = '#5ee8dc'

const KEY_GREEN = '#4ce07a'
const KEY_RED = '#f25555'
const KEY_AMBER = '#ffbe4d'
const KEY_CYAN = '#66f2eb'

const CABLE_DARK = '#1e222b'
const CABLE_COPPER = '#c46c38'

export default b => {
  // 1. Two sculpted angled pedestal legs on y = 0 + rear modesty panel
  for (const s of [-1, 1]) {
    b.box(0.22, 0.08, 0.72, s * 0.78, 0.04, 0.00, {ry: -s * 0.24, c: FOOT_DARK})
    b.box(0.18, 0.74, 0.62, s * 0.78, 0.44, 0.02, {ry: -s * 0.24, c: LEG_SLATE})
    b.box(0.08, 0.66, 0.56, s * 0.85, 0.44, 0.02, {ry: -s * 0.24, c: LEG_DARK})
  }
  b.box(1.44, 0.44, 0.06, 0, 0.52, 0.24, {c: LEG_DARK})

  // 2. CURVED 3-SEGMENT WRAP-AROUND CONSOLE DECK (center + angled left/right wings wrapping the seat!)
  // Center desk deck + sloped fader housing + orange wrist rest
  b.box(0.88, 0.09, 0.64, 0, 0.84, 0.06, {c: DESK_DARK})
  b.box(0.88, 0.07, 0.07, 0, 0.845, -0.275, {c: TRIM_ORANGE})
  b.box(0.84, 0.12, 0.46, 0, 0.94, 0.04, {rx: 0.26, c: DESK_MID})

  // Left & right angled wrap-around wings (±16° curving forward toward the operator!)
  for (const s of [-1, 1]) {
    b.at(s * 0.64, 0.84, -0.02, -s * 0.28, () => {
      b.box(0.52, 0.09, 0.62, 0, 0, 0, {c: DESK_DARK})
      b.box(0.52, 0.07, 0.07, 0, 0.005, -0.325, {c: TRIM_ORANGE})
      b.box(0.46, 0.12, 0.44, 0, 0.10, -0.02, {rx: 0.26, c: DESK_MID})
    })
  }

  // 3. FADERS IN CENTER GROUP (6 fader channels with slots & staggered caps)
  const faderSpecs = [
    {x: -0.32, pos:  0.06, c: FADER_WHITE},
    {x: -0.19, pos: -0.04, c: FADER_WHITE},
    {x: -0.06, pos:  0.09, c: FADER_ORANGE},
    {x:  0.07, pos: -0.06, c: FADER_ORANGE},
    {x:  0.20, pos:  0.02, c: FADER_CYAN},
    {x:  0.33, pos: -0.08, c: FADER_CYAN},
  ]
  for (const f of faderSpecs) {
    b.box(0.018, 0.018, 0.30, f.x, 1.005, 0.02, {rx: 0.26, c: FADER_SLOT})
    const cz = 0.02 + f.pos
    const cy = 1.028 + f.pos * 0.26
    b.box(0.052, 0.036, 0.038, f.x, cy, cz, {rx: 0.26, c: f.c})
  }

  // 4. BIG GLOWING KEYS IN GROUPS on the angled left & right wrap wings!
  b.at(-0.64, 0.99, -0.05, 0.28, () => {
    const keyCols = [KEY_CYAN, KEY_AMBER, KEY_CYAN, KEY_AMBER, KEY_CYAN, KEY_RED]
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const kx = -0.12 + col * 0.12
        const kz = -0.08 + row * 0.14
        const ky = 0.02 + kz * 0.26
        b.box(0.084, 0.032, 0.084, kx, ky, kz, {rx: 0.26, c: keyCols[row * 3 + col], glow: true})
      }
    }
  })

  b.at(0.64, 0.99, -0.05, -0.28, () => {
    b.cyl(0.070, 0.042, -0.08, 0.025, -0.03, {n: 8, rx: 0.26, c: KEY_RED, glow: true})
    b.cyl(0.070, 0.042,  0.09, 0.025, -0.03, {n: 8, rx: 0.26, c: KEY_GREEN, glow: true})
    b.cyl(0.056, 0.045,  0.01, 0.060,  0.11, {n: 8, rx: 0.26, c: FRAME_DARK})
  })

  // 5. THREE SCREENS IN ONE UNIFIED CURVED FRAME (plain glowing faces as requested! Top at y = 1.48 m)
  // Twin sturdy monitor stanchions rising from the back of the desk
  for (const s of [-1, 1]) {
    b.box(0.075, 0.34, 0.075, s * 0.44, 1.02, 0.26, {c: LEG_SLATE})
  }
  // Unified wrap-around dark frame housing all 3 screens cleanly together
  // Center frame bay + plain glowing violet screen
  b.box(0.56, 0.38, 0.075, 0, 1.29, 0.24, {c: FRAME_DARK})
  b.box(0.48, 0.30, 0.020, 0, 1.29, 0.198, {c: SCREEN_VIOLET, glow: true})
  // Left & right angled wings of the SAME unified frame + plain glowing teal screens!
  for (const s of [-1, 1]) {
    b.at(s * 0.54, 1.29, 0.18, -s * 0.22, () => {
      b.box(0.54, 0.38, 0.075, 0, 0, 0, {c: FRAME_DARK})
      b.box(0.46, 0.30, 0.020, 0, 0, -0.042, {c: SCREEN_TEAL, glow: true})
    })
  }
  // Continuous top hood visor uniting all three screens into one sleek frame
  b.box(1.56, 0.036, 0.11, 0, 1.48, 0.20, {c: DESK_MID})

  // 6. GOOSE-NECK MICROPHONE arching toward the operator from the right-center desk
  b.cyl(0.038, 0.026, 0.44, 1.04, 0.14, {n: 6, c: FOOT_DARK})
  limb(b, [
    [0.44, 1.05,  0.14],
    [0.46, 1.22,  0.12],
    [0.42, 1.28, -0.02],
    [0.36, 1.24, -0.14],
  ], [0.012, 0.011, 0.011, 0.010], {n: 5, c: FOOT_DARK})
  // Microphone foam windscreen capsule
  b.cyl(0.024, 0.068, 0.34, 1.23, -0.17, {n: 6, rx: 1.2, ry: 0.3, c: DESK_MID})

  // 7. BUNDLED CABLES AT THE BACK (+z): sagging signal & power cables looping from monitor frame & desk into legs!
  const cables = [
    {pts: [[-0.44, 1.18, 0.28], [-0.52, 0.88, 0.37], [-0.66, 0.52, 0.34], [-0.74, 0.20, 0.28]], r: 0.022, c: CABLE_DARK},
    {pts: [[ 0.00, 1.16, 0.29], [-0.18, 0.72, 0.39], [-0.54, 0.46, 0.35], [-0.74, 0.16, 0.26]], r: 0.018, c: CABLE_COPPER},
    {pts: [[ 0.44, 1.18, 0.28], [ 0.52, 0.86, 0.37], [ 0.66, 0.50, 0.34], [ 0.74, 0.20, 0.28]], r: 0.022, c: CABLE_DARK},
    {pts: [[ 0.22, 0.84, 0.35], [ 0.44, 0.56, 0.38], [ 0.70, 0.28, 0.30]], r: 0.018, c: TRIM_ORANGE},
  ]
  for (const cb of cables) {
    limb(b, cb.pts, cb.pts.map(() => cb.r), {n: 4, c: cb.c})
  }
}
