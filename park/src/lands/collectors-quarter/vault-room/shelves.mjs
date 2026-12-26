// The three stocked shelves of the vault: the long one below the gallery, the back of the cabinet, and the one at the east opening.
// Goods of the park stand on them, so the tops of all boards, their depth and both ends keep the numbers of the old shelves.
import {Set3, block, turned, slab, T, PI} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {mold, stud, keyhole, spark, almond} from './parts.mjs'
import {MATTE} from './cast.mjs'
import {fern} from './west.mjs'
export const ready = true
const {NIGHT, WINE, TIMBER, BULB} = looks,
  BRASS = {smooth: 35, ...looks.BRASS, rough: 0.36}, // softer than elsewhere: flat rails at eye height would burn out in the lamps
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS},
  BRONZE = {smooth: 35, ...looks.BRONZE},
  STRIP = {...BULB, k: [0.8, 0, 0, 1]}, // a thin line of light, no halo
  DOTS = ['#e0962c', '#1c9c8c', '#c82838', '#7a3cc8']

/** One shelf in a frame of its own: u along it from 0 to L as you stand before it, y up, w 0 at the front and less behind.
 * boards: heights of their tops. back: w of the lit back. low, high: from the foot to the underside of the top. */
function rack(s, M, {L, boards, back, low = 0.08, high, depth, posts = true, spans = {}}) {
  const add = (material, shape, o = {}) => s.add(material, shape, {matrix: M, ...o}),
    rail = (outline, u0, u1, look) => add('brass', mold(outline, [u0, 0, 0], [u1, 0, 0]), look)
  boards.forEach((y, i) => {
    const [a, b] = spans[y] ?? [0.03, L - 0.03],
      l = b - a,
      mid = (a + b) / 2,
      up = Math.min(...boards.filter(q => q > y && (spans[q]?.[0] ?? 0) <= a + 0.1), high)
    add('wood', block(l, 0.022, -back - 0.012, 0.003), {at: [mid, y - 0.011, back / 2 - 0.006], along: 'x', ...TIMBER})
    // the nose: a dark rail between two bright lips, the lower one hides the strip of light
    rail([[-0.03, y - 0.05], [0.004, y - 0.05], [0.009, y - 0.044], [0.009, y - 0.006], [0.004, y - 0.001], [-0.03, y - 0.001]], a, b, BRONZE)
    for (const q of [y - 0.047, y - 0.001]) rail([[-0.006, q - 0.006], [0.009, q - 0.005], [0.013, q], [0.009, q + 0.005], [-0.006, q + 0.006]], a, b, BRASS)
    if (i) add('lamp', block(l - 0.04, 0.01, 0.02, 0.003), {at: [mid, y - 0.034, -0.045], ...STRIP})
    // tickets in small brass holders. What they say is between the vault and the parcel
    for (let k = 0, n = Math.max(1, Math.round(l / 0.78)); k < n; k++) {
      const u = a + (l * (k + 0.5)) / n + 0.05 * Math.sin(k * 5 + i * 3),
        c = DOTS[(k * 3 + i) % 4]
      add('brass', slab([[-0.047, -0.02], [0.047, -0.02], [0.047, 0.02], [-0.047, 0.02]], 0.004, 0.0015), {at: [u, y - 0.024, 0.0105], ...OLD_BRASS})
      add('vinyl', slab([[-0.041, -0.014], [0.041, -0.014], [0.041, 0.014], [-0.041, 0.014]], 0.002, 0.0006), {at: [u, y - 0.024, 0.0135], ...MATTE, tint: '#f0dcb4'})
      for (const [e, w, q] of [[-0.012, 0.034, 0.004], [-0.018, 0.022, -0.005]]) add('vinyl', new T.PlaneGeometry(w, 0.003), {at: [u + e, y - 0.024 + q, 0.0148], ...MATTE, tint: '#3a2430'})
      add('vinyl', turned([[0.0075, 0], [0, 0.001]], 8).rotateX(PI / 2), {at: [u + 0.026, y - 0.024, 0.0146], ...MATTE, tint: c})
    }
    // the back of this row: warm right under the strip, dark brown at the board
    if (up - y > 0.05) add('vinyl', new T.PlaneGeometry(l, up - y, Math.ceil(l / 0.6), 7).translate(mid, (up + y) / 2, back), {...MATTE, tint: (u, v) => glow((up - v) / 0.3)})
  })
  // foot: a dark plinth between two brass lines
  add('enamel', block(L - 0.02, boards[0] - 0.05 - low, 0.03, 0.004), {at: [L / 2, (boards[0] - 0.05 + low) / 2, -0.025], ...NIGHT})
  rail([[-0.03, low + 0.004], [0.008, low + 0.004], [0.012, low + 0.014], [0.004, low + 0.026], [-0.03, low + 0.028]], 0, L, BRASS)
  if (posts)
    for (const u of [0.02, L - 0.02]) {
      add('brass', block(0.036, high - low, 0.036, 0.006), {at: [u, (high + low) / 2, -0.016], along: 'y', ...BRONZE})
      for (const y of boards.slice(1)) add('brass', block(0.044, 0.062, 0.044, 0.008), {at: [u, y - 0.024, -0.014], ...BRASS})
      add('brass', spark(0.024, 0.006), {at: [u, high - 0.1, 0.004], ...BRASS})
    }
  return {add, rail, depth}
}
const glow = down => new T.Color('#2a130a').lerp(new T.Color('#c87830').multiplyScalar(2.6), Math.exp(-Math.max(0, down) * 1.5))
/** A framed panel with a keyhole, for ends and backs. w x h around `at`, looking along +z before it is turned. */
function panel(add, w, h, o, sign = true) {
  const c = 0.05,
    line = e => [[-w / 2 + e, -h / 2 + e], [w / 2 - e, -h / 2 + e], [w / 2 - e, h / 2 - e - c], [w / 2 - e - c, h / 2 - e], [-w / 2 + e + c, h / 2 - e], [-w / 2 + e, h / 2 - e - c]]
  add('enamel', slab(line(0.012), 0.012, 0.004), {...o, ...WINE})
  add('brass', slab(line(0), 0.022, 0.006, {holes: [line(0.024).reverse()]}), {...o, ...OLD_BRASS})
  if (!sign) return
  add('brass', spark(0.13, 0.02), {...o, ...BRASS})
  add('enamel', slab(keyhole(0.055), 0.028, 0.002), {...o, ...NIGHT})
}
const frame = (at, turn) => new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(0, turn, 0)), new T.Vector3(1, 1, 1))

/** Below the gallery, x -2.7 to 5.7. Seven pairs of small steps stand on its middle board. */
function rear(s) {
  const L = 8.4,
    {add, rail} = rack(s, frame([-2.7, 0, -6.704], 0), {L, boards: [0.179, 0.629, 1.739], back: -0.553, high: 2.1, depth: 0.6})
  add('enamel', block(L, 0.04, 0.6, 0.006), {at: [L / 2, 2.09, -0.3], ...NIGHT})
  rail([[-0.03, 2.052], [0.004, 2.052], [0.012, 2.062], [0.012, 2.096], [0.004, 2.106], [-0.03, 2.108]], 0, L, BRASS)
  add('lamp', block(L - 0.1, 0.01, 0.02, 0.003), {at: [L / 2, 2.064, -0.045], ...STRIP})
  for (let i = 0; i < 7; i++)
    for (const y of [1.079, 1.429]) {
      const u = 0.6 + 1.2 * i
      add('wood', block(1.01, 0.022, 0.54, 0.004), {at: [u, y - 0.011, -0.296], along: 'x', ...TIMBER})
      rail([[-0.03, y - 0.026], [-0.024, y - 0.026], [-0.019, y - 0.02], [-0.019, y - 0.004], [-0.024, y + 0.001], [-0.03, y + 0.001]], u - 0.505, u + 0.505, BRASS)
      for (const q of [-1, 1]) {
        add('brass', slab([[0, 0], [0.4, 0], [0.4, -0.012], [0.05, -0.07], [0, -0.09]], 0.012, 0.003), {at: [u + q * 0.47, y - 0.022, -0.55], turn: [0, -PI / 2, 0], ...OLD_BRASS})
        add('brass', stud(0.008, 0.005), {at: [u + q * 0.44, y - 0.011, -0.02], turn: [PI / 2, 0, 0], ...OLD_BRASS})
      }
    }
  for (const q of [0, 1]) {
    add('enamel', block(0.03, 2.02, 0.56, 0.005), {at: [q ? L - 0.015 : 0.015, 1.09, -0.31], ...NIGHT})
    panel(add, 0.46, 1.5, {at: [q ? L + 0.004 : -0.004, 1.15, -0.31], turn: [0, q ? PI / 2 : -PI / 2, 0]})
  }
  add('enamel', block(L, 2.02, 0.03, 0.005), {at: [L / 2, 1.09, -0.575], ...NIGHT})
}
/** The back of the cabinet, x -1.5 to 4.5. The reserved places of the collectors stand above it on their own ledge. */
function counter(s) {
  const L = 6,
    {add, rail} = rack(s, frame([4.5, 0, -4.098], PI), {L, boards: [0.229, 0.699], back: -0.443, high: 1.05, depth: 0.45, posts: false})
  // the ledge
  add('wood', block(L - 0.02, 0.022, 0.23, 0.003), {at: [L / 2, 1.049, -0.545], along: 'x', ...TIMBER})
  rail([[-0.45, 1.03], [-0.436, 1.03], [-0.428, 1.038], [-0.428, 1.058], [-0.436, 1.066], [-0.45, 1.066]], 0.01, L - 0.01, BRASS)
  // a frame for every reserved card, and the light above them
  for (let c = 0; c < 15; c++) {
    const [w, h, e] = [0.162, 0.18, 0.014]
    add('brass', slab([[-w - e, -h - e], [w + e, -h - e], [w + e, h + e], [-w - e, h + e]], 0.01, 0.003, {holes: [[[-w + 0.002, -h + 0.002], [-w + 0.002, h - 0.002], [w - 0.002, h - 0.002], [w - 0.002, -h + 0.002]]]}), {at: [0.2 + 0.4 * c, 1.28, -0.646], ...OLD_BRASS})
  }
  rail([[-0.655, 1.5], [-0.6, 1.5], [-0.592, 1.51], [-0.592, 1.6], [-0.655, 1.6]], 0.01, L - 0.01, BRONZE)
  add('lamp', block(L - 0.1, 0.01, 0.02, 0.003), {at: [L / 2, 1.497, -0.62], ...STRIP})
  rail([[-0.03, 1.555], [0.002, 1.555], [0.01, 1.565], [0.01, 1.6], [0.002, 1.61], [-0.03, 1.612]], 0.01, L - 0.01, BRASS)
  // the back of the board with the pins, seen from this aisle: five long fields between six bolted stiles
  for (let i = 0; i < 6; i++) {
    const u = -0.06 + (6.12 * i) / 5
    add('brass', block(0.05, 0.2, 0.014, 0.004), {at: [u, 1.82, -0.042], ...BRONZE})
    for (const y of [1.755, 1.885]) add('brass', stud(0.011, 0.008), {at: [u, y, -0.036], turn: [PI / 2, 0, 0], ...BRASS})
    if (i === 5) continue
    const w = 0.54,
      field = {at: [u + 0.612, 1.82, -0.046]}
    add('enamel', slab([[-w, -0.07], [w, -0.07], [w, 0.045], [w - 0.03, 0.07], [-w + 0.03, 0.07], [-w, 0.045]], 0.008, 0.002), {...field, ...WINE})
    add('brass', slab([[-w, -0.07], [w, -0.07], [w, 0.045], [w - 0.03, 0.07], [-w + 0.03, 0.07], [-w, 0.045]], 0.014, 0.004, {holes: [[[-w + 0.012, -0.058], [-w + 0.012, 0.04], [-w + 0.035, 0.058], [w - 0.035, 0.058], [w - 0.012, 0.04], [w - 0.012, -0.058]]]}), {...field, ...OLD_BRASS})
    add('brass', spark(0.055, 0.016), {...field, ...BRASS})
  }
  // both cheeks from inside: a small panel over the ledge, and a cap where the ledge meets them
  for (const q of [0, 1]) {
    const side = {turn: [0, q ? -PI / 2 : PI / 2, 0]}
    panel(add, 0.3, 0.34, {...side, at: [q ? L + 0.001 : -0.001, 1.29, -0.24]}, false)
    add('brass', spark(0.075, 0.018), {...side, at: [q ? L - 0.006 : 0.006, 1.29, -0.24], ...BRASS})
    add('brass', block(0.03, 0.06, 0.05, 0.008), {at: [q ? L - 0.012 : 0.012, 1.048, -0.436], ...BRASS})
  }
  // what carries the board in the middle: a slim turned post
  add('brass', turned([[0.022, 0], [0.022, 0.02], [0.012, 0.03], [0.012, 0.4], [0.02, 0.42], [0.02, 0.44], [0.012, 0.46], [0.012, 0.82], [0.022, 0.84], [0.022, 0.86]], 10), {at: [3, 0.7, -0.03], ...BRASS})
}
/** Beside the east opening, x 5.8 to 6.4, z -3.15 to -0.15. It looks at the cabinet; its end and its back are seen from the street and the showground. */
function east(s) {
  const L = 3,
    M = frame([5.804, 0, -3.15], -PI / 2)
  // u runs toward the street: u 0 is z -3.15
  const {add, rail} = rack(s, M, {L, boards: [0.179, 0.579, 0.979, 1.379], back: -0.55, high: 1.88, depth: 0.6, spans: {1.379: [0.03, 2.44]}})
  add('wood', block(0.53, 0.022, 0.54, 0.003), {at: [2.7, 1.268, -0.296], along: 'x', ...TIMBER}) // one lower step for the large box
  rail([[-0.03, 1.245], [-0.012, 1.245], [-0.006, 1.252], [-0.006, 1.274], [-0.012, 1.281], [-0.03, 1.281]], 2.44, 2.965, BRASS)
  add('vinyl', new T.PlaneGeometry(0.55, 0.95, 2, 8).translate(2.7, 1.405, -0.548), {...MATTE, tint: (u, v) => glow((1.88 - v) / 0.3)})
  add('wood', block(0.02, 1.71, 0.54, 0.003), {at: [1.5, 1.025, -0.29], along: 'y', ...TIMBER})
  // top: black board, rolled brass edge on all sides, light below
  add('enamel', block(L, 0.07, 0.6, 0.012), {at: [L / 2, 1.935, -0.296], ...NIGHT})
  const nose = [[-0.02, 1.88], [0.004, 1.88], [0.014, 1.892], [0.014, 1.91], [0.004, 1.92], [-0.02, 1.92]]
  rail(nose, -0.012, L + 0.012, BRASS)
  add('lamp', block(L - 0.1, 0.01, 0.02, 0.003), {at: [L / 2, 1.876, -0.05], ...STRIP})
  for (const [q, turn] of [[0, -PI / 2], [1, PI / 2]]) {
    const u = q ? L : 0
    add('brass', mold(nose, [q ? 0 : -0.6, 0, 0], [q ? 0.6 : 0, 0, 0]), {at: [u, 0, 0], turn: [0, turn, 0], ...BRASS})
    add('enamel', block(0.03, 1.83, 0.56, 0.005), {at: [q ? L - 0.02 : 0.02, 0.995, -0.31], ...NIGHT})
    panel(add, 0.5, 1.62, {at: [u, 0.99, -0.31], turn: [0, turn, 0]})
  }
  add('enamel', block(L, 1.83, 0.03, 0.005), {at: [L / 2, 0.995, -0.572], ...NIGHT})
  for (const u of [0.5, 1.5, 2.5]) panel(add, 0.92, 1.62, {at: [u, 0.99, -0.588], turn: [0, PI, 0]}, u === 1.5)
  add('brass', mold([[-0.02, 0.09], [0.012, 0.09], [0.016, 0.1], [0.008, 0.115], [-0.02, 0.118]], [0, 0, 0], [L, 0, 0]), {at: [L, 0, -0.59], turn: [0, PI, 0], ...BRASS})
  // on top: the eye of the house on a foot, seen from both sides
  const Y = 1.97
  add('brass', turned([[0.11, 0], [0.11, 0.012], [0.07, 0.03], [0.022, 0.05], [0.018, 0.09], [0.03, 0.105], [0, 0.11]], 16), {at: [1.75, Y, -0.3], ...BRASS})
  const eye = {at: [1.75, Y + 0.31, -0.3]}
  add('brass', turned([[0.23, -0.022], [0.246, -0.012], [0.246, 0.012], [0.23, 0.022], [0, 0.022]], 28).rotateX(PI / 2), {...eye, ...OLD_BRASS})
  for (const [k, turn] of [[1, 0], [-1, PI]]) {
    const z = d => ({at: [1.75, Y + 0.31, -0.3 + k * d], turn: [0, turn, 0]})
    add('enamel', turned([[0.212, 0], [0.208, 0.006], [0, 0.006]], 28).rotateX(PI / 2), {...z(0.02), ...NIGHT})
    add('brass', slab(almond(0.37, 0.2, 9), 0.02, 0.006), {...z(0.03), ...BRASS})
    add('enamel', slab(almond(0.32, 0.155, 9), 0.024, 0.006), {...z(0.034), ...looks.CREAM})
    add('brass', turned([[0.066, 0], [0.066, 0.01], [0.056, 0.018], [0, 0.02]], 18).rotateX(PI / 2), {...z(0.042), ...BRASS})
    add('enamel', slab(keyhole(0.075), 0.014, 0.003), {...z(0.06), ...NIGHT})
    for (const x of [-1, 1]) for (const y of [-1, 1]) add('brass', spark(0.028, 0.008), {at: [1.75 + k * x * 0.12, Y + 0.31 + y * 0.125, -0.3 + k * 0.03], turn: [0, turn, 0], ...BRASS})
  }
  // the small sister of the fern in the bottle arch
  const small = new T.Matrix4().makeRotationY(PI).setPosition(6.14, Y - 0.002, -2.72).scale(new T.Vector3(0.62, 0.62, 0.62))
  fern({add: (material, shape, o) => s.add(material, shape, {...o, matrix: small})}, [0, 0.03, 0])
}
export function build() {
  const s = new Set3('shelves')
  rear(s)
  counter(s)
  east(s)
  return {group: s.finish()}
}
