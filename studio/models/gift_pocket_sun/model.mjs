import {limb} from 'parts'

const BASE = '#7c468c'
const BASE_DARK = '#542c61'
const GOLD = '#f2b830'
const GOLD_SH = '#c98e18'
const SUN = '#ffe252'
const FLAME = '#ff9838'
const FLAME_HI = '#ffbe47'
const CHEEK = '#ff7b7b'
const INK = '#3b2447'
const GLASS = '#dff2ff'

export default b => {
  // === PLUM PEDESTAL BASE WITH A RING OF 8 GOLDEN RAYS (floor at y = 0.00) ===
  b.cyl(0.062, 0.032, 0, 0.016, 0, {r2: 0.056, n: 10, c: [BASE_DARK, BASE]})
  b.cyl(0.052, 0.016, 0, 0.038, 0, {r2: 0.048, n: 10, c: GOLD})
  // Ring of 8 golden sun-rays flaring around the pedestal base!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    b.at(Math.cos(a) * 0.064, 0.022, Math.sin(a) * 0.064, -a, () => {
      b.cyl(0.014, 0.028, 0, 0, 0, {r2: 0.003, n: 4, c: GOLD, rz: -Math.PI / 2 - 0.15})
    })
  }

  // === SLEEPING LITTLE SUN INSIDE THE GLOBE (center y = 0.125) ===
  const sy = 0.125
  b.ball(0.046, 0, sy, 0, {c: SUN, glow: true, s: [1.05, 0.96, 0.96], detail: 1})

  // Eight short curved flame locks radiating cleanly inside the glass!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    const ca = Math.cos(a), sa = Math.sin(a)
    // Alternate slight Z tilt for organic playful flame hair
    const zTilt = (i % 2 === 0 ? 0.008 : -0.008)
    b.at(ca * 0.054, sy + sa * 0.050, zTilt, 0, () => {
      b.cyl(0.014, 0.030, 0, 0, 0, {r2: 0.003, n: 4, c: i % 2 === 0 ? FLAME : FLAME_HI, rz: a - Math.PI / 2 + 0.25})
    })
  }

  // Closed happy sleeping eyes (^ ^ happy snooze arches), rosy cheeks & peaceful smile
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.008, sy + 0.004, -0.045],
      [s * 0.017, sy + 0.011, -0.046],
      [s * 0.026, sy + 0.003, -0.041],
    ], [0.0032, 0.0036, 0.0030], {n: 4, c: INK})
    b.box(0.012, 0.007, 0.006, s * 0.025, sy - 0.006, -0.042, {c: CHEEK})
  }
  // Tiny peaceful sleeping smile
  limb(b, [
    [-0.009, sy - 0.011, -0.045],
    [0, sy - 0.015, -0.047],
    [0.009, sy - 0.011, -0.045],
  ], [0.0026, 0.0030, 0.0026], {n: 4, c: INK})

  // ONE LITTLE HAND PRESSED AGAINST THE GLASS (+x, front-right)
  limb(b, [[0.038, sy - 0.012, -0.015], [0.046, sy - 0.016, -0.058]], [0.009, 0.008], {n: 5, c: FLAME_HI})
  // Little pressed palm & thumb on the inside of the glass wall
  b.cyl(0.013, 0.008, 0.048, sy - 0.016, -0.064, {n: 6, c: SUN, rx: Math.PI / 2, ry: -0.55})
  b.box(0.007, 0.007, 0.007, 0.036, sy - 0.007, -0.068, {c: FLAME_HI})

  // Little crescent night-charm on back of sun (fun surprise when turning!)
  b.box(0.018, 0.018, 0.008, 0, sy + 0.005, 0.046, {c: FLAME, rz: Math.PI / 4})

  // === CLEAR GLASS GLOBE & BRASS CAP FINIAL ===
  b.ball(0.083, 0, sy, 0, {c: GLASS, glass: true, detail: 1})
  b.cyl(0.026, 0.022, 0, 0.214, 0, {r2: 0.022, n: 8, c: [GOLD_SH, GOLD]})
  b.ring(0.012, 0.0035, 0, 0.232, 0, {n: 8, m: 4, c: GOLD})
}
