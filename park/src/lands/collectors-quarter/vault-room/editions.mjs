// Thirty collector boxes in the windows of the cabinet, each with the small version of a figure.
import {Set3, block, ball} from '../../../style/pbr/kit.mjs'
import {OLD_BRASS, CAST} from './looks.mjs'
import {cell} from './case.mjs'
export const ready = false
/** Which figure (0..6, left to right on the gallery) is in which column. Column 7 is the empty stand above, the figure that turned its head below. */
export const WHO = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6]
export function build() {
  const s = new Set3('editions') // rough boxes, to be replaced
  const c = [CAST.slate, CAST.honey, CAST.ice, CAST.vermilion, CAST.lime, CAST.coral, CAST.lavender]
  for (const row of [0, 1])
    WHO.forEach((who, column) => {
      const [x, y, z] = cell(column, row)
      s.add('brass', block(0.3, 0.07, 0.16, 0.01), {at: [x, y + 0.05, z - 0.1], ...OLD_BRASS})
      if (row && column === 7) return
      s.add('vinyl', ball(0.13, 2), {at: [x, y + 0.23, z - 0.12], smooth: 50, a: c[who]})
    })
  return {group: s.finish()}
}
