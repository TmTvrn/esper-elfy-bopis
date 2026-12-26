// The six desks: lacquer and worn brass, a wooden top, rolls of wrapping paper in the sides. The front of a desk faces -z, guests pay behind it.
import {Set3, T, block, turned, slab, hull, PI} from '../../../style/pbr/kit.mjs'
import {LACQUER as BLUE, GOLD, DARK_GOLD, TOPWOOD, GILT, INK, PAPER, WRAPS} from './looks.mjs'
import {star, stud, ridge, bar, bare} from './works.mjs'
export const ready = true
export const DESKS = [-5.25, -2.85, -0.45, 1.95, 4.35, 6.75] // middle of desk 1 … 6, all from z 4.16 to 7.2
const SM = {smooth: 31},
  MID = 5.68,
  POSTS = [-1.275, -0.765, -0.255, 0.255, 0.765, 1.275], // brass posts of the sides, z from the middle
  ELL = (a, b, from, to, n) => Array.from({length: n + 1}, (_, i) => {
    const q = from + ((to - from) * i) / n
    return [a * Math.sin(q), b * Math.cos(q)]
  })
/** The gold drawing on a front: a frame, an oval of two lines that breaks open into four sparks, stars in the corners. Middle at 0, faces +z. */
function drawing() {
  const [w, h] = [0.236, 0.325],
    out = [ridge([[-w, -h], [w, -h], [w, h], [-w, h]], 0.0085, 0.006, true)],
    four = f => { for (const x of [-1, 1]) for (const y of [-1, 1]) out.push(...f(x, y)) }
  four((x, y) => {
    const arc = (a, b, from, to) => ridge(ELL(a, b, from, to, 7).map(([u, v]) => [x * u, y * v]), 0.0075, 0.006)
    return [
      arc(0.186, 0.236, 0.42, 1.3),
      arc(0.164, 0.212, 0.3, 1.12),
      // the points at the sides: the outer line runs out to a tip and comes back in
      ridge([[x * 0.179, y * 0.063], [x * 0.222, y * 0.082], [x * 0.182, y * 0.022], [x * 0.148, y * 0.05]], 0.0075, 0.006),
      // a sprig in every corner
      ridge([[x * (w - 0.012), y * (h - 0.085)], [x * (w - 0.05), y * (h - 0.05)], [x * (w - 0.092), y * (h - 0.012)]], 0.006, 0.005),
      ridge([[x * (w - 0.05), y * (h - 0.05)], [x * (w - 0.092), y * (h - 0.098)]], 0.005, 0.004),
      star(0.026, {n: 4, high: 0.008, waist: 0.3, turn: PI / 4}).translate(x * (w - 0.034), y * (h - 0.034), 0),
    ]
  })
  for (const x of [-1, 1]) out.push(star(0.052, {n: 4, high: 0.012, waist: 0.24, rays: [0.55, 1.15]}).translate(x * 0.192, 0, 0), star(0.014, {n: 4, high: 0.005, waist: 0.4}).translate(x * 0.088, 0.1, 0))
  out.push(star(0.088, {n: 6, high: 0.026, waist: 0.36, rays: [1.12, 0.94, 0.94]}).translate(0, 0.196, 0), star(0.052, {n: 4, high: 0.02, waist: 0.42, rays: [1.05, 0.62]}).translate(0, -0.226, 0))
  return out
}
/** An envelope: the four flaps fall to the middle, a seal closes it. */
const envelope = (() => {
  const [w, h] = [0.105, 0.068],
    c = [0, -0.006]
  return [slab([[-w, -h], [w, -h], [w, h], [-w, h]], 0.009, 0.003), ridge([[-w + 0.004, h - 0.004], [...c], [w - 0.004, h - 0.004]], 0.005, 0.0035).translate(0, 0, 0.0088), ridge([[-w + 0.004, -h + 0.004], [-0.022, 0.008]], 0.004, 0.0025).translate(0, 0, 0.0088), ridge([[w - 0.004, -h + 0.004], [0.022, 0.008]], 0.004, 0.0025).translate(0, 0, 0.0088)]
})()

export function build() {
  const s = new Set3('desks'),
    LACQUER = {...BLUE, a: '#2c3450', b: '#0c0e18', c: '#1e2438', rough: 0.3, wear: 0.4, k: [1]}, // a tone deeper than the signs, or it would shine like toy blue
    BRASS = {...GOLD, a: '#d29a44', b: '#221006', rough: 0.22, wear: 0.55, k: [0, 0.55, 0.4], ...SM},
    DIM = {...DARK_GOLD, rough: 0.28, ...SM},
    LINE = {...GILT, ...SM},
    ROLL = turned([[0.082, -0.245], [0.082, 0.245]], 10).rotateX(PI / 2),
    CAP = turned([[0.056, 0], [0.05, 0.014], [0.02, 0.018], [0, 0.03]], 8).rotateZ(-PI / 2),
    KNOB = star(0.03, {n: 4, high: 0.016, waist: 0.42, turn: 0}),
    POST = bar(0.036, 0.62, 0.05, 0.009),
    ORNAMENT = drawing(),
    SCREW = stud(0.016, 6).rotateX(PI / 2),
    // shoes: a chunky cap that wraps a corner. Its outer corner is cut off broadly
    shoe = (a, h, cut) => hull([[-a, -a], [-a, a], [a, -a], ...[0, 0.25, 0.5, 0.75, 1].map(t => [a - cut + cut * Math.sin((t * PI) / 2), a - cut + cut * Math.cos((t * PI) / 2)])].flatMap(([x, z]) => [-1, 1].flatMap(y => [[x, y * (h / 2 - 0.012), z], [x * 0.88, (y * h) / 2, z * 0.88]]))),
    [TOP, TOP2, LOW, LOW2] = [shoe(0.084, 0.104, 0.05), shoe(0.066, 0.13, 0.04), shoe(0.086, 0.13, 0.052), shoe(0.07, 0.12, 0.04)]
  DESKS.forEach((x, i) => {
    const put = (mat, g, look, [a, b, c] = [0, 0, 0], turn) => s.add(mat, g, {at: [x + a, b, MID + c], turn, ...look})
    // ---- the body: two ends, a slim spine, a chest of drawers below, a rail above
    for (const e of [-1, 1]) put('enamel', block(0.64, 0.93, 0.2, 0.012), LACQUER, [0, 0.565, e * 1.385])
    put('enamel', block(0.3, 0.6, 2.6, 0.01), INK, [0, 0.65, 0])
    put('enamel', block(0.61, 0.285, 2.62, 0.012), LACQUER, [0, 0.232, 0])
    put('enamel', block(0.61, 0.12, 2.62, 0.012), LACQUER, [0, 0.965, 0])
    put('enamel', block(0.6, 0.12, 2.94, 0.01), INK, [0, 0.06, 0])
    // ---- the top, and the brass band under it
    put('wood', block(0.74, 0.09, 3.06, 0.014), TOPWOOD, [0, 1.073, 0])
    put('brass', block(0.695, 0.026, 3.0, 0.008), DIM, [0, 1.022, 0])
    put('brass', block(0.665, 0.03, 2.985, 0.009), DIM, [0, 0.118, 0])
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        // the pieces are made for the corner [+x, +z], cut at 45 degrees there
        const turn = [0, a > 0 ? (b > 0 ? PI / 4 : (3 * PI) / 4) : b > 0 ? -PI / 4 : (-3 * PI) / 4, 0],
          at = (y, d = 0) => [a * (0.294 + d), y, b * (1.454 + d)]
        put('brass', TOP, {...BRASS, size: [a, 1, b]}, at(1.0735))
        put('brass', TOP2, {...BRASS, size: [a, 1, b]}, at(0.968, -0.006))
        put('brass', LOW, {...BRASS, size: [a, 1, b]}, at(0.068, -0.004))
        put('brass', LOW2, {...BRASS, size: [a, 1, b]}, at(0.182, -0.012))
        // a lacquer column with one gold line runs between the shoes
        put('enamel', turned([[0.052, 0.2], [0.052, 0.94]], 8), {...LACQUER, ...SM}, [a * 0.293, 0, b * 1.453])
        for (const [y, d] of [[1.073, 0.084], [0.07, 0.08]]) put('brass', SCREW, DIM, [a * (0.294 - 0.052), y, b * (1.454 + d)], [0, b > 0 ? 0 : PI, 0]), put('brass', SCREW, DIM, [a * (0.294 + d), y, b * (1.454 - 0.052)], [0, (a * PI) / 2, 0])
        put('enamel', bar(0.009, 0.6, 0.006, 0.003), LINE, [a * 0.33, 0.57, b * 1.49], [0, turn[1], 0])
      }
    // ---- the two fronts
    for (const b of [-1, 1]) {
      for (const y of [0.945, 0.165]) for (const u of [-1, 1]) put('enamel', ridge([[u * 0.03, 0], [u * 0.2, 0]], 0.007, 0.004), LINE, [0, y, b * 1.4855], [0, b > 0 ? 0 : PI, 0])
      put('enamel', star(0.022, {n: 4, high: 0.008, waist: 0.4}), LINE, [0, 0.945, b * 1.4855], [0, b > 0 ? 0 : PI, 0])
      const turn = [0, b > 0 ? 0 : PI, 0],
        face = b * 1.4855
      for (const g of ORNAMENT) put('enamel', g, LINE, [0, 0.577, face], turn)
      for (const g of envelope) put('paper', bare(g), {...PAPER, tint: '#e8d4b4', ...SM}, [0, 0.572, face], turn)
      put('paper', star(0.022, {n: 6, high: 0.01, waist: 0.66}), {...PAPER, tint: '#d8262c', ...SM}, [0, 0.566, face + b * 0.0118], turn)
    }
    // ---- the long sides
    for (const a of [-1, 1]) {
      const turn = [0, (a * PI) / 2, 0]
      POSTS.forEach((z, k) => {
        put('brass', POST, DIM, [a * 0.302, 0.63, z], turn)
        for (const y of [0.505, 0.7]) put('brass', CAP, BRASS, [a * 0.322, y, z], [0, a > 0 ? 0 : PI, 0])
        if (k > 4) return
        const m = z + 0.255
        for (const [y, r] of [[0.505, 0], [0.7, 2]]) put('paper', ROLL, {...PAPER, tint: WRAPS[(i * 2 + k * 5 + r + (a > 0 ? 0 : 3)) % WRAPS.length], ...SM}, [a * 0.232, y, m])
        // small loose rolls on the shelf above
        if ((k + i + (a > 0 ? 1 : 0)) % 2) for (const u of [0, 1]) put('paper', turned([[0.03, -0.2 + 0.03 * u], [0.03, 0.2]], 7).rotateX(PI / 2), {...PAPER, tint: WRAPS[(k + u + i) % WRAPS.length], ...SM}, [a * (0.19 + 0.062 * u), 0.812, m])
        // a drawer
        put('enamel', bar(0.43, 0.165, 0.016, 0.01), LACQUER, [a * 0.304, 0.245, m], turn)
        put('enamel', ridge([[-0.196, -0.065], [0.196, -0.065], [0.196, 0.065], [-0.196, 0.065]], 0.007, 0.004, true), LINE, [a * 0.3195, 0.245, m], turn)
        put('enamel', KNOB, LINE, [a * 0.3195, 0.245, m], turn)
      })
      // rails: under the rolls, and a thin one that keeps the loose rolls in
      for (const y of [0.385, 0.905]) put('brass', bar(2.6, 0.026, 0.03, 0.007), DIM, [a * 0.304, y, 0], turn)
      put('brass', bar(2.56, 0.012, 0.014, 0.004), DIM, [a * 0.304, 0.79, 0], turn)
    }
  })
  return {group: s.finish()}
}
