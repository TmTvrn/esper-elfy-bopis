// The two post clocks of the hall, in the spots of the park's plain ones: one before the wall beside desk 1, one beside the way out. Part of the piece
// `walls`. A drum with a face on both sides stands on a slim green post, carries the letter fins of the signs and the emerald on top.
// Middle of the foot at [x, z], the faces look along `turn`. Nothing is wider than the old clock below y 2.2.
import {T, block, turned, ring, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, EMERALD, GREEN} from './looks.mjs'
import {star, fin} from './works.mjs'

export const CLOCKS = [[-5.4, 3.38, PI / 2], [17, 8.48, 0]]
const HEAD = 2.7 // middle of the dial

export function clocks(s, {FRAME, CREAM}) {
  const SM = {smooth: 60},
    G = {...GOLD, ...SM},
    D = {...DARK_GOLD, ...SM},
    out = g => g.rotateX(PI / 2), // turned things then look toward +z
    FOOT = turned([[0.24, 0.035], [0.245, 0.06], [0.215, 0.075], [0.205, 0.24], [0.225, 0.255], [0.225, 0.28], [0.13, 0.33], [0.1, 0.44], [0.066, 0.52]], 8),
    SHOE = turned([[0.262, 0], [0.262, 0.026], [0.245, 0.042], [0.236, 0.042]], 8),
    COLLAR = turned([[0.06, -0.03], [0.084, -0.022], [0.09, 0], [0.084, 0.022], [0.06, 0.03]], 12),
    POST = turned([[0.066, 0.5], [0.058, 1.2], [0.052, 2.14]], 8),
    CUP = turned([[0.052, 2.08], [0.075, 2.1], [0.06, 2.14], [0.09, 2.2], [0.17, 2.25], [0.2, 2.29], [0.2, 2.34]], 12),
    RIM = out(turned([[0.405, -0.05], [0.42, 0.13], [0.418, 0.165], [0.395, 0.18], [0.355, 0.172], [0.342, 0.142]], 28)),
    BODY = out(turned([[0.398, -0.12], [0.41, -0.05], [0.41, 0.05], [0.398, 0.12]], 28)),
    WELL = out(turned([[0.35, 0.146], [0.27, 0.146]], 28)),
    FACE = out(turned([[0.272, 0.144], [0.268, 0.152], [0, 0.154]], 28)),
    HALO = ring(0.27, 0.008, {n: 32, m: 5}),
    GEM = hull([0, 1, 2, 3, 4, 5].flatMap(k => [[0.05 * Math.sin((k * TAU) / 6), 0.075, 0.05 * Math.cos((k * TAU) / 6)], [0.062 * Math.sin((k * TAU) / 6), 0.14, 0.062 * Math.cos((k * TAU) / 6)]]).concat([[0, 0.02, 0], [0, 0.24, 0]])),
    CROWN = turned([[0.11, 0.0], [0.1, 0.03], [0.05, 0.05], [0.045, 0.075], [0.07, 0.1], [0.06, 0.105], [0.03, 0.09]], 10),
    hand = (long, wide) => hull([[-wide, 0, 0], [wide, 0, 0], [wide * 1.7, long * 0.68, 0], [-wide * 1.7, long * 0.68, 0], [0, long, 0], [0, -0.05, 0], [0, long * 0.62, 0.008]])
  for (const [x, z, turn] of CLOCKS) {
    const M = new T.Matrix4().makeRotationY(turn).setPosition(x, 0, z),
      put = (mat, g, look, at = [0, 0, 0], tilt = 0, back = false) => {
        const m = new T.Matrix4().makeTranslation(...at)
        if (back) m.premultiply(new T.Matrix4().makeRotationY(PI))
        s.add(mat, g, {...look, matrix: M.clone().multiply(m).multiply(new T.Matrix4().makeRotationZ(tilt))})
      }
    put('brass', SHOE, D)
    put('enamel', FOOT, GREEN)
    put('enamel', POST, GREEN)
    for (const y of [0.53, 1.22, 1.3]) put('brass', COLLAR, G, [0, y, 0])
    // four brass strips run up the post
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2 + PI / 8 // on the flat sides
      s.add('brass', block(0.018, 0.62, 0.008, 0.003), {...D, matrix: M.clone().multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(0, 0.87, 0.0605))})
      s.add('brass', block(0.018, 0.74, 0.008, 0.003), {...D, matrix: M.clone().multiply(new T.Matrix4().makeRotationY(a)).multiply(new T.Matrix4().makeTranslation(0, 1.7, 0.0535))})
    }
    put('brass', CUP, G)
    put('enamel', BODY, GREEN, [0, HEAD, 0])
    put('brass', CROWN, G, [0, HEAD + 0.405, 0])
    put('crystal', GEM, EMERALD, [0, HEAD + 0.42, 0])
    for (const back of [false, true]) {
      const on = (mat, g, look, at, tilt) => put(mat, g, look, at, tilt, back)
      put('enamel', star(0.085, {n: 8, high: 0.02, waist: 0.36, rays: [1, 0.6]}), G, [0, 0.158, 0.19], 0, back)
      on('brass', RIM, G, [0, HEAD, 0])
      on('enamel', WELL, FRAME, [0, HEAD, 0])
      on('enamel', FACE, CREAM, [0, HEAD, 0])
      on('brass', HALO, D, [0, HEAD, 0.15])
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12,
          big = k % 3 === 0,
          r = big ? 0.222 : 0.235
        on('enamel', new T.BoxGeometry(big ? 0.022 : 0.012, big ? 0.062 : 0.036, 0.006), FRAME, [-r * Math.sin(a), HEAD + r * Math.cos(a), 0.154], a)
        if (big) on('enamel', star(0.03, {n: 4, high: 0.008, waist: 0.36}), G, [-0.309 * Math.sin(a), HEAD + 0.309 * Math.cos(a), 0.146])
      }
      // eight past ten
      on('enamel', star(0.06, {n: 8, high: 0.006, waist: 0.4, rays: [1, 0.6]}), G, [0, HEAD, 0.153])
      on('enamel', hand(0.145, 0.011), FRAME, [0, HEAD, 0.163], 0.98)
      on('enamel', hand(0.215, 0.008), FRAME, [0, HEAD, 0.169], -0.84)
      on('brass', out(turned([[0.02, 0.17], [0.018, 0.18], [0, 0.184]], 10)), G, [0, HEAD, 0])
      fins.forEach(([g, y]) => put('brass', g, G, [0.41 - y * y * 1.4, HEAD + y, 0], 0, back))
    }
  }
}
const fins = [[0.21, 0.09], [0.18, 0], [0.145, -0.08]].map(([l, y]) => [fin(l, 0.085, {thick: 0.09, lift: 0.3, n: 4}), y])
