import {limb} from 'parts'

const WOOD_TOP = '#dba060'
const WOOD_EDGE = '#b5783d'
const WOOD_DARK = '#855126'
const LEG_SLATE = '#3d586e'
const FOOT_DARK = '#1f242e'

const DRAWER_TEAL = '#2c8f88'
const DRAWER_DARK = '#1f6965'
const KNOB_GOLD = '#f2c249'

const SEW_PINK = '#f06d80'
const SEW_PINK_DARK = '#c9495d'
const SEW_BED = '#343b4a'
const CHROME = '#ced6de'
const CHROME_DARK = '#8c96a3'
const THREAD_GOLD = '#f5cb42'

const CLOTH_LIGHT = '#b66ce3'
const CLOTH_DARK = '#8944b8'

const PIN_RED = '#d93848'
const STOOL_TOP = '#47d4be'
const STOOL_SIDE = '#289c8b'

export default b => {
  // 1. Sewing table on y = 0 (top surface at y = 0.78 m, centered at z = +0.18 so front stool fits 1.18m depth)
  b.at(0, 0, 0.18, 0, () => {
    // Four slate-blue steel legs with dark rubber feet on y = 0
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        b.box(0.055, 0.73, 0.055, sx * 0.67, 0.375, sz * 0.28, {c: LEG_SLATE})
        b.cyl(0.044, 0.036, sx * 0.67, 0.018, sz * 0.28, {n: 6, c: FOOT_DARK})
      }
    }
    // Under-table stretcher & apron
    b.box(1.36, 0.045, 0.56, 0, 0.71, 0, {c: WOOD_EDGE})
    // Warm honey-wood beveled tabletop (top surface at y = 0.785 m)
    b.chamfer(1.48, 0.062, 0.68, 0, 0.754, 0, {r: 0.014, c: [WOOD_EDGE, WOOD_TOP]})

    // Suspended two-drawer teal cabinet on the right (+x)
    b.chamfer(0.42, 0.34, 0.54, 0.43, 0.52, 0.00, {r: 0.018, c: DRAWER_DARK})
    for (const dy of [0.43, 0.60]) {
      b.box(0.36, 0.135, 0.025, 0.43, dy, -0.275, {c: DRAWER_TEAL})
      b.cyl(0.022, 0.028, 0.43, dy, -0.295, {n: 6, rx: Math.PI / 2, c: KNOB_GOLD})
    }

    // 2. Flowing retro coral-pink SEWING MACHINE (x = -0.14, y = 0.785..1.33 m)
    b.at(-0.14, 0.785, -0.02, 0, () => {
      // Dark iron machine bedplate
      b.chamfer(0.50, 0.065, 0.24, 0, 0.032, 0, {r: 0.014, c: SEW_BED})
      // Chrome throat plate under needle
      b.box(0.11, 0.010, 0.12, -0.18, 0.068, 0, {c: CHROME})

      // ONE FLOWING CURVED ARM rising smoothly from right pillar, arching over to left needle head!
      limb(b, [
        [ 0.18, 0.05, 0.00],
        [ 0.20, 0.22, 0.00],
        [ 0.14, 0.37, 0.00],
        [-0.04, 0.40, 0.00],
        [-0.18, 0.35, 0.00],
        [-0.20, 0.23, 0.00],
      ], [0.088, 0.078, 0.068, 0.062, 0.068, 0.058], {n: 8, c: [SEW_PINK_DARK, SEW_PINK]})

      // Chrome needle bar, presser foot & sharp steel needle descending right to the cloth!
      b.cyl(0.016, 0.10, -0.20, 0.16, 0, {n: 5, c: CHROME})
      b.cyl(0.006, 0.08, -0.20, 0.10, 0, {n: 4, c: CHROME_DARK})
      b.box(0.034, 0.014, 0.055, -0.20, 0.075, 0, {c: CHROME})

      // Hand wheel on the right side of the arm (ring + hub)
      b.ring(0.085, 0.020, 0.25, 0.27, 0, {n: 9, m: 4, ry: Math.PI / 2, c: CHROME})
      b.cyl(0.032, 0.06, 0.23, 0.27, 0, {n: 6, rz: Math.PI / 2, c: CHROME_DARK})

      // Top spindle & golden thread reel (reaches y = 1.32 m!) + taut thread line to needle
      b.cyl(0.009, 0.09, 0.09, 0.47, 0, {n: 5, c: CHROME_DARK})
      b.cyl(0.032, 0.075, 0.09, 0.485, 0, {n: 7, c: THREAD_GOLD})
      b.cyl(0.040, 0.012, 0.09, 0.525, 0, {n: 7, c: WOOD_DARK})
      // Subtle thread running from reel to needle head
      limb(b, [
        [ 0.09, 0.50, -0.02],
        [-0.08, 0.45, -0.04],
        [-0.20, 0.32, -0.05],
      ], [0.005, 0.005, 0.005], {n: 3, c: THREAD_GOLD})
    })

    // 3. Violet CLOTH running under the needle and cascading smoothly off the front-left of the table!
    b.box(0.46, 0.014, 0.34, -0.44, 0.793, -0.16, {c: CLOTH_LIGHT})
    // Rounded fabric crease curving over the front table lip
    b.box(0.44, 0.016, 0.09, -0.44, 0.772, -0.345, {rx: 0.65, c: CLOTH_LIGHT})
    // Soft hanging cloth drape falling off the front edge with gentle S-fold
    b.box(0.42, 0.16, 0.016, -0.44, 0.675, -0.372, {rx: -0.08, c: CLOTH_DARK})
    b.box(0.40, 0.14, 0.016, -0.44, 0.545, -0.362, {rx: 0.14, c: CLOTH_LIGHT})

    // 4. Plump red PINCUSHION with colorful pins & tidy spool rack on the right of the table
    // Red tomato pincushion
    b.cyl(0.068, 0.065, 0.28, 0.818, -0.16, {r2: 0.048, n: 8, c: PIN_RED})
    b.cyl(0.072, 0.018, 0.28, 0.794, -0.16, {n: 8, c: WOOD_DARK}) // wooden base cup
    // Three colored pinheads poking out of pincushion
    for (const [px, py, pz, col] of [
      [0.25, 0.88, -0.18, THREAD_GOLD],
      [0.31, 0.89, -0.14, STOOL_TOP],
      [0.28, 0.88, -0.12, '#ffffff'],
    ]) {
      b.cyl(0.005, 0.045, px, py - 0.02, pz, {n: 3, c: CHROME})
      b.box(0.018, 0.018, 0.018, px, py, pz, {c: col})
    }

    // Wooden thread-spool rack with 4 colorful spools (right-back of table)
    b.box(0.32, 0.032, 0.12, 0.50, 0.80, 0.10, {c: WOOD_DARK})
    const spoolCols = [SEW_PINK, THREAD_GOLD, STOOL_TOP, CLOTH_LIGHT]
    for (let i = 0; i < 4; i++) {
      const sx = 0.38 + i * 0.078
      b.cyl(0.024, 0.095, sx, 0.86, 0.10, {n: 6, c: spoolCols[i]})
    }
  })

  // 5. Cozy teal sewing STOOL tucked in front-left (z = -0.36, seat height y = 0.48 m)
  b.at(-0.24, 0, -0.36, 0, () => {
    b.cyl(0.18, 0.055, 0, 0.028, 0, {r2: 0.13, n: 8, c: FOOT_DARK})
    b.cyl(0.036, 0.38, 0, 0.23, 0, {n: 6, c: CHROME_DARK})
    b.ring(0.145, 0.012, 0, 0.17, 0, {n: 8, m: 3, rx: Math.PI / 2, c: CHROME})
    b.box(0.30, 0.018, 0.020, 0, 0.17, 0, {c: CHROME_DARK})
    b.box(0.020, 0.018, 0.30, 0, 0.17, 0, {c: CHROME_DARK})
    b.lathe([
      [0.00, 0.40],
      [0.14, 0.40],
      [0.19, 0.435],
      [0.185, 0.475],
      [0.14, 0.49],
      [0.00, 0.49],
    ], 0, 0, 0, {n: 8, c: [STOOL_SIDE, STOOL_TOP]})
  })
}
