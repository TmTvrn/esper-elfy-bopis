// The wall beside desk 1, opposite the shelves: plum piers, green panels and two racks of pigeonholes where letters wait for their lane. It is part of
// the piece `walls`. The clock is in clocks.mjs. The mended dial and the bin before it are the park's. Nothing reaches farther into the way than x -5.46 below y 2.2.
import {T, block, slab, turned, hull, ring, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, TIMBER, PAPER, WRAPS} from './looks.mjs'
import {lantern} from './lanterns.mjs'
import {star, bare} from './works.mjs'

const X = -5.74, // the face of the plaster
  PIERS = [-2.06, 0.75, 3.38, 6.1, 9.3],
  box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
  dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

export function west(s, {PLUM, SHADE, FRAME}) {
  const roll = dice(2207),
    SM = {smooth: 60},
    WOOD = {...TIMBER, along: 'y'},
    // u runs along the wall (toward +z), y up, d out of the wall
    put = (mat, g, look, u, y, d = 0, tilt = 0) => s.add(mat, g, {matrix: new T.Matrix4().makeTranslation(X + d, y, u).multiply(new T.Matrix4().makeRotationY(PI / 2)).multiply(new T.Matrix4().makeRotationZ(tilt)), ...look}),
    plate = (w, h, d, cut) => block(w, h, d, cut)
  put('stone', plate(11.95, 4.5, 0.1, 0.01), SHADE, 3.66, 2.25, -0.05)
  // ---- piers with a lantern each. Before the middle one stands the clock
  PIERS.forEach((z, i) => {
    put('stone', plate(0.44, 4.16, 0.12, 0.02), PLUM, z, 2.2, 0.05)
    put('stone', plate(0.54, 0.2, 0.2, 0.03), PLUM, z, 0.1, 0.06)
    put('stone', plate(0.5, 0.1, 0.17, 0.03), PLUM, z, 0.25, 0.06)
    put('stone', plate(0.52, 0.08, 0.2, 0.02), PLUM, z, 4.27, 0.06)
    for (const y of [0.318, 4.215]) put('brass', plate(0.47, 0.018, 0.15, 0.005), DARK_GOLD, z, y, 0.05)
    if (i === 2) return
    put('brass', turned([[0, 0.035], [0.05, 0.03], [0.085, 0.015], [0.095, 0]], 14).rotateX(PI / 2), {...GOLD, ...SM}, z, 3.72, 0.11)
    put('brass', block(0.03, 0.03, 0.24, 0.008), {...DARK_GOLD, ...SM}, z, 3.78, 0.2)
    lantern(s, [X + 0.31, 3.3, z], 0.86, {turn: PI / 6})
  })
  // ---- between them: a green panel below, a rail, a frame above
  for (let i = 0; i < 4; i++) {
    const a = PIERS[i] + 0.22,
      b = PIERS[i + 1] - 0.22,
      m = (a + b) / 2,
      w = b - a,
      n = 3,
      f = (w - 0.09 * (n + 1)) / n,
      fields = Array.from({length: n}, (_, k) => -w / 2 + 0.09 + k * (f + 0.09))
    put('enamel', slab(box(-w / 2, 0.02, w / 2, 0.92), 0.045, 0.012, {holes: fields.map(x => box(x, 0.2, x + f, 0.82))}), FRAME, m, 0, 0)
    for (const x of fields) {
      put('stone', block(f - 0.1, 0.52, 0.04, 0.018), PLUM, m - x - f / 2, 0.51, 0.02)
      put('enamel', star(0.05, {n: 4, high: 0.012, waist: 0.34}), {...GOLD, ...SM}, m - x - f / 2, 0.51, 0.04)
    }
    put('enamel', block(w, 0.06, 0.13, 0.016), FRAME, m, 0.95, 0.05)
    put('brass', block(w - 0.03, 0.014, 0.02, 0.004), DARK_GOLD, m, 0.905, 0.055)
    const c = 0.2,
      cut = (x, y0, y1, q) => [[-x, y0], [x, y0], [x, y1 - q], [x - q * 0.45, y1 - q * 0.45], [x - q, y1], [-x + q, y1], [-x + q * 0.45, y1 - q * 0.45], [-x, y1 - q]]
    put('enamel', slab(cut(w / 2 - 0.04, 1.02, 4.02, c), 0.05, 0.012, {holes: [cut(w / 2 - 0.14, 1.12, 3.92, c).reverse()]}), FRAME, m, 0, 0)
    put('brass', slab(cut(w / 2 - 0.19, 1.17, 3.87, c), 0.012, 0.003, {holes: [cut(w / 2 - 0.205, 1.185, 3.855, c).reverse()]}), DARK_GOLD, m, 0, 0)
    if (i === 1 || i === 2) {
      // ---- pigeonholes
      const W = w - 0.62,
        [y0, y1, cols, rows, deep] = [1.3, 3.22, 7, 6, 0.19],
        cw = W / cols,
        ch = (y1 - y0) / rows
      put('wood', block(W + 0.05, y1 - y0 + 0.05, 0.02, 0.004), WOOD, m, (y0 + y1) / 2, 0.012)
      for (let k = 0; k <= cols; k++) put('wood', block(k % cols ? 0.022 : 0.05, y1 - y0 + 0.05, deep, 0.006), WOOD, m - W / 2 + k * cw, (y0 + y1) / 2, deep / 2)
      for (let k = 0; k <= rows; k++) put('wood', block(W + 0.07, k % rows ? 0.02 : 0.05, deep - 0.006 + (k % rows ? 0 : 0.03), 0.006), {...WOOD, along: 'z'}, m, y0 + k * ch, deep / 2 + (k % rows ? 0 : 0.012))
      put('wood', slab([[-W / 2 - 0.02, 0], [W / 2 + 0.02, 0], [W / 2 - 0.08, 0.1], [0.34, 0.12], [0.2, 0.26], [-0.2, 0.26], [-0.34, 0.12], [-W / 2 + 0.08, 0.1]], 0.05, 0.012), {...WOOD, along: 'z'}, m, y1 + 0.02, 0.1)
      put('enamel', star(0.115, {n: 8, high: 0.03, waist: 0.36, rays: [1, 0.62]}), {...GOLD, ...SM}, m, y1 + 0.15, 0.15)
      for (let k = 0; k < cols; k++)
        for (let r = 0; r < rows; r++) {
          const u = m - W / 2 + (k + 0.5) * cw,
            y = y0 + r * ch + 0.012,
            kind = roll()
          put('brass', new T.BoxGeometry(0.075, 0.03, 0.006), {...GOLD, ...SM}, u, y - 0.012, deep + 0.002)
          if (kind < 0.24) continue
          if (kind > 0.86) {
            put('paper', bare(new T.BoxGeometry(cw * 0.7, ch * 0.5, 0.12)), {...PAPER, tint: WRAPS[(k * 3 + r) % WRAPS.length]}, u, y + ch * 0.25, 0.09)
            put('paper', bare(new T.BoxGeometry(0.022, ch * 0.505, 0.125)), {...PAPER, tint: '#e8b050'}, u, y + ch * 0.25, 0.09)
            continue
          }
          const many = 2 + Math.floor(roll() * 3)
          for (let q = 0; q < many; q++) {
            const h = ch * (0.5 + 0.3 * roll()),
              lean = 0.24 * (roll() - 0.35)
            put('paper', bare(new T.BoxGeometry(0.012 + 0.012 * roll(), h, 0.13)), {...PAPER, tint: ['#efe0c4', '#e4cfae', '#d9c4b4', '#f4ead6'][Math.floor(roll() * 4)]}, u + (q - (many - 1) / 2) * 0.046, y + h / 2 - 0.004, 0.105 + 0.02 * roll(), lean)
          }
        }
    } else if (i === 3) {
      // ---- the sun of the post, as over the doors
      const out = g => g.rotateY(PI) // toward the hall
      for (let k = 0; k < 24; k++) {
        const long = k % 3 ? (k % 3 === 1 ? 0.62 : 0.54) : 0.84
        put('brass', out(hull([[-0.012, 0.28, 0], [0.012, 0.28, 0], [-0.034, long * 0.86, 0], [0.034, long * 0.86, 0], [0, long, 0], [0, 0.28, -0.02], [0, long * 0.86, -0.04]])), k % 3 ? DARK_GOLD : GOLD, m, 2.5, 0.008, (k / 24) * 2 * PI + (k % 3 === 1 ? 0.03 : k % 3 === 2 ? -0.03 : 0))
      }
      put('brass', ring(0.26, 0.02, {n: 32, m: 6}), {...GOLD, ...SM}, m, 2.5, 0.015)
      put('enamel', star(0.24, {n: 8, high: 0.08, waist: 0.42, rays: [1, 0.7]}), {...GOLD, ...SM}, m, 2.5, 0.008)
    }
  }
  // ---- the dial behind the park's mended star: enamel in a brass rim, a cream face with twelve strokes, and a shelf with three push buttons
  const [du, dy] = [-0.73, 1.95],
    face = g => g.rotateX(PI / 2)
  put('enamel', face(turned([[0.7, 0], [0.7, 0.07], [0.66, 0.1], [0.56, 0.1], [0.53, 0.06], [0, 0.06]], 32)), {...FRAME, ...SM}, du, dy)
  for (const [r, d] of [[0.7, 0.075], [0.555, 0.1]]) put('brass', ring(r, 0.016, {n: 36, m: 6}), {...GOLD, ...SM}, du, dy, d)
  put('enamel', face(turned([[0.53, 0.06], [0.52, 0.07], [0, 0.07]], 32)), {a: '#d8c8ae', b: '#7c6450', c: '#bfa684', rough: 0.4, wear: 0.4, ...SM}, du, dy)
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 2 * PI,
      r = 0.47
    put('brass', new T.BoxGeometry(0.018, k % 3 ? 0.05 : 0.085, 0.01), {...GOLD, ...SM}, du - r * Math.sin(a), dy + r * Math.cos(a), 0.072, a)
    if (k % 3 === 0) put('brass', face(turned([[0.026, 0], [0.022, 0.014], [0, 0.02]], 8)), {...GOLD, ...SM}, du - 0.61 * Math.sin(a), dy + 0.61 * Math.cos(a), 0.1)
  }
  put('wood', block(1.5, 0.07, 0.25, 0.014), {...WOOD, along: 'z'}, du, 0.82, 0.125)
  for (const u of [-0.62, 0.62]) put('brass', block(0.04, 0.14, 0.16, 0.012), {...DARK_GOLD, ...SM}, du + u, 0.72, 0.08)
  // where the cable of the parcels ends
  put('brass', face(turned([[0.085, 0], [0.08, 0.02], [0.03, 0.03], [0.026, 0.25], [0, 0.26]], 14)), {...GOLD, ...SM}, 2.3, 3.45)
  put('brass', ring(0.06, 0.018, {n: 16, m: 6}).rotateX(PI / 2), {...GOLD, ...SM}, 2.3, 3.45, 0.24)
  // ---- the beam under the ceiling
  put('wood', block(11.95, 0.2, 0.24, 0.026), {...WOOD, along: 'z'}, 3.66, 4.44, 0.08)
  put('brass', block(11.9, 0.022, 0.03, 0.006), GOLD, 3.66, 4.33, 0.18)
}
