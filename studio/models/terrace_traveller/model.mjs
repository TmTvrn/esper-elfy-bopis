// Set 14 · Resting traveller (terrace_traveller) — blue seated hiker with broad seat, thick folded legs & boots, orange scarf with tail, drooping cyan-tipped feeler, and backpack with rolled bedroll & dangling tin cup.
import {limb, eye, hand, shoe} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const BLUE = '#4a72e4'
const BLUE_LIGHT = '#6890f4'
const BLUE_DARK = '#3452b4'
const FEELER_TIP = '#6ce0ee'
const SCARF = '#f4942c'
const SCARF_DARK = '#c86e18'
const PACK = '#8e5a38'
const PACK_DARK = '#684024'
const BEDROLL = '#6c9c72'
const STRAP = '#4a301e'
const TIN = '#cfd6dc'
const BOOT = '#2c3448'
const MOUTH = '#262438'

export default b => {
  // 1. Broad seated blue hiker body (seat bottom around y = 0.20, torso up to 0.68)
  b.lathe([
    [0.0, 0.2],
    [0.24, 0.22],
    [0.29, 0.34],
    [0.26, 0.52],
    [0.18, 0.66],
    [0, 0.69],
  ], 0, 0, 0.04, {n: 12, s: [1.08, 1.0, 0.96], c: [BLUE_DARK, BLUE]})

  // 2. Thick folded seated legs with chunky hiking boots resting cleanly at y = 0!
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.16, 0.28, -0.02],
      [s * 0.24, 0.26, -0.28],
      [s * 0.17, 0.08, -0.26],
    ], [0.105, 0.09, 0.072], {n: 8, c: [BLUE_DARK, BLUE]})
    shoe(b, s * 0.17, 0.0, -0.28, {s: 0.9, c: BOOT, sole: '#1c202c', cuff: SCARF, turn: -s * 0.22})
  }

  // 3. Relaxed arms resting on the hiker's knees with mitten hands
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.22, 0.58, 0.02],
      [s * 0.32, 0.44, -0.14],
      [s * 0.24, 0.35, -0.28],
    ], [0.068, 0.056, 0.048], {n: 7, c: [BLUE, BLUE_LIGHT]})
    hand(b, s * 0.24, 0.35, -0.28, s, {s: 0.85, c: BLUE_LIGHT, curl: 0.45})
  }

  // 4. Chunky wrapped orange scarf around the neck + fluttering scarf tail down the chest
  b.ring(0.18, 0.065, 0, 0.65, 0.02, {n: 12, m: 5, rx: PI / 2, c: [SCARF_DARK, SCARF]})
  b.chamfer(0.11, 0.24, 0.045, -0.1, 0.52, -0.19, {r: 0.015, rx: -0.22, rz: 0.14, c: [SCARF_DARK, sunlit(SCARF, 0.1)]})

  // 5. Friendly blue hiker head with calm eyes, small smile & ONE long drooping feeler!
  b.lathe([
    [0.0, 0.68],
    [0.14, 0.72],
    [0.2, 0.84],
    [0.18, 0.95],
    [0.09, 1.02],
    [0, 1.04],
  ], 0, 0, 0.0, {n: 12, s: [1.04, 1.0, 0.98], c: [BLUE, BLUE_LIGHT]})
  for (const s of [-1, 1]) {
    eye(b, s * 0.088, 0.86, -0.19, 0.056, {iris: '#1f2e58', turn: s * 0.2})
  }
  b.box(0.055, 0.02, 0.018, 0, 0.775, -0.185, {c: MOUTH})
  // One long graceful feeler rising from crown & drooping over to the right!
  limb(b, [
    [0.0, 1.02, 0.0],
    [0.04, 1.12, -0.02],
    [0.16, 1.11, -0.08],
    [0.24, 1.0, -0.12],
  ], [0.024, 0.018, 0.014, 0.026], {n: 6, c: [BLUE_LIGHT, FEELER_TIP]})

  // 6. Chunky hiker backpack on the back (+z) with rolled bedroll & dangling tin cup!
  const bz = 0.34
  b.chamfer(0.36, 0.4, 0.22, 0, 0.46, bz, {r: 0.045, c: [PACK_DARK, PACK]})
  b.chamfer(0.28, 0.16, 0.08, 0, 0.36, bz + 0.12, {r: 0.025, c: PACK_DARK}) // rear pocket
  // Rolled sage-green bedroll strapped across the top of the pack!
  b.cyl(0.085, 0.42, 0, 0.7, bz, {n: 10, rz: PI / 2, c: [shaded(BEDROLL, 0.12), BEDROLL]})
  for (const sx of [-0.12, 0.12]) {
    b.ring(0.09, 0.014, sx, 0.7, bz, {n: 8, m: 4, ry: PI / 2, c: STRAP})
  }
  // Shiny silver tin cup dangling from the right side of the pack!
  b.cyl(0.055, 0.1, 0.23, 0.4, bz + 0.02, {n: 8, rz: -0.25, c: TIN})
  b.ring(0.03, 0.01, 0.28, 0.41, bz + 0.02, {n: 6, m: 3, c: TIN})
}
