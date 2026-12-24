// The Plip: the bath toy of this world, where a picture shows a rubber duck. A drop of water that sat down, with a curl on top,
// wide-set eyes that look up at you, little fins and a round squirt hole for a mouth that always says "oh".
// Owned by `shelves`; everybody else only calls it. Under 700 triangles, four meshes for each body color (cream and dark are shared).
import {T, turned, slab, tube, ring, warp} from '../../../style/pbr/kit.mjs'

// radius and height of the body, the flat seat first. No step bends more than 40 degrees, so no edge shows as a line.
const BODY = [[0, 0], [0.034, 0], [0.046, 0.006], [0.054, 0.018], [0.057, 0.034], [0.0535, 0.051], [0.045, 0.067], [0.032, 0.081], [0.018, 0.093], [0.009, 0.102]]
const radius = y => {
  const i = Math.max(2, BODY.findIndex(p => p[1] >= y)),
    [r0, y0] = BODY[i - 1],
    [r1, y1] = BODY[i]
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
}
/** Sat down: the lower part spreads unevenly and the back is a little flat. */
const sat = (x, y, z) => {
  const low = Math.max(0, 1 - y / 0.05),
    a = Math.atan2(x, z),
    k = 1 + low * (0.045 * Math.sin(2 * a + 0.9) + 0.022 * Math.sin(3 * a))
  return [x * k, y, z * k * (z < 0 ? 0.95 : 1)]
}
/** A thumb rub on one flank: a ragged patch lying just above one face of the body. */
function rub() {
  const at = (deg, y) => {
    const a = (deg * Math.PI) / 180,
      r = (radius(y) * Math.cos(Math.PI / 12)) / Math.cos(a - (7 * Math.PI) / 12) + 0.0006
    return sat(r * Math.sin(a), y, r * Math.cos(a))
  }
  const edge = [[113, 0.033], [110, 0.042], [101, 0.044], [96, 0.035], [99, 0.026], [108, 0.025]].map(p => at(...p)),
    mid = at(105, 0.034)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(edge.flatMap((p, i) => [...mid, ...p, ...edge[(i + 1) % edge.length]]), 3))
}

/** Puts a Plip into a piece. at: where it sits, high: its height in meters, turn: which way it looks (0 is toward the guest). */
export function plip(s, at, {high = 0.12, turn = 0, color = '#f2b52a', more = {}} = {}) {
  const k = high / 0.12,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    put = (material, g, [x, y, z], look, tilt = [0, 0, 0]) => s.add(material, g, {at: [at[0] + k * (x * cos + z * sin), at[1] + k * y, at[2] + k * (z * cos - x * sin)], turn: [tilt[0], turn + tilt[1], tilt[2]], size: k, ...look, ...more}),
    // small and smooth all over: no worn edges, and the speckle of the vinyl drawn to the toy's own size
    soft = {smooth: 40, wear: 0, scale: 0.45},
    skin = {a: color, ...soft},
    dark = {a: '#0d0918', ...soft, rough: 0.55, coat: 0},
    pale = {a: '#fdf3dc', ...soft},
    worn = {a: '#' + new T.Color(color).lerp(new T.Color('#fff6dc'), 0.25).getHexString(), ...soft, rough: 0.8, coat: 0},
    O = [0, 0, 0]
  put('vinyl', warp(turned(BODY, 12), sat), O, skin)
  // the curl comes up, rolls over to the front and leans a little to one side
  put('vinyl', tube([[0, 0.094, 0], [0, 0.107, -0.004], [0.001, 0.118, 0.001], [0.003, 0.117, 0.013], [0.005, 0.108, 0.017], [0.005, 0.104, 0.011]], t => 0.0128 - 0.0086 * t, {n: 6, steps: 7}), O, skin)
  // the seam the two halves of the mold left, down the back to a small tail
  put('vinyl', tube([0.094, 0.082, 0.067, 0.05, 0.036].map(y => [0, y, -radius(y) * 0.95]), 0.0022, {n: 3, straight: true}), O, skin)
  put('vinyl', slab([[-0.007, 0], [0.007, 0], [0.024, 0.024], [0, 0.013], [-0.024, 0.024]], 0.009, 0.0032), [0, 0.021, -0.046], skin, [-Math.PI / 2 + 0.5, 0, 0])
  for (const e of [-1, 1]) {
    const a = e * 0.5,
      eye = [0.047 * Math.sin(a), 0.056, 0.047 * Math.cos(a)],
      look = [Math.PI / 2 - 0.45, a, 0]
    put('vinyl', turned([[0.0155, 0], [0.0128, 0.005], [0, 0.0073]], 10), eye, pale, look)
    // the lower lid: a soft roll of the body around the underside of the eye
    put('vinyl', tube([20, 55, 90, 125, 160].map(d => [0.016 * Math.cos((d * Math.PI) / 180), 0.0024, 0.016 * Math.sin((d * Math.PI) / 180)]), t => 0.0018 + 0.0024 * Math.sin(Math.PI * t), {n: 3, straight: true}), eye, skin, look)
    const pupil = [0.0522 * Math.sin(a * 0.93), 0.0598, 0.0522 * Math.cos(a * 0.93)],
      gaze = [Math.PI / 2 - 0.4, a, 0]
    put('vinyl', turned([[0.0098, 0], [0.0074, 0.0028], [0, 0.0038]], 8), pupil, dark, gaze)
    put('vinyl', turned([[0.0029, 0], [0, 0.0011]], 6).translate(-0.0028, 0.0039, -0.0036), pupil, pale, gaze)
    put('vinyl', slab([[0, -0.008], [0.021, -0.016], [0.034, -0.009], [0.027, -0.002], [0.031, 0.007], [0, 0.009]], 0.009, 0.0032), [e * 0.0495, 0.033, e * 0.004], skin, [0, e > 0 ? 0.5 : Math.PI - 0.5, -0.45])
  }
  // the squirt hole
  put('vinyl', ring(0.0062, 0.003, {n: 8, m: 3}), [0, 0.0405, 0.0562], skin)
  put('vinyl', turned([[0.0058, 0], [0, 0.0008]], 8), [0, 0.0405, 0.0564], dark, [Math.PI / 2, 0, 0])
  put('vinyl', rub(), O, worn)
}
