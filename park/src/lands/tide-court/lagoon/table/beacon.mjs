// The Tidekeeper: a small keeper of stacked sea-worn stones who raises a lantern, on his own island with a landing step.
import {T, hull, turned, tube, ball, ring, TAU} from '../../../../style/pbr/kit.mjs'
import {put, rnd, prism, WATER} from './shapes.mjs'

/** A worn pebble: an irregular ball of cut faces. */
export function pebble(rx, ry, rz, seed, n = 8) {
  const r = rnd(seed),
    pts = [[0, ry, 0], [0, -ry, 0]]
  for (const [h, k, turn] of [[-0.62, 0.8, 0], [-0.1, 1, 0.5], [0.5, 0.86, 0]])
    for (let i = 0; i < n; i++) {
      const a = ((i + turn) / n) * TAU,
        w = k * (0.9 + 0.18 * r())
      pts.push([rx * w * Math.cos(a), ry * (h + 0.14 * (r() - 0.5)), rz * w * Math.sin(a)])
    }
  return hull(pts)
}
const X = 0.49,
  Z = -3.72

export function beacon(s) {
  const r = rnd(4)
  // the island: a ring of stones around a flat middle
  put(s, 'rock', pebble(0.21, 0.045, 0.14, 9, 11), {at: [X + 0.03, WATER + 0.018, Z]})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.2,
      k = 0.8 + 0.4 * r()
    put(s, i % 4 === 1 ? 'cream' : 'rock', pebble(0.068 * k, 0.056 * k, 0.054 * k, i + 11, 7), {at: [X + 0.03 + 0.235 * Math.cos(a), WATER + 0.006 + 0.014 * r(), Z + 0.14 * Math.sin(a)], turn: [0, -a, 0.2 * (r() - 0.5)]})
  }
  // the landing step, toward the Plip and the guest
  put(s, 'cream', prism([[0.2, -3.66], [0.31, -3.685], [0.34, -3.57], [0.235, -3.55]], WATER - 0.04, WATER + 0.024, 0.01))
  put(s, 'cream', prism([[0.3, -3.67], [0.39, -3.69], [0.4, -3.6], [0.33, -3.59]], WATER - 0.02, WATER + 0.046, 0.01))
  // the keeper: he leans a little toward the step and lifts the lantern over his head
  const at = (dx, y, dz = 0) => ({at: [X + dx, y, Z + dz]})
  const stack = (look, size, seed, dx, y, dz, tip) => put(s, look, pebble(...size, seed, 8), {at: [X + dx, y, Z + dz], turn: [0.06, seed, tip]})
  for (const e of [-1, 1]) stack('rock', [0.04, 0.03, 0.055], 3 + e, e * 0.047, 0.866, 0.045, 0)
  // belly, chest, head
  stack('red', [0.088, 0.068, 0.078], 21, 0.004, 0.928, 0, 0.1)
  stack('cream', [0.07, 0.048, 0.062], 22, -0.006, 1.02, 0.008, -0.1)
  stack('cream', [0.062, 0.05, 0.055], 24, 0.002, 1.098, 0.026, 0.05)
  for (const e of [-1, 1]) {
    put(s, 'wet', ball(0.0135, 1), at(e * 0.023, 1.102, 0.075))
    put(s, 'cream', ball(0.0045, 0), at(e * 0.019, 1.108, 0.088))
  }
  // a small cape of old red paint and the flat hat stone
  put(s, 'red', turned([[0.08, 0], [0.076, 0.02], [0.044, 0.048], [0.02, 0.052]], 9), at(-0.003, 1.024, 0.008))
  stack('red', [0.072, 0.022, 0.064], 26, 0, 1.146, 0.02, 0.08)
  // arms: two long stones each, from the shoulders up to the dish
  for (const e of [-1, 1]) {
    put(s, 'rock', tube([[e * 0.058, 1.035, 0.008], [e * 0.108, 1.085, 0.018], [e * 0.112, 1.11, 0.022]], t => 0.022 + 0.005 * Math.sin(t * Math.PI), {n: 7}), at(0, 0))
    put(s, 'rock', tube([[e * 0.112, 1.11, 0.022], [e * 0.094, 1.165, 0.03], [e * 0.042, 1.196, 0.034]], t => 0.021 - 0.005 * t, {n: 7}), at(0, 0))
    put(s, 'cream', pebble(0.027, 0.025, 0.025, 40 + e, 6), at(e * 0.112, 1.11, 0.022))
    put(s, 'cream', pebble(0.022, 0.018, 0.02, 44 + e, 6), at(e * 0.042, 1.196, 0.034))
  }
  // the lantern: a brass dish, four posts, a red roof and a knob
  const lz = 0.03,
    y = 1.2
  put(s, 'brass', turned([[0, 0], [0.03, 0], [0.056, 0.014], [0.056, 0.022], [0, 0.022]], 8), at(0, y, lz))
  put(s, 'lamp', turned([[0.03, 0], [0.038, 0.018], [0.036, 0.055], [0.022, 0.068]], 8), at(0, y + 0.022, lz))
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.55
    put(s, 'brass', tube([[0.045 * Math.cos(a), 0, 0.045 * Math.sin(a)], [0.045 * Math.cos(a), 0.072, 0.045 * Math.sin(a)]], 0.0055, {n: 5, straight: true}), at(0, y + 0.02, lz))
  }
  put(s, 'red', turned([[0.052, 0], [0.068, 0.006], [0.064, 0.016], [0.024, 0.046], [0, 0.05]], 8), at(0, y + 0.09, lz))
  put(s, 'brass', ball(0.012, 1), at(0, y + 0.148, lz))
  put(s, 'brass', ring(0.012, 0.0035, {n: 10, m: 5}), at(0, y + 0.168, lz))
}
/** A mooring float with a ring, where the cream boat is tied. */
export function float(s, x, z) {
  put(s, 'gloss', turned([[0, -0.03], [0.038, -0.015], [0.055, 0.018], [0.045, 0.05], [0.02, 0.07], [0, 0.073]], 12), {at: [x, WATER, z]})
  put(s, 'linen', ring(0.052, 0.007, {n: 16, m: 5}), {at: [x, WATER + 0.026, z], turn: [Math.PI / 2, 0, 0]})
  put(s, 'brass', ring(0.018, 0.005, {n: 12, m: 5}), {at: [x, WATER + 0.088, z]})
}
