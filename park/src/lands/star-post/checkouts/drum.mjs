// The sorting drum under the ceiling, and the round sign STAR POST that hangs from it. The park's ring of stars turns between the two.
import {Set3, T, turned, tube, block, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, GREEN, INK, GILT} from './looks.mjs'
import {word, bend} from './letters.mjs'
import {lantern} from './lanterns.mjs'
import {bolt, stud, star, fin, bulbs, smoothly} from './works.mjs'
export const ready = true
export const DRUM = [9.88, 0, 2.56]
export const FACE = Math.atan2(-DRUM[0], -DRUM[2]) // turn that faces the camera
const SM = {smooth: 40}
/** A place on the drum: angle from +z toward +x, how far out, how high. x runs to the right of who looks at it, z out of it. */
const on = (a, r, y) => new T.Matrix4().makeRotationY(a).setPosition(DRUM[0] + r * Math.sin(a), y, DRUM[2] + r * Math.cos(a))

export function build() {
  const s = smoothly(new Set3('drum')),
    at = DRUM,
    round = (mat, line, look, n = 52, o) => s.add(mat, turned(line, n, o), {at, ...look, ...SM})
  // ---- the drum: a green wall between brass rims, a broad flange below, and a lid like a folded paper star
  round('enamel', [[1.93, 3.93], [1.905, 3.97], [1.905, 4.27], [1.93, 4.3]], GREEN)
  round('brass', [[1.93, 4.3], [1.975, 4.3], [1.985, 4.315], [1.985, 4.35], [1.965, 4.365], [1.7, 4.365]], GOLD)
  round('brass', [[1.905, 4.205], [1.925, 4.21], [1.925, 4.228], [1.905, 4.234]], DARK_GOLD)
  round('brass', [[2.035, 3.808], [2.04, 3.798], [2.07, 3.796], [2.09, 3.812], [2.095, 3.838], [2.085, 3.862], [2.04, 3.872]], GOLD)
  round('enamel', [[1.9, 3.8], [2.035, 3.808]], INK)
  round('enamel', [[2.045, 3.87], [1.98, 3.885], [1.955, 3.92]], GREEN)
  round('brass', [[1.96, 3.915], [1.965, 3.932], [1.93, 3.942]], GOLD)
  round('enamel', [[1.76, 3.84], [1.77, 3.822], [1.9, 3.822], [1.9, 3.8]], INK)
  round('brass', [[1.66, 3.86], [1.66, 3.8], [1.69, 3.79], [1.745, 3.79], [1.76, 3.805], [1.76, 3.84]], GOLD)
  round('enamel', [[1.66, 4.27], [1.66, 3.86]], {...GREEN, a: '#0e4240'})
  const lid = [[], []],
    N = 24
  for (let k = 0; k < N; k++) {
    const p = (r, a, y) => [DRUM[0] + r * Math.sin(a), y, DRUM[2] + r * Math.cos(a)],
      [a, m, b] = [k, k + 0.5, k + 1].map(v => (v / N) * TAU)
    lid[0].push(...p(0, 0, 4.2), ...p(1.67, m, 4.23), ...p(1.67, a, 4.29))
    lid[1].push(...p(0, 0, 4.2), ...p(1.67, b, 4.29), ...p(1.67, m, 4.23))
    s.add('brass', tube([p(0.3, m, 4.199), p(1.66, m, 4.226)], 0.008, {n: 4, straight: true}), {...DARK_GOLD, ...SM})
  }
  lid.forEach((pos, k) => s.add('enamel', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), k ? INK : {...GREEN, a: '#0e4240'}))
  s.add('enamel', star(0.42, {n: 8, high: 0.05, waist: 0.4, rays: [1, 0.7]}), {at: [DRUM[0], 4.2, DRUM[2]], turn: [PI / 2, FACE, 0], ...GILT, ...SM})
  // eight straps, each with four bolts, and between them a slim star in every field
  for (let k = 0; k < 8; k++) {
    const a = FACE + 0.12 + (k * TAU) / 8,
      M = on(a, 1.925, 4.1),
      strap = slab([[-0.095, -0.2], [0.095, -0.2], [0.12, -0.15], [0.12, 0.17], [0.095, 0.215], [-0.095, 0.215], [-0.12, 0.17], [-0.12, -0.15]], 0.045, 0.012)
    s.add('brass', strap, {matrix: M, ...GOLD, ...SM})
    s.add('brass', block(0.13, 0.27, 0.02, 0.008).translate(0, 0.01, 0.05), {matrix: M, ...DARK_GOLD, ...SM})
    for (const y of [-0.155, 0.17]) for (const x of [-0.07, 0.07]) s.add('brass', bolt(0.017).rotateX(PI / 2).translate(x, y, 0.045), {matrix: M, ...GOLD, ...SM})
    s.add('brass', stud(0.026, 8).rotateX(PI / 2).translate(0, 0.01, 0.059), {matrix: M, ...GOLD, ...SM})
    // foot of the strap over the flange
    s.add('brass', block(0.2, 0.05, 0.16, 0.014).translate(0, -0.21, 0.075), {matrix: M, ...DARK_GOLD, ...SM})
    const F = on(a + TAU / 16, 1.912, 4.1)
    s.add('enamel', star(0.1, {n: 4, high: 0.014, waist: 0.3}), {matrix: F, ...GILT, ...SM})
    for (const e of [-1, 1]) for (const q of [0.17, 0.25]) s.add('brass', stud(0.014).rotateX(PI / 2), {matrix: on(a + TAU / 16 + (e * q) / 1.9, 1.91, 4.1), ...GOLD, ...SM})
    s.add('brass', stud(0.018).rotateX(PI / 2), {matrix: on(a + TAU / 16, 2.09, 3.85), ...DARK_GOLD, ...SM})
  }
  // sockets where the glass tubes go through the wall
  for (const [x, y, z, r] of [[11.77, 4.0, 2.13, 0.2], [8.0, 3.84, 3.54, 0.17], [10.18, 4.1, 0.63, 0.22]]) {
    const a = Math.atan2(x - DRUM[0], z - DRUM[2])
    s.add('brass', turned([[r + 0.005, -0.03], [r + 0.06, -0.03], [r + 0.07, 0.01], [r + 0.045, 0.035], [r + 0.03, 0.07], [r + 0.005, 0.07]], 20).rotateX(PI / 2), {matrix: on(a, 1.93, y), ...GOLD, ...SM})
  }
  // lanterns on brackets: four stand on their arm, three hang below it
  for (const [turn, low] of [[-1.05, 0], [0.95, 0], [2.5, 0], [-2.4, 0], [-0.78, 1], [0.6, 1]]) {
    const a = FACE + turn,
      R = 2.33,
      M = on(a, 0, 0),
      bar = (pts, r, look = DARK_GOLD) => s.add('brass', tube(pts.map(([q, y]) => [0, y, q]), r, {n: 6, steps: 10}), {matrix: M, ...look, ...SM}),
      p = [DRUM[0] + R * Math.sin(a), low ? 3.44 : 4.06, DRUM[2] + R * Math.cos(a)]
    s.add('brass', block(0.1, 0.26, 0.03, 0.01).translate(0, 4.06, 1.93), {matrix: M, ...DARK_GOLD, ...SM})
    if (low) {
      bar([[2.06, 3.84], [2.2, 3.86], [2.31, 3.84], [2.34, 3.77], [2.33, 3.7]], 0.014, GOLD)
      s.add('brass', stud(0.026, 8), {matrix: on(a, 2.2, 3.868), ...GOLD, ...SM})
      lantern(s, p, 0.34, {turn: a})
    } else {
      bar([[1.95, 3.96], [2.06, 3.93], [2.2, 3.86], [R, 3.84]], 0.02)
      bar([[1.95, 4.14], [2.05, 4.06], [2.1, 3.95]], 0.012)
      s.add('brass', turned([[0, 3.81], [0.05, 3.815], [0.1, 3.84], [0.1, 3.865], [0, 3.87]], 10).translate(0, 0, R), {matrix: M, ...GOLD, ...SM})
      lantern(s, p, 0.4, {turn: a, hook: false})
    }
  }

  // ---- the sign: a green ring with a rounded shoulder, brass lines, the dark plate in front and behind
  round('enamel', [[1.18, 2.56], [1.18, 2.98], [1.24, 3.05], [1.33, 3.075], [1.41, 3.06], [1.468, 3.01], [1.475, 2.97]].reverse(), GREEN)
  round('brass', [[1.44, 2.92], [1.488, 2.922], [1.496, 2.936], [1.488, 2.952], [1.475, 2.965], [1.46, 2.97]], GOLD)
  round('enamel', [[1.43, 2.57], [1.43, 2.93]], GREEN)
  round('brass', [[1.43, 2.55], [1.488, 2.55], [1.496, 2.565], [1.488, 2.582], [1.43, 2.588]], GOLD)
  round('enamel', [[1.375, 2.468], [1.45, 2.46], [1.49, 2.475], [1.505, 2.51], [1.49, 2.545], [1.44, 2.552]], INK)
  // under it the ring of light in its brass channel
  round('brass', [[1.355, 2.485], [1.352, 2.46], [1.36, 2.452], [1.375, 2.455], [1.38, 2.47]], GOLD)
  round('brass', [[1.18, 2.56], [1.17, 2.47], [1.178, 2.452], [1.195, 2.452], [1.202, 2.46], [1.2, 2.485]], GOLD)
  s.own(bulbs([turned([[1.2, 2.476], [1.24, 2.462], [1.315, 2.462], [1.356, 2.476]], 52).translate(...at)], true))
  const w = word('STAR POST', {size: 0.29, depth: 0.022, bevel: 0.006}),
    back = word('STAR POST', {size: 0.29, depth: 0.026, bevel: 0, fat: 1.3}),
    HALF = 0.93
  for (const turn of [FACE, FACE + PI]) {
    const arc = {arc: 2 * HALF, start: turn - HALF},
      P = (x, y, r = 1.47) => on(turn + x / r, r, y)
    round('enamel', [[1.462, 2.592], [1.47, 2.6], [1.47, 2.91], [1.462, 2.918]], INK, 26, arc)
    for (const y of [2.612, 2.888]) round('brass', [[1.468, y], [1.479, y + 0.003], [1.468, y + 0.009]], GOLD, 26, arc)
    if (turn === FACE) s.add('brass', bend(back.solid, 1.47), {matrix: on(turn, 1.47, 2.75), ...GOLD, a: '#c07c28', b: '#5a2c0c', ...SM})
    s.add('enamel', bend(w.solid, 1.5), {matrix: on(turn, 1.496, 2.75), ...GILT, a: '#ffdc94', b: '#a86a24', c: '#fff0c0', ...SM})
    // the ends of the plate: a cast post with bolts, and three letter fins that ride on it
    for (const e of [-1, 1]) {
      const M = P(e * HALF * 1.47, 2.755)
      s.add('brass', slab([[-0.055, -0.17], [0.055, -0.17], [0.07, -0.13], [0.07, 0.13], [0.055, 0.17], [-0.055, 0.17], [-0.07, 0.13], [-0.07, -0.13]], 0.055, 0.014), {matrix: M, ...GOLD, ...SM})
      for (const y of [-0.12, 0.12]) s.add('brass', bolt(0.02).rotateX(PI / 2).translate(0, y, 0.055), {matrix: M, ...DARK_GOLD, ...SM})
      for (let k = 0; k < 3; k++) {
        const long = [0.42, 0.35, 0.27][k]
        s.add('brass', fin(long, 0.125, {thick: 0.085, n: 4}), {matrix: P(e * (HALF * 1.47 + 0.045), 2.84 - 0.108 * k, 1.5).multiply(new T.Matrix4().makeRotationY(e < 0 ? PI : 0)).multiply(new T.Matrix4().makeRotationY(-0.06)), ...GOLD, ...SM})
      }
    }
    // a star over the middle and one below, with a small fin on each side
    s.add('enamel', star(0.25, {n: 6, high: 0.07, waist: 0.44, rays: [1.12, 0.92, 0.92], both: true}), {matrix: P(0, 3.17, 1.5), ...GILT, ...SM})
    s.add('enamel', star(0.19, {n: 6, high: 0.055, waist: 0.44, rays: [1.1, 0.92, 0.92], both: true}), {matrix: P(0, 2.43, 1.55), ...GILT, ...SM})
    for (const e of [-1, 1]) for (const k of [0, 1]) s.add('brass', fin(0.26 - 0.07 * k, 0.05, {thick: 0.03, lift: 0.28, n: 4}), {matrix: P(e * 0.1, 2.47 - 0.05 * k, 1.515).multiply(new T.Matrix4().makeRotationY(e < 0 ? PI : 0)), ...GOLD, ...SM})
    // on the green sides, between the two plates
    const G = turn + PI / 2
    s.add('enamel', star(0.13, {n: 8, high: 0.025, waist: 0.36, rays: [1, 0.6]}), {matrix: on(G, 1.432, 2.755), ...GILT, ...SM})
    for (const e of [-1, 1]) for (const q of [0.2, 0.27, 0.34]) s.add('brass', stud(0.016).rotateX(PI / 2), {matrix: on(G + e * q, 1.428, 2.755), ...GOLD, ...SM})
  }
  // four turned rods hold it. They end in the lid of the drum
  for (let k = 0; k < 4; k++) {
    const a = FACE + PI / 4 + (k * PI) / 2,
      p = [DRUM[0] + 1.24 * Math.sin(a), 0, DRUM[2] + 1.24 * Math.cos(a)]
    s.add('brass', turned([[0.06, 3.04], [0.06, 3.075], [0.035, 3.095], [0.02, 3.13], [0.02, 3.3], [0.034, 3.315], [0.034, 3.345], [0.02, 3.36], [0.02, 3.98], [0.034, 3.995], [0.034, 4.025], [0.02, 4.04], [0.02, 4.17], [0.05, 4.2], [0.05, 4.24]], 10), {at: p, ...DARK_GOLD, ...SM})
  }
  return {group: s.finish()}
}
