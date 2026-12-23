// Sniffle as a display figure.
import {GOLD, PI, INK} from './figure-frame.mjs'

// #17 Sniffle: small blue glass-jelly figure floating off a lilac cushion, soft transparent drip lobes under a cream pointed
// shawl, dusky pink gauze skirt, grey felt boots, big black watery eyes, trembling zigzag mouth, fists at the cheeks. Three
// clear tears fly UP into a floating pool of polished silver and act as magnifying lenses.
export function sniffle(f) {
  const {B, R, S, L, C, K} = f
  const blue = '#9fa6f2'
  R(0, 0.07, 0, 0.17, 0.05, 0.15, '#9f78c9')
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
    S(x * 0.16, 0.1, z * 0.14, 0.022, GOLD) // lilac velvet cushion with gold tassels
  for (const z of [-1, 1]) B(-0.02, 0.15, z * 0.04, 0.07, 0.07, 0.045, '#8d8d96') // grey felt boots
  K('flute', 0, 0.24, 0, 0.1, 0.12, 0.1, '#e8a6b8') // gauze skirt
  K('flute', 0, 0.31, 0, 0.07, 0.08, 0.07, '#e8a6b8')
  R(0, 0.37, 0, 0.075, 0.06, 0.075, blue) // body
  R(0, 0.46, 0, 0.11, 0.095, 0.11, blue) // round glass-jelly head
  for (let i = 0; i < 8; i++) {
    const a = (i * PI * 2) / 8
    R(0.105 * Math.cos(a), 0.4 - 0.01 * (i % 2), 0.105 * Math.sin(a), 0.03, 0.04 + 0.02 * (i % 3), 0.03, '#b6bcff')
  } // soft transparent drip lobes
  K('spire', -0.02, 0.33, 0, 0.1, 0.09, 0.1, '#f3e6c8', 0, 0, PI) // cream pointed shawl
  for (let i = 0; i < 5; i++) K('tri', -0.075, 0.3, (i - 2) * 0.035, 0.04, 0.035, 0.03, '#f3e6c8', 0, 0, PI) // sawtooth edge
  S(-0.085, 0.37, 0, 0.016, '#fff6e0') // pale round button
  for (const z of [-1, 1]) {
    S(-0.1, 0.48, z * 0.04, 0.025, INK)
    R(-0.1, 0.5, z * 0.045, 0.007, 0.012, 0.007, '#fff', true)
    R(-0.095, 0.43, z * 0.07, 0.025, 0.015, 0.018, '#c493e0')
    S(-0.07, 0.42, z * 0.1, 0.022, blue)
    L([0, 0.36, z * 0.07], [-0.07, 0.42, z * 0.1], 0.01, blue)
  } // fists touching the cheeks
  for (let i = 0; i < 4; i++) B(-0.105, 0.4 + 0.004 * (i % 2), -0.025 + i * 0.017, 0.008, 0.012, 0.016, INK, false, i % 2 ? 0.4 : -0.4) // zigzag mouth
  // floating pool of polished silver, and three tears rising into it
  R(0, 0.95, 0, 0.2, 0.025, 0.15, '#d8dde6')
  R(0, 0.97, 0, 0.13, 0.012, 0.1, '#f4f6fb', true)
  for (const [z, y, c] of [[-0.05, 0.58, '#ffd0f0'], [0.0, 0.72, '#d0fff0'], [0.05, 0.84, '#fff2c0']]) {
    S(-0.1, y, z, 0.022, '#eaffff', true)
    S(-0.1, y, z, 0.012, c, true)
  }
}
