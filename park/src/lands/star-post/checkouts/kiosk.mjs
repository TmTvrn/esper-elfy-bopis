// The green post with four places to pay by yourself, and the helper's post beside it. The four PAY HERE plates on the canopy belong to the park.
import {Set3, T, turned, tube, block, slab, ring, rope, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, GREEN, INK, BULB, TIMBER, GILT, CARTON, GIFTS, SCREEN} from './looks.mjs'
import {stud, star, screens, smoothly} from './works.mjs'
export const ready = true
export const KIOSK = [12.3, 0, 3.98]
const SM = {smooth: 40},
  box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
/** An outline with cut corners. */
const cut = (w, h, c) => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]]
/** A column with n hollow flutes, from the floor of its own frame up. */
function fluted(r, high, n, deep = 0.02) {
  const m = 5,
    o = Array.from({length: n * m}, (_, i) => {
      const a = (i / (n * m)) * TAU,
        t = (i % m) / m,
        q = r - deep * Math.sin(PI * t) ** 0.7
      return [q * Math.cos(a), q * Math.sin(a)]
    })
  return slab(o, high, 0.004).rotateX(-PI / 2)
}

export function build() {
  const s = smoothly(new Set3('kiosk')),
    at = KIOSK,
    round = (mat, line, look, n = 48) => s.add(mat, turned(line, n), {at, ...look, ...SM}),
    face = [], // the four screens
    faceUv = [],
    DEEP = {...GREEN, a: '#0d4540'},
    HOUSE = {...TIMBER, a: '#6c4e3a', b: '#2e1c14', c: '#8c7060', along: 'y'}
  // ---- the step: brass, rubbed bright by shoes, with a dark ring let in
  round('brass', [[1.02, 0], [1.06, 0.012], [1.06, 0.05], [1.045, 0.068], [1.0, 0.075], [0.985, 0.068]], GOLD)
  round('enamel', [[0.985, 0.068], [0.88, 0.068], [0.87, 0.075]], INK)
  round('brass', [[0.87, 0.075], [0.84, 0.092], [0.8, 0.098], [0.5, 0.098]], GOLD)
  for (let k = 0; k < 24; k++) s.add('brass', stud(0.013), {at: [at[0] + 0.932 * Math.cos((k * TAU) / 24), 0.067, at[2] + 0.932 * Math.sin((k * TAU) / 24)], ...GOLD, ...SM})
  // ---- the round counter between the pay points
  round('enamel', [[0.68, 0.09], [0.69, 0.2], [0.665, 0.215], [0.665, 0.8], [0.69, 0.815], [0.69, 0.9]], GREEN)
  round('brass', [[0.69, 0.175], [0.705, 0.18], [0.705, 0.205], [0.665, 0.215]], GOLD)
  round('brass', [[0.665, 0.8], [0.7, 0.81], [0.7, 0.84], [0.688, 0.85]], GOLD)
  round('wood', [[0.69, 0.9], [0.74, 0.905], [0.752, 0.92], [0.752, 0.945], [0.735, 0.962], [0.34, 0.965]], {...HOUSE, along: 'x', k: [0.1]})
  for (let k = 0; k < 4; k++)
    for (const e of [-1, 0, 1]) {
      const a = PI / 4 + (k * PI) / 2 + e * 0.33,
        M = new T.Matrix4().makeRotationY(a).setPosition(...at)
      if (e) {
        s.add('brass', block(0.026, 0.585, 0.02, 0.006).translate(0, 0.508, 0.668), {matrix: M, ...GOLD, ...SM})
        for (const y of [0.27, 0.745]) s.add('brass', stud(0.016).rotateX(PI / 2).translate(0, y, 0.677), {matrix: M, ...GOLD, ...SM})
      } else {
        s.add('enamel', slab(cut(0.3, 0.46, 0.04), 0.014, 0.005).translate(0, 0.51, 0.655), {matrix: M, ...DEEP})
        s.add('enamel', star(0.075, {n: 4, high: 0.014, waist: 0.3, rays: [1, 0.72]}).translate(0, 0.53, 0.669), {matrix: M, ...GILT, ...SM})
      }
    }
  // ---- the column
  s.add('enamel', fluted(0.335, 1.62, 16, 0.016), {at: [at[0], 0.98, at[2]], ...GREEN, wear: 0.1})
  round('brass', [[0.42, 0.965], [0.42, 1.0], [0.385, 1.025], [0.35, 1.035], [0.35, 1.06], [0.33, 1.07]], GOLD)
  round('brass', [[0.33, 1.7], [0.352, 1.705], [0.358, 1.72], [0.352, 1.735], [0.33, 1.74]], GOLD)
  round('brass', [[0.33, 2.545], [0.355, 2.55], [0.36, 2.58], [0.385, 2.6], [0.42, 2.64], [0.42, 2.67], [0.39, 2.69]], GOLD)
  const cam = Math.atan2(-at[0], -at[2])
  for (let k = 0; k < 4; k++) {
    const a = cam + (k * PI) / 2,
      M = (y, r = 0.336) => new T.Matrix4().makeRotationY(a).setPosition(at[0] + r * Math.sin(a), y, at[2] + r * Math.cos(a))
    s.add('enamel', star(0.27, {n: 8, high: 0.06, waist: 0.32, rays: [1, 0.56, 0.78, 0.56]}), {matrix: M(2.12), ...GILT, ...SM})
    s.add('brass', block(0.012, 0.75, 0.014, 0.004), {matrix: M(2.13), ...GOLD, ...SM})
    for (const e of [-1, 1]) s.add('brass', tube([[Math.sin(e * 0.62) * 0.335, 1.08, Math.cos(e * 0.62) * 0.335], [Math.sin(e * 0.62) * 0.335, 2.54, Math.cos(e * 0.62) * 0.335]], 0.013, {n: 6, straight: true}), {matrix: new T.Matrix4().makeRotationY(a).setPosition(...at), ...GOLD, ...SM})
  }
  // ---- the canopy: a green dish with a brass lip. Its light is a ring of eight bulbs around the column
  round('enamel', [[0.39, 2.69], [0.62, 2.715], [0.66, 2.735], [0.9, 2.735], [0.94, 2.72], [1.08, 2.765]], DEEP)
  round('brass', [[1.08, 2.765], [1.1, 2.755], [1.135, 2.77], [1.15, 2.81], [1.15, 2.85], [1.13, 2.885], [1.1, 2.9]], GOLD)
  round('enamel', [[1.1, 2.9], [0.8, 2.955], [0.4, 3.0], [0.24, 3.01]], GREEN)
  round('brass', [[0.62, 2.712], [0.632, 2.7], [0.645, 2.712], [0.66, 2.735]], GOLD)
  round('brass', [[0.9, 2.735], [0.912, 2.712], [0.925, 2.705], [0.94, 2.72]], GOLD)
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8 + PI / 8,
      p = [at[0] + 0.78 * Math.cos(a), 0, at[2] + 0.78 * Math.sin(a)]
    s.add('brass', turned([[0.075, 2.738], [0.085, 2.728], [0.08, 2.715], [0.052, 2.712]].reverse(), 12), {at: p, ...GOLD, ...SM})
    s.add('lamp', turned([[0, 2.655], [0.03, 2.662], [0.05, 2.684], [0.054, 2.714]], 10), {at: p, ...BULB, k: [1.2], ...SM})
    const b = (k * TAU) / 8
    s.add('brass', block(0.4, 0.012, 0.03, 0.004), {at: [at[0] + 1.0 * Math.cos(b) * 0.78, 2.733, at[2] + 0.78 * Math.sin(b)], turn: [0, -b, 0], size: [0.6, 1, 1], ...DARK_GOLD, ...SM})
    s.add('brass', tube([[at[0] + 0.3 * Math.cos(b), 3.008, at[2] + 0.3 * Math.sin(b)], [at[0] + 1.1 * Math.cos(b), 2.903, at[2] + 1.1 * Math.sin(b)]], 0.012, {n: 4, straight: true}), {...DARK_GOLD, ...SM})
  }
  round('brass', [[0.26, 3.0], [0.25, 3.03], [0.16, 3.045], [0.09, 3.06], [0.08, 3.09]], GOLD, 20)
  s.add('lamp', turned([[0.05, -0.125], [0.115, -0.07], [0.135, 0], [0.115, 0.07], [0.05, 0.125]], 14), {at: [at[0], 3.2, at[2]], ...BULB, k: [1.2], ...SM})
  for (let k = 0; k < 6; k++) s.add('brass', ring(0.142, 0.007, {n: 12, m: 4, arc: PI}), {at: [at[0], 3.2, at[2]], turn: [0, (k * TAU) / 6, -PI / 2], ...GOLD, ...SM})
  round('brass', [[0.06, 3.315], [0.05, 3.335], [0.02, 3.345], [0.028, 3.365], [0, 3.39]], GOLD, 10)

  // ---- the four pay points, z out of the kiosk. The one to the east is lower, for the small and for those who sit
  for (let k = 0; k < 4; k++) {
    const low = k === 1 ? 0.22 : 0,
      top = 0.98 - low,
      base = new T.Matrix4().makeRotationY((k * PI) / 2).setPosition(...at),
      put = (mat, g, look, [x, y, z] = [0, 0, 0], tilt = 0) => s.add(mat, g, {matrix: base.clone().multiply(new T.Matrix4().makeRotationX(tilt).setPosition(x, y, z)), ...look}),
      B = {...GOLD, ...SM},
      h = top - 0.16
    // the cabinet with its door
    put('enamel', block(0.45, h, 0.36, 0.02), GREEN, [0, 0.11 + h / 2, 0.74])
    put('brass', block(0.49, 0.06, 0.4, 0.014), B, [0, 0.13, 0.74])
    put('brass', slab(cut(0.45, h - 0.05, 0.03), 0.024, 0.007, {holes: [cut(0.35, h - 0.15, 0.03).reverse()]}), B, [0, 0.13 + h / 2, 0.918])
    put('enamel', slab(cut(0.33, h - 0.17, 0.03), 0.012, 0.005), DEEP, [0, 0.13 + h / 2, 0.918])
    put('enamel', star(0.085, {n: 4, high: 0.018, waist: 0.28, rays: [1, 0.75]}), {...GILT, ...SM}, [0, 0.14 + h / 2, 0.93])
    for (const e of [-1, 1]) for (const y of [0.26, top - 0.14]) put('brass', stud(0.014).rotateX(PI / 2), {...DARK_GOLD, ...SM}, [e * 0.198, y, 0.942])
    for (const y of [0.3, top - 0.2]) put('brass', block(0.03, 0.075, 0.022, 0.006), {...DARK_GOLD, ...SM}, [-0.165, y, 0.935])
    put('brass', tube([[0, -0.045, 0], [0, -0.035, 0.022], [0, 0.035, 0.022], [0, 0.045, 0]], 0.007, {n: 6, steps: 8}), B, [0.14, 0.18 + h / 2, 0.932])
    // the slot for the receipt, with one that somebody forgot
    if (k !== 2) put('paper', block(0.055, 0.075, 0.003, 0.001), {...CARTON, a: '#ecdcc0', b: '#a89880', c: '#fff4e0'}, [-0.08, top - 0.165, 0.952], 0.14)
    put('brass', block(0.09, 0.018, 0.02, 0.005), {...DARK_GOLD, ...SM}, [-0.08, top - 0.115, 0.945])
    // counter: a thick board with a worn brass lip, a pad to lay the card on, a tray for coins
    put('wood', block(0.52, 0.045, 0.42, 0.012), {...HOUSE, along: 'x'}, [0, top - 0.022, 0.75])
    put('brass', block(0.53, 0.03, 0.022, 0.007), B, [0, top - 0.024, 0.957])
    put('brass', slab(cut(0.17, 0.13, 0.02), 0.014, 0.004), {...DARK_GOLD, ...SM}, [-0.12, top, 0.87], -PI / 2)
    put('lamp', slab(cut(0.13, 0.09, 0.015), 0.004, 0.001), {...SCREEN, k: [1.2]}, [-0.12, top + 0.0125, 0.87], -PI / 2)
    put('brass', turned([[0, 0.004], [0.045, 0.006], [0.06, 0.018], [0.066, 0.018], [0.062, 0.002]].reverse(), 14), B, [0.14, top, 0.87])
    // the housing leans back. Its shoulders are cast, its cheeks are wood
    const T0 = [0, top + 0.02, 0.62],
      tilt = -0.24,
      up = (y, z, x = 0) => {
        const c = Math.cos(tilt), n = Math.sin(tilt)
        return [T0[0] + x, T0[1] + y * c - z * n, T0[2] + y * n + z * c]
      }
    put('wood', slab([[-0.2, 0], [0.2, 0], [0.205, 0.5], [0.17, 0.555], [-0.17, 0.555], [-0.205, 0.5]], 0.15, 0.016).translate(0, 0, -0.075), HOUSE, up(0, 0), tilt)
    put('brass', slab([[-0.215, 0.16], [0.215, 0.16], [0.22, 0.51], [0.18, 0.57], [-0.18, 0.57], [-0.22, 0.51]], 0.035, 0.01, {holes: [[[-0.165, 0.225], [0.165, 0.225], [0.165, 0.47], [0.145, 0.49], [-0.145, 0.49], [-0.165, 0.47]].reverse()]}), B, up(0, 0.066), tilt)
    for (const e of [-1, 1]) for (const y of [0.19, 0.5]) put('brass', stud(0.013).rotateX(PI / 2), {...DARK_GOLD, ...SM}, up(y, 0.1, e * 0.19), tilt)
    put('enamel', block(0.35, 0.29, 0.02, 0.004), INK, up(0.36, 0.066), tilt)
    {
      const q = [[-0.155, 0.235], [0.155, 0.235], [0.155, 0.48], [-0.155, 0.48]].map(([x, y]) => new T.Vector3(...up(y, 0.0785, x)).applyMatrix4(base).toArray())
      face.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3])
      faceUv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)
    }
    // below the screen: the mouth where tickets come out, two worn buttons
    put('brass', block(0.16, 0.05, 0.05, 0.012), {...DARK_GOLD, ...SM}, up(0.1, 0.075), tilt)
    put('enamel', block(0.12, 0.014, 0.012, 0.003), INK, up(0.1, 0.099), tilt)
    for (const [x, c] of [[-0.135, GIFTS[1]], [0.135, {a: '#38b078', b: '#0c4a30', c: '#8ce0b0'}]]) put('enamel', turned([[0.026, 0], [0.024, 0.014], [0.014, 0.02], [0, 0.021]], 10).rotateX(PI / 2), {...c, wear: 0.2, ...SM}, up(0.1, 0.075, x), tilt)
    // the lamp on its shoulder tells the helper who needs a hand
    put('brass', turned([[0.02, 0], [0.024, 0.02], [0.016, 0.03]], 8), B, up(0.555, 0, 0.12))
  }
  // what people left on the round counter: a box of cards, a small parcel, a cup of pens
  const rest = (a, r, y = 0.965) => new T.Matrix4().makeRotationY(a).setPosition(at[0] + r * Math.sin(a), y, at[2] + r * Math.cos(a))
  {
    const M = rest(-PI * 0.75 - 0.05, 0.56)
    s.add('brass', block(0.2, 0.17, 0.12, 0.014).translate(0, 0.085, 0), {matrix: M, ...DARK_GOLD, ...SM})
    s.add('paper', block(0.13, 0.11, 0.012, 0.003).translate(0, 0.085, 0.062), {matrix: M, ...GIFTS[3]})
    for (let k = 0; k < 4; k++) s.add('paper', block(0.13, 0.07, 0.008, 0.002).translate(0, 0.19 - 0.004 * k, 0.03 - 0.02 * k), {matrix: M, ...CARTON, a: '#ecdcc0', b: '#a89880', c: '#fff4e0'})
  }
  {
    const M = rest(PI * 0.25 + 0.1, 0.58)
    s.add('paper', block(0.17, 0.1, 0.13, 0.008).translate(0, 0.05, 0), {matrix: M, ...GIFTS[1]})
    for (const g of [block(0.176, 0.106, 0.022, 0.004), block(0.022, 0.106, 0.136, 0.004)]) s.add('paper', g.translate(0, 0.05, 0), {matrix: M, ...CARTON, a: '#ecdcc0', b: '#a89880', c: '#fff4e0'})
  }
  s.own(screens(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(face, 3)).setAttribute('uv', new T.Float32BufferAttribute(faceUv, 2))))
    .geometry.computeVertexNormals()

  // ---- the helper's post: a slim green stand, a bell to call with, a lamp that is lit while somebody listens, cards with answers
  const H = [9.45, 0, 4.58],
    help = (mat, g, look, [x, y, z] = [0, 0, 0], turn = [0, 0, 0]) => s.add(mat, g, {at: [H[0] + x, y, H[2] + z], turn, ...look}),
    B = {...GOLD, ...SM}
  help('brass', block(0.5, 0.05, 0.5, 0.014), B, [0, 0.025, 0])
  help('enamel', block(0.42, 0.88, 0.38, 0.03), GREEN, [0, 0.49, 0])
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    help('brass', block(0.05, 0.86, 0.05, 0.012), B, [x * 0.195, 0.48, z * 0.175])
  }
  for (const y of [0.12, 0.86]) help('brass', block(0.445, 0.03, 0.405, 0.008), B, [0, y, 0])
  for (const [t, d] of [[0, 0.19], [PI, 0.19], [PI / 2, 0.21], [-PI / 2, 0.21]]) {
    help('enamel', star(0.1, {n: 8, high: 0.022, waist: 0.34, rays: [1, 0.55]}), {...GILT, ...SM}, [Math.sin(t) * d, 0.55, Math.cos(t) * d], [0, t, 0])
    help('brass', stud(0.014).rotateX(PI / 2), B, [Math.sin(t) * d, 0.36, Math.cos(t) * d], [0, t, 0])
  }
  help('wood', block(0.54, 0.05, 0.48, 0.014), {...HOUSE, along: 'x'}, [0, 0.955, 0])
  help('brass', block(0.55, 0.022, 0.49, 0.008), B, [0, 0.985, 0])
  help('brass', turned([[0.075, 0.996], [0.075, 1.006], [0.066, 1.012], [0.066, 1.02], [0.058, 1.05], [0.036, 1.072], [0.012, 1.08], [0.014, 1.095], [0, 1.103]], 16), B, [0.12, 0, -0.12])
  help('brass', turned([[0.05, 0.996], [0.05, 1.01], [0.018, 1.03], [0.012, 1.06], [0.012, 1.44], [0.022, 1.45], [0.022, 1.47], [0.05, 1.49], [0.06, 1.505]], 12), B, [-0.17, 0, 0.13])
  help('lamp', turned([[0.05, 1.5], [0.075, 1.54], [0.078, 1.58], [0.058, 1.63], [0.02, 1.65]], 12), {...BULB, k: [1.2], ...SM}, [-0.17, 0, 0.13])
  help('brass', turned([[0.1, 1.625], [0.09, 1.645], [0.05, 1.67], [0.015, 1.69], [0.018, 1.705], [0, 1.72]], 12), B, [-0.17, 0, 0.13])
  // a rack of folded cards
  help('brass', block(0.24, 0.05, 0.13, 0.01), {...DARK_GOLD, ...SM}, [0.1, 1.02, 0.11])
  for (let k = 0; k < 5; k++) help('paper', block(0.19, 0.13 + 0.012 * (k % 3), 0.012, 0.003), k % 2 ? GIFTS[(k >> 1) % 3] : {...CARTON, a: '#ecdcc0', b: '#a89880', c: '#fff4e0'}, [0.1 + 0.006 * (k % 2), 1.09, 0.065 + 0.024 * k], [0.1, 0, 0])

  // ---- the queue: brass posts with velvet ropes, exactly where the park's plain ones stood. Every rope ends at a post
  const PLAIN = {...GOLD, ...SM},
    POST = turned([[0.17, 0], [0.175, 0.012], [0.165, 0.028], [0.115, 0.04], [0.105, 0.058], [0.045, 0.085], [0.03, 0.12], [0.027, 0.16], [0.036, 0.17], [0.036, 0.195], [0.026, 0.205], [0.024, 0.72], [0.036, 0.735], [0.036, 0.76], [0.046, 0.775], [0.046, 0.835], [0.036, 0.85], [0.022, 0.87], [0.022, 0.888], [0.05, 0.905], [0.062, 0.935], [0.055, 0.97], [0.03, 0.99], [0, 0.995]], 10),
    SPARK = star(0.05, {n: 4, high: 0.014, waist: 0.36, rays: [1.2, 0.8], both: true}).translate(0, 1.035, 0)
  for (const [posts, turn] of [[[[9, 0.78], [10.5, 0.78], [11.86, 0.78]], PI / 2], [[[15.6, 6.48], [15.6, 4.98], [15.6, 3.48], [15.6, 2.12]], 0]])
    posts.forEach(([x, z], i) => {
      s.add('brass', POST, {at: [x, 0.012, z], ...PLAIN})
      s.add('enamel', SPARK, {at: [x, 0.012, z], turn: [0, turn + PI / 2, 0], ...GILT, ...SM})
      const to = posts[i + 1]
      if (!to) return
      const l = Math.hypot(to[0] - x, to[1] - z),
        [u, v] = [(to[0] - x) / l, (to[1] - z) / l],
        [a, b] = [[x + u * 0.1, 0.8, z + v * 0.1], [to[0] - u * 0.1, 0.8, to[1] - v * 0.1]]
      s.add('velvet', rope(a, b, 0.2, 0.024, {n: 6, steps: 12}), {a: '#9c1830', b: '#3a0614', c: '#ff7a70', ...SM})
      for (const [p, e] of [[a, 1], [b, -1]]) s.add('brass', turned([[0.014, -0.075], [0.014, -0.045], [0.03, -0.035], [0.032, 0.03], [0.026, 0.04]], 8), {matrix: new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(u * e, -0.38, v * e).normalize())).setPosition(...p), ...PLAIN})
    })
  return {group: s.finish()}
}
