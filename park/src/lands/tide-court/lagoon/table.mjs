// The water table: boards, a worn rim with two lips where the water runs over, carved waves and a fan of water, four sailboats,
// the Tidekeeper on his island, and what stands by its foot. Looks and small shapes are in table/.
import {Set3, T, block, turned, slab, tube, ball, TAU, PI} from '../../../style/pbr/kit.mjs'
import {plip} from './plip.mjs'
import {BACK, WATER, LOOK, put, rnd, prism, ribbon, circle, quad, skin} from './table/shapes.mjs'
import {boat} from './table/boats.mjs'
import {beacon, float, pebble} from './table/beacon.mjs'
import {bucket, net, handle, towel} from './table/things.mjs'

export const ready = true

const X0 = -1.3,
  X1 = 1.83,
  FRONT = -3.2,
  FACE = -3.3, // front of the boards
  PF = -3.243, // front of the corner posts
  BF = BACK + 0.04,
  POSTS = [-1.085, 1.615]

function body(s) {
  const r = rnd(2)
  // front and back boards, on the same grid as the paint so that every board has its own tone
  const run = (from, to, make) => {
    for (let a = from; a < to - 0.01; ) {
      let b = Math.min(to, -0.02 + 0.14 * (Math.floor((a + 0.02) / 0.14 + 1e-6) + 1))
      if (to - b < 0.04) b = to
      if (b - a > 0.02) make((a + b) / 2, b - a - 0.004)
      a = b
    }
  }
  // neighbors come from the same pot of paint in twos and threes
  const tones = ['teal', 'teal', 'teal', 'teal2', 'teal2', 'teal3', 'teal3', 'teal', 'teal', 'teal2', 'teal2', 'teal2', 'teal3', 'teal3', 'teal', 'teal', 'teal', 'teal3', 'teal3', 'teal2', 'teal2', 'teal']
  let n = 0
  run(-1.23, 1.75, (x, w) => {
    const tone = tones[n++ % tones.length]
    put(s, tone, block(w, 0.75, 0.05, 0.006), {at: [x, 0.385, FACE - 0.025 - 0.003 * r()]})
    put(s, tone, block(w, 0.75, 0.05, 0.006), {at: [x, 0.385, BF + 0.025]})
  })
  run(BF + 0.05, FACE - 0.05, (z, w) => {
    for (const x of [-1.205, 1.725]) put(s, tones[n++ % tones.length], block(0.05, 0.75, w, 0.006), {at: [x, 0.385, z]})
  })
  // corner posts, two boards each, with moss higher up their feet
  for (const [i, px] of POSTS.entries())
    for (const pz of [PF - 0.05, BF + 0.06]) {
      for (const e of [-1, 1]) put(s, e * (i ? 1 : -1) > 0 ? 'teal' : 'teal3', block(0.144, 0.755, 0.1, 0.01), {at: [px + e * 0.0728, 0.3825, pz]})
      put(s, 'foot', block(0.296, 0.2, 0.108, 0.005), {at: [px, 0.1, pz]})
    }
  // the foot: no molding, only damp boards with moss on them
  for (const [w, x, z, d] of [[2.42, 0.265, FACE - 0.001, 0.008], [2.98, 0.26, BF + 0.001, 0.008]]) put(s, 'foot', block(w, 0.16, d, 0.002), {at: [x, 0.08, z]})
  for (const x of [-1.228, 1.748]) put(s, 'foot', block(0.008, 0.16, 0.76, 0.002), {at: [x, 0.08, -3.71]})
  // clumps in groups along the upper edge of the foot and in the corners by the posts
  const q = rnd(7),
    clump = (x, y, z, w) => put(s, 'tuft', pebble(w / 2, w * (0.26 + 0.18 * q()), Math.min(0.026, w * 0.45), Math.floor(q() * 999), 6), {at: [x, y, z], turn: [0, 0, 0.5 * (q() - 0.5)]})
  for (const [x, n_] of [[-0.9, 9], [-0.62, 6], [-0.18, 7], [0.22, 5], [0.72, 8], [1.12, 6], [1.43, 9]])
    for (let i = 0; i < n_; i++) {
      const w = 0.02 + 0.05 * q() ** 2,
        cx = Math.max(-0.91, Math.min(1.44, x + 0.17 * (q() - 0.5)))
      clump(cx, 0.13 + 0.045 * q(), FACE + 0.008, w)
    }
  for (const [x, z] of [[-0.93, FACE + 0.012], [1.455, FACE + 0.012], [-1.085, PF + 0.004], [1.615, PF + 0.004]])
    for (let i = 0; i < 6; i++) clump(x + (Math.abs(z - PF) < 0.02 ? 0.24 : 0.04) * (q() - 0.5), 0.02 + 0.03 * i * q(), z, 0.03 + 0.04 * q())
  // where the paint has given up: one worn band with a ragged edge over the foot
  const edge = Array.from({length: 61}, (_, i) => [-0.94 + (2.41 * i) / 60, 0.2 + 0.022 * Math.sin(i * 0.23) + 0.012 * Math.sin(i * 0.71 + 2) + 0.02 * (q() - 0.5)])
  put(s, 'pale', slab([...edge, [1.47, 0.145], [0.6, 0.152], [-0.2, 0.14], [-0.94, 0.15]], 0.003, 0), {at: [0, 0, FACE - 0.001]})
  put(s, 'teal3', block(2.9, 0.04, 0.72, 0.006), {at: [0.265, 0.6, -3.71]})
}

function rim(s) {
  const W = 0.105,
    [y0, y1] = [0.758, 0.83],
    [zi, bi] = [FRONT - W, BACK + W]
  // the front beam is one length: two worn dips where the water goes, a notch for the net, chips along the upper front edge
  const dips = [-0.47, 1.05],
    chips = [[-1.12, 0.016, 0.011], [-0.63, 0.03, 0.018], [-0.57, 0.014, 0.012], [-0.34, 0.04, 0.022], [-0.27, 0.012, 0.01], [0.37, 0.022, 0.012], [0.84, 0.016, 0.014], [0.91, 0.036, 0.02], [1.21, 0.028, 0.018], [1.55, 0.012, 0.011]]
  const top = x => {
      let y = y1
      for (const c of dips) y -= 0.028 * Math.max(0, Math.min(1, (0.12 - Math.abs(x - c)) / 0.05))
      return y - 0.018 * Math.max(0, Math.min(1, (0.04 - Math.abs(x + 0.815)) / 0.012))
    },
    bite = x => chips.reduce((b, [c, w, d]) => Math.max(b, d * Math.max(0, 1 - Math.abs(x - c) / (w / 2)) ** 0.6), 0.006)
  const marks = [X0, X0 + W, X1 - W, X1, -0.855, -0.843, -0.787, -0.775, ...dips.flatMap(c => [c - 0.12, c - 0.07, c + 0.07, c + 0.12]), ...chips.flatMap(([c, w]) => [c - w / 2, c - w / 6, c + w / 5, c + w / 2])].sort((a, b) => a - b)
  const section = x => {
    const t = top(x),
      c = bite(x),
      back = FRONT - Math.min(W, Math.max(0.001, Math.min(x - X0, X1 - x)))
    const k = Math.min(c, (FRONT - back) * 0.9)
    return [[x, y0, back], [x, y0, FRONT - 0.006], [x, y0 + 0.006, FRONT], [x, t - c, FRONT], [x, t, FRONT - k], [x, t, Math.min(back + 0.006, FRONT - k)], [x, t - 0.006, back]]
  }
  for (let i = 0; i < marks.length - 1; i++) {
    const [a, b] = [marks[i], marks[i + 1]]
    if (b - a < 0.002) continue
    const [p, q] = [section(a), section(b)],
      tris = p.flatMap((_, j) => quad(p[j], q[j], q[(j + 1) % p.length], p[(j + 1) % p.length]))
    put(s, 'pale', skin(tris, [(a + b) / 2, 0.79, FRONT - 0.04]))
  }
  put(s, 'pale', prism([[X0 + W, bi], [X1 - W, bi], [X1, BACK], [X0, BACK]], y0, y1, 0.006))
  for (const [x, e] of [[X0, 1], [X1, -1]]) put(s, 'pale', prism([[x, FRONT - 0.004], [x + e * W, zi - 0.004], [x + e * W, bi + 0.004], [x, BACK + 0.004]], y0, y1 - 0.001, 0.006))
  // two pegs hold each miter
  for (const x of [X0 + 0.055, X1 - 0.055]) for (const z of [FRONT - 0.05, BACK + 0.05]) put(s, 'rock', turned([[0.016, 0], [0.015, 0.005], [0, 0.007]], 8), {at: [x, y1 - 0.002, z]})
  // a molding under the rim
  put(s, 'pale', block(3.06, 0.022, 0.03, 0.006), {at: [0.265, 0.748, FACE + 0.006]})
}

/** Two carved waves that run into curls, and the fan of water above them. */
function carving(s) {
  // traced on the picture: spot of the picture → meters at the front of the boards
  const m = ([px, py]) => [((px - 518) * 3.29) / 1126, 1.57 - ((py + 35) * 3.29) / 1126]
  const lines = [
    [[[206, 384], [262, 371], [305, 357], [388, 318], [446, 304], [505, 312], [540, 334], [546, 357], [530, 372], [512, 367], [515, 354]], t => 0.018 + 0.03 * Math.min(1, t * 2.2) * (1 - Math.max(0, t - 0.75) * 2.4)],
    [[[497, 362], [492, 381], [520, 397], [560, 404], [615, 393], [668, 360], [715, 328], [752, 330], [767, 348], [757, 368], [737, 366], [739, 352]], t => 0.022 + 0.028 * Math.sin(PI * Math.min(1, t * 1.25)) ** 0.5],
    [[[729, 366], [731, 383], [757, 394], [802, 392], [855, 372], [903, 352], [945, 355], [966, 372]], t => 0.044 * (1 - 0.7 * t)],
    [[[318, 392], [372, 377], [420, 388], [470, 396]], t => 0.004 + 0.012 * Math.sin(PI * t)],
  ]
  for (const [pts, w] of lines) put(s, 'pale', slab(ribbon(pts.map(m), w, 56), 0.024, 0.006), {at: [0, 0, FACE - 0.002]})
  // the emblem: a fan of water, seven fat jets that rise from a wave, lean apart and fall over at their tips
  const at = [0.287, 0.432, FACE - 0.002]
  for (let i = 0; i < 7; i++) {
    const k = (i - 3) / 3,
      long = 0.205 - 0.055 * k * k,
      // the spine of one jet: out of the middle, then bending away and down
      spine = t => [0.016 * (i - 3) + k * (0.085 * t + 0.045 * t ** 3), long * (t - 0.14 * Math.abs(k) * t ** 4)],
      line = Array.from({length: 7}, (_, j) => spine(j / 6))
    const outline = ribbon(line, t => 0.018 + 0.03 * Math.sin((PI * Math.min(1, t * 0.66 + 0.02)) / 1.0) ** 2, 14)
    put(s, 'cream', slab(outline, 0.045 - (i % 2) * 0.01, 0.009), {at})
    const [x, y] = spine(1)
    put(s, 'cream', slab(circle(0.023, 8, [x, y]), 0.047 - (i % 2) * 0.01, 0.01), {at})
    // a drop thrown off between two jets
    if (i < 6) {
      const q = (i - 2.5) / 3
      put(s, 'cream', slab(circle(0.01, 6), 0.02, 0.005), {at: [at[0] + q * 0.175, at[1] + 0.228 - 0.085 * q * q, at[2]]})
    }
  }
  const wave = [[-0.14, 0.012], [-0.09, -0.014], [-0.045, 0.006], [0, -0.016], [0.045, 0.006], [0.09, -0.014], [0.14, 0.012]]
  put(s, 'cream', slab(ribbon(wave, t => 0.012 + 0.024 * Math.sin(PI * t), 36), 0.05, 0.01), {at})
}

/** An oval ripple lying on water or floor. */
function ripple(s, x, y, z, rx, rz, turn = 0, thick = 0.006) {
  const pts = Array.from({length: 28}, (_, i) => [rx * Math.cos((i / 28) * TAU), 0, rz * Math.sin((i / 28) * TAU)])
  put(s, 'foam', tube(pts, thick, {n: 4, closed: true, steps: 40}), {at: [x, y, z], turn: [0, turn, 0], size: [1, 0.35, 1]})
}

function water(s) {
  put(s, 'water', new T.PlaneGeometry(2.93, 0.76, 1, 1).rotateX(-PI / 2), {at: [0.265, WATER, -3.68]})
  const thread = (pts, r) => put(s, 'foam', tube(pts, t => r * (1 - 0.3 * t + 0.2 * Math.sin(t * 19)), {n: 5}))
  // water lies in each dip and bends over its front edge
  for (const x of [-0.47, 1.05]) put(s, 'water', block(0.15, 0.008, 0.115, 0.003), {at: [x, 0.8045, FRONT - 0.053]})
  const lip = (x, to) => [[x, 0.806, FRONT - 0.02], [x, 0.801, FRONT + 0.008], [x, 0.77, FRONT + 0.02], [x, (0.77 + to) / 2, FRONT + 0.024], [x, to, FRONT + 0.024]]
  // right: four threads, joined only at the top
  for (const [dx, r, to] of [[-0.042, 0.004, 0.34], [-0.012, 0.006, 0.01], [0.018, 0.0035, 0.01], [0.045, 0.003, 0.52]]) thread(lip(1.05 + dx, to), r)
  // left: one thread, then only drops
  thread(lip(-0.47, 0.6), 0.004)
  const drop = (x, y, r) => put(s, 'foam', turned([[0, 0], [r * 0.6, r * 0.25], [r * 0.75, r * 0.8], [r * 0.3, r * 2], [0, r * 3.6]], 8), {at: [x, y, FRONT + 0.024]})
  for (const [x, y, r] of [[-0.47, 0.52, 0.007], [-0.474, 0.41, 0.0055], [-0.466, 0.24, 0.0045], [1.065, 0.2, 0.006], [1.008, 0.4, 0.0055], [1.095, 0.3, 0.0045]]) drop(x, y, r)
  for (const [r, t] of [[0.05, 0.007], [0.11, 0.0055], [0.18, 0.004]]) ripple(s, 1.05, 0.004, -3.15, r, r * 0.55, 0, t)
  for (let i = 0; i < 7; i++) put(s, 'foam', ball(0.011 - 0.001 * i, 0), {at: [1.05 + 0.05 * Math.cos(i * 2.4), 0.012 + 0.008 * (i % 3), -3.16 + 0.03 * Math.sin(i * 2.4)]})
}

/** A ripple broken into arcs. */
function arcs(s, x, y, z, rx, rz, turn, thick, list) {
  for (const [from, to] of list) {
    const pts = Array.from({length: 9}, (_, i) => {
      const a = (from + ((to - from) * i) / 8) * TAU
      return [rx * Math.cos(a), 0, rz * Math.sin(a)]
    })
    put(s, 'foam', tube(pts, t => thick * (0.35 + 0.65 * Math.sin(PI * t)), {n: 4}), {at: [x, y, z], turn: [0, turn, 0], size: [1, 0.35, 1]})
  }
}

const BOATS = [
  // name, middle, yaw, how fast it bobs
  {name: 'blue', at: [-0.69, WATER - 0.022, -3.57], yaw: -0.14, beat: 1.7},
  {name: 'red', at: [-0.38, WATER - 0.03, -3.9], yaw: -0.2, beat: 1.25},
  {name: 'cream', at: [1.33, WATER - 0.026, -3.59], yaw: PI + 0.56, beat: 1.45},
]
const hullWood = (a, b) => ['wood', {a, b, c: a, along: 'x', wear: 0.3, rough: 0.34, coat: 0.6}]
const sailCloth = a => ['cloth', {a, b: a, c: '#fff3dc', k: [220, 0.3], wear: 0, side: 'both'}]

function boats(s) {
  const cream = sailCloth('#f2ddb4')
  const plans = {
    blue: {L: 0.33, tall: 0.385, cols: {wood: hullWood('#f0782a', '#c04e18'), pale: cream, blue: sailCloth('#3f78d4')}, big: {reach: 0.42, high: 1, bands: ['blue', 'pale', 'blue', 'pale', 'blue']}, small: {reach: -0.34, high: 0.86, color: 'pale'}},
    red: {L: 0.54, tall: 0.68, cols: {wood: hullWood('#f2a628', '#c87a14'), pale: sailCloth('#efcfa4'), red: sailCloth('#d3262c')}, big: {reach: 0.46, high: 1, color: 'red'}, small: {reach: -0.4, high: 0.92, color: 'pale'}, mark: {name: 'drop', color: 'pale'}},
    cream: {L: 0.43, tall: 0.59, cols: {wood: hullWood('#ea7024', '#b84816'), pale: cream}, big: {reach: -0.46, high: 1, color: 'pale'}, small: {reach: 0.41, high: 0.9, color: 'pale'}, mark: {name: 'ring', color: 'wood'}},
  }
  // the cream boat is turned about, so its sails are planned mirrored
  plans.cream.big.reach *= -1
  plans.cream.small.reach *= -1
  // the striped boat has its waves on the small cream sail
  plans.blue.mark = {name: 'wave', color: 'blue'}
  plans.blue.markOn = 'small'
  for (const b of BOATS) {
    s.part(b.name, b.at)
    const p = plans[b.name]
    boat(s, {...p, into: b.name, yaw: b.yaw})
    arcs(s, b.at[0], WATER + 0.003, b.at[2], p.L * 0.6, p.L * 0.29, b.yaw, 0.019, [[0.03, 0.27], [0.32, 0.49], [0.55, 0.8], [0.85, 0.97]])
    ripple(s, b.at[0] + 0.01, WATER + 0.002, b.at[2], p.L * 0.82, p.L * 0.42, b.yaw, 0.012)
  }
  // the little one on the floor stays still
  boat(s, {
    L: 0.28, tall: 0.34, H: 0.072, at: [0.05, -0.012, -3.05], yaw: 0.12,
    cols: {wood: LOOK.gloss, pale: LOOK.linen, mast: LOOK.bamboo, deck: LOOK.bamboo},
    big: {reach: 0.4, high: 1, color: 'pale'}, small: {reach: -0.33, high: 0.82, color: 'pale'},
  })
  for (const [r, t] of [[0.18, 0.005], [0.25, 0.0035]]) ripple(s, 0.05, 0.003, -3.05, r, r * 0.45, 0.12, t)
  for (const [x, z, rx] of [[-0.81, -3.04, 0.19], [-0.45, -3.05, 0.17]]) ripple(s, x, 0.002, z, rx, rx * 0.6, 0, 0.0025)
}

export function build() {
  const s = new Set3('table')
  body(s)
  rim(s)
  carving(s)
  water(s)
  boats(s)
  beacon(s)
  float(s, 0.92, -3.6)
  put(s, 'linen', tube([[0.92, WATER + 0.09, -3.6], [1.0, WATER + 0.02, -3.585], [1.07, WATER + 0.015, -3.58], [1.135, WATER + 0.05, -3.59]], 0.005, {n: 5}))
  ripple(s, 0.92, WATER + 0.002, -3.6, 0.09, 0.07, 0, 0.004)
  ripple(s, 0.52, WATER + 0.002, -3.71, 0.34, 0.2, 0, 0.006)
  ripple(s, 0.075, WATER + 0.002, -3.69, 0.1, 0.075, 0, 0.0045)
  plip(s, [0.07, 0.791, -3.69], {high: 0.13, turn: -0.3})
  bucket(s, -0.81, -3.04)
  net(s)
  handle(s, -1.04, 0.63, PF)
  handle(s, 1.575, 0.63, PF)
  towel(s, 1.567, -3.186)
  const group = s.finish()
  const moving = BOATS.map(b => ({...b, g: group.getObjectByName(b.name)}))
  return {
    group,
    tick: t => {
      for (const {g, at, beat} of moving) {
        g.position.y = at[1] + 0.007 * Math.sin(t * beat)
        g.rotation.z = 0.035 * Math.sin(t * beat * 0.73)
      }
    },
  }
}
