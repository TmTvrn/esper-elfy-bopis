// The sign of the lagoon: a fat drop that lands in three ripples, the same drop the hosts wear on their aprons. It crowns the
// Little Lagoon sign, sits on the front of the water table and over the SNIFFLE door, where the picture has scallop shells.
import {ball, join, tube, turned, warp} from '../../../style/pbr/kit.mjs'

/** Two shapes, so each can have its own material: `drop` and `ripples`. One meter wide, .86 high, foot at y 0, back at z 0, front toward +z. */
export function emblem() {
  const drop = warp(
    turned([[0, 0], [0.085, 0.012], [0.155, 0.065], [0.182, 0.14], [0.165, 0.23], [0.115, 0.335], [0.06, 0.44], [0.022, 0.525], [0, 0.555]], 12),
    // the tip bows a little, so it is a drop that has just landed
    (x, y, z) => [x + 0.2 * Math.max(0, y / 0.555 - 0.5) ** 1.6, y + 0.3, z * 0.6 + 0.07],
  )
  const parts = []
  for (const [i, [wide, deep]] of [[0.24, 0.16], [0.365, 0.25], [0.48, 0.335]].entries()) {
    const from = 0.06 + i * 0.1, // the outer ripples run out sooner
      line = Array.from({length: 11}, (_, k) => {
        const a = Math.PI + from + (Math.PI - 2 * from) * (k / 10)
        return [wide * Math.cos(a), 0.375 + deep * Math.sin(a), 0.05 - i * 0.008]
      }),
      r = 0.036 - i * 0.004
    parts.push(tube(line, r, {n: 7, steps: 24}))
    for (const end of [line[0], line[10]]) parts.push(ball(r * 1.45, 1).translate(...end))
  }
  return {drop, ripples: join(parts)}
}
