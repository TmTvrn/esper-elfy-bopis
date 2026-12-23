// Colours and small helpers shared by the street-end and back-room files.
import {sin, PI} from '../core/prop-kit.mjs'

export const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WARM = '#ffe4a6',
  WOOD = '#c08a5a',
  WOOD2 = '#7a5038',
  RED = '#d9433f',
  RED2 = '#9a2a28',
  CREAM = '#fff4da'
export const rnd = n => {
  const s = sin(n * 127.1 + 31.7) * 43758.5453
  return s - Math.floor(s)
}
export const eye = (b, x, y, z, r, c) => {
  b.ball(r, x, y, z, {c: '#fff8e8', detail: 1})
  b.ball(r * 0.55, x, y, z - r * 0.62, {c, detail: 0})
}
export const W_ = -PI / 2,
  E_ = PI / 2
// ---- Backstage, x -44..-40, z 56..82. The walk stays on the west side, the show leans along the east.
// The kit's +x on a wall that faces east runs along +z times this.
