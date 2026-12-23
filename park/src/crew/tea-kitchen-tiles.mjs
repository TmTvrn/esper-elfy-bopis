// The painted tiles of the crew's tea kitchen, and the sample for every other painting: look at the place, choose the real
// size, let something real cover each free edge, darken what lies in shade.
import {skin} from '../style/painted-surfaces.mjs'
import {PI} from '../core/prop-kit.mjs'

/** Citrus and herb tiles, eight to a painting and 11 cm each, between the worktop, the two shelves and the uprights of crewTea (loop-crew.mjs). Same frame as there. */
export function teaTiles({level = '1', y = 0}) {
  // the lamp strip under each shelf lights the rows below it; the corners at the uprights stay a little darker
  const lamp = (near, far) => (u, v) => (far + (near - far) * v ** 1.6) * (0.78 + 0.22 * Math.min(1, 9 * u, 9 * (1 - u)))
  skin('04-09', {name: 'crew tea kitchen, tiles', level, y}, s =>
    s.at(-47.85, 0, 11.95, PI, () => {
      // front looks north; u runs west
      s.panel(3.94, 0.78, -0.5, 1.345, 0.372, {size: 0.88, v0: 0, nu: 12, nv: 6, shade: lamp(2.5, 1.35)}) // worktop to first shelf: seven rows
      s.panel(3.94, 0.39, -0.5, 1.98, 0.372, {size: 0.88, v0: 0.875, nu: 12, nv: 4, shade: lamp(2.4, 1.7)}) // between the shelves
    }),
  )
}
