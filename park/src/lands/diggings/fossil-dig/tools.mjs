// What lies ready on the dig table: the large magnifier in its clamp, four specimen tubes in a rack, a pot of brushes.
import {Set3, T, V, block, turned, tube, ring, slab, warp, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, GOLD, TIMBER, IRON, BOARD, LACQUER, LEATHER, DARK_WOOD, GOO, CURL, SAND, OLD_BONE, MARROW} from './looks.mjs'
import {random, shard} from './rocks.mjs'
export const ready = true
const loop = (a, n) => turned([...a, a[0]], n)

export function build() {
  const s = new Set3('tools'), r = random(77), brass = (g, o) => s.add('brass', g, {...BRASS, ...o})
  r()
  // ------------------------------------------------ the magnifier. Its own frame: y up the handle to the lens, z out of the lens
  {
    const y = V(-0.52, 0.822, -0.23).normalize(), n = V(0, 0.36, 0.93), z = n.addScaledVector(y, -n.dot(y)).normalize(),
      m = new T.Matrix4().makeBasis(y.clone().cross(z), y, z).setPosition(0.5, 1.86, -3.02), put = o => ({matrix: m, ...o})
    // the bezel in three steps, with a milled middle
    s.add('brass', loop([[0.196, -0.022], [0.236, -0.026], [0.243, -0.018], [0.243, -0.012], [0.254, -0.008], [0.256, 0], [0.254, 0.008], [0.243, 0.012], [0.243, 0.018], [0.236, 0.028], [0.222, 0.032], [0.214, 0.026], [0.204, 0.024], [0.196, 0.016]], 36).rotateX(PI / 2), put({smooth: 32, ...GOLD}))
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; if (Math.abs(a - 1.5 * PI) < 0.2) continue; brass(block(0.008, 0.012, 0.02, 0.002), put({at: [0.2545 * Math.cos(a), 0.2545 * Math.sin(a), 0], turn: [0, 0, a]})) }
    // what it enlarges: grains as big as peas, the end of a rib, a splinter of marrow. The same on both sides, so that it is true from behind too
    for (const e of [1, -1]) {
      const turn = e > 0 ? [0, 0, 0] : [0, PI, 0], sand = [], N = 22, high = (a, k) => 0.004 + 0.012 * (1 - k * k) + 0.007 * Math.sin(a * 5 + k * 9) * Math.sin(k * 11) * (1 - k), p = (i, j) => { const a = (i / N) * TAU, k = j / 5; return [0.198 * k * Math.cos(a), 0.198 * k * Math.sin(a), high(a, k)] }
      for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const [A, B, C, D] = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)]; sand.push(...A, ...B, ...C); if (j) sand.push(...A, ...C, ...D) }
      s.add('stone', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sand, 3)), put({turn, smooth: 60, ...SAND}))
      for (let i = 0; i < 12; i++) { const a = i * 2.4, k = 0.18 * Math.sqrt((i + 0.5) / 12), q = 0.007 + 0.011 * r(); s.add('stone', block(q * 2, q * 1.7, q * 1.5, q * 0.6), {matrix: m.clone().multiply(new T.Matrix4().makeRotationY(e > 0 ? 0 : PI)), at: [k * Math.cos(a), k * Math.sin(a), 0.013], turn: [r() * 3, r() * 3, r() * 3], ...SAND}) }
      s.add('bone', tube([[-0.17, -0.06, 0.004], [-0.08, 0.02, 0.014], [0.03, 0.05, 0.016], [0.15, 0.02, 0.004]], h => 0.03 - 0.008 * Math.sin(h * PI) + 0.014 * Math.exp(-(((h - 0.12) / 0.09) ** 2)), {n: 9, steps: 14}), put({turn, smooth: 50, ...OLD_BONE.plain}))
      s.add('crystal', shard(0.12, 0.022, 4), {matrix: m.clone().multiply(new T.Matrix4().makeRotationY(e > 0 ? 0 : PI)), at: [0.04, -0.12, 0.012], turn: [0.25, 0, -0.7], ...MARROW, wear: 0})
      s.add('glass', turned([[0.2, 0.004], [0.16, 0.03], [0.1, 0.045], [0.04, 0.052], [0, 0.053]], 32).rotateX(PI / 2), put({turn, smooth: 70, a: '#f0fbff', b: '#90c0d0', k: [0.1, 1], wear: 0.1}))
    }
    // the window of the hall stands in it twice, and it gathers the sun at its lower rim
    for (const [R, a, arc, w] of [[0.158, 1.6, 1.6, 0.0075], [0.166, 4.7, 1.2, 0.005]]) s.add('crystal', tube(Array.from({length: 9}, (_, i) => { const q = a + (arc * i) / 8; return [R * Math.cos(q), R * Math.sin(q), 0.055 - 0.045 * (R / 0.2) ** 2] }), h => 0.001 + w * Math.sin(h * PI), {n: 6, steps: 14}), put({smooth: 60, ...CURL}))
    // neck, collar, fluted wood, end
    brass(block(0.075, 0.05, 0.05, 0.012), put({at: [0, -0.262, 0]}))
    s.add('brass', turned([[0.0, 0], [0.034, 0], [0.036, 0.01], [0.03, 0.018], [0.022, 0.03], [0.022, 0.044], [0.032, 0.052], [0.034, 0.064], [0.026, 0.074], [0.024, 0.09], [0, 0.09]], 16), put({at: [0, -0.365, 0], smooth: 40, ...GOLD}))
    const L = 0.27, wood = turned([[0.026, 0.004], [0.034, 0.012], [0.042, 0.06], [0.045, 0.12], [0.042, 0.19], [0.034, 0.25], [0.03, L]], 32)
    s.add('wood', warp(wood, (a, b, c) => { const t = Math.atan2(c, a), k = 1 - 0.17 * Math.max(0, Math.cos(8 * t)) * Math.sin(Math.min(1, Math.max(0, b / L)) * PI); return [a * k, b, c * k] }), put({at: [0, -0.365 - L, 0], smooth: 40, along: 'uv', ...TIMBER, a: '#6e2a1c', b: '#2a0c08', c: '#a85a34', coat: 0.8}))
    s.add('brass', turned([[0, 0], [0.03, 0.002], [0.047, 0.014], [0.05, 0.03], [0.044, 0.038], [0.044, 0.05], [0.038, 0.058], [0.03, 0.06]], 18), put({at: [0, -0.365 - L - 0.05, 0], smooth: 40, ...GOLD}))
    // the clamp on the corner of the tray
    const c = V(0, -0.335, 0).applyMatrix4(m), arm = [[0.29, 1.5, -3.08], [0.4, 1.54, -3.05], [c.x - 0.09, c.y - 0.02, c.z - 0.045], [c.x, c.y, c.z - 0.045]]
    brass(tube(arm, 0.014, {n: 8}), {smooth: 60})
    s.add('steel', ring(0.036, 0.011, {n: 18, m: 6}).rotateX(PI / 2), put({at: [0, -0.335, 0], smooth: 60, ...IRON}))
    brass(block(0.05, 0.1, 0.07, 0.012), {at: [0.338, 1.5, -3.08]})
    brass(turned([[0.02, 0], [0.018, 0.01], [0.008, 0.012], [0.008, 0.03], [0, 0.03]], 10).rotateZ(-PI / 2), {at: [0.362, 1.5, -3.08], smooth: 50})
    s.add('steel', block(0.012, 0.06, 0.016, 0.004), {at: [0.395, 1.5, -3.08], turn: [0.6, 0, 0], ...IRON})
  }

  // ------------------------------------------------ four specimen tubes in a rack on the crates' lids
  {
    const Y = 1.636, z = -3.33, X = [-3.18, -2.965, -2.75, -2.535], H = [0.38, 0.365, 0.35, 0.33]
    s.add('wood', block(0.94, 0.034, 0.24, 0.01), {at: [-2.858, Y + 0.02, z], along: 'x', ...TIMBER})
    brass(block(0.95, 0.012, 0.014, 0.004), {at: [-2.858, Y + 0.022, z + 0.12]})
    for (const x of [-3.31, -2.405]) {
      s.add('wood', block(0.03, 0.34, 0.07, 0.01), {at: [x, Y + 0.17, z - 0.05], along: 'y', ...TIMBER})
      brass(block(0.042, 0.03, 0.082, 0.008), {at: [x, Y + 0.33, z - 0.05]})
      brass(block(0.042, 0.03, 0.082, 0.008), {at: [x, Y + 0.05, z - 0.05]})
    }
    brass(tube([[-3.31, Y + 0.27, z - 0.08], [-2.858, Y + 0.27, z - 0.08], [-2.405, Y + 0.27, z - 0.08]], 0.01, {n: 8, steps: 6}), {smooth: 60})
    X.forEach((x, i) => {
      const y = Y + 0.037, h = H[i]
      s.add('brass', turned([[0.08, 0], [0.084, 0.008], [0.084, 0.026], [0.074, 0.034], [0.07, 0.052], [0.062, 0.056]], 18), {at: [x, y, z], smooth: 35, ...GOLD})
      for (let k = 0; k < 4; k++) brass(block(0.022, 0.03, 0.022, 0.006), {at: [x + 0.078 * Math.cos((k + 0.5) * PI / 2), y + 0.02, z + 0.078 * Math.sin((k + 0.5) * PI / 2)], turn: [0, -(k + 0.5) * PI / 2, 0]})
      s.add('goo', turned([[0, 0.045], [0.056, 0.045], [0.058, h * 0.4], [0.056, h * 0.8], [0.057, h - 0.01], [0, h - 0.012]], 22), {at: [x, y, z], smooth: 60, ...GOO[i]})
      // pale curls and flakes that never settle
      for (let k = 0; k < 3; k++) { const a0 = k * 2.1 + i, y0 = 0.07 + 0.09 * k, up = 0.1 + 0.05 * r(); s.add('crystal', tube(Array.from({length: 6}, (_, q) => { const a = a0 + q * 0.42, w = 0.0545 + 0.002 * Math.sin(q * 2); return [w * Math.sin(a), y0 + (up * q) / 5 + 0.012 * Math.sin(q * 2.2 + i), w * Math.cos(a)] }), h => 0.0015 + 0.0075 * Math.sin(h * PI), {n: 4, steps: 9}), {at: [x, y, z], smooth: 70, ...CURL}) }
      for (let k = 0; k < 9; k++) { const a = r() * TAU; s.add('crystal', block(0.012 + 0.012 * r(), 0.014 + 0.014 * r(), 0.008, 0.003), {at: [x + 0.055 * Math.sin(a), y + 0.07 + r() * (h - 0.1), z + 0.055 * Math.cos(a)], turn: [r(), a, r() * 3], smooth: 0, ...CURL}) }
      s.add('glass', turned([[0.063, 0.04], [0.064, h * 0.5], [0.063, h + 0.01]], 22), {at: [x, y, z], smooth: 60, a: '#f0fbff', b: '#90c0d0', k: [0.05], wear: 0.1})
      s.add('brass', turned([[0.062, 0], [0.074, 0.004], [0.076, 0.014], [0.07, 0.022], [0.07, 0.034], [0.074, 0.04], [0.072, 0.05], [0.05, 0.058], [0.042, 0.062], [0.042, 0.082], [0.054, 0.086], [0.056, 0.098], [0.054, 0.112], [0.046, 0.118], [0, 0.118]], 20), {at: [x, y + h, z], smooth: 35, ...GOLD})
      s.add('brass', ring(0.068, 0.005, {n: 20, m: 6}).rotateX(PI / 2), {at: [x, Y + 0.27, z], smooth: 60, ...BRASS}) // its clip
      brass(block(0.014, 0.014, 0.03, 0.004), {at: [x, Y + 0.27, z - 0.075]})
      // a tag on a cord, one dot more on every tube
      s.add('ivory', slab([[-0.018, -0.026], [0.018, -0.026], [0.018, 0.018], [0.01, 0.026], [-0.01, 0.026], [-0.018, 0.018]], 0.005, 0.0015), {at: [x + 0.02, y + h - 0.045, z + 0.066], turn: [0, 0.3, 0.1 * (i - 1.5)], a: '#ffecc0', b: '#a87840', c: '#fff0cc', k: [0.4, 0.35, 0.5], rough: 0.32})
      for (let k = 0; k <= i; k++) s.add('vinyl', block(0.006, 0.006, 0.003, 0.001), {at: [x + 0.022 + (k % 2 ? 0.007 : -0.007), y + h - 0.052 + 0.014 * Math.floor(k / 2), z + 0.0715], turn: [0, 0.3, 0], ...LEATHER})
    })
  }

  // ------------------------------------------------ the brush pot, and the knob on the cheek beside it
  {
    const [x, y, z] = [-3.25, 1.63, -3.115]
    s.add('brass', turned([[0, 0.004], [0.084, 0], [0.09, 0.008], [0.09, 0.02], [0.082, 0.026], [0.083, 0.13], [0.085, 0.148], [0.094, 0.152], [0.096, 0.162], [0.092, 0.17], [0.082, 0.17], [0.08, 0.13], [0, 0.12]], 26), {at: [x, y, z], smooth: 35, ...GOLD})
    for (let i = 0; i < 9; i++) { const a = -0.4 + i * 0.5; brass(turned([[0.007, 0], [0.006, 0.004], [0, 0.006]], 6).rotateX(PI / 2), {at: [x + 0.0895 * Math.sin(a), y + 0.014, z + 0.0895 * Math.cos(a)], turn: [0, a, 0], smooth: 60}) }
    const HAIR = {along: 'x', ...BOARD, a: '#e2c890', b: '#8a6232', c: '#fff0c8', wear: 0}
    for (const [dx, dz, lean, back, k, tone] of [[-0.035, 0.01, 0.16, 0.05, 1, 0], [0.045, 0.02, -0.42, 0.1, 0.86, 1], [0.01, -0.035, -0.05, -0.12, 0.7, 0]]) {
      const m = new T.Matrix4().compose(V(x + dx, y + 0.06, z + dz), new T.Quaternion().setFromEuler(new T.Euler(back, 0, lean)), new T.Vector3(k, k, k)), flat = m.clone().multiply(new T.Matrix4().makeScale(1, 1, 0.6))
      s.add('paintedWood', turned([[0.012, 0], [0.017, 0.08], [0.021, 0.16], [0.016, 0.18]], 10), {matrix: m, smooth: 50, along: 'uv', ...LACQUER, ...(tone ? {} : {})})
      s.add('steel', turned([[0.017, 0.165], [0.03, 0.18], [0.034, 0.19], [0.034, 0.222], [0.037, 0.226], [0.035, 0.232]], 12), {matrix: flat, smooth: 40, ...IRON})
      s.add('wood', turned([[0.033, 0.225], [0.04, 0.28], [0.03, 0.31], [0, 0.315]], 10), {matrix: flat, ...HAIR})
      for (let i = 0; i < 18; i++) { const t = i * 2.4, q = Math.sqrt((i + 0.5) / 18) * 0.032, w = 1.25 + 0.2 * r(), c = Math.cos(t) * q, d = Math.sin(t) * q; s.add('wood', tube([[c, 0.228, d], [c * 1.2, 0.28, d * 1.2], [c * w, 0.335 + 0.025 * r() - q * 0.3, d * w]], h => 0.0075 - 0.0055 * h, {n: 3, steps: 2}), {matrix: flat, ...HAIR}) }
    }
    // a small loupe on a stalk
    const m = new T.Matrix4().compose(V(x + 0.012, y + 0.07, z + 0.05), new T.Quaternion().setFromEuler(new T.Euler(0.06, 0.25, 0.03)), new T.Vector3(1, 1, 1))
    brass(block(0.022, 0.18, 0.012, 0.004), {at: [0, 0.09, 0], matrix: m})
    s.add('steel', loop([[0.024, -0.012], [0.038, -0.012], [0.041, -0.006], [0.041, 0.006], [0.038, 0.012], [0.024, 0.012]], 20).rotateX(PI / 2), {at: [0, 0.205, 0], matrix: m, smooth: 35, ...IRON})
    s.add('glass', turned([[0, -0.008], [0.025, 0], [0, 0.008]], 16).rotateX(PI / 2), {at: [0, 0.205, 0], matrix: m, smooth: 60, a: '#c4e8f4', b: '#3a7a94', k: [0.16], wear: 0.1})
    // the knob: turned wood, brass ball
    s.add('wood', turned([[0.03, 0], [0.026, 0.02], [0.018, 0.04], [0.02, 0.1], [0.024, 0.115], [0, 0.115]], 14), {at: [-3.47, 1.44, -3.09], smooth: 45, along: 'uv', ...DARK_WOOD})
    s.add('brass', turned([[0.0, 0], [0.026, 0.004], [0.028, 0.012], [0.02, 0.02], [0.034, 0.034], [0.043, 0.056], [0.04, 0.076], [0.026, 0.092], [0, 0.098]], 18), {at: [-3.47, 1.55, -3.09], smooth: 40, ...GOLD})
  }
  return {group: s.finish()}
}
