import {ctx, cos} from '../../core/scene-context.mjs'
import {ivory} from './shared.mjs'

// Two slim lights frame the street of folded houses. The gap between
// houses four and five leaves the centre screen free, including its top edge.
export function paperHouses() {
  const {box, put, beam} = ctx
  const colours = ['#3bbccd', '#f26167', '#b577ef', '#ffb139']
  for (const z of [2.4, 5.85]) box(0.5, 15.59, z, 36, 0.05, 0.056, '#ffe0a3', 0, 0, 0, true)
  for (let i = 0; i < 8; i++) {
    const x = -14.25 + 4 * i + (i < 4 ? 0 : 0.5),
      y = 14.74 + 0.055 * (i % 3),
      z = 4.58 + 0.36 * cos(i * 2.7)
    const col = colours[i % 4],
      ridge = i % 2 ? 0.282 : 0.202
    const eave = y + 0.47
    box(x, y + 0.225, z, 1.08, 0.45, 0.69, col)
    box(x, y, z, 1.23, 0.05, 0.8, '#592349')
    put('tri', x, eave - 0.02, z, 1.08, ridge, 0.69, ivory)
    for (const s of [-1, 1]) {
      const a = x + s * 0.32
      box(a, eave + ridge * 0.423, z, Math.hypot(0.64, 1.18 * ridge), 0.056, 0.84, '#452649', 0, 0, -s * Math.atan2(ridge, 0.54))
      beam([x + s * 0.4, eave + ridge * 0.25, z], [x + s * 0.4, 15.7, z], 0.014, '#fcc578')
      const v = z + s * 0.35
      box(x, y + 0.19, v, 0.203, 0.371, 0.03, '#563052')
      box(x, y + 0.251, v + s * 0.017, 0.114, 0.156, 0.02, '#ffdb75', 0, 0, 0, true)
      for (const k of [-1, 1]) {
        box(x + k * 0.335, y + 0.263, v, 0.211, 0.202, 0.039, '#ffe9ac', 0, 0, 0, true)
        box(x + k * 0.335, y + 0.263, v + s * 0.02, 0.022, 0.207, 0.018, '#974163')
        box(x + k * 0.335, y + 0.149, v + s * 0.009, 0.276, 0.038, 0.069, ivory)
      }
    }
  }
}
