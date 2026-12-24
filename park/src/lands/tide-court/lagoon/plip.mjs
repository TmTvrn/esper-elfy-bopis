// The Plip: the bath toy of this world, where a picture shows a rubber duck. The owner of `shelves` finishes it; everybody else only calls it.
import {turned, ball, leaf, warp} from '../../../style/pbr/kit.mjs'

/** Puts a Plip into a piece. at: where it sits, high: its height in meters, turn: which way it looks (0 is toward the guest). */
export function plip(s, at, {high = 0.12, turn = 0, color = '#ffc531', more = {}} = {}) {
  const k = high / 0.12,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    put = (material, g, [x, y, z], look, tilt = [0, 0, 0]) => s.add(material, g, {at: [at[0] + k * (x * cos + z * sin), at[1] + k * y, at[2] + k * (z * cos - x * sin)], turn: [tilt[0], turn + tilt[1], tilt[2]], size: k, ...look, ...more})
  // a drop of water that sat down: a round belly and a curl at the top
  const body = turned([[0, 0], [0.034, 0.004], [0.052, 0.026], [0.05, 0.05], [0.036, 0.074], [0.02, 0.094], [0.008, 0.11], [0, 0.118]], 14)
  put('vinyl', warp(body, (x, y, z) => [x, y, z - Math.max(0, y - 0.07) ** 2 * 9]), [0, 0, 0], {a: color, smooth: 40})
  for (const e of [-1, 1]) {
    put('vinyl', ball(0.0125, 1), [e * 0.021, 0.062, 0.034], {a: '#fdf7e8', smooth: 60})
    put('vinyl', ball(0.007, 1), [e * 0.022, 0.063, 0.0435], {a: '#2a2140', smooth: 60})
    put('vinyl', warp(leaf(0.04, 0.026, 0.4, 3), (x, y, z) => [x, y, z]), [e * 0.046, 0.034, 0.004], {a: color, smooth: 40}, [0.2, 0, -e * 1.9])
  }
}
