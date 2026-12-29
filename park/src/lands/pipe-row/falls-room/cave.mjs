// The cave around the hall: strata of broken rock that all lean the same way, stone teeth, wet seams, old conduit and the goo that gets in everywhere.
import {Set3} from '../../../style/pbr/kit.mjs'
import {ROCK, ROCK_NEAR, ROCK_PALE, ROCK_DEEP, CABLE, GOO, GOLD, DARK_IRON, COPPER} from './looks.mjs'
import {T, V, PI, dice, boulder, tooth, drip, sagging, smear, tube, ring, turned, rounded, ball} from './parts.mjs'
import {melt} from './sculpt.mjs'
export const ready = true
const rnd = (i, j) => Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1
/** A broken rock face: a grid from corner o along u and v (meters), every point pushed out by up to `deep` along the side u x v. */
export function rockface(o, u, v, n, m, deep, seed = 0) {
  const O = V(o), U = V(u), W = V(v), N = U.clone().cross(W).normalize(), pos = []
  const at = (i, j) => {
    const edge = i === 0 || j === 0 || i === n || j === m,
      a = edge ? 0 : (rnd(i + seed, j) - 0.5) * 0.7, b = edge ? 0 : (rnd(j + seed, i + 9) - 0.5) * 0.7
    return O.clone().addScaledVector(U, (i + a) / n).addScaledVector(W, (j + b) / m).addScaledVector(N, deep * rnd(i * 3 + seed, j * 5 + 2)).toArray()
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
    if (rnd(i, j + seed) > 0.5) pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    else pos.push(...a, ...b, ...d, ...b, ...c, ...d)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export function build() {
  const s = new Set3('cave'), r = (...a) => s.add('crag', rockface(...a), a[0][1] > 5 && a[0][1] < 5.2 || a[0][1] > 9 ? ROCK_DEEP : ROCK), d = dice(5)
  // the skin that closes everything, behind the slabs
  r([-7.55, 0, 0.4], [0, 0, -16.9], [0, 5.3, 0], 15, 5, 0.28, 1) // west wall
  r([4.24, 3.4, -16.5], [0, 0, 16.9], [0, 1.9, 0], 15, 2, 0.06, 2) // east wall, above the fixtures, flat for the signs
  r([-7.55, 5.28, 0.4], [0, 0, -16.9], [3.3, 0, 0], 15, 3, 0.12, 3) // under the west shoulder
  r([1.1, 5.28, 0.4], [0, 0, -16.9], [3.2, 0, 0], 15, 3, 0.12, 4) // under the east shoulder
  r([-4.3, 5.1, 0.4], [0, 0, -16.9], [0, 5.6, 0], 14, 5, 0.35, 5) // slot, west side
  r([1.15, 5.1, -16.5], [0, 0, 16.9], [0, 5.6, 0], 14, 5, 0.35, 6) // slot, east side
  r([-4.3, 10.6, 0.4], [0, 0, -16.9], [5.5, 0, 0], 12, 4, 0.4, 7) // slot, lid
  r([-4.4, 5.0, -16.45], [5.7, 0, 0], [0, 5.6, 0], 5, 5, 0.3, 8) // slot, far end over the gate

  // behind the lip on both sides, where shoulder and slot meet: seen steeply from below, a gap would show the floor above
  r([-4.44, 5.0, 0.4], [0, 0, -16.9], [0, 1.7, 0], 10, 2, 0.05, 9)
  r([1.36, 5.0, -16.5], [0, 0, 16.9], [0, 1.7, 0], 10, 2, 0.05, 10)

  // slabs: at, size, turn. Every one leans to the same side, as layers of rock do
  let n = 0
  const slabs = (list, k = 0) => { for (let [at, size, turn = [0, 0, 0]] of list) {
    if (at[1] > 5.05 && at[1] < 5.35 && at[0] < -3.9 && at[0] > -6.7 && at[2] < -2.9 && at[2] > -5.9) (at = [at[0], 5.36, at[2]]), (size = [size[0], 0.2, size[2]]), (turn = [0, turn[1], 0]) // room for the monster's crown
    s.add('crag', boulder(...size, 40 + ++n), {at, turn, ...(at[1] < 5.5 && at[0] < -4.2 && at[2] > -6.5 ? ROCK_NEAR : at[1] > 5.5 || (at[2] < -9 && at[0] > -4) ? ROCK_DEEP : k || n % 5 === 0 ? ROCK_PALE : ROCK)})
  } }
  const row = (from, to, count, size, turn, wobble = 0.12, k) => {
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count + d(-0.25, 0.25) / count, q = d(0.72, 1.28)
      slabs([[from.map((v, j) => v + (to[j] - v) * t + d(-wobble, wobble)), size.map(v => v * q * d(0.82, 1.18)), turn.map(v => v + d(-0.16, 0.16))]], k)
    }
  }
  // west wall in three layers, tall slabs that lean toward the way in
  row([-7.35, 4.35, -0.6], [-7.35, 4.35, -16.2], 13, [0.8, 2.3, 1.25], [0.45, 0, 0.1])
  row([-7.42, 2.7, -0.4], [-7.42, 2.7, -8.6], 7, [0.75, 2.2, 1.3], [0.5, 0, -0.06])
  row([-7.42, 2.6, -9.6], [-7.42, 2.6, -16.0], 5, [0.6, 2.0, 1.4], [0.4, 0, 0])
  // under the west shoulder: broad plates that hang over each other, down to y 4.85
  row([-6.9, 5.16, -0.5], [-6.9, 5.16, -9.4], 8, [1.5, 0.5, 1.5], [0.18, 0.3, 0.2], 0.08)
  row([-5.7, 5.18, -0.9], [-5.7, 5.2, -15.6], 12, [1.35, 0.42, 1.6], [0.16, 0.5, 0.12], 0.08)
  row([-4.75, 5.2, -0.4], [-4.75, 5.2, -15.9], 13, [1.05, 0.55, 1.5], [0.14, 0.2, -0.16], 0.07)
  // the lip of the slot and its two sides, up into the dark
  row([-4.25, 5.75, -0.6], [-4.25, 5.75, -16], 11, [0.75, 1.3, 1.7], [0.5, 0, 0.12])
  row([-4.15, 7.4, -1.2], [-4.15, 7.5, -15.6], 8, [0.9, 2.1, 2.1], [0.55, 0, 0.1])
  row([-4.05, 9.3, -1.2], [-4.05, 9.3, -15.6], 6, [1.0, 2.2, 2.6], [0.5, 0, 0.16])
  row([1.15, 5.7, -5.6], [1.15, 5.7, -16], 8, [0.6, 1.2, 1.6], [0.5, 0, -0.14], 0.08)
  row([1.15, 7.4, -1.2], [1.1, 7.5, -15.6], 8, [0.9, 2.1, 2.1], [0.55, 0, -0.1])
  row([1.0, 9.3, -1.2], [1.0, 9.3, -15.6], 6, [1.0, 2.2, 2.6], [0.5, 0, -0.14])
  // the end over the gate, stepping back as it climbs
  row([-4.2, 5.7, -16.3], [1.1, 5.7, -16.3], 5, [1.35, 1.5, 0.7], [0.1, 0, 0.5])
  row([-4.0, 7.3, -16.2], [1.0, 7.3, -16.2], 4, [1.6, 2.1, 0.9], [0.1, 0, 0.45])
  row([-3.8, 9.1, -16.1], [0.9, 9.1, -16.1], 4, [1.7, 2.2, 1.1], [0.1, 0, 0.5])
  row([-3.9, 10.45, -1], [-3.9, 10.45, -15], 6, [1.7, 0.7, 2.2], [0, 0.3, 0.2])
  row([0.6, 10.45, -1], [0.6, 10.45, -15], 6, [1.7, 0.7, 2.2], [0, 0.3, -0.2])
  // under the east shoulder and along the top of the east wall, clear of the signs below 4.6
  row([3.75, 5.2, -0.8], [3.75, 5.2, -16], 10, [1.2, 0.5, 1.6], [0.1, 0.4, -0.2], 0.08)
  row([2.7, 5.24, -5.2], [2.7, 5.24, -16], 8, [1.3, 0.36, 1.5], [0.1, 0.2, 0.1], 0.08)
  row([1.7, 5.22, -5.8], [1.7, 5.22, -16], 8, [1.0, 0.45, 1.4], [0.12, 0.5, 0.16], 0.07)
  // stone teeth where water has dripped for a long time
  const teeth = [[-6.9, 5.0, -2.5, 0.22, 0.75], [-6.55, 5.0, -2.25, 0.14, 0.42], [-7.1, 4.9, -3.35, 0.2, 0.9], [-4.45, 5.1, -2.2, 0.17, 0.5], [-4.75, 5.0, -8.9, 0.2, 0.7], [-5.1, 5.0, -9.3, 0.13, 0.4], [1.25, 5.3, -7.6, 0.17, 0.6], [1.5, 5.1, -8.05, 0.11, 0.35], [1.3, 5.2, -10.4, 0.2, 0.75], [3.95, 5.0, -7.7, 0.18, 0.6], [3.7, 5.05, -8.1, 0.12, 0.4], [-1.9, 10.6, -12.6, 0.55, 2.2], [-0.9, 10.6, -13.4, 0.4, 1.5], [-2.8, 10.6, -10.5, 0.46, 1.8]]
  teeth.forEach(([x, y, z, a, l], i) => s.add('crag', tooth(a, l, 70 + i), {at: [x, y, z], ...(i % 3 ? ROCK : ROCK_PALE)}))

  // everything here stands on the lines of sight of the picture, a tenth nearer than the roof, so that no slab hides it
  const K = 0.9, near = p => [p[0] * K, 1.6 + (p[1] - 1.6) * K, p[2] * K]
  // old conduit in loops from iron hooks, just over the head of the monster
  const cable = (p, q = 0.026) => s.add('brass', tube(p.map(near), t => q * (1 + 0.13 * Math.sign(Math.sin(t * 260))), {n: 6, steps: 84}), {...CABLE, along: 'uv', smooth: 30})
  cable([[-7.3, 5.35, -3.2], [-6.42, 5.2, -3.4], [-6.25, 4.98, -3.42], [-5.99, 4.86, -3.42], [-5.7, 4.92, -3.4], [-5.42, 5.12, -3.4], [-5.35, 5.35, -3.4]])
  cable([[-5.72, 5.4, -3.4], [-5.62, 5.2, -3.4], [-5.35, 4.98, -3.38], [-4.92, 4.88, -3.36], [-4.55, 4.93, -3.34], [-4.34, 5.12, -3.34], [-4.25, 5.4, -3.4]], 0.032)
  for (const [x, z] of [[-6.42, -3.4], [-5.36, -3.4], [-5.68, -3.4], [-4.31, -3.34]].map(p => p.map(v => v * K))) {
    s.add('steel', tube(rounded([[x, 5.4, z], [x, 4.84, z], [x + 0.07, 4.76, z], [x + 0.1, 4.88, z]], 0.05), 0.014, {n: 6, straight: true}), {...DARK_IRON, smooth: 40})
    s.add('brass', turned([[0, 0], [0.06, 0], [0.055, -0.03], [0, -0.03]].reverse(), 8), {at: [x, 5.0, z], ...COPPER, smooth: 40})
  }
  // more of it far back over the walkway, from wall to wall under the beams
  for (const [a, b, sag, q] of [[[-4.0, 5.3, -9.7], [-0.6, 5.0, -9.8], 0.62, 0.024], [[-0.6, 5.0, -9.8], [1.2, 5.3, -10.4], 0.42, 0.022], [[-4.0, 5.35, -12.4], [1.2, 5.5, -12.6], 0.85, 0.028]])
    s.add('brass', tube(Array.from({length: 9}, (_, i) => [0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / 8 - (k === 1 ? sag * Math.sin((i / 8) * PI) : 0))), q, {n: 6, steps: 26}), {...CABLE, along: 'uv', smooth: 40})
  for (const p of [[-0.6, 5.0, -9.8]]) s.add('brass', ring(0.055, 0.016, {n: 10, m: 6}), {at: p, ...GOLD, smooth: 40})

  // goo that finds every crack. The long runs hang where the picture has them
  const goo = (g, o) => s.add('ooze', g, {...GOO, ...o})
  for (const [x, y, z, l, q] of [[-6.4, 5.2, -3.42, 0.62, 0.05], [-6.5, 5.2, -3.36, 0.32, 0.032], [-5.98, 4.87, -3.42, 0.42, 0.045], [-5.84, 4.9, -3.42, 0.17, 0.026]]) goo(drip(l, q, {n: 9, wide: 2.4}), {at: near([x, y, z])})
  for (const [x, y, z, l, q] of [[-3.9, 5.75, -4.0, 0.72, 0.045], [-3.78, 5.72, -4.02, 0.36, 0.03], [-5.02, 5.06, -2.95, 0.34, 0.036], [-1.7, 4.77, -9.8, 0.42, 0.04], [-2.6, 4.72, -9.75, 0.3, 0.034], [0.35, 4.72, -10.1, 0.36, 0.036], [-1.4, 4.62, -12.5, 0.45, 0.05], [0.1, 4.75, -12.55, 0.3, 0.04], [1.32, 5.05, -8.6, 0.55, 0.045], [2.3, 5.08, -7.2, 0.36, 0.036], [3.62, 4.98, -6.9, 0.5, 0.042], [-4.5, 5.0, -8.2, 0.6, 0.05]])
    goo(drip(l, q, {n: 8, wide: 1.9}), {at: [x, y, z]})
  goo(sagging(near([-6.44, 5.2, -3.42]), near([-5.95, 4.88, -3.43]), 0.03, 0.05, {thin: 0.7}))
  goo(melt([ // a tongue that hangs over the conduit from hook to hook, thick only where it gathers
    [[-6.02, 4.9, -3.42, 0.026], [-5.92, 4.85, -3.42, 0.05], [-5.8, 4.86, -3.42, 0.04], [-5.62, 4.93, -3.42, 0.024], [-5.45, 5.06, -3.42, 0.024], [-5.36, 5.2, -3.42, 0.044]],
    [[-5.93, 4.86, -3.42, 0.05], [-5.93, 4.72, -3.42, 0.026], [-5.93, 4.62, -3.42, 0.018]],
    [[-5.36, 5.2, -3.42, 0.044], [-5.38, 5.04, -3.42, 0.018], [-5.38, 4.92, -3.42, 0.03]],
  ].map(q => q.map(([x, y, z, r]) => [near([x, y, z]), r])), {cell: 0.022, blend: 0.03}))
  // the wide skin of goo behind the crown, held between two slabs
  goo(smear(1.5, 1.5, 0.12, 4, {gap: 0.42, drop: 0.05}), {at: [-5.35, 5.26, -5.0], turn: [-0.1, 0.2, 0], side: 'both'})
  // wet seams down the walls
  for (const [x, y, z, w, l, seed, turn] of [[-7.0, 4.75, -1.9, 0.6, 1.3, 3, PI / 2], [-7.02, 4.9, -9.2, 0.9, 1.7, 6, PI / 2], [1.0, 6.2, -9.1, 0.8, 1.5, 7, -PI / 2], [-3.72, 6.6, -7.4, 0.9, 1.6, 8, PI / 2]])
    goo(smear(w, l, 0.07, seed, {gap: 0.3, drop: 0.05}), {at: [x, y, z], turn: [0, turn, 0], side: 'both'})
  // two drops that swell, let go and fall into the tank
  const falling = [[-5.38, 4.165, -3.08, 2.4, 0], [-5.76, 4.27, -3.08, 2.5, 0.55]].map(([x, y, z, deep, late], i) => {
    const p = s.part('cave drop ' + i, [x, y, z])
    s.add('ooze', warp1(ball(0.032, 2)), {into: p.name, ...GOO})
    return [p, y, deep, late]
  })
  return {
    group: s.finish(),
    tick: t => {
      for (const [p, y, deep, late] of falling) {
        const k = (t / 7 + late) % 1, f = Math.max(0, (k - 0.8) / 0.2)
        p.scale.setScalar(t === 0 ? 1 : Math.min(1, k * 1.6))
        p.position.y = y - deep * f * f
      }
    },
  }
}
const warp1 = g => (g.scale(1, 1.25, 1), g)
