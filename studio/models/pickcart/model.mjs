import {caster} from 'parts'

const FRAME = '#f29338'
const SHELF = '#3e4c5c'
const STEEL = '#c4cdd9'
const GRIP = '#222630'
const SCREEN = '#78e6f5'
const YELLOW = '#f5c72c'
const CORAL = '#e36270'
const PURPLE = '#a369bd'
const TEAL = '#35a89b'
const AMBER = '#ebaa34'
const RIM_DARK = '#26303b'

function rimmedTote(b, x, y, z, col, ledCol) {
  b.box(0.56, 0.28, 0.39, x, y + 0.14, z, {c: col})
  b.box(0.61, 0.044, 0.44, x, y + 0.275, z, {c: col})
  b.box(0.51, 0.025, 0.34, x, y + 0.290, z, {c: RIM_DARK})
  // Pick-to-light indicator on right rim (+x)
  b.box(0.028, 0.036, 0.036, x + 0.308, y + 0.275, z, {c: ledCol, glow: true})
}

export default b => {
  // === FOUR SWIVEL CASTERS WITH FORKS (floor at y = 0.00) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      caster(b, sx * 0.28, 0, sz * 0.38, 0.14)
    }
  }

  // === TWO SHELVES ===
  b.box(0.68, 0.045, 0.94, 0, 0.165, 0, {c: SHELF})
  b.box(0.68, 0.045, 0.94, 0, 0.64, 0, {c: SHELF})

  // === CURVED ORANGE FRAME & PUSH HANDLE (8-SIDED GRIP) ===
  for (const s of [-1, 1]) {
    const x = s * 0.345
    b.box(0.036, 0.94, 0.036, x, 0.63, -0.46, {c: FRAME})
    b.box(0.036, 0.94, 0.036, x, 0.63, 0.46, {c: FRAME})
    b.box(0.034, 0.034, 0.86, x, 1.13, 0, {c: FRAME})
    b.box(0.034, 0.034, 0.10, x, 1.105, -0.44, {c: FRAME, rx: 0.72})
    b.box(0.034, 0.034, 0.12, x, 1.13, 0.49, {c: STEEL, rx: -0.35})
  }
  b.cyl(0.020, 0.72, 0, 1.15, 0.54, {n: 8, c: STEEL, rz: Math.PI / 2})
  b.cyl(0.028, 0.38, 0, 1.15, 0.54, {n: 8, c: GRIP, rz: Math.PI / 2})

  // === ORDER SCREEN ON AN ARTICULATED ARM (rear-left, reaching y = 1.48 m) ===
  b.box(0.026, 0.16, 0.026, -0.18, 1.24, 0.52, {c: STEEL, rx: -0.25})
  b.box(0.16, 0.22, 0.034, -0.18, 1.37, 0.50, {c: SHELF, rx: -0.28})
  b.box(0.125, 0.175, 0.012, -0.18, 1.37, 0.518, {c: SCREEN, glow: true, rx: -0.28})

  // === BARCODE SCANNER IN A HOLSTER (rear-right on push handle) ===
  b.box(0.075, 0.14, 0.085, 0.26, 1.09, 0.52, {c: GRIP, rx: 0.15})
  b.box(0.056, 0.088, 0.11, 0.26, 1.20, 0.495, {c: YELLOW, rx: -0.35})

  // === FOUR RIMMED BOPIS TOTES (2 ON LOWER SHELF, 2 ON UPPER SHELF) ===
  rimmedTote(b, 0, 0.188, -0.22, TEAL, '#54f094')
  rimmedTote(b, 0, 0.188, 0.22, AMBER, YELLOW)
  rimmedTote(b, 0, 0.663, -0.22, CORAL, '#54f094')
  rimmedTote(b, 0, 0.663, 0.22, PURPLE, YELLOW)
}
