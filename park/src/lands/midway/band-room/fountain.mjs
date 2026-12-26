// The pulse fountain: a column of cut crystal with light running up in it, strings of beads that end in drops of rose glass, and drum pads round its foot.
import {Set3, T, turned, tube, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, TEAL, RED, gemLook} from './looks.mjs'
import {FLOOR, cut, gem, rivet, star, brilliant, windKey, toward, swing} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
const {at} = cut(60, 400, 3), Z = -4.42
export function build() {
  const s = new Set3('fountain'), x = at(645, 700, Z)[0], y = v => at(645, v, Z)[1], put = {at: [x, 0, Z]}, m = 0.00192
  // the foot: teal plates between brass ribs, each with a star or a gem
  const f = FLOOR
  s.add('brass', turned([[0.64, f], [0.65, f + 0.02], [0.65, f + 0.07], [0.62, f + 0.09]], 12, {start: PI / 12}), {...put, ...GOLD, a: '#9a5c38'})
  s.add('enamel', turned([[0.605, f + 0.085], [0.46, f + 0.27]], 12, {start: PI / 12}), {...put, ...TEAL, a: '#174a50', wear: 0.6})
  s.add('brass', turned([[0.46, f + 0.26], [0.49, f + 0.27], [0.49, f + 0.31], [0.47, f + 0.33], [0.4, f + 0.335], [0.4, f + 0.36], [0.37, f + 0.375], [0.345, f + 0.375], [0.34, f + 0.34]], 24), {...put, smooth: 24, ...GOLD})
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU, b = (i / 12) * TAU, p = (r, y, t) => [x + r * sin(t), y, Z + r * cos(t)]
    s.add('brass', block(0.05, 0.25, 0.035, 0.01), {at: p(0.54, f + 0.175, a), turn: [-0.67, a, 0], ...GOLD, along: 'y'})
    for (const [r, h] of [[0.6, f + 0.115], [0.49, f + 0.245]]) s.add('brass', rivet(0.012), {at: p(r + 0.004, h, a), turn: [-0.67, a, 0], ...RICH})
    const o = {at: p(0.522, f + 0.18, b), turn: [-0.67, b, 0]}
    if (i % 3) s.add('brass', star(0.06, 0.018, 0.016, 4), {...o, ...RICH})
    else {
      s.add('brass', turned([[0.098, 0], [0.098, 0.014], [0.082, 0.014]], 4).rotateX(PI / 2).scale(1.15, 0.8, 1), {...o, ...RICH})
      s.add('crystal', turned([[0.084, 0.006], [0, 0.034]], 4).rotateX(PI / 2).scale(1.15, 0.8, 1), {...o, ...gemLook('aqua', 1.1)})
    }
    s.add('brass', rivet(0.012), {at: p(0.488, f + 0.29, a), turn: [0, a, 0], ...RICH})
  }
  // light welling up out of the basin
  s.add('lamp', turned([[0.33, f + 0.36], [0, f + 0.365]], 20), {...put, a: '#38d0c4', c: '#c8fff4', k: [0.9]})
  // the column: a hot core in a glassy hexagon, two belts of great crystals on it
  const L = y(180), base = f + 0.36
  s.part('core')
  s.add('lamp', turned([[0.085, base], [0.05, base + 0.4], [0.045, L]], 8), {...put, a: '#2cc8bc', c: '#d8fff8', k: [0.95]})
  s.add('crystal', turned([[0.155, base], [0.15, y(560)], [0.13, y(330)], [0.095, y(260)], [0.075, L]], 6, {start: PI / 6}), {...put, ...gemLook('aqua', 1.7), a: '#a4fff4', b: '#1a8c90'})
  for (const [v, r, h] of [[770, 0.225, 0.165], [450, 0.185, 0.15]])
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + PI / 4 + (v < 500 ? PI / 4 : 0), q = r * 0.62
      s.add('crystal', gem(r * 0.62, h, h, 4), {at: [x + q * sin(a), y(v), Z + q * cos(a)], turn: [0, a + PI / 4, 0], ...gemLook('aqua', 1.9), a: '#a4fff4', b: '#1c9498'})
    }
  s.add('crystal', gem(0.135, 0.13, 0.17, 6), {at: [x, y(100), Z], ...gemLook('blue', 1.8), a: '#a8bcff'})
  s.add('brass', turned([[0.05, 0], [0.062, 0.01], [0.062, 0.03], [0.05, 0.04]], 12), {at: [x, L - 0.02, Z], ...RICH})
  for (const [v, r] of [[585, 0.2], [338, 0.165], [255, 0.15]]) {
    s.add('brass', turned([[r * 0.72, -0.028], [r, -0.03], [r * 1.03, 0], [r, 0.03], [r * 0.72, 0.028]], 24), {at: [x, y(v), Z], smooth: 24, ...RICH})
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.add('brass', rivet(0.01), {at: [x + r * 1.02 * sin(a), y(v), Z + r * 1.02 * cos(a)], turn: [0, a, 0], ...OLD_GOLD}) }
  }
  // wound up from the side, like everything in this band
  s.part('key')
  const kp = [x - 0.2, y(590), Z + 0.02], km = toward(kp, [x - 0.8, y(590), Z + 0.02], 0)
  s.add('brass', windKey(0.085), {into: 'key', matrix: km, ...RICH})
  s.add('brass', turned([[0.05, -0.04], [0.075, -0.02], [0.075, 0.03], [0.045, 0.05]], 14), {matrix: km, smooth: 30, ...GOLD})
  // eight strings of beads: glass, pearl and brass by turns, a rose drop at each end
  const drops = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35, R = 0.66 + 0.16 * (i % 2), fall = 0.42 + 0.18 * ((i * 5) % 3), top = y(225)
    const p = t => [x + (0.09 + R * t) * sin(a), top + 0.62 * t * (1 - t) * 1.5 - fall * t ** 2.2, Z + (0.09 + R * t) * cos(a)]
    s.add('steel', tube(Array.from({length: 9}, (_, k) => p(k / 8)), 0.006, {n: 5, steps: 24}), {a: '#d8d4cc', b: '#6a6460'})
    let t = 0.06, k = 0
    while (t < 0.95) {
      const [A, B] = [p(t), p(t + 0.05)], mm = toward(A, B), r = 0.017 + 0.009 * ((k * 7 + i) % 3 === 0)
      if (k % 5 === 3) s.add('brass', ball(r * 0.95, 1), {at: A, smooth: 60, ...RICH})
      else if (k % 2) s.add('crystal', turned([[r * 0.7, -r * 1.2], [r, -r * 0.6], [r, r * 0.6], [r * 0.7, r * 1.2]], 6), {matrix: mm, a: '#fff0e8', b: '#c08a78', c: '#ffd0b0', k: [0.55, 1, 1]})
      else s.add('ivory', ball(r, 1).scale(1, 1.25, 1), {matrix: mm, smooth: 60, a: '#fff2e4', b: '#d0a890', c: '#ffffff', k: [0, 0.1]})
      t += 0.052
      k++
    }
    const e = p(1), hue = i % 4 === 2 ? 'violet' : 'pink'
    s.add('brass', ball(0.026, 1), {at: [e[0], e[1] + 0.02, e[2]], smooth: 60, ...RICH})
    s.add('crystal', gem(0.062, 0.06, 0.085, 6), {at: [e[0], e[1] - 0.065, e[2]], ...gemLook(hue, 1.6)})
    drops.push(e)
  }
  // two little stands behind it and pads all round
  for (const d of [-1, 1]) {
    const q = [x + d * 0.42, 0, Z - 0.12]
    s.add('brass', turned([[0.05, f + 0.33], [0.04, f + 0.45], [0.055, f + 0.5], [0.04, f + 0.56], [0.03, f + 0.62], [0.06, f + 0.64], [0.13, f + 0.66], [0.13, f + 0.69], [0, f + 0.695]], 16), {at: q, smooth: 30, ...GOLD})
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.16, R = 0.83, q = [x + R * sin(a), f, Z + R * cos(a)]
    s.add('brass', turned([[0.165, 0], [0.17, 0.012], [0.17, 0.032], [0.155, 0.045], [0.12, 0.045], [0.115, 0.03]], 22), {at: q, smooth: 28, ...GOLD})
    s.add('enamel', turned([[0.115, 0.03], [0.108, 0.05], [0.07, 0.062], [0, 0.067]], 18), {at: q, smooth: 50, ...RED, a: '#e04058', wear: 0.15})
    s.add('brass', tube([[x + 0.6 * sin(a), f + 0.02, Z + 0.6 * cos(a)], [x + 0.7 * sin(a), f + 0.018, Z + 0.7 * cos(a)]], 0.018, {n: 6, straight: true}), {...OLD_GOLD})
  }
  // sparks that rise in the crystal
  const n = 26, spark = new T.InstancedMesh(new T.OctahedronGeometry(0.011, 0), new T.MeshBasicMaterial({color: '#a8fff0', transparent: true, blending: T.AdditiveBlending, depthWrite: false}), n), M = new T.Matrix4()
  spark.userData.moving = true
  spark.name = 'sparks'
  spark.frustumCulled = false
  s.own(spark)
  const group = s.finish(), key = group.getObjectByName('key')
  return {
    group,
    tick(t) {
      key.position.set(...kp).sub(new T.Vector3(...kp).applyAxisAngle(new T.Vector3(1, 0, 0), t * 0.8))
      key.rotation.x = t * 0.8
      for (let i = 0; i < n; i++) {
        const q = (i * 0.618 + t * (0.05 + 0.03 * (i % 4))) % 1, a = i * 2.4 + q * 5, r = 0.2 + 0.09 * (i % 3) * (1 - q)
        spark.setMatrixAt(i, M.makeTranslation(x + r * sin(a), base + q * 1.5, Z + r * cos(a)).scale(new T.Vector3().setScalar(sin(q * PI))))
      }
      spark.instanceMatrix.needsUpdate = true
    },
  }
}
