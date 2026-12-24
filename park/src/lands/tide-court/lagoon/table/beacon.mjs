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
  // the keeper: four flat sea-worn stones, each a little smaller, set off and tilted
  const flat = (look, w, h, seed, dx, y, dz, tip, lean) => put(s, look, pebble(w * 0.53, h / 2, w * 0.42, seed, 9), {at: [X + dx, y, Z + dz], turn: [lean, 0.3 * Math.sin(seed), tip]})
  flat('cream', 0.172, 0.09, 21, 0.008, 0.915, 0, 0.07, 0.02)
  flat('red', 0.152, 0.082, 25, -0.008, 0.993, 0.006, -0.09, 0.03)
  flat('cream', 0.122, 0.088, 24, 0.004, 1.07, 0.012, 0.06, 0.04)
  flat('red', 0.102, 0.07, 26, -0.006, 1.14, 0.014, -0.1, -0.02)
  // his face: two dents in the third stone
  for (const e of [-1, 1]) put(s, 'dark', ball(0.012, 1), {at: [X + 0.004 + e * 0.022, 1.072, Z + 0.052], size: [1, 1.25, 0.55]})
  // one arm: a long bent stone from the shoulder that holds the lamp out over the step
  const reach = [[X - 0.052, 1.0, Z + 0.01], [X - 0.11, 1.075, Z + 0.035], [X - 0.116, 1.2, Z + 0.06], [X - 0.14, 1.262, Z + 0.075], [X - 0.18, 1.268, Z + 0.09]]
  put(s, 'rock', tube(reach, t => 0.031 - 0.017 * t, {n: 5, straight: true}))
  put(s, 'cream', pebble(0.03, 0.028, 0.03, 41, 7), {at: [X - 0.052, 1.004, Z + 0.012]})
  // the lantern hangs from it: brass dish and roof, the warm body between four posts
  const [lx, ly, lz] = [X - 0.182, 1.13, Z + 0.092]
  const at = y => ({at: [lx, ly + y, lz]})
  put(s, 'brass', ring(0.012, 0.004, {n: 10, m: 5}), at(0.128))
  put(s, 'brass', turned([[0, 0], [0.028, 0], [0.05, 0.012], [0.05, 0.018], [0, 0.018]], 8), at(0))
  put(s, 'lamp', turned([[0.033, 0], [0.046, 0.018], [0.045, 0.05], [0.03, 0.072]], 8), at(0.018))
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.55,
      [u, v] = [0.047 * Math.cos(a), 0.047 * Math.sin(a)]
    put(s, 'brass', tube([[u, 0, v], [u, 0.072, v]], 0.004, {n: 5, straight: true}), at(0.016))
  }
  put(s, 'brass', turned([[0.052, 0], [0.056, 0.006], [0.022, 0.028], [0, 0.032]], 8), at(0.088))
}
/** A mooring float with a ring, where the cream boat is tied. */
export function float(s, x, z) {
  put(s, 'gloss', turned([[0, -0.03], [0.038, -0.015], [0.055, 0.018], [0.045, 0.05], [0.02, 0.07], [0, 0.073]], 12), {at: [x, WATER, z]})
  put(s, 'linen', ring(0.052, 0.007, {n: 16, m: 5}), {at: [x, WATER + 0.026, z], turn: [Math.PI / 2, 0, 0]})
  put(s, 'brass', ring(0.018, 0.005, {n: 12, m: 5}), {at: [x, WATER + 0.088, z]})
}
