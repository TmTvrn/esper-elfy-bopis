// The Plip: the bath toy of this world, where a picture shows a rubber duck. A drop of water that sat down, with a curl on top,
// wide-set eyes that look up at you, little fins and a round squirt hole for a mouth that always says "oh".
// Owned by `shelves`; everybody else only calls it. Under 700 triangles; two meshes for each body color, and the wet eyes are two more that all share.
import {T, turned, slab, tube, ring, warp} from '../../../style/pbr/kit.mjs'

// radius and height of the body, the flat seat first: heavy round belly that sat down cleanly.
const BODY = [[0, 0], [0.038, 0], [0.05, 0.007], [0.058, 0.019], [0.06, 0.034], [0.055, 0.051], [0.046, 0.067], [0.033, 0.082], [0.019, 0.094], [0.009, 0.102]]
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
/** A soft oval patch hugging the body at angle `deg0`, height `y0`, half-width `dw` (deg) and half-height `dh`. */
function patch(deg0, y0, dw, dh, n = 6) {
  const at = (deg, y) => {
    const a = (deg * Math.PI) / 180,
      r = radius(Math.max(0.004, Math.min(0.098, y))) + 0.0009
    return sat(r * Math.sin(a), y, r * Math.cos(a))
  }
  const mid = at(deg0, y0),
    ringPts = Array.from({length: n}, (_, i) => {
      const th = (i / n) * Math.PI * 2
      return at(deg0 + dw * Math.cos(th), y0 + dh * Math.sin(th))
    })
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(ringPts.flatMap((p, i) => [...mid, ...p, ...ringPts[(i + 1) % n]]), 3))
}

/** Puts a Plip into a piece. at: where it sits, high: its height in meters, turn: which way it looks (0 is toward the guest). */
export function plip(s, at, {high = 0.12, turn = 0, color = '#f2b52a', more = {}} = {}) {
  const k = high / 0.12,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    put = (material, g, [x, y, z], look, tilt = [0, 0, 0]) => s.add(material, g, {at: [at[0] + k * (x * cos + z * sin), at[1] + k * y, at[2] + k * (z * cos - x * sin)], turn: [tilt[0], turn + tilt[1], tilt[2]], size: k, ...look, ...more}),
    // glossy soft vinyl drawn to the toy's own size
    soft = {smooth: 40, wear: 0, scale: 0.45},
    skin = {a: color, ...soft},
    dark = {a: '#0d0918', smooth: 70}, // both of the material 'eye', which brings its own window
    pale = {a: '#fdf3dc', smooth: 70},
    worn = {a: '#' + new T.Color(color).lerp(new T.Color('#fff6dc'), 0.25).getHexString(), ...soft, rough: 0.8, coat: 0},
    O = [0, 0, 0]
  put('vinyl', warp(turned(BODY, 12), sat), O, skin)
  // the curl comes up, rolls over to the front and leans a little to one side
  put('vinyl', tube([[0, 0.094, 0], [0, 0.107, -0.004], [0.001, 0.118, 0.001], [0.003, 0.117, 0.013], [0.005, 0.108, 0.017], [0.005, 0.104, 0.011]], t => 0.0128 - 0.0086 * t, {n: 6, steps: 7}), O, skin)
  // subtle vertical mold seam down the back to a small tail
  put('vinyl', tube([0.094, 0.082, 0.067, 0.05, 0.036].map(y => [0, y, -radius(y) * 0.95]), 0.0022, {n: 3, straight: true}), O, skin)
  put('vinyl', slab([[-0.007, 0], [0.007, 0], [0.024, 0.024], [0, 0.013], [-0.024, 0.024]], 0.009, 0.0032), [0, 0.021, -0.048], skin, [-Math.PI / 2 + 0.5, 0, 0])
  for (const e of [-1, 1]) {
    const a = e * 0.5,
      eye = [0.049 * Math.sin(a), 0.056, 0.049 * Math.cos(a)],
      look = [Math.PI / 2 - 0.45, a, 0]
    put('eye', turned([[0.0155, 0], [0.0128, 0.005], [0, 0.0073]], 10), eye, pale, look)
    // the lower lid: a soft roll of the body around the underside of the eye
    put('vinyl', tube([20, 55, 90, 125, 160].map(d => [0.016 * Math.cos((d * Math.PI) / 180), 0.0024, 0.016 * Math.sin((d * Math.PI) / 180)]), t => 0.0018 + 0.0024 * Math.sin(Math.PI * t), {n: 3, straight: true}), eye, skin, look)
    const pupil = [0.0542 * Math.sin(a * 0.93), 0.0598, 0.0542 * Math.cos(a * 0.93)],
      gaze = [Math.PI / 2 - 0.4, a, 0]
    put('eye', turned([[0.0098, 0], [0.0079, 0.0042], [0, 0.0064]], 8), pupil, dark, gaze)
    put('vinyl', slab([[0, -0.008], [0.021, -0.016], [0.034, -0.009], [0.027, -0.002], [0.031, 0.007], [0, 0.009]], 0.009, 0.0032), [e * 0.051, 0.033, e * 0.004], skin, [0, e > 0 ? 0.5 : Math.PI - 0.5, -0.45])
    // slightly rubbed cheek on each side
    put('vinyl', patch(e * 48, 0.043, 13, 0.008, 6), O, worn)
  }
  // paler belly patch on the lower front belly
  put('vinyl', patch(0, 0.021, 34, 0.015, 8), O, worn)
  // the squirt hole
  put('vinyl', ring(0.0062, 0.003, {n: 8, m: 3}), [0, 0.0405, 0.0582], skin)
  put('vinyl', turned([[0.0058, 0], [0, 0.0008]], 8), [0, 0.0405, 0.0584], dark, [Math.PI / 2, 0, 0])
}
