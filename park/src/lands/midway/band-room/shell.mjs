// The stage itself: boards with stars let into them, the front below the rail, the back cloth and its gears, and the dark loft above.
import {Set3, V, block, turned, tube, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, DECK, PLUM, NIGHT, LILAC, JEWEL} from './looks.mjs'
import {FLOOR, BACK, FRONT, cut, cog, star, sheet, rivet, jewel} from './parts.mjs'
import {T} from '../../../style/pbr/kit.mjs'

export const ready = true
const {sin, cos} = Math
export const WEST = -3.44, EAST = 4.16
const some = i => { const v = sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v) }

export function build() {
  const s = new Set3('shell')
  // boards run from wing to wing, each cut into a few lengths
  const wide = (FRONT - BACK) / 20
  for (let i = 0; i < 20; i++) {
    let x = WEST, k = 0
    while (x < EAST - 0.01) {
      let to = Math.min(EAST, x + 1.3 + 1.5 * some(i * 7 + k))
      if (EAST - to < 0.5) to = EAST
      s.add('wood', block(to - x - 0.006, 0.05, wide - 0.007, 0.006), {at: [(x + to) / 2, FLOOR - 0.025, BACK + (i + 0.5) * wide], along: 'x', ...DECK, coat: 0.55, rough: 0.3, a: ['#3a1c34', '#331832', '#432236'][(i * 5 + k * 3) % 3]})
      x = to
      k++
    }
  }
  s.add('wood', block(EAST - WEST, FLOOR - 0.05, FRONT - BACK - 0.06, 0.01), {at: [(EAST + WEST) / 2, (FLOOR - 0.05) / 2, (BACK + FRONT) / 2 - 0.03], ...PLUM})
  // two rings of brass let into the boards
  for (const [R, w] of [[1.5, 0.026], [2.4, 0.02]])
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU, b = ((i + 0.94) / 40) * TAU, m = [0.46, -3.36], p = t => [m[0] + R * sin(t), m[1] + R * cos(t)], [A, B] = [p(a), p(b)]
      if (Math.max(A[1], B[1]) > FRONT - 0.5 || Math.min(A[1], B[1]) < BACK + 0.3 || Math.min(A[0], B[0]) < WEST + 0.1 || Math.max(A[0], B[0]) > EAST - 0.1) continue
      s.add('brass', block(Math.hypot(B[0] - A[0], B[1] - A[1]), 0.004, w, 0.0008), {at: [(A[0] + B[0]) / 2, FLOOR + 0.001, (A[1] + B[1]) / 2], turn: [0, -Math.atan2(B[1] - A[1], B[0] - A[0]), 0], ...OLD_GOLD})
    }
  // stars, as if somebody had strewn them
  const S = cut(0, 0, 1)
  for (const [u, v, r, c] of [[428, 806, 0.05, 1], [515, 793, 0.06, 1], [1098, 775, 0.09, 0], [1095, 795, 0.045, 2], [1340, 786, 0.06, 3], [1430, 757, 0.07, 0], [735, 770, 0.05, 2], [1010, 790, 0.05, 4], [60, 770, 0.06, 0], [600, 755, 0.04, 2]]) {
    const eye = V(0, 1.53, 0), d = V(S.at(u, v, -1)).sub(eye), p = eye.addScaledVector(d, (FLOOR - 1.53) / d.y)
    s.add(c ? 'enamel' : 'brass', star(r, r * 0.42, 0.004), {at: [p.x, FLOOR + 0.0005, p.z], turn: [-PI / 2, u, 0], ...(c ? {a: ['', '#e8d8e0', '#5ad0c0', '#8a7ad8', '#f0a0a8'][c], b: '#6a4a50', wear: 0.4} : RICH)})
  }
  // the front: a brass lip, panels with a star each and a foot
  const long = EAST - WEST, mid = (EAST + WEST) / 2
  s.add('brass', block(long + 0.04, 0.05, 0.05, 0.014), {at: [mid, FLOOR - 0.02, FRONT + 0.005], ...GOLD, along: 'x'})
  s.add('brass', block(long + 0.03, 0.045, 0.04, 0.012), {at: [mid, 0.035, FRONT + 0.008], ...OLD_GOLD, along: 'x'})
  for (let i = 0; i < 10; i++) {
    const w = long / 10, x = WEST + (i + 0.5) * w
    s.add('paintedWood', block(w - 0.1, 0.27, 0.03, 0.01), {at: [x, 0.225, FRONT + 0.002], a: ['#7a1a48', '#1f5a5c'][i % 2], b: '#1c0a1a', wear: 0.35})
    s.add('brass', star(0.085, 0.03, 0.014, 4), {at: [x, 0.225, FRONT + 0.02], ...RICH})
    s.add('brass', block(0.06, 0.34, 0.05, 0.014), {at: [x - w / 2, 0.22, FRONT + 0.006], ...GOLD, along: 'y'})
    for (const y of [0.1, 0.34]) s.add('brass', rivet(0.011), {at: [x - w / 2, y, FRONT + 0.031], ...RICH})
  }
  s.add('brass', block(0.06, 0.34, 0.05, 0.014), {at: [EAST - 0.03, 0.22, FRONT + 0.006], ...GOLD, along: 'y'})
  for (const [x, a] of [[EAST + 0.004, PI / 2], [WEST - 0.004, -PI / 2]]) {
    s.add('brass', block(FRONT - BACK, 0.05, 0.04, 0.012), {at: [x, FLOOR - 0.02, (BACK + FRONT) / 2], turn: [0, a, 0], ...GOLD, along: 'x'})
    for (let i = 0; i < 5; i++) s.add('paintedWood', block(0.68, 0.27, 0.024, 0.01), {at: [x, 0.21, FRONT - 0.42 - i * 0.74], turn: [0, a, 0], a: ['#7a1a48', '#1f5a5c'][i % 2], b: '#1c0a1a', wear: 0.35})
  }

  // the back cloth in deep folds
  const cloth = sheet((u, v) => {
    const x = WEST + 0.1 + u * (long - 0.2), k = u * 58 * PI
    return [x + 0.012 * sin(k * 2 + v), 3.62 - v * (3.6 - FLOOR), BACK + 0.13 + 0.045 * cos(k) + 0.02 * sin(u * 23 + v * 2) + 0.02 * v * cos(k * 0.5)]
  }, 290, 5)
  s.add('velvet', cloth, {smooth: 70, ...NIGHT, a: '#34143a', side: 'both'})
  // gears of the great clockwork behind it all, some half behind the others
  const g = [[467, 512, 47, 12, 0.06], [585, 490, 57, 14, 0.1], [692, 435, 60, 14, 0.14], [930, 500, 50, 12, 0.06], [1048, 505, 47, 12, 0.1], [812, 520, 46, 12, 0.03], [640, 560, 40, 11, 0.02], [1130, 580, 40, 11, 0.03]]
  for (const [u, v, r, teeth, out] of g) {
    const z = BACK + 0.22 + out, at = S.at(u, v, z), R = S.wide(r, u, v, z)
    s.add('brass', cog(R, {teeth, deep: 0.07, rim: 0.7, hub: 0.22, spokes: 6}), {at, turn: [0, 0, u], ...OLD_GOLD, a: '#8a5630'})
    s.add('brass', turned([[R * 0.15, 0], [R * 0.13, 0.04], [0, 0.055]], 12).rotateX(PI / 2), {at: [at[0], at[1], z + 0.065], smooth: 40, ...OLD_GOLD})
  }
  // a sheet of music on one of them, held by a clamp
  {
    const z = BACK + 0.48, C = [[642, 407], [720, 395], [732, 455], [655, 466]].map(([u, v]) => S.at(u, v, z)),
      at = (u, v, out = 0) => [0, 1, 2].map(k => (C[0][k] * (1 - u) + C[1][k] * u) * (1 - v) + (C[3][k] * (1 - u) + C[2][k] * u) * v + (k === 2 ? out + 0.03 * sin(u * PI) - 0.02 * v : 0))
    s.add('paper', sheet((u, v) => at(u, v), 10, 8), {smooth: 60, side: 'both', a: '#d8b88c', b: '#7a5230', wear: 0.5})
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 4; k++) s.add('enamel', tube([0.1, 0.3, 0.5, 0.7, 0.9].map(u => at(u, 0.2 + row * 0.27 + k * 0.035, 0.002)), 0.0018, {n: 4, steps: 8}), {a: '#3a2018', b: '#1c0c08', wear: 0})
      for (let k = 0; k < 8; k++) {
        const u = 0.2 + 0.085 * k, v = 0.2 + row * 0.27 + 0.105 * some(row * 9 + k)
        s.add('enamel', block(0.02, 0.014, 0.003, 0.002), {at: at(u, v, 0.004), turn: [0, 0, 0.4], a: '#2a1410', b: '#1c0c08', wear: 0})
        s.add('enamel', tube([at(u + 0.018, v, 0.004), at(u + 0.022, v - 0.09, 0.004)], 0.0018, {n: 4, straight: true}), {a: '#2a1410', b: '#1c0c08', wear: 0})
      }
    }
    const top = at(0.5, 0, 0.02)
    s.add('brass', block(0.1, 0.06, 0.05, 0.012), {at: [top[0], top[1] + 0.005, top[2]], ...RICH})
    s.add('brass', turned([[0.03, 0], [0.034, 0.03], [0.02, 0.05], [0, 0.054]], 10), {at: [top[0], top[1] + 0.03, top[2]], smooth: 40, ...RICH})
  }

  // the loft: dark boards, ribs of timber and a brass seam at every rib
  s.add('wood', block(11.2, 0.03, 7.4, 0.004), {at: [mid + 0.25, 5.2, -2.6], ...PLUM, a: '#24121f', along: 'x'})
  s.add('wood', block(long + 0.1, 1.7, 0.04, 0.004), {at: [mid, 4.35, BACK + 0.05], ...PLUM, a: '#22101e', along: 'y'})
  for (let i = 0; i < 9; i++) {
    const x = -4.8 + i * 1.3
    s.add('wood', block(0.13, 0.16, 7.2, 0.02), {at: [x, 5.1, -2.6], ...PLUM, a: '#381a2c', along: 'z'})
  }
  for (const z of [-5.6, -4.3]) s.add('wood', block(11, 0.12, 0.14, 0.02), {at: [mid + 0.25, 5.04, z], ...PLUM, a: '#381a2c', along: 'x'})
  return {group: s.finish()}
}
