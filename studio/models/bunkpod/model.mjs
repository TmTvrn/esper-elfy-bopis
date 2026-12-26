import {limb} from 'parts'

const SKID_DARK = '#1f232e'
const SHELL_DARK = '#314c63'
const SHELL_MID = '#466a87'
const SHELL_LIGHT = '#5d84a3'
const INTERIOR_PLUM = '#4d325c'
const INTERIOR_DARK = '#372145'

const LIP_ORANGE = '#eb9249'
const LIP_DARK = '#c46c2b'
const LED_MINT = '#66f5dc'

const MATTRESS_TOP = '#e8f0ed'
const MATTRESS_SIDE = '#c2d1cc'
const PILLOW_CREAM = '#f7f0dc'
const BLANKET_MAIN = '#f28b42'
const BLANKET_LIGHT = '#f7a959'
const BLANKET_TRIM = '#f5cc42'

const CURTAIN_LIGHT = '#3bb5a8'
const CURTAIN_DARK = '#247d76'

const WOOD_SHELF = '#b87d46'
const LAMP_BRASS = '#d9a446'
const LAMP_GLOW = '#fff0b3'
const FRAME_WOOD = '#6e4024'
const PHOTO_SKY = '#84d4f5'
const PHOTO_GROUND = '#70c472'

export default b => {
  // 1. Two sturdy dark runner skids on y = 0 + front entry STEP!
  for (const s of [-1, 1]) {
    b.box(0.24, 0.14, 0.94, s * 0.84, 0.07, 0.02, {c: SKID_DARK})
  }
  // Entry step projecting cleanly from front-center bottom (y = 0.00..0.18 m)
  b.box(0.56, 0.06, 0.22, 0, 0.14, -0.44, {c: SHELL_DARK})
  b.box(0.52, 0.025, 0.16, 0, 0.175, -0.45, {c: SKID_DARK}) // non-slip rubber tread
  for (const s of [-1, 1]) {
    b.box(0.06, 0.14, 0.14, s * 0.22, 0.07, -0.44, {c: SKID_DARK})
  }

  // 2. Outer sleeping pod shell (y = 0.14..1.77 m, solid back wall + rounded capsule top/bottom/sides!)
  // Bottom hull floor
  b.chamfer(2.24, 0.24, 0.98, 0, 0.26, 0.04, {r: 0.06, c: [SHELL_DARK, SHELL_MID]})
  // Top roof canopy
  b.chamfer(2.24, 0.24, 0.98, 0, 1.65, 0.04, {r: 0.06, c: [SHELL_MID, SHELL_LIGHT]})
  // Left & right thick side cheeks
  for (const s of [-1, 1]) {
    b.chamfer(0.26, 1.32, 0.98, s * 0.99, 0.96, 0.04, {r: 0.055, c: [SHELL_DARK, SHELL_MID]})
  }
  // Solid closed rear wall (+z: slate-blue outer shell with recessed service vent + cozy plum interior lining!)
  b.box(1.96, 1.30, 0.08, 0, 0.96, 0.49, {c: SHELL_MID})
  b.box(1.76, 1.18, 0.04, 0, 0.96, 0.43, {c: INTERIOR_PLUM}) // cozy plum interior wall
  // Back exterior recessed ventilation panel (clean back design!)
  b.box(1.26, 0.72, 0.04, 0, 0.98, 0.53, {c: SHELL_DARK})
  for (let i = 0; i < 3; i++) {
    b.box(0.96, 0.045, 0.03, 0, 0.78 + i * 0.18, 0.545, {c: SKID_DARK})
  }
  // Roof luggage/vent strips
  for (const s of [-1, 1]) {
    b.box(0.32, 0.03, 0.20, s * 0.52, 1.77, 0.04, {c: '#b8c4cf'})
  }
  // Pod occupancy status LED on front-left cheek
  b.box(0.055, 0.055, 0.03, -0.99, 1.44, -0.455, {rz: 0.78, c: LED_MINT, glow: true})

  // 3. THICK ROUND ENTRY LIPS framing the sleeping pod opening (-z)!
  // Continuous thick rounded warm-orange lip tube wrapping all 4 edges with soft curved corners
  limb(b, [
    [-0.86, 0.44, -0.45],
    [-0.86, 1.46, -0.45],
    [-0.76, 1.54, -0.45],
    [ 0.76, 1.54, -0.45],
    [ 0.86, 1.46, -0.45],
    [ 0.86, 0.44, -0.45],
    [ 0.76, 0.36, -0.45],
    [-0.76, 0.36, -0.45],
    [-0.86, 0.44, -0.45],
  ], [0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068, 0.068], {
    n: 7,
    c: [LIP_DARK, LIP_ORANGE],
  })

  // 4. Interior MATTRESS, plush PILLOW & CRUMPLED BLANKET
  // Thick mattress
  b.chamfer(1.74, 0.15, 0.80, 0, 0.45, 0.02, {r: 0.035, c: [MATTRESS_SIDE, MATTRESS_TOP]})
  // Plump pillow at left head-end
  b.chamfer(0.42, 0.14, 0.54, -0.60, 0.57, 0.04, {r: 0.045, rz: -0.08, c: PILLOW_CREAM})

  // Crumpled, bunched warm tangerine blanket across the right 2/3 of the mattress (lived-in folds!)
  b.chamfer(0.98, 0.10, 0.72, 0.28, 0.56, 0.01, {r: 0.032, ry: 0.05, c: BLANKET_MAIN})
  // Turned-back golden trim fold + crumpled rumpled diagonal ridge
  b.chamfer(0.22, 0.12, 0.70, -0.14, 0.59, 0.02, {r: 0.03, ry: -0.18, rz: 0.14, c: BLANKET_TRIM})
  b.chamfer(0.56, 0.13, 0.42,  0.22, 0.61, 0.08, {r: 0.04, ry: 0.24, rz: -0.10, c: BLANKET_LIGHT})

  // 5. HALF-OPEN CURTAIN WITH FOLDS (right side of front opening, gathered loosely with gold tie-back)
  b.cyl(0.014, 1.66, 0, 1.48, -0.37, {n: 5, rz: Math.PI / 2, c: '#8f9ba8'}) // curtain rod
  for (let i = 0; i < 4; i++) {
    const cx = 0.46 + i * 0.105
    const cz = -0.36 + (i % 2 === 0 ? -0.03 : 0.03)
    const pinch = 0.04 * (3 - i) // slightly gathered toward right!
    limb(b, [
      [cx, 1.47, cz],
      [cx + pinch * 0.5, 1.12, cz + 0.01],
      [cx + pinch, 0.88, cz], // pinched at tie-back!
      [cx + pinch * 0.4, 0.42, cz - 0.01],
    ], [0.046, 0.050, 0.038, 0.052], {n: 5, c: i % 2 === 0 ? CURTAIN_LIGHT : CURTAIN_DARK})
  }
  // Golden tie-back band hugging the gathered curtain
  b.box(0.34, 0.045, 0.10, 0.68, 0.88, -0.36, {c: BLANKET_TRIM})

  // 6. READING LAMP on upper-left interior wall (angled brass arm + glowing shade!)
  b.cyl(0.042, 0.03, -0.68, 1.24, 0.40, {n: 6, rx: Math.PI / 2, c: LAMP_BRASS})
  limb(b, [
    [-0.68, 1.24, 0.40],
    [-0.66, 1.28, 0.26],
    [-0.62, 1.20, 0.20],
  ], [0.014, 0.012, 0.012], {n: 4, c: LAMP_BRASS})
  b.cyl(0.068, 0.09, -0.60, 1.15, 0.18, {r2: 0.035, n: 7, rx: 0.35, c: LAMP_BRASS})
  b.cyl(0.058, 0.02, -0.59, 1.11, 0.16, {n: 7, rx: 0.35, c: LAMP_GLOW, glow: true})

  // 7. Interior SHELF WITH ONE FRAMED PHOTO on the back wall
  b.box(0.46, 0.035, 0.16, -0.04, 1.06, 0.34, {c: WOOD_SHELF})
  // Framed photo leaning slightly on the shelf (wood frame + tiny painted landscape inside!)
  b.at(-0.08, 1.16, 0.35, 0.12, () => {
    b.box(0.16, 0.18, 0.025, 0, 0, 0, {rx: -0.14, c: FRAME_WOOD})
    b.box(0.12, 0.08, 0.028, 0, 0.03, -0.004, {rx: -0.14, c: PHOTO_SKY})
    b.box(0.12, 0.06, 0.028, 0, -0.04, -0.004, {rx: -0.14, c: PHOTO_GROUND})
  })
  // Tiny round keepsake pebble next to the photo
  b.cyl(0.042, 0.07, 0.11, 1.11, 0.34, {r2: 0.028, n: 6, c: '#a86cd4'})
}
