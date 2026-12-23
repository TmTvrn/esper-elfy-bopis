// The Split Grins Glow Fangs mascot logo on the header above the Grin Theatre entrance.
import {splitGrins} from '../../style/product-lettering.mjs'
import {frame, SOUTH} from '../../props/product-display.mjs'

export function buildSplitGrinsLogo() {
  const f = frame(-30, 0, 59.7, SOUTH),
    Y = 8.1
  f.box(0, Y, 0.04, 4.7, 1.9, 0.1, '#2a0d3f')
  f.box(0, Y, 0.1, 4.5, 1.7, 0.03, '#0e5b63')
  f.plate('splitgrins', 1500, 420, splitGrins, 0, Y, 0.13, 4.3, 1.2)
  // the mascot: two halves of a purple egg parted by a lit lime zip, horns, tiny feet
  const M = 0.95
  for (const s of [-1, 1]) {
    f.ball(s * 0.11 * M, Y, 0.2, 0.36 * M, 0.7 * M, 0.22 * M, '#7a2cc4')
    f.part('spire', s * 0.3 * M, Y + 0.66 * M, 0.22, 0.13 * M, 0.44 * M, 0.13 * M, '#d08cf0', -s * 0.5)
    f.ball(s * 0.3 * M, Y - 0.74 * M, 0.22, 0.12 * M, 0.1 * M, 0.1 * M, '#7a2cc4')
    f.ball(s * 0.15 * M, Y - 0.8 * M, 0.22, 0.12 * M, 0.1 * M, 0.1 * M, '#7a2cc4')
  }
  f.box(0, Y, 0.4, 0.2 * M, 1.26 * M, 0.04, '#0b0612')
  for (let k = 0; k < 10; k++)
    f.box((k % 2 ? 0.035 : -0.035) * M, Y + (0.55 - k * 0.115) * M, 0.47, 0.12 * M, 0.075 * M, 0.06, '#d6ff3a', 0, true)
  f.box(0, Y - 0.62 * M, 0.5, 0.1 * M, 0.2 * M, 0.05, '#d9b04a')
  f.ring(0, Y - 0.72 * M, 0.5, 0.05 * M, 3, '#d9b04a')
}
