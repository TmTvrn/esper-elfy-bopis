// The water table: boards, a worn rim with two lips where the water runs over, carved waves and a fan of water, four sailboats,
// the Tidekeeper on his island, and what stands by its foot. Looks and small shapes are in table/.
import {Set3, T, V, block, turned, slab, tube, ring, ball, join, TAU, PI} from '../../../style/pbr/kit.mjs'
import {plip} from './plip.mjs'
import {BACK, WATER, LOOK, put, rnd, prism, ribbon, circle} from './table/shapes.mjs'
import {boat} from './table/boats.mjs'
import {beacon, float} from './table/beacon.mjs'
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
  run(-1.23, 1.75, (x, w) => {
    put(s, 'teal', block(w, 0.66, 0.05, 0.007), {at: [x, 0.43, FACE - 0.025 - 0.004 * r()]})
    put(s, 'teal', block(w, 0.66, 0.05, 0.007), {at: [x, 0.43, BF + 0.025]})
  })
  run(BF + 0.05, FACE - 0.05, (z, w) => {
    for (const x of [-1.205, 1.725]) put(s, 'teal', block(0.05, 0.66, w, 0.007), {at: [x, 0.43, z]})
  })
  // corner posts, two boards each
  for (const [i, px] of POSTS.entries())
    for (const [pz, d] of [[PF - 0.05, 1], [BF + 0.06, -1]]) {
      for (const e of [-1, 1]) put(s, 'teal', block(0.142, 0.755, 0.1, 0.012), {at: [px + e * 0.0725, 0.3825, pz]})
      // wet foot of the post and a brass strap under the rim
      put(s, 'wet', block(0.315, 0.19 + 0.02 * i, 0.12, 0.014), {at: [px, 0.095 + 0.01 * i, pz]})
      put(s, 'wet', block(0.33, 0.028, 0.132, 0.009), {at: [px, 0.2 + 0.02 * i, pz]})
      if (d > 0) {
        put(s, 'brass', slab([[-0.135, 0], [0.135, 0], [0.135, -0.022], [0.02, -0.03], [-0.02, -0.03], [-0.135, -0.022]], 0.008, 0.002), {at: [px, 0.752, PF]})
        for (const e of [-1, 0, 1]) put(s, 'brass', ball(0.0085, 0), {at: [px + e * 0.1, 0.737, PF + 0.009]})
      }
    }
  // the foot between the posts: a plank with weed growing up from it
  const weed = Array.from({length: 29}, (_, i) => [-0.94 + (2.41 * i) / 28, 0.128 + 0.05 * r() * (i % 2 ? 1 : 0.35)])
  put(s, 'wet', slab([[-0.94, 0], ...weed, [1.47, 0]], 0.04, 0.008), {at: [0, 0, FACE - 0.012]})
  put(s, 'wet', block(2.42, 0.055, 0.07, 0.012), {at: [0.265, 0.028, FACE + 0.012]})
  put(s, 'wet', block(2.98, 0.13, 0.05, 0.012), {at: [0.26, 0.065, BF + 0.01]})
  for (const x of [-1.215, 1.735]) put(s, 'wet', block(0.07, 0.13, 0.66, 0.012), {at: [x, 0.065, -3.71]})
  // where the paint has given up: a ragged line of bare wood over the weed
  const bare = (x0, x1, y, seed) => {
    const q = rnd(seed),
      n = Math.round((x1 - x0) / 0.05),
      up = Array.from({length: n + 1}, (_, i) => [x0 + ((x1 - x0) * i) / n, y + 0.01 + (i % 3 ? 0.065 : 0.03) * q() * Math.sin((PI * (i + 0.3)) / (n + 0.6))])
    return slab([...up, [x1, y - 0.006], [x0, y - 0.006]], 0.007, 0.002)
  }
  for (const [x0, x1, y, k] of [[-0.94, -0.28, 0.163, 3], [-0.22, 0.6, 0.155, 4], [0.52, 1.47, 0.162, 5]]) put(s, 'pale', bare(x0, x1, y, k), {at: [0, 0, FACE - 0.001]})
  put(s, 'wet', block(2.9, 0.04, 0.72, 0.006), {at: [0.265, 0.6, -3.71]})
}

function rim(s) {
  const W = 0.105,
    [y0, y1] = [0.758, 0.83],
    [zi, bi] = [FRONT - W, BACK + W]
  // the front beam in pieces: a notch for the net, two lips worn where the water goes
  const cuts = [[-0.845, -0.785, 0.806], [-0.54, -0.4, 0.784], [0.98, 1.12, 0.784]]
  let from = X0
  const front = (a, b, top) => {
    const za = [a === X0 ? X0 + W : a, zi],
      zb = [b === X1 ? X1 - W : b, zi]
    put(s, 'pale', prism([[a, FRONT], [b, FRONT], zb, za], y0, top, top < y1 ? 0.007 : 0.014))
  }
  for (const [a, b, low] of cuts) {
    front(from, a, y1)
    front(a, b, low)
    from = b
  }
  front(from, X1, y1)
  put(s, 'pale', prism([[X0 + W, bi], [X1 - W, bi], [X1, BACK], [X0, BACK]], y0, y1, 0.014))
  for (const [x, e] of [[X0, 1], [X1, -1]]) put(s, 'pale', prism([[x, FRONT - 0.004], [x + e * W, zi - 0.004], [x + e * W, bi + 0.004], [x, BACK + 0.004]], y0, y1 - 0.001, 0.014))
  // two pegs hold each miter
  for (const x of [X0 + 0.055, X1 - 0.055]) for (const z of [FRONT - 0.05, BACK + 0.05]) put(s, 'wet', turned([[0.016, 0], [0.015, 0.005], [0, 0.007]], 8), {at: [x, y1 - 0.002, z]})
  // a molding under the rim
  put(s, 'pale', block(3.06, 0.022, 0.03, 0.006), {at: [0.265, 0.748, FACE + 0.006]})
}

/** Two carved waves that run into curls, and the fan of water above them. */
function carving(s) {
  // traced on the picture: spot of the picture → meters at the front of the boards
  const m = ([px, py]) => [((px - 518) * 3.29) / 1126, 1.57 - ((py + 35) * 3.29) / 1126]
  const lines = [
    [[[206, 384], [262, 371], [305, 357], [388, 318], [446, 304], [505, 312], [540, 334], [546, 357], [530, 372], [512, 367], [515, 354]], t => 0.018 + 0.03 * Math.min(1, t * 2.2) * (1 - Math.max(0, t - 0.75) * 2.4)],
    [[[497, 362], [492, 381], [520, 397], [560, 399], [615, 381], [668, 346], [715, 325], [752, 330], [767, 348], [757, 368], [737, 366], [739, 352]], t => 0.022 + 0.028 * Math.sin(PI * Math.min(1, t * 1.25)) ** 0.5],
    [[[729, 366], [731, 383], [757, 394], [802, 392], [855, 372], [903, 352], [945, 355], [966, 372]], t => 0.044 * (1 - 0.7 * t)],
    [[[318, 392], [372, 377], [420, 388], [470, 396]], t => 0.004 + 0.012 * Math.sin(PI * t)],
  ]
  for (const [pts, w] of lines) put(s, 'pale', slab(ribbon(pts.map(m), w, 56), 0.024, 0.006), {at: [0, 0, FACE - 0.002]})
  // the emblem: seven jets of water from one spring
  const at = [0.287, 0.44, FACE - 0.002]
  for (let i = 0; i < 7; i++) {
    const a = ((i - 3) / 3) * 1.22,
      long = 0.182 - 0.022 * Math.abs(i - 3) + (i % 2 ? -0.008 : 0),
      outline = [[-0.009, 0.02], [-0.02, long - 0.045], [-0.025, long - 0.018], [-0.016, long + 0.002], [0, long + 0.01], [0.016, long + 0.002], [0.025, long - 0.018], [0.02, long - 0.045], [0.009, 0.02]]
    put(s, 'cream', slab(outline, 0.03 + (i % 2 ? 0 : 0.008), 0.009), {at, turn: [0, 0, -a]})
  }
  put(s, 'cream', slab([...Array.from({length: 9}, (_, i) => [0.056 * Math.cos((i / 8) * PI), 0.046 * Math.sin((i / 8) * PI)]), [-0.066, -0.014], [-0.04, -0.028], [0.04, -0.028], [0.066, -0.014]], 0.048, 0.011), {at})
  put(s, 'brass', ring(0.015, 0.0065, {n: 14, m: 6}), {at: [at[0], at[1] + 0.006, FACE + 0.048]})
}

/** An oval ripple lying on water or floor. */
function ripple(s, x, y, z, rx, rz, turn = 0, thick = 0.006) {
  const pts = Array.from({length: 28}, (_, i) => [rx * Math.cos((i / 28) * TAU), 0, rz * Math.sin((i / 28) * TAU)])
  put(s, 'foam', tube(pts, thick, {n: 4, closed: true, steps: 40}), {at: [x, y, z], turn: [0, turn, 0], size: [1, 0.35, 1]})
}

function water(s) {
  put(s, 'water', new T.PlaneGeometry(2.93, 0.76, 1, 1).rotateX(-PI / 2), {at: [0.265, WATER, -3.68]})
  // out over the right lip: a sheet that narrows to two threads, breaks into drops and lands in rings
  const z = FRONT + 0.012,
    fall = (x, r, from, to, wob) => put(s, 'foam', tube(Array.from({length: 9}, (_, i) => [x + wob * Math.sin(i * 1.7), from - ((from - to) * i) / 8, z + 0.012 * Math.min(1, i / 2)]), t => r * (1 - 0.45 * t + 0.25 * Math.sin(t * 17)), {n: 6}))
  for (const [x0, w] of [[1.05, 0.12], [-0.47, 0.08]]) {
    // water lies in the lip and bends over its front edge
    put(s, 'water', block(w + 0.015, 0.012, 0.125, 0.004), {at: [x0, 0.787, FRONT - 0.058]})
    for (const [dx, r] of [[-0.3, 0.008], [0.05, 0.01], [0.32, 0.006]]) put(s, 'foam', tube([[x0 + dx * w, 0.793, FRONT - 0.03], [x0 + dx * w, 0.79, FRONT + 0.006], [x0 + dx * w, 0.755, FRONT + 0.012]], r, {n: 6}))
  }
  fall(1.03, 0.012, 0.775, 0.01, 0.003)
  fall(1.072, 0.007, 0.772, 0.14, 0.004)
  fall(1.008, 0.005, 0.77, 0.46, 0.002)
  fall(-0.485, 0.0055, 0.772, 0.55, 0.002)
  const drop = (x, y, r) => put(s, 'foam', turned([[0, 0], [r * 0.6, r * 0.25], [r * 0.75, r * 0.8], [r * 0.3, r * 2], [0, r * 3.6]], 8), {at: [x, y, z + 0.012]})
  for (const [x, y, r] of [[-0.48, 0.49, 0.007], [-0.49, 0.38, 0.0055], [-0.447, 0.69, 0.0045], [1.07, 0.09, 0.007], [1.005, 0.36, 0.0055], [1.092, 0.3, 0.0045]]) drop(x, y, r)
  for (const [r, t] of [[0.05, 0.007], [0.11, 0.0055], [0.18, 0.004]]) ripple(s, 1.05, 0.004, -3.15, r, r * 0.55, 0, t)
  for (let i = 0; i < 7; i++) put(s, 'foam', ball(0.011 - 0.001 * i, 0), {at: [1.05 + 0.05 * Math.cos(i * 2.4), 0.012 + 0.008 * (i % 3), -3.16 + 0.03 * Math.sin(i * 2.4)]})
}

const BOATS = [
  // name, middle, yaw, how fast it bobs
  {name: 'blue', at: [-0.69, WATER - 0.022, -3.57], yaw: -0.14, beat: 1.7},
  {name: 'red', at: [-0.38, WATER - 0.03, -3.9], yaw: -0.2, beat: 1.25},
  {name: 'cream', at: [1.33, WATER - 0.026, -3.59], yaw: PI + 0.16, beat: 1.45},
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
    ripple(s, b.at[0], WATER + 0.002, b.at[2], p.L * 0.6, p.L * 0.27, b.yaw, 0.011)
    ripple(s, b.at[0] + 0.01, WATER + 0.001, b.at[2], p.L * 0.82, p.L * 0.42, b.yaw, 0.0065)
  }
  // the little one on the floor stays still
  boat(s, {
    L: 0.28, tall: 0.34, H: 0.072, at: [0.05, -0.012, -3.05], yaw: 0.12,
    cols: {wood: LOOK.gloss, pale: LOOK.linen, mast: LOOK.bamboo, deck: LOOK.bamboo},
    big: {reach: 0.4, high: 1, color: 'pale'}, small: {reach: -0.33, high: 0.82, color: 'pale'},
  })
  for (const [r, t] of [[0.18, 0.005], [0.25, 0.0035]]) ripple(s, 0.05, 0.003, -3.05, r, r * 0.45, 0.12, t)
  for (const [x, z, rx] of [[-0.81, -3.04, 0.19], [-0.45, -3.05, 0.17]]) ripple(s, x, 0.003, z, rx, rx * 0.6, 0, 0.004)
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
  plip(s, [0.07, 0.77, -3.69], {high: 0.13, turn: -0.3})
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
