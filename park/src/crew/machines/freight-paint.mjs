// The crates and totes of the working park: which land's color each one has, and how they ease in and out.
import {clamp} from '../../core/math.mjs'
import {LANDS} from '../../core/lands.mjs'

export const ease = x => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
export const hash = n => {
  const s = Math.sin(n * 91.7 + 17.3) * 4758.5453
  return s - Math.floor(s)
}
export const KINDS = ['star', 'tide', 'pipe', 'dig', 'yard', 'orchard', 'market', 'clock', 'collect', 'midway', 'paper', 'cloud']
export const hue = i => LANDS[KINDS[i % 12]].wall[2]
