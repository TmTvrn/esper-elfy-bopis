// The window front of the Star Post: piers of plum plaster, green window frames with the evening behind them, and wall lanterns.
import {Set3, T, block, slab, turned, tube, hull, ring, PI} from '../../../style/pbr/kit.mjs'
import {PLUM as PINK, GOLD, DARK_GOLD, TIMBER, CARTON} from './looks.mjs'
import {lantern} from './lanterns.mjs'
import {night} from './night.mjs'
import {west} from './west.mjs'
import {clocks} from './clocks.mjs'
export const ready = true
export const PIERS = [-3.4, 1.1, 5.6, 10, 14.65, 19.05] // middle of each pier
export const BAYS = [[-5.9, -3.76], [-3.04, 0.74], [1.46, 5.24], [5.96, 9.64], [15.01, 18.69], [19.41, 22.4]] // windows from x to x
const PLUM = {...PINK, a: '#4e424e', b: '#201a24', c: '#62545e', scale: 0.45},
  FRAME = {a: '#2b3d40', b: '#121a1c', c: '#1d2c30', rough: 0.34, wear: 0.14}, // green paint, nearly black in the evening
  box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
  BACK = [0, PI, 0] // a slab that looks into the room
/** The six openings of a window: three lights, a bar at y 2.9, the outer upper corners round. */
function lights(a, b, grow = 0) {
  const post = 0.07,
    w = (b - a - 4 * post) / 3,
    out = []
  for (let i = 0; i < 3; i++) {
    const x0 = a + post + i * (w + post) - grow,
      x1 = x0 + w + 2 * grow
    out.push(box(x0, 0.965 - grow, x1, 2.86 + grow))
    const y0 = 2.94 - grow,
      y1 = 3.88 + grow,
      R = 0.36,
      arc = (cx, from) => Array.from({length: 7}, (_, k) => [cx + R * Math.cos(from + (k * PI) / 12), y1 - R + R * Math.sin(from + (k * PI) / 12)])
    out.push([[x0, y0], [x1, y0], ...(i === 2 ? arc(x1 - R, 0) : [[x1, y1]]), ...(i === 0 ? arc(x0 + R, PI / 2) : [[x0, y1]])])
  }
  return out
}
/** An eight-pointed star with a ridge on every ray, looking toward -z. */
export function sparkle(r, high = r * 0.25, waist = 0.24, rays = [1, 0.6]) {
  const n = 8,
    pos = [],
    at = (k, q) => [q * Math.sin(k), q * Math.cos(k), 0]
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI,
      tip = at(a, r * rays[i % rays.length]),
      l = at(a - PI / n, r * waist),
      t = at(a + PI / n, r * waist)
    pos.push(0, 0, -high, ...l, ...tip, 0, 0, -high, ...tip, ...t)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

export function build() {
  const s = new Set3('walls'),
    SHADE = {...PLUM, a: '#463a46', b: '#1c1620', c: '#54464e'},
    panes = []
  // ---- piers
  for (const x of PIERS) {
    s.add('stone', block(0.68, 4.42, 0.5, 0.03), {at: [x, 2.21, 9.86], ...SHADE})
    s.add('stone', slab(box(-0.36, 0.28, 0.36, 4.24), 0.04, 0.014, {holes: [box(-0.255, 0.46, 0.255, 4.08)]}), {at: [x, 0, 9.62], turn: BACK, ...PLUM})
    for (const e of [-1, 1]) s.add('stone', block(0.05, 3.96, 0.46, 0.014), {at: [x + e * 0.336, 2.26, 9.85], ...PLUM})
    s.add('stone', block(0.84, 0.2, 0.58, 0.03), {at: [x, 0.1, 9.82], ...PLUM})
    s.add('stone', block(0.79, 0.11, 0.54, 0.035), {at: [x, 0.25, 9.82], ...PLUM})
    s.add('stone', block(0.78, 0.07, 0.55, 0.02), {at: [x, 4.27, 9.83], ...PLUM})
    s.add('stone', block(0.85, 0.08, 0.6, 0.025), {at: [x, 4.345, 9.81], ...PLUM})
    s.add('brass', block(0.75, 0.02, 0.52, 0.006), {at: [x, 4.222, 9.83], ...DARK_GOLD})
    s.add('brass', block(0.75, 0.016, 0.52, 0.005), {at: [x, 0.318, 9.83], ...DARK_GOLD})
    // the lantern on its arm
    const y = 3.45
    s.add('brass', turned([[0, 0.035], [0.05, 0.03], [0.085, 0.015], [0.095, 0]], 16), {at: [x, y + 0.36, 9.585], turn: [-PI / 2, 0, 0], ...GOLD, smooth: 60})
    s.add('brass', tube([[x, y + 0.36, 9.58], [x, y + 0.43, 9.5], [x, y + 0.5, 9.43], [x, y + 0.57, 9.4], [x, y + 0.545, 9.35]], t => 0.02 - 0.006 * t, {n: 7, steps: 12}), {...GOLD, smooth: 60})
    s.add('brass', tube([[x, y + 0.27, 9.58], [x, y + 0.29, 9.5], [x, y + 0.36, 9.44], [x, y + 0.43, 9.46], [x, y + 0.41, 9.5]], t => 0.013 - 0.006 * t, {n: 6, steps: 14}), {...DARK_GOLD, smooth: 60})
    lantern(s, [x, y - 0.1, 9.395], 0.92, {turn: PI / 6})
    s.add('brass', turned([[0, 0.025], [0.022, 0.02], [0.03, 0]], 8), {at: [x, y - 0.33, 9.585], turn: [-PI / 2, 0, 0], ...GOLD, smooth: 60})
    s.add('brass', tube([[x, y - 0.33, 9.58], [x, y - 0.35, 9.5], [x, y - 0.31, 9.44]], 0.012, {n: 6, steps: 6}), {...DARK_GOLD, smooth: 60})
  }
  // ---- windows
  for (const [a, b] of BAYS) {
    const m = (a + b) / 2,
      w = b - a
    s.add('stone', block(w + 0.06, 0.88, 0.3, 0.01), {at: [m, 0.43, 9.95], ...SHADE})
    s.add('stone', block(w + 0.06, 0.52, 0.3, 0.01), {at: [m, 4.2, 9.95], ...PLUM})
    // under the window: green rails and raised fields
    const n = w > 3 ? 3 : 2,
      f = (w - 0.09 * (n + 1)) / n,
      fields = Array.from({length: n}, (_, i) => a + 0.09 + i * (f + 0.09)),
      flip = o => o.map(([x, y]) => [2 * m - x, y])
    s.add('enamel', slab(flip(box(a, 0.02, b, 0.83)), 0.045, 0.012, {holes: fields.map(x => flip(box(x, 0.2, x + f, 0.74)))}), {at: [2 * m, 0, 9.8], turn: BACK, ...FRAME})
    for (const x of fields) {
      s.add('stone', block(f - 0.1, 0.44, 0.04, 0.018), {at: [x + f / 2, 0.47, 9.79], ...PLUM})
      s.add('brass', sparkle(0.05, 0.012), {at: [x + f / 2, 0.47, 9.769], ...GOLD})
    }
    s.add('stone', block(w, 0.1, 0.06, 0.02), {at: [m, 0.06, 9.74], ...PLUM})
    s.add('enamel', block(w - 0.03, 0.06, 0.28, 0.018), {at: [m, 0.87, 9.79], ...FRAME})
    s.add('brass', block(w - 0.05, 0.014, 0.03, 0.004), {at: [m, 0.832, 9.665], ...DARK_GOLD})
    s.add('enamel', slab(flip(box(a, 0.9, b, 3.96)), 0.17, 0.014, {holes: lights(a, b).map(flip)}), {at: [2 * m, 0, 10.05], turn: BACK, ...FRAME})
    s.add('enamel', slab(flip(box(a + 0.03, 0.93, b - 0.03, 3.93)), 0.09, 0.006, {holes: lights(a, b, -0.018).map(flip)}), {at: [2 * m, 0, 10.01], turn: BACK, ...FRAME, a: '#1c2a2e'})
    const third = (w - 0.07) / 3
    for (let i = 1; i < 3; i++) s.add('brass', sparkle(0.052, 0.014, 0.34), {at: [a + 0.035 + i * third, 2.9, 9.879], ...GOLD})
    for (const x of [a + 0.035, b - 0.035]) for (const y of [0.99, 2.9, 3.85]) s.add('brass', turned([[0.015, 0], [0.011, 0.008], [0, 0.011]], 8), {at: [x, y, 9.881], turn: [-PI / 2, 0, 0], ...DARK_GOLD})
    // the wall over it: two copper lines that stop short of each other, and brackets under the beam
    const cut = m - 0.18 * w
    for (const [p, q, y] of [[a + 0.08, cut - 0.05, 4.33], [cut + 0.05, b - 0.08, 4.33], [a + 0.08, b - 0.08, 4.045]]) s.add('brass', block(q - p, 0.016, 0.014, 0.004), {at: [(p + q) / 2, y, 9.796], ...DARK_GOLD})
    for (let i = 1; i <= 2; i++) {
      const x = a + (i * w) / 3
      s.add('wood', slab([[0, 0], [0.05, 0.01], [0.07, 0.09], [0.13, 0.17], [0.17, 0.19], [0.17, 0.25], [0, 0.25]], 0.1, 0.012), {at: [x + 0.05, 4.16, 9.8], turn: [0, PI / 2, 0], ...TIMBER, along: 'y'})
    }
    const g = new T.PlaneGeometry(w - 0.08, 3.04)
    g.rotateY(PI)
    g.translate(m, 2.42, 9.965)
    panes.push(g)
  }
  s.own(night(panes.reduce((all, g) => {
    const P = g.toNonIndexed().attributes.position.array
    all.setAttribute('position', new T.Float32BufferAttribute([...(all.attributes.position?.array ?? []), ...P], 3))
    return all
  }, new T.BufferGeometry())))

  // ---- over the doors
  s.add('stone', block(3.95, 1.85, 0.3, 0.02), {at: [12.33, 3.66, 9.95], ...SHADE})
  s.add('stone', slab(box(-1.96, 2.75, 1.96, 4.42), 0.045, 0.014, {holes: [box(-1.84, 2.87, 1.84, 4.27)]}), {at: [12.33, 0, 9.81], turn: BACK, ...PLUM})
  const sun = [12.33, 3.58, 9.79]
  for (let i = 0; i < 24; i++) {
    const long = i % 3 ? (i % 3 === 1 ? 0.56 : 0.5) : 0.72,
      a = (i / 24) * 2 * PI + (i % 3 === 1 ? 0.03 : i % 3 === 2 ? -0.03 : 0)
    if (Math.cos(a) * long < -0.68) continue
    s.add('brass', hull([[-0.012, 0.26, 0], [0.012, 0.26, 0], [-0.03, long * 0.86, 0], [0.03, long * 0.86, 0], [0, long, 0], [0, 0.26, -0.02], [0, long * 0.86, -0.035]]), {at: sun, turn: [0, 0, a], ...(i % 3 ? DARK_GOLD : GOLD)})
  }
  s.add('brass', ring(0.24, 0.018, {n: 32, m: 6}), {at: sun, ...GOLD, smooth: 60})
  s.add('brass', sparkle(0.23, 0.07, 0.4, [1, 0.72]), {at: [sun[0], sun[1], sun[2] - 0.005], ...GOLD})

  // ---- the beam that carries the ceiling
  s.add('wood', block(28.32, 0.17, 0.26, 0.028), {at: [8.27, 4.495, 9.72], ...TIMBER, along: 'x'})
  s.add('brass', block(28.3, 0.022, 0.03, 0.006), {at: [8.27, 4.4, 9.62], ...GOLD})
  // a slot for letters in the second pier and in the last one, and a letter that did not quite go in
  for (const [x, letter] of [[5.6, 1], [-3.4, 0], [14.65, 1]]) {
    s.add('brass', slab(box(-0.17, -0.075, 0.17, 0.075), 0.022, 0.008, {holes: [box(-0.125, -0.018, 0.125, 0.018)]}), {at: [x, 1.42, 9.625], turn: BACK, ...GOLD})
    s.add('brass', block(0.29, 0.05, 0.012, 0.005), {at: [x, 1.462, 9.592], turn: [0.7, 0, 0], ...GOLD})
    for (const e of [-1, 1]) s.add('brass', turned([[0.012, 0], [0.009, 0.007], [0, 0.009]], 8), {at: [x + e * 0.148, 1.42, 9.603], turn: [-PI / 2, 0, 0], ...DARK_GOLD})
    if (letter) s.add('paper', block(0.2, 0.012, 0.13, 0.003), {at: [x + 0.012, 1.417, 9.565], turn: [0.16, 0.09, 0.05], ...CARTON, a: '#ecd8b0', c: '#fff4dc'})
  }
  west(s, {PLUM, SHADE, FRAME})
  clocks(s, {FRAME: {...FRAME, smooth: 60}, CREAM: {a: '#d8c8ae', b: '#7c6450', c: '#bfa684', rough: 0.4, wear: 0.4, smooth: 60}})
  return {group: s.finish()}
}
