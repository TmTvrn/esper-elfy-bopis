// Thirty collector boxes in the windows of the cabinet. In each pair one is the round edition, the other the true small one; below, two tiny eggs keep it company.
// Column 7 is empty above. Below it stands the one that turned its head.
import {Set3, block, turned, tube, hull, slab, ring, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import {orb} from '../../../style/pbr/sculpt.mjs'
import * as looks from './looks.mjs'
import {cell} from './case.mjs'
import {stud} from './parts.mjs'
import {stage, sides, bean, horn, cap, hit, print, stroke, eye, loop, pointing, MATTE} from './cast.mjs'
import {zippermaw} from './hero.mjs'
import {chalkfiend, honeyknuckle, spiralReef} from './trio.mjs'
import {thumbsquish, coralhammer, keybot} from './troupe.mjs'
export const ready = true
/** Which figure (0..6, left to right on the gallery) is in which column. Column 7 is the empty stand above, the figure that turned its head below. */
export const WHO = [0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6]
const {CAST} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS},
  pair = fn => [-1, 1].forEach(fn)
const TRUE = [chalkfiend, honeyknuckle, spiralReef, zippermaw, thumbsquish, coralhammer, keybot],
  HIGH = [0.205, 0.205, 0.19, 0.147, 0.2, 0.2, 0.225], // so that each is about 0.27 m
  CARD = ['#e8403c', '#2cb4a8', '#9058e8', '#f08a24', '#a04ae0', '#ffc040', '#38b49c'], // the disc on the card behind each
  BIGGER = [1.12, 1.24, 1.16, 1.14, 1.22, 1.2, 1.16] // they fill their boxes
const Q = 3.7

// ---------------------------------------------------------------- the round editions: an egg with a face, tiny hands and feet
const EGG = orb([0, 0.53, 0], [0.46, 0.43, 0.42]),
  shell = (from = 0, to = 1, k = 1, n = 13) => turned(Array.from({length: 7}, (_, i) => { const a = (from + ((to - from) * i) / 6) * PI; return [Math.max(0, 0.46 * k * Math.sin(a)), 0.53 - 0.43 * k * Math.cos(a)] }), n),
  egg = (put, color, feet, hands) => {
    put('gloss', shell(), color, {size: [1, 1, 0.913]})
    pair(e => {
      put('gloss', turned([[0.13, 0], [0.155, 0.04], [0.13, 0.12], [0, 0.17]], 9), feet, {at: [e * 0.2, 0, 0.08], size: [1, 1, 1.25]})
      put('gloss', bean([e * 0.42, 0.42, 0.08], [e * 0.52, 0.36, 0.16], 0.075, 0.07, 7, 2), hands)
    })
  },
  at = (x, y) => hit(EGG, [x, y, 1], [0, 0, -1]).at,
  line = (put, points, w, color, o = {}, closed) => { const l = stroke(points, w, closed); put('gloss', print(EGG, l.outline, {holes: l.holes, up: 0.016, cell: 0.3, ...o}), color) },
  patch = (put, outline, color, o = {}) => put('matte', print(EGG, outline, {up: 0.008, cell: 0.2, ...o}), color),
  oval = (x, y, rx, ry, n = 10) => Array.from({length: n}, (_, i) => [x - rx * Math.sin((i / n) * TAU), y + ry * Math.cos((i / n) * TAU)])
export const EGGS = [
  put => { // Chalkfiend
    egg(put, '#171722', '#100e18', '#262638')
    for (const [x, r] of [[-0.16, 0.12], [0.15, 0.095]]) {
      const p = at(x, 0.68)
      put('gloss', ring(r, 0.022, {n: 14, m: 5}), CAST.chalk, {at: p, turn: [-0.35, x * 1.1, 0]})
      eye(put, [p[0], p[1], p[2] - r * 0.3], r * 0.66, {q: 2.6, wide: 0, black: 0.55})
    }
    line(put, [[-0.26, 0.52], [-0.14, 0.42], [-0.02, 0.52], [0.1, 0.42], [0.26, 0.52], [0.12, 0.28], [0, 0.38], [-0.12, 0.28]], 0.022, CAST.chalk, {}, true)
    put('matte', pointing([[0.07, 0], [0.07, 0.16], [0.04, 0.19], [0, 0.19]], [0.08, 0.92, 0], [0.13, 1.1, 0], 8), CAST.chalk)
  },
  put => { // Honeyknuckle
    egg(put, '#e8800f', '#1c1822', CAST.bone)
    put('matte', shell(0.68, 1, 1.05), '#241c22', {size: [1, 1, 0.94]})
    pair(e => {
      const p = [e * 0.2, 0.64, 0.33]
      put('brass', ring(0.17, 0.038, {n: 16, m: 5}), OLD_BRASS, {at: p, turn: [-0.12, e * 0.3, 0]})
      put('eye', cap(0.23, 0.78, 14, 3), '#17b0a6', {at: [p[0] - e * 0.05, p[1], p[2] - 0.15], turn: [-0.12, e * 0.3, 0]})
      put('eye', cap(0.05, 0.9, 7, 1), '#ecfffa', {at: [p[0] - 0.05, p[1] + 0.07, p[2] + 0.03], turn: [-0.4, 0, 0]})
      put('brass', turned([[0.1, 0], [0.1, 0.05], [0, 0.07]], 9), BRASS, {at: [e * 0.44, 0.66, 0], turn: [0, 0, -e * PI / 2]})
    })
    line(put, [[-0.07, 0.36], [0, 0.34], [0.07, 0.36]], 0.011, '#5a2406')
  },
  put => { // Spiral Reef
    egg(put, '#8ccdea', '#3a3fae', '#a8dcf0')
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * 0.42,
        P = Array.from({length: 8}, (_, k) => { const t = (k / 8) * TAU, u = 0.38 + 0.13 * (1 - Math.cos(t)), w = 0.085 * Math.sin(t); return [u * Math.sin(a) + w * Math.cos(a), 0.56 + u * Math.cos(a) - w * Math.sin(a), -0.03 + (i % 2 ? 0.09 : -0.02)] })
      put('gloss', loop(P, 0.03, 5), i % 2 ? '#5a7ad8' : '#8c50d4')
    }
    pair(e => {
      const p = at(e * 0.165, 0.58)
      put('eye', new T.IcosahedronGeometry(0.1, 1), '#120e1c', {at: [p[0], p[1], p[2] - 0.05], size: [0.85, 1.2, 0.7]})
      put('eye', cap(0.03, 1.2, 6, 1), '#ffffff', {at: [p[0] - 0.025, p[1] + 0.05, p[2] - 0.01]})
    })
    line(put, [[-0.05, 0.41], [0, 0.39], [0.05, 0.41]], 0.011, '#26406a')
  },
  put => { // Zippermaw
    egg(put, '#bc1410', '#b01410', CAST.fang)
    put('matte', shell(0.56, 1, 1.025), '#1d2433', {size: [1, 1, 0.925]})
    eye(put, [0, 0.67, 0.2], 0.255, {q: 1.7, iris: '#25a24a', wide: 0.62, black: 0.33, gaze: [-0.1, 0]})
    put('gloss', ring(0.235, 0.036, {n: 18, m: 5}), '#a81410', {at: [0, 0.67, 0.27], turn: [-0.1, 0, 0]})
    patch(put, oval(0, 0.33, 0.25, 0.1), '#4a0a14')
    for (const [x, y, h] of [[-0.17, 0.4, -0.12], [-0.06, 0.42, -0.1], [0.06, 0.42, -0.1], [0.17, 0.4, -0.12], [-0.1, 0.25, 0.09], [0.1, 0.25, 0.09]]) { const p = at(x, y); put('gloss', horn([p[0], p[1], p[2] - 0.01], [p[0], p[1] + h, p[2] - 0.005], 0.042, {n: 6, steps: 2}), CAST.fang) }
    for (const [x, y, u, v] of [[-0.3, 0.8, -0.52, 1.06], [0.3, 0.8, 0.52, 1.06], [0, 0.92, 0, 1.16]]) put('gloss', horn([x, y, -0.05], [u, v, -0.08], 0.1, {n: 7, steps: 2}), '#c01810')
  },
  put => { // Thumbsquish
    egg(put, '#86b414', '#7430b4', '#a6cc2c')
    for (const [x, y, r] of [[-0.27, 0.93, 0.15], [0.02, 1.04, 0.165], [0.3, 0.92, 0.145]]) {
      put('gloss', bean([x * 0.7, 0.74, 0], [x, y, 0.02], 0.075, 0.07, 7, 1), '#86b414')
      eye(put, [x, y, 0.08], r, {q: 2.3, iris: '#3a2030', white: '#fff2d8', wide: 0, black: 0.55, gaze: [-x * 0.6, -0.1]})
      put('gloss', turned([[r * 1.12, -r * 0.1], [r * 1.14, 0], [r * 0.85, r * 0.76], [0, r * 1.13]], 12), '#7430b4', {at: [x, y, 0.08], turn: [-0.75, 0, -x * 0.5]})
    }
    patch(put, oval(0, 0.47, 0.17, 0.085), '#4a1030')
    for (const e of [-0.045, 0.045]) { const p = at(e, 0.53); put('gloss', block(0.07, 0.075, 0.04, 0.012), CAST.fang, {at: [p[0], p[1] - 0.015, p[2]]}) }
    for (const [x, y] of [[-0.28, 0.36], [0.3, 0.4], [0.1, 0.25]]) patch(put, oval(x, y, 0.05, 0.045, 8), '#7430b4')
  },
  put => { // Coralhammer
    egg(put, '#c42420', '#da4038', '#4a4656')
    put('gloss', block(0.98, 0.2, 0.62, 0.07), '#b81c1c', {at: [0, 0.86, 0.12], turn: [0.1, 0, 0], smooth: 24})
    for (const x of [-0.36, -0.12, 0.12, 0.36]) put('gloss', new T.IcosahedronGeometry(0.075, 1), '#da4038', {at: [x, 0.87, 0.41]})
    put('matte', block(0.66, 0.13, 0.14, 0.03), '#17121c', {at: [0, 0.71, 0.33]})
    pair(e => put('eye', cap(0.075, 1, 8, 2), '#2ad0c4', {at: [e * 0.15, 0.71, 0.36], size: [1.2, 0.6, 1]}))
    for (let i = 0; i < 5; i++) { const p = at((i - 2) * 0.105, 0.56); put('gloss', block(0.09, 0.09, 0.05, 0.015), CAST.ivory, {at: p, turn: [0, (i - 2) * 0.2, 0]}) }
    pair(e => put('brass', turned([[0.075, 0], [0.075, 0.025], [0, 0.03]], 10).rotateX(PI / 2), BRASS, {at: at(e * 0.17, 0.32), turn: [0.3, e * 0.4, 0]}))
  },
  put => { // Twinhead Keybot
    egg(put, '#8a4ccc', '#c07a20', '#a86ae0')
    put('brass', turned([[0.1, 0.09], [0.32, 0.17], [0.46, 0.32], [0.5, 0.42], [0.5, 0.47], [0.44, 0.47]], 18), OLD_BRASS, {size: [1, 1, 0.92]})
    put('brass', ring(0.13, 0.03, {n: 14, m: 5}), BRASS, {at: [0.62, 0.36, 0]})
    pair(e => {
      put('gloss', new T.IcosahedronGeometry(0.27, 2), '#9a5cd8', {at: [e * 0.23, 0.78, 0.04], size: [1, 0.9, 0.95]})
      eye(put, [e * 0.2, 0.83, 0.2], 0.125, {q: 2.4, wide: 0, black: 0.6, white: '#fbf2e4', gaze: [-e * 0.3, 0]})
      put('gloss', horn([e * 0.25, 0.99, 0.02], [e * 0.29, 1.15, 0], 0.06, {n: 6, steps: 1}), '#a86ae0')
    })
    put('matte', cap(0.2, 0.72, 12, 2), '#33082c', {at: [0, 0.61, 0.245], size: [1.35, 0.6, 1]})
    for (const x of [-0.09, 0.0, 0.09]) put('gloss', block(0.075, 0.06, 0.04, 0.012), CAST.fang, {at: [x, 0.655, 0.445 - Math.abs(x) * 0.25]})
  },
]

// ---------------------------------------------------------------- the box
// The room has sixteen lamps at most and none is left for the strip over each window. So what stands right under a strip is as pale as it would look there.
const lit = (color, k) => new T.Color(color).multiplyScalar(k)
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** The light of the strip on what stands right under it, x from the middle, y from the foot of the window. */
const glowing = (x, y) => {
  const down = Math.max(0, TOP - y),
    k = Math.exp(-down / 0.045) * Math.exp(-((x / 0.11) ** 2)),
    soft = Math.exp(-down / 0.17)
  return new T.Color('#8a4a20').multiplyScalar(2.6).lerp(new T.Color('#f0a050').multiplyScalar(6.5), soft).add(new T.Color('#ffcf8c').multiplyScalar(14 * k))
}
/** A standing sheet with enough corners to carry that light. cut: with the cut corners of the hood. */
function sheet(w, y0, y1, n, m, cut) {
  const g = new T.PlaneGeometry(w, y1 - y0, n, m).translate(0, (y0 + y1) / 2, 0),
    P = g.attributes.position
  if (cut) for (let i = 0; i < P.count; i++) { const over = P.getY(i) - (TOP - CUT); if (over > 0) P.setX(i, P.getX(i) * (1 - (over / CUT) * (CUT / HALF))) }
  return g
}
const HALF = 0.166,
  TOP = 0.468,
  CUT = 0.055,
  hood = [[-HALF, 0.075], [-HALF, TOP - CUT], [-HALF + CUT, TOP], [HALF - CUT, TOP], [HALF, TOP - CUT], [HALF, 0.075]]
export function box(s, x, y, z, who, bare) {
  const front = z - 0.016,
    back = z - 0.2,
    p = ([a, b], d) => [x + a, y + b, d]
  // foot of brass with a blank plate and two screws
  s.add('brass', block(0.33, 0.066, 0.2, 0.008), {at: [x, y + 0.042, z - 0.112], ...OLD_BRASS})
  s.add('vinyl', slab([[-0.125, -0.019], [0.125, -0.019], [0.125, 0.019], [-0.125, 0.019]], 0.005, 0.0015), {at: [x, y + 0.043, z - 0.0135], ...MATTE, tint: '#e2b46a'})
  for (const e of [-1, 1]) s.add('brass', turned([[0.006, 0], [0, 0.004]], 5), {at: [x + e * 0.112, y + 0.043, z - 0.0085], turn: [PI / 2, 0, 0], ...BRASS})
  for (const [a, w] of [[-0.03, 0.05], [0.04, 0.03]]) s.add('vinyl', new T.PlaneGeometry(w, 0.005).translate(0, 0, 0.0005), {at: [x + a, y + 0.044, z - 0.0085], ...MATTE, tint: '#7a4a1c'})
  // the card behind: the strip burns on its upper edge, and it falls off to brown
  s.add('vinyl', sheet(0.322, 0.077, TOP - 0.004, 6, 9, true), {at: [x, y, back - 0.012], ...MATTE, tint: glowing})
  // its sides, the same
  for (const e of [-1, 1]) s.add('vinyl', sheet(0.17, 0.077, TOP - CUT - 0.004, 1, 6).rotateY((-e * PI) / 2), {at: [x + e * (HALF - 0.004), y, z - 0.115], ...MATTE, tint: (a, b) => glowing(0.12, b)})
  if (!bare) s.add('vinyl', turned([[0.105, 0.002], [0, 0.002]], 18).rotateX(PI / 2), {at: [x, y + 0.27, back - 0.0115], ...MATTE, tint: (a, b) => new T.Color(CARD[who]).multiplyScalar(0.7 + 1.6 * smooth(-0.09, 0.12, b)).lerp(glowing(a, b + 0.27), 0.3)})
  // the clear hood with cut corners, its edges bound in foil
  const F = hood.map(q => p(q, front)),
    G = hood.map(([a, b]) => p([a * 0.86, b === 0.075 ? b : b - 0.014], z - 0.002)),
    B = hood.map(q => p(q, back))
  s.add('glass', hull([...F, ...G, ...B]), {...looks.CLEAR, k: [0.02], gloss: 0.3, wear: 0, scale: 400})
  for (const [i, line] of [G, ...[1, 2, 3, 4].map(i => [G[i], F[i], B[i]])].entries()) s.add('vinyl', tube(line, i ? 0.0026 : 0.0036, {n: 3, straight: true}), {...MATTE, tint: (a, b) => lit('#ffdcb0', 0.4 + 3.2 * smooth(y + 0.2, y + TOP, b))}) // cut edges of thick acrylic, which carry the light
}
export function build() {
  const s = new Set3('editions')
  // nobody put them all the same way round
  const turns = [0.12, -0.08, 0.04, 0.1, -0.12, 0.06, -0.05, 0, 0.09, 0.14, -0.1, 0.05, -0.14, 0.08, -0.06]
  for (const row of [0, 1])
    WHO.forEach((who, column) => {
      const [x, y, z] = cell(column, row),
        up = y + 0.0755,
        mid = z - 0.115,
        none = column === 7
      box(s, x, y, z, who, none)
      const turn = turns[(column + row * 4) % 15],
        place = (dx, dz, k, a = turn, size = HIGH[who] * BIGGER[who]) => stage(s, {at: [x + dx, up, mid + dz], turn: [0, a, 0], size: [size * k * 1.08, size * k * 1.08, size * k * 0.78], crush: k === 1 ? 0.14 : 0.19, least: k === 1 ? 0.1 : 0.15})
      if (none) {
        s.add('brass', turned([[0.125, 0], [0.13, 0.006], [0.13, 0.022], [0.12, 0.03], [0.112, 0.03]], 24), {at: [x, up, mid], size: [1, 1, 0.66], ...BRASS})
        s.add('vinyl', turned([[0.115, 0.026], [0.1, 0.038], [0.02, 0.034], [0, 0.034]], 20), {at: [x, up, mid], size: [1, 1, 0.66], ...MATTE, tint: '#8c1230'})
        if (row) return
        // the one that turned its head
        zippermaw(stage(s, {at: [x, up + 0.033, mid + 0.004], turn: [0, PI - 0.25, 0], size: [0.132, 0.132, 0.11]}), 1.9, {look: 2.35, gaze: [0.35, 0.1]})
        return
      }
      const round = column < 7 ? column % 2 === 0 : column % 2 === 1
      if (round) EGGS[who](place(0, 0.005, 1, turn * 1.4, 0.284))
      else if (row) TRUE[who](place(0, 0, 1), Q)
      else {
        // the true one in the middle, on both sides of it the two smallest eggs of the series
        TRUE[who](place(0, -0.03, 0.96, turn), 4)
        for (const e of [-1, 1]) EGGS[who](stage(s, {at: [x + e * 0.1, up, mid + 0.04], turn: [0, -e * 0.35, 0], size: [0.135, 0.135, 0.125], crush: 0.16, least: 0.14}))
      }
    })
  return {group: s.finish()}
}
