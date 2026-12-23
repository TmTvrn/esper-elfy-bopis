// The sixteen-point compass star cut as a thin plate, used on floors, fronts and signs.
import {PI, sin, cos} from './prop-kit.mjs'

export const starPlate = (b, r, x, y, z, o = {}) => {
  const P = []
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      q = i % 4 === 0 ? r : i % 2 === 0 ? r * 0.55 : r * 0.24
    P.push([q * sin(a), q * cos(a)])
  }
  b.slab(P, o.d || 0.03, x, y, z, o)
}
